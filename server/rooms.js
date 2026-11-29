// v7.0.0 — helpers de sala/spawn (isolados do ciclo de rodada).
'use strict';
function spawnFor(index, getSurfaceHeight, MODEL_INFO) {
  const ang = index * 2.4;
  const x = 72.5 + Math.cos(ang) * 3;
  const y = 79.5 + Math.sin(ang) * 3;
  return { x, y, h: getSurfaceHeight(x, y, undefined, MODEL_INFO) };
}
module.exports = { spawnFor };
