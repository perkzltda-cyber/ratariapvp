-- RatariaPVP · gamemode_robrun.lua — regras de extração e contratos.
local M = {}

M.contracts = {
  core = { xp = 100, bonus = 1.0 },
  credits = { xp = 150, bonus = 1.15 },
  airdrop = { xp = 120, bonus = 1.25 }
}

function M.on_extract(player_id, contract)
  local c = M.contracts[contract] or M.contracts.core
  local reward = rp.give_reward(player_id, c.xp, c.bonus)
  rp.broadcast_toast("EXTRAÇÃO CONCLUÍDA · " .. contract .. " · +" .. tostring(reward) .. " XP")
  return reward
end

function M.on_kill(killer, victim)
  rp.broadcast_toast("ABATE: " .. killer .. " → " .. victim)
end

return M
