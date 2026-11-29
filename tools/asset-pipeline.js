// v7.3.0 — pipeline de assets idempotente: inbox → validação → GLB → metadados.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const FBX2GLTF = path.join(__dirname, 'fbx2gltf', 'FBX2glTF-windows-x86_64', 'FBX2glTF-windows-x86_64.exe');

function log(root, line) {
  try { fs.appendFileSync(path.join(root, 'assets', 'inbox', 'pipeline.log'), '[' + new Date().toISOString() + '] ' + line + '\n'); } catch (e) {}
}
function hashesPath(root) { return path.join(root, 'assets', 'inbox', '.hashes.json'); }
function readHashes(root) { try { return JSON.parse(fs.readFileSync(hashesPath(root), 'utf8')); } catch (e) { return {}; } }
function writeHashes(root, obj) { try { fs.writeFileSync(hashesPath(root), JSON.stringify(obj, null, 1)); } catch (e) {} }

function parseGLB(buf) {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  if (buf.length < 20 || dv.getUint32(0, true) !== 0x46546c67) throw new Error('GLB inválido');
  if (dv.getUint32(8, true) > buf.length) throw new Error('GLB truncado');
  const len = dv.getUint32(12, true);
  const json = JSON.parse(buf.slice(20, 20 + len).toString('utf8'));
  return { meshes: (json.meshes || []).filter(m => (m.primitives || []).length).length,
    bones: (json.skins || []).reduce((n, s) => n + (s.joints || []).length, 0),
    animations: (json.animations || []).length, materials: (json.materials || []).length };
}
function detectCategory(name) {
  const n = name.toLowerCase();
  if (/blaster|rifle|smg|shot|sniper|weapon|arma|pistol/.test(n)) return 'weapon_consumable';
  if (/rogue|char|mob|boss|soldier|character|zombie/.test(n)) return 'character';
  if (/car|vehicle|truck|drone/.test(n)) return 'vehicle';
  if (/chest|beacon|pickup|crate_inter|loot/.test(n)) return 'interactive';
  return 'map_object';
}
function targetType(category) {
  return ({ weapon_consumable: 'weapon', character: 'operator', vehicle: 'custom_entity',
    interactive: 'custom_entity', map_object: 'custom_entity' })[category] || 'operator';
}

function processOne(root, file, hashes, notify) {
  const inbox = path.join(root, 'assets', 'inbox');
  const src = path.join(inbox, file);
  const buf = fs.readFileSync(src);
  const hash = crypto.createHash('sha256').update(buf).digest('hex');
  if (hashes[file] === hash) return { skipped: true, reason: 'hash inalterado' };
  let glbBuf = buf, glbName = file;
  if (/\.fbx$/i.test(file)) {
    if (!fs.existsSync(FBX2GLTF)) throw new Error('FBX2glTF indisponível');
    const outBase = path.join(inbox, '.' + path.basename(file, '.fbx') + '_conv');
    try { execFileSync(FBX2GLTF, ['-i', src, '-o', outBase, '-b'], { timeout: 180000, stdio: 'pipe' }); }
    catch (e) { throw new Error('Falha FBX2glTF: ' + String(e.stderr || e.message).slice(0, 160)); }
    const converted = outBase + '.glb';
    if (!fs.existsSync(converted)) throw new Error('FBX2glTF não gerou GLB');
    glbBuf = fs.readFileSync(converted); glbName = path.basename(file, '.fbx') + '.glb';
    try { fs.unlinkSync(converted); } catch (e) {}
  }
  if (!/\.glb$/i.test(glbName)) throw new Error('arquivo não é GLB');
  const stats = parseGLB(glbBuf);
  if (!stats.meshes) throw new Error('GLB sem malha válida');
  const id = path.basename(glbName, '.glb').replace(/[^a-zA-Z0-9_-]/g, '_');
  const destDir = path.join(root, 'assets', 'skins');
  fs.mkdirSync(destDir, { recursive: true });
  const dest = path.join(destDir, id + '.glb');
  fs.writeFileSync(dest, glbBuf);
  const category = detectCategory(id);
  const meta = { id, name: id.replace(/_/g, ' '), type: category === 'weapon_consumable' ? 'weapon_skin' : 'entity_skin',
    skinCategory: category, targetType: targetType(category), targetId: 'player', glb: true,
    url: './assets/skins/' + id + '.glb', bytes: glbBuf.length, imported: true, source: 'assets/inbox/' + file,
    hash, meshes: stats.meshes, bones: stats.bones, animations: stats.animations, materials: stats.materials,
    autoRig: category === 'character', rigMode: 'auto', frontYaw: 0, updated: Date.now() };
  fs.writeFileSync(path.join(destDir, id + '.json'), JSON.stringify(meta, null, 1));
  hashes[file] = hash; writeHashes(root, hashes);
  const line = 'IMPORTADO ' + file + ' → assets/skins/' + id + '.glb (' + category + ', ' + stats.meshes + ' malhas, ' + stats.bones + ' ossos)';
  log(root, line);
  if (notify) notify({ file, id, category, stats });
  return { ok: true, id, category, stats };
}

function processInbox(root, notify) {
  const inbox = path.join(root, 'assets', 'inbox');
  fs.mkdirSync(inbox, { recursive: true });
  const hashes = readHashes(root);
  const out = [];
  for (const f of fs.readdirSync(inbox).filter(x => /\.glb$/i.test(x) || /\.fbx$/i.test(x))) {
    try { out.push({ file: f, ...processOne(root, f, hashes, notify) }); }
    catch (e) { log(root, 'FALHA ' + f + ': ' + e.message); out.push({ file: f, ok: false, error: e.message }); }
  }
  return out;
}
function watchInbox(root, notify) {
  const inbox = path.join(root, 'assets', 'inbox');
  fs.mkdirSync(inbox, { recursive: true });
  let timer = null;
  try {
    fs.watch(inbox, () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const out = processInbox(root, notify);
        for (const r of out) if (r.ok && notify) notify({ ...r, text: 'Asset ' + r.id + ' processado automaticamente.' });
      }, 700);
    });
  } catch (e) { log(root, 'Watcher indisponível: ' + e.message); }
}
module.exports = { processInbox, watchInbox, parseGLB, detectCategory };
