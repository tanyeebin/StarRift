import { captainAI } from './captains'
import { dir, dist, move, steer, visible, at } from '../core/math'
import type { Arena, Enemy } from './arena'
import { shoot } from './attack'
import { mark, line } from './hazards'
import { bossAI } from './boss'
const ranges: Record<string, number> = {
  pounce: 98,
  bloom: 110,
  snare: 150,
  fork: 165,
  touch: 16,
  crab: 20,
  hot: 20,
  dig: 27,
  tail: 95,
  jump: 80,
  bat: 94,
  eel: 105,
  worm: 123,
  charge: 116,
  rail: 140,
  leap: 88,
  orbit: 24,
  smash: 39,
  crush: 32,
  push: 132,
  crystal: 0,
}
export function ai(a: Arena, e: Enemy, dt: number) {
  const target = a.ally && dist(e, a.ally) < dist(e, a.p) ? a.ally : a.p
  const d = dist(target, e),
    theta = dir(e, target),
    sight = visible(e, target, a.boxes, 3),
    mode = e.mode
  e.flash = Math.max(0, e.flash - dt)
  e.cd -= dt
  e.walk += dt
  e.route -= dt
  if (e.boss) {
    bossAI(a, e, dt)
    return
  }
  if (mode === 'captain') return captainAI(a, e, dt)
  if (mode === 'crystal') return
  const strike = () => {
    if (target === a.p) a.hurt(e.damage, e)
    else if (a.ally && (a.ally.hp -= e.damage) <= 0) a.ally = undefined
  }
  const fire = (angle: number, speed = 120) => {
    a.cues.add('bow:' + (0.72 + a.theme * 0.05))
    shoot(a, e, angle, speed, e.damage, undefined, e)
  }
  if (e.burst > 0 && (e.interval -= dt) <= 0) {
    fire(mode === 'seek' ? theta : e.angle, 140)
    e.burst--
    e.interval = 0.18
  }
  if (e.mode === 'dig' && e.walk % 3 < 0.75 && e.warn <= 0) {
    if (e.route <= 0) {
      e.bearing = steer(e, target, a.boxes, e.r)
      e.route = 0.14
    }
    if (!e.effects.root) move(e, e.bearing, e.speed * 2 * dt, a.boxes, e.r)
    return
  }
  if (e.rush > 0) {
    const pt = { x: e.x, y: e.y },
      angle = e.angle + (mode === 'eel' ? Math.sin(e.rush * 11) * 0.65 : 0)
    if (!e.effects.root) move(e, angle, 170 * dt, a.boxes, e.r)
    e.rush -= dt
    if (dist(pt, e) < 140 * dt) {
      e.rush = 0
      e.cd = 1.2
    }
    if (dist(target, e) <= 14 && (!['jump', 'leap'].includes(mode) || e.rush < 0.11)) {
      strike()
      if (mode === 'push') move(target, angle, 24, a.boxes)
      e.rush = 0
    }
    if (e.rush <= 0 && mode === 'pounce') mark(a, e, e, 18, 0.5)
    if (e.rush <= 0 && mode === 'worm' && e.chain > 0) {
      e.chain--
      e.angle = dir(e, target)
      e.warn = 0.55
    }
    if (e.rush <= 0 && mode === 'leap') line(a, e, theta, 5, 40, 0.4)
    return
  }
  if (e.warn > 0) {
    if ((e.warn -= dt) <= 0) {
      switch (mode) {
        case 'bloom':
          for (let i = 0; i < 5; i++) fire(e.angle + (i * 2 * Math.PI) / 5, 83)
          break
        case 'fork':
          fire(e.angle - 0.21, 108)
          fire(e.angle + 0.21, 108)
          e.burst = 1
          e.interval = 0.32
          break
        case 'snare':
          for (const side of [-1, 1])
            mark(
              a,
              e,
              at(e.target, e.angle + Math.PI / 2, side * 13),
              17,
              0.67,
              a.theme === 7 ? 'freeze' : 'root',
            )
          break
        case 'pounce':
          e.rush = 0.44
          break
        case 'touch':
        case 'crab':
        case 'hot':
        case 'orbit':
        case 'dig':
          if (d < 25 && sight) strike()
          if (mode === 'hot') mark(a, e, e, 15, 0.3, 'heat', 2)
          break
        case 'thorn':
        case 'bee':
          fire(e.angle, mode === 'bee' ? 154 : 105)
          break
        case 'bubble':
        case 'arrows':
          for (const i of [-0.3, 0, 0.3]) fire(e.angle + i)
          break
        case 'seek':
        case 'turret':
        case 'triple':
          fire(e.angle, 140)
          e.burst = 2
          e.interval = 0.18
          break
        case 'tail':
          line(a, e, e.angle, 5, 98, 0.12)
          break
        case 'smash':
        case 'crush':
          mark(a, e, e, mode === 'smash' ? 38 : 27, 0.15, mode === 'crush' ? 'freeze' : '')
          break
        case 'mist':
          mark(a, e, e.target, 22, 0.6, 'mist', 3, 0, 0, 0.5)
          break
        case 'orb':
        case 'bolt':
        case 'fire':
          mark(a, e, e.target, mode === 'bolt' ? 13 : 22, 0.4)
          a.effect(e, 'line', '#ffbe63', dist(e, e.target), 0.25, e.angle)
          break
        default:
          e.rush = mode === 'jump' || mode === 'leap' ? 0.38 : mode === 'eel' ? 0.49 : 0.65
      }
      e.cd =
        (mode === 'thorn' ? 1.6 : mode === 'touch' ? 0.96 : mode === 'bee' ? 1.12 : 1.8) *
        (e.elite ? 0.85 : 1)
    }
    return
  }
  if (e.cd <= 0 && d < (ranges[mode] ?? 245) && sight) {
    e.warn = mode === 'touch' ? 0.27 : mode === 'thorn' || mode === 'mist' ? 0.4 : 0.55
    e.angle = theta
    e.target = { x: target.x, y: target.y }
    e.chain = mode === 'worm' ? 1 : 0
    return
  }
  if ((mode === 'turret' && sight) || (!ranges[mode] && mode !== 'bee' && sight && d < 130)) return
  if (e.route <= 0) {
    e.bearing = steer(e, target, a.boxes, e.r)
    e.route = 0.14
  }
  const offset =
    mode === 'crab'
      ? Math.cos(e.walk * 3) * 0.88
      : ['bee', 'orbit', 'bat'].includes(mode)
        ? d < 95 && mode === 'bee'
          ? 1.52
          : 0.72
        : 0
  if (d > 12) move(e, e.bearing + (sight ? offset : 0), e.speed * dt, a.boxes, e.r)
}
