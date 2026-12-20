import { newDesigns } from '../../src/data/heirlooms'
import { it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { heroes } from '../../src/data/heroes'
import { arms, recipes } from '../../src/data/weapons'
import { items } from '../../src/data/items'
import { biomes } from '../../src/data/biomes'
import { chestWeights, weaponWeights, itemWeights, marketPool } from '../../src/data/loot'
import { Random } from '../../src/core/random'
import { fresh, buy, reroll } from '../../src/systems/save'
import { Run } from '../../src/systems/run'
it('图集索引与运行时一致，武器参数、角色引用与配方均合法', () => {
  const atlas = JSON.parse(readFileSync('public/assets/manifest.json', 'utf8'))
  for (const [k, data] of [
    ['characters/party', heroes],
    ['weapons/gear', arms],
    ['items/supplies', items],
  ] as const)
    expect(
      k === 'weapons/gear'
        ? [...atlas[k].keys, 'sunforge', 'comet', 'typhoon', 'crown', ...newDesigns.map((d) => d.id)]
        : atlas[k].keys,
    ).toEqual(Object.keys(data))
  expect(atlas['bosses/lords'].keys).toHaveLength(9)
  expect(atlas['enemies/foes'].keys).toHaveLength(27)
  expect(new Set(biomes.flatMap((b) => b.cast.map((entry) => entry[0]))).size).toBe(33)
  expect(new Set(biomes.map((b) => b.boss)).size).toBe(11)
  for (const b of biomes) {
    expect(b.hp).toBeGreaterThan(0)
    expect(new Set(b.moves).size).toBe(3)
    expect(b.cast).toHaveLength(3)
  }
  for (const [id, h] of Object.entries(heroes))
    if (id !== 'weapon_master') expect(arms[h.start].price).toBe(1)
  for (const [id, w] of Object.entries(arms)) {
    expect(w.id).toBe(id)
    expect(w.price).toBeGreaterThanOrEqual(0)
    expect(w.price).toBeLessThanOrEqual(3)
    expect([w.dmg, w.cd, w.max].every((v) => v > 0 && Number.isFinite(v))).toBe(true)
    expect([w.duration, w.mana, w.wait, w.charge, w.speed].every((v) => v >= 0 && Number.isFinite(v))).toBe(
      true,
    )
    expect(w.dmg).toBeLessThanOrEqual(w.max)
    expect(!w.price).toBe(
      Object.hasOwn(recipes, id) ||
        ['sunforge', 'comet', 'typhoon', 'crown', ...newDesigns.map((d) => d.id)].includes(id),
    )
  }
  for (const ids of Object.values(recipes)) {
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(arms[id].price).toBeGreaterThan(0)
  }
})
it('地下和星港权重不为负且总和 100，商售池不出现融合装备', () => {
  for (const row of [...chestWeights, ...itemWeights, ...weaponWeights]) {
    expect(row.every((v) => v >= 0)).toBe(true)
    expect(row.reduce((a, b) => a + b)).toBe(100)
  }
  const found = new Set<string>()
  for (let seed = 0; seed < 1000; seed++) for (const k of marketPool(new Random(seed))) found.add(k)
  expect([...found].sort()).toEqual(
    Object.keys(arms)
      .filter((k) => arms[k].price)
      .sort(),
  )
})
it('本次星港购入增益锁定后，另一栏仍可刷新并购入，效果只初始化一次', () => {
  const s = fresh()
  s.metaGold = 12
  const k = s.hubStock.buff[0]
  expect(buy(s, 'buff', k)).toBe(true)
  expect(buy(s, 'buff', s.hubStock.buff[1])).toBe(false)
  expect(reroll(s, 'buff')).toBe(false)
  expect(reroll(s, 'weapon')).toBe(true)
  expect(buy(s, 'weapon', s.hubStock.weapon[0])).toBe(true)
  const a = new Run(92, 'prepared', s)
  const v = a.p
  const state = [v.hp, v.mp, v.atk, v.def, v.shield]
  expect(a.choose('armor3')).toBe(true)
  expect([v.hp, v.mp, v.atk, v.def, v.shield]).toEqual([...state.slice(0, 4), state[4] + 4])
  expect(a.slots[1]?.id).toBe(s.hubStock.weapon[0])
  expect(s.sharedRerolls).toBe(2)
})
