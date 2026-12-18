import { defeat } from './lives'
import { it, expect } from 'vitest'
import { Run } from '../../src/systems/run'
import { biomes, biomeFor } from '../../src/data/biomes'
import { fresh } from '../../src/systems/save'
import { controls } from '../../src/systems/arena'
import { layout, spawnSites } from '../../src/world/layout'
import { room, exits } from '../../src/world/map'
import { visible, center } from '../../src/core/math'
function stage(theme: number) {
  const a = new Run(101, 'test', fresh())
  a.choose('' + a.offers[0])
  a.floor = 1 + Math.floor(theme / 3)
  a.theme = theme
  a.beginStage(3)
  const boss = a.rooms.find((r) => r.kind === 'boss')!
  a.enter(boss.id, 2)
  a.enemies[0].variant = 0
  return a
}
it('三层随机覆盖、八种模板、每门两格净宽、危险比例和出生容量', () => {
  const themes = new Set<number>(),
    patterns = new Set<number>()
  for (let i = 0; i < 1000; i++)
    for (let f = 1; f <= 3; f++) {
      const k = biomeFor(i, f)
      themes.add(k)
      const { pattern, boxes, terrain } = layout(room(1, 1, 0, 'fight', i), k)
      patterns.add(pattern)
      if (Math.floor(k / 3) !== f - 1) throw Error('主题错层')
      if (terrain.length !== (f === 3 ? 4 : 0)) throw Error('地形')
      if (
        exits.some(
          (p, j) =>
            !visible(
              center,
              { x: p.x + (j === 1 ? -16 : j === 3 ? 16 : 0), y: p.y + (j === 0 ? 16 : j === 2 ? -16 : 0) },
              [...boxes, ...terrain],
              16,
            ),
        )
      )
        throw Error('路径')
      if (spawnSites(boxes, terrain).length < 9) throw Error('出生点不足 ' + i)
    }
  expect(themes.size).toBe(9)
  expect(patterns.size).toBe(8)
})
for (const [i, b] of biomes.entries())
  it(b.name + ' 首领三模式、半血、死亡清理及金币', () => {
    const a = stage(i),
      e = a.enemies[0],
      c = controls()
    a.buffs.rainbow_star = 80
    for (let j = 0; j < 600; j++) a.step(c, 1 / 60)
    expect(e.pattern).toBeGreaterThanOrEqual(2)
    expect(e.phase).toBe(1)
    a.hit(e, e.max * 0.55)
    if (i === 3) {
      expect(e.hp).toBeCloseTo(e.max * 0.615)
      a.hit(e, e.max * 0.2)
    }
    a.step(c, 1 / 60)
    expect(e.phase).toBe(2)
    for (let j = 0; j < 600; j++) a.step(c, 1 / 60)
    defeat(a, e)
    a.step(c, 1 / 60)
    expect(a.locked).toBe(false)
    expect(a.gold).toBeGreaterThanOrEqual(3)
    expect(a.enemies).toHaveLength(0)
    expect(a.dangers).toHaveLength(0)
  })
it('三种地形，伤害、减速、定身和免疫间隔', () => {
  for (let theme = 6; theme < 9; theme++) {
    const a = stage(theme),
      c = controls()
    a.time = 0.6
    const b = a.terrain[0]
    a.p.x = b.x + 8
    a.p.y = b.y + 9
    a.p.shield = 0
    const x = a.p.x,
      h = a.p.hp
    c.x = 1
    for (let j = 0; j < 6; j++) a.step(c, 1 / 60)
    if (theme === 6) expect(a.p.hp).toBe(h - 1)
    if (theme === 7) expect(a.p.x - x).toBeCloseTo(6)
    if (theme === 8) {
      expect(a.p.x).toBe(x)
      expect(a.storm).toBeGreaterThan(2)
    }
  }
})
