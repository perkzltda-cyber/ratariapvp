// v7.1.0 — console Lua: histórico de execução e autocomplete da API rp.*.
import { getStudioContext } from './context.js?v=7.4.1&b=mx28flnt';

const history = [];
export const API_WORDS = ['rp.get_player(', 'rp.give_reward(', 'rp.broadcast_toast(',
  'rp.spawn_airdrop(', 'rp.get_terrain_height(', 'function ', 'local ', 'return ', 'if ', 'then ', 'end'];

export function record(code, result) {
  const entry = { code: String(code || '').slice(0, 4000), result: String((result && (result.error || result.instructions)) || JSON.stringify(result) || ''),
    ts: Date.now(), ok: !!(result && result.ok) };
  history.unshift(entry);
  if (history.length > 30) history.pop();
  const sel = document.getElementById('luaHistory');
  if (sel) {
    sel.replaceChildren();
    const ph = document.createElement('option'); ph.value = ''; ph.textContent = 'HISTÓRICO (' + history.length + ')'; sel.append(ph);
    history.forEach((h, i) => {
      const o = document.createElement('option'); o.value = String(i);
      o.textContent = (h.ok ? '✅ ' : '❌ ') + h.code.split('\n')[0].slice(0, 58); sel.append(o);
    });
  }
  return entry;
}

export function init() {
  const c = getStudioContext(); if (!c) return;
  const dl = document.getElementById('luaApiList');
  if (dl && !dl.childElementCount) {
    for (const w of API_WORDS) { const o = document.createElement('option'); o.value = w; dl.append(o); }
  }
  if (c.els.luaEditor) {
    c.els.luaEditor.setAttribute('list', 'luaApiList');
    c.els.luaEditor.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.code === 'Enter') { e.preventDefault(); c.els.luaRun && c.els.luaRun.click(); }
    });
  }
  const sel = document.getElementById('luaHistory');
  if (sel) sel.addEventListener('change', () => {
    const h = history[Number(sel.value)];
    if (h && c.els.luaEditor) { c.els.luaEditor.value = h.code; c.els.luaOutput.textContent = 'HISTÓRICO: ' + h.result; }
  });
}
