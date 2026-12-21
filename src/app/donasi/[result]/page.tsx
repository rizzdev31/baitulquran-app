import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DonationReceiptView } from '@/components/donation/DonationReceiptView';

export const metadata: Metadata = {
  title: 'Status Donasi | Baitul Quran Indonesia',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

export default async function DonationReceiptPage({ params, searchParams }: {
  params: Promise<{ result: string }>;
  searchParams: Promise<{ ref?: string | string[] }>;
}) {
  const { result } = await params;
  if (result !== 'sukses' && result !== 'gagal') notFound();
  const { ref } = await searchParams;
  const reference = typeof ref === 'string' && ref.length <= 40 ? ref : '';
  return <DonationReceiptView key={reference} reference={reference} />;
}
