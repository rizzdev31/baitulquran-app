import { externalId } from '@/lib/server/donation-validation';
import { getDonationReceipt } from '@/lib/server/donations';
import { json } from '@/lib/server/http';

export async function GET(_request: Request, { params }: { params: Promise<{ externalId: string }> }) {
  const { externalId: reference } = await params;
  const receipt = externalId.safeParse(reference).success ? getDonationReceipt(reference) : undefined;
  return receipt ? json(receipt) : json({ error: 'Donasi tidak ditemukan.' }, 404);
}
