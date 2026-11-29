// v7.1.0 — calibrador 3D: limites, snap ao solo, normal do terreno e atalhos.
import { getStudioContext } from './context.js?v=7.4.1&b=mx28flnt';

export function clampAmp(v) { return Math.max(0, Math.min(2, Number(v) || 0)); }
export function clampFrontYaw(v) { return Math.max(-Math.PI, Math.min(Math.PI, Number(v) || 0)); }

export function snapObjectToGround(obj, ctx) {
  if (!obj || !ctx) return false;
  const c = ctx.getStudioContext ? ctx.getStudioContext() : ctx;
  const h = c && c.getSurfaceHeight ? c.getSurfaceHeight(obj.x, obj.y, undefined) : null;
  if (h == null || !Number.isFinite(h)) return false;
  obj.z = +h.toFixed(3);
  return true;
}

export function alignObjectToNormal(obj, ctx) {
  if (!obj || !ctx) return false;
  const c = ctx.getStudioContext ? ctx.getStudioContext() : ctx;
  const f = c && c.getSurfaceHeight ? (x, y) => c.getSurfaceHeight(x, y, undefined) : null;
  if (!f) return false;
  const d = .5, hx = f(obj.x + d, obj.y) - f(obj.x - d, obj.y);
  const hy = f(obj.x, obj.y + d) - f(obj.x, obj.y - d);
  obj.rotX = +(-Math.atan2(hy, 2 * d)).toFixed(3);
  obj.rotZ = +(Math.atan2(hx, 2 * d)).toFixed(3);
  return true;
}

export function snapSelectionToGround() {
  const ctx = getStudioContext(); if (!ctx) return 0;
  const list = ctx.getMapObjects(); let n = 0;
  const mod = ctx.state.modules && ctx.state.modules.studio;
  const ids = mod && mod.explorer && mod.explorer.getSelectedObjects
    ? mod.explorer.getSelectedObjects().map(o => o.id) : [];
  for (const o of list) {
    if (ids.length ? ids.includes(o.id) : o === ctx.state.editor.selected) {
      if (snapObjectToGround(o, ctx)) n++;
    }
  }
  if (n) { ctx.setMapObjects(list); ctx.editorPushHistory(); ctx.toast('BASE ALINHADA AO SOLO: ' + n, 'green'); }
  return n;
}

export function mountShortcuts() {
  window.addEventListener('keydown', e => {
    if (!e.altKey || e.code !== 'KeyG') return;
    e.preventDefault(); snapSelectionToGround();
  });
}

export function stageTip(category) {
  if (category === 'character') return 'Personagem · 3 pontos de luz · silhueta 1,75 m · AnimPack no topo.';
  if (category === 'weapon_consumable') return 'Arma · encaixe em Hand_R · mira ADS · thumbnail automática.';
  return 'Modelo · grid métrico 1 m · arraste para orbitar, roda para zoom.';
}

export function init() { mountShortcuts(); }
