import { expect, it } from 'vitest'
import { Run } from '../../src/systems/run'
import { controls, mob } from '../../src/systems/arena'
import { fresh, valid } from '../../src/systems/save'
import { offers, task, record, goals } from '../../src/systems/quests'
import { offer } from '../../src/systems/greed'
import { transact } from '../../src/systems/guild'
import { menu, zoo } from '../../src/data/inn'
import { gear } from '../../src/data/weapons'
import { wardrobe } from '../../src/data/finery'
import { special } from '../../src/systems/skills'
function setup() {
  const s = fresh()
  s.metaGold = 999
  s.guild.sites = ['bar', 'den', 'forge', 'lab']
  return s
}
it('每期三份不同委托，领取后不可重复', () => {
  for (let i = 0; i < 100; i++) expect(new Set(offers(i)).size).toBe(3)
  const s = setup(),
    n = offers(s.hubVisitId)[0]
  expect(task(s, n)).toBe(true)
  s.tasks.progress[n] = goals[n]
  expect(task(s, n)).toBe(true)
  expect(task(s, n)).toBe(false)
  s.tasks.active = [0]
  const a = new Run(7, 'run', s)
  a.hit(mob(0, 120, 120, 2), 4, gear('wooden_bow'))
  record(s, a)
  expect(s.tasks.progress[0]).toBe(1)
})
it('33 套衣装只收一次费用，同角色不能穿两套', () => {
  for (const [k, { price, id }] of Object.entries(wardrobe)) {
    const s = setup()
    if (id !== 'knight') s.unlockedCharacterIds.push(id)
    for (let i = 0; i < 3; i++) expect(transact(s, 'skin', k)).toBe(true)
    expect(s.metaGold).toBe(999 - price)
    expect(valid(s)).toBe(true)
    expect(transact(s, 'skin', id)).toBe(true)
    expect(s.guild.worn).toEqual([id])
  }
})
for (const [id, [name, cost]] of Object.entries(menu))
  it(name + '单次购买并随种子重现', () => {
    const s = setup()
    expect(transact(s, 'bar', id)).toBe(true)
    expect(transact(s, 'bar', id)).toBe(false)
    expect(s.metaGold).toBe(999 - cost)
    const a = new Run(1, 'a', s),
      b = new Run(1, 'b', s)
    expect(a.p).toEqual(b.p)
    expect(a.slots).toEqual(b.slots)
    expect(a.drink).toBe(id)
  })
for (const [id, [name, cost]] of Object.entries(zoo))
  it(name + '领养休息及战斗', () => {
    const s = setup()
    for (let i = 0; i < 3; i++) expect(transact(s, 'den', id)).toBe(true)
    expect(s.metaGold).toBe(999 - cost)
    expect(valid(s)).toBe(true)
    const a = new Run(1, 'a', s)
    a.choice = false
    a.locked = true
    a.companion = id
    const e = mob(0, 280, 136, 100)
    e.cd = 50
    e.speed = 0
    a.enemies = [e]
    a.boxes = []
    for (let i = 0; i < 120; i++) a.step(controls(), 1 / 60)
    if (['fire', 'ghost', 'shiba', 'ice', 'bat', 'fox'].includes(id)) expect(e.hp).toBeLessThan(100)
    if (id === 'eye') expect(a.mark).toBe(e)
    if (id === 'phoenix') {
      a.hurt(100)
      expect(a.p.hp).toBeGreaterThan(0)
      a.p.iframe = 0
      a.hurt(100)
      expect(a.p.hp).toBe(0)
    }
  })
it('献祭只生效一次，钱不够不能交易', () => {
  for (const k of ['3', '6', '10', 'all', 'steal']) {
    const a = new Run(17, 'a', setup())
    a.choose(a.offers[0])
    a.beginStage(2)
    a.enter(a.rooms.find((r) => r.kind === 'event')!.id, -1)
    Object.assign(a.p, { x: 322, y: 157 })
    a.gold = 0
    if (k !== 'steal') expect(offer(a, k)).toBe(false)
    a.gold = 20
    expect(offer(a, k)).toBe(true)
    expect(offer(a, k)).toBe(false)
    expect(a.gold).toBe(k === 'all' ? 0 : k === 'steal' ? 28 : 20 - Number(k))
  }
})
it('蓝图丢弃、满袋拒收、锻造校验和装备', () => {
  const s = setup(),
    a = new Run(3, 'a', s)
  a.choose(a.offers[0])
  Object.assign(a.p, { x: 240, y: 135 })
  a.bag.fill(gear('black_pistol'))
  a.room.ground = [{ item: 'plan_comet', count: 1 }]
  expect(a.pickup(0)).toBe(false)
  expect(a.carried).toEqual([])
  expect(a.pickup(0, 3)).toBe(true)
  expect(a.carried).toEqual(['comet'])
  a.drop(3)
  expect(a.carried).toEqual([])
  expect(transact(s, 'craft', 'comet')).toBe(false)
  s.guild.plans = ['comet']
  expect(transact(s, 'craft', 'comet')).toBe(true)
  expect(transact(s, 'craft', 'comet')).toBe(false)
  expect(valid(s)).toBe(true)
  expect(new Run(4, 'b', s).owns('comet')).toBe(true)
})
it('局内钱袋、护盾及技能代付不会重复扣费', () => {
  const a = new Run(1, 'a', setup())
  a.gold = 20
  a.talents = new Set(['goldbody', 'credit', 'stake', 'luxury'])
  a.changeBand()
  expect(a.p.shield).toBe(4)
  const e = mob(0, a.p.x, a.p.y, 200)
  a.enemies = [e]
  a.p.mp = 0
  const w = gear('typhoon')
  special(a, w, { ...controls(), alt: true }, 0.01)
  expect(a.gold).toBe(16)
  expect(a.spent).toBe(4)
  expect(a.p.shield).toBe(3)
  expect(a.buffs.luxury).toBe(8)
  expect(e.hp).toBe(200 - 63 * 2)
  expect(a.pay(17)).toBe(false)
})
