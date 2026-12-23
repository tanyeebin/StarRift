import { it, expect } from 'vitest'
import { Run } from '../../src/systems/run'
import { fresh } from '../../src/systems/save'
import { offer, reign } from '../../src/systems/greed'
import { planChance } from '../../src/data/balance'
import { Random } from '../../src/core/random'
it('每层独立抽取，未拾取不计入蓝图', () => {
  expect(planChance.slice(1)).toEqual([0.12, 0.08, 0.05, 0.03])
  for (let floor = 1; floor <= 4; floor++) {
    const a = new Run(8, 'test', fresh())
    a.choose(a.offers[0])
    a.floor = floor
    a.theme = (floor - 1) * 3
    a.beginStage(3)
    const r = a.rooms.find((v) => v.kind === 'boss')!
    for (const hit of [false, true]) {
      r.seed = 1
      while (new Random(r.seed).fork('plans').next() < planChance[floor] !== hit) r.seed++
      r.cleared = false
      a.enter(r.id, 2)
      a.enemies[0].reborn = true
      a.hit(a.enemies[0], 99999)
      a.enemies = []
      a.cleared()
      expect(r.ground).toHaveLength(Number(hit))
      expect(a.carried).toEqual([])
    }
  }
})
it('米达斯固定强度、独立复活、两种新预警', () => {
  for (const difficulty of [0, 5, 10])
    for (const floor of [1, 2, 3]) {
      const a = new Run(37, 'm', fresh())
      a.choose(a.offers[0])
      a.floor = floor
      a.difficulty = difficulty
      a.beginStage(2)
      a.enter(a.rooms.find((v) => v.kind === 'event')!.id, -1)
      Object.assign(a.p, { x: 322, y: 157 })
      expect(offer(a, 'steal')).toBe(true)
      const e = a.enemies[0]
      expect([e.hp, e.speed, e.damage]).toEqual([880, 54, 3])
      e.appear = e.cd = 0
      e.pattern = 2
      reign(a, e, 0.01)
      expect(a.dangers).toHaveLength(6)
      e.warn = 0
      reign(a, e, 0.01)
      expect(a.dangers).toHaveLength(15)
      a.hit(e, 99999)
      expect(e.hp).toBe(396)
      expect(e.rebirth).toBeGreaterThan(0)
    }
})
it('镜像强化不会改变玩家属性', () => {
  const a = new Run(3, 'mirror', fresh())
  a.rule = 'mirror'
  a.choose(a.offers[0])
  const b = a.reflection!.p
  expect(b.hp).toBeGreaterThanOrEqual(a.p.max * 6)
  expect(b.speed).toBeGreaterThan(a.p.speed)
  expect(b.shield - a.p.shield).toBe(5)
  expect(b.atk - a.p.atk).toBe(1)
})
