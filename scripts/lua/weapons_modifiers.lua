-- RatariaPVP · weapons_modifiers.lua — mods da Forja.
local M = {}

M.mods = {
  sight = { spread = 0.8, recoil = 0.9, ads = true },
  mag = { mag = 1.3 },
  suppressor = { damage = 0.95, audible = false },
  brake = { recoil = 0.55 }
}

function M.apply(weapon_id, mod_id)
  local m = M.mods[mod_id]
  if not m then return false end
  rp.broadcast_toast("MOD APLICADO: " .. mod_id .. " → " .. weapon_id)
  return true
end

return M
