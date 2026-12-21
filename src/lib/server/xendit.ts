import 'server-only';
import { z } from 'zod';
import type { DonationInput } from './donation-validation';

const appOrigin = z.url().transform((value) => new URL(value)).refine((url) =>
  url.protocol === 'https:' || (url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname)),
);

const invoiceResponse = z.object({ id: z.string().min(1), invoice_url: z.url({ protocol: /^https$/ }) });

export function getXenditConfig() {
  const apiKey = process.env.XENDIT_SECRET_KEY?.trim();
  const redirectBase = appOrigin.safeParse(process.env.APP_URL || 'http://localhost:3000');
  if (!apiKey?.startsWith('xnd_development_') || !redirectBase.success || !process.env.XENDIT_WEBHOOK_TOKEN?.trim()) {
    return null;
  }
  return { apiKey, origin: redirectBase.data.origin };
}

export async function createInvoice(
  config: NonNullable<ReturnType<typeof getXenditConfig>>,
  reference: string,
  campaignTitle: string,
  donation: DonationInput,
) {
  const success = new URL('/donasi/sukses', config.origin);
  const failure = new URL('/donasi/gagal', config.origin);
  success.searchParams.set('ref', reference);
  failure.searchParams.set('ref', reference);

  const response = await fetch('https://api.xendit.co/v2/invoices', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${config.apiKey}:`).toString('base64')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      external_id: reference,
      amount: donation.amount,
      payment_methods: donation.payment_method ? [donation.payment_method] : undefined,
      currency: 'IDR',
      description: `Demo Donasi Baitul Quran Indonesia - ${campaignTitle}`,
      invoice_duration: 3600,
      payer_email: donation.donor_email ?? undefined,
      should_send_email: false,
      success_redirect_url: success.toString(),
      failure_redirect_url: failure.toString(),
    }),
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) throw new Error(`Xendit Invoice HTTP ${response.status}`);
  return invoiceResponse.parse(await response.json());
}
