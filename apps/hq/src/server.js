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
