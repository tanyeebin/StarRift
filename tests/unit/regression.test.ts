import { expect, it } from 'vitest'
import { Arena, controls, mob } from '../../src/systems/arena'
import { gear } from '../../src/data/weapons'
import { shoot } from '../../src/systems/attack'
import { status } from '../../src/systems/passives'
import { Run } from '../../src/systems/run'
import { fresh } from '../../src/systems/save'
function scene(id: string) {
  const a = new Arena(123)
  a.slots = [gear(id), gear('knight_sword')]
  a.locked = true
  a.boxes = []
  const e = mob(0, 263, 136, 2000)
  e.speed = 0
  e.cd = 200
  a.enemies = [e]
  const c = controls()
  return {
    a,
    e,
    c,
    wait: (n: number) => {
      for (let i = 0; i < n; i++) a.step(c, 1 / 60)
    },
  }
}
it('单帧轻触不会丢失，换武器清除残留蓄力', () => {
  const { a, c, wait } = scene('wooden_bow')
  c.fire = true
  wait(40)
  a.select(1)
  c.fire = false
  c.tap = true
  wait(1)
  expect(a.used.has('knight_sword')).toBe(true)
  expect(c.tap).toBe(false)
  a.select(0)
  wait(2)
  expect(a.used.has('wooden_bow')).toBe(false)
})
it('持续弹幕与效果回收，弹道不重复命中', () => {
  const { a, e, wait } = scene('sniper')
  for (let j = 0; j < 350; j++) {
    shoot(a, a.p, 0, 320, 1, a.slots[0]!)
    a.effect(a.p, 'dust', '#ffffaa')
  }
  expect(a.bullets.length).toBe(300)
  expect(a.effects.length).toBe(180)
  wait(120)
  expect(a.bullets).toHaveLength(0)
  expect(a.effects).toHaveLength(0)
  expect(e.hp).toBe(1700)
  shoot(a, a.p, 0, 320, 1, a.slots[0]!)
  wait(8)
  expect(e.hp).toBe(1699)
})
it('灼烧与流血各自限频并刷新，不叠加同类伤害', () => {
  const { e, wait } = scene('life_staff')
  status(e, 'burn', 3)
  status(e, 'burn', 3)
  status(e, 'bleed', 4)
  wait(240)
  expect(e.hp).toBe(1995)
  expect(Object.keys(e.effects)).toHaveLength(0)
})
it('锁定房间不穿门，清场后回头没有额外奖励', () => {
  const a = new Run(1238356, 'path', fresh()),
    c = controls()
  a.choose('coins2')
  a.beginStage(3)
  c.y = -1
  for (let i = 0; i < 70; i++) a.step(c, 1 / 60)
  expect(a.room.kind).toBe('fight')
  const id = a.room.id
  a.p.iframe = 10
  c.y = 1
  for (let i = 0; i < 60; i++) a.step(c, 1 / 60)
  expect(a.room.id).toBe(id)
  a.waves = 0
  a.enemies = []
  a.step(c, 1 / 60)
  expect(a.room.kind).toBe('start')
  c.y = -1
  for (let i = 0; i < 45; i++) a.step(c, 1 / 60)
  expect(a.room.id).toBe(id)
  expect(a.gold).toBe(3)
  expect(a.locked).toBe(false)
})
it('终层同帧双亡按复活机会裁决', () => {
  for (const hero of ['knight', 'berserker']) {
    const s = fresh()
    s.selectedCharacterId = hero
    const a = new Run(11, 'last', s)
    a.choose(a.offers[0])
    a.floor = 3
    a.beginStage(3)
    a.enter(
      a.rooms.findIndex((r) => r.kind === 'boss'),
      2,
    )
    const boss = a.enemies[0]
    a.time += 91
    a.hit(boss, 9999)
    shoot(a, a.p, 0, 100, 99, undefined, boss)
    a.step(controls(), 1 / 60)
    Object.assign(a.p, { x: 159, y: 135 })
    expect(a.resolveHidden(false)).toBe(hero === 'berserker')
    expect(a.victory).toBe(hero === 'berserker')
    expect(a.p.hp > 0).toBe(a.victory)
  }
})
it('蓝量不足、过热恢复与加成到期', () => {
  const { a, c, wait } = scene('meteor_gun')
  a.p.mp = 1
  c.alt = true
  wait(1)
  expect(a.p.mp).toBe(1)
  expect(a.buffs.meteor_gun).toBeUndefined()
  c.alt = false
  a.slots[0] = gear('gatling')
  c.fire = true
  wait(302)
  expect(a.slots[0].cd).toBeGreaterThan(1)
  c.fire = false
  wait(95)
  expect(a.slots[0].cd).toBe(0)
  a.slots[0] = gear('dragon_blade')
  a.p.mp = a.p.cap = 10
  c.alt = true
  wait(1)
  c.alt = false
  wait(24)
  c.alt = true
  wait(1)
  expect(a.p.max).toBe(10)
  wait(1775)
  expect(a.p.max).toBe(5)
})

it('真实分层统计分离星火、消耗和攻击次数', () => {
  const a = new Run(1238356, 'log', fresh())
  a.choose('coins2')
  a.heal(-2)
  a.heal(0.5, -1)
  a.stats.attack('knight_sword')
  a.choice = true
  a.choose(a.offers.find((k) => !k.startsWith('coins'))!)
  a.stats.attack('sun_bow')
  const [early, late] = a.report()
  expect([early.earned, early.lost, early.healed, early.mana]).toEqual([2, 2, 0.5, 1])
  expect(early.weapons).toEqual([{ id: 'knight_sword', n: 1, percent: 100 }])
  expect(late.weapons).toEqual([{ id: 'sun_bow', n: 1, percent: 100 }])
  expect(late.earned).toBe(0)
})
it('八方向同速、冰晶柱阻挡自动射击和太刀突进', () => {
  for (let j = 0; j < 8; j++) {
    const { a, c, wait } = scene('sun_bow')
    c.x = Math.round(Math.cos((j * Math.PI) / 4))
    c.y = Math.round(Math.sin((j * Math.PI) / 4))
    wait(12)
    expect(Math.hypot(a.p.x - 240, a.p.y - 136)).toBeCloseTo(20)
  }
  const { a, c, e, wait } = scene('sun_bow')
  a.ice = [{ x: 250, y: 105, w: 8, h: 60 }]
  wait(60)
  expect(a.used.size).toBe(0)
  a.slots = [gear('katana'), null]
  c.alt = true
  wait(92)
  c.alt = false
  wait(1)
  expect(a.p.x).toBeLessThan(245)
  expect(e.hp).toBe(e.max)
})
it('终局受伤后的同一步治疗无效', () => {
  const { a, e } = scene('life_staff')
  a.hurt(99)
  a.hit(e, 1, a.slots[0]!)
  expect(a.p.hp).toBe(0)
})
