import { campaignSlug, DEFAULT_CAMPAIGN_SLUG } from '@/lib/server/donation-validation';
import { getCampaignStats } from '@/lib/server/donations';
import { json } from '@/lib/server/http';

export function GET(request: Request) {
  const slug = campaignSlug.safeParse(new URL(request.url).searchParams.get('slug') ?? DEFAULT_CAMPAIGN_SLUG);
  if (!slug.success) return json({ error: 'Slug kampanye tidak valid.' }, 400);
  const stats = getCampaignStats(slug.data);
  if (!stats) return json({ error: 'Kampanye tidak ditemukan.' }, 404);
  return json({ target_amount: stats.target_amount, current_amount: stats.current_amount, total_donors: stats.total_donors });
}
