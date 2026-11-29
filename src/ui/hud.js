// v7.0.0 — formatação da HUD.
export function formatNetStatus(net) {
  if (!net || !net.connected) return 'OFFLINE · LOCAL';
  return 'ONLINE · ' + Math.max(1, net.players || 1) + ' JOGADORES · ' +
    Math.round(net.ping || 0) + ' ms · ' + net.id;
}
