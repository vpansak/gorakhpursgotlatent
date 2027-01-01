import { NextResponse } from 'next/server';
import { createCaptcha, verifyCaptcha, normalizeLookup, lookupPublicStatus, lookupPrivateProfile, ensureStatusTables, takeLimit, cleanupStatusTables } from '@/lib/performerStatus';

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
    if (body.action === 'openPersonalStatus') {
      if(typeof body.personalLink!=='string'||body.personalLink.length>2048) return fail('Invalid or expired personal link.',400);
      if(!await takeLimit(`personal-status:${body.personalLink}`,8,900)) return fail('Too many requests. Please try again in 15 minutes.',429);
      const profile=await lookupPrivateProfile(body.personalLink);
      return profile?json({success:true,profile}):fail('Invalid or expired personal link. Please request a new link from GGL.',400);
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
