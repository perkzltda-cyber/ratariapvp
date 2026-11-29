// v7.3.0 — Spatial Hash Grid (células 16×16 m) para consultas O(k) por tick.
'use strict';
const CELL = 16;
const key = (cx, cy) => cx + ':' + cy;

class SpatialGrid {
  constructor(cell = CELL) { this.cell = cell; this.cells = new Map(); this.count = 0; }
  clear() { this.cells.clear(); this.count = 0; }
  insert(id, x, y, value) {
    if (!Number.isFinite(x) || !Number.isFinite(y) || id == null) return;
    const k = key(Math.floor(x / this.cell), Math.floor(y / this.cell));
    let bucket = this.cells.get(k);
    if (!bucket) { bucket = []; this.cells.set(k, bucket); }
    bucket.push({ id, x, y, value }); this.count++;
  }
  query(x, y, radius) {
    const out = [], seen = new Set();
    const r = Math.max(0, radius || 0);
    const minX = Math.floor((x - r) / this.cell), maxX = Math.floor((x + r) / this.cell);
    const minY = Math.floor((y - r) / this.cell), maxY = Math.floor((y + r) / this.cell);
    for (let cx = minX; cx <= maxX; cx++) for (let cy = minY; cy <= maxY; cy++) {
      const bucket = this.cells.get(key(cx, cy)); if (!bucket) continue;
      for (const e of bucket) {
        if (seen.has(e.id)) continue;
        if (Math.hypot(e.x - x, e.y - y) <= r) { seen.add(e.id); out.push(e.value); }
      }
    }
    return out;
  }
  // Amostragem ao longo do raio: devolve candidatos próximos à linha (broadphase).
  ray(x, y, dx, dy, dist) {
    const out = [], seen = new Set();
    const steps = Math.max(1, Math.ceil(dist / 8));
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * dist;
      for (const e of this.query(x + dx * t, y + dy * t, 9)) {
        if (seen.has(e.__gridId)) continue;
        if (e && e.id) { seen.add(e.id); out.push(e); }
        else seen.add(e);
      }
    }
    return out;
  }
}
module.exports = { SpatialGrid, CELL };
