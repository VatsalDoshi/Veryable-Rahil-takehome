const express = require('express');
const { route, RequestError } = require('../http');
const { id } = require('../validation');
const { getSchedule } = require('../schedules');
const { getOperator, createOperator } = require('./operators.service');

const operatorsRouter = express.Router();

operatorsRouter.get('/:operatorId', route(async (req, res) => {
  res.json(await getOperator(req.params.operatorId));
}));

operatorsRouter.post('/', route(async (req, res) => {
  const operatorId = await createOperator(req.body);
  res.status(201).json(await getOperator(operatorId));
}));

operatorsRouter.get('/:operatorId/schedules', route(async (req, res) => {
  const value = req.params.operatorId;
  const operatorId = id(/^\d+$/.test(value) ? Number(value) : NaN, 'operatorId');
  if (!await getOperator(operatorId)) throw new RequestError(404, 'Operator not found');
  res.json(await getSchedule(operatorId));
}));

module.exports = { operatorsRouter };
