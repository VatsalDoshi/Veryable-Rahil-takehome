const test = require('node:test');
const assert = require('node:assert/strict');
const { server } = require('./helpers/server');
const { business } = require('./helpers/fixtures');

test('concurrent businesses preserve address strings and generate their own IDs', async t => {
  const { request } = await server(t);
  const ids = await Promise.all(Array.from({ length: 12 }, async (_, i) => {
    const name = business.name + i;
    const row = await request('/businesses', { ...business, name: ' ' + name, id: 999, createdAt: 'x' });
    assert.ok(row.id > 0 && row.id !== 999 && row.createdAt !== 'x');
    assert.deepEqual(row, { ...business, name, addressLine2: null, id: row.id, createdAt: row.createdAt });
    return row.id;
  }));
  assert.equal(new Set(ids).size, ids.length);
  for (const key of Object.keys(business)) {
    for (const value of [null, undefined, ' ', 42]) {
      await request('/businesses', { ...business, [key]: value }, 400);
    }
  }
  await request('/businesses', { ...business, addressLine2: ' ' }, 400);
});

test('request errors are JSON and do not expose internals', async t => {
  const { url, request } = await server(t);
  await request('/businesses', [], 400);
  for (const [body, type, status] of [
    ['{', 'application/json', 400], ['{}', 'text/plain', 415],
    [JSON.stringify({ name: 'x'.repeat(110000) }), 'application/json', 413]
  ]) {
    const res = await fetch(url() + '/businesses', {
      method: 'POST', body, headers: { 'Content-Type': type }
    });
    assert.equal(res.status, status);
    assert.equal(typeof (await res.json()).error, 'string');
  }
});
