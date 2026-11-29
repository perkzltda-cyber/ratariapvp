// v4.0.0 — helpers de rede: convites, status do HUD e temporização de ping.
export function buildInviteLink(origin, prefix, room, squad) {
  const u = new URL(origin + (prefix || '') + '/');
  u.hash = '';
  u.search = '';
  const r = String(room || 'geral').trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 20) || 'geral';
  const s = String(squad || '').trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 12);
  u.searchParams.set('room', r);
  if (s) u.searchParams.set('squad', s);
  return u.toString();
}

export function formatNetStatus(net) {
  if (!net || !net.connected) return 'OFFLINE · LOCAL (use /fps/)';
  const players = Math.max(1, net.players || 1);
  return 'ONLINE · ' + players + ' JOGADORES · ' + Math.round(net.ping || 0) + ' ms · ' + net.id;
}

export class PingMeter {
  constructor(send, intervalMs = 3000) {
    this.send = send;
    this.intervalMs = intervalMs;
    this.value = 0;
    this.timer = null;
  }
  start() {
    if (this.timer) return;
    this.timer = setInterval(() => {
      const t = (typeof performance !== 'undefined' ? performance.now() : Date.now());
      try { this.send({ type: 'ping', t }); } catch (e) {}
    }, this.intervalMs);
  }
  stop() { if (this.timer) clearInterval(this.timer); this.timer = null; }
  ack(t) {
    const now = (typeof performance !== 'undefined' ? performance.now() : Date.now());
    this.value = Math.max(0, Math.round(now - (Number(t) || now)));
    return this.value;
  }
}
