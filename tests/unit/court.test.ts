import { it, expect } from 'vitest'
import { Run } from '../../src/systems/run'
import { fresh } from '../../src/systems/save'
import { shrineOrder, stockRoom } from '../../src/data/loot'
import { sector } from '../../src/world/map'
import { sentries, tactics } from '../../src/data/rivals'
import { controls } from '../../src/systems/arena'
it('每层三关各一座，比较旧版与新版逐关分布', () => {
  for (let floor = 1; floor <= 3; floor++) {
    const before = [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
      ],
      after = before.map((a) => a.slice())
    for (let seed = 1; seed <= 10000; seed++) {
      const order = shrineOrder(seed, floor)
      if (new Set(order).size !== 3) throw Error('重复')
      for (let j = 0; j < 3; j++) {
        const room = sector(seed, floor, j + 1).find((r) => r.kind === 'event')!
        stockRoom(room, floor)
        before[j][room.statue]++
        after[j][order[j]]++
      }
    }
    console.log(floor, JSON.stringify({ before, after }))
    for (const row of after) for (const count of row) expect(Math.abs(count - 10000 / 3)).toBeLessThan(200)
  }
}, 20000)
it('实际关卡祭品和雕像匹配，换种子可复现', () => {
  for (let seed = 1; seed < 100; seed++) {
    const a = new Run(seed, 'test', fresh())
    a.choose(a.offers[0])
    for (let j = 1; j <= 3; j++) {
      a.beginStage(j)
      const r = a.rooms.find((r) => r.kind === 'event')!
      expect(r.statue).toEqual(shrineOrder(seed, 1)[j - 1])
      expect(r.prize.length).toBe(r.statue)
    }
  }
})
it('11主题战斗房两波合计增员，新怪可以攻击', () => {
  const seen = new Set()
  for (let k = 0; k < 11; k++) {
    const floor = 1 + Math.floor(k / 3)
    for (let seed = 1; seed < 31; seed++) {
      const a = new Run(seed, 'test', fresh())
      a.choose(a.offers[0])
      a.theme = k
      a.floor = floor
      a.beginStage(1)
      a.enter(a.rooms.find((r) => r.kind === 'fight')!.id, 0)
      const all = [...a.enemies]
      if (a.waves) {
        a.spawn()
        all.push(...a.enemies)
      }
      expect(all.length).toBeGreaterThanOrEqual([5, 6, 8, 9][floor - 1])
      expect(all.length).toBeLessThanOrEqual([7, 9, 12, 14][floor - 1])
      const e = all.find((e) => e.name === sentries[k])!
      if (!e) throw Error(JSON.stringify({ k, seed, all: all.map((o) => o.name), room: a.room.id }))
      expect(e.mode).toBe(tactics[k])
      if (seed === 1) {
        a.enemies = [e]
        a.boxes = []
        a.terrain = []
        a.p.x = e.x = 240
        a.p.y = 136
        e.y = 90
        e.cd = 0
        for (let i = 0; i < 50; i++) a.step(controls(), 1 / 60)
        expect(
          a.bullets.length + a.dangers.length + Number(e.rush > 0) + Number(a.p.iframe > 0),
        ).toBeGreaterThan(0)
        seen.add(e.name)
      }
    }
  }
  expect(seen.size).toBe(11)
})
