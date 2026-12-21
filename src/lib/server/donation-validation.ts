import 'server-only';
import { z } from 'zod';
import { MIN_DONATION_AMOUNT, isDonationPhone, offerBjbForLargeDonation } from '@/lib/format';

export const DEFAULT_CAMPAIGN_SLUG = 'pray-for-padang';
export const campaignSlug = z.string().max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const externalId = z.string().regex(/^BQI-[0-9a-f-]{36}$/);
const optionalText = (max: number) => z.string().trim().max(max).optional().default('');

export const donationInput = z.object({
  campaign_slug: campaignSlug.default(DEFAULT_CAMPAIGN_SLUG),
  donor_name: optionalText(100),
  is_anonymous: z.boolean().default(false),
  donor_email: z.string().trim().max(254).pipe(z.email({ error: 'Alamat email tidak valid.' })).nullish(),
  donor_phone: z.string().trim().max(30).refine(isDonationPhone, 'Nomor WhatsApp tidak valid.').nullish(),
  amount: z.number().int().min(MIN_DONATION_AMOUNT, 'Nominal donasi minimal Rp 10.000.'),
  payment_method: z.literal('BJB').optional(),
  message: optionalText(280),
}).refine((data) => !data.payment_method || offerBjbForLargeDonation(data.amount), {
  path: ['payment_method'],
  message: 'Gunakan pilihan metode di halaman Xendit untuk nominal ini.',
}).refine((data) => data.is_anonymous || data.donor_name.length >= 2, {
  path: ['donor_name'],
  message: 'Masukkan nama minimal 2 karakter atau pilih donasi anonim.',
}).refine((data) => Boolean(data.donor_email || data.donor_phone), {
  path: ['donor_email'],
  message: 'Masukkan email atau nomor WhatsApp.',
});

export const webhookInput = z.object({
  external_id: z.string().min(1).max(255),
  status: z.string().min(1).max(40),
  id: z.string().min(1).max(255).optional(),
  amount: z.number().int().positive().optional(),
  paid_amount: z.number().int().positive().optional(),
  currency: z.string().optional(),
  paid_at: z.iso.datetime({ offset: true }).optional(),
  payment_method: z.string().trim().max(100).optional(),
});

export type DonationInput = z.infer<typeof donationInput>;
export type WebhookInput = z.infer<typeof webhookInput>;
