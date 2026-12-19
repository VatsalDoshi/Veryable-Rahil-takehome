const express = require('express');
const { route } = require('../http');
const { getOperator, createOperator } = require('./operators.service');

const operatorsRouter = express.Router();

operatorsRouter.get('/:operatorId', route(async (req, res) => {
  res.json(await getOperator(req.params.operatorId));
}));

operatorsRouter.post('/', route(async (req, res) => {
  const id = await createOperator(req.body);
  res.status(201).json(await getOperator(id));
}));

module.exports = { operatorsRouter };
