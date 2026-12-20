import { it, expect } from 'vitest'
import { Arena, controls, mob } from '../../src/systems/arena'
import { initialize, hitTraits } from '../../src/systems/passives'
import { gear } from '../../src/data/weapons'
import { special } from '../../src/systems/skills'
import { shoot } from '../../src/systems/attack'
function arena(id: string) {
  const a = new Arena(9)
  initialize(a, id)
  a.locked = true
  a.enemies = [mob(1, 300, 130, 999)]
  return a
}
it('格挡只生效一次，下一战重新获得', () => {
  const a = arena('knight')
  a.hurt(3)
  expect(a.p.hp).toBe(5)
  a.p.iframe = 0
  a.hurt(1)
  expect(a.p.hp).toBe(4)
  a.leave()
  a.p.iframe = 0
  a.hurt(1)
  expect(a.p.hp).toBe(4)
})
it('盾兵击杀上限不削减额外护盾，恶魔三杀后恢复', () => {
  const a = arena('guard'),
    b = arena('demon')
  for (let i = 0; i < 30; i++) for (const g of [a, b]) g.hit(mob(0, 0, 0, 1), 2)
  expect(a.p.shield).toBe(7)
  expect(b.p.shield).toBe(3)
  a.shield(2)
  a.hit(mob(0, 0, 0, 1), 2)
  expect(a.p.shield).toBe(9)
  a.shield(-3)
  a.hit(mob(0, 0, 0, 1), 2)
  expect(a.p.shield).toBe(6.15)
})
it('精灵、贤者、狂战士、天使、武器大师的防守触发', () => {
  const a = arena('elf')
  a.step({ ...controls(), dash: true }, 1 / 60)
  expect(a.p.dodge).toBe(1.6)
  expect(a.p.iframe).toBe(0.32)
  const s = arena('sage')
  s.hurt(1)
  expect(s.sageTimer).toBe(10)
  const b = arena('berserker')
  b.hurt(3)
  expect(b.p.iframe).toBe(0.85)
  const m = arena('weapon_master')
  special(m, gear('meteor_gun'), { ...controls(), alt: true }, 1 / 60)
  expect(m.p.iframe).toBe(0.65)
  const angel = arena('angel')
  shoot(angel, angel.p, 0, 50, 1, undefined, angel.enemies[0])
  angel.hurt(3)
  expect(angel.bullets.length).toBe(0)
})
it('狼人回血有间隔，吸血鬼主命中可恢复', () => {
  for (const id of ['werewolf', 'vampire']) {
    const a = arena(id)
    a.p.hp = 1
    a.enemies[0].effects.bleed = 4
    for (let j = 0; j < 80; j++) hitTraits(a, a.enemies[0], gear('knight_sword'), 1, { heal: 0 })
    if (id === 'werewolf') expect(a.p.hp).toBe(1.4)
    else expect(a.p.hp).toBeGreaterThan(1)
  }
})
