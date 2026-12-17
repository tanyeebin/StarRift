import { expect, it } from 'vitest'
import { mob, controls } from '../../src/systems/arena'
import { Run } from '../../src/systems/run'
import { fresh } from '../../src/systems/save'
import { enemyFrame } from '../../src/art/atlas'
import { defeatDuration } from '../../src/data/balance'
import meta from '../../public/assets/manifest.json'
it('首领两阶段各有三套独立动作与完整死亡帧', () => {
  const e = mob(2, 240, 136)
  e.boss = true
  const all = new Set<number>()
  for (const phase of [1, 2]) {
    e.phase = phase
    e.hp = e.max
    for (let j = 0; j < 3; j++) {
      e.pattern = j
      for (const wait of [0.7, 0.42, 0.1, 0]) {
        e.warn = wait
        e.sequence = wait ? 0 : 1.15
        all.add(enemyFrame(e, 0))
      }
    }
    e.hp = 0
    for (let j = 0; j < 4; j++) {
      e.death = ((j + 0.1) * defeatDuration(true)) / 4
      all.add(enemyFrame(e, 0))
    }
  }
  expect(all.size).toBe(32)
  expect(Math.max(...all)).toBeLessThan(meta['bosses/lords'].cols)
  expect(meta['bosses/lords'].size).toBe(64)
})
it('试炼首领死亡动画结束后返回且只发一次奖励', () => {
  const a = new Run(92, 't', fresh())
  a.choose(a.offers[0])
  const r = a.rooms.find((r) => r.kind === 'event')!
  r.statue = 2
  r.prize = ['egg', 'bone_gun']
  a.enter(r.id, -1)
  expect(a.pray()).toBe(true)
  a.enter(4, 3)
  a.hit(a.enemies[0], 9999)
  const gold = a.gold
  for (let i = 0; i < 18; i++) a.step(controls(), 1 / 60)
  expect(a.fallen.length).toBe(1)
  expect(a.room.kind).toBe('boss')
  for (let i = 0; i < 60; i++) a.step(controls(), 1 / 60)
  expect(a.room).toBe(r)
  expect(a.trials).toBe(1)
  expect(a.gold).toBe(gold + 3)
  expect(r.ground).toHaveLength(2)
})

it('九主题精英房仅一名统领，循环扇射、冲刺及连爆', () => {
  const names = new Set()
  for (let i = 0; i < 9; i++) {
    const a = new Run(4, 'test', fresh())
    a.choose(a.offers[0])
    a.floor = 1 + Math.floor(i / 3)
    a.theme = i
    a.enter(a.rooms.find((r) => r.kind === 'elite')!.id, 2)
    const e = a.enemies[0]
    names.add(e.name)
    expect(e.mode).toBe('captain')
    expect(a.enemies.length).toBe(2 + a.floor)
    a.buffs.rainbow_star = 30
    let shots = false,
      dash = false,
      zones = false
    for (let j = 0; j < 510; j++) {
      a.step(controls(), 1 / 60)
      shots ||= a.bullets.some((b) => b.source === e)
      dash ||= e.rush > 0
      zones ||= a.dangers.filter((d) => d.source === e).length >= 3
    }
    expect(shots && dash && zones).toBe(true)
  }
  expect(names.size).toBe(9)
})
