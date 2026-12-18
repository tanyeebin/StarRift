import { it, expect } from 'vitest'
import { items, use } from '../../src/data/items'
import { catalog, stockRoom, chestWeights, marketPool, instance } from '../../src/data/loot'
import { arms, gear } from '../../src/data/weapons'
import { fresh, reroll, buy } from '../../src/systems/save'
import { Run } from '../../src/systems/run'
import { room, type Kind } from '../../src/world/map'
import { Random } from '../../src/core/random'
import { controls } from '../../src/systems/arena'
function start(kind: Kind = 'start', statue = -1) {
  for (let i = 2; i < 200; i++) {
    const a = new Run(i, 'trial', fresh())
    a.choose(a.offers.find((k) => !k.startsWith('gift') && !k.startsWith('coins'))!)
    const r = a.rooms.find((r) => r.kind === kind)!
    if (statue >= 0 && r.statue !== statue) continue
    a.enter(r.id, -1)
    return a
  }
  throw Error('无适配种子')
}
const tick = (a: Run, n: number) => {
  for (let j = 0; j < n; j++) a.step(controls(), 1 / 60)
}
for (const [id, d] of Object.entries(items))
  it(d.name + ' 实际扣除与效果', () => {
    const a = start()
    a.p.hp = 2
    a.p.mp = 1
    if (id === 'hourglass') {
      expect(a.equipped.length).toBeGreaterThan(0)
      a.equipped[0].skill = 4
    }
    a.insert(instance(id))
    a.insert(instance(id))
    expect(use(a, 2)).toBe(true)
    expect(a.bag[0]).toEqual({ item: id, count: 1 })
    if (d.seconds && id !== 'lollipop') {
      expect(a.buffs[id]).toBe(d.seconds)
      tick(a, 60)
      expect(use(a, 2)).toBe(d.policy !== 'none')
      expect(a.buffs[id]).toBeCloseTo(d.seconds * (d.policy === 'time' ? 2 : 1) - 1)
    }
    if (id === 'healing_roll') {
      tick(a, 660)
      expect(a.p.hp).toBe(a.p.max)
    }
    if (id === 'egg') {
      expect(use(a, 2)).toBe(false)
      tick(a, 1500)
      expect(a.message).toContain('小鸡')
    }
    if (id === 'bitter_tonic') {
      expect(a.p.mp).toBe(a.p.cap)
      expect(use(a, 2)).toBe(false)
    }
    if (id === 'rainbow_candy') {
      expect(a.candy).toBe(2)
      expect(a.power(1)).toBeGreaterThanOrEqual(7)
    }
    if (id === 'rainbow_star') {
      a.hurt(20, undefined, true)
      expect(a.p.hp).toBe(2)
    }
  })
it('堆叠溢出另放、满包和交易取消不扣款', () => {
  const a = start('shop')
  for (let i = 0; i < 7; i++) a.insert(instance('pan'))
  expect(a.bag.slice(0, 2)).toEqual([
    { item: 'pan', count: 6 },
    { item: 'pan', count: 1 },
  ])
  while (a.insert(gear('knight_sword'))) {}
  const k = a.room.stock[0]
  expect(a.take(k, 3)).toBe(false)
  a.gold = 10
  expect(a.take(k)).toBe(false)
  expect(a.gold).toBe(10)
  expect(a.take(k, 3)).toBe(true)
  expect(a.take(k, 3)).toBe(false)
  expect(a.gold).toBe(10 - arms[k].price)
  expect(a.room.ground.length).toBe(1)
})
it('普通池与五级箱可复现，融合品不掉落，商店独立', () => {
  expect(Object.keys(items)).toHaveLength(29)
  const levels = new Set<number>()
  for (let i = 1; i < 1001; i++)
    for (let f = 1; f <= 3; f++) {
      const r = room(i, 0, 0, 'chest', i)
      stockRoom(r, f)
      const id = r.loot[0]
      stockRoom(r, f)
      if (id !== r.loot[0] || !catalog[id].price || r.tier < f - 1 || r.tier > f + 1)
        throw Error('非法掉落')
      levels.add(r.tier)
      const pool = marketPool(new Random(i), f)
      if (new Set(pool).size !== 6 || pool.some((k) => !catalog[k].price)) throw Error('商店')
    }
  expect(levels.size).toBe(5)
  for (const w of chestWeights) expect(w.reduce((x, y) => x + y)).toBe(100)
  const a = start('chest')
  const k = a.room.loot[0]
  expect(a.take(k)).toBe(false)
  a.interact()
  expect(a.take(k)).toBe(true)
  expect(a.take(k)).toBe(false)
  const s = fresh()
  s.metaGold = 0
  expect(buy(s, 'weapon', s.hubStock.weapon[0])).toBe(false)
  s.metaGold = 8
  buy(s, 'weapon', s.hubStock.weapon[0])
  expect(reroll(s, 'weapon')).toBe(false)
  expect(s.sharedRerolls).toBe(3)
})
it('女神一次，邪神拒绝、不足和固定代价', () => {
  const a = start('event', 0)
  expect(a.pray()).toBe(true)
  expect(a.pray()).toBe(false)
  const b = start('event', 1),
    r = b.room
  b.p.hp = b.p.mp = 0
  expect(b.pray()).toBe(false)
  const cost = r.cost
  b.interact()
  b.interact()
  expect(r.cost).toBe(cost)
  b.p.hp = b.p.mp = 4
  expect(b.pray()).toBe(true)
  expect(b.p.hp + b.p.mp).toBe(8 - cost)
  expect(r.ground.length).toBe(1)
  expect(b.pray()).toBe(false)
})
it('独立五房试炼，返回父图原地且只奖励一次', () => {
  const a = start('event', 2),
    original = a.rooms,
    r = a.room
  expect(a.pray()).toBe(true)
  expect(a.rooms.length).toBe(5)
  for (let j = 1; j <= 4; j++) {
    a.enter(j, 3)
    a.waves = 0
    a.enemies = []
    a.cleared()
    a.cleared()
  }
  expect(a.rooms).toBe(original)
  expect(a.room).toBe(r)
  expect(a.trials).toBe(1)
  expect(a.gold).toBe(9)
  expect(r.ground).toHaveLength(2)
  expect(a.pray()).toBe(false)
})
it('试炼死亡不返回，不发放额外奖励', () => {
  const a = start('event', 2),
    r = a.room
  a.pray()
  a.enter(1, 3)
  a.hurt(100)
  tick(a, 60)
  expect(a.p.hp).toBe(0)
  expect(r.ground.length).toBe(0)
})
