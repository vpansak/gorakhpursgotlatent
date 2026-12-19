import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getSession, setSessionCookie } from '@/lib/auth';
import { db } from '@/lib/db';
import { indianMobile } from '@/lib/phone';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const reply = (error: string, status: number) => NextResponse.json({ success: false, error }, { status });
  const origin = req.headers.get('origin');
  if (!origin || origin !== new URL(req.url).origin) return reply('Invalid request origin.', 403);
  const session = await getSession();
  const age = Date.now() - (session?.emailOtpVerifiedAt || 0);
  if (!session || !['SUPER_ADMIN', 'ADMIN'].includes(session.role) || age < 0 || age > 10 * 60 * 1000) {
    return reply('Please sign in again with email OTP before changing mobile login.', 401);
  }
  try {
    const body = await req.json();
    const phone = indianMobile(body.phone);
    const password = body.password;
    if (!phone) return reply('Enter a valid 10-digit Indian mobile number.', 400);
    if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password, 'utf8') > 72 ||
        password !== password.trim() || password !== body.confirmPassword) {
      return reply('Enter matching passwords of at least 8 characters, with no surrounding spaces.', 400);
    }
    const hash = await bcrypt.hash(password, 12);
    const updated = await db.queryStrict(`
      UPDATE users SET phone = ?, password_hash = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND LOWER(email) = LOWER(?) AND role IN ('SUPER_ADMIN', 'ADMIN')
        AND NOT EXISTS (SELECT 1 FROM users other WHERE other.id <> ? AND
          regexp_replace(COALESCE(other.phone, ''), '[^0-9]', '', 'g') IN (?, ?))
      RETURNING id`, [phone, hash, session.id, session.email, session.id, phone, '91' + phone]);
    if (!updated.length) return reply('This number is already in use or the account is unavailable.', 409);
    const { emailOtpVerifiedAt: _verifiedAt, ...remaining } = session;
    await setSessionCookie(remaining);
    return NextResponse.json({ success: true });
  } catch {
    return reply('Unable to save mobile login. Please try again.', 500);
  }
}
