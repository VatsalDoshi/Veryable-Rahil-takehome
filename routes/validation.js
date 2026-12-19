const { RequestError } = require('./http');

function body(req) {
  if (!req.is('application/json')) throw new RequestError(415, 'Expected application/json');
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    throw new RequestError(400, 'Expected a JSON object');
  }
  return req.body;
}

function text(value, field) {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  if (!trimmed) {
    throw new RequestError(400, field + ' must be nonblank text');
  }
  return trimmed;
}

function id(value, field) {
  if (!Number.isSafeInteger(value) || value < 1) {
    throw new RequestError(400, field + ' must be a positive integer');
  }
  return value;
}

module.exports = { body, text, id };
