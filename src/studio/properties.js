// v7.1.0 — Properties isolado por categoria, com scrubbing e resets rápidos.
import { getStudioContext } from './context.js?v=7.4.1&b=mx28flnt';
import { readField } from './field.js?v=7.4.1&b=mx28flnt';

export { readField };
export const PROPERTY_FIELDS = {
  map_object: [['solid', 'Colisão sólida', 'bool'], ['blocksBullets', 'Bloqueia tiros', 'bool'],
    ['ramp', 'É rampa / escada', 'bool'], ['surface', 'Superfície de impacto', 'select:concreto,metal,madeira,asfalto,gelo'],
    ['scale', 'Escala', 'number']],
  character: [['role', 'Papel', 'select:Operador,Mob Comum,Mini-Chefe,Chefe,NPC'],
    ['hp', 'HP máximo', 'number'], ['speed', 'Velocidade', 'number'], ['damage', 'Dano', 'number'],
    ['hitboxHeight', 'Altura hitbox', 'number'], ['price', 'Preço no Lobby (cr)', 'number']],
  weapon_consumable: [['category', 'Categoria', 'select:Rifle,SMG,Escopeta,Sniper,Consumível'],
    ['damage', 'Dano', 'number'], ['rpm', 'Cadência RPM', 'number'], ['mag', 'Pente', 'number'],
    ['spread', 'Dispersão', 'number'], ['range', 'Alcance', 'number'], ['ads', 'Zoom ADS', 'number'],
    ['posX', 'Mão X', 'number'], ['posY', 'Mão Y', 'number'], ['posZ', 'Mão Z', 'number']],
  vehicle: [['maxSpeed', 'Velocidade máxima', 'number'], ['turnSpeed', 'Curva', 'number'],
    ['hp', 'HP do veículo', 'number'], ['runOverDamage', 'Dano de atropelo', 'number'],
    ['seatOffset', 'Posição do motorista', 'text']],
  interactive: [['interaction', 'Tipo', 'select:Cofre de Saque,Baliza de Extração,Pickup de Vida,Pickup de Escudo,Pickup de Munição'],
    ['seconds', 'Tempo de interação (s)', 'number'], ['credits', 'Recompensa créditos', 'number'],
    ['cores', 'Recompensa núcleos', 'number']]
};

function scrub(input, onCommit) {
  const grip = document.createElement('button');
  grip.type = 'button'; grip.textContent = '⠿'; grip.title = 'Arraste para ajustar';
  grip.style.cssText = 'font:10px var(--mono);padding:0 4px;border:1px solid #26354d;background:#162033;color:#38bdf8;cursor:ew-resize';
  let active = false, startX = 0, startVal = 0, moved = false;
  grip.addEventListener('pointerdown', e => {
    active = true; moved = false; startX = e.clientX;
    startVal = Number(input.value) || 0; grip.setPointerCapture(e.pointerId);
  });
  grip.addEventListener('pointermove', e => {
    if (!active) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 2) moved = true;
    const step = (Number(input.step) && Number(input.step) !== 0 ? Number(input.step) : .01) * 10;
    input.value = String(+(startVal + dx * step).toFixed(4));
  });
  const end = e => {
    if (!active) return; active = false;
    try { grip.releasePointerCapture(e.pointerId); } catch (err) {}
    if (moved) onCommit();
  };
  grip.addEventListener('pointerup', end);
  grip.addEventListener('pointercancel', end);
  return grip;
}

function boundsPreview(o, c) {
  const dim = { x: (o.scale || 1), y: (o.scale || 1), z: (o.hitboxHeight || (o.scale || 1)) };
  if (c.babylon && c.babylon.showBounds) c.babylon.showBounds(o);
  c.toast('BOUNDS · ' + dim.x.toFixed(2) + ' × ' + dim.y.toFixed(2) + ' × ' + dim.z.toFixed(2) + ' m', 'cyan');
}

export function render() {
  const c = getStudioContext(); if (!c || !c.els.propertiesBody) return;
  const o = c.state.editor.selected;
  const root = c.els.propertiesBody; root.replaceChildren();
  if (!o) {
    const d = document.createElement('div'); d.className = 'row';
    d.textContent = 'Selecione um objeto na cena ou no Explorer.'; root.append(d); return;
  }
  const cat = c.editorObjectCategory(o);
  const h = document.createElement('div'); h.className = 'row';
  h.textContent = '⚙️ ' + cat + ' · ' + (o.modelId || o.id); root.append(h);

  const toolbar = document.createElement('div'); toolbar.className = 'actions';
  const mk = (label, title, fn) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.title = title;
    b.style.cssText = 'font:10px var(--mono);padding:4px 6px;border:1px solid #26354d;background:#162033;color:#e2e8f0;cursor:pointer';
    b.onclick = fn; toolbar.append(b);
  };
  mk('0,0,0', 'Zerar posição', () => {
    o.x = 0; o.y = 0; o.z = 0; c.setMapObjects(c.getMapObjects()); c.editorPushHistory(); render();
  });
  mk('ESCALA 1.0', 'Restaurar escala', () => {
    o.scale = 1; c.setMapObjects(c.getMapObjects()); c.editorPushHistory(); render();
  });
  mk('⬚ BOUNDS', 'Preview instantâneo da hitbox', () => boundsPreview(o, c));
  mk('⌁ SOLO (Alt+G)', 'Ajustar base ao terreno fBm', () => {
    const cal = c.state.modules && c.state.modules.studio && c.state.modules.studio.calibrator;
    if (cal) cal.snapSelectionToGround(); render();
  });
  root.append(toolbar);

  const fields = (c.fields && c.fields[cat]) || PROPERTY_FIELDS[cat] || [];
  for (const [key, label, type] of fields) {
    const l = document.createElement('label'); l.textContent = label;
    l.style.cssText = 'display:flex;align-items:center;gap:4px';
    let input;
    if (type === 'bool') { input = document.createElement('input'); input.type = 'checkbox'; input.checked = !!o[key]; }
    else if (type.startsWith('select:')) {
      input = document.createElement('select');
      for (const v of type.slice(7).split(',')) {
        const op = document.createElement('option'); op.value = v; op.textContent = v; input.append(op);
      }
      input.value = o[key] || input.options[0].value;
    } else {
      input = document.createElement('input'); input.type = type === 'number' ? 'number' : 'text';
      input.step = type === 'number' ? '.01' : 'any'; input.value = o[key] === undefined ? '' : o[key];
    }
    const commit = () => {
      o[key] = readField(input, type);
      c.setMapObjects(c.getMapObjects()); c.editorPushHistory(); c.toast('PROPRIEDADE ALTERADA: ' + label, 'cyan');
    };
    input.onchange = commit;
    l.append(input);
    if (type === 'number') l.append(scrub(input, commit));
    root.append(l);
  }
  const b = document.createElement('button'); b.type = 'button'; b.textContent = 'APLICAR PROPRIEDADES';
  b.style.cssText = 'font:10px var(--mono);width:100%;margin-top:6px';
  b.onclick = () => { c.setMapObjects(c.getMapObjects()); c.editorPushHistory(); c.toast('PROPRIEDADES APLICADAS', 'green'); };
  root.append(b);
}

export function init() {}
