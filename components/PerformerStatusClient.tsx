'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, ClipboardList, RefreshCw, Search } from 'lucide-react';

type Application = { appId:string; status:string; detailsSubmitted:boolean };
type Captcha = {token:string; image:string};
const inputClass='mt-2 w-full rounded-xl border border-slate-700 bg-[#090b13] px-4 py-3.5 text-white placeholder:text-slate-500 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20';
const buttonClass='flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3.5 font-extrabold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50';

async function responseData(res:Response) {
  const result=await res.json();
  if(!res.ok) throw new Error(result.error || 'Please try again.');
  return result;
}
export default function PerformerStatusClient(){
  const [lookupType,setLookupType]=useState<'appId'|'mobile'|'email'>('appId');
  const [identifier,setIdentifier]=useState('');
  const [captcha,setCaptcha]=useState<Captcha|null>(null);
  const [answer,setAnswer]=useState('');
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
      setApplications(data.applications || [data.application]);setCaptcha(null);setAnswer('');
    } catch(e){setError(e instanceof Error ? e.message : 'Unable to search. Please try again.');await refreshCaptcha();}
    finally {setBusy(false);}
  }
  function reset(){setApplications([]);setError('');setIdentifier('');void refreshCaptcha();}
  return <main className="bg-stage-radial min-h-[75vh] px-4 py-10 sm:py-16">
    <div className="mx-auto max-w-3xl">
      <header className="mb-7 text-center"><div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-400/10 text-amber-300"><ClipboardList className="h-7 w-7"/></div><h1 className="font-bebas text-4xl tracking-wide text-white sm:text-5xl">CHECK APPLICATION STATUS</h1><p className="mx-auto mt-2 max-w-md text-sm text-slate-400">Gorakhpur's Got Latent · Performer Registration</p></header>
      {!applications.length?<section className="mx-auto max-w-lg rounded-3xl border border-amber-500/20 bg-[#10131f] p-6 shadow-xl sm:p-8">
        <form onSubmit={search} className="space-y-5">
          <p className="text-sm text-slate-300">Enter <strong className="text-white">any one</strong> of your registered details below.</p>
          <fieldset className="space-y-3"><legend className="text-sm font-semibold">Search using</legend><div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-950/70 p-1.5">{([{value:'appId',label:'Application No.'},{value:'mobile',label:'Mobile No.'},{value:'email',label:'Email'}] as const).map(option=><button key={option.value} type="button" disabled={busy} aria-pressed={lookupType===option.value} onClick={()=>{setLookupType(option.value);setIdentifier('');setError('');}} className={`rounded-lg px-2 py-2.5 text-xs font-bold transition sm:text-sm ${lookupType===option.value?'bg-amber-400 text-slate-950':'text-slate-300 hover:bg-white/10'}`}>{option.label}</button>)}</div></fieldset>
          <label className="block text-sm font-semibold" htmlFor="identifier">{lookupType==='appId'?'Application number':lookupType==='mobile'?'Registered mobile number':'Registered email address'}<input id="identifier" key={lookupType} className={inputClass} type={lookupType==='email'?'email':lookupType==='mobile'?'tel':'text'} autoComplete={lookupType==='email'?'email':lookupType==='mobile'?'tel':'off'} placeholder={lookupType==='appId'?'GGL-2026-123456':lookupType==='mobile'?'Enter mobile number':'Enter email address'} value={identifier} onChange={e=>setIdentifier(lookupType==='appId'?e.target.value.toUpperCase():e.target.value)} required maxLength={lookupType==='email'?254:30}/></label>
          <div><label htmlFor="captcha" className="text-sm font-semibold">CAPTCHA verification</label><div className="mt-2 flex items-center gap-3"><div className="flex h-[68px] flex-1 items-center justify-center rounded-xl bg-[#f5efe2] overflow-hidden">{captcha?<img src={captcha.image} alt="Five-digit CAPTCHA verification image" className="h-full w-auto object-contain"/>:<span className="text-xs text-slate-700">{captchaBusy?'Loading...':'Refresh CAPTCHA'}</span>}</div><button type="button" disabled={busy||captchaBusy} onClick={()=>{setError('');void refreshCaptcha();}} aria-label="Refresh CAPTCHA" className="rounded-xl border border-slate-700 p-4 text-amber-300 hover:bg-white/5 disabled:opacity-50"><RefreshCw className="h-5 w-5"/></button></div><input id="captcha" className={inputClass} inputMode="numeric" autoComplete="off" pattern="[0-9]{5}" maxLength={5} required placeholder="Enter the 5 digits" value={answer} onChange={e=>setAnswer(e.target.value.replace(/\D/g,''))}/></div>
          {error&&<p role="alert" className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-sm text-rose-200">{error}</p>}
          <button type="submit" className={buttonClass} disabled={busy||!captcha}><Search className="h-5 w-5"/>{busy?'Searching...':'Search Application'}</button>
        </form>
      </section>:<div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-bold text-white">{applications.length===1?'Application found':`${applications.length} matching applications`}</h2><button type="button" onClick={reset} className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-amber-300 hover:bg-white/5">New search</button></div>
        {applications.map((application,index)=>{
          const status=application.status.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());
          const closed=application.status.startsWith('REJECTED')||application.status==='REFUNDED';
          return <section key={`${application.appId}-${index}`} className="rounded-3xl border border-amber-500/25 bg-[#10131f] p-5 sm:p-7">
            <p className="text-sm font-semibold text-amber-300">Application {application.appId}</p>
            <div className="mt-4 rounded-xl bg-slate-950/60 p-4"><p className="text-xs text-slate-400">Application status</p><p className={`mt-1 text-xl font-bold ${closed?'text-rose-300':'text-amber-300'}`}>{status}</p></div>
            <div className={`mt-4 rounded-2xl border p-4 ${application.detailsSubmitted?'border-emerald-500/25 bg-emerald-500/10':'border-amber-500/30 bg-amber-500/10'}`}>{application.detailsSubmitted?<div className="flex items-center gap-2 font-bold text-emerald-300"><CheckCircle2 className="h-5 w-5"/> Detailed form submitted</div>:closed?<h3 className="font-bold text-slate-300">Detailed form not submitted</h3>:<><h3 className="font-bold text-amber-200">Please fill detail form</h3><p className="mt-1 text-sm text-slate-300">Use your personal detailed-form link shared by the GGL team. If you don't have it, contact the team.</p><Link href="/contact" className="mt-3 inline-flex rounded-xl bg-amber-400 px-4 py-3 text-sm font-bold text-black">Contact GGL for form link</Link></>}</div>
          </section>;
        })}
      </div>}
      <p className="mt-6 text-center text-sm text-slate-400">Need help? <Link href="/contact" className="font-semibold text-amber-300 hover:underline">Contact the GGL team</Link></p>
    </div>
  </main>;
}
