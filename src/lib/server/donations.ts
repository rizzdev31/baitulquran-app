import 'server-only';
import { randomUUID } from 'node:crypto';
import type { CampaignStats, DonationReceipt, PaidDonation } from '@/types/donation';
import { getDatabase } from './db';
import type { DonationInput, WebhookInput } from './donation-validation';

const publicName = "CASE WHEN d.is_anonymous = 1 THEN 'Hamba Allah' ELSE d.donor_name END AS donor_name";
const campaignStatsQuery = `
  SELECT c.slug, c.target_amount, c.current_amount,
    (SELECT COUNT(*) FROM donations d WHERE d.campaign_id = c.id AND d.status = 'PAID') AS total_donors
  FROM campaigns c
`;

export function getCampaignStats(slug: string) {
  return getDatabase().prepare<[string], CampaignStats>(`${campaignStatsQuery} WHERE c.slug = ?`).get(slug);
}

export function listCampaignStats() {
  return getDatabase().prepare<[], CampaignStats>(campaignStatsQuery).all();
}

export function getCampaignSnapshot(slug: string) {
  return getDatabase().transaction(() => ({ stats: getCampaignStats(slug), donors: listPaidDonations(10, slug) }))();
}

export function listPaidDonations(limit: number, slug?: string) {
  const select = `
    SELECT d.external_id, ${publicName}, d.amount, d.message, d.paid_at
    FROM donations d JOIN campaigns c ON d.campaign_id = c.id
    WHERE d.status = 'PAID'
  `;
  const order = 'ORDER BY d.paid_at DESC, d.id DESC LIMIT ?';
  const db = getDatabase();
  if (slug) {
    return db.prepare<[string, number], PaidDonation>(`${select} AND c.slug = ? ${order}`).all(slug, limit);
  }
  return db.prepare<[number], PaidDonation>(`${select} ${order}`).all(limit);
}

export function getDonationReceipt(externalId: string) {
  return getDatabase().prepare<[string], DonationReceipt>(`
    SELECT d.external_id, ${publicName}, d.amount, d.status, d.payment_method, d.paid_at, c.slug AS campaign_slug
    FROM donations d JOIN campaigns c ON d.campaign_id = c.id
    WHERE d.external_id = ?
  `).get(externalId);
}

export function startDonation(donation: DonationInput) {
  const db = getDatabase();
  const campaign = db.prepare<[string], { id: number; title: string }>(
    'SELECT id, title FROM campaigns WHERE slug = ?',
  ).get(donation.campaign_slug);
  if (!campaign) return;

  const reference = `BQI-${randomUUID()}`;
  db.prepare(`
    INSERT INTO donations (campaign_id, external_id, donor_name, is_anonymous, donor_email, donor_phone, amount, message)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(campaign.id, reference, donation.donor_name || 'Hamba Allah', Number(donation.is_anonymous),
    donation.donor_email ?? null, donation.donor_phone ?? null, donation.amount, donation.message || null);
  return { reference, campaignTitle: campaign.title };
}

export function attachInvoice(reference: string, invoice: { id: string; invoice_url: string }) {
  return getDatabase().prepare(`
    UPDATE donations SET xendit_invoice_id = ?, invoice_url = ?
    WHERE external_id = ? AND (xendit_invoice_id IS NULL OR xendit_invoice_id = ?)
  `).run(invoice.id, invoice.invoice_url, reference, invoice.id).changes === 1;
}

export function markDonationFailed(reference: string) {
  getDatabase().prepare("UPDATE donations SET status = 'FAILED' WHERE external_id = ? AND status = 'PENDING'").run(reference);
}

export function saveWebhook(raw: string, event: WebhookInput | null) {
  const db = getDatabase();
  return db.transaction(() => {
    db.prepare('INSERT INTO webhook_logs (external_id, event_status, payload) VALUES (?, ?, ?)')
      .run(event?.external_id ?? null, event?.status ?? 'INVALID', raw);

    if (!event || (event.status !== 'PAID' && event.status !== 'EXPIRED')) return 'ignored';
    const donation = db.prepare<[string], {
      id: number; campaign_id: number; status: string; xendit_invoice_id: string | null; amount: number;
    }>('SELECT id, campaign_id, status, xendit_invoice_id, amount FROM donations WHERE external_id = ?')
      .get(event.external_id);
    if (!donation) return 'unknown';
    if (donation.status === 'PAID') return 'duplicate';

    if (!event.id || (donation.xendit_invoice_id && event.id !== donation.xendit_invoice_id) ||
        (event.currency && event.currency !== 'IDR') ||
        (event.amount !== undefined && event.amount !== donation.amount) ||
        (event.status === 'PAID' && (event.paid_amount ?? event.amount) !== donation.amount)) {
      return 'mismatch';
    }

    const claimed = db.prepare('SELECT 1 FROM donations WHERE xendit_invoice_id = ? AND id != ?')
      .get(event.id, donation.id);
    if (claimed) return 'mismatch';

    if (event.status === 'EXPIRED') {
      db.prepare("UPDATE donations SET status = 'EXPIRED', xendit_invoice_id = ? WHERE id = ? AND status IN ('PENDING', 'FAILED')")
        .run(event.id, donation.id);
      return 'expired';
    }

    const paidAt = event.paid_at ? new Date(event.paid_at).toISOString() : new Date().toISOString();
    const update = db.prepare(`
      UPDATE donations SET status = 'PAID', xendit_invoice_id = ?, paid_at = ?, payment_method = ?
      WHERE id = ? AND status != 'PAID'
    `).run(event.id, paidAt, event.payment_method || null, donation.id);
    if (update.changes === 1) {
      db.prepare('UPDATE campaigns SET current_amount = current_amount + ? WHERE id = ?')
        .run(donation.amount, donation.campaign_id);
    }
    return 'paid';
  }).immediate();
}

export function resetDemo() {
  const db = getDatabase();
  db.transaction(() => {
    db.exec('DELETE FROM webhook_logs; DELETE FROM donations; UPDATE campaigns SET current_amount = 0;');
  }).immediate();
}
