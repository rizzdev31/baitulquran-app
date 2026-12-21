'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Bell,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Heart,
  Share2,
  Users,
} from 'lucide-react';
import type { Campaign, PaidDonation } from '@/types/donation';
import { calculateProgress, formatDonationDate, formatRupiah } from '@/lib/format';
import { ProgressBar } from './ProgressBar';
import { DonationFormCard } from './DonationFormCard';
import { DonorPrayerList } from './DonorPrayerList';

interface DonationDetailClientProps {
  campaign: Campaign;
  paidDonations: PaidDonation[];
}

export function DonationDetailClient({
  campaign,
  paidDonations,
}: DonationDetailClientProps) {
  const router = useRouter();
  const [reactions, setReactions] = useState<Record<string, boolean>>({});
  const [descExpanded, setDescExpanded] = useState<boolean>(false);
  const [sharedCopied, setSharedCopied] = useState<boolean>(false);

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === 'visible') router.refresh();
    };
    const timer = window.setInterval(refresh, 15_000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [router]);

  const { rawPercentage, visualPercentage, formattedPercentage } =
    calculateProgress(campaign.collectedAmount, campaign.targetAmount);
  const donors = paidDonations.map((donor) => ({
    id: donor.external_id,
    name: donor.donor_name,
    amount: donor.amount,
    createdAtLabel: formatDonationDate(donor.paid_at),
    prayer: donor.message ?? undefined,
    hasAamiined: Boolean(reactions[donor.external_id]),
  }));

  const handleShare = async () => {
    const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
    try {
      if (navigator.share) {
        await navigator.share({
          title: campaign.title,
          text: campaign.shortSummary,
          url: shareUrl,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        setSharedCopied(true);
        setTimeout(() => setSharedCopied(false), 2000);
      }
    } catch {
      // Pengguna membatalkan dialog share
    }
  };

  const scrollToForm = () => {
    const el = document.getElementById('form-donasi');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F7FB] pb-24 lg:pb-12">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/"
              aria-label="Kembali ke beranda"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-700 transition hover:bg-slate-100"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <h1 className="truncate text-sm font-bold text-[#0F2747] sm:text-base">
              {campaign.title}
            </h1>
          </div>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#EFF5FF] px-3 py-1.5 text-xs font-bold text-[#1554A8] transition hover:bg-[#DCEBFF]"
          >
            {sharedCopied ? (
              <>
                <Check className="h-4 w-4 text-emerald-600" />
                Tautan Disalin
              </>
            ) : (
              <>
                <Share2 className="h-4 w-4" />
                <span className="hidden sm:inline">Bagikan</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Content: Mobile 1-Column / Desktop 2-Column Sticky */}
      <main className="mx-auto max-w-6xl px-4 pt-5 sm:px-6 lg:pt-8">
        <div className="grid items-start gap-6 lg:grid-cols-12 lg:grid-rows-[auto_1fr]">
          <div className="lg:col-span-7">
            {/* Hero Image + Progress Card */}
            <article className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
              <div className="relative aspect-[16/10] w-full bg-slate-100">
                <img
                  src={campaign.imageUrl}
                  alt={campaign.title}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-4 top-4 rounded-md bg-[#1554A8]/90 px-3 py-1 text-xs font-bold tracking-wide text-white backdrop-blur-xs">
                  {campaign.badgeLabel}
                </span>
              </div>

              <div className="p-5 sm:p-6">
                <h2 className="text-xl font-extrabold text-[#0F2747] sm:text-2xl">
                  {campaign.title}
                </h2>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span>Kebutuhan Dana</span>
                  <span className="text-sm font-extrabold text-[#0F2747]">
                    {formatRupiah(campaign.targetAmount)}
                  </span>
                </div>

                <div className="mt-3 flex items-end justify-between gap-2">
                  <div>
                    <p className="text-xs text-slate-500">Terkumpul</p>
                    <p className="text-xl font-extrabold text-[#1554A8] sm:text-2xl">
                      {formatRupiah(campaign.collectedAmount)}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block rounded-full bg-[#EFF5FF] px-2.5 py-0.5 text-xs font-bold text-[#1554A8]">
                      {formattedPercentage}
                      {rawPercentage > 100 && ' (Melebihi Target)'}
                    </span>
                    <p className="mt-1 flex items-center justify-end gap-1 text-xs text-slate-500">
                      <Clock className="h-3.5 w-3.5" />
                      {campaign.daysLeft === null
                        ? 'Tanpa batas waktu'
                        : `${campaign.daysLeft} hari lagi`}
                    </p>
                  </div>
                </div>

                <div className="mt-3">
                  <ProgressBar percentage={visualPercentage} size="md" />
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Users className="h-4 w-4 text-[#1554A8]" />
                    <strong className="text-[#0F2747]">{campaign.donorCount}</strong> Donatur telah berpartisipasi
                  </span>
                  <a
                    href="#riwayat-donasi"
                    className="font-semibold text-[#1554A8] hover:underline"
                  >
                    Lihat Doa
                  </a>
                </div>
              </div>
            </article>

          </div>

          <aside className="lg:sticky lg:top-20 lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1">
            <DonationFormCard campaignSlug={campaign.slug} />
          </aside>

          <div className="space-y-5 lg:col-span-7 lg:col-start-1 lg:row-start-2">
            {/* Deskripsi Campaign (Expandable) */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
              <h2 className="text-base font-bold text-[#0F2747]">
                Deskripsi Campaign
              </h2>

              <div
                className={`relative mt-3 space-y-3 text-sm leading-relaxed text-slate-600 ${
                  !descExpanded ? 'max-h-36 overflow-hidden' : ''
                }`}
              >
                {campaign.fullDescription.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
                {!descExpanded && (
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white to-transparent" />
                )}
              </div>

              <button
                type="button"
                onClick={() => setDescExpanded((prev) => !prev)}
                className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-xs font-bold text-[#1554A8] transition hover:bg-[#EFF5FF]"
              >
                {descExpanded ? (
                  <>
                    Tutup Ringkasan
                    <ChevronUp className="h-4 w-4" />
                  </>
                ) : (
                  <>
                    Baca Selengkapnya
                    <ChevronDown className="h-4 w-4" />
                  </>
                )}
              </button>
            </section>

            {/* Kabar Terbaru */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-[#1554A8]" />
                <h2 className="text-base font-bold text-[#0F2747]">
                  Kabar Terbaru
                </h2>
              </div>

              {campaign.updates.length === 0 ? (
                <p className="mt-4 py-4 text-center text-sm text-slate-500">
                  Belum ada kabar terbaru untuk program ini.
                </p>
              ) : (
                <div className="mt-4 space-y-4">
                  {campaign.updates.map((upd) => (
                    <div
                      key={upd.id}
                      className="rounded-xl border border-slate-100 bg-slate-50/80 p-4"
                    >
                      <p className="text-[11px] font-semibold text-[#1554A8]">
                        {upd.date}
                      </p>
                      <h3 className="mt-1 text-sm font-bold text-[#0F2747]">
                        {upd.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                        {upd.content}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Riwayat Donasi & Doa */}
            <DonorPrayerList
              donors={donors}
              onToggleAamiin={(id) => setReactions((previous) => ({ ...previous, [id]: !previous[id] }))}
            />
          </div>
        </div>
      </main>

      {/* Mobile Sticky Bottom CTA Bar (Thumb-Friendly) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-4 py-3 shadow-[0_-4px_16px_rgba(15,39,71,0.08)] backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
          <div>
            <p className="text-[11px] text-slate-500">Terkumpul</p>
            <p className="text-sm font-extrabold text-[#0F2747]">
              {formatRupiah(campaign.collectedAmount)}
            </p>
          </div>
          <button
            type="button"
            onClick={scrollToForm}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#1554A8] px-5 py-3 text-sm font-bold text-white shadow-sm active:scale-[0.98]"
          >
            <Heart className="h-4 w-4 fill-current" />
            Donasi Sekarang
          </button>
        </div>
      </div>
    </div>
  );
}
