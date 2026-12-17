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
