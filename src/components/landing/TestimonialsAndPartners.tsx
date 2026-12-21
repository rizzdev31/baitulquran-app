import { revealLandingOnScroll } from '@/components/revealOnScroll';
import React from 'react';
import { Quote } from 'lucide-react';
import { MEDIA_PARTNERS, MOCK_TESTIMONIALS } from '@/data/campaignContent';

const BADGE_TONES: Record<'amber' | 'blue' | 'emerald', string> = {
  amber: 'bg-amber-50 text-amber-700',
  blue: 'bg-blue-50 text-[#1554A8]',
  emerald: 'bg-emerald-50 text-emerald-700',
};

export function TestimonialsAndPartners() {
  return (
    <>
      {/* Testimonials */}
      <section id="testimoni" className="bg-[#F4F7FB] pb-16 pt-4">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 ref={revealLandingOnScroll} className="text-2xl font-extrabold text-[#0F2747]">
            Pengalaman Bersama Baitul Quran
          </h2>
          <p ref={revealLandingOnScroll} className="mt-1 text-sm text-slate-600">
            Cerita nyata dari penerima manfaat, donatur, dan mitra kebaikan.
          </p>

          <div className="reveal-grid mt-7 grid gap-6 md:grid-cols-3">
            {MOCK_TESTIMONIALS.map((item) => (
              <div
                ref={revealLandingOnScroll}
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${BADGE_TONES[item.badgeTone]}`}
                    >
                      {item.badge}
                    </span>
                    <Quote className="h-6 w-6 text-slate-200" />
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-slate-700">
                    “{item.quote}”
                  </p>
                </div>

                <div className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EFF5FF] text-xs font-bold text-[#1554A8]">
                    {item.avatarInitials}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#0F2747]">{item.name}</p>
                    <p className="text-xs text-slate-500">{item.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mitra Kolaborasi */}
      <section className="bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <h2 ref={revealLandingOnScroll} className="text-xl font-extrabold text-[#0F2747] sm:text-2xl">
            Mitra Kolaborasi & Media
          </h2>
          <p ref={revealLandingOnScroll} className="mt-1 text-xs font-semibold uppercase tracking-widest text-slate-400">
            Dipercaya dan Diliput Berbagai Media Nasional
          </p>

          <div ref={revealLandingOnScroll} className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
            {MEDIA_PARTNERS.map((partner) => (
              <div
                key={partner}
                className="flex items-center justify-center rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-4 text-sm font-bold tracking-tight text-slate-500 transition hover:border-[#1554A8]/25 hover:text-[#1554A8]"
              >
                {partner}
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}