const { spawn } = require('node:child_process');
const { mkdtempSync, rmSync } = require('node:fs');
const { join } = require('node:path');
const { tmpdir } = require('node:os');
const { once } = require('node:events');
const assert = require('node:assert/strict');

async function server(t) {
  const dir = mkdtempSync(join(tmpdir(), 'veryable-'));
  const file = join(dir, 'test.db');
  let child, base;

  async function stop() {
    if (child && child.exitCode === null && !child.signalCode) {
      const exited = once(child, 'exit');
      child.kill();
      await exited;
    }
  }
  t.after(async () => {
    await stop();
    rmSync(dir, { recursive: true, force: true });
  });

  async function restart() {
    await stop();
    child = spawn(process.execPath, [require.resolve('../../app')], {
      env: { ...process.env, DB_PATH: file, PORT: '0' }
    });
    let logs = '';
    let ready = false;
    child.stderr.on('data', chunk => { if (!ready) logs += chunk; });
    base = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(Error('Startup timeout ' + logs)), 5000);
      child.once('error', reject);
      child.once('exit', () => {
        clearTimeout(timer);
        reject(Error('Server exited ' + logs));
      });
      child.stdout.on('data', chunk => {
        if (ready) return;
        logs += chunk;
        const match = logs.match(/App listening at http:\/\/localhost:(\d+)\n/);
        if (match) {
          ready = true;
          clearTimeout(timer);
          resolve('http://127.0.0.1:' + match[1]);
        }
      });
    });
  }

  async function request(path, data, status = data === undefined ? 200 : 201) {
    const response = await fetch(base + path, data === undefined ? {} : {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await response.json();
    assert.equal(response.status, status, JSON.stringify(result));
    if (status >= 400) assert.equal(typeof result.error, 'string');
    return result;
  }

  await restart();
  return { request, restart, file, url: () => base };
}

module.exports = { server };
