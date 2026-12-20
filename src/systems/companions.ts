import type { Arena } from './arena'
import { dir, dist, move, visible } from '../core/math'
import { shoot } from './attack'
import { status } from './passives'
export function travel(a: Arena, dt: number) {
  const id = a.companion,
    p = a.p,
    f = a.friend
  if (!id) return
  if (dist(p, f) > 220) Object.assign(f, { x: p.x, y: p.y })
  const target = a.enemies
    .filter((e) => e.hp > 0 && e.rebirth <= 0)
    .sort((x, y) => dist(x, f) - dist(y, f))[0]
  const coin = a.coins.find((c) => dist(c, p) < 115)
  const chase =
    target && (id === 'ghost' || (id === 'shiba' && a.time >= a.petReady && visible(f, target, a.walls)))
  const left = p.x > 368 || (p.x > 114 && Math.cos(p.angle) >= 0)
  const goal = coin || (chase ? target : { x: p.x + (left ? -26 : 26), y: p.y + (p.y > 194 ? -7 : 9) })
  if (dist(f, goal) > 1) {
    a.petWalk += dt
    if (a.time - a.petAction > 0.45) a.petFacing = goal.x < f.x ? -1 : 1
  } else a.petWalk = 0
  move(
    f,
    dir(f, goal),
    Math.min(dist(f, goal), dt * (chase ? 190 : 120)),
    id === 'shiba' && chase ? a.walls : [],
  )
  if (coin && dist(coin, f) < 10) {
    a.animatePet(coin.x)
    a.gold++
    a.coins.splice(a.coins.indexOf(coin), 1)
    a.cues.add('coin')
  }
  if (!target || !a.locked) {
    a.mark = undefined
    return
  }
  if (id === 'eye') {
    if (a.mark !== target) a.animatePet(target.x)
    a.mark = target
    return
  }
  if (id === 'fox' && a.buffs.double && a.time >= a.copyShot) {
    a.copyShot = a.time + 0.5
    shoot(a, f, dir(f, target), 240, a.power(2), undefined, undefined, true)
  }
  if (a.time < a.petReady) return
  const strike = (n: number, cd: number, color: string) => {
    a.animatePet(target.x)
    a.petReady = a.time + cd
    a.effect(f, 'line', color, dist(f, target), 0.2, dir(f, target))
    a.hit(target, n, undefined, false)
  }
  if (chase && dist(f, target) <= target.r + 10)
    strike(id === 'ghost' ? 2 : 5, id === 'ghost' ? 1.5 : 4, '#fff1be')
  if (id === 'bat') {
    strike(2, 8, '#e63868')
    a.heal(0.5)
  }
  if (id === 'fox') {
    a.animatePet(target.x)
    a.petReady = a.time + 12
    a.buffs.double = 3
  }
  if (id === 'fire') {
    a.animatePet(target.x)
    a.petReady = a.time + 3
    shoot(a, f, dir(f, target), 200, 6, undefined, undefined, true)
    a.effect(f, 'burst', '#ff7920', 12, 0.22)
  }
  if (id === 'ice') {
    a.petReady = a.time + 2
    if (!target.boss && a.rng.next() < 0.45) status(target, 'freeze', 1.5)
    strike(2, 2, '#77e8ff')
  }
}
