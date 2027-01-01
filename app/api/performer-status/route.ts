import { NextResponse } from 'next/server';
import { createCaptcha, verifyCaptcha, normalizeLookup, findRegistrations, ensureStatusTables, takeLimit, issueStatusCode, revokeStatusCode, verifiedStatus, cleanupStatusTables } from '@/lib/performerStatus';
import { sendNitrosendEmail } from '@/lib/emailjs';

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
    if (body.action === 'verify') {
      const result = await verifiedStatus(body.challengeId,body.otp);
      return result ? json({success:true,application:result[0],applications:result}) : fail('Invalid or expired verification code. Try again or start a new search.',400);
    }
    if (body.action !== 'search') return fail('Invalid request.',400);
    const lookup = normalizeLookup(body);
    if (!lookup) return fail('Enter any one valid application number, registered mobile number or email.',400);
    const nonce = verifyCaptcha(body.captchaToken, body.captcha);
    if (!nonce || !await takeLimit(`captcha:${nonce}`,1,600)) return fail('Incorrect or expired CAPTCHA. Please try the new code.',400);
    if (!await takeLimit(`lookup:${lookup.type}:${lookup.value}`,6,900)) return fail('Too many requests. Please try again in 15 minutes.',429);
    const match = await findRegistrations(lookup);
    if (match.ambiguous) return fail('Please search using your application number or registered email instead.',400);
    if (!match.rows.length) return fail('No matching application. Please check the detail you entered.',404);
    if (!await takeLimit(`email:${match.email.toLowerCase()}`,3,900)) return fail('Too many code requests. Please try again in 15 minutes.',429);
    await cleanupStatusTables();
    const {id,code} = await issueStatusCode(match.rows);
    const result = await sendNitrosendEmail(match.email,'GGL | Application Status Verification',`GGL Application Status\n\nYour verification code is: ${code}\n\nThis code expires in 10 minutes. Do not share it with anyone. If you did not request this, ignore this email.`,undefined,`ggl-status-${id}`);
    if (!result.success) {
      await revokeStatusCode(id);
      return fail('Email verification could not be sent. Please try again later or contact GGL.',503);
    }
    return json({success:true,challengeId:id});
  } catch { return fail('Unable to check status right now. Please try again later.',503); }
}
