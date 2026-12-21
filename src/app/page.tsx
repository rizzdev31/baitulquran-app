import React from 'react';
import type { Metadata } from 'next';
import landingPreview from '@/assets/beranda-baitul-quran.jpg';
import { CAMPAIGN_CONTENT } from '@/data/campaignContent';
import { LandingPageClient } from '@/components/landing/LandingPageClient';
import { listCampaignStats } from '@/lib/server/donations';

export const dynamic = 'force-dynamic';

export function generateMetadata(): Metadata {
  const title = 'Baitul Quran Indonesia — Platform Donasi, Zakat & Wakaf Amanah';
  const description = 'Salurkan zakat, sedekah, wakaf produktif, dan bantuan kemanusiaan secara transparan dan mudah bersama Baitul Quran Indonesia.';
  const image = {
    url: landingPreview.src,
    width: landingPreview.width,
    height: landingPreview.height,
    type: 'image/jpeg',
    alt: 'Tampilan beranda Baitul Quran Indonesia dengan pilihan donasi dan pilar program.',
  };

  return {
    metadataBase: new URL(process.env.APP_URL || 'http://localhost:3000'),
    title,
    description,
    alternates: { canonical: '/' },
    openGraph: {
      type: 'website',
      url: '/',
      siteName: 'Baitul Quran Indonesia',
      locale: 'id_ID',
      title,
      description,
      images: [image],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

export default function HomePage() {
  const statsBySlug = new Map(listCampaignStats().map((stats) => [stats.slug, stats]));
  const campaigns = CAMPAIGN_CONTENT.map((content) => {
    const stats = statsBySlug.get(content.slug);
    return {
      ...content,
      targetAmount: stats?.target_amount ?? content.targetAmount,
      collectedAmount: stats?.current_amount ?? 0,
      donorCount: stats?.total_donors ?? 0,
    };
  });
  return <LandingPageClient initialCampaigns={campaigns} />;
}
