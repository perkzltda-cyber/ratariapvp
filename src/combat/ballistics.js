// v7.0.0 — vetores de mira puros (sem dependência de engine).
export function aimVector(dir, pitch) {
  const cp = Math.cos(pitch || 0);
  return [Math.cos(dir) * cp, Math.sin(pitch || 0), Math.sin(dir) * cp];
}
export function clampRecoil(v) { return Math.max(-.3, Math.min(.3, v || 0)); }
