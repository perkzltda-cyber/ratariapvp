// v7.4.0 — atalhos de edição rápida: preset de mapa, armas e operadores já no jogo.
import { getStudioContext } from './context.js?v=7.4.1&b=mx28flnt';

let ctx = null;
const done = (id) => { try { localStorage.setItem('rp-quick-' + id, '1'); } catch (e) {} };

export async function applyMapPreset(id) {
  const c = ctx || getStudioContext(); if (!c) return false;
  const name = String(id || 'ceossain').replace(/[^a-zA-Z0-9_-]/g, '') || 'ceossain';
  try {
    const r = await fetch(c.apiBase().replace(/\/api$/, '') + '/maps/' + encodeURIComponent(name) + '.json', { cache: 'no-store' });
    if (!r.ok) throw new Error('preset não encontrado: ' + name);
    const j = await r.json();
    if (!Array.isArray(j.objects)) throw new Error('preset sem objetos');
    c.setMapObjects(j.objects);
    c.editorPushHistory();
    done('map-' + name);
    c.toast('MAPA ' + name.toUpperCase() + ' CARREGADO · ' + j.objects.length + ' objetos · publique para salvar', 'green');
    c.addFeed('sys', 'Preset ' + name + ' aplicado no Estúdio (' + j.objects.length + ' objetos).');
    if (c.renderExplorer) c.renderExplorer();
    return true;
  } catch (e) { c.toast('FALHA AO CARREGAR MAPA: ' + e.message, 'red'); return false; }
}

export function openWeaponEditor(weaponId) {
  const c = ctx || getStudioContext(); if (!c) return false;
  c.openWorkshop(); c.selectStudioTab('armas');
  setTimeout(() => {
    const cards = document.querySelectorAll('#weaponCards > div');
    const target = weaponId ? [...cards].find(card => card.textContent.includes(weaponId)) : cards[0];
    const el = target || document.getElementById('weaponCards');
    if (el) { el.scrollIntoView({ block: 'nearest' }); el.style.outline = '2px solid #38bdf8'; setTimeout(() => { el.style.outline = ''; }, 1400); }
  }, 250);
  c.toast('EDITOR DE ARMAS ABERTO · ajuste dano/RPM/skin', 'cyan');
  done('weapons');
  return true;
}

export function openCharacterEditor(skinId) {
  const c = ctx || getStudioContext(); if (!c) return false;
  c.openWorkshop(); c.selectStudioTab('skins');
  const filter = document.getElementById('skinFilter');
  if (filter) { filter.value = 'character'; filter.dispatchEvent(new Event('change', { bubbles: true })); }
  const pick = () => {
    if (!skinId) return;
    const card = [...document.querySelectorAll('#skinGallery .skin-card')].find(x => x.dataset.skinId === skinId);
    if (card) { card.click(); card.scrollIntoView({ block: 'nearest' }); }
    else setTimeout(pick, 180);
  };
  setTimeout(pick, 350);
  c.toast('EDITOR DE PERSONAGENS ABERTO ·AnimPack e PBR no card', 'cyan');
  done('characters');
  return true;
}

export function init(context) {
  ctx = context || getStudioContext();
  const bind = (id, fn) => { const b = document.getElementById(id); if (b) b.addEventListener('click', fn); };
  bind('quickMapBtn', () => applyMapPreset('ceossain'));
  bind('quickWeaponBtn', () => openWeaponEditor());
  bind('quickOperatorBtn', () => openCharacterEditor());
}
