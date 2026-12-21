import { revealLandingOnScroll } from '@/components/revealOnScroll';
import React from 'react';
import Link from 'next/link';
import type { Campaign } from '@/types/donation';
import { calculateProgress, formatRupiah } from '@/lib/format';
import { ProgressBar } from '@/components/donation/ProgressBar';
import {
  ArrowRight,
  BookOpenCheck,
  Building2,
  HandHeart,
  Heart,
  HeartPulse,
  Sprout,
} from 'lucide-react';

const PILLARS = [
  { label: 'Pendidikan Qur’an', icon: BookOpenCheck },
  { label: 'Layanan Kesehatan', icon: HeartPulse },
  { label: 'Ekonomi & Pemberdayaan', icon: Sprout },
  { label: 'Aksi Kemanusiaan', icon: HandHeart },
  { label: 'Wakaf & Peradaban', icon: Building2 },
];

export function HeroSection({ campaign }: { campaign: Campaign }) {
  const { visualPercentage } = calculateProgress(campaign.collectedAmount, campaign.targetAmount);
  return (
    <section id="beranda" className="relative overflow-hidden bg-slate-900">
      {/* Background Image + Soft Atmospheric Gradient */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-35"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=1600&q=80')",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#EEF4FC]/95 via-[#EEF4FC]/85 to-[#0F2747]/40" />

      <div className="relative mx-auto max-w-7xl px-4 pb-24 pt-12 sm:px-6 lg:px-8 lg:pb-28 lg:pt-20">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Left Copy */}
          <div className="hero-copy lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3.5 py-1 text-xs font-semibold text-[#1554A8] shadow-xs ring-1 ring-[#1554A8]/15">
              #BergerakUntukKebaikan
            </span>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0F2747] sm:text-5xl lg:leading-[1.15]">
              Baitul Quran Indonesia
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-700 sm:text-lg">
              Jangan biarkan saudara kita berjuang sendirian. Bersama, kita
              hadirkan harapan lewat pendidikan Al-Qur’an, tanggap bencana, dan
              pemberdayaan umat yang berkelanjutan.
            </p>

            {/* Primary CTA Buttons */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href={`/campaign/${campaign.slug}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#1554A8] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#1554A8]/25 transition hover:bg-[#104287] active:scale-[0.98]"
              >
                <span>Donasi Sekarang</span>
                <Heart className="h-4 w-4 fill-current" />
              </Link>
              <a
                href="#program-donasi"
                className="inline-flex items-center gap-2 rounded-full border border-[#1554A8]/30 bg-white/90 px-6 py-3 text-sm font-semibold text-[#1554A8] backdrop-blur-xs transition hover:border-[#1554A8] hover:bg-white"
              >
                <span>Lihat Program</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>

            <div className="mt-8 max-w-sm rounded-2xl border border-white/70 bg-white/95 px-4 py-3.5">
              <p className="text-sm font-bold text-[#0F2747]">{campaign.title}</p>
              <div className="my-2 flex flex-wrap justify-between gap-1 text-xs text-slate-700">
                <span>{formatRupiah(campaign.collectedAmount)} terkumpul</span>
                <span>{campaign.donorCount} donatur</span>
              </div>
              <ProgressBar percentage={visualPercentage} size="sm" />
              <p className="mt-1.5 text-xs text-slate-600">Target {formatRupiah(campaign.targetAmount)}</p>
            </div>
          </div>

          {/* Right Floating Pillars Card */}
          <div ref={revealLandingOnScroll} className="lg:col-span-5 lg:justify-self-end">
            <div className="w-full max-w-sm rounded-2xl border border-white/70 bg-white/95 p-6 shadow-xl shadow-slate-900/10 backdrop-blur-md">
              <p className="text-xs font-bold uppercase tracking-wider text-[#1554A8]">
                Pilar Program Kami
              </p>
              <h2 className="mt-1 text-base font-bold text-[#0F2747]">
                Kebaikan untuk Perubahan Nyata
              </h2>
              <ul className="mt-4 divide-y divide-slate-100">
                {PILLARS.map((pillar) => {
                  const Icon = pillar.icon;
                  return (
                    <li
                      key={pillar.label}
                      className="flex items-center gap-3 py-2.5 text-sm font-medium text-slate-700"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EFF5FF] text-[#1554A8]">
                        <Icon className="h-4 w-4" strokeWidth={1.75} />
                      </span>
                      <span>{pillar.label}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
