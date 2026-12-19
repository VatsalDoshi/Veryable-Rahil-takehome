const express = require('express');
const { once } = require('node:events');
const { open, seed, close } = require('./db');
const { operatorsRouter, businessesRouter, opsRouter } = require('./routes');
const { errors } = require('./routes/http');

const app = express();
app.get('/', (req, res) => res.send('Hello World!'));
app.use(express.json());
app.use('/operators', operatorsRouter);
app.use('/businesses', businessesRouter);
app.use('/ops', opsRouter);
app.use(errors);

async function start() {
  await open();
  await seed();
  const server = app.listen(Number(process.env.PORT ?? 3000));
  await once(server, 'listening');
  console.log('App listening at http://localhost:' + server.address().port);

  function stop() {
    server.close(() => close().catch(fail));
  }
  process.once('SIGTERM', stop);
  process.once('SIGINT', stop);
}

function fail(error) {
  console.error(error.message);
  process.exitCode = 1;
}

start().catch(async error => {
  fail(error);
  await close().catch(fail);
});
