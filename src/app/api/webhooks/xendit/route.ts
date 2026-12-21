import { webhookInput } from '@/lib/server/donation-validation';
import { saveWebhook } from '@/lib/server/donations';
import { BodyTooLarge, json, readBody, secretMatches } from '@/lib/server/http';

export async function POST(request: Request) {
  if (!secretMatches(request.headers.get('x-callback-token'), process.env.XENDIT_WEBHOOK_TOKEN?.trim())) {
    return json({ error: 'Token webhook tidak valid.' }, 401);
  }

  let raw: string;
  try {
    raw = await readBody(request, 65_536);
  } catch (error) {
    if (error instanceof BodyTooLarge) return json({ error: 'Payload webhook terlalu besar.' }, 413);
    return json({ error: 'Payload webhook tidak dapat dibaca.' }, 400);
  }

  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    saveWebhook(raw, null);
    return json({ error: 'Payload webhook harus berupa JSON yang valid.' }, 400);
  }

  const event = webhookInput.safeParse(payload);
  const result = saveWebhook(raw, event.success ? event.data : null);
  if (!event.success) return json({ error: 'Payload webhook tidak valid.' }, 400);
  if (result === 'unknown' || result === 'mismatch') {
    console.warn('Webhook invoice Xendit diabaikan', { result });
  }
  return json({ received: true });
}
