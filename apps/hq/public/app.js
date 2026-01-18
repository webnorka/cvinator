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
