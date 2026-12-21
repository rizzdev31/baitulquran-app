import { revealLandingOnScroll } from '@/components/revealOnScroll';
import React from 'react';
import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';

export function Footer() {
  return (
    <footer id="kontak" className="bg-[#0F2747] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          {/* Brand Info */}
          <div ref={revealLandingOnScroll} className="lg:col-span-2">
            <BrandLogo className="w-29 rounded-md bg-white" />
            <p className="mt-2 text-xs text-slate-400">Lembaga Filantropi & Pendidikan</p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-300">
              Lembaga filantropi yang berkomitmen membangun masyarakat berdaya
              melalui pendidikan Al-Qur’an, kemanusiaan, dan wakaf produktif.
            </p>
          </div>

          {/* Tentang Kami */}
          <div ref={revealLandingOnScroll}>
            <h3 className="text-sm font-bold text-white">Tentang Kami</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><a href="#beranda" className="hover:text-white">Profil Lembaga</a></li>
              <li><a href="#beranda" className="hover:text-white">Visi & Misi</a></li>
              <li><a href="#beranda" className="hover:text-white">Tata Kelola & Legalitas</a></li>
              <li><a href="#kabar-lapangan" className="hover:text-white">Laporan Penyaluran</a></li>
            </ul>
          </div>

          {/* Program */}
          <div ref={revealLandingOnScroll}>
            <h3 className="text-sm font-bold text-white">Program Utama</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/campaign/pray-for-padang" className="hover:text-white">
                  Kemanusiaan & Bencana
                </Link>
              </li>
              <li>
                <Link href="/campaign/zakat-untuk-wilayah-bencana" className="hover:text-white">
                  Zakat Maal & Profesi
                </Link>
              </li>
              <li>
                <Link href="/campaign/wakaf-produktif" className="hover:text-white">
                  Wakaf Produktif
                </Link>
              </li>
              <li>
                <Link href="/campaign/donasi-rutin-beasiswa-tahfidz" className="hover:text-white">
                  Beasiswa Tahfidz
                </Link>
              </li>
            </ul>
          </div>

          {/* Kontak */}
          <div ref={revealLandingOnScroll}>
            <h3 className="text-sm font-bold text-white">Kontak Kami</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />
                <span>
                  Komplek Timah Blok CC III No. 19, Kelapa Dua, Cimanggis, Kota Depok 16451
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-sky-300" />
                <span>+62 817-0198-838</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-sky-300" />
                <span>bqindonesia@gmail.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} Baitul Quran Indonesia. Hak cipta dilindungi.</p>
          <div className="flex items-center gap-5">
            <a href="#beranda" className="hover:text-white">Kebijakan Privasi</a>
            <a href="#beranda" className="hover:text-white">Syarat & Ketentuan</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
