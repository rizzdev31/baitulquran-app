export type CampaignCategory =
  | 'Semua'
  | 'Zakat'
  | 'Sedekah'
  | 'Wakaf'
  | 'Qurban'
  | 'Donasi Otomatis'
  | 'Bencana Alam'
  | 'Kemanusiaan';

export interface CampaignUpdate {
  id: string;
  date: string;
  title: string;
  content: string;
}

export interface DonorRecord {
  id: string;
  name: string;
  amount: number;
  createdAtLabel: string;
  prayer?: string;
  hasAamiined?: boolean;
}

export interface CampaignContent {
  id: string;
  slug: string;
  title: string;
  category: Exclude<CampaignCategory, 'Semua'>;
  badgeLabel: string;
  imageUrl: string;
  targetAmount: number;
  daysLeft: number | null; // null berarti tanpa batas waktu
  shortSummary: string;
  fullDescription: string[];
  updates: CampaignUpdate[];
}

export interface Campaign extends CampaignContent {
  collectedAmount: number;
  donorCount: number;
}

export interface CampaignStats {
  slug: string;
  target_amount: number;
  current_amount: number;
  total_donors: number;
}

export type DonationStatus = 'PENDING' | 'PAID' | 'EXPIRED' | 'FAILED';

export interface PaidDonation {
  external_id: string;
  donor_name: string;
  amount: number;
  message: string | null;
  paid_at: string;
}

export interface DonationReceipt {
  external_id: string;
  donor_name: string;
  amount: number;
  status: DonationStatus;
  campaign_slug: string;
  payment_method: string | null;
  paid_at: string | null;
}

export interface NewsArticle {
  id: string;
  tag: string;
  title: string;
  excerpt: string;
  imageUrl: string;
  date: string;
}

export interface TestimonialItem {
  id: string;
  badge: string;
  badgeTone: 'amber' | 'blue' | 'emerald';
  quote: string;
  name: string;
  role: string;
  avatarInitials: string;
}
