import Link from 'next/link';
import { getSession } from '@/lib/auth';
import MobileLoginSettings from './settings';

export const dynamic = 'force-dynamic';

export default async function MobileLoginPage() {
  const session = await getSession();
  const allowed = session && ['SUPER_ADMIN', 'ADMIN'].includes(session.role);
  const age = Date.now() - (session?.emailOtpVerifiedAt || 0);
  return (
    <main className="mx-auto max-w-lg space-y-5 px-5 py-12 text-white">
      <Link href="/malik" className="text-amber-300">Back to Admin Portal</Link>
      <h1 className="text-2xl font-black">Mobile Login Settings</h1>
      {allowed && age >= 0 && age <= 10 * 60 * 1000 ? <MobileLoginSettings /> : (
        <div className="space-y-4">
          <p>Sign in again with email OTP to verify your admin account before setting mobile login.</p>
          <form action="/api/malik/logout" method="POST">
            <button className="rounded-xl bg-amber-400 px-4 py-2 font-bold text-black">Sign out and verify</button>
          </form>
        </div>
      )}
    </main>
  );
}
