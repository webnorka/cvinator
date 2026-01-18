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
