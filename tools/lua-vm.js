// v7.3.0 — VM Lua para testes no Node (mesmo Fengari servido ao navegador).
global.window = global;
global.self = global;
const F = require('../vendor/fengari.js');
const MAX_INSTRUCTIONS = 150000;
const BLOCKED = ['os', 'io', 'require', 'package', 'debug', 'loadfile', 'dofile', 'collectgarbage'];

function run(source, api) {
  const lua = F.lua, laux = F.lauxlib;
  const L = F.L || laux.luaL_newstate();
  for (const name of BLOCKED) {
    try { lua.lua_pushnil(L); lua.lua_setglobal(L, F.to_luastring(name)); } catch (e) {}
  }
  const stub = (name, fn) => {
    lua.lua_pushcfunction(L, function (state) {
      try {
        const out = fn(state);
        if (out === undefined || out === null) lua.lua_pushboolean(state, 1);
        else if (typeof out === 'number') lua.lua_pushnumber(state, out);
        else lua.lua_pushstring(state, F.to_luastring(String(out)));
        return 1;
      } catch (e) { lua.lua_pushstring(state, F.to_luastring('ERRO LUA: ' + e.message)); return 1; }
    });
    lua.lua_setglobal(L, F.to_luastring(name));
  };
  stub('get_player', () => (api && api.getPlayer) || 'OPERADOR');
  stub('give_reward', () => 0);
  stub('broadcast_toast', () => { if (api && api.toast) api.toast(); return true; });
  stub('spawn_airdrop', () => true);
  stub('get_terrain_height', () => 0);
  stub('spawn_projectile', () => true);
  stub('area_damage', () => 0);
  let count = 0, hooked = false;
  try {
    if (lua.lua_sethook && lua.LUA_MASKCOUNT !== undefined) {
      lua.lua_sethook(L, () => { count++; if (count > MAX_INSTRUCTIONS) throw new Error('limite de instruções Lua excedido'); }, lua.LUA_MASKCOUNT, 1);
      hooked = true;
    }
    const prelude = 'rp={get_player=get_player,give_reward=give_reward,broadcast_toast=broadcast_toast,' +
      'spawn_airdrop=spawn_airdrop,get_terrain_height=get_terrain_height,' +
      'spawn_projectile=spawn_projectile,area_damage=area_damage}\n';
    const res = laux.luaL_dostring(L, F.to_luastring(prelude + String(source || '')));
    if (res !== 0 && res !== lua.LUA_OK) {
      const err = lua.lua_tostring(L, -1);
      let text = 'erro Lua';
      try { text = F.to_jsstring(err) || text; } catch (e) { if (err && err.message) text = err.message; }
      lua.lua_pop(L, 1);
      if (count > MAX_INSTRUCTIONS) text = 'limite de instruções Lua excedido';
      return { ok: false, error: text, instructions: count };
    }
    return { ok: true, instructions: count };
  } catch (e) { return { ok: false, error: e.message || String(e), instructions: count }; }
  finally { if (hooked) { try { lua.lua_sethook(L, null, 0, 0); } catch (e) {} } }
}
module.exports = { run, MAX_INSTRUCTIONS };
