'use client';

import { revealLandingOnScroll } from '@/components/revealOnScroll';
import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Clock,
  Heart,
  RotateCcw,
  Users,
} from 'lucide-react';
import type { Campaign, CampaignCategory } from '@/types/donation';
import { calculateProgress, formatRupiah } from '@/lib/format';
import { ProgressBar } from '@/components/donation/ProgressBar';

interface CampaignGridProps {
  campaigns: Campaign[];
  activeCategory: CampaignCategory;
  searchQuery: string;
  onResetFilters: () => void;
}

export function CampaignGrid({
  campaigns,
  activeCategory,
  searchQuery,
  onResetFilters,
}: CampaignGridProps) {
  return (
    <section id="program-donasi" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      {/* Header */}
      <div ref={revealLandingOnScroll} className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#0F2747] sm:text-3xl">
            Bantu Saudara Kita
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Pilih program kebaikan yang ingin Anda dukung hari ini.
            {activeCategory !== 'Semua' && (
              <span className="ml-1.5 inline-flex items-center rounded-full bg-[#EFF5FF] px-2.5 py-0.5 text-xs font-semibold text-[#1554A8]">
                Kategori: {activeCategory}
              </span>
            )}
          </p>
        </div>

        {(activeCategory !== 'Semua' || searchQuery.trim() !== '') && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-[#1554A8] hover:underline sm:self-auto"
          >
            <RotateCcw className="h-4 w-4" />
            Tampilkan Semua Campaign
          </button>
        )}
      </div>

      {/* Empty State */}
      {campaigns.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-base font-semibold text-slate-800">
            Program yang Anda cari belum ditemukan
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Coba kata kunci lain atau lihat seluruh program aktif yang tersedia.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#1554A8] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#104287]"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="reveal-grid mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {campaigns.map((campaign) => {
            const { visualPercentage, formattedPercentage } = calculateProgress(
              campaign.collectedAmount,
              campaign.targetAmount
            );

            return (
              <article
                ref={revealLandingOnScroll}
                key={campaign.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition duration-200 hover:-translate-y-1 hover:shadow-lg"
              >
                {/* Cover Image */}
                <Link
                  href={`/campaign/${campaign.slug}`}
                  className="relative block aspect-[16/10] overflow-hidden bg-slate-100"
                >
                  <img
                    src={campaign.imageUrl}
                    alt={campaign.title}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-md bg-[#1554A8]/90 px-2.5 py-1 text-[10px] font-bold tracking-wider text-white backdrop-blur-xs">
                    {campaign.badgeLabel}
                  </span>
                </Link>

                {/* Card Body */}
                <div className="flex flex-1 flex-col p-4">
                  <Link
                    href={`/campaign/${campaign.slug}`}
                    className="line-clamp-2 text-base font-bold text-[#0F2747] transition group-hover:text-[#1554A8]"
                  >
                    {campaign.title}
                  </Link>

                  <div className="mt-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <span className="text-sm font-extrabold text-[#0F2747]">
                          {formatRupiah(campaign.collectedAmount)}
                        </span>
                        <span className="ml-1 text-xs text-slate-500">
                          terkumpul
                        </span>
                      </div>
                      <span className="text-xs font-bold text-[#1554A8]">
                        {formattedPercentage}
                      </span>
                    </div>

                    <div className="mt-2">
                      <ProgressBar percentage={visualPercentage} size="sm" />
                    </div>

                    <p className="mt-1.5 text-[11px] text-slate-500">
                      Target {formatRupiah(campaign.targetAmount)}
                    </p>
                  </div>

                  {/* Footer Meta */}
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-slate-400" />
                      {campaign.donorCount} Donatur
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      {campaign.daysLeft === null
                        ? 'Tanpa Batas Waktu'
                        : `${campaign.daysLeft} Hari Lagi`}
                    </span>
                  </div>

                  {/* CTA */}
                  <Link
                    href={`/campaign/${campaign.slug}`}
                    className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#1554A8]/25 bg-white py-2.5 text-xs font-bold text-[#1554A8] transition hover:border-[#1554A8] hover:bg-[#1554A8] hover:text-white"
                  >
                    <span>Donasi Sekarang</span>
                    <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500 transition group-hover:fill-current group-hover:text-current" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Mid Banner CTA (Meniru blok biru aksen pada referensi) */}
      <div ref={revealLandingOnScroll} className="mt-12 overflow-hidden rounded-2xl bg-gradient-to-r from-[#1554A8] to-[#0F3A78] p-6 text-white shadow-md sm:p-8">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-200">
              Kolaborasi Kebaikan
            </p>
            <h3 className="mt-1 text-xl font-bold sm:text-2xl">
              Ingin Menjadi Bagian dari Gerakan Wakaf & Pendidikan Qur’an?
            </h3>
            <p className="mt-1 text-sm text-blue-100">
              Mulai dari Rp 10.000, kebaikan Anda langsung tercatat transparan dan siap disalurkan.
            </p>
          </div>
          <Link
            href="/campaign/donasi-rutin-beasiswa-tahfidz"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-[#1554A8] shadow-sm transition hover:bg-blue-50"
          >
            Mulai Donasi Rutin
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
