import { expect, it } from 'vitest'
import { Arena, controls, mob } from '../../src/systems/arena'
import { initialize } from '../../src/systems/passives'
import { buffs } from '../../src/data/rewards'
import { motionFrame, jawPoint } from '../../src/systems/choreography'
import { secondLife } from '../../src/data/balance'
import { shoot, tickBullets } from '../../src/systems/attack'
import { gear } from '../../src/data/weapons'
it('天使叠加常驻减伤仍会受伤，保留药水、无敌和护盾', () => {
  const a = new Arena(2)
  initialize(a, 'angel')
  buffs.def3.apply(a)
  a.hurt(1)
  expect(a.p.hp).toBe(3.8)
  a.p.iframe = 0
  a.hurt(2)
  expect(a.p.hp).toBe(3.4)
  a.p.iframe = 0
  a.shield(0.3)
  a.hurt(2)
  expect(a.p.hp).toBe(3.3)
  a.p.iframe = 0
  a.buffs.guard_potion = 1
  a.hurt(1)
  expect(a.p.hp).toBe(3.3)
  a.buffs.rainbow_star = 1
  a.hurt(8)
  expect(a.p.hp).toBe(3.3)
})
it('只有四位双命首领，子弹连击不提前结算', () => {
  const ids = Array.from({ length: 33 }, (_, i) => i).filter((i) => secondLife(Math.floor(i / 3), i % 3))
  expect(ids).toEqual([9, 15, 27, 32])
  for (const id of ids) {
    const a = new Arena(4),
      e = mob(2, 240, 136, 100)
    a.locked = true
    a.enemies = [e]
    a.theme = Math.floor(id / 3)
    e.variant = id % 3
    e.boss = true
    e.mode = 'boss'
    shoot(a, a.p, 0, 80, 999, gear('blue_gun'))
    shoot(a, a.p, 0, 80, 999, gear('blue_gun'))
    shoot(a, a.p, 0, 80, 1, undefined, e)
    tickBullets(a, 1 / 60)
    expect(a.p.hp).toBe(5)
    expect(a.bullets).toHaveLength(0)
    expect(a.locked).toBe(true)
    expect(e.hp).toBe(45)
    expect(a.kills).toBe(0)
    expect(a.fallen).toHaveLength(0)
    const c = controls()
    for (let j = 0; j < 90; j++) a.step(c, 1 / 60)
    expect(e.reborn).toBe(true)
    expect(e.speed).toBeGreaterThan(32)
    expect(e.phase).toBe(2)
    a.hit(e, 200)
    a.hit(e, 200)
    expect(a.kills).toBe(1)
    expect(a.fallen).toHaveLength(1)
  }
})
it('33 位首领动作取帧覆盖九条序列', () => {
  for (let id = 0; id < 33; id++) {
    const e = mob(2, 240, 136, 100)
    e.boss = true
    e.variant = id % 3
    const seen = new Set<number>()
    for (let j = 0; j < 8; j++) {
      const q = (j + 0.25) / 8
      for (const [action, override] of [
        { walk: q / 0.87 },
        { moving: true, walk: q / 1.85 },
        { warn: 0.7 - 0.55 * q },
        { sequence: 1.3 - q * 0.6, warn: Math.max(0, 0.15 - q * 0.6) },
        { flash: 0.18 * (1 - q) },
        { awakened: 0 },
        { hp: 0, death: q * 0.76 },
        { sequence: 1.3 - q * 0.6, warn: Math.max(0, 0.15 - q * 0.6), pattern: 1 },
        { sequence: 1.3 - q * 0.6, warn: Math.max(0, 0.15 - q * 0.6), pattern: 2 },
      ].entries()) {
        const frame = motionFrame({ ...e, ...override }, 0.74 * q)
        expect(frame).toBe(8 * action + j)
        seen.add(frame)
      }
    }
    expect(seen.size).toBe(72)
  }
})
it('龙息先预警，张口后从锁定的嘴部释放', () => {
  const a = new Arena(1),
    e = mob(2, 214, 136, 100)
  a.locked = true
  a.theme = 6
  a.enemies = [e]
  a.boxes = []
  Object.assign(e, { boss: true, mode: 'boss', variant: 2, pattern: -1, cd: 0 })
  a.p.x = 325
  const c = controls()
  a.step(c, 1 / 60)
  const h = a.dangers.find((z) => z.tag === 'breath')!
  expect(h).toMatchObject(jawPoint(e))
  expect(h.wait).toBe(0.7)
  expect(motionFrame(e, a.time)).toBe(16)
  for (let i = 0; i < 41; i++) a.step(c, 1 / 60)
  expect(a.p.hp).toBe(5)
  a.step(c, 1 / 60)
  expect(motionFrame(e, a.time)).toBe(26)
  expect(a.p.hp).toBeLessThan(5)
})
