const { query } = require('../../db');

function getSchedule(operatorId) {
  return query(`
    SELECT b.name AS businessName,
           o.title AS opTitle,
           o.payCents / 100.0 AS pay,
           o.startTime, o.endTime,
           b.addressLine1, b.addressLine2,
           b.city, b.state, b.zip
    FROM ops AS o
    JOIN businesses AS b ON b.id = o.businessId
    WHERE o.operatorId = ?
    ORDER BY o.startTime ASC, o.id ASC;
  `, [operatorId]);
}

module.exports = { getSchedule };
