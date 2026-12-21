import { recordChallenge, valid } from '../../src/systems/save'
import { designs } from '../../src/data/heirlooms'
import { arms } from '../../src/data/weapons'
import { describe, it, expect } from 'vitest'
import { Run } from '../../src/systems/run'
import { fresh } from '../../src/systems/save'
import { controls } from '../../src/systems/arena'
import { gear } from '../../src/data/weapons'
import { offer } from '../../src/systems/greed'
import { price } from '../../src/data/fate'
import { reachable } from '../../src/world/map'
function start(rule = '', seed = 12) {
  const a = new Run(seed, 'test', fresh())
  a.rule = rule
  expect(a.choose(a.offers[0])).toBe(true)
  return a
}
function visit(a: Run, k: string) {
  a.enter(a.rooms.find((r) => r.kind === k)!.id, 2)
}
function clear(a: Run) {
  a.waves = 0
  for (const e of a.enemies) {
    e.appear = e.rebirth = 0
    e.reborn = true
    a.hit(e, 100000)
  }
  a.step(controls(), 1 / 60)
}
describe('B1', () => {
  it('60 金最多收 24，不重复', () => {
    const a = start()
    a.beginStage(2)
    visit(a, 'event')
    Object.assign(a.p, { x: 322, y: 135 })
    a.gold = 60
    const atk = a.p.atk
    expect(offer(a, 'all')).toBe(true)
    expect(a.gold).toBe(36)
    expect(a.p.atk - atk).toBe(6)
    expect(offer(a, 'all')).toBe(false)
  })
  it('黑市交易及失败回滚', () => {
    const a = start()
    a.beginStage(2)
    Object.assign(a.p, { x: 169, y: 151 })
    a.gold = 50
    expect(a.bargain(1)).toBe(false)
    expect(a.gold).toBe(50)
    expect(a.bargain(5)).toBe(true)
    expect(a.bargain(5)).toBe(false)
    a.slots[1] = gear('black_pistol')
    expect(a.bargain(1)).toBe(true)
    expect(a.slots[1]).toBe(null)
    expect(a.bargain(2)).toBe(true)
    expect(a.bargain(3)).toBe(true)
    expect(a.bargain(4)).toBe(true)
    expect(a.gold).toBe(13)
    expect(a.put(9, gear('black_pistol'))).toBe(true)
    a.p.hp = 2
    expect(a.bargain(6, 'hp')).toBe(false)
    const speed = a.p.speed
    a.p.hp = 3
    expect(a.bargain(6, 'hp')).toBe(true)
    expect(a.p.hp).toBe(1)
    expect(a.p.speed).toBe(speed * 0.9)
    a.p.cap = 3
    expect(a.bargain(0, 'mp')).toBe(true)
    expect(a.p.cap).toBe(1)
    visit(a, 'chest')
    Object.assign(a.p, { x: 240, y: 136 })
    const t = a.room.tier
    a.interact()
    expect(a.room.tier).toBe(t + 1)
    a.choice = true
    const old = a.offers
    expect(a.rerollSpark()).toBe(true)
    expect(a.offers).not.toEqual(old)
    expect(a.rerollSpark()).toBe(false)
  })
  it('指定原生主题和首领', () => {
    expect(price('mark:33')).toBe(0)
    expect(price('mark:0')).toBe(5)
    for (let i = 0; i < 33; i++) {
      const a = start('mark:' + i)
      while (a.floor < Math.floor(i / 9) + 1) {
        if (a.floor === 3) {
          a.beginStage(3)
          visit(a, 'boss')
          clear(a)
          Object.assign(a.p, { x: 321, y: 135 })
          expect(a.resolveHidden(true)).toBe(true)
          break
        }
        a.choice = true
        expect(a.choose(a.offers[0])).toBe(true)
      }
      if (a.floor < 4) a.beginStage(3)
      visit(a, 'boss')
      expect(a.theme * 3 + a.enemies[0].variant).toBe(i)
    }
  })
  it('干预房间双向可达，双首领独立死亡', () => {
    expect(start('forest').theme).toBe(0)
    expect(start('sea').theme).toBe(1)
    for (const rule of ['shops', 'elite', 'secret']) {
      const a = start(rule)
      if (rule === 'secret') {
        visit(a, 'fight')
        clear(a)
      }
      expect(a.rooms).toHaveLength(8)
      expect(reachable(a.rooms).size).toBe(8)
    }
    const a = start('dual')
    a.beginStage(3)
    visit(a, 'boss')
    expect(a.enemies).toHaveLength(2)
    a.enemies[0].reborn = true
    a.hit(a.enemies[0], 10000)
    a.step(controls(), 0.01)
    expect(a.locked).toBe(true)
    expect(a.enemies).toHaveLength(1)
    const g = a.gold
    clear(a)
    expect(a.gold - g).toBe(6)
  })
  it('车轮战覆盖全部 33 位', () => {
    const a = start('rush'),
      names = new Set<string>()
    for (let i = 0; i < 33; i++) {
      names.add(a.enemies[0].name)
      clear(a)
    }
    expect(names.size).toBe(33)
    expect(a.victory).toBe(true)
    expect(a.points).toBe(33)
  })
  it('无尽跨越 12 层，每三层双王', () => {
    const a = start('endless')
    for (let i = 1; i <= 12; i++) {
      visit(a, 'boss')
      expect(a.enemies.length).toBe(i % 3 ? 1 : 2)
      clear(a)
      Object.assign(a.p, { x: 240, y: 136 })
      expect(a.interact()).toBe('portal')
      expect(a.choose(a.offers[0])).toBe(true)
      expect(a.depth).toBe(i + 1)
    }
  })
  it('百鬼夜行按时间发奖，镜像能够主动伤人', () => {
    const a = start('horde')
    const g = a.gold
    a.p.iframe = 40
    for (let i = 0; i < 920; i++) a.step(controls(), 1 / 60)
    expect(a.gold).toBe(g + 2)
    expect(a.waveIndex).toBeGreaterThan(3)
    const b = start('mirror')
    expect(b.reflection?.slots).toEqual(b.slots)
    const life = b.p.hp + b.p.shield
    for (let i = 0; i < 300; i++) b.step(controls(), 1 / 60)
    expect(b.p.hp + b.p.shield).toBeLessThan(life)
  })
})
it('挑战成绩只保留最佳三项且外观不重复', () => {
  const s = fresh()
  for (const n of [4600, 1900, 3500, 5200]) recordChallenge(s, 'mirror', n)
  expect(s.records.mirror).toEqual([1900, 3500, 4600])
  expect(s.guild.skins).toEqual(['look30'])
  expect(valid(s)).toBe(true)
})
it('按射击间隔与拉弓时间计算，各层蓝图基础输出分档', () => {
  let last = 0
  for (let i = 1; i <= 4; i++) {
    const rates = designs
      .filter((d) => d.floor === i)
      .map((d) => {
        const a = arms[d.id]
        return a.max / (a.cd + a.charge)
      })
    expect(Math.min(...rates)).toBeGreaterThan(last)
    last = Math.max(...rates)
  }
})

it('首战若在英雄试炼，隐藏宝库仍连接主地图起点', () => {
  const a = start('secret')
  visit(a, 'event')
  a.room.statue = 2
  Object.assign(a.p, { x: 240, y: 136 })
  expect(a.pray()).toBe(true)
  visit(a, 'elite')
  clear(a)
  expect(a.rooms.length).toBe(5)
  const main = a.trial!.rooms
  expect(main.length).toBe(8)
  expect(main[0].edges).toContain(7)
  expect(main[7].loot).toHaveLength(1)
})
it('黑市复制器满包拒绝且不扣费，法术上限不能降为零', () => {
  const a = start()
  a.beginStage(2)
  Object.assign(a.p, { x: 169, y: 151, cap: 2 })
  a.slots[1] = gear('black_pistol')
  a.bag.fill(gear('wooden_bow'))
  a.gold = 13
  expect(a.bargain(5)).toBe(false)
  expect(a.bargain(0, 'mp')).toBe(false)
  expect(a.gold).toBe(13)
  expect(a.p.cap).toBe(2)
  expect(a.bought.size).toBe(0)
})
it('各层额外商店和精英房无重叠，所有连接双向', () => {
  for (const key of ['shops', 'elite'])
    for (let seed = 0; seed < 50; seed++) {
      const a = start(key, seed)
      for (let floor = 1; floor <= 4; floor++) {
        a.floor = floor
        a.theme = (floor - 1) * 3
        a.beginStage(1)
        expect(reachable(a.rooms).size).toBe(a.rooms.length)
        expect(new Set(a.rooms.map((r) => r.x + ',' + r.y)).size).toBe(a.rooms.length)
        for (const r of a.rooms)
          for (const [d, v] of r.edges.entries())
            if (v >= 0) expect(a.rooms[v].edges[(d + 2) % 4]).toBe(r.id)
      }
    }
})
