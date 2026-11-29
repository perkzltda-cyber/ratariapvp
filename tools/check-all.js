// v7.0.0 — valida sintaxe de toda a árvore JS do projeto.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const root = path.resolve(__dirname, '..');
const skip = new Set(['node_modules', '.git', 'logs']);
let count = 0, failed = 0;
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skip.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.js')) {
      count++;
      try { execFileSync(process.execPath, ['--check', p], { stdio: 'pipe' }); }
      catch (err) { failed++; console.error('FALHA ' + path.relative(root, p) + '\n' + String(err.stderr || '')); }
    }
  }
}
walk(root);
console.log('node --check: ' + count + ' arquivo(s), ' + failed + ' falha(s).');
process.exit(failed ? 1 : 0);
