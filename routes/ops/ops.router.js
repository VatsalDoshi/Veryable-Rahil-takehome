const express = require('express');
const { RequestError, route } = require('../http');
const { body, id, text } = require('../validation');
const { getOperator } = require('../operators/operators.service');
const { getBusiness } = require('../businesses/businesses.service');
const { createOp } = require('./ops.service');

const opsRouter = express.Router();

function cents(pay) {
  // Convert decimal digits directly so 0.29 is accepted without rounding 10.999.
  const match = typeof pay === 'number' && /^(\d+)(?:\.(\d{1,2}))?$/.exec(String(pay));
  if (match) {
    const amount = Number(match[1] + (match[2] || '').padEnd(2, '0'));
    if (Number.isSafeInteger(amount) && amount / 100 === pay) return amount;
  }
  throw new RequestError(400, 'pay must be a nonnegative number with at most two decimal places');
}

function timestamp(value, field) {
  if (typeof value === 'string' && /^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(value)) {
    // Round-trip in UTC only to detect normalized dates, independent of the host timezone.
    const iso = value.replace(' ', 'T') + '.000Z';
    const date = new Date(iso);
    if (Number.isFinite(date.getTime()) && date.toISOString() === iso) return value;
  }
  throw new RequestError(400, field + ' must be a valid YYYY-MM-DD HH:mm:ss timestamp');
}

opsRouter.post('/', route(async (req, res) => {
  const data = body(req);
  const op = {
    operatorId: id(data.operatorId, 'operatorId'),
    businessId: id(data.businessId, 'businessId'),
    title: text(data.title, 'title'),
    payCents: cents(data.pay),
    startTime: timestamp(data.startTime, 'startTime'),
    endTime: timestamp(data.endTime, 'endTime')
  };
  if (op.endTime <= op.startTime || op.startTime.slice(0, 10) !== op.endTime.slice(0, 10)) {
    throw new RequestError(400, 'endTime must be later on the same day');
  }
  if (!await getOperator(op.operatorId)) throw new RequestError(404, 'Operator not found');
  if (!await getBusiness(op.businessId)) throw new RequestError(404, 'Business not found');
  res.status(201).json(await createOp(op));
}));

module.exports = { opsRouter };
