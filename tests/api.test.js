import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server/app.js';
import { buildSchedule } from '../src/emi.js';

// Start the real app on a random free port, then test it over HTTP.
let server;
let baseUrl;

before(async () => {
  server = createApp().listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

const post = (path, body) => fetch(baseUrl + path, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: typeof body === 'string' ? body : JSON.stringify(body),
});

test('GET /api/health returns ok', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  assert.equal((await res.json()).data.status, 'ok');
});

test('POST /api/emi/calculate returns EMI, interest and total', async () => {
  const res = await post('/api/emi/calculate', { amount: 500000, annualRate: 12, months: 60 });
  assert.equal(res.status, 200);
  const { data } = await res.json();
  assert.equal(data.emi, 11122);
  assert.equal(data.totalInterest, 167333);
  assert.equal(data.totalPayment, 667333);
  assert.equal(data.schedule, undefined);
});

test('includeSchedule returns a full amortization table', async () => {
  const res = await post('/api/emi/calculate', {
    amount: 120000, annualRate: 0, months: 12, includeSchedule: true,
  });
  const { data } = await res.json();
  assert.equal(data.schedule.length, 12);
  assert.equal(data.schedule[11].balance, 0);
});

test('missing and wrong-type fields return 400 with details', async () => {
  const res = await post('/api/emi/calculate', { amount: '500000' });
  assert.equal(res.status, 400);
  const { error } = await res.json();
  assert.equal(error.code, 'VALIDATION_ERROR');
  assert.match(error.details.amount, /number/);
  assert.match(error.details.annualRate, /required/);
  assert.match(error.details.months, /required/);
});

test('out-of-range values return 400, not a crash', async () => {
  const res = await post('/api/emi/calculate', { amount: -5, annualRate: 12, months: 60 });
  assert.equal(res.status, 400);
});

test('malformed JSON returns 400 INVALID_JSON', async () => {
  const res = await post('/api/emi/calculate', '{not json');
  assert.equal(res.status, 400);
  assert.equal((await res.json()).error.code, 'INVALID_JSON');
});

test('unknown route returns 404 in the same error shape', async () => {
  const res = await fetch(`${baseUrl}/api/nope`);
  assert.equal(res.status, 404);
  assert.equal((await res.json()).error.code, 'NOT_FOUND');
});

test('schedule principal adds up to the loan amount', () => {
  const { schedule } = buildSchedule(500000, 12, 60);
  const principalPaid = schedule.reduce((sum, row) => sum + row.principal, 0);
  assert.equal(principalPaid, 500000);
  assert.equal(schedule[59].balance, 0);
  // Early months are interest-heavy, later months principal-heavy.
  assert.ok(schedule[0].interest > schedule[59].interest);
});
