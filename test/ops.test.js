const test = require('node:test');
const assert = require('node:assert/strict');
const { Database } = require('sqlite3');
const { server } = require('./helpers/server');
const { assignment } = require('./helpers/fixtures');

test('concurrent jobs preserve numeric pay and hide cents', async t => {
  const { request } = await server(t);
  const job = await assignment(request);
  const rows = await Promise.all([0, 0.29, 19.99, 105.50].map(async pay => {
    const data = { ...job, title: 'Job ' + pay, pay };
    const row = await request('/ops', { ...data, payCents: 1 });
    assert.deepEqual(row, { ...data, id: row.id, createdAt: row.createdAt });
    return row;
  }));
  assert.equal(new Set(rows.map(row => row.id)).size, rows.length);
  const schedule = await request('/operators/' + job.operatorId + '/schedules');
  assert.deepEqual(schedule.map(row => row.pay), rows.sort((a,b) => a.id - b.id).map(row => row.pay));
});

test('invalid or orphaned jobs leave the schedule empty', async t => {
  const { request } = await server(t);
  const job = await assignment(request);
  const invalid = {
    pay: [null, -1, 10.999, '1', 1e16, undefined],
    title: [null, ' '], operatorId: ['1', 0, 1.2], businessId: [null, -1, 1e16],
    startTime: ['2024-02-29 04:60:00', '2024-02-29T01:00:00'],
    endTime: [job.startTime, '2024-02-29 07:00:00', '2024-02-29 24:00:00', '2024-03-01 00:01:00']
  };
  for (const date of ['2023-02-29', '2024-02-30']) {
    await request('/ops', { ...job, startTime: date + ' 08:00:00', endTime: date + ' 12:00:00' }, 400);
  }
  for (const [key, values] of Object.entries(invalid)) {
    for (const value of values) await request('/ops', { ...job, [key]: value }, 400);
  }
  for (const key of ['operatorId', 'businessId']) {
    await request('/ops', { ...job, [key]: 999 }, 404);
  }
  assert.deepEqual(await request('/operators/' + job.operatorId + '/schedules'), []);
});

test('SQLite rejects invalid writes and unexpected database failures return safe JSON', async t => {
  const { request, file } = await server(t);
  const job = await assignment(request);
  const db = new Database(file);
  const run = (sql, values = []) => new Promise((resolve, reject) => {
    db.run(sql, values, err => err ? reject(err) : resolve());
  });
  t.after(() => new Promise(resolve => db.close(resolve)));
  await run('PRAGMA foreign_keys = ON');
  const { operatorId: a, businessId: b, startTime: start, endTime: end } = job;
  for (const values of [[999,b,1,start,end], [a,999,1,start,end], [a,b,-1,start,end],
    [a,b,1.5,start,end], [a,b,10,end,start]]) {
    await assert.rejects(run(`INSERT INTO ops (operatorId,businessId,payCents,startTime,endTime,title)
      VALUES (?,?,?,?,?,'Test')`, values), { code: 'SQLITE_CONSTRAINT' });
  }
  await run('DROP TABLE ops');
  assert.deepEqual(await request('/ops', job, 500), { error: 'Internal server error' });
});
