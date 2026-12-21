'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CircleCheck, CircleX, Clock, LoaderCircle, RefreshCw } from 'lucide-react';
import type { DonationReceipt, DonationStatus } from '@/types/donation';
import { formatDonationDate, formatRupiah } from '@/lib/format';

const statusCopy = {
  PENDING: { icon: Clock, tone: 'bg-blue-50 text-blue-700', title: 'Menunggu konfirmasi', description: 'Pembayaran masih menunggu konfirmasi dari Xendit.' },
  PAID: { icon: CircleCheck, tone: 'bg-emerald-50 text-emerald-700', title: 'Donasi berhasil', description: 'Terima kasih telah berpartisipasi dalam demo ini.' },
  EXPIRED: { icon: CircleX, tone: 'bg-rose-50 text-rose-700', title: 'Tautan pembayaran kedaluwarsa', description: 'Buat donasi baru untuk mendapatkan tautan pembayaran baru.' },
  FAILED: { icon: CircleX, tone: 'bg-rose-50 text-rose-700', title: 'Pembayaran gagal', description: 'Coba buat kembali donasi melalui halaman program.' },
} satisfies Record<DonationStatus, { icon: typeof Clock; tone: string; title: string; description: string }>;

export function DonationReceiptView({ reference }: { reference: string }) {
  const [receipt, setReceipt] = useState<DonationReceipt>();
  const [version, setVersion] = useState(0);
  const [checking, setChecking] = useState(Boolean(reference));
  const [error, setError] = useState(reference ? '' : 'Tautan pembayaran ini tidak memiliki referensi donasi.');

  useEffect(() => {
    if (!reference) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;

    async function check(attempt: number) {
      try {
        const response = await fetch(`/api/donations/${encodeURIComponent(reference)}`, {
          cache: 'no-store', signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        if (response.status === 404) {
          setReceipt(undefined);
          setError('Referensi donasi tidak ditemukan.');
          setChecking(false);
          return;
        }
        if (!response.ok) throw new Error('Receipt request failed');
        const result: DonationReceipt = await response.json();
        if (controller.signal.aborted) return;
        setReceipt(result);
        setError('');
        if (result.status === 'PENDING' && attempt < 5) {
          timer = setTimeout(() => void check(attempt + 1), 2000);
          return;
        }
      } catch {
        if (controller.signal.aborted) return;
        setError('Status terbaru belum dapat dimuat. Silakan cek kembali.');
      }
      setChecking(false);
    }

    void check(0);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [reference, version]);

  const status = receipt ? statusCopy[receipt.status] : undefined;
  const Icon = status?.icon ?? (checking ? LoaderCircle : CircleX);
  const title = status?.title ?? (checking ? 'Memeriksa status donasi' : 'Status donasi tidak tersedia');
  const program = receipt ? `/campaign/${receipt.campaign_slug}` : '/#program-donasi';
  const retryDonation = receipt?.status === 'EXPIRED' || receipt?.status === 'FAILED';

  function checkAgain() {
    setChecking(true);
    setError('');
    setVersion((value) => value + 1);
  }

  return (
    <main className="grid min-h-[calc(100svh-28px)] place-items-center bg-[#F4F7FB] px-4 py-10 sm:py-16">
      <section className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
        <div aria-live="polite" className="text-center">
          <span className={`mx-auto grid h-16 w-16 place-items-center rounded-2xl ${status?.tone ?? 'bg-blue-50 text-blue-700'}`}>
            <Icon aria-hidden="true" className={`h-8 w-8 ${checking && !receipt ? 'animate-spin' : ''}`} />
          </span>
          <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-[#0F2747]">{title}</h1>
          {status && <p className="mt-2 text-sm text-slate-600">{status.description}</p>}
          {receipt?.status === 'PENDING' && checking && (
            <p className="mt-2 text-sm font-semibold text-[#1554A8]">Memeriksa status secara otomatis…</p>
          )}
          {error && <p className="mt-2 text-sm text-rose-700">{error}</p>}
        </div>

        {receipt && <dl className="mt-6 space-y-3 rounded-2xl bg-slate-50 p-4 text-sm sm:p-5">
          <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
            <dt className="text-slate-600">Donatur</dt><dd className="min-w-0 font-semibold break-all">{receipt.donor_name}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-600">Nominal</dt><dd className="font-extrabold">{formatRupiah(receipt.amount)}</dd>
          </div>
          {receipt.payment_method && <div className="flex justify-between gap-4">
            <dt className="text-slate-600">Metode pembayaran</dt><dd className="text-right font-semibold break-all">{receipt.payment_method}</dd>
          </div>}
          {receipt.paid_at && <div className="flex justify-between gap-4">
            <dt className="text-slate-600">Waktu pembayaran</dt><dd className="text-right font-semibold">{formatDonationDate(receipt.paid_at)} WIB</dd>
          </div>}
          <div className="border-t border-slate-200 pt-3">
            <dt className="text-xs text-slate-600">Referensi donasi</dt>
            <dd className="mt-1 font-mono text-xs break-all text-[#0F2747]">{receipt.external_id}</dd>
          </div>
        </dl>}

        <div className="mt-6 grid gap-3">
          {reference && !checking && (receipt?.status === 'PENDING' || Boolean(error)) && (
            <button type="button" onClick={checkAgain} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-[#1554A8] hover:bg-blue-50">
              <RefreshCw className="h-4 w-4" aria-hidden="true" /> Cek Status Lagi
            </button>
          )}
          <Link href={retryDonation ? `${program}#form-donasi` : program} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1554A8] px-4 py-3 text-sm font-bold text-white hover:bg-[#104287]">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {retryDonation ? 'Coba Donasi Lagi' : 'Kembali ke Program Donasi'}
          </Link>
        </div>
      </section>
    </main>
  );
}
