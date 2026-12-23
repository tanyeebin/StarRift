import { expect } from 'vitest'
import { controls, type Enemy } from '../../src/systems/arena'
import type { Run } from '../../src/systems/run'
import { secondLife } from '../../src/data/balance'
export function defeat(a: Run, e: Enemy) {
  const kills = a.kills,
    gold = a.gold,
    max = e.max
  a.hit(e, 99999)
  if (a.usurper || secondLife(a.theme, e.variant)) {
    expect(e.rebirth).toBeGreaterThan(0)
    expect(e.hp).toBe(Math.ceil(max * 0.45))
    a.hit(e, 99999)
    expect(e.hp).toBe(Math.ceil(max * 0.45))
    expect(a.enemies).toContain(e)
    for (let i = 0; i < 83; i++) a.step(controls(), 1 / 60)
    expect(e.rebirth).toBe(0)
    expect(e.phase).toBe(2)
    expect(a.kills).toBe(kills)
    expect(a.gold).toBe(gold)
    expect(a.locked).toBe(true)
    expect(a.victory).toBe(false)
    a.hit(e, 99999)
  }
  expect(a.kills).toBe(kills + 1)
}
