const express = require('express');
const { route, RequestError } = require('../http');
const { body, id, text } = require('../validation');
const { getSchedule } = require('../schedules');
const { getOperator, createOperator } = require('./operators.service');

const operatorsRouter = express.Router();

async function requireOperator(value) {
  const operatorId = id(/^\d+$/.test(value) ? Number(value) : NaN, 'operatorId');
  const operator = await getOperator(operatorId);
  if (!operator) throw new RequestError(404, 'Operator not found');
  return operator;
}

operatorsRouter.get('/:operatorId', route(async (req, res) => {
  res.json(await requireOperator(req.params.operatorId));
}));

operatorsRouter.post('/', route(async (req, res) => {
  const { firstName, lastName } = body(req);
  const operatorId = await createOperator({
    firstName: firstName == null ? null : text(firstName, 'firstName'),
    lastName: text(lastName, 'lastName')
  });
  res.status(201).json(await getOperator(operatorId));
}));

operatorsRouter.get('/:operatorId/schedules', route(async (req, res) => {
  const operator = await requireOperator(req.params.operatorId);
  res.json(await getSchedule(operator.id));
}));

module.exports = { operatorsRouter };
