import { resetDemo } from '@/lib/server/donations';
import { json, secretMatches } from '@/lib/server/http';

export function POST(request: Request) {
  if (!secretMatches(request.headers.get('x-demo-key'), process.env.DEMO_RESET_KEY?.trim())) {
    return json({ error: 'Kunci reset demo tidak valid.' }, 401);
  }
  resetDemo();
  return json({ reset: true });
}
