const { query, insert } = require('../../db');

async function createOp({ operatorId, businessId, title, payCents, startTime, endTime }) {
  const id = await insert(`
    INSERT INTO ops (operatorId, businessId, title, payCents, startTime, endTime)
    VALUES (?, ?, ?, ?, ?, ?)
  `, [operatorId, businessId, title, payCents, startTime, endTime]);
  const [op] = await query(`
    SELECT id, operatorId, businessId, title, payCents / 100.0 AS pay, startTime, endTime, createdAt
    FROM ops WHERE id = ?
  `, [id]);
  return op;
}

module.exports = { createOp };
