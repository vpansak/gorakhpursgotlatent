import { createHash } from 'crypto';
import { sendNitrosendEmail } from '@/lib/emailjs';

export async function sendAgentEmail(payload: Record<string, unknown>, key: string) {
  const to = typeof payload.to === 'string' ? payload.to : '';
  const subject = typeof payload.subject === 'string' ? payload.subject : 'GGL notification';
  const body = typeof payload.body_text === 'string' ? payload.body_text : '';

  if (!to || !body) throw new Error('GGL admin email requires a recipient and message body');

  // Use the already-configured NitroSend provider for GGL admin notifications.
  // Primitive was returning HTTP 403 in production; NitroSend is also used by
  // performer application emails and accepts the stable idempotency key.
  const result = await sendNitrosendEmail(to, subject, body, undefined, key);
  if (!result.success) {
    console.error('GGL admin email provider rejected request', {
      provider: 'NitroSend',
      message: result.message,
      key,
    });
    throw new Error(result.message || 'GGL admin email could not be sent');
  }

  console.info('GGL admin email accepted by NitroSend', { key });
  return result;
}

export function emailSendKey(ticketId: string, email: string) {
  return 'ggl-ticket-' + createHash('sha256').update(ticketId + '\n' + email.toLowerCase()).digest('hex');
}
