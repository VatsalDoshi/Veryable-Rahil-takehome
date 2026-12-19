const test = require('node:test');
const assert = require('node:assert/strict');
const { server } = require('./helpers/server');
const { business, assignment } = require('./helpers/fixtures');

test('exact schedule across businesses, operators, time, ties and restart', async t => {
  const { request, restart } = await server(t);
  const job = await assignment(request);
  const other = await request('/operators', { firstName: 'Alex', lastName: 'Lee' });
  const empty = await request('/operators', { firstName: 'Kim', lastName: 'Lee' });
  const second = {
    name: 'Warehouse', addressLine1: '2 Main', addressLine2: 'Dock B',
    city: 'Irving', state: 'TX', zip: '7000'
  };
  const company = await request('/businesses', second);
  const year = new Date().getUTCFullYear();
  const shift = y => ({ startTime: y + '-05-01 09:00:00', endTime: y + '-05-01 12:00:00' });
  const future = shift(year + 1);
  const past = shift(year - 1);
  await request('/ops', { ...job, ...future });
  await request('/ops', { ...job, ...future, operatorId: other.id, title: 'Loading' });
  await request('/ops', { ...job, ...past, businessId: company.id, title: 'Sorting', pay: 75 });
  await request('/ops', { ...job, ...future, businessId: company.id, title: 'Inventory' });

  const { name, ...address } = business;
  const { name: otherName, ...otherAddress } = second;
  const packing = { businessName: name, ...address, addressLine2: null, ...future, opTitle: 'Packing', pay: 105.5 };
  const expected = [
    { businessName: otherName, ...otherAddress, ...past, opTitle: 'Sorting', pay: 75 },
    packing,
    { businessName: otherName, ...otherAddress, ...future, opTitle: 'Inventory', pay: 105.5 }
  ];
  const schedule = (id, status) => request('/operators/' + id + '/schedules', undefined, status);
  assert.deepEqual(await schedule(job.operatorId), expected);
  assert.deepEqual(await schedule(other.id), [{ ...packing, opTitle: 'Loading' }]);
  assert.deepEqual(await schedule(empty.id), []);
  await schedule(999, 404);
  for (const id of ['%ZZ', '12abc', '-1', '0', '1.5', '9007199254740992']) await schedule(id, 400);
  await restart();
  assert.deepEqual(await schedule(job.operatorId), expected);
});
