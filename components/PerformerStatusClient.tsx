'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, ClipboardList, LockKeyhole, RefreshCw, Search } from 'lucide-react';

type Entry = { label: string; value: string };
type Application = { appId:string; name:string; createdAt:string|null; status:string; payment:string; detailsSubmitted:boolean; fields:Entry[]; details:Entry[]; formUrl:string|null };
type Captcha = {token:string; image:string};
const inputClass='mt-2 w-full rounded-xl border border-slate-700 bg-[#090b13] px-4 py-3.5 text-white placeholder:text-slate-500 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20';
const buttonClass='flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3.5 font-extrabold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50';

async function responseData(res:Response) {
  const result=await res.json();
  if(!res.ok) throw new Error(result.error || 'Please try again.');
  return result;
}
function FieldList({entries}:{entries:Entry[]}) {
  return <dl className="grid gap-3 sm:grid-cols-2">{entries.map((field,i)=><div key={`${field.label}-${i}`} className={`min-w-0 rounded-xl border border-slate-800 bg-[#090b13] p-4 ${field.value.length>70?'sm:col-span-2':''}`}><dt className="text-xs font-semibold text-slate-400">{field.label}</dt><dd className="mt-1 whitespace-pre-wrap break-words text-sm text-white">{field.value}</dd></div>)}</dl>;
}
export default function PerformerStatusClient(){
  const [lookupType,setLookupType]=useState<'appId'|'mobile'|'email'>('appId');
  const [identifier,setIdentifier]=useState('');
  const [captcha,setCaptcha]=useState<Captcha|null>(null);
  const [answer,setAnswer]=useState('');
  const [challengeId,setChallengeId]=useState('');
  const [otp,setOtp]=useState('');
  const [application,setApplication]=useState<Application|null>(null);
  const [applications,setApplications]=useState<Application[]>([]);
  const [busy,setBusy]=useState(false);
  const [captchaBusy,setCaptchaBusy]=useState(false);
  const [error,setError]=useState('');

  async function refreshCaptcha(){
    setCaptchaBusy(true);setCaptcha(null);setAnswer('');
    try {const result=await responseData(await fetch('/api/performer-status',{cache:'no-store'}));setCaptcha(result);}
    catch {setError('Unable to load CAPTCHA. Tap refresh to retry.');}
    finally {setCaptchaBusy(false);}
  }
  useEffect(()=>{void refreshCaptcha();},[]);
  async function search(e:React.FormEvent){
    e.preventDefault();if(!captcha||busy)return;setBusy(true);setError('');
    try {
      const data=await responseData(await fetch('/api/performer-status',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify({action:'search',type:lookupType,identifier,captchaToken:captcha.token,captcha:answer})}));
      setChallengeId(data.challengeId);setCaptcha(null);setAnswer('');
    } catch(e){setError(e instanceof Error ? e.message : 'Unable to search. Please try again.');await refreshCaptcha();}
    finally {setBusy(false);}
  }
  async function verify(e:React.FormEvent){
    e.preventDefault();if(busy)return;setBusy(true);setError('');
    try {
      const data=await responseData(await fetch('/api/performer-status',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify({action:'verify',challengeId,otp})}));
      setApplications(data.applications || [data.application]);setApplication(data.application);setOtp('');setChallengeId('');
    } catch(e){setError(e instanceof Error?e.message:'Unable to verify. Please try again.');setOtp('');}
    finally {setBusy(false);}
  }
  function reset(){setApplication(null);setChallengeId('');setOtp('');setError('');setApplications([]);setIdentifier('');void refreshCaptcha();}
  const date=application?.createdAt ? new Date(application.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Kolkata'}) : '';
  const status=application?.status?.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());
  return <main className="bg-stage-radial min-h-[75vh] px-4 py-10 sm:py-16">
    <div className="mx-auto max-w-3xl">
      <header className="mb-7 text-center"><div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-400/10 text-amber-300"><ClipboardList className="h-7 w-7"/></div><h1 className="font-bebas text-4xl tracking-wide text-white sm:text-5xl">CHECK APPLICATION STATUS</h1><p className="mx-auto mt-2 max-w-md text-sm text-slate-400">Gorakhpur's Got Latent · Performer Registration</p></header>
      {!application?<section className="mx-auto max-w-lg rounded-3xl border border-amber-500/20 bg-[#10131f] p-6 shadow-xl sm:p-8">
        {!challengeId?<form onSubmit={search} className="space-y-5">
          <p className="text-sm text-slate-300">Enter <strong className="text-white">any one</strong> of your registered details below.</p>
          <fieldset className="space-y-3"><legend className="text-sm font-semibold">Search using</legend><div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-950/70 p-1.5">{([{value:'appId',label:'Application No.'},{value:'mobile',label:'Mobile No.'},{value:'email',label:'Email'}] as const).map(option=><button key={option.value} type="button" disabled={busy} aria-pressed={lookupType===option.value} onClick={()=>{setLookupType(option.value);setIdentifier('');setError('');}} className={`rounded-lg px-2 py-2.5 text-xs font-bold transition sm:text-sm ${lookupType===option.value?'bg-amber-400 text-slate-950':'text-slate-300 hover:bg-white/10'}`}>{option.label}</button>)}</div></fieldset>
          <label className="block text-sm font-semibold" htmlFor="identifier">{lookupType==='appId'?'Application number':lookupType==='mobile'?'Registered mobile number':'Registered email address'}<input id="identifier" key={lookupType} className={inputClass} type={lookupType==='email'?'email':lookupType==='mobile'?'tel':'text'} autoComplete={lookupType==='email'?'email':lookupType==='mobile'?'tel':'off'} placeholder={lookupType==='appId'?'GGL-2026-123456':lookupType==='mobile'?'Enter mobile number':'Enter email address'} value={identifier} onChange={e=>setIdentifier(lookupType==='appId'?e.target.value.toUpperCase():e.target.value)} required maxLength={lookupType==='email'?254:30}/></label>
          <div><label htmlFor="captcha" className="text-sm font-semibold">CAPTCHA verification</label><div className="mt-2 flex items-center gap-3"><div className="flex h-[68px] flex-1 items-center justify-center rounded-xl bg-[#f5efe2] overflow-hidden">{captcha?<img src={captcha.image} alt="Five-digit CAPTCHA verification image" className="h-full w-auto object-contain"/>:<span className="text-xs text-slate-700">{captchaBusy?'Loading...':'Refresh CAPTCHA'}</span>}</div><button type="button" disabled={busy||captchaBusy} onClick={()=>{setError('');void refreshCaptcha();}} aria-label="Refresh CAPTCHA" className="rounded-xl border border-slate-700 p-4 text-amber-300 hover:bg-white/5 disabled:opacity-50"><RefreshCw className="h-5 w-5"/></button></div><input id="captcha" className={inputClass} inputMode="numeric" autoComplete="off" pattern="[0-9]{5}" maxLength={5} required placeholder="Enter the 5 digits" value={answer} onChange={e=>setAnswer(e.target.value.replace(/\D/g,''))}/></div>
          {error&&<p role="alert" className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-sm text-rose-200">{error}</p>}
          <button type="submit" className={buttonClass} disabled={busy||!captcha}><Search className="h-5 w-5"/>{busy?'Searching...':'Search Application'}</button>
        </form>:<form onSubmit={verify} className="space-y-5">
          <h2 className="text-xl font-bold">Verify your email</h2><p className="text-sm leading-relaxed text-slate-300">Your registration matches. Enter the 6-digit code sent to your registered email address to view your application securely.</p>
          <label className="block text-sm font-semibold" htmlFor="otp">Verification code<input id="otp" type="text" inputMode="numeric" autoComplete="one-time-code" className={`${inputClass} font-mono tracking-[.4em]`} placeholder="000000" value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g,''))} pattern="[0-9]{6}" required maxLength={6}/></label>
          {error&&<p role="alert" className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-sm text-rose-200">{error}</p>}
          <button className={buttonClass} type="submit" disabled={busy||otp.length!==6}>{busy?'Verifying...':'View my application'}<ArrowRight className="h-5 w-5"/></button>
          <button type="button" disabled={busy} onClick={()=>{setChallengeId('');setOtp('');setError('');void refreshCaptcha();}} className="w-full text-center text-sm font-semibold text-amber-300 underline">Back / Request a new code</button>
        </form>}
        <p className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-400"><LockKeyhole className="h-4 w-4"/> Your application details are private.</p>
      </section>:<div className="space-y-5">
        {applications.length>1&&<section className="rounded-2xl border border-amber-500/25 bg-[#10131f] p-4"><label className="text-sm font-bold text-amber-300" htmlFor="applicationChoice">Choose from your {applications.length} applications</label><select id="applicationChoice" value={application.appId} onChange={e=>setApplication(applications.find(item=>item.appId===e.target.value)||application)} className={inputClass}>{applications.map(item=><option key={item.appId} value={item.appId}>{item.appId} - {item.name}</option>)}</select></section>}
        <section className="rounded-3xl border border-amber-500/25 bg-[#10131f] p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-sm font-semibold text-amber-300">Application {application.appId}</p><h2 className="mt-1 text-2xl font-bold break-words">{application.name}</h2>{date&&<p className="mt-1 text-xs text-slate-400">Applied {date}</p>}</div><button type="button" onClick={reset} className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-white/5">New search</button></div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2"><div className="rounded-xl bg-slate-950/60 p-4"><p className="text-xs text-slate-400">Application status</p><p className={`mt-1 font-bold ${application.status.startsWith('REJECTED')?'text-rose-300':'text-amber-300'}`}>{status}</p></div><div className="rounded-xl bg-slate-950/60 p-4"><p className="text-xs text-slate-400">Payment status</p><p className="mt-1 font-bold text-white">{application.payment}</p></div></div>
          <div className={`mt-4 rounded-2xl border p-4 ${application.detailsSubmitted?'border-emerald-500/25 bg-emerald-500/10':'border-amber-500/30 bg-amber-500/10'}`}>{application.detailsSubmitted?<div className="flex items-center gap-2 font-bold text-emerald-300"><CheckCircle2 className="h-5 w-5"/> Detailed form submitted</div>:<><h3 className="font-bold text-amber-200">Please fill detail form</h3><p className="mt-1 text-sm text-slate-300">Your detailed performer form has not been submitted.</p>{application.formUrl&&<Link href={application.formUrl} prefetch={false} className="mt-3 inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-3 text-sm font-bold text-black">Fill detail form <ArrowRight className="h-4 w-4"/></Link>}</>}</div>
        </section>
        <section className="rounded-3xl border border-slate-800 bg-[#10131f] p-5 sm:p-7"><h2 className="mb-4 text-lg font-bold">Registration details</h2><FieldList entries={application.fields}/></section>
        {application.detailsSubmitted&&<section className="rounded-3xl border border-slate-800 bg-[#10131f] p-5 sm:p-7"><h2 className="mb-4 text-lg font-bold">Detailed performer form</h2><FieldList entries={application.details}/></section>}
      </div>}
      <p className="mt-6 text-center text-sm text-slate-400">Need help? <Link href="/contact" className="font-semibold text-amber-300 hover:underline">Contact the GGL team</Link></p>
    </div>
  </main>;
}
