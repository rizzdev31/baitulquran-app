import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, mkdtempSync, rmSync, rmdirSync } from 'node:fs';
import net from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import test from 'node:test';
import Database from 'better-sqlite3';

const callbackToken = 'test-webhook-token';
const resetKey = 'test-reset-key';
const initialCampaign = { target_amount: 100_000_000, current_amount: 0, total_donors: 0 };
const anonymous = { donor_name: 'Nama Privat', donor_email: 'donatur@example.test', is_anonymous: true, amount: 25_000, message: 'Semoga bermanfaat.' };

async function waitFor(check, timeout = 15_000) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    const result = await check();
    if (result) return result;
    await delay(50);
  }
  throw new Error('Kondisi pengujian belum tercapai sebelum timeout.');
}

test('alur donasi SQLite dan Xendit Invoice v2', async (t) => {
  const entry = resolve('.next/standalone/server.js');
  assert.ok(existsSync(entry), 'Jalankan npm run build sebelum npm test.');

  const listener = net.createServer().listen(0, '127.0.0.1');
  await once(listener, 'listening');
  const { port } = listener.address();
  listener.close();
  await once(listener, 'close');

  const directory = mkdtempSync(join(tmpdir(), 'bqi-donations-'));
  const dbFile = join(directory, 'test.db');
  const origin = `http://127.0.0.1:${port}`;
  let server;
  let output = '';

  function launch() {
    server = spawn(process.execPath, ['--require', resolve('tests/fake-xendit.cjs'), entry], {
      env: {
        ...process.env, HOSTNAME: '127.0.0.1', PORT: String(port), APP_URL: origin,
        DATABASE_URL: `file:${dbFile}`, XENDIT_SECRET_KEY: 'xnd_development_test-fixture',
        XENDIT_WEBHOOK_TOKEN: callbackToken, DEMO_RESET_KEY: resetKey,
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    server.stdout.on('data', (data) => { output += data; });
    server.stderr.on('data', (data) => { output += data; });
  }

  async function stop() {
    if (server && server.exitCode === null && server.signalCode === null) {
      const exited = once(server, 'exit');
      server.kill();
      await exited;
    }
  }

  t.after(async () => {
    await stop();
    for (const suffix of ['-shm', '-wal', '']) rmSync(`${dbFile}${suffix}`, { force: true });
    rmdirSync(directory);
  });

  async function request(path, options) {
    const response = await fetch(`${origin}${path}`, options);
    return { code: response.status, body: await response.json(), cache: response.headers.get('cache-control') };
  }

  function post(path, body, headers) {
    return request(path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
  }

  function webhook(invoice, overrides, token = callbackToken) {
    return post('/api/webhooks/xendit', {
      id: `test-${invoice.external_id}`, external_id: invoice.external_id, status: 'PAID', currency: 'IDR',
      amount: 25_000, paid_amount: 25_000, payment_method: 'QRIS', paid_at: '2026-12-21T12:00:00+07:00',
      ...overrides,
    }, { 'x-callback-token': token });
  }

  function query(sql) {
    const db = new Database(dbFile, { readonly: true });
    try {
      return db.prepare(sql).get();
    } finally {
      db.close();
    }
  }

  function ready() {
    return waitFor(async () => {
      if (server.exitCode !== null) throw new Error(output);
      const response = await fetch(`${origin}/api/campaign`).catch(() => null);
      if (response && !response.ok) throw new Error(`HTTP ${response.status}\n${output}`);
      return response?.ok;
    });
  }

  launch();
  await ready();
  assert.deepEqual((await request('/api/campaign')).body, initialCampaign);
  assert.equal((await request('/api/campaign?slug=tidak-ada')).code, 404);
  assert.equal((await request('/api/donations?limit=-1')).code, 400);
  assert.deepEqual((await request('/api/donations')).body, []);
  assert.equal((await post('/api/donations', { ...anonymous, amount: 9999 })).code, 400);
  assert.equal((await post('/api/donations', { ...anonymous, amount: 59_000_000, payment_method: 'BJB' })).code, 201);
  assert.equal((await post('/api/donations', { ...anonymous, amount: 59_000_001 })).code, 201);
  assert.equal((await post('/api/donations', { ...anonymous, amount: 2_000_000_001, payment_method: 'BJB' })).code, 400);
  assert.equal((await post('/api/donations', { amount: 10_000, is_anonymous: true })).code, 400);
  assert.equal((await post('/api/donations', { ...anonymous, campaign_slug: 'tidak-ada' })).code, 404);
  assert.equal((await post('/api/demo/reset', {}, { 'x-demo-key': 'incorrect' })).code, 401);

  const created = await post('/api/donations', anonymous);
  assert.equal(created.code, 201, `${JSON.stringify(created.body)}\n${output}`);
  const invoice = created.body;
  assert.equal(invoice.status, 'PENDING');
  assert.equal(invoice.invoice_url, `https://checkout.example.test/${invoice.external_id}`);
  const receiptPath = `/api/donations/${invoice.external_id}`;
  const pending = await request(receiptPath);
  assert.equal(pending.body.status, 'PENDING');
  assert.equal(pending.cache, 'no-store');
  assert.deepEqual((await request('/api/donations')).body, []);
  assert.deepEqual((await request('/api/campaign')).body, initialCampaign);

  assert.equal((await webhook(invoice, {}, 'wrong-token')).code, 401);
  assert.equal(query('SELECT COUNT(*) AS count FROM webhook_logs').count, 0);
  assert.equal((await webhook(invoice, { paid_amount: 24_999 })).code, 200);
  assert.equal((await webhook(invoice, { id: 'wrong-invoice-id' })).code, 200);
  assert.equal((await webhook({ external_id: 'unrelated-invoice' })).code, 200);
  assert.equal((await request(receiptPath)).body.status, 'PENDING');

  const retries = await Promise.all(Array.from({ length: 8 }, () => webhook(invoice)));
  assert.ok(retries.every((result) => result.code === 200 && result.body.received));
  assert.equal((await webhook(invoice, { status: 'EXPIRED' })).code, 200);
  assert.equal(query('SELECT COUNT(*) AS count FROM webhook_logs').count, 12);
  assert.deepEqual((await request('/api/campaign')).body, { ...initialCampaign, current_amount: 25_000, total_donors: 1 });
  const receipt = (await request(receiptPath)).body;
  assert.deepEqual(receipt, {
    external_id: invoice.external_id, donor_name: 'Hamba Allah', amount: 25_000,
    status: 'PAID', payment_method: 'QRIS', paid_at: '2026-12-21T05:00:00.000Z', campaign_slug: 'pray-for-padang',
  });
  assert.deepEqual((await request('/api/donations?limit=1')).body, [{
    external_id: invoice.external_id, donor_name: 'Hamba Allah', amount: 25_000,
    message: anonymous.message, paid_at: receipt.paid_at,
  }]);

  const other = await post('/api/donations', {
    campaign_slug: 'bayar-fidyah', donor_name: 'Donatur Kedua', donor_phone: '081234567890', amount: 10_000,
  });
  assert.equal(other.code, 201);
  assert.equal((await webhook(other.body, { status: 'EXPIRED', amount: 10_000, paid_amount: undefined })).code, 200);
  assert.equal((await request(`/api/donations/${other.body.external_id}`)).body.status, 'EXPIRED');
  assert.deepEqual((await request('/api/donations?slug=bayar-fidyah')).body, []);
  assert.equal((await request('/api/campaign?slug=bayar-fidyah')).body.current_amount, 0);
  assert.equal((await webhook(other.body, { amount: 10_000, paid_amount: 10_000 })).code, 200);
  assert.equal((await request('/api/campaign?slug=bayar-fidyah')).body.current_amount, 10_000);
  assert.equal((await request('/api/donations?slug=bayar-fidyah')).body[0].donor_name, 'Donatur Kedua');
  assert.equal((await request('/api/campaign')).body.current_amount, 25_000);

  const failed = await post('/api/donations', { ...anonymous, amount: 12_345 });
  assert.equal(failed.code, 502);
  assert.equal(query('SELECT status FROM donations WHERE amount = 12345').status, 'FAILED');

  await stop();
  launch();
  await ready();
  assert.equal((await request('/api/campaign')).body.current_amount, 25_000);
  assert.equal((await request(receiptPath)).body.status, 'PAID');

  const creating = post('/api/donations', { ...anonymous, amount: 45_000 });
  const inFlight = await waitFor(() => query('SELECT status FROM donations WHERE amount = 45000'));
  assert.equal(inFlight.status, 'PENDING');
  assert.deepEqual((await post('/api/demo/reset', {}, { 'x-demo-key': resetKey })).body, { reset: true });
  assert.equal((await creating).code, 409);
  assert.equal((await request(receiptPath)).code, 404);
  assert.deepEqual((await request('/api/donations')).body, []);
  assert.deepEqual((await request('/api/campaign')).body, initialCampaign);
  assert.equal((await request('/api/campaign?slug=bayar-fidyah')).body.current_amount, 0);
  assert.equal(query('SELECT COUNT(*) AS count FROM webhook_logs').count, 0);
  assert.equal((await webhook(invoice)).code, 200);
  assert.deepEqual((await request('/api/campaign')).body, initialCampaign);
});
