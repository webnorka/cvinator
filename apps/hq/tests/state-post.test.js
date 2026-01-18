const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { createServer } = require('../src/server');

function makeRoot() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cvinator-hq-'));
  const agentsDir = path.join(dir, 'docs', 'agents');
  fs.mkdirSync(agentsDir, { recursive: true });
  fs.writeFileSync(path.join(agentsDir, 'state.json'), JSON.stringify({ v: 1 }));
  return dir;
}

test('POST /api/state overwrites state.json', async () => {
  const rootDir = makeRoot();
  const server = createServer({ rootDir });
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();

  try {
    const res = await fetch(`http://127.0.0.1:${port}/api/state`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ v: 2 })
    });
    assert.equal(res.status, 200);

    const raw = fs.readFileSync(path.join(rootDir, 'docs', 'agents', 'state.json'), 'utf-8');
    assert.equal(JSON.parse(raw).v, 2);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
