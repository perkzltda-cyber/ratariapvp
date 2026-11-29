// v7.0.0 — gera version.json e atualiza o cache-busting do index.html.
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const version = pkg.version;
const srcPath = path.join(root, 'script.js');
const src = fs.readFileSync(srcPath, 'utf8');
const build = (src.match(/const BUILD\s*=\s*'([^']+)'/) || [])[1] || '29/11/2026';
const stamp = Date.now().toString(36);
const manifest = { version, build, stamp, generated: new Date().toISOString(),
  modules: ['script.js', 'src/babylon.js', 'src/core', 'src/combat', 'src/ui', 'src/studio', 'src/lua', 'server'] };
fs.writeFileSync(path.join(root, 'version.json'), JSON.stringify(manifest, null, 2));
// Cache-busting: versão + selo único, também nos imports dinâmicos do orquestrador.
const rel = (txt) => txt.replace(/([?&]v=)\d+\.\d+\.\d+(&b=[a-z0-9]+)?/gi, '$1' + version + '&b=' + stamp);
fs.writeFileSync(srcPath, rel(src));
const studioDir = path.join(root, 'src', 'studio');
if (fs.existsSync(studioDir)) {
  for (const f of fs.readdirSync(studioDir).filter(x => x.endsWith('.js'))) {
    const p = path.join(studioDir, f);
    fs.writeFileSync(p, rel(fs.readFileSync(p, 'utf8')));
  }
}
const index = path.join(root, 'index.html');
let html = rel(fs.readFileSync(index, 'utf8'));
html = html.replace(/v\d+\.\d+\.\d+ · build [^<]+/g, 'v' + version + ' · build ' + build);
fs.writeFileSync(index, html);

// Pipeline: processa assets/inbox antes da auditoria e auto-repara metadados ausentes.
try {
  const Pipeline = require('./asset-pipeline.js');
  const imported = Pipeline.processInbox(root);
  for (const r of imported) console.log((r.ok ? 'pipeline: ' : 'pipeline FALHA: ') + (r.id || r.file) + (r.error ? ' — ' + r.error : ''));
  for (const dir of ['assets/skins', 'assets/cc0']) {
    const abs = path.join(root, dir);
    if (!fs.existsSync(abs)) continue;
    for (const f of fs.readdirSync(abs).filter(x => x.endsWith('.glb'))) {
      const id = f.replace(/\.glb$/i, '');
      const metaPath = path.join(abs, id + '.json');
      if (fs.existsSync(metaPath)) continue;
      try {
        const stats = Pipeline.parseGLB(fs.readFileSync(path.join(abs, f)));
        const category = Pipeline.detectCategory(id);
        fs.writeFileSync(metaPath, JSON.stringify({ id, name: id.replace(/_/g, ' '), skinCategory: category,
          targetType: category === 'weapon_consumable' ? 'weapon' : 'operator', glb: true,
          url: './' + dir + '/' + f, imported: true, autoRepaired: true, updated: Date.now(), ...stats }, null, 1));
        console.log('metadata auto-reparada: ' + dir + '/' + id + '.json');
      } catch (e) { console.warn('metadata não reparada ' + f + ': ' + e.message); }
    }
  }
} catch (e) { console.warn('pipeline/build:', e.message); }

// Auditoria rápida: GLBs órfãos (sem qualquer referência em JSON de metadados).
function collectJSON(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) collectJSON(p, out);
    else if (e.name.endsWith('.json')) {
      try { out.push(fs.readFileSync(p, 'utf8')); } catch (e) {}
    }
  }
  return out;
}
const jsonText = ['assets', 'config', 'maps'].map(d => collectJSON(path.join(root, d)).join('\n')).join('\n');
const orphans = [];
for (const dir of ['assets/skins', 'assets/cc0']) {
  const abs = path.join(root, dir);
  if (!fs.existsSync(abs)) continue;
  for (const f of fs.readdirSync(abs).filter(x => x.endsWith('.glb'))) {
    const id = f.replace(/\.glb$/i, '');
    if (!jsonText.includes(f) && !jsonText.includes(id)) orphans.push(dir + '/' + f);
  }
}
if (orphans.length) console.warn('GLBs órfãos (' + orphans.length + '): ' + orphans.join(', '));
else console.log('GLBs órfãos: nenhum.');
manifest.orphanGLBs = orphans;
fs.writeFileSync(path.join(root, 'version.json'), JSON.stringify(manifest, null, 2));
console.log('build ' + version + ' (' + build + ') — version.json e index.html atualizados.');
