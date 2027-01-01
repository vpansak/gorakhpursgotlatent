import { createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { Resvg } from '@resvg/resvg-js';
import { db } from '@/lib/db';
import { createPerformerDetailsToken } from '@/lib/performerDetails';
import { performerDetailFields, combinedStageIntroduction } from '@/lib/performerDetailsFields';

const schema = 'ggl_performer_status';
let ready: Promise<void> | undefined;
export function ensureStatusTables() {
  return ready ||= (async () => {
    await db.queryStrict(`CREATE SCHEMA IF NOT EXISTS ${schema}`);
    await db.queryStrict(`CREATE TABLE IF NOT EXISTS ${schema}.limits (key TEXT PRIMARY KEY, attempts INTEGER NOT NULL, expires_at TIMESTAMPTZ NOT NULL)`);
    await db.queryStrict(`CREATE TABLE IF NOT EXISTS ${schema}.codes (id TEXT PRIMARY KEY, app_id TEXT NOT NULL, contact_hash TEXT NOT NULL, code_hash TEXT NOT NULL, expires_at TIMESTAMPTZ NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, used BOOLEAN NOT NULL DEFAULT FALSE)`);
    await db.queryStrict(`ALTER TABLE ${schema}.codes ADD COLUMN IF NOT EXISTS scope JSONB`);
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
  await db.queryStrict(`DELETE FROM ${schema}.codes WHERE expires_at < NOW() - INTERVAL '1 hour'`);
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

export function contactMatches(row: Record<string, any>, mobile: string) {
  return [row.mobile_number, row.whatsapp_number, row.call_number].some(value => normalizeMobile(value) === mobile);
}
function contactHash(row: Record<string, any>) {
  return digest(`contact:${row.app_id}:${String(row.email).trim().toLowerCase()}:${[row.mobile_number,row.whatsapp_number,row.call_number].map(normalizeMobile).join(':')}`);
}
const contactColumns = 'app_id,email,mobile_number,whatsapp_number,call_number';
const validEmail = (email: unknown) => typeof email === 'string' && email.trim().length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
export async function findRegistrations(lookup: Lookup) {
  let rows: Record<string, any>[];
  if (lookup.type === 'appId') {
    rows = await db.queryStrict(`SELECT ${contactColumns} FROM performer_applications WHERE app_id=? LIMIT 1`, [lookup.value]);
  } else if (lookup.type === 'email') {
    rows = await db.queryStrict(`SELECT ${contactColumns} FROM performer_applications WHERE LOWER(TRIM(email))=? ORDER BY created_at DESC, app_id LIMIT 101`, [lookup.value]);
  } else {
    const normalized = (column: string) => `regexp_replace(COALESCE(${column},''), '[^0-9]', '', 'g') IN (?,?,?)`;
    const variants = [lookup.value, '91'+lookup.value, '0'+lookup.value];
    rows = await db.queryStrict(`SELECT ${contactColumns} FROM performer_applications WHERE (${['mobile_number','whatsapp_number','call_number'].map(normalized).join(' OR ')}) ORDER BY created_at DESC, app_id LIMIT 101`, [...variants,...variants,...variants]);
    rows = rows.filter(row => contactMatches(row, lookup.value));
  }
  if (!rows.length) return { rows: [], email: '', ambiguous: false };
  // A shared number may belong to separate registrants. Never disclose or send to multiple addresses.
  const emails = new Set(rows.map(row => validEmail(row.email) ? row.email.trim().toLowerCase() : ''));
  if (emails.size !== 1 || emails.has('') || rows.length > 100) return { rows: [], email: '', ambiguous: true };
  return {rows, email: rows[0].email.trim(), ambiguous: false};
}
export async function issueStatusCode(rows: Record<string, any>[]) {
  const row = rows[0];
  const id = randomBytes(24).toString('hex');
  const code = String(randomInt(100000, 1000000));
  // Bind the challenge to the exact registrations matched at search time, with keyed contact fingerprints.
  const scope = rows.map(matched => ({app_id:matched.app_id,contact_hash:contactHash(matched)}));
  await db.queryStrict(`INSERT INTO ${schema}.codes (id,app_id,contact_hash,code_hash,expires_at,scope) VALUES (?,?,?,?,NOW()+INTERVAL '10 minutes',?::jsonb)`, [id,row.app_id,contactHash(row),digest(`otp:${id}:${code}`),JSON.stringify(scope)]);
  return { id, code };
}
export async function revokeStatusCode(id: string) {
  await db.queryStrict(`UPDATE ${schema}.codes SET used=TRUE WHERE id=?`,[id]);
}

export function applicantDetails(row: Record<string, any>) {
  const value = (v: unknown) => typeof v === 'string' || typeof v === 'number' ? String(v).trim() : '';
  const fields = [
    ['Full name', row.full_name], ['Mobile number',row.mobile_number], ['Email',row.email],
    ['WhatsApp number',normalizeMobile(row.whatsapp_number) !== normalizeMobile(row.mobile_number) ? row.whatsapp_number : ''], ['Alternate contact',normalizeMobile(row.call_number) !== normalizeMobile(row.mobile_number) && normalizeMobile(row.call_number) !== normalizeMobile(row.whatsapp_number) ? row.call_number : ''],
    ['Age',row.age], ['Address / City',row.city], ['State',row.state], ['Instagram ID',row.instagram_url],
    ['Performance category',row.performance_category], ['Performance title',row.performance_title],
    ['Performance description',row.performance_description], ['Performance type',row.performance_type],
    ['Number of performers',row.performer_count], ['Performance duration',row.performance_duration], ['Language',row.performance_language], ['Interested in talent trip',row.interested_in_talent_trip],
  ].map(([label,v]) => ({label: String(label), value:value(v)})).filter(f=>f.value);
  const submitted = Boolean(row.details_submitted_at);
  const answers = row.detail_answers && typeof row.detail_answers === 'object' ? row.detail_answers : {};
  const details = submitted ? performerDetailFields.map(f => ({ label:f.key === 'reportedPaymentStatus' ? 'Payment declaration (your answer)' : f.label, value:value(f.key === 'stageName' ? combinedStageIntroduction(answers) : answers[f.key]) })).filter(f=>f.value) : [];
  const raw = String(row.status || row.application_status || 'SUBMITTED').trim().toUpperCase().replace(/_/g,' ');
  const status = ['SUBMITTED','UNDER REVIEW','CONTACTED','SHORTLISTED','APPROVED','CONFIRMED','SELECTED','PAYMENT VERIFIED','PAID','SCHEDULED','COMPLETED','REJECTED','REJECTED REFUND','REFUNDED','PAYMENT PENDING'].includes(raw) ? raw : 'SUBMITTED';
  const rawPayment = String(row.payment_status || '').toUpperCase();
  const payment = ['PAID','PAYMENT_VERIFIED'].includes(rawPayment) ? 'Paid' : rawPayment === 'REFUNDED' ? 'Refunded' : rawPayment === 'FREE' ? 'Free application' : 'Pending / not verified';
  return {appId: String(row.app_id), name:value(row.full_name), createdAt:row.created_at || null, status, payment, detailsSubmitted:submitted, fields, details};
}
export async function verifiedStatus(id: unknown, otp: unknown) {
  if (typeof id !== 'string' || !/^[a-f0-9]{48}$/.test(id) || typeof otp !== 'string' || !/^\d{6}$/.test(otp)) return null;
  // Incorrect and successful tries both increment the counter; a correct code is consumed atomically.
  const hash = digest(`otp:${id}:${otp}`);
  const [code] = await db.queryStrict(`UPDATE ${schema}.codes SET attempts=attempts+1, used=(code_hash=?) WHERE id=? AND used=FALSE AND attempts<5 AND expires_at>NOW() RETURNING app_id,contact_hash,used,scope`, [hash,id]);
  if (!code?.used) return null;
  const scope = Array.isArray(code.scope) ? code.scope : [{app_id:code.app_id,contact_hash:code.contact_hash}];
  if (!scope.length || scope.length > 100) return null;
  const fingerprints = new Map<string,string>(scope.map((entry: {app_id:string;contact_hash:string}) => [entry.app_id,entry.contact_hash]));
  const rows = await db.queryStrict(`SELECT p.app_id,p.full_name,p.email,p.mobile_number,p.whatsapp_number,p.call_number,p.city,p.state,p.age,p.instagram_url,p.performance_category,p.performance_title,p.performance_description,p.performance_type,p.performer_count,p.performance_duration,p.performance_language,to_jsonb(p)->>'interested_in_talent_trip' AS interested_in_talent_trip,p.status,p.application_status,p.payment_status,p.created_at,d.answers AS detail_answers,d.submitted_at AS details_submitted_at FROM performer_applications p LEFT JOIN performer_details d ON d.app_id=p.app_id WHERE p.app_id=ANY(?::text[]) ORDER BY p.created_at DESC, p.app_id`,[[...fingerprints.keys()]]);
  const matched = rows.filter(row => equal(fingerprints.get(row.app_id) || '', contactHash(row)));
  if (!matched.length) return null;
  return await Promise.all(matched.map(async row => {
    const result = applicantDetails(row);
    // Only an email-verified holder may obtain a personal form link.
    const formUrl = !result.detailsSubmitted && !result.status.startsWith('REJECTED') && result.status !== 'REFUNDED' ? `/performer-details/${await createPerformerDetailsToken(result.appId)}` : null;
    return {...result, formUrl};
  }));
}
