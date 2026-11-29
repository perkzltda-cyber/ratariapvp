// v7.0.0 — formatação do lobby (sem lógica de render).
export function formatInvite(origin, prefix, room, squad) {
  const u = new URL(origin + (prefix || '') + '/');
  u.hash = ''; u.search = '';
  u.searchParams.set('room', String(room || 'geral').slice(0, 20));
  if (squad) u.searchParams.set('squad', String(squad).slice(0, 12));
  return u.toString();
}
