// v7.1.0 — Explorer profissional: busca, agrupamento, multisseleção e ações em lote.
import { getStudioContext } from './context.js?v=7.4.1&b=mx28flnt';
import { snapObjectToGround, alignObjectToNormal } from './calibrator.js?v=7.4.1&b=mx28flnt';

const selectedIds = new Set();
const collapsed = new Set();
let filterText = '', filterCat = 'all';
let toolbar = null;

export function categoryLabel(cat) {
  return ({ map_object: '📂 Construções & Prédios', character: '📂 Personagens, Mobs & NPCs',
    vehicle: '📂 Veículos', interactive: '📂 Itens Interativos',
    spawns: '📂 Spawns & Pickups' })[cat] || '📂 ' + cat;
}
export function getSelectedObjects() {
  const c = getStudioContext(); if (!c) return [];
  return c.getMapObjects().filter(o => selectedIds.has(o.id));
}
export function clearSelection() { selectedIds.clear(); }

function ensureToolbar() {
  const c = getStudioContext(); if (!c || !c.els.explorerTree) return null;
  if (toolbar && toolbar.isConnected) return toolbar;
  toolbar = document.createElement('div');
  toolbar.className = 'studioExplorerToolbar';
  toolbar.style.cssText = 'display:grid;gap:4px;margin-bottom:6px';
  toolbar.innerHTML =
    '<input id="explorerSearch" type="search" placeholder="🔎 Buscar por nome ou categoria..." ' +
    'style="width:100%;background:#0b1220;color:#e2e8f0;border:1px solid #26354d;padding:5px;font:10px var(--mono)">' +
    '<div class="actions" style="gap:4px">' +
    '<button type="button" data-batch="hide" title="Ocultar selecionados">🚫 Ocultar</button>' +
    '<button type="button" data-batch="lock" title="Travar selecionados">🔒 Travar</button>' +
    '<button type="button" data-batch="duplicate" title="Duplicar selecionados">⧉ Duplicar</button>' +
    '<button type="button" data-batch="ground" title="Alinhar base ao solo (Alt+G)">⌁ Solo [Alt+G]</button>' +
    '<button type="button" data-batch="normal" title="Alinhar à normal do terreno">🧭 Normal</button>' +
    '</div>' +
    '<div id="explorerSelectionInfo" style="font:10px var(--mono);color:#94a3b8">0 selecionado(s)</div>';
  const panel = document.getElementById('explorerPanel') || c.els.explorerTree.parentElement;
  panel.insertBefore(toolbar, c.els.explorerTree);
  const search = toolbar.querySelector('#explorerSearch');
  search.addEventListener('input', () => { filterText = search.value.toLowerCase().trim(); render(); });
  for (const b of toolbar.querySelectorAll('[data-batch]')) {
    b.style.cssText = 'font:10px var(--mono);padding:4px 6px;border:1px solid #26354d;background:#162033;color:#e2e8f0;cursor:pointer';
    b.addEventListener('click', () => batch(b.dataset.batch));
  }
  return toolbar;
}

function updateSelectionInfo() {
  const el = toolbar && toolbar.querySelector('#explorerSelectionInfo');
  if (el) el.textContent = selectedIds.size + ' selecionado(s) · Shift/Ctrl + clique para múltiplos';
}

function applyToSelected(fn) {
  const c = getStudioContext(); if (!c) return;
  const list = c.getMapObjects();
  let changed = false;
  for (const o of list) {
    if (!selectedIds.has(o.id)) continue;
    if (o.locked && fn !== 'lock') continue;
    if (fn === 'hide') { o.hidden = !o.hidden; changed = true; }
    else if (fn === 'lock') { o.locked = !o.locked; changed = true; }
    else if (fn === 'ground') { snapObjectToGround(o, c); changed = true; }
    else if (fn === 'normal') { alignObjectToNormal(o, c); changed = true; }
    else if (fn === 'duplicate') { list.push({ ...o, id: o.modelId + '_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6), x: o.x + 1, y: o.y + 1 }); changed = true; }
  }
  if (!changed) { c.toast('NENHUM OBJETO ALTERÁVEL SELECIONADO', 'red'); return; }
  c.setMapObjects(list); c.editorPushHistory();
  c.toast('LOTE APLICADO: ' + fn.toUpperCase(), 'green');
  render();
}
function batch(fn) { applyToSelected(fn); }

export function render() {
  const c = getStudioContext(); if (!c || !c.els.explorerTree) return;
  ensureToolbar(); updateSelectionInfo();
  const groups = { map_object: [], character: [], vehicle: [], interactive: [], spawns: [] };
  for (const o of c.getMapObjects()) {
    const cat = c.editorObjectCategory(o);
    (groups[cat] || groups.map_object).push({ obj: o, synthetic: false });
  }
  for (const e of c.state.net.remote.values()) {
    groups.character.push({ obj: { id: e.id, modelId: e.modelId || e.type || e.kind, x: e.x, y: e.y,
      z: e.h || 0, yaw: e.dir || 0, scale: e.scale || 1, skinCategory: 'character', __entity: e }, synthetic: true });
  }
  for (const v of c.state.vehicles.values()) {
    groups.vehicle.push({ obj: { id: v.id, modelId: v.modelId || 'vehicle', x: v.x, y: v.y,
      z: v.z || 0, yaw: v.yaw || 0, scale: 1, skinCategory: 'vehicle', __vehicle: v }, synthetic: true });
  }
  const root = c.els.explorerTree; root.replaceChildren();
  for (const [key, listRaw] of Object.entries(groups)) {
    const list = listRaw.filter(({ obj }) => {
      if (filterCat !== 'all' && key !== filterCat) return false;
      if (!filterText) return true;
      return (String(obj.modelId || '') + ' ' + key).toLowerCase().includes(filterText);
    });
    if (!list.length && filterText) continue;
    const d = document.createElement('details'); d.className = 'folder';
    d.open = !collapsed.has(key);
    d.addEventListener('toggle', () => { if (d.open) collapsed.delete(key); else collapsed.add(key); });
    const s = document.createElement('summary');
    s.textContent = categoryLabel(key) + ' (' + list.length + ')'; d.append(s);
    for (const entry of list) {
      const o = entry.obj;
      const row = document.createElement('div'); row.className = 'row';
      if (selectedIds.has(o.id)) row.style.background = '#134e4a';
      const n = document.createElement('span');
      n.textContent = (o.hidden ? '🚫 ' : '') + (o.locked ? '🔒 ' : '') + (o.modelId || o.id);
      n.title = o.id || '';
      n.onclick = ev => {
        if (ev.shiftKey || ev.ctrlKey || ev.metaKey) {
          if (selectedIds.has(o.id)) selectedIds.delete(o.id); else selectedIds.add(o.id);
          render(); return;
        }
        selectedIds.clear(); selectedIds.add(o.id);
        c.selectObject(o, 'explorer'); render();
      };
      const eye = document.createElement('button'); eye.textContent = o.hidden ? '👁' : '👁️';
      eye.onclick = () => {
        if (entry.synthetic) { c.toast('ENTIDADE AO VIVO — NÃO É OBJETO DE MAPA', 'red'); return; }
        o.hidden = !o.hidden; c.setMapObjects(c.getMapObjects()); render();
      };
      const lk = document.createElement('button'); lk.textContent = o.locked ? '🔒' : '🔓';
      lk.onclick = () => {
        if (entry.synthetic) { c.toast('ENTIDADE AO VIVO', 'red'); return; }
        o.locked = !o.locked; c.setMapObjects(c.getMapObjects()); render();
      };
      const del = document.createElement('button'); del.textContent = '🗑️';
      del.onclick = () => {
        if (o.locked) { c.toast('OBJETO TRAVADO', 'red'); return; }
        if (entry.synthetic) { c.toast('ENTIDADE AO VIVO — NÃO É OBJETO DE MAPA', 'red'); return; }
        c.setMapObjects(c.getMapObjects().filter(x => x !== o)); c.editorPushHistory();
        selectedIds.delete(o.id); render();
      };
      row.append(n, eye, lk, del); d.append(row);
    }
    root.append(d);
  }
}

export function init() {
  const c = getStudioContext();
  if (!c) return;
  const sel = document.createElement('select');
  sel.id = 'explorerCategoryFilter';
  sel.style.cssText = 'width:100%;background:#0b1220;color:#e2e8f0;border:1px solid #26354d;padding:5px;font:10px var(--mono)';
  for (const [v, l] of [['all', 'TODAS AS CATEGORIAS'], ['map_object', 'Construções'], ['character', 'Personagens'],
    ['vehicle', 'Veículos'], ['interactive', 'Interativos'], ['spawns', 'Spawns']]) {
    const o = document.createElement('option'); o.value = v; o.textContent = l; sel.append(o);
  }
  sel.addEventListener('change', () => { filterCat = sel.value; render(); });
  const panel = document.getElementById('explorerPanel') || c.els.explorerTree.parentElement;
  panel.insertBefore(sel, c.els.explorerTree);
  render();
}
