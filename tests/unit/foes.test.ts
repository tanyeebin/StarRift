import { expect, it } from 'vitest'
import { Arena, controls, mob } from '../../src/systems/arena'
import { biomes } from '../../src/data/biomes'
import { status } from '../../src/systems/passives'

for (const [theme, b] of biomes.entries())
  for (const [type, [name, hp, mode]] of b.cast.entries()) {
    it(b.name + ' · ' + name + ' 先预警再造成伤害，击败后退出战斗', () => {
      const a = new Arena(2026)
      a.locked = true
      a.theme = theme
      a.boxes = []
      const d = ['jump', 'leap'].includes(mode)
        ? 65
        : ['touch', 'crab', 'hot', 'orbit', 'smash', 'crush', 'dig'].includes(mode)
          ? 15
          : 58
      const e = mob(type, 240 + d, 136, hp, name)
      e.mode = mode
      e.speed += 3 * (Math.floor(theme / 3) + 1)
      a.enemies = [e]
      const c = controls()
      status(e, 'freeze', 0.5)
      for (let i = 0; i < 25; i++) a.step(c, 1 / 60)
      expect(e.x).toBe(240 + d)
      let first = -1,
        hit = -1
      for (let i = 0; i < 360; i++) {
        a.step(c, 1 / 60)
        if (e.warn > 0 && first < 0) first = i
        if (a.p.hp < a.p.max) {
          hit = i
          break
        }
      }
      expect(first).toBeGreaterThanOrEqual(0)
      expect(hit).toBeGreaterThan(first + 10)
      a.hit(e, hp)
      a.step(c, 1 / 60)
      expect(a.locked).toBe(false)
      expect(a.kills).toBe(1)
      expect(a.bullets.length).toBe(0)
    })
  }
