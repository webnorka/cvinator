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
  fs.writeFileSync(path.join(agentsDir, 'mission-log.md'), '# Mission Log\n');
  return dir;
}

test('POST /api/log appends to mission-log.md', async () => {
  const rootDir = makeRoot();
  const server = createServer({ rootDir });
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();

  try {
    const res = await fetch(`http://127.0.0.1:${port}/api/log`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'Nueva entrada' })
    });
    assert.equal(res.status, 200);

    const raw = fs.readFileSync(path.join(rootDir, 'docs', 'agents', 'mission-log.md'), 'utf-8');
    assert.match(raw, /Nueva entrada/);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
