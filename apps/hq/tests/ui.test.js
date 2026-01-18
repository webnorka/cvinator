const test = require('node:test');
const assert = require('node:assert/strict');
const { createServer } = require('../src/server');

const rootDir = process.cwd();

test('GET / serves HQ UI', async () => {
  const server = createServer({ rootDir });
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();

  try {
    const res = await fetch(`http://127.0.0.1:${port}/`);
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.match(html, /CVINATOR HQ/);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
