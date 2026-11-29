// v7.1.0 — auto-save de rascunho do mapa (15 s) e restauração segura.
import { getStudioContext } from './context.js?v=7.4.1&b=mx28flnt';

const KEY = 'rp-map-draft';
let timer = null, dirty = false;

function indicator(text, color) {
  const c = getStudioContext(); const el = document.getElementById('studioSaveState');
  if (!el) return;
  el.textContent = text; el.style.color = color || '#94a3b8';
}
export function markDirty() {
  dirty = true; indicator('● ALTERAÇÕES NÃO PUBLICADAS', '#fbbf24');
}
export function markSaved() {
  dirty = false; indicator('✓ SALVO', '#8be08a');
  try { localStorage.setItem(KEY, JSON.stringify({ objects: getStudioContext().getMapObjects(), ts: Date.now(), version: 7.1 })); } catch (e) {}
}
function save() {
  const c = getStudioContext(); if (!c || !dirty || !c.state.editorActive) return;
  try {
    localStorage.setItem(KEY, JSON.stringify({ objects: c.getMapObjects(), ts: Date.now(), version: 7.1 }));
    indicator('◌ RASCUNHO AUTOMÁTICO · ' + new Date().toLocaleTimeString(), '#38bdf8');
  } catch (e) {}
}
export function hasDraft() {
  try { return !!localStorage.getItem(KEY); } catch (e) { return false; }
}
export function restoreDraft(apply = true) {
  const c = getStudioContext(); if (!c) return null;
  let d; try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; }
  if (!d || !Array.isArray(d.objects)) return null;
  if (apply) {
    c.setMapObjects(d.objects); c.editorPushHistory(); markDirty();
    c.toast('RASCUNHO RESTAURADO · ' + d.objects.length + ' objetos', 'green');
  }
  return d;
}

export function init() {
  const c = getStudioContext(); if (!c) return;
  indicator(hasDraft() ? '◌ RASCUNHO DISPONÍVEL' : '✓ SALVO', '#38bdf8');
  const btn = document.getElementById('draftRestoreBtn');
  if (btn) btn.addEventListener('click', () => restoreDraft(true));
  timer = setInterval(save, 15000);
  window.addEventListener('beforeunload', save);
}
