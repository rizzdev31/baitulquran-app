import React from 'react';
import type { Metadata } from 'next';
import { CAMPAIGN_CONTENT } from '@/data/campaignContent';
import { LandingPageClient } from '@/components/landing/LandingPageClient';
import { listCampaignStats } from '@/lib/server/donations';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Baitul Quran Indonesia — Platform Donasi, Zakat & Wakaf Amanah',
  description:
    'Salurkan zakat, sedekah, wakaf produktif, dan bantuan kemanusiaan secara transparan dan mudah bersama Baitul Quran Indonesia.',
};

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
