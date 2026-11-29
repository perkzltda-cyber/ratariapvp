-- RatariaPVP · tactical_abilities.lua — granadas e equipamentos táticos.
local M = {}

M.config = {
  frag = { radius = 6, damage = 64, fuse = 0.6, cooldown = 6 },
  smoke = { radius = 9, damage = 0, fuse = 0.4, cooldown = 9 }
}

function M.frag(x, y, z)
  local c = M.config.frag
  rp.spawn_projectile("frag", x, y, z, c.fuse)
  return c.radius
end

function M.smoke(x, y, z)
  local c = M.config.smoke
  rp.spawn_projectile("smoke", x, y, z, c.fuse)
  return c.radius
end

function M.detonate(x, y, z)
  local c = M.config.frag
  return rp.area_damage(x, y, z, c.radius, c.damage)
end

return M
