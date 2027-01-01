import { NextResponse } from 'next/server';
import { createCaptcha, verifyCaptcha, normalizeLookup, lookupPublicStatus, lookupPrivateProfile, ensureStatusTables, takeLimit, cleanupStatusTables, readFormDeliveryToken, getFormDeliveryRecipient } from '@/lib/performerStatus';
import { createPerformerDetailsToken } from '@/lib/performerDetails';
import { sendNitrosendEmail } from '@/lib/emailjs';
import { createHash } from 'node:crypto';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
const headers = {'Cache-Control':'private, no-store, max-age=0','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow'};
const json = (body: object, status=200) => NextResponse.json(body,{status,headers});
const fail = (error:string,status:number) => json({success:false,error},status);

export async function GET() {
  try { return json(createCaptcha()); }
  catch { return fail('Verification is temporarily unavailable. Please try again later.',503); }
}
export async function POST(req: Request) {
  try {
    const text = await req.text();
    if (text.length > 4096) return fail('Invalid request.',400);
    let body;
    try { body=JSON.parse(text); } catch { return fail('Invalid request.',400); }
    if (!body || typeof body!=='object' || Array.isArray(body)) return fail('Invalid request.',400);
    await ensureStatusTables();
    const ip = (req.headers.get('x-vercel-forwarded-for') || req.headers.get('x-real-ip') || 'unknown').split(',')[0].trim().slice(0,100);
    if (!await takeLimit(`ip:${ip}`, 30, 900)) return fail('Too many requests. Please try again in 15 minutes.',429);
    if (body.action === 'sendFormLink') {
      const appId=readFormDeliveryToken(body.deliveryToken);
      if(!appId) return fail('This request has expired. Please search again.',400);
      const recipient=await getFormDeliveryRecipient(appId);
      if(!recipient) return fail('Unable to send the form link. Please contact GGL for assistance.',400);
      if(!await takeLimit(`form-delivery-token:${body.deliveryToken}`,1,600) || !await takeLimit(`form-delivery-app:${appId}`,1,300) || !await takeLimit(`form-delivery-email:${recipient.email.toLowerCase()}`,3,900)) return fail('A form link was recently requested. Please check your inbox or try again in 5 minutes with a new search.',429);
      const token=await createPerformerDetailsToken(appId);
      const url=`https://www.gkpgotlatent.in/performer-details/${token}`;
      const subject='GGL | Your Personal Detailed Form';
      const message=`Your personal detailed performer form\n\nApplication Number: ${appId}\n\nOpen your personal form: ${url}\n\nPlease keep this link private. If you did not request it, you can ignore this email.`;
      const html=`<!doctype html><html><body style="margin:0;background:#11131d;font-family:Arial,sans-serif;color:#f4f4f4"><div style="max-width:540px;margin:auto;padding:28px"><h2 style="color:#fbbf24">Gorakhpur's Got Latent</h2><h3>Your personal detailed performer form</h3><p>Application number: ${appId}</p><p>Open your personal form to complete your details or review your submission.</p><p style="margin:28px 0"><a href="${url}" style="display:inline-block;background:#fbbf24;color:#161616;text-decoration:none;font-weight:bold;border-radius:10px;padding:14px 24px">Open Detailed Form</a></p><p style="font-size:13px;color:#cbd5e1">Please keep this link private. If you did not request it, you can ignore this email.</p></div></body></html>`;
      const result=await sendNitrosendEmail(recipient.email,subject,message,html,createHash('sha256').update(body.deliveryToken).digest('hex'));
      if(!result.success) return fail('Unable to send right now. Please try again in 5 minutes with a new search, or contact GGL.',503);
      return json({success:true,message:'Personal form link sent to your registered email. Check your inbox and spam folder.'});
    }
    if (body.action !== 'search' && body.action !== 'details') return fail('Invalid request.',400);
    const lookup = normalizeLookup(body);
    if (!lookup) return fail('Enter any one valid application number, registered mobile number or email.',400);
    if (body.action === 'details') {
      if (!await takeLimit(`private:${lookup.type}:${lookup.value}`,8,900)) return fail('Too many requests. Please try again in 15 minutes.',429);
      const profile = await lookupPrivateProfile(body.personalLink,lookup);
      return profile ? json({success:true,profile}) : fail('Personal form link is invalid, expired or does not match this search. Please use the link shared with you by GGL.',400);
    }
    const nonce = verifyCaptcha(body.captchaToken, body.captcha);
    if (!nonce || !await takeLimit(`captcha:${nonce}`,1,600)) return fail('Incorrect or expired CAPTCHA. Please try the new code.',400);
    if (!await takeLimit(`lookup:${lookup.type}:${lookup.value}`,6,900)) return fail('Too many requests. Please try again in 15 minutes.',429);
    const match = await lookupPublicStatus(lookup);
    if (match.tooMany) return fail('Please use your application number to find a specific application.',400);
    if (!match.applications.length) return fail('No matching application. Please check the detail you entered.',404);
    await cleanupStatusTables();
    return json({success:true,application:match.applications[0],applications:match.applications});
  } catch { return fail('Unable to check status right now. Please try again later.',503); }
}
