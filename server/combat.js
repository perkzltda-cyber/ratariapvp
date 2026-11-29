// v7.0.0 — validação autoritativa de combate (helpers puros).
'use strict';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
function clampDamage(dmg) { return Math.max(1, Math.round(clamp(Number(dmg) || 1, 1, 500))); }
function normalizeDirection(dir) {
  if (!Array.isArray(dir) || dir.length !== 3) return null;
  const l = Math.hypot(dir[0], dir[1], dir[2]);
  if (!Number.isFinite(l) || l < .001) return null;
  return [dir[0] / l, dir[1] / l, dir[2] / l];
}
module.exports = { clampDamage, normalizeDirection };
