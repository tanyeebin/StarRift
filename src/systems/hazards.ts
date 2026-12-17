import type { Arena, Enemy } from './arena'
import { type Point, at, dist, dir, within, move, clamp } from '../core/math'
export type Hazard = Point & {
  source: Enemy
  angle: number
  r: number
  length: number
  wait: number
  life: number
  rate: number
  cd: number
  damage: number
  tag: string
}
export function mark(
  a: Arena,
  e: Enemy,
  pt: Point,
  r: number,
  wait: number,
  tag = '',
  life = 0.18,
  angle = 0,
  length = 0,
  damage = e.damage,
) {
  a.dangers.push({
    x: pt.x,
    y: pt.y,
    source: e,
    angle,
    r,
    length,
    wait,
    life,
    damage,
    tag,
    rate: tag === 'mist' ? 1 : 0.65,
    cd: 0,
  })
}
export function line(a: Arena, e: Enemy, angle: number, r = 6, length = 370, wait = 0.6, tag = '') {
  mark(a, e, e, r, wait, tag, 0.24, angle, length)
}
export function tickTerrain(a: Arena, dt: number) {
  const p = a.p
  a.lava -= dt
  a.storm -= dt
  const field = a.terrain.find((b) => within(p, b))
  if (!field) return
  if (a.theme === 6 && a.lava <= 0) {
    a.hurt(1, undefined, true)
    a.lava = 0.75
  }
  if (a.theme === 7) a.chill = 0.25
  if (a.theme === 8 && a.time % 3.5 >= 0.5 && a.time % 3.5 < 2.4 && a.storm <= 0) {
    if (!a.buffs.rainbow_star && !a.buffs.dragon_staff && !a.buffs.dragon_slayer && p.iframe <= 0)
      a.root = 1
    a.storm = 2.5
  }
}
export function tickHazards(a: Arena, dt: number) {
  const p = a.p
  a.chill = Math.max(0, a.chill - dt)
  a.root = Math.max(0, a.root - dt)
  a.freeze = Math.max(0, a.freeze - dt)
  tickTerrain(a, dt)
  a.dangers = a.dangers.filter((h) => {
    if ((h.wait -= dt) > 1e-7) return true
    if (h.wait > -dt) a.cues.add((h.length ? 'magic:' : 'hammer:') + (0.65 + a.theme * 0.05))
    if (h.tag === 'wind') Object.assign(h, at(h, h.angle, 52 * dt))
    h.cd -= dt
    const dx = p.x - h.x,
      dy = p.y - h.y,
      along = clamp(dx * Math.cos(h.angle) + dy * Math.sin(h.angle), 0, h.length)
    if (h.cd <= 0 && dist(at(h, h.angle, along), p) < h.r + 5) {
      if (
        !a.buffs.rainbow_star &&
        !a.buffs.dragon_staff &&
        !a.buffs.dragon_slayer &&
        !a.buffs.meteor_gun &&
        p.iframe <= 0
      ) {
        if (h.tag === 'freeze') a.freeze = 0.7
        if (h.tag === 'root' && a.storm <= 0) {
          a.root = 0.65
          a.storm = 2.5
        }
        if (h.tag === 'push') move(p, h.angle, 20, a.boxes)
      }
      a.hurt(h.damage, h.source)
      h.cd = h.rate
    }
    return (h.life -= dt) > 0
  })
}
