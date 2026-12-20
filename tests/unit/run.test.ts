import { expect, it } from 'vitest'
import { sector, graph, reachable, opposite, dirs } from '../../src/world/map'
import { Run } from '../../src/systems/run'
import { fresh, buy, reroll, valid, settle } from '../../src/systems/save'
it('一千种子乘三层，拓扑、房型、可达、门与复现', () => {
  for (let seed = 0; seed < 1000; seed++)
    for (let floor = 1; floor <= 3; floor++) {
      const rooms = graph(seed, floor),
        ds = reachable(rooms),
        count = (k: string) => rooms.filter((r) => r.kind === k).length
      if (
        ds.size !== rooms.length ||
        new Set(rooms.map((v) => v.x + ',' + v.y)).size !== rooms.length ||
        rooms.length < 9 ||
        rooms.length > 12 ||
        count('fight') < 3 ||
        count('fight') > 5 ||
        count('elite') < 1 ||
        count('elite') > 2 ||
        ['start', 'boss', 'shop', 'chest', 'event'].some((k) => count(k) !== 1)
      )
        throw Error('房型 ' + seed)
      for (const r of rooms) {
        if (r.kind === 'boss' && (ds.get(r.id)! < 3 || r.edges.filter((i) => i >= 0).length !== 1))
          throw Error('首领')
        r.edges.forEach((id, i) => {
          if (id < 0) return
          const v = rooms[id]
          if (v.edges[opposite(i)] !== r.id || r.x + dirs[i][0] !== v.x || r.y + dirs[i][1] !== v.y)
            throw Error('门')
        })
      }
      if (JSON.stringify(rooms) !== JSON.stringify(graph(seed, floor))) throw Error('复现')
    }
})
it('大厅共享次数和消费', () => {
  const s = fresh()
  expect(valid(s)).toBe(true)
  expect(reroll(s, 'weapon') && reroll(s, 'buff') && reroll(s, 'weapon')).toBe(true)
  expect(reroll(s, 'buff')).toBe(true)
  expect(s.sharedRerolls).toBe(0)
  expect(s.metaGold).toBe(4)
  const empty = { ...s, metaGold: 0 }
  expect(reroll(empty, 'buff')).toBe(false)
  expect(empty.metaGold).toBe(0)
  expect(buy(s, 'weapon', s.hubStock.weapon[0])).toBe(true)
  expect(buy(s, 'weapon', s.hubStock.weapon[0])).toBe(false)
  expect(valid(s)).toBe(true)
})
it('三层一次性清房、进层与通关交易', () => {
  const s = fresh()
  s.runInProgress = 'r'
  const a = new Run(73, 'r', s)
  for (let j = 1; j <= 3; j++) {
    expect(a.choose(a.offers.find((k) => !k.startsWith('coins'))!)).toBe(true)
    expect(a.choose(a.offers[0])).toBe(false)
    for (const stage of [1, 2]) {
      expect(a.stage).toBe(stage)
      expect(a.rooms.some((r) => r.kind === 'boss')).toBe(false)
      const old = a.rooms
      a.enter(
        a.rooms.findIndex((r) => r.kind === 'portal'),
        -1,
      )
      expect(a.interact()).toBe('portal')
      expect(a.choose(a.offers[0])).toBe(true)
      expect(a.rooms).not.toBe(old)
      expect(a.room.kind).toBe('start')
      expect(a.interact()).toBe('')
    }
    const id = a.rooms.findIndex((v) => v.kind === 'boss')
    a.enter(id, -1)
    a.enemies = []
    a.cleared()
    a.cleared()
    expect(a.gold).toBe(j * 3)
    a.enter(id, -1)
    expect(a.locked).toBe(false)
    a.interact()
  }
  expect(a.finalLoot).toBe(true)
  Object.assign(a.p, { x: 159, y: 135 })
  expect(a.resolveHidden(false)).toBe(true)
  expect(a.victory).toBe(true)
  expect(settle(s, a.score(), a.gold, true)).toBe(true)
  expect(settle(s, a.score(), a.gold, true)).toBe(false)
  expect(s.metaGold).toBe(14)
  expect(s.topRuns.length).toBe(1)
})
it('失败奇数余额向下取整、损坏档拒绝', () => {
  const s = fresh()
  s.runInProgress = 'r'
  expect(settle(s, new Run(1, 'r', s).score(), 5, false)).toBe(true)
  expect(s.metaGold).toBe(7)
  s.metaGold = -1
  expect(valid(s)).toBe(false)
})

it('三千层的前两段为独立可达地图，各一间宝箱、商店、事件、传送，无提前首领', () => {
  for (let seed = 0; seed < 1000; seed++)
    for (let floor = 1; floor <= 3; floor++)
      for (let stage = 1; stage < 3; stage++) {
        const rooms = sector(seed, floor, stage)
        if (
          reachable(rooms).size !== rooms.length ||
          rooms.some((r) => r.kind === 'boss') ||
          ['shop', 'portal', 'event', 'chest', 'elite', 'fight'].some(
            (k) => rooms.filter((r) => r.kind === k).length !== 1,
          )
        )
          throw Error('无效地图')
        if (JSON.stringify(rooms) !== JSON.stringify(sector(seed, floor, stage))) throw Error('无法复现')
      }
})
