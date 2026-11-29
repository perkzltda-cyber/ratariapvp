// v7.0.0 — acesso controlado ao estado global do cliente.
export function getState() { return window.__RP_STATE || null; }
export function saveProfile(key, value) {
  try { localStorage.setItem('rp-' + key, JSON.stringify(value)); return true; } catch (e) { return false; }
}
export function loadProfile(key, fallback) {
  try { const raw = localStorage.getItem('rp-' + key); return raw ? JSON.parse(raw) : fallback; }
  catch (e) { return fallback; }
}
