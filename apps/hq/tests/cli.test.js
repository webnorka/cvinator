const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const path = require('node:path');

const bin = path.join(__dirname, '..', 'bin', 'cvnator-hq');

test('CLI starts server and prints url', { timeout: 5000 }, async () => {
  const child = spawn('node', [bin, '--port', '0'], { stdio: ['ignore', 'pipe', 'pipe'] });

  try {
    const output = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('timeout')), 4000);
      child.stdout.once('data', (data) => {
        clearTimeout(timer);
        resolve(data.toString());
      });
      child.once('error', (err) => {
        clearTimeout(timer);
        reject(err);
      });
    });
    assert.match(output, /http:\/\/127.0.0.1:/);
  } finally {
    child.kill();
  }
});
