const test = require('node:test');
const assert = require('node:assert/strict');
const { createServer } = require('../src/server');

const rootDir = process.cwd();

test('GET /api/health returns ok', async () => {
  const server = createServer({ rootDir });
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();

  const res = await fetch(`http://127.0.0.1:${port}/api/health`);
  assert.equal(res.status, 200);
  const json = await res.json();
  assert.equal(json.ok, true);

  await new Promise((resolve) => server.close(resolve));
});
