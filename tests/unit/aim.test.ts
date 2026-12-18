import { expect, it } from 'vitest'
import { Arena, controls, mob } from '../../src/systems/arena'
import { gear } from '../../src/data/weapons'
import { at, dist } from '../../src/core/math'
import { attack, tickBullets } from '../../src/systems/attack'
import { weaponPose } from '../../src/systems/pose'
import { Run } from '../../src/systems/run'
import { fresh } from '../../src/systems/save'
function fire(id: string, t = 0, setup?: (a: Arena) => void) {
  const a = new Arena(1),
    c = controls()
  a.boxes = []
  a.slots = [gear(id), null]
  c.fire = true
  a.p.angle = t
  c.aim = at({ x: 240, y: 131 }, t, 100)
  setup?.(a)
  attack(a, c, 1 / 60)
  return a
}
it('全周握柄朝下，枪管像素终点与子弹重合', () => {
  for (let i = 0; i < 360; i++) {
    const t = (i * Math.PI) / 180,
      a = fire('blue_gun', t),
      p = weaponPose(a, a.slots[0]!)
    expect(Math.cos(p.rotation) * p.flip).toBeGreaterThanOrEqual(-1e-9)
    const tip = at(at(p.center, t, (8 * 20) / 24), t + Math.PI / 2, (-p.flip * 20) / 24)
    expect(dist(tip, a.bullets[0])).toBeLessThan(1e-6)
    expect(dist(tip, at({ x: 240, y: 131 }, t, 12 + (8 * 20) / 24))).toBeLessThan(1e-6)
  }
})
it('双持法杖和枪独立发射，光束起于枪口', () => {
  const a = fire('wooden_staff', 2.4, (a) => {
    a.p.hero = 'weapon_master'
    a.slots[1] = gear('blue_gun')
  })
  expect(a.bullets).toHaveLength(2)
  expect(dist(a.bullets[0], a.bullets[1])).toBeGreaterThan(5)
  a.slots.forEach((w, i) => expect(dist(weaponPose(a, w!).muzzle, a.bullets[i])).toBeLessThan(0.01))
  const b = fire('laser_gun', 2)
  expect(
    dist(
      b.effects.find((e) => e.kind === 'beam')!,
      weaponPose(b, b.slots[0]!).muzzle,
    ),
  ).toBeLessThan(0.01)
})
it('贴身命中，贴墙无法越墙射击', () => {
  const e = mob(0, 245, 134),
    hp = e.hp
  const a = fire('blue_gun', 0, (a) => (a.enemies = [e]))
  tickBullets(a, 1 / 60)
  expect(e.hp).toBeLessThan(hp)
  const b = fire('blue_gun', 0, (a) => (a.boxes = [{ x: 253, y: 120, w: 3, h: 30 }]))
  expect(b.bullets[0].x).toBeLessThan(253)
  tickBullets(b, 1 / 60)
  expect(b.bullets).toHaveLength(0)
})
it('关卡换货只扣本局金，重进货架不重置，种子可复现', () => {
  function visit() {
    const s = fresh(),
      a = new Run(42, 'r', s)
    a.choose(a.offers[0])
    a.gold = 2
    const wallet = JSON.stringify(s)
    expect(a.refreshShop()).toBe(false)
    const r = a.rooms.find((r) => r.kind === 'shop')!
    a.enter(r.id, -1)
    const old = [...r.stock]
    expect(a.refreshShop()).toBe(true)
    expect(r.stock).not.toEqual(old)
    expect(a.gold).toBe(1)
    expect(a.refreshShop()).toBe(true)
    const next = [...r.stock]
    expect(a.refreshShop()).toBe(false)
    a.enter(0, -1)
    a.enter(r.id, -1)
    expect([a.gold, a.spent, r.refreshes]).toEqual([0, 2, 2])
    expect(r.stock).toEqual(next)
    expect(JSON.stringify(s)).toBe(wallet)
    return next
  }
  expect(visit()).toEqual(visit())
})

it('太阳弓从抬高的握点判断掩体，选择另一侧可见敌人', () => {
  const a = fire('sun_bow', 0, (a) => {
    a.boxes = [{ x: 268, y: 120, w: 4, h: 12 }]
    a.enemies = [mob(0, 306, 132), mob(1, 143, 136)]
  })
  expect(a.bullets[0].x).toBeLessThan(a.p.x)
  expect(a.slots[0]?.target).toEqual({ x: 143, y: 136 })
})
