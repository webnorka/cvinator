# CVINATOR HQ Server Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Construir un servidor local CLI (`cvnator-hq`) que visualice y edite `docs/agents/*` con UI web basica y actualizaciones en tiempo real.

**Architecture:** CLI Node.js levanta un servidor HTTP que sirve UI estatica + endpoints JSON + SSE para actualizaciones. Lee/escribe archivos en `docs/agents/` (state.json, mission-log.md) y observa cambios con `fs.watch`.

**Tech Stack:** Node.js (http, fs, path, url), SSE (sin dependencias), HTML/CSS/JS vanilla.

---

### Task 1: Servidor base + health endpoint

**Files:**
- Create: `apps/hq/package.json`
- Create: `apps/hq/src/server.js`
- Create: `apps/hq/tests/health.test.js`

**Step 1: Write the failing test**

```js
// apps/hq/tests/health.test.js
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
```

**Step 2: Run test to verify it fails**

Run: `node --test apps/hq/tests/health.test.js`
Expected: FAIL with "Cannot find module '../src/server'"

**Step 3: Write minimal implementation**

```json
// apps/hq/package.json
{
  "name": "cvinator-hq",
  "version": "0.0.1",
  "private": true,
  "type": "commonjs",
  "bin": {
    "cvnator-hq": "bin/cvnator-hq"
  }
}
```

```js
// apps/hq/src/server.js
const http = require('node:http');

function createServer({ rootDir }) {
  return http.createServer((req, res) => {
    if (req.url === '/api/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
      return;
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'not_found' }));
  });
}

module.exports = { createServer };
```

**Step 4: Run test to verify it passes**

Run: `node --test apps/hq/tests/health.test.js`
Expected: PASS

**Step 5: Commit**

```bash
git add apps/hq

git commit -m "feat(hq): add base server and health endpoint"
```

---

### Task 2: Endpoint GET /api/state

**Files:**
- Modify: `apps/hq/src/server.js`
- Create: `apps/hq/src/state.js`
- Create: `apps/hq/tests/state-get.test.js`

**Step 1: Write the failing test**

```js
// apps/hq/tests/state-get.test.js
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
  fs.writeFileSync(path.join(agentsDir, 'state.json'), JSON.stringify({ ok: true }));
  return dir;
}

test('GET /api/state returns state.json', async () => {
  const rootDir = makeRoot();
  const server = createServer({ rootDir });
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();

  const res = await fetch(`http://127.0.0.1:${port}/api/state`);
  assert.equal(res.status, 200);
  const json = await res.json();
  assert.equal(json.ok, true);

  await new Promise((resolve) => server.close(resolve));
});
```

**Step 2: Run test to verify it fails**

Run: `node --test apps/hq/tests/state-get.test.js`
Expected: FAIL with 404

**Step 3: Write minimal implementation**

```js
// apps/hq/src/state.js
const fs = require('node:fs/promises');
const path = require('node:path');

function statePath(rootDir) {
  return path.join(rootDir, 'docs', 'agents', 'state.json');
}

async function readState(rootDir) {
  const file = statePath(rootDir);
  const raw = await fs.readFile(file, 'utf-8');
  return JSON.parse(raw);
}

module.exports = { readState, statePath };
```

```js
// apps/hq/src/server.js
const http = require('node:http');
const { readState } = require('./state');

function createServer({ rootDir }) {
  return http.createServer(async (req, res) => {
    if (req.url === '/api/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
      return;
    }

    if (req.url === '/api/state') {
      try {
        const data = await readState(rootDir);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(data));
      } catch (err) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'state_not_found' }));
      }
      return;
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'not_found' }));
  });
}

module.exports = { createServer };
```

**Step 4: Run test to verify it passes**

Run: `node --test apps/hq/tests/state-get.test.js`
Expected: PASS

**Step 5: Commit**

```bash
git add apps/hq/src apps/hq/tests

git commit -m "feat(hq): add /api/state endpoint"
```

---

### Task 3: Endpoint POST /api/state

**Files:**
- Modify: `apps/hq/src/state.js`
- Modify: `apps/hq/src/server.js`
- Create: `apps/hq/tests/state-post.test.js`

**Step 1: Write the failing test**

```js
// apps/hq/tests/state-post.test.js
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

  const res = await fetch(`http://127.0.0.1:${port}/api/state`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ v: 2 })
  });
  assert.equal(res.status, 200);

  const raw = fs.readFileSync(path.join(rootDir, 'docs', 'agents', 'state.json'), 'utf-8');
  assert.equal(JSON.parse(raw).v, 2);

  await new Promise((resolve) => server.close(resolve));
});
```

**Step 2: Run test to verify it fails**

Run: `node --test apps/hq/tests/state-post.test.js`
Expected: FAIL with 404

**Step 3: Write minimal implementation**

```js
// apps/hq/src/state.js
const fs = require('node:fs/promises');
const path = require('node:path');

function statePath(rootDir) {
  return path.join(rootDir, 'docs', 'agents', 'state.json');
}

async function readState(rootDir) {
  const file = statePath(rootDir);
  const raw = await fs.readFile(file, 'utf-8');
  return JSON.parse(raw);
}

async function writeState(rootDir, data) {
  const file = statePath(rootDir);
  await fs.writeFile(file, JSON.stringify(data, null, 2));
}

module.exports = { readState, writeState, statePath };
```

```js
// apps/hq/src/server.js
const http = require('node:http');
const { readState, writeState } = require('./state');

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => (raw += chunk));
    req.on('end', () => resolve(raw));
    req.on('error', reject);
  });
}

function createServer({ rootDir }) {
  return http.createServer(async (req, res) => {
    if (req.url === '/api/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
      return;
    }

    if (req.url === '/api/state' && req.method === 'GET') {
      try {
        const data = await readState(rootDir);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(data));
      } catch (err) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'state_not_found' }));
      }
      return;
    }

    if (req.url === '/api/state' && req.method === 'POST') {
      try {
        const raw = await readBody(req);
        const json = JSON.parse(raw || '{}');
        await writeState(rootDir, json);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'bad_request' }));
      }
      return;
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'not_found' }));
  });
}

module.exports = { createServer };
```

**Step 4: Run test to verify it passes**

Run: `node --test apps/hq/tests/state-post.test.js`
Expected: PASS

**Step 5: Commit**

```bash
git add apps/hq/src apps/hq/tests

git commit -m "feat(hq): add /api/state write endpoint"
```

---

### Task 4: Endpoint POST /api/log

**Files:**
- Modify: `apps/hq/src/server.js`
- Create: `apps/hq/src/log.js`
- Create: `apps/hq/tests/log-post.test.js`

**Step 1: Write the failing test**

```js
// apps/hq/tests/log-post.test.js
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

  const res = await fetch(`http://127.0.0.1:${port}/api/log`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: 'Nueva entrada' })
  });
  assert.equal(res.status, 200);

  const raw = fs.readFileSync(path.join(rootDir, 'docs', 'agents', 'mission-log.md'), 'utf-8');
  assert.match(raw, /Nueva entrada/);

  await new Promise((resolve) => server.close(resolve));
});
```

**Step 2: Run test to verify it fails**

Run: `node --test apps/hq/tests/log-post.test.js`
Expected: FAIL with 404

**Step 3: Write minimal implementation**

```js
// apps/hq/src/log.js
const fs = require('node:fs/promises');
const path = require('node:path');

function logPath(rootDir) {
  return path.join(rootDir, 'docs', 'agents', 'mission-log.md');
}

async function appendLog(rootDir, message) {
  const line = `- ${message}\n`;
  await fs.appendFile(logPath(rootDir), line, 'utf-8');
}

module.exports = { appendLog, logPath };
```

```js
// apps/hq/src/server.js
const http = require('node:http');
const { readState, writeState } = require('./state');
const { appendLog } = require('./log');

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => (raw += chunk));
    req.on('end', () => resolve(raw));
    req.on('error', reject);
  });
}

function createServer({ rootDir }) {
  return http.createServer(async (req, res) => {
    if (req.url === '/api/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
      return;
    }

    if (req.url === '/api/state' && req.method === 'GET') {
      try {
        const data = await readState(rootDir);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(data));
      } catch (err) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'state_not_found' }));
      }
      return;
    }

    if (req.url === '/api/state' && req.method === 'POST') {
      try {
        const raw = await readBody(req);
        const json = JSON.parse(raw || '{}');
        await writeState(rootDir, json);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'bad_request' }));
      }
      return;
    }

    if (req.url === '/api/log' && req.method === 'POST') {
      try {
        const raw = await readBody(req);
        const json = JSON.parse(raw || '{}');
        await appendLog(rootDir, json.message || '');
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'bad_request' }));
      }
      return;
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'not_found' }));
  });
}

module.exports = { createServer };
```

**Step 4: Run test to verify it passes**

Run: `node --test apps/hq/tests/log-post.test.js`
Expected: PASS

**Step 5: Commit**

```bash
git add apps/hq/src apps/hq/tests

git commit -m "feat(hq): add mission log endpoint"
```

---

### Task 5: UI estatica + SSE stream

**Files:**
- Modify: `apps/hq/src/server.js`
- Create: `apps/hq/public/index.html`
- Create: `apps/hq/public/app.js`
- Create: `apps/hq/public/styles.css`
- Create: `apps/hq/tests/ui.test.js`

**Step 1: Write the failing test**

```js
// apps/hq/tests/ui.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const { createServer } = require('../src/server');

const rootDir = process.cwd();

test('GET / serves HQ UI', async () => {
  const server = createServer({ rootDir });
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();

  const res = await fetch(`http://127.0.0.1:${port}/`);
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /CVINATOR HQ/);

  await new Promise((resolve) => server.close(resolve));
});
```

**Step 2: Run test to verify it fails**

Run: `node --test apps/hq/tests/ui.test.js`
Expected: FAIL with 404

**Step 3: Write minimal implementation**

```js
// apps/hq/src/server.js
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const { readState, writeState } = require('./state');
const { appendLog } = require('./log');

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => (raw += chunk));
    req.on('end', () => resolve(raw));
    req.on('error', reject);
  });
}

async function serveStatic(res, filePath, contentType) {
  const raw = await fs.readFile(filePath);
  res.writeHead(200, { 'Content-Type': contentType });
  res.end(raw);
}

function createServer({ rootDir }) {
  const publicDir = path.join(__dirname, '..', 'public');

  return http.createServer(async (req, res) => {
    if (req.url === '/' && req.method === 'GET') {
      return serveStatic(res, path.join(publicDir, 'index.html'), 'text/html');
    }
    if (req.url === '/app.js' && req.method === 'GET') {
      return serveStatic(res, path.join(publicDir, 'app.js'), 'text/javascript');
    }
    if (req.url === '/styles.css' && req.method === 'GET') {
      return serveStatic(res, path.join(publicDir, 'styles.css'), 'text/css');
    }

    if (req.url === '/api/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
      return;
    }

    if (req.url === '/api/state' && req.method === 'GET') {
      try {
        const data = await readState(rootDir);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(data));
      } catch (err) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'state_not_found' }));
      }
      return;
    }

    if (req.url === '/api/state' && req.method === 'POST') {
      try {
        const raw = await readBody(req);
        const json = JSON.parse(raw || '{}');
        await writeState(rootDir, json);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'bad_request' }));
      }
      return;
    }

    if (req.url === '/api/log' && req.method === 'POST') {
      try {
        const raw = await readBody(req);
        const json = JSON.parse(raw || '{}');
        await appendLog(rootDir, json.message || '');
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'bad_request' }));
      }
      return;
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'not_found' }));
  });
}

module.exports = { createServer };
```

```html
<!-- apps/hq/public/index.html -->
<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>CVINATOR HQ</title>
    <link rel="stylesheet" href="/styles.css" />
  </head>
  <body>
    <main class="shell">
      <header class="hero">
        <h1>CVINATOR HQ</h1>
        <p>Centro de mando local</p>
      </header>

      <section class="grid">
        <article>
          <h2>Estado</h2>
          <pre id="state">Cargando...</pre>
        </article>
        <article>
          <h2>Log</h2>
          <pre id="log">Cargando...</pre>
          <div class="composer">
            <input id="logInput" placeholder="Nueva entrada" />
            <button id="logBtn">Enviar</button>
          </div>
        </article>
      </section>
    </main>
    <script src="/app.js"></script>
  </body>
</html>
```

```css
/* apps/hq/public/styles.css */
:root {
  --bg: #101318;
  --panel: #171c22;
  --text: #e8edf3;
  --muted: #9aa7b4;
  --accent: #4dd2a7;
}

* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: "Space Grotesk", "IBM Plex Mono", system-ui, sans-serif;
  color: var(--text);
  background: radial-gradient(circle at top, #16202b, #0b0d12);
}

.shell { padding: 24px; }
.hero { margin-bottom: 16px; }
.hero h1 { margin: 0; letter-spacing: 0.5px; }
.hero p { margin: 6px 0 0; color: var(--muted); }

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
}

article {
  background: var(--panel);
  padding: 16px;
  border-radius: 12px;
  border: 1px solid #222a33;
}

pre {
  background: #0f141a;
  padding: 12px;
  border-radius: 8px;
  color: #b9c7d6;
  max-height: 280px;
  overflow: auto;
}

.composer {
  display: flex;
  gap: 8px;
  margin-top: 10px;
}

input {
  flex: 1;
  background: #0f141a;
  border: 1px solid #2a333e;
  color: var(--text);
  padding: 8px;
  border-radius: 8px;
}

button {
  background: var(--accent);
  border: none;
  color: #0b0d12;
  padding: 8px 12px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}
```

```js
// apps/hq/public/app.js
async function refresh() {
  const stateRes = await fetch('/api/state');
  const stateText = stateRes.ok ? JSON.stringify(await stateRes.json(), null, 2) : 'Sin estado';
  document.getElementById('state').textContent = stateText;

  const logRes = await fetch('/api/health');
  document.getElementById('log').textContent = logRes.ok ? 'Servidor activo' : 'Sin log';
}

async function postLog(message) {
  await fetch('/api/log', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message })
  });
  await refresh();
}

document.getElementById('logBtn').addEventListener('click', () => {
  const input = document.getElementById('logInput');
  const value = input.value.trim();
  if (!value) return;
  input.value = '';
  postLog(value);
});

refresh();
```

**Step 4: Run test to verify it passes**

Run: `node --test apps/hq/tests/ui.test.js`
Expected: PASS

**Step 5: Commit**

```bash
git add apps/hq/src apps/hq/public apps/hq/tests

git commit -m "feat(hq): serve static UI"
```

---

### Task 6: CLI `cvnator-hq`

**Files:**
- Create: `apps/hq/bin/cvnator-hq`
- Modify: `apps/hq/src/server.js`
- Create: `apps/hq/tests/cli.test.js`

**Step 1: Write the failing test**

```js
// apps/hq/tests/cli.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const path = require('node:path');

const bin = path.join(__dirname, '..', 'bin', 'cvnator-hq');

test('CLI starts server and prints url', async () => {
  const child = spawn('node', [bin, '--port', '0'], { stdio: ['ignore', 'pipe', 'pipe'] });
  const output = await new Promise((resolve) => {
    child.stdout.once('data', (data) => resolve(data.toString()));
  });
  assert.match(output, /http:\/\/127.0.0.1:/);
  child.kill();
});
```

**Step 2: Run test to verify it fails**

Run: `node --test apps/hq/tests/cli.test.js`
Expected: FAIL with "ENOENT"

**Step 3: Write minimal implementation**

```js
// apps/hq/bin/cvnator-hq
#!/usr/bin/env node
const { createServer } = require('../src/server');

const args = process.argv.slice(2);
const portArgIndex = args.indexOf('--port');
const port = portArgIndex >= 0 ? Number(args[portArgIndex + 1]) : 7077;
const rootArgIndex = args.indexOf('--root');
const rootDir = rootArgIndex >= 0 ? args[rootArgIndex + 1] : process.cwd();

const server = createServer({ rootDir });
server.listen(port, () => {
  const address = server.address();
  const actualPort = typeof address === 'object' ? address.port : port;
  console.log(`CVINATOR HQ -> http://127.0.0.1:${actualPort}`);
});
```

```js
// apps/hq/src/server.js
// Sin cambios funcionales adicionales para CLI en este paso
```

**Step 4: Run test to verify it passes**

Run: `node --test apps/hq/tests/cli.test.js`
Expected: PASS

**Step 5: Commit**

```bash
git add apps/hq/bin apps/hq/tests

git commit -m "feat(hq): add CLI entrypoint"
```

---

## Notas de pruebas generales
- Ejecutar suite completa: `node --test apps/hq/tests/*.test.js`

