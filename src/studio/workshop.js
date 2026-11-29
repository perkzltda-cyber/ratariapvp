// v7.3.2 — Oficina 3D: galeria escura, miniaturas WebP reais, badges técnicos e auto-preview.
import { getStudioContext } from './context.js?v=7.4.1&b=mx28flnt';
import { stageTip } from './calibrator.js?v=7.4.1&b=mx28flnt';

export { stageTip };
const busy = new Set();
let thumbsRunning = false;

const CATEGORY_BADGE = {
  character: '👤 PERSONAGEM',
  map_object: '🗺️ MAPA / PROP',
  weapon_consumable: '🔫 ARMA',
  vehicle: '🚗 VEÍCULO',
  interactive: '📦 INTERATIVO'
};

function categoryOf(m, c) {
  return (c.skinCategory && c.skinCategory(m)) || (c.editorObjectCategory && c.editorObjectCategory(m)) || 'map_object';
}
function previewUrl(m) {
  return m && (m.glbUrl || m.url || (m.glb ? './assets/skins/' + m.id + '.glb' : null));
}
function auditFor(m, c) {
  const a = (c.state.skinAudit || {})[m.id] || {};
  return {
    bones: Number(a.bones || m.bones || 0),
    animations: Number(a.animations || m.animations || 0),
    materials: Number(a.materials || m.materials || 0),
    tris: Number(a.tris || m.tris || 0),
    status: a.status || ''
  };
}
function fmtTris(n) {
  if (!n) return null;
  if (n >= 1000) return (n / 1000).toFixed(n >= 100000 ? 0 : 1) + 'k tris';
  return Math.round(n) + ' tris';
}
function badge(text, cls) {
  const s = document.createElement('span');
  s.textContent = text;
  if (cls) s.className = cls;
  return s;
}
function option(value, label, current) {
  const o = document.createElement('option');
  o.value = String(value); o.textContent = String(label);
  if (String(value) === String(current)) o.selected = true;
  return o;
}

function hiddenCanvas() {
  const cv = document.createElement('canvas');
  cv.width = 128; cv.height = 128;
  cv.style.cssText = 'position:fixed;left:-9999px;top:-9999px;width:128px;height:128px';
  document.body.append(cv);
  return cv;
}
function updateCardThumb(id, data) {
  for (const card of document.querySelectorAll('#skinGallery .skin-card')) {
    if (card.dataset.skinId !== id) continue;
    const im = card.querySelector('img');
    if (im) { im.src = data; im.style.display = ''; }
    const pending = card.querySelector('.thumbPending'); if (pending) pending.remove();
  }
}

export async function captureFor(item) {
  const c = getStudioContext(); if (!c || !item || busy.has(item.id)) return null;
  const url = item.glbUrl || item.url || (item.glb ? './assets/skins/' + item.id + '.glb' : null);
  if (!url) return null;
  busy.add(item.id);
  const cv = hiddenCanvas();
  let ctrl = null;
  try {
    ctrl = await c.babylon.showPreview(cv, c.assetUrl(url), 'idle');
    if (!ctrl) return null;
    const data = await c.babylon.capturePreviewThumb(cv);
    if (!data || data.length < 200) return null;
    if (!c.state.skinThumbs) c.state.skinThumbs = {};
    c.state.skinThumbs[item.id] = data;
    try {
      const all = JSON.parse(localStorage.getItem('rp-skin-thumbs') || '{}');
      all[item.id] = data;
      const raw = JSON.stringify(all);
      if (raw.length < 3500000) localStorage.setItem('rp-skin-thumbs', raw);
    } catch (e) {}
    updateCardThumb(item.id, data);
    return data;
  } catch (e) { return null; }
  finally {
    if (ctrl && ctrl.dispose) { try { ctrl.dispose(); } catch (e) {} }
    cv.remove(); busy.delete(item.id);
  }
}

export async function generateMissingThumbs(limit = 6) {
  const c = getStudioContext(); if (!c || thumbsRunning || !c.babylon || !c.babylon.showPreview) return 0;
  thumbsRunning = true;
  let j;
  try { j = await fetch(c.apiBase() + '/skins', { cache: 'no-store', headers: c.adminHeaders() }).then(r => r.json()); }
  catch (e) { thumbsRunning = false; return 0; }
  let done = 0;
  for (const m of (j.skins || j.models || [])) {
    if (done >= limit) break;
    const hasWebp = (c.state.skinThumbs || {})[m.id] ||
      (typeof m.thumb === 'string' && /^data:image\/(webp|jpeg|png)|^https?:/i.test(m.thumb));
    if (hasWebp || m.__validation === false || (c.state.skinAudit || {})[m.id]?.status === 'ERRO') continue;
    if (await captureFor(m)) done++;
  }
  thumbsRunning = false;
  return done;
}

export function selectGalleryItem(item, anim) {
  const c = getStudioContext(); if (!c || !item) return;
  const a = auditFor(item, c);
  const state = anim || ((a.animations > 0 || item.animBindings) ? (item.animBindings?.run ? 'run' : 'idle') : null);
  c.state.editor.modelId = item.id;
  c.state.stageAnim = state || 'idle';
  for (const card of document.querySelectorAll('#skinGallery .skin-card'))
    card.classList.toggle('selected', card.dataset.skinId === item.id);
  c.previewOnStage(item, state || 'idle');
  const tip = document.getElementById('stageTip');
  if (tip) tip.textContent = (state ? '▶ ANIMAÇÃO: ' + state.toUpperCase() + ' · ' : '') + stageTip(categoryOf(item, c));
}

function buildCard(m, c) {
  const tpl = document.getElementById('tplWorkshopSkinCard');
  const card = tpl && tpl.content ? tpl.content.firstElementChild.cloneNode(true) : document.createElement('div');
  card.className = 'skin-card'; card.dataset.skinId = m.id;
  const cat = categoryOf(m, c), audit = auditFor(m, c);
  const thumb = (c.state.skinThumbs || {})[m.id] || m.thumb;

  const img = card.querySelector('img');
  if (img) {
    img.alt = m.name || m.id;
    if (thumb && /^data:image\/(webp|jpeg|png)|^https?:/i.test(String(thumb))) img.src = thumb;
    else { img.removeAttribute('src'); img.style.display = 'none'; card.append(badge('⏳ MINIATURA', 'thumbPending')); }
  }
  const name = card.querySelector('.skin-name');
  if (name) name.textContent = m.name || m.id;

  const badges = card.querySelector('.skin-badges');
  if (badges) {
    badges.append(badge(CATEGORY_BADGE[cat] || ('📂 ' + cat), 'cat'));
    if (audit.bones > 0) badges.append(badge('🦴 RIGGED', 'rig'));
    if (audit.animations > 0) badges.append(badge('🎬 ANIMADA (' + audit.animations + ')', 'anim'));
    else if (audit.bones <= 0) badges.append(badge('🗿 ESTÁTICA'));
    if (audit.materials > 0 || m.pbr) badges.append(badge('🎨 PBR', 'pbr'));
    const tris = fmtTris(audit.tris);
    if (tris) badges.append(badge('🔺 ' + tris));
  }

  const actions = card.querySelector('.skin-actions');
  if (actions) {
    const target = document.createElement('select');
    const targets = m.targetType === 'weapon'
      ? (c.weapons || c.state.weapons || []).map(w => ({ v: w.id, l: w.name || w.id }))
      : m.targetType === 'mob' ? ['scav', 'wraith', 'slag', 'golem', 'herald'].map(v => ({ v, l: v }))
      : m.targetType === 'boss' ? ['colosso', 'nox', 'igneo', 'glacial', 'tita'].map(v => ({ v, l: v }))
      : [{ v: 'player', l: 'Operador' }];
    for (const o of targets) target.append(option(o.v, o.l, m.targetId || 'player'));
    const price = document.createElement('select');
    for (const v of [0, 300, 600, 1200]) price.append(option(v, v ? v + ' cr' : 'Grátis', m.price || 0));
    const apply = document.createElement('button'); apply.type = 'button'; apply.textContent = 'APLICAR EM...';
    apply.onclick = ev => {
      ev.stopPropagation();
      const tt = m.targetType === 'player' ? 'operator' : m.targetType;
      c.applySkin(m, tt, target.value, price.value);
    };
    const cal = document.createElement('button'); cal.type = 'button'; cal.textContent = '⚙️ CALIBRAR 3D';
    cal.onclick = ev => { ev.stopPropagation(); c.openCalibration(m); };
    const ver = document.createElement('button'); ver.type = 'button'; ver.textContent = 'VER NO PREVIEW';
    ver.onclick = ev => { ev.stopPropagation(); selectGalleryItem(m); };
    actions.append(target, price, apply, cal, ver);
  }
  card.addEventListener('click', ev => {
    if (ev.target.closest('button,select')) return;
    selectGalleryItem(m);
  });
  return card;
}

export function renderGallery(items) {
  const c = getStudioContext(); if (!c || !c.els || !c.els.skinGallery) return 0;
  const root = c.els.skinGallery;
  const audit = c.state.skinAudit || {};
  const valid = (items || []).filter(m => m && m.id && m.__valid !== false && audit[m.id]?.status !== 'ERRO');
  root.replaceChildren();
  if (!valid.length) {
    root.dataset.debug = JSON.stringify({ received: (items || []).length, audit: Object.keys(audit).length,
      invalid: (items || []).filter(m => m && m.__valid === false).map(m => m.id),
      errors: (items || []).filter(m => m && audit[m.id]?.status === 'ERRO').map(m => m.id) });
    const empty = document.createElement('div');
    empty.className = 'skin-status'; empty.textContent = 'Nenhuma skin válida nesta área.';
    root.append(empty); return 0;
  }
  const status = document.createElement('div');
  status.className = 'skin-status'; status.style.gridColumn = '1 / -1';
  status.textContent = valid.length + ' ativo(s) válido(s) · miniaturas WebP e badges carregados do validador';
  root.append(status);
  const frag = document.createDocumentFragment();
  for (const m of valid) frag.append(buildCard(m, c));
  root.append(frag);

  const selected = valid.find(m => m.id === c.state.editor.selectedId && previewUrl(m)) ||
    valid.find(m => previewUrl(m)) || valid[0];
  selectGalleryItem(selected);
  setTimeout(() => { generateMissingThumbs(6).catch(() => {}); }, 300);
  return valid.length;
}

export function mountStageEnhancements() {
  const c = getStudioContext(); if (!c) return;
  const panel = document.getElementById('tab-skins');
  if (!panel || panel.dataset.stageReady) return;
  panel.dataset.stageReady = '1';
  const legend = document.createElement('div');
  legend.style.cssText = 'font:10px var(--mono);color:#94a3b8;border:1px solid #26354d;background:#0f172a;padding:5px;margin-bottom:6px';
  legend.textContent = 'PALCO · 3 PONTOS DE LUZ · GRID 1 m · SILHUETA 1,75 m · Miniatura WebP automática';
  panel.insertBefore(legend, panel.firstChild);
  const tip = document.createElement('div');
  tip.id = 'stageTip'; tip.style.cssText = 'font:10px var(--mono);color:#38bdf8;margin:4px 0';
  tip.textContent = stageTip(c.state.editor.modelCategory || 'map_object');
  panel.insertBefore(tip, legend.nextSibling);
}

export function init() { mountStageEnhancements(); }
