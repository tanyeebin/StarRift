import { arms } from '../../src/data/weapons'
import { controls } from '../../src/systems/arena'
import { damagePlayer } from '../../src/systems/passives'
import { expect, it, vi } from 'vitest'
import { fresh, valid, visit, Storage } from '../../src/systems/save'
import { Run } from '../../src/systems/run'
import { mob } from '../../src/systems/arena'
import { transact } from '../../src/systems/guild'
it('强化上限、独立存档、双槽与付费替换', () => {
  const s = fresh()
  s.metaGold = 300
  const id = 'nova_rifle'
  expect(transact(s, 'build', 'forge')).toBe(true)
  for (let i = 0; i < 5; i++) expect(transact(s, 'up', id)).toBe(true)
  expect(transact(s, 'up', id)).toBe(false)
  expect(transact(s, 'look', id)).toBe(true)
  expect(transact(s, 'set', id, '0', 'giant')).toBe(true)
  expect(transact(s, 'set', id, '1', 'giant')).toBe(false)
  expect(transact(s, 'set', id, '1', 'night')).toBe(true)
  expect(transact(s, 'set', id, '1', 'soul')).toBe(true)
  expect(s.metaGold).toBe(300 - 15 - 33 * 3 - 20)
  Object.assign(s, visit())
  expect(valid(s)).toBe(true)
  expect(s.guild.forge[id]).toEqual({ level: 5, base: true, stones: ['giant', 'soul'] })
  s.metaGold = 0
  expect(transact(s, 'up', 'knight_sword')).toBe(false)
  expect(s.guild.forge.knight_sword).toBeUndefined()
  s.guild.forge[id].level = 6
  expect(valid(s)).toBe(false)
})
it('强化和附魔实际增伤', () => {
  const s = fresh()
  s.metaGold = 100
  transact(s, 'build', 'forge')
  transact(s, 'up', 'knight_sword')
  transact(s, 'set', 'knight_sword', '0', 'hunt')
  expect(transact(s, 'set', 'knight_sword', '1', 'night')).toBe(false)
  const a = new Run(1, 'id', s),
    m = mob(1, 120, 150, 50)
  a.hit(m, 10, a.equipped[0])
  expect(m.hp).toBe(38.6)
})
it('地面坐标不会随人移动，商店不得隔空拾取', () => {
  const a = new Run(4, 'id', fresh())
  a.choose(a.offers.find((k) => !k.startsWith('gift'))!)
  a.enter(a.rooms.find((r) => r.kind === 'shop')!.id, -1)
  a.insert({ item: 'mana_potion', count: 2 })
  const x = a.p.x
  expect(a.drop(2)).toBe(true)
  expect(a.localLoot).toBe(false)
  expect(a.pickup(0)).toBe(false)
  a.p.x += 18
  a.step(controls(), 1 / 60)
  expect(a.near).toBe(true)
  expect(a.localLoot).toBe(false)
  expect(a.pickup(0)).toBe(false)
  a.p.x = x
  expect(a.pickup(0)).toBe(true)
  expect(a.pickup(0)).toBe(false)
})
it('第三层小关增益只领取一次，不推进大层', () => {
  const a = new Run(9, 'id', fresh())
  a.choose(a.offers[0])
  a.floor = 3
  a.beginStage(1)
  a.enter(a.rooms.find((r) => r.kind === 'portal')!.id, -1)
  expect(a.interact()).toBe('portal')
  const k = a.offers[0]
  expect(a.choose(k)).toBe(true)
  expect(a.choose(k)).toBe(false)
  expect([a.floor, a.stage]).toEqual([3, 2])
  for (const d of [0, 4, 5, 9, 10]) {
    a.difficulty = d
    expect(a.limit).toBe(d < 5 ? 90 : 150)
  }
})

it('黑市与复活契约限购、距离和复活优先级', () => {
  const s = fresh()
  s.selectedCharacterId = 'berserker'
  const a = new Run(2, 'id', s)
  a.choose(a.offers[0])
  a.beginStage(2)
  a.gold = 13
  expect(a.bargain()).toBe(false)
  a.p.x = 180
  expect(a.bargain()).toBe(true)
  expect(a.owns(a.contraband)).toBe(true)
  expect(a.bargain()).toBe(false)
  a.beginStage(3)
  a.p.x = 180
  expect(a.bargain()).toBe(true)
  expect(a.gold).toBe(0)
  damagePlayer(a, 99)
  expect(a.oath).toBe(true)
  a.p.iframe = 0
  damagePlayer(a, 99)
  expect(a.oath).toBe(false)
  expect(a.p.hp).toBe(a.p.max)
  a.p.iframe = 0
  damagePlayer(a, 99)
  expect(a.p.hp).toBe(0)
})

it('完整武器目录逐把强化、附魔和换装不会互相覆盖', () => {
  const s = fresh()
  s.metaGold = 100000
  transact(s, 'build', 'forge')
  for (const { id, price } of Object.values(arms)) {
    const before = s.metaGold
    for (let i = 0; i < 5; i++) expect(transact(s, 'up', id)).toBe(true)
    expect(s.metaGold).toBe(before - 33 * (price || 4))
    expect(transact(s, 'set', id, '0', 'night')).toBe(true)
    expect(transact(s, 'set', id, '1', 'dawn')).toBe(price === 0 || price === 3)
    expect(transact(s, 'look', id)).toBe(true)
    expect(transact(s, 'look', id)).toBe(true)
  }
  expect(Object.keys(s.guild.forge)).toHaveLength(109)
  expect(valid(JSON.parse(JSON.stringify(s)))).toBe(true)
})
it('旧存档补齐公会数据并保留余款，备品不重复购买', () => {
  const s = fresh()
  let raw = JSON.stringify({ ...s, guild: undefined, flask: undefined, drink: undefined, metaGold: 120 })
  vi.stubGlobal('localStorage', {
    getItem: () => raw,
    setItem: (_: string, v: string) => {
      raw = v
    },
  })
  try {
    const store = new Storage()
    store.load()
    expect(store.error).toBe('')
    expect(store.data.metaGold).toBe(120)
    for (const k of ['bar', 'lab', 'den']) expect(store.change((a) => transact(a, 'build', k))).toBe(true)
    for (const [k, id] of [
      ['bar', 'wind'],
      ['lab', 'health_potion'],
    ]) {
      expect(store.change((a) => transact(a, k, id))).toBe(true)
      expect(store.change((a) => transact(a, k, id))).toBe(false)
    }
    expect(store.change((a) => transact(a, 'den', 'owl'))).toBe(true)
    const reload = new Storage()
    reload.load()
    const a = new Run(1, 'id', reload.data)
    expect(a.p.speed).toBeCloseTo(112)
    expect(a.bag[0]).toEqual({ item: 'health_potion', count: 1 })
    expect(reload.data.metaGold).toBe(56)
    Object.assign(reload.data, visit())
    expect(reload.data.guild.pet).toBe('owl')
    expect(reload.data.drink).toBe('')
    expect(reload.data.flask).toBe('')
  } finally {
    vi.unstubAllGlobals()
  }
})
