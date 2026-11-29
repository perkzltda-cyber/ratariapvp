// v4.0.0 — helpers da camada #fx: marcadores de esquadrão e formatação.
export function squadLabel(name, distance, ally, hp) {
  const n = String(name || 'OPERADOR');
  if (!ally) return n + ' · ' + Math.ceil(hp || 100) + ' HP';
  return '◆ ' + n + ' · ' + Math.round(distance) + ' m';
}

export function feedLine(channel, text) {
  const map = { sys: '[SIS]', world: '[MUN]', war: '[GUE]', loot: '[LOOT]' };
  return (map[channel] || '[SIS]') + ' ' + text;
}
