import { defeat } from './lives'
import { it, expect } from 'vitest'
import { Run } from '../../src/systems/run'
import { fresh, valid, settle } from '../../src/systems/save'
import { biomes } from '../../src/data/biomes'
import { bossName, moveSet } from '../../src/data/rivals'
import { controls } from '../../src/systems/arena'
function third(seed: number, elapsed: number) {
  const a = new Run(seed, 'id', fresh())
  a.choose(a.offers[0])
  a.floor = 3
  a.theme = 7
  a.themes = [biomes[a.theme % 3].name, '机械', '冰山']
  a.beginStage(3)
  a.enter(a.rooms.find((r) => r.kind === 'boss')!.id, 2)
  a.time += elapsed
  a.hit(a.enemies[0], 99999)
  a.step(controls(), 1 / 60)
  expect(a.victory).toBe(false)
  expect(a.finalLoot).toBe(true)
  return a
}
it('第三层速杀边界、拒绝或接受唯一结算、隐藏层与旧存档兼容', () => {
  const late = third(1, 90)
  late.p.x = 321
  late.p.y = 135
  expect(late.resolveHidden(true)).toBe(false)
  late.p.x = 159
  expect(late.resolveHidden(false)).toBe(true)
  expect(late.victory).toBe(true)
  expect(late.resolveHidden(true)).toBe(false)
  const seen = new Set<number>()
  for (let seed = 1; seed <= 40; seed++) {
    const a = third(seed, 90 - 1 / 60)
    expect(a.fastExit).toBe(true)
    a.time += 120
    Object.assign(a.p, { x: 240, y: 135 })
    expect(a.resolveHidden(true)).toBe(false)
    a.p.x = 321
    expect(a.resolveHidden(true)).toBe(true)
    expect(a.resolveHidden(true)).toBe(false)
    expect(a.floor).toBe(4)
    expect(a.choose(a.offers[0])).toBe(true)
    seen.add(a.theme)
    expect(a.rooms.every((r) => ['fight', 'start', 'shop', 'boss'].includes(r.kind))).toBe(true)
    expect(a.rooms.find((r) => r.kind === 'shop')!.stock).toHaveLength(6)
    a.enter(a.rooms.find((r) => r.kind === 'boss')!.id, 2)
    defeat(a, a.enemies[0])
    a.step(controls(), 1 / 60)
    Object.assign(a.p, { x: 159, y: 135 })
    expect(a.resolveHidden(false)).toBe(true)
    expect(a.victory).toBe(true)
    const s = fresh()
    s.runInProgress = 'id'
    expect(settle(s, a.score(), a.gold, true)).toBe(true)
    expect(valid(s)).toBe(true)
  }
  expect([...seen].sort((a, b) => a - b)).toEqual([9, 10])
})
it('33位首领都有三招，能出招、按血量转阶段、死亡', () => {
  const names = new Set()
  for (let k = 0; k < 11; k++)
    for (let variant = 0; variant < 3; variant++) {
      names.add(bossName(k, variant))
      expect(new Set(moveSet(k, variant)).size).toBe(3)
      const a = new Run(26, 'n', fresh())
      a.choose(a.offers[0])
      a.theme = k
      a.floor = 1 + Math.floor(k / 3)
      a.beginStage(3)
      a.enter(a.rooms.find((r) => r.kind === 'boss')!.id, 2)
      const e = a.enemies[0]
      e.variant = variant
      a.buffs.rainbow_star = 40
      for (let j = 0; j < 610; j++) a.step(controls(), 1 / 60)
      expect(e.pattern).toBeGreaterThanOrEqual(2)
      a.hit(e, e.max * 0.8)
      a.step(controls(), 1 / 60)
      expect(e.phase).toBe(2)
      for (let j = 0; j < 550; j++) a.step(controls(), 1 / 60)
      defeat(a, e)
      a.step(controls(), 1 / 60)
      expect(a.locked).toBe(false)
    }
  expect(names.size).toBe(33)
})
