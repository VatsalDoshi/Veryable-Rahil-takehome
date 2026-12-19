const { query, insert } = require('../../db');

async function getBusiness(id) {
  const [business] = await query(
    'SELECT id, name, addressLine1, addressLine2, city, state, zip, createdAt FROM businesses WHERE id = ?',
    [id]
  );
  return business;
}

async function createBusiness({ name, addressLine1, addressLine2, city, state, zip }) {
  const id = await insert(
    'INSERT INTO businesses (name, addressLine1, addressLine2, city, state, zip) VALUES (?, ?, ?, ?, ?, ?)',
    [name, addressLine1, addressLine2, city, state, zip]
  );
  return getBusiness(id);
}

module.exports = { getBusiness, createBusiness };
