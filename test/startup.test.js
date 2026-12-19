const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { server } = require('./helpers/server');

test('first request, concurrent operator identities and restart', async t => {
  const { request, restart } = await server(t);
  const rows = await Promise.all(Array.from({ length: 30 }, async (_, i) => {
    const input = { firstName: 'Worker ' + i, lastName: 'Lee' };
    const row = await request('/operators', input);
    assert.deepEqual(row, { ...input, id: row.id, createdAt: row.createdAt });
    assert.ok(row.id > 0 && row.createdAt);
    assert.deepEqual(await request('/operators/' + row.id), row);
    return row;
  }));
  assert.equal(new Set(rows.map(row => row.id)).size, rows.length);
  await restart();
  assert.deepEqual(await request('/operators/' + rows[0].id), rows[0]);
});

test('unusable database path prevents listening', () => {
  const result = spawnSync(process.execPath, ['app.js'], {
    env: { ...process.env, PORT: '0', DB_PATH: __dirname },
    timeout: 5000, encoding: 'utf8'
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /SQLITE_CANTOPEN/);
  assert.doesNotMatch(result.stdout, /listening/);
});
