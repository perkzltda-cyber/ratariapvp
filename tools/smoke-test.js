// v7.3.0 — smoke tests: HTTP + Lua sandbox + WS multiplayer + navegador headless.
'use strict';
const { execFile } = require('child_process');
const WebSocket = require('ws');
const BASE = process.env.SMOKE_BASE || 'http://localhost';
const WSBASE = BASE.replace(/^http/, 'ws');
const results = [];
const check = (name, ok, detail) => { results.push({ name, ok: !!ok, detail: detail || '' }); console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' — ' + detail : '')); };
const getJSON = async (p) => { const r = await fetch(BASE + p); return { status: r.status, body: await r.json().catch(() => null) }; };
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function httpTests() {
  for (const p of ['/fps/health', '/fps/api/skins', '/fps/api/animpack', '/fps/api/lua', '/fps/api/rooms']) {
    const r = await getJSON(p); check('HTTP ' + p, r.status === 200 && r.body && (r.body.ok === true || Array.isArray(r.body)), 'status ' + r.status);
  }
  const r = await fetch(BASE + '/fps/script.js', { method: 'HEAD' });
  check('HTTP /fps/script.js', r.status === 200, 'status ' + r.status);
}
async function authAndLua() {
  const a = await fetch(BASE + '/fps/api/admin/auth', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ key: '123' }) }).then(r => r.json()).catch(() => ({}));
  check('Admin auth (ADMIN_KEY=123)', a.ok === true, a.error || '');
  const okScript = await fetch(BASE + '/fps/api/lua/validate', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: 'rp.broadcast_toast("SMOKE")' }) }).then(r => r.json()).catch(() => ({}));
  check('Lua sandboxed: script válido', okScript.ok === true, 'instruções ' + okScript.instructions);
  const loop = await fetch(BASE + '/fps/api/lua/validate', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: 'while true do end' }) }).then(r => r.json()).catch(() => ({}));
  check('Lua sandboxed: loop infinito bloqueado', loop.ok === false && /limite|instru/.test(String(loop.error || '')), loop.error || 'sem erro');
  const blocked = await fetch(BASE + '/fps/api/lua/validate', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: 'os.execute("echo oi")' }) }).then(r => r.json()).catch(() => ({}));
  check('Lua sandboxed: os bloqueado', blocked.ok === false, blocked.error || '');
}
function connectClient(name) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(WSBASE + '/fps/ws');
    const state = { ws, name, snapshots: [], toasts: [], id: null };
    const timer = setTimeout(() => reject(new Error('timeout WS ' + name)), 8000);
    ws.on('open', () => {
      ws.send(JSON.stringify({ type: 'join', name, model: 'padrao', room: 'smoke', token: 'smoke-' + name,
        contract: 'core', skinId: 'ghillie', mods: [], squad: '' }));
    });
    ws.on('message', raw => {
      let m; try { m = JSON.parse(raw.toString()); } catch (e) { return; }
      if (m.type === 'welcome' || (m.type === 'session' && m.id)) state.id = m.id || state.id;
      if (m.type === 'snapshot') { state.snapshots.push(m); if (!state.id) { const me = (m.players || []).find(p => p.name === name); state.id = me && me.id; } }
      if (m.type === 'toast') state.toasts.push(m.text || '');
    });
    ws.on('error', e => { clearTimeout(timer); reject(e); });
    setTimeout(() => { clearTimeout(timer); resolve(state); }, 1200);
  });
}
async function wsTests() {
  const A = await connectClient('SMOKE_A'), B = await connectClient('SMOKE_B');
  await sleep(1200);
  const pick = s => [...s.snapshots].reverse().find(x => x.room === 'smoke') || s.snapshots[s.snapshots.length - 1];
  const a = pick(A), b = pick(B);
  check('WS 2 clientes na mesma sala', !!(a && b && a.room === 'smoke' && b.room === 'smoke'),
    'snapshots ' + A.snapshots.length + '/' + B.snapshots.length);
  check('WS clientes simultâneos visíveis', !!(a && (a.players || []).length >= 2 && b && (b.players || []).length >= 2),
    'jogadores ' + (a ? a.players.length : 0));
  const ids = new Set([...(a ? a.players : []), ...(b ? b.players : [])].map(p => p.id));
  check('WS IDs distintos e isolados', ids.size >= 2, [...ids].join(','));
  let active = null;
  for (let i = 0; i < 60; i++) {
    const p = pick(A);
    if (p && p.room === 'smoke' && p.state === 'ACTIVE') { active = p; break; }
    await sleep(100);
  }
  check('WS sala ACTIVE antes do tático', !!active, active ? active.state : 'sem snapshot ativo');
  A.toasts.length = 0;
  A.ws.send(JSON.stringify({ type: 'tactical', kind: 'frag', origin: [72.5, 79.5, 2], target: [78, 79.5, 2], seq: 1 }));
  A.ws.send(JSON.stringify({ type: 'shot', origin: [72.5, 79.5, 2], dir: [1, 0, 0], weapon: 'ar', seq: 2 }));
  await sleep(1200);
  const safe = A.toasts.some(t => /ZONA SEGURA/i.test(t));
  check('Safe Zone bloqueia tiro/equipamento', safe, A.toasts.slice(-3).join(' | '));
  A.ws.close(); B.ws.close();
}
async function browserTest() {
  const { spawn } = require('child_process');
  const candidates = [
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  ];
  const exe = candidates.find(p => require('fs').existsSync(p));
  if (!exe) { check('Browser headless smoke', false, 'nenhum Chromium/Edge encontrado'); return; }
  const profile = require('path').join(require('os').tmpdir(), 'rp-smoke-' + Date.now());
  const child = spawn(exe, ['--headless=new', '--disable-gpu', '--enable-unsafe-swiftshader', '--no-sandbox',
    '--user-data-dir=' + profile, '--no-first-run', '--no-default-browser-check', BASE + '/fps/?smoke=1'],
    { stdio: 'ignore', detached: false });
  let data = null;
  for (let i = 0; i < 70; i++) {
    await sleep(500);
    try { const r = await getJSON('/fps/api/smoke/results'); if (r.body && r.body.ok && r.body.result) { data = r.body.result; break; } } catch (e) {}
  }
  try { child.kill(); } catch (e) {}
  try { require('fs').rmSync(profile, { recursive: true, force: true }); } catch (e) {}
  if (!data) { check('Browser headless smoke', false, 'sem resultado do navegador'); return; }
  check('Browser boot até 100%', data.boot === true, 'v' + data.version);
  check('Browser Central de Ajuda [F1]', data.helpOpen === true);
  check('Browser equipamento tático [X]', data.tactical === true);
  const before = data.adminBefore || {}, after = data.adminAfter || {};
  check('Browser sem admin: Studio oculto', before.editor === false && before.lock === true && before.session === false,
    JSON.stringify(before));
  check('Browser com admin: Studio liberado', after.editor === true && after.session === true && after.lock === false,
    JSON.stringify(after));
  check('Browser skin de arma no viewmodel', data.weaponSkin === true, String(data.weaponSkin));
  check('Browser preview de skin nativa', Number(data.previewMeshes || 0) > 0, String(data.previewMeshes));
  check('Browser 0 erros de console', data.errors === 0, String(data.errors));
}
(async () => {
  let ver = '7.3.1'; try { ver = (await getJSON('/fps/version.json')).body.version || ver; } catch (e) {}
  console.log('RatariaPVP v' + ver + ' — smoke tests\n');
  try { await httpTests(); } catch (e) { check('HTTP tests', false, e.message); }
  try { await authAndLua(); } catch (e) { check('Auth/Lua tests', false, e.message); }
  try { await wsTests(); } catch (e) { check('WS tests', false, e.message); }
  try { await browserTest(); } catch (e) { check('Browser test', false, e.message); }
  const failed = results.filter(r => !r.ok);
  console.log('\n' + (results.length - failed.length) + '/' + results.length + ' verificações passaram.');
  process.exit(failed.length ? 1 : 0);
})();
