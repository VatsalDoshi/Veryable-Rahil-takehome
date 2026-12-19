const express = require('express');
const { route } = require('../http');
const { body, text } = require('../validation');
const { createBusiness } = require('./businesses.service');

const businessesRouter = express.Router();

businessesRouter.post('/', route(async (req, res) => {
  const data = body(req);
  const business = await createBusiness({
    name: text(data.name, 'name'),
    addressLine1: text(data.addressLine1, 'addressLine1'),
    addressLine2: data.addressLine2 == null ? null : text(data.addressLine2, 'addressLine2'),
    city: text(data.city, 'city'),
    state: text(data.state, 'state'),
    zip: text(data.zip, 'zip')
  });
  res.status(201).json(business);
}));

module.exports = { businessesRouter };
