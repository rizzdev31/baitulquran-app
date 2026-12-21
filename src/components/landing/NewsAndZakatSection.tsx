'use client';

import { revealLandingOnScroll } from '@/components/revealOnScroll';
import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Calculator,
  Facebook,
  Instagram,
  MessageCircle,
  Youtube,
} from 'lucide-react';
import { MOCK_NEWS } from '@/data/campaignContent';
import { formatRupiah, parseDigitsOnly } from '@/lib/format';

const NISAB_BULANAN = 7_000_000; // Estimasi nisab bulanan setara 85gr emas / 12

export function NewsAndZakatSection() {
  const [incomeInput, setIncomeInput] = useState<string>('10.000.000');

  const incomeValue = useMemo(() => parseDigitsOnly(incomeInput), [incomeInput]);
  const isWajibZakat = incomeValue >= NISAB_BULANAN;
  const zakatAmount = isWajibZakat ? Math.round(incomeValue * 0.025) : 0;

  const handleIncomeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const numeric = parseDigitsOnly(e.target.value);
    setIncomeInput(numeric > 0 ? formatRupiah(numeric, false) : '');
  };

  return (
    <section id="kabar-lapangan" className="bg-[#F4F7FB] py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left: Kabar dari Lapangan */}
          <div className="lg:col-span-8">
            <div ref={revealLandingOnScroll} className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="text-2xl font-extrabold text-[#0F2747]">
                  Kabar dari Lapangan
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Kisah program, penyaluran amanah, dan kolaborasi kebaikan.
                </p>
              </div>
              <a
                href="#program-donasi"
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#1554A8] hover:underline"
              >
                Jelajahi Semua Kabar
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>

            <div className="reveal-grid mt-6 grid gap-5 sm:grid-cols-3">
              {MOCK_NEWS.map((article) => (
                <article
                  ref={revealLandingOnScroll}
                  key={article.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition hover:shadow-md"
                >
                  <div className="relative aspect-[16/10] bg-slate-100">
                    <img
                      src={article.imageUrl}
                      alt={article.title}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute left-3 top-3 rounded-md bg-[#1554A8] px-2 py-0.5 text-[10px] font-bold text-white">
                      {article.tag}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <p className="text-[11px] font-medium text-slate-400">
                      {article.date}
                    </p>
                    <h3 className="mt-1 line-clamp-2 text-sm font-bold text-[#0F2747]">
                      {article.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 flex-1 text-xs leading-relaxed text-slate-600">
                      {article.excerpt}
                    </p>
                    <Link
                      href="/campaign/pray-for-padang"
                      className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#1554A8] hover:underline"
                    >
                      Baca Selengkapnya
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Right: Widget Kalkulator Zakat + Media Sosial */}
          <div id="kalkulator-zakat" className="flex flex-col gap-5 lg:col-span-4">
            {/* Kalkulator Zakat Card */}
            <div ref={revealLandingOnScroll} className="rounded-2xl bg-gradient-to-br from-[#1554A8] to-[#0E3F83] p-6 text-white shadow-md">
              <div className="flex items-center gap-2">
                <Calculator className="h-5 w-5 text-sky-200" />
                <h3 className="text-lg font-bold">Hitung & Tunaikan Zakatmu</h3>
              </div>
              <p className="mt-1 text-xs text-blue-100">
                Kalkulator cepat zakat penghasilan (2,5%) sesuai estimasi nisab bulanan.
              </p>

              <div className="mt-4">
                <label
                  htmlFor="zakat-income"
                  className="block text-xs font-medium text-blue-100"
                >
                  Penghasilan Bulanan (Rp)
                </label>
                <div className="mt-1.5 flex items-center rounded-xl bg-white/15 px-3 py-2 ring-1 ring-white/25 focus-within:bg-white/20">
                  <span className="text-sm font-semibold text-blue-100">Rp</span>
                  <input
                    id="zakat-income"
                    type="text"
                    inputMode="numeric"
                    value={incomeInput}
                    onChange={handleIncomeChange}
                    placeholder="0"
                    className="ml-2 w-full bg-transparent text-sm font-bold text-white placeholder:text-blue-200/70 focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-3 rounded-xl bg-white/10 p-3 text-xs">
                {isWajibZakat ? (
                  <div className="flex items-center justify-between">
                    <span className="text-blue-100">Kewajiban Zakat (2,5%):</span>
                    <span className="text-sm font-extrabold text-white">
                      {formatRupiah(zakatAmount)}
                    </span>
                  </div>
                ) : (
                  <p className="text-blue-100">
                    Di bawah estimasi nisab ({formatRupiah(NISAB_BULANAN)}/bln). Anda tetap dapat menunaikan infaq/sedekah terbaik.
                  </p>
                )}
              </div>

              <div className="mt-4 flex flex-col gap-2">
                <Link
                  href="/campaign/zakat-untuk-wilayah-bencana"
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-white py-2.5 text-sm font-bold text-[#1554A8] transition hover:bg-blue-50"
                >
                  Tunaikan Zakat Sekarang
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Social Media Card */}
            <div ref={revealLandingOnScroll} className="rounded-2xl bg-[#0F2747] p-6 text-white shadow-md">
              <h3 className="text-base font-bold">Lebih Dekat dengan Baitul Quran</h3>
              <p className="mt-1 text-xs text-slate-300">
                Ikuti laporan penyaluran dan inspirasi kebaikan harian kami.
              </p>
              <div className="mt-4 grid grid-cols-4 gap-2">
                {[
                  { label: 'WhatsApp', icon: MessageCircle },
                  { label: 'Instagram', icon: Instagram },
                  { label: 'Facebook', icon: Facebook },
                  { label: 'YouTube', icon: Youtube },
                ].map((social) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={social.label}
                      href="#kontak"
                      className="flex flex-col items-center gap-1.5 rounded-xl bg-white/10 px-2 py-3 text-[11px] font-medium text-slate-100 transition hover:bg-white/20"
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.75} />
                      <span>{social.label}</span>
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}