import { it, expect } from 'vitest'
import { Arena, mob } from '../../src/systems/arena'
import { marketPool, weaponWeights } from '../../src/data/loot'
import { Random } from '../../src/core/random'
import { arms } from '../../src/data/weapons'
import { move } from '../../src/core/math'
import { Run } from '../../src/systems/run'
import { fresh } from '../../src/systems/save'
it('击败独立回蓝、可重现、不会重复或溢出', () => {
  const a = new Arena(7),
    b = new Arena(7)
  let hits = 0
  for (let i = 0; i < 2000; i++) {
    a.p.mp = 0
    b.p.mp = b.p.cap - 0.5
    const e = mob(0, 120, 120)
    a.hit(e, 99)
    a.hit(e, 99)
    b.hit(mob(0, 120, 120), 99)
    hits += a.p.mp
    expect(b.p.mp).toBe(b.p.cap - (a.p.mp ? 0 : 0.5))
  }
  expect(a.kills).toBe(2000)
  expect(hits).toBeGreaterThan(195)
  expect(hits).toBeLessThan(285)
})
it('四档商店抽样符合设定', () => {
  expect(weaponWeights).toEqual([
    [70, 27, 3],
    [70, 27, 3],
    [50, 40, 10],
    [35, 50, 15],
  ])
  weaponWeights.forEach((row, f) => {
    const counts = [0, 0, 0],
      rng = new Random(77)
    for (let i = 0; i < 4000; i++)
      for (const id of marketPool(rng, f).slice(0, 3)) counts[arms[id].price - 1]++
    row.forEach((w, i) => expect(Math.abs(counts[i] / 120 - w)).toBeLessThan(1.6))
  })
})
for (const kind of ['shop', 'chest', 'event'])
  it(kind + ' 四侧可交互且冲刺不穿透', () => {
    const a = new Run(92, 'test', fresh())
    a.choose(a.offers[0])
    for (let i = 0; i < 4; i++) {
      a.enter(a.rooms.find((r) => r.kind === kind)!.id, i)
      const v = Math.atan2(136 - a.p.y, 240 - a.p.x)
      move(a.p, v, 200, a.boxes)
      expect(a.near).toBe(true)
      expect(Math.hypot(a.p.x - 240, a.p.y - 136)).toBeGreaterThan(9)
    }
  })

import { english } from '../../src/ui/english'
import { items } from '../../src/data/items'
import { heroes } from '../../src/data/heroes'
import { buffs, upgrades } from '../../src/data/rewards'
it('角色装备道具和增益英译覆盖', () => {
  for (const d of [
    ...Object.values(arms),
    ...Object.values(items),
    ...Object.values(heroes),
    ...Object.values(buffs),
    ...Object.values(upgrades),
  ]) {
    const en = english(d.name + ('info' in d ? d.info : 'passive' in d ? d.passive : ''))
    expect(en).not.toMatch(/[一-龥]/)
  }
})

it('切换英文保留输入控件和数值', () => {
  expect(english('<input type="range" id="music">音乐')).toBe('<input type="range" id="music">Music')
  expect(english('第 1 层 · 森林 / 起点')).toBe('Floor 1 · Forest / Start')
})
