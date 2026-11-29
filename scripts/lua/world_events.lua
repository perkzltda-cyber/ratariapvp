-- RatariaPVP · world_events.lua — eventos climáticos e hotspots dinâmicos.
local M = {}

M.events = {
  ash_storm = { name = "TEMPESTADE DE CINZAS", fog = 0.014, xpBonus = 1.25, duration = 90 },
  overload = { name = "SINAL DE SOBRECARGA", fog = 0.0075, xpBonus = 1, duration = 90 }
}

function M.announce(key)
  local e = M.events[key]
  if not e then return false end
  rp.broadcast_toast(e.name .. " · " .. e.duration .. "s")
  return true
end

function M.hotspot(x, y)
  rp.spawn_airdrop(x, y)
  return rp.get_terrain_height(x, y)
end

return M
