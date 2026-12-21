import 'server-only';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import Database from 'better-sqlite3';
import { CAMPAIGN_CONTENT } from '@/data/campaignContent';

let database: Database.Database | undefined;

export function getDatabase() {
  if (database) return database;

  const url = process.env.DATABASE_URL?.trim() || 'file:./data/donasi.db';
  if (!url.startsWith('file:') || !url.slice(5)) {
    throw new Error('DATABASE_URL harus menunjuk ke file SQLite.');
  }
  const filename = resolve(url.slice(5));
  mkdirSync(dirname(filename), { recursive: true });

  const db = new Database(filename, { timeout: 5000 });
  try {
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    db.transaction(() => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS campaigns (
          id INTEGER PRIMARY KEY,
          slug TEXT NOT NULL UNIQUE,
          title TEXT NOT NULL,
          target_amount INTEGER NOT NULL CHECK (target_amount > 0),
          current_amount INTEGER NOT NULL DEFAULT 0 CHECK (current_amount >= 0),
          created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
        );

        CREATE TABLE IF NOT EXISTS donations (
          id INTEGER PRIMARY KEY,
          campaign_id INTEGER NOT NULL REFERENCES campaigns(id),
          external_id TEXT NOT NULL UNIQUE,
          xendit_invoice_id TEXT UNIQUE,
          invoice_url TEXT,
          donor_name TEXT NOT NULL,
          is_anonymous INTEGER NOT NULL CHECK (is_anonymous IN (0, 1)),
          donor_email TEXT,
          donor_phone TEXT,
          amount INTEGER NOT NULL CHECK (amount >= 10000),
          message TEXT,
          payment_method TEXT,
          status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PAID', 'EXPIRED', 'FAILED')),
          paid_at TEXT,
          created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
        );

        CREATE INDEX IF NOT EXISTS donations_paid_campaign ON donations(campaign_id, paid_at DESC, id DESC) WHERE status = 'PAID';
        CREATE INDEX IF NOT EXISTS donations_paid_recent ON donations(paid_at DESC, id DESC) WHERE status = 'PAID';

        CREATE TABLE IF NOT EXISTS webhook_logs (
          id INTEGER PRIMARY KEY,
          external_id TEXT,
          event_status TEXT NOT NULL,
          payload TEXT NOT NULL,
          received_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
        );
      `);

      const seed = db.prepare(`
        INSERT INTO campaigns (slug, title, target_amount) VALUES (?, ?, ?)
        ON CONFLICT(slug) DO NOTHING
      `);
      for (const campaign of CAMPAIGN_CONTENT) {
        seed.run(campaign.slug, campaign.title, campaign.targetAmount);
      }
    }).immediate();
    database = db;
    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}
