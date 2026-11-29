// v7.0.0 — VM Lua sandboxed (Fengari-web) com API controlada e limite de instruções.
let L = null, F = null, lua = null, laux = null, lib = null, hooks = [];
const MAX_INSTRUCTIONS = 150000;

function toJS(v) {
  if (v == null) return '';
  if (v instanceof Error) return v.message || String(v);
  if (v && typeof v === 'object') {
    try { const s = F.to_jsstring(v); if (s) return s; } catch (e) {}
    try { if (v.message) return String(v.message); } catch (e) {}
  }
  return String(v);
}
function pushFn(name, fn) {
  lua.lua_pushcfunction(L, function (state) {
    try {
      const out = fn(state);
      if (out === undefined || out === null) lua.lua_pushboolean(state, 1);
      else if (typeof out === 'number') lua.lua_pushnumber(state, out);
      else if (typeof out === 'boolean') lua.lua_pushboolean(state, out ? 1 : 0);
      else lua.lua_pushstring(state, F.to_luastring ? F.to_luastring(String(out)) : String(out));
      return 1;
    } catch (e) {
      lua.lua_pushstring(state, F.to_luastring ? F.to_luastring('ERRO LUA: ' + e.message) : 'ERRO LUA');
      return 1;
    }
  });
  lua.lua_setglobal(L, F.to_luastring ? F.to_luastring(name) : name);
}
function argNum(i, fallback) {
  const v = lua.lua_tonumber(L, i);
  return Number.isFinite(v) ? v : (fallback || 0);
}
function argStr(i) { return toJS(lua.lua_tostring(L, i)); }

export function initLua(api) {
  F = window.fengari;
  if (!F || !F.lua) return { ok: false, error: 'fengari não carregado' };
  lua = F.lua; laux = F.lauxlib; lib = F.lualib;
  if (L) return { ok: true };
  L = F.L || (laux.luaL_newstate ? laux.luaL_newstate() : null);
  if (!L) return { ok: false, error: 'estado Lua indisponível' };
  if (!F.L && lib.luaL_openlibs) lib.luaL_openlibs(L);
  for (const blocked of ['os', 'io', 'require', 'package', 'debug', 'loadfile', 'dofile', 'collectgarbage']) {
    try { lua.lua_pushnil(L); lua.lua_setglobal(L, F.to_luastring ? F.to_luastring(blocked) : blocked); } catch (e) {}
  }
  hooks = [];
  pushFn('get_player', () => api && api.getPlayer ? api.getPlayer(argStr(1)) : 'JOGADOR');
  pushFn('give_reward', () => { const n = Math.round(argNum(1, 0)); return api && api.giveReward ? api.giveReward(n) : n; });
  pushFn('broadcast_toast', () => { const m = argStr(1); if (api && api.toast) api.toast(m); return true; });
  pushFn('spawn_airdrop', () => { if (api && api.spawnAirdrop) api.spawnAirdrop(argNum(1, 72.5), argNum(2, 79.5)); return true; });
  pushFn('get_terrain_height', () => api && api.getTerrainHeight ? api.getTerrainHeight(argNum(1), argNum(2)) : 0);
  pushFn('spawn_projectile', () => {
    if (api && api.spawnProjectile) api.spawnProjectile(argStr(1), argNum(2), argNum(3), argNum(4), argNum(5), argNum(6));
    return true;
  });
  pushFn('area_damage', () => {
    const dmg = api && api.areaDamage ? api.areaDamage(argNum(1), argNum(2), argNum(3), argNum(4, 5), argNum(5, 40)) : 0;
    return dmg;
  });
  // O hook de contagem é instalado em runLua() e removido ao final,
  // para não interferir na inicialização da VM (Fengari-web já usa L).
  return { ok: true };
}
export function runLua(source) {
  if (!L || !F) return { ok: false, error: 'VM não iniciada' };
  hooks = [];
  let hooked = false;
  try {
    // Sandbox: contador de instruções derruba loops infinitos sem travar a thread.
    if (lua.lua_sethook && lua.LUA_MASKCOUNT !== undefined) {
      lua.lua_sethook(L, () => {
        hooks.push(1);
        if (hooks.length > MAX_INSTRUCTIONS) throw new Error('limite de instruções Lua excedido');
      }, lua.LUA_MASKCOUNT, 1);
      hooked = true;
    }
    const prelude = 'rp = rp or { get_player=get_player, give_reward=give_reward, broadcast_toast=broadcast_toast, spawn_airdrop=spawn_airdrop, get_terrain_height=get_terrain_height, spawn_projectile=spawn_projectile, area_damage=area_damage }\n';
    const code = prelude + String(source || '');
    const res = laux.luaL_dostring(L, F.to_luastring ? F.to_luastring(code) : code);
    if (res !== 0 && res !== lua.LUA_OK) {
      const err = lua.lua_tostring(L, -1); const text = toJS(err) || 'erro';
      lua.lua_pop(L, 1);
      if (hooks.length > MAX_INSTRUCTIONS) text = 'limite de instruções Lua excedido';
      return { ok: false, error: text };
    }
    return { ok: true, instructions: hooks.length };
  } catch (e) { return { ok: false, error: e.message || String(e) }; }
  finally { if (hooked) { try { lua.lua_sethook(L, null, 0, 0); } catch (e) {} } }
}
export async function loadScript(url) {
  const r = await fetch(url, { cache: 'no-store' });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.text();
}
