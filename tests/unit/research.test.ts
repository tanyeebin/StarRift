import { offer } from '../../src/systems/greed'
import { it, expect } from 'vitest'
import { designs } from '../../src/data/heirlooms'
import { plans } from '../../src/data/weapons'
import { marketPool } from '../../src/data/loot'
import { fresh, valid } from '../../src/systems/save'
import { Run } from '../../src/systems/run'
import { transact } from '../../src/systems/guild'
import { Random } from '../../src/core/random'
import { bossName } from '../../src/data/rivals'
import { defeat } from './lives'
it('首领一对一蓝图，扣费、重复研究及正常商店投放', () => {
  expect(new Set(plans).size).toBe(34)
  const s = fresh()
  s.guild.sites = ['forge']
  for (const { id, index, fee } of designs) {
    const a = new Run(15, 'research', fresh())
    a.choose(a.offers[0])
    if (id === 'crown') {
      a.beginStage(2)
      a.enter(a.rooms.find((r) => r.kind === 'event')!.id, -1)
      Object.assign(a.p, { x: 322, y: 157 })
      expect(offer(a, 'steal')).toBe(true)
      while (new Random(a.room.seed).fork('midasPlan').next() >= 0.06) a.room.seed++
      const king = a.enemies[0]
      king.appear = 0
      defeat(a, king)
      a.cleared()
      a.cleared()
      expect(a.room.ground.filter((v) => v && 'item' in v && v.item === 'plan_crown')).toHaveLength(1)
    } else {
      a.floor = Math.floor(index / 9) + 1
      a.theme = Math.floor(index / 3)
      a.beginStage(3)
      const room = a.rooms.find((r) => r.kind === 'boss')!
      for (let seed = 1; seed < 1000; seed++) {
        const rng = new Random(seed)
        if (rng.fork('sovereign').int(3) === index % 3 && rng.fork('plans').next() < 0.03) {
          room.seed = seed
          break
        }
      }
      a.enter(room.id, 2)
      const e = a.enemies[0]
      expect(e.name).toBe(bossName(a.theme, index % 3))
      defeat(a, e)
      a.cleared()
      expect(room.ground).toEqual([{ item: 'plan_' + id, count: 1 }])
    }
    expect(a.carried).toEqual([])
    s.guild.plans.push(id)
    s.metaGold = fee - 1
    expect(transact(s, 'craft', id)).toBe(false)
    s.metaGold = fee
    expect(transact(s, 'craft', id)).toBe(true)
    expect(s.metaGold).toBe(0)
    expect(transact(s, 'craft', id)).toBe(false)
    expect(valid(s)).toBe(true)
  }
  const r = new Random(55)
  let hits = 0
  for (let i = 0; i < 200; i++) {
    expect(marketPool(r, 2).some((k) => plans.includes(k))).toBe(false)
    if (marketPool(r, 2, ['rift_cut']).includes('rift_cut')) hits++
  }
  expect(hits).toBeGreaterThan(0)
})
it('研究后出售只扣一次局内金，未研究不能购入', () => {
  const s = fresh()
  s.guild.sites = ['forge']
  s.guild.plans = ['world_tree']
  for (const done of [false, true]) {
    if (done) s.guild.built = ['world_tree']
    const a = new Run(43, 'test', s)
    a.choose(a.offers[0])
    a.enter(a.rooms.find((r) => r.kind === 'shop')!.id, -1)
    a.room.stock = ['world_tree']
    a.gold = 3
    expect(a.take('world_tree')).toBe(done)
    expect(a.take('world_tree')).toBe(false)
    expect(a.gold).toBe(done ? 0 : 3)
  }
})
