'use client';

import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';

export default function MobileLoginSettings() {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [saved, setSaved] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch('/api/malik/mobile-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, password, confirmPassword }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        setMessage(result.error || 'Unable to save.');
        return;
      }
      setPassword('');
      setConfirmPassword('');
      setSaved(true);
    } catch {
      setMessage('Unable to save. Please try again.');
    } finally {
      setBusy(false);
    }
  }
  const inputClass = 'w-full rounded-xl border border-slate-600 bg-slate-950 px-4 py-3 text-white';
  if (saved) return <div className="space-y-3"><p>Mobile login saved.</p><Link href="/malik" className="text-amber-300">Return to Admin Portal</Link></div>;
  return (
    <form onSubmit={submit} className="space-y-4">
      <p>Set mobile and password login for your current admin account. Email OTP remains available.</p>
      <label className="block space-y-2"><span>Admin mobile number</span>
        <input className={inputClass} type="tel" inputMode="numeric" autoComplete="tel" required pattern="[6-9][0-9]{9}" value={phone} onChange={e => setPhone(e.target.value)} />
      </label>
      <label className="block space-y-2"><span>New password</span>
        <div className="relative">
          <input className={inputClass + ' pr-12'} type={visible ? 'text' : 'password'} autoComplete="new-password" required minLength={8} value={password} onChange={e => setPassword(e.target.value)} />
          <button type="button" className="absolute right-3 top-3 text-slate-300" aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={20} /> : <Eye size={20} />}</button>
        </div>
      </label>
      <label className="block space-y-2"><span>Confirm password</span>
        <input className={inputClass} type="password" autoComplete="new-password" required minLength={8} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
      </label>
      {message && <p role="alert" className="text-red-300">{message}</p>}
      <button disabled={busy} className="rounded-xl bg-amber-400 px-5 py-3 font-bold text-black disabled:opacity-50">{busy ? 'Saving…' : 'Save mobile login'}</button>
    </form>
  );
}
