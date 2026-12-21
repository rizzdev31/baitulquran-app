'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/BrandLogo';
import {
  Heart,
  LogIn,
  Menu,
  Search,
  X,
} from 'lucide-react';

interface NavbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

const NAV_LINKS = [
  { label: 'Beranda', href: '#beranda' },
  { label: 'Program', href: '#program-donasi' },
  { label: 'Kabar Lapangan', href: '#kabar-lapangan' },
  { label: 'Kalkulator Zakat', href: '#kalkulator-zakat' },
  { label: 'Testimoni', href: '#testimoni' },
];

export function Navbar({ searchQuery, onSearchChange }: NavbarProps) {
  const menuRef = useRef<HTMLDialogElement>(null);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 64rem)');
    const closeOnDesktop = () => {
      if (desktop.matches && menuRef.current?.open) menuRef.current.close();
    };
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link href="/" className="shrink-0" aria-label="Beranda Baitul Qur’an Indonesia">
          <BrandLogo className="w-22 sm:w-26" />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Navigasi Utama">
          {NAV_LINKS.map((item, idx) => (
            <a
              key={item.href}
              href={item.href}
              className={`text-sm font-medium transition-colors ${
                idx === 0
                  ? 'text-[#1554A8]'
                  : 'text-slate-600 hover:text-[#1554A8]'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          {searchOpen ? (
            <div className="relative hidden sm:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Cari program kebaikan..."
                aria-label="Cari program donasi"
                className="w-56 rounded-full border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-8 text-sm text-slate-800 outline-none transition focus:border-[#1554A8] focus:bg-white focus:ring-2 focus:ring-[#1554A8]/15"
                autoFocus
              />
              <button
                type="button"
                onClick={() => {
                  onSearchChange('');
                  setSearchOpen(false);
                }}
                aria-label="Tutup pencarian"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Buka pencarian"
              className="hidden h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:border-[#1554A8] hover:text-[#1554A8] sm:inline-flex"
            >
              <Search className="h-4 w-4" strokeWidth={1.75} />
            </button>
          )}

          <a
            href="#program-donasi"
            className="hidden items-center gap-1.5 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-[#1554A8] hover:text-[#1554A8] md:inline-flex"
          >
            <LogIn className="h-4 w-4" strokeWidth={1.75} />
            Masuk
          </a>

          <Link
            href="/campaign/pray-for-padang"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1554A8] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#104287] active:scale-[0.98]"
          >
            <span>Donasi Sekarang</span>
            <Heart className="h-3.5 w-3.5 fill-current" />
          </Link>

          <button
            type="button"
            onClick={() => menuRef.current?.showModal()}
            aria-haspopup="dialog"
            aria-controls="mobile-navigation"
            aria-label="Buka menu navigasi"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <dialog
        ref={menuRef}
        id="mobile-navigation"
        aria-label="Menu navigasi"
        className="mobile-navigation"
        onClick={(event) => {
          if (event.target === event.currentTarget) menuRef.current?.close();
        }}
      >
        <div className="ml-auto flex h-full w-80 max-w-[85vw] flex-col overflow-y-auto overscroll-contain bg-white p-6 shadow-2xl">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <BrandLogo className="w-22" />
            <button
              type="button"
              onClick={() => menuRef.current?.close()}
              aria-label="Tutup menu"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                aria-label="Cari program donasi"
                placeholder="Cari program donasi..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#1554A8] focus:bg-white"
              />
            </div>
          </div>

          <nav className="mt-5 flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => menuRef.current?.close()}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-[#1554A8]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="mt-auto flex flex-col gap-2.5 border-t border-slate-100 pt-4">
            <a
              href="#program-donasi"
              onClick={() => menuRef.current?.close()}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#1554A8] py-2.5 text-sm font-semibold text-[#1554A8]"
            >
              <LogIn className="h-4 w-4" />
              Masuk
            </a>
            <Link
              href="/campaign/pray-for-padang"
              onClick={() => menuRef.current?.close()}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1554A8] py-2.5 text-sm font-semibold text-white"
            >
              Donasi Sekarang
              <Heart className="h-4 w-4 fill-current" />
            </Link>
          </div>
        </div>
      </dialog>
    </header>
  );
}
