import { it, expect } from 'vitest'
import { Arena, controls, mob } from '../../src/systems/arena'
import { arms, gear, charge } from '../../src/data/weapons'
import { heroes } from '../../src/data/heroes'
import { hostileFrame } from '../../src/systems/hostileMotion'
import { playerFrame, startStroke } from '../../src/systems/performance'
import { weaponPose } from '../../src/systems/pose'
import { attack } from '../../src/systems/attack'

it('全部职业和攻击类型有独立的关节序列，动作结束后停止', () => {
  const set = new Set()
  for (const hero of Object.keys(heroes))
    for (const d of Object.values(arms))
      for (const skill of d.wait ? [false, true] : [false]) {
        const w = gear(d.id)
        w.cd = d.cd
        startStroke(w, skill)
        const frames = Array.from({ length: 12 }, (_, i) => {
          w.stroke = w.span * (1 - i / 12)
          const pose = playerFrame(hero, w)!
          return Object.values(pose).map((n) => Math.round(n * 100))
        })
        expect(frames.flat().every(Number.isFinite)).toBe(true)
        set.add(JSON.stringify(frames))
        w.stroke = 0
        expect(playerFrame(hero, w)).toBeUndefined()
      }
  expect(set.size).toBe(1210 + 30 * 2 * 11)
})
it('每名首领的三招均有独立的前摇、释放及收招序列', () => {
  const set = new Set()
  for (let i = 0; i < 33; i++)
    for (let j = 0; j < 3; j++) {
      const e = Object.assign(mob(0, 0, 0), { boss: true, variant: i % 3, pattern: j })
      const k = Math.floor(i / 3)
      set.add(
        JSON.stringify(
          Array.from({ length: 111 }, (_, f) => {
            e.warn = Math.max(0, (42 - f) / 60)
            e.sequence = e.warn ? 0 : (111 - f) / 60
            return hostileFrame(e, k)
          }),
        ),
      )
      e.sequence = 0
      expect(hostileFrame(e, k)).toBeUndefined()
    }
  expect(set.size).toBe(99)
})
it('枪、弓、法杖、光束在发射当帧与实际枪口对齐，蓄力中不发射', () => {
  for (const id of ['sniper', 'laser_gun', 'wooden_staff', 'wooden_bow', 'fire_bow', 'divine_blade']) {
    const a = new Arena(12),
      c = controls(),
      w = gear(id)
    a.boxes = []
    a.slots = [w, null]
    c.fire = true
    if (arms[id].charge) {
      attack(a, c, charge(w, a.p.hero))
      expect(a.bullets.length).toBe(0)
      expect(playerFrame(a.p.hero, w)).toBeDefined()
      c.fire = false
    }
    attack(a, c, 1 / 60)
    expect(w.stroke).toBeGreaterThan(0)
    const point = weaponPose(a, w).muzzle
    const shot = a.bullets[0] ?? a.effects.find((f) => f.kind === 'beam')!
    expect(shot.x).toBeCloseTo(point.x)
    expect(shot.y).toBeCloseTo(point.y)
  }
})
it('三连发逐发触发动作，受伤不打断发射', () => {
  const a = new Arena(34),
    c = controls()
  const e = Object.assign(mob(0, 201, 136), { mode: 'triple', cd: 0 })
  a.enemies = [e]
  a.locked = true
  a.boxes = []
  a.p.iframe = 4
  let shots = 0
  for (let i = 0; i < 70; i++) {
    a.step(c, 1 / 60)
    if (e.release === 0.42) {
      shots++
      e.flash = 0.1
      expect(hostileFrame(e, 2)).toBeDefined()
    }
  }
  expect(shots).toBe(3)
})
