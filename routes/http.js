class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const route = handler => (req, res, next) => {
  Promise.resolve().then(() => handler(req, res)).catch(next);
};

function errors(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error instanceof RequestError) {
    return res.status(error.status).json({ error: error.message });
  }
  if (error instanceof URIError && error.status === 400) {
    return res.status(400).json({ error: 'Malformed URL encoding' });
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Malformed JSON' });
  }
  if (error.status === 413 || error.status === 415) {
    const message = error.status === 413 ? 'Request too large' : 'Unsupported media type';
    return res.status(error.status).json({ error: message });
  }
  console.error(error.code || error.name, req.method, req.path);
  res.status(500).json({ error: 'Internal server error' });
}

module.exports = { RequestError, route, errors };
