import { it, expect } from 'vitest'
import { arms, gear, recipes, charge } from '../../src/data/weapons'
import { heroes, starters } from '../../src/data/heroes'
import { fresh, recruit } from '../../src/systems/save'
import { Run } from '../../src/systems/run'
import { controls, mob } from '../../src/systems/arena'
function room(id: string, hero = 'knight') {
  const s = fresh()
  s.selectedCharacterId = hero
  const a = new Run(328, 'abc', s)
  a.choice = false
  a.locked = true
  a.boxes = []
  a.p.cap = a.p.mp = 10
  if (id) a.slots = [gear(id), null]
  const e = mob(0, 255, 136, 1000)
  e.cd = 100
  e.speed = 0
  a.enemies = [e]
  const c = controls()
  c.aim = { x: 255, y: 136 }
  const tick = (n = 1) => {
    for (let i = 0; i < n; i++) a.step(c, 1 / 60)
  }
  return { a, e, c, tick }
}
it('数量与定义、所有职业初始装备，重复解锁', () => {
  expect(Object.keys(arms)).toHaveLength(56)
  expect(Object.values(arms).filter((w) => w.price > 0)).toHaveLength(50)
  expect(starters).toHaveLength(10)
  expect(Object.keys(heroes)).toHaveLength(11)
  for (const [id, h] of Object.entries(heroes)) {
    const s = fresh()
    recruit(s, id)
    recruit(s, id)
    expect(s.metaGold).toBe(id === 'knight' ? 5 : 3)
    const a = new Run(2, '', s)
    expect([a.p.hp, a.p.mp]).toEqual([h.hp, h.mp])
    if (h.start) expect(a.slots[0]?.id).toBe(h.start)
    else expect(new Set(a.equipped.map((w) => w.id)).size).toBe(2)
  }
})
for (const d of Object.values(arms)) {
  it(d.name + ' 可造成实际主伤害', () => {
    const { a, e, c, tick } = room(d.id)
    c.fire = true
    tick(d.charge ? Math.ceil(d.charge * 60) + 1 : 1)
    c.fire = false
    tick(32)
    expect(e.hp).toBeLessThan(e.max)
    expect(a.used.has(d.id)).toBe(true)
    expect(a.p.mp).toBe(10)
  })
  if (d.wait)
    it(d.name + ' 技能触发及花费', () => {
      const { a, c, tick } = room(d.id),
        w = a.slots[0]!
      w.soul = 1
      c.alt = true
      tick(['katana', 'burst_hammer'].includes(d.id) ? 92 : 1)
      c.alt = false
      tick()
      expect(a.p.mp).toBe(10 - d.mana)
      expect(w.skill).toBeGreaterThan(0)
    })
}
it('死亡优先级，权能削弱不会重置', () => {
  const { a } = room('authority_staff', 'berserker')
  a.hurt(99)
  expect(a.rageUsed).toBe(true)
  expect(a.authorityUsed).toBe(false)
  a.p.iframe = 0
  a.hurt(99)
  expect(a.revives).toBe(2)
  a.p.iframe = 0
  a.hurt(99)
  expect(a.p.hp).toBe(0)
})
it('双持、隐身与贤者次数盾', () => {
  const { a, c, tick } = room('', 'weapon_master')
  a.slots = [gear('meteor_gun'), gear('planet_gun')]
  a.select(1)
  c.fire = c.alt = true
  tick()
  expect(a.enemies[0].hp).toBe(992.5)
  expect(a.used.size).toBe(2)
  expect(a.p.mp).toBe(6)
  const h = room('knight_sword', 'hunter')
  h.tick(150)
  expect(h.a.hidden).toBe(true)
  h.c.fire = true
  h.tick()
  expect(h.e.hp).toBe(997)
  const m = room('', 'sage')
  m.a.hurt(4)
  expect(m.a.p.hp).toBe(3)
  m.tick(900)
  expect(m.a.magic).toBe(1)
  expect(charge(gear('rapid_bow'), 'elf')).toBe(0.15)
})
it('每一对不同配方，满包、战斗拒绝、重复提交', () => {
  expect(Object.keys(recipes)).toHaveLength(6)
  for (const [id, pool] of Object.entries(recipes))
    for (const x of pool)
      for (const y of pool) {
        const { a } = room('knight_sword')
        a.bag = Array.from({ length: 6 }, () => gear('knight_sword'))
        a.bag[2] = gear(x)
        a.bag[5] = gear(y)
        expect(a.fuse(4, 7, id)).toBe(false)
        a.locked = false
        expect(a.fuse(4, 7, id)).toBe(x !== y)
        expect(a.fuse(4, 7, id)).toBe(false)
        expect(a.owns(id)).toBe(x !== y)
      }
})
it('黑洞重叠限频，射击受墙阻挡，飞锤回收', () => {
  const h = room('stellar_cannon')
  h.c.alt = true
  h.tick()
  h.c.alt = false
  h.tick(20)
  h.c.alt = true
  h.tick(11)
  expect(h.a.zones).toHaveLength(2)
  expect(h.e.hp).toBe(992)
  const s = room('sun_bow')
  s.a.boxes = [{ x: 246, y: 120, w: 2, h: 32 }]
  s.tick(80)
  expect(s.e.hp).toBe(1000)
  const t = room('throw_hammer')
  t.c.alt = true
  t.tick()
  expect(t.a.slots[0]?.away).toBe(true)
  t.a.leave()
  expect(t.a.slots[0]?.away).toBe(false)
})
