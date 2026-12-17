import { it, expect } from 'vitest'
import { Arena, controls, mob } from '../../src/systems/arena'
import { dist, center } from '../../src/core/math'
import { gear } from '../../src/data/weapons'
function make() {
  const a = new Arena(1),
    c = controls()
  a.locked = true
  a.enemies = [mob(0, 265, 136)]
  return {
    a,
    c,
    tick: (n: number) => {
      for (let i = 0; i < n; i++) a.step(c, 1 / 60)
    },
  }
}
it('归一化、48 像素闪避、碰墙停止', () => {
  const { a, c, tick } = make()
  a.locked = false
  c.x = c.y = 1
  tick(12)
  expect(dist(center, a.p)).toBeCloseTo(20)
  c.y = 0
  c.dash = true
  const p = { ...a.p }
  tick(9)
  expect(dist(p, a.p)).toBeCloseTo(48)
  tick(200)
  expect(a.p.x).toBeLessThanOrEqual(394)
})
it('扇形三击清场只结算一次', () => {
  const { a, c, tick } = make()
  a.p.mp = 3
  c.fire = true
  tick(180)
  expect([a.locked, a.gold, a.p.mp, a.kills]).toEqual([false, 1, 3.5, 1])
})
it('小数盾、无敌帧和生命下限', () => {
  const { a, tick } = make()
  a.shield(0.2)
  a.hurt(1)
  a.hurt(2)
  expect(a.p.hp).toBe(4.2)
  tick(30)
  a.hurt(8)
  expect(a.p.hp).toBe(0)
})
it('弓蓄力、取消与满蓄伤害', () => {
  const { a, c, tick } = make()
  a.slots[0] = gear('wooden_bow')
  c.fire = true
  tick(10)
  a.cancel()
  c.fire = false
  tick(1)
  expect(a.bullets).toHaveLength(0)
  c.fire = true
  tick(60)
  c.fire = false
  tick(8)
  expect(a.enemies[0].hp).toBe(3)
})
it('星盾不重复扣蓝', () => {
  const { a, c, tick } = make()
  a.slots[0] = gear('meteor_gun')
  c.alt = true
  tick(90)
  a.hurt(1)
  expect([a.p.hp, a.p.mp]).toEqual([5, 3])
})

it('激光连续穿透，按 0.25 秒结算，墙后无伤', () => {
  const { a, c, tick } = make()
  a.slots[0] = gear('laser_gun')
  a.enemies = [260, 282, 330].map((x) => Object.assign(mob(0, x, 136, 30), { speed: 0, cd: 9 }))
  a.boxes = [{ x: 300, y: 100, w: 10, h: 60 }]
  c.fire = true
  tick(15)
  expect(a.enemies.map((e) => e.hp)).toEqual([28, 28, 30])
  tick(1)
  expect(a.enemies.map((e) => e.hp)).toEqual([26, 26, 30])
})
it('非战斗房允许出手且不发清房奖励', () => {
  const a = new Arena(4),
    c = controls()
  a.slots[0] = gear('wooden_staff')
  c.tap = true
  a.step(c, 1 / 60)
  expect(a.bullets.length).toBe(1)
  for (let i = 0; i < 120; i++) a.step(c, 1 / 60)
  expect(a.bullets.length).toBe(0)
  expect(a.gold).toBe(0)
})
