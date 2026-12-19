const test = require('node:test');
const assert = require('node:assert/strict');
const { server } = require('./helpers/server');

test('invalid names and non-object bodies are rejected before inserting an operator', async t => {
  const { request } = await server(t);
  for (const lastName of [undefined, null, '', ' \t\n', false, 0, [], {}]) {
    const error = await request('/operators', { firstName: 'Alex', lastName }, 400);
    assert.deepEqual(error, { error: 'lastName must be nonblank text' });
  }
  for (const firstName of ['', '  ', false, 123, [], {}]) {
    const error = await request('/operators', { firstName, lastName: 'Lee' }, 400);
    assert.deepEqual(error, { error: 'firstName must be nonblank text' });
  }
  await request('/operators', [], 400);
  await request('/operators/1', undefined, 404);
});

test('operator and schedule lookups distinguish malformed IDs from missing operators', async t => {
  const { request } = await server(t);
  for (const suffix of ['', '/schedules']) {
    for (const value of ['0', '-1', '1.5', '1e2', '12abc', '%20', '%ZZ', '9007199254740992']) {
      await request('/operators/' + value + suffix, undefined, 400);
    }
    for (const value of ['9999', '9007199254740991']) {
      const error = await request('/operators/' + value + suffix, undefined, 404);
      assert.deepEqual(error, { error: 'Operator not found' });
    }
  }
});

test('operator creation preserves optional first names and server-owned fields', async t => {
  const { request } = await server(t);
  for (const firstName of [undefined, null, '  Zoë  ']) {
    const row = await request('/operators', {
      id: -10, createdAt: 'ignored', firstName, lastName: "  O'Neill  "
    });
    assert.ok(Number.isSafeInteger(row.id) && row.id > 0);
    assert.match(row.createdAt, /^\d{4}-\d{2}-\d{2} /);
    assert.equal(row.firstName, firstName == null ? null : 'Zoë');
    assert.equal(row.lastName, "O'Neill");
    assert.deepEqual(await request('/operators/' + row.id), row);
    assert.deepEqual(await request('/operators/' + row.id + '/schedules'), []);
  }
});

test('operator POST rejects malformed JSON and unsupported content types', async t => {
  const { url } = await server(t);
  for (const [type, body, expected] of [
    ['application/json', '{', 400],
    ['application/json', 'null', 400],
    ['application/json', '', 400],
    ['text/plain', '{}', 415],
    ['application/json', JSON.stringify({ lastName: 'x'.repeat(110000) }), 413]
  ]) {
    const response = await fetch(url() + '/operators', {
      method: 'POST', headers: { 'Content-Type': type }, body
    });
    assert.equal(response.status, expected);
    assert.equal(typeof (await response.json()).error, 'string');
  }
});
