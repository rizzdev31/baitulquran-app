'use client';

import { revealLandingOnScroll } from '@/components/revealOnScroll';
import React from 'react';
import {
  Coins,
  HandHeart,
  Landmark,
  LayoutGrid,
  Repeat,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { CampaignCategory } from '@/types/donation';

interface QuickCategoryBarProps {
  activeCategory: CampaignCategory;
  onSelectCategory: (category: CampaignCategory) => void;
}

const CATEGORIES: {
  id: CampaignCategory;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}[] = [
  { id: 'Semua', label: 'Semua', icon: LayoutGrid },
  { id: 'Zakat', label: 'Zakat', icon: Coins },
  { id: 'Sedekah', label: 'Sedekah', icon: HandHeart },
  { id: 'Wakaf', label: 'Wakaf', icon: Landmark },
  { id: 'Qurban', label: 'Qurban', icon: Sparkles },
  { id: 'Donasi Otomatis', label: 'Donasi Otomatis', icon: Repeat },
];

export function QuickCategoryBar({
  activeCategory,
  onSelectCategory,
}: QuickCategoryBarProps) {
  return (
    <div className="relative z-20 mx-auto -mt-12 max-w-7xl px-4 sm:px-6 lg:px-8">
      <div ref={revealLandingOnScroll} className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-lg shadow-slate-900/5 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Heading */}
          <div className="shrink-0">
            <h2 className="text-base font-bold leading-snug text-[#0F2747]">
              Mulai Kebaikanmu
              <br className="hidden lg:block" /> Sekarang
            </h2>
          </div>

          {/* Interactive Category Chips */}
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:flex lg:flex-1 lg:items-center lg:justify-around">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isActive = activeCategory === cat.id;

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className={`group flex flex-col items-center gap-1.5 rounded-xl px-3 py-2.5 text-center transition-all ${
                    isActive
                      ? 'bg-[#EFF5FF] text-[#1554A8] ring-1 ring-[#1554A8]/40'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-[#1554A8]'
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
                      isActive
                        ? 'bg-[#1554A8] text-white shadow-xs'
                        : 'bg-slate-100 text-[#1554A8] group-hover:bg-[#E1ECFF]'
                    }`}
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.75} />
                  </span>
                  <span className="text-xs font-semibold leading-tight">
                    {cat.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Trust Badge */}
          <div className="flex items-center justify-between gap-3 rounded-xl bg-[#0F2747] px-4 py-3 text-white lg:w-56 lg:shrink-0">
            <div>
              <p className="text-xs font-bold leading-tight">
                Donasi Mudah & Aman
              </p>
              <p className="mt-0.5 text-[11px] text-blue-200">
                100% Amanah & Terverifikasi
              </p>
            </div>
            <ShieldCheck className="h-6 w-6 shrink-0 text-sky-300" strokeWidth={1.75} />
          </div>
        </div>
      </div>
    </div>
  );
}