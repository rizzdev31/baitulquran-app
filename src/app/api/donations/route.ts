import { campaignSlug, donationInput } from '@/lib/server/donation-validation';
import { attachInvoice, listPaidDonations, markDonationFailed, startDonation } from '@/lib/server/donations';
import { BodyTooLarge, json, readBody } from '@/lib/server/http';
import { createInvoice, getXenditConfig } from '@/lib/server/xendit';

export function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const limit = query.get('limit') ?? '10';
  const slug = campaignSlug.optional().safeParse(query.get('slug') ?? undefined);
  if (!/^(?:[1-9]\d?|100)$/.test(limit) || !slug.success) {
    return json({ error: 'Limit harus 1–100 dan slug kampanye harus valid.' }, 400);
  }
  return json(listPaidDonations(Number(limit), slug.data));
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = JSON.parse(await readBody(request, 8192));
  } catch (error) {
    if (error instanceof BodyTooLarge) return json({ error: 'Data donasi terlalu panjang.' }, 413);
    return json({ error: 'Data donasi harus berupa JSON yang valid.' }, 400);
  }

  const donation = donationInput.safeParse(body);
  if (!donation.success) {
    return json({ error: 'Periksa kembali data donasi.', fields: donation.error.flatten().fieldErrors }, 400);
  }
  const config = getXenditConfig();
  if (!config) return json({ error: 'Pembayaran demo belum dikonfigurasi.' }, 503);

  const transaction = startDonation(donation.data);
  if (!transaction) return json({ error: 'Kampanye tidak ditemukan.' }, 404);
  const { reference, campaignTitle } = transaction;

  try {
    const invoice = await createInvoice(config, reference, campaignTitle, donation.data);
    if (!attachInvoice(reference, invoice)) {
      return json({ error: 'Transaksi tidak lagi tersedia. Silakan buat donasi baru.' }, 409);
    }
    return json({ external_id: reference, invoice_url: invoice.invoice_url, status: 'PENDING' }, 201);
  } catch {
    markDonationFailed(reference);
    console.error('Gagal membuat invoice Xendit untuk transaksi', reference);
    return json({ error: 'Tautan pembayaran gagal dibuat. Silakan coba lagi.' }, 502);
  }
}
