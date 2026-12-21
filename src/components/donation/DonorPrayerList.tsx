'use client';

import { revealOnScroll } from '@/components/revealOnScroll';
import React, { useState } from 'react';
import { Heart, Quote } from 'lucide-react';
import type { DonorRecord } from '@/types/donation';
import { formatRupiah, getInitials } from '@/lib/format';

interface DonorPrayerListProps {
  donors: DonorRecord[];
  onToggleAamiin: (donorId: string) => void;
}

const AVATAR_COLORS = [
  'bg-emerald-700 text-white',
  'bg-rose-600 text-white',
  'bg-slate-800 text-white',
  'bg-teal-700 text-white',
  'bg-[#1554A8] text-white',
];

export function DonorPrayerList({
  donors,
  onToggleAamiin,
}: DonorPrayerListProps) {
  const [showAll, setShowAll] = useState(false);

  const displayedDonors = showAll ? donors : donors.slice(0, 5);

  return (
    <section
      id="riwayat-donasi"
      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6"
    >
      <div ref={revealOnScroll} className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-[#0F2747]">
            Riwayat Donasi & Doa
          </h2>
          <p className="text-xs text-slate-500">
            Klik tombol Aamiin untuk turut mendoakan para donatur
          </p>
        </div>

        {donors.length > 5 && (
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="text-xs font-bold text-[#1554A8] hover:underline"
          >
            {showAll ? 'Tampilkan 5' : 'Lihat 10 terbaru'}
          </button>
        )}
      </div>

      {donors.length === 0 ? (
        <p className="mt-6 text-center text-sm text-slate-500">
          Belum ada donasi terkonfirmasi untuk program ini.
        </p>
      ) : (
        <ul className="mt-5 divide-y divide-slate-100">
          {displayedDonors.map((donor, idx) => {
            const avatarColor = AVATAR_COLORS[idx % AVATAR_COLORS.length];

            return (
              <li ref={revealOnScroll} key={donor.id} className="py-4 first:pt-0 last:pb-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${avatarColor}`}
                    >
                      {getInitials(donor.name)}
                    </div>
                    <div>
                      <p className="text-sm font-bold break-all text-[#0F2747]">
                        {donor.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {donor.createdAtLabel}
                      </p>
                    </div>
                  </div>

                  <span className="shrink-0 text-sm font-extrabold text-[#0F2747]">
                    {formatRupiah(donor.amount)}
                  </span>
                </div>

                {/* Prayer Box */}
                {donor.prayer && (
                  <div className="mt-3 rounded-xl border border-slate-100 bg-[#F8FAFC] p-3.5 sm:ml-13">
                    <div className="flex items-start gap-2">
                      <Quote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1554A8]/50" />
                      <p className="min-w-0 text-xs leading-relaxed wrap-break-word text-slate-700 sm:text-sm">
                        {donor.prayer}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-end border-t border-slate-200/60 pt-2.5">
                      <button
                        type="button"
                        onClick={() => onToggleAamiin(donor.id)}
                        aria-pressed={Boolean(donor.hasAamiined)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition active:scale-95 ${
                          donor.hasAamiined
                            ? 'border-rose-200 bg-rose-50 text-rose-600'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-[#1554A8] hover:text-[#1554A8]'
                        }`}
                      >
                        <span>Aamiin</span>
                        <Heart
                          className={`h-3.5 w-3.5 ${
                            donor.hasAamiined
                              ? 'fill-rose-500 text-rose-500'
                              : 'text-[#1554A8]'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
