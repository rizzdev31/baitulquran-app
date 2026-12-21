import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { DonationSplash } from '@/components/DonationSplash';
import './globals.css';

export const metadata: Metadata = { title: 'Baitul Quran Indonesia' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body>
        <DonationSplash />
        <div className="bg-[#0F2747] px-4 py-1.5 text-center text-xs font-semibold text-white">
          Demo donasi · Pembayaran simulasi melalui Xendit Test Mode
        </div>
        {children}
      </body>
    </html>
  );
}
