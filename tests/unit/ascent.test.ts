import { it, expect } from 'vitest'
import { fresh, settle, valid } from '../../src/systems/save'
import { Run } from '../../src/systems/run'
import { mob, controls } from '../../src/systems/arena'
import { ascend, perimeter } from '../../src/systems/ascent'
import { secondLife } from '../../src/data/balance'
import { cards, grant } from '../../src/data/rewards'
it('三层加一，四层加二，失败不升级且同一局只结算一次', () => {
  const s = fresh()
  for (const [i, floor] of [3, 4, 0, 4, 4, 4, 4].entries()) {
    const id = (s.runInProgress = 'run' + i)
    const r = new Run(2, id, s)
    expect(r.difficulty).toBe(s.difficulty)
    expect(settle(s, r.score(), 0, !!floor, false, floor)).toBe(true)
    expect(settle(s, r.score(), 0, true, false, 4)).toBe(false)
    expect(s.difficulty).toBe([1, 3, 3, 5, 7, 9, 10][i])
  }
  s.difficulty = 11
  expect(valid(s)).toBe(false)
})
it('四层首领难度阶梯、全体再临及边缘预警', () => {
  for (let id = 0; id < 33; id++)
    for (let lv = 0; lv <= 10; lv++) {
      const s = fresh()
      s.difficulty = lv
      const a = new Run(18, 'x', s),
        e = mob(2, 222, 120, 100)
      e.boss = true
      e.variant = id % 3
      e.pattern = 0
      a.theme = Math.floor(id / 3)
      ascend(e, lv)
      if (lv === 2) expect(e.hp).toBe(200)
      if (lv >= 2) expect(secondLife(a.theme, e.variant, lv)).toBe(true)
      perimeter(a, e)
      expect(a.dangers.length > 0).toBe(lv >= 2)
      expect(a.dangers.every((h) => h.wait >= 0.9)).toBe(true)
    }
})
it('十种祝福都能抽到，脉冲与轻羽可叠加', () => {
  const a = new Run(123, '', fresh()),
    ids = new Set<string>()
  for (let i = 0; i < 600; i++) for (const id of cards(i, 2, a)) ids.add(id)
  for (const k of [
    'ember_oath',
    'moon_well',
    'feather',
    'bastion',
    'gilded',
    'pulse',
    'glass',
    'vengeance',
    'tide',
    'oracle',
  ]) {
    expect(ids.has(k)).toBe(true)
    grant(a, 1, k)
  }
  a.choice = false
  a.locked = true
  a.enemies = [mob(1, a.p.x, a.p.y, 10)]
  a.step({ ...controls(), dash: true }, 1 / 60)
  expect(a.p.dodge).toBeCloseTo(1.28)
  expect(a.enemies[0].hp).toBe(6)
})
it('每两级的额外攻击均有提示和安全点', () => {
  for (const lv of [2, 4, 6, 8, 10]) {
    const a = new Run(23, '', fresh()),
      e = mob(0, 220, 135, 12)
    a.difficulty = lv
    for (let i = 0; i < 4; i++) {
      a.dangers = []
      e.pattern = i
      perimeter(a, e)
      expect(a.dangers.some((h) => h.length > 0)).toBe(true)
      const safe = Array.from({ length: 30 }, (_, n) => [110 + 50 * (n % 6), 70 + 31 * Math.floor(n / 6)])
      for (const t of [1.1, 1.4, 1.65, 1.9, 2.2]) {
        expect(
          safe.some(([x, y]) =>
            a.dangers.every((h) => {
              if (h.wait > t || h.wait + h.life < t) return true
              const dx = x - h.x,
                dy = y - h.y
              const dot = Math.max(0, Math.min(h.length, dx * Math.cos(h.angle) + dy * Math.sin(h.angle)))
              return Math.hypot(dx - dot * Math.cos(h.angle), dy - dot * Math.sin(h.angle)) > h.r + 5
            }),
          ),
        ).toBe(true)
      }
    }
  }
})
it('难度不会跨局叠乘，生命上升，单次基础伤害不增加', () => {
  for (let k = 0; k < 11; k++)
    for (const lv of [0, 1, 2, 5, 10]) {
      const s = fresh()
      s.difficulty = lv
      const a = new Run(101, '', s)
      a.theme = k
      a.floor = 1 + Math.floor(k / 3)
      a.beginStage(k < 9 ? 3 : 1)
      a.enter(a.rooms.find((r) => r.kind === 'boss')!.id, 2)
      const boss = a.enemies[0]
      expect(boss.damage).toBe((a.floor + 1) / 2)
      expect(boss.speed).toBeCloseTo(16 * (1 + lv * 0.035))
      if (lv >= 2) {
        a.hit(boss, 1e5)
        expect(a.locked).toBe(true)
        expect(boss.rebirth).toBeGreaterThan(0)
        expect(a.kills).toBe(0)
      }
    }
})
