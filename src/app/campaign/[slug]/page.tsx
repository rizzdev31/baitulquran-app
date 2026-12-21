import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCampaignBySlug } from '@/data/campaignContent';
import { DonationDetailClient } from '@/components/donation/DonationDetailClient';
import { getCampaignSnapshot } from '@/lib/server/donations';

export const dynamic = 'force-dynamic';

interface CampaignPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: CampaignPageProps): Promise<Metadata> {
  const { slug } = await params;
  const campaign = getCampaignBySlug(slug);

  if (!campaign) {
    return { title: 'Campaign Tidak Ditemukan — Baitul Quran Indonesia' };
  }

  return {
    title: `${campaign.title} — Baitul Quran Indonesia`,
    description: campaign.shortSummary,
  };
}

export default async function CampaignDetailPage({ params }: CampaignPageProps) {
  const { slug } = await params;
  const campaign = getCampaignBySlug(slug);

  if (!campaign) {
    notFound();
  }

  const { stats, donors } = getCampaignSnapshot(slug);
  if (!stats) notFound();
  const campaignWithStats = {
    ...campaign,
    targetAmount: stats.target_amount,
    collectedAmount: stats.current_amount,
    donorCount: stats.total_donors,
  };
  return <DonationDetailClient key={slug} campaign={campaignWithStats} paidDonations={donors} />;
}
