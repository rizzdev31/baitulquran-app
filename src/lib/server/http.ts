import 'server-only';
import { timingSafeEqual } from 'node:crypto';

export function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
}

export function secretMatches(received: string | null, expected: string | undefined) {
  if (!received || !expected) return false;
  const candidate = Buffer.from(received);
  const key = Buffer.from(expected);
  return candidate.length === key.length && timingSafeEqual(candidate, key);
}

export class BodyTooLarge extends Error {}

export async function readBody(request: Request, maxBytes: number) {
  if (Number(request.headers.get('content-length')) > maxBytes) throw new BodyTooLarge();
  const reader = request.body?.getReader();
  if (!reader) return '';

  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        throw new BodyTooLarge();
      }
      chunks.push(value);
    }
    return Buffer.concat(chunks, size).toString('utf8');
  } finally {
    reader.releaseLock();
  }
}
