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
