const assert = require('node:assert/strict');
const { setTimeout: delay } = require('node:timers/promises');

const fetchReal = globalThis.fetch;
globalThis.fetch = async (input, options) => {
  const url = input instanceof Request ? input.url : String(input);
  if (url !== 'https://api.xendit.co/v2/invoices') return fetchReal(input, options);

  const invoice = JSON.parse(options.body);
  assert.equal(options.method, 'POST');
  const basic = Buffer.from(`${process.env.XENDIT_SECRET_KEY}:`).toString('base64');
  assert.equal(new Headers(options.headers).get('authorization'), `Basic ${basic}`);
  assert.equal(invoice.currency, 'IDR');
  if (invoice.amount === 59_000_000) {
    assert.deepEqual(invoice.payment_methods, ['BJB']);
  } else {
    assert.equal(invoice.payment_methods, undefined);
  }
  assert.equal(invoice.invoice_duration, 3600);
  assert.equal(invoice.should_send_email, false);
  assert.match(invoice.external_id, /^BQI-[a-f0-9-]{36}$/);
  assert.equal(invoice.success_redirect_url, `${process.env.APP_URL}/donasi/sukses?ref=${invoice.external_id}`);
  assert.equal(invoice.failure_redirect_url, `${process.env.APP_URL}/donasi/gagal?ref=${invoice.external_id}`);

  if (invoice.amount === 12_345) return Response.json({ error_code: 'TEST_ERROR' }, { status: 400 });
  if (invoice.amount === 45_000) await delay(650);

  return Response.json({
    id: `test-${invoice.external_id}`,
    invoice_url: `https://checkout.example.test/${invoice.external_id}`,
  });
};
