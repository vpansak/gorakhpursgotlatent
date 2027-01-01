import { createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { Resvg } from '@resvg/resvg-js';
import { db } from '@/lib/db';

const schema = 'ggl_performer_status';
let ready: Promise<void> | undefined;
export function ensureStatusTables() {
  return ready ||= (async () => {
    await db.queryStrict(`CREATE SCHEMA IF NOT EXISTS ${schema}`);
    await db.queryStrict(`CREATE TABLE IF NOT EXISTS ${schema}.limits (key TEXT PRIMARY KEY, attempts INTEGER NOT NULL, expires_at TIMESTAMPTZ NOT NULL)`);
  })().catch(error => { ready = undefined; throw error; });
}

function digest(value: string) {
  const secret = process.env.PERFORMER_DETAIL_LINK_SECRET || process.env.JWT_SECRET;
  if (!secret || secret.length < 16) throw new Error('Status verification is not configured');
  return createHmac('sha256', secret).update(`ggl-status-v1:${value}`).digest('hex');
}
function equal(a: string, b: string) {
  return /^[a-f0-9]{64}$/.test(a) && /^[a-f0-9]{64}$/.test(b) && timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));
}

// Limit counters are atomic across serverless instances. Only keyed hashes, not IPs or emails, are stored.
export async function takeLimit(key: string, max: number, seconds: number) {
  const rows = await db.queryStrict(`INSERT INTO ${schema}.limits AS l (key, attempts, expires_at)
    VALUES (?, 1, NOW() + (? * INTERVAL '1 second'))
    ON CONFLICT (key) DO UPDATE SET attempts = CASE WHEN l.expires_at <= NOW() THEN 1 ELSE l.attempts + 1 END,
    expires_at = CASE WHEN l.expires_at <= NOW() THEN EXCLUDED.expires_at ELSE l.expires_at END
    WHERE l.expires_at <= NOW() OR l.attempts < ? RETURNING attempts`, [digest(`limit:${key}`), seconds, max]);
  return rows.length > 0;
}
export async function cleanupStatusTables() {
  await db.queryStrict(`DELETE FROM ${schema}.limits WHERE expires_at < NOW() - INTERVAL '1 hour'`);
}

export function normalizeMobile(value: unknown) {
  if (typeof value !== 'string' || value.length > 30 || !/^[+\d\s()-]+$/.test(value)) return '';
  const digits = value.replace(/\D/g, '');
  return /^\d{10}$/.test(digits) ? digits : /^91\d{10}$/.test(digits) ? digits.slice(2) : /^0\d{10}$/.test(digits) ? digits.slice(1) : '';
}
export type Lookup = { type: 'appId' | 'mobile' | 'email'; value: string };
export function normalizeLookup(input: Record<string, unknown>): Lookup | null {
  // Accept the new one-field search and an already-open older form during rollout.
  const type = input.type ?? (input.appId ? 'appId' : input.mobile ? 'mobile' : input.email ? 'email' : null);
  if (type !== 'appId' && type !== 'mobile' && type !== 'email') return null;
  const raw = input.identifier ?? input[type];
  if (typeof raw !== 'string') return null;
  const value = type === 'appId' ? raw.trim().toUpperCase().replace(/[\u2010-\u2015\u2212]/g, '-') : type === 'mobile' ? normalizeMobile(raw) : raw.trim().toLowerCase();
  if (type === 'appId' && !/^GGL-\d{4}-\d{6}$/.test(value)) return null;
  if (type === 'mobile' && !value) return null;
  if (type === 'email' && (value.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))) return null;
  return {type, value};
}

// CAPTCHA image contains raster pixels only; neither the answer nor a reversible encoding is sent.
export function createCaptcha() {
  const answer = Array.from({length: 5}, () => String(randomInt(0, 10))).join('');
  const nonce = randomBytes(18).toString('hex');
  const expires = Date.now() + 5 * 60 * 1000;
  const token = `${nonce}.${expires}.${digest(`captcha:${nonce}:${expires}:${answer}`)}`;
  const segments = ['M3 2 H19','M21 4 V17','M21 21 V34','M3 36 H19','M1 21 V34','M1 4 V17','M3 19 H19'];
  const digits = ['012345','12','01643','01623','5612','05623','056423','012','0123456','012356'];
  const glyphs = [...answer].map((digit, i) => `<g transform="translate(${19+i*39} ${randomInt(12,22)}) rotate(${randomInt(-13,14)} 10 18)">${[...digits[Number(digit)]].map(s => `<path d="${segments[Number(s)]}"/>`).join('')}</g>`).join('');
  const noise = Array.from({length: 11}, () => `<path d="M${randomInt(0,220)} ${randomInt(0,65)} Q${randomInt(0,220)} ${randomInt(0,65)} ${randomInt(0,220)} ${randomInt(0,65)}" stroke="${['#9e9b8a','#c3ad83','#d7caba'][randomInt(0,3)]}" stroke-width="1"/>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="230" height="68" viewBox="0 0 230 68"><rect width="230" height="68" rx="8" fill="#f5efe2"/><g fill="none" stroke="#252632" stroke-width="4.5" stroke-linecap="round">${glyphs}</g><g fill="none" opacity=".65">${noise}</g></svg>`;
  const png = new Resvg(svg).render().asPng();
  return { token, image: `data:image/png;base64,${Buffer.from(png).toString('base64')}` };
}
export function verifyCaptcha(token: unknown, answer: unknown) {
  if (typeof token !== 'string' || token.length > 150 || typeof answer !== 'string' || !/^\d{5}$/.test(answer.trim())) return null;
  const [nonce, expires, signature, ...other] = token.split('.');
  if (other.length || !/^[a-f0-9]{36}$/.test(nonce) || !/^\d{13}$/.test(expires) || Number(expires) <= Date.now() || Number(expires) > Date.now()+300000) return null;
  return equal(signature || '', digest(`captcha:${nonce}:${expires}:${answer.trim()}`)) ? nonce : null;
}

// A single identifier and CAPTCHA can establish a match, not the applicant's identity.
// Project only the application and detailed-form status, never private answers or signed links.
export function publicApplicationStatus(row: Record<string, any>, lookupType: Lookup['type']) {
  const raw = String(row.status || row.application_status || 'SUBMITTED').trim().toUpperCase().replace(/_/g,' ');
  const status = ['SUBMITTED','UNDER REVIEW','CONTACTED','SHORTLISTED','APPROVED','CONFIRMED','SELECTED','PAYMENT VERIFIED','PAID','SCHEDULED','COMPLETED','REJECTED','REJECTED REFUND','REFUNDED','PAYMENT PENDING'].includes(raw) ? raw : 'SUBMITTED';
  const id = String(row.app_id || '');
  const appId = lookupType === 'appId' ? id : (/^GGL-\d{4}-\d{6}$/.test(id) ? id.replace(/(GGL-\d{4}-)\d{3}(\d{3})$/, '$1***$2') : '***'+id.slice(-3));
  return { appId, status, detailsSubmitted: Boolean(row.details_submitted) };
}
export async function lookupPublicStatus(lookup: Lookup) {
  const select = `SELECT p.app_id,p.status,p.application_status,EXISTS(SELECT 1 FROM performer_details d WHERE d.app_id=p.app_id AND d.submitted_at IS NOT NULL) AS details_submitted FROM performer_applications p`;
  let rows: Record<string, any>[];
  if (lookup.type === 'appId') {
    rows = await db.queryStrict(`${select} WHERE p.app_id=? LIMIT 1`,[lookup.value]);
  } else if (lookup.type === 'email') {
    rows = await db.queryStrict(`${select} WHERE LOWER(TRIM(p.email))=? ORDER BY p.created_at DESC,p.app_id LIMIT 51`,[lookup.value]);
  } else {
    const normalized = (column: string) => `regexp_replace(COALESCE(p.${column},''), '[^0-9]', '', 'g') IN (?,?,?)`;
    const variants=[lookup.value,'91'+lookup.value,'0'+lookup.value];
    rows=await db.queryStrict(`${select} WHERE (${['mobile_number','whatsapp_number','call_number'].map(normalized).join(' OR ')}) ORDER BY p.created_at DESC,p.app_id LIMIT 51`,[...variants,...variants,...variants]);
  }
  if (rows.length > 50) return { applications: [], tooMany:true };
  return { applications: rows.map(row=>publicApplicationStatus(row,lookup.type)),tooMany:false };
}
