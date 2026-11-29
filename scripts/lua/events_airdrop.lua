-- RatariaPVP · events_airdrop.lua — eventos dinâmicos de airdrop.
local M = {}

function M.on_round_start(round)
  if round % 3 == 0 then
    rp.spawn_airdrop(72.5, 79.5)
    rp.broadcast_toast("EVENTO: AIRDROP ORBITAL MARCADO NO POSTO")
  end
end

function M.on_airdrop_opened(player_id)
  local h = rp.get_terrain_height(72.5, 79.5)
  rp.broadcast_toast("AIRDROP SAQUEADO POR " .. player_id .. " · altitude " .. tostring(h))
end

return M
