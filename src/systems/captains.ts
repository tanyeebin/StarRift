import type { Arena, Enemy } from './arena'
import { at, dir, dist, move, steer } from '../core/math'
import { line, mark } from './hazards'
import { shoot } from './attack'
export const captains = [
  '鹿角猎卫',
  '潮汐祭司',
  '金砂刀客',
  '辉晶术士',
  '雾蛾女爵',
  '巡轨督军',
  '烬炉骑士',
  '霜羽弓手',
  '雷冠裁决者',
]
export function captainAI(a: Arena, e: Enemy, dt: number) {
  const p = a.p,
    hard = e.hp <= e.max / 2,
    k = a.theme
  if (e.warn > 0) {
    if ((e.warn -= dt) > 0) return
    e.cd = hard ? 1.05 : 1.42
    if (e.variant === 2) {
      for (let j = 0; j < 5; j++) shoot(a, e, e.angle + j * 1.257, 88, e.damage, undefined, e)
    }
    if (e.pattern === 0) {
      const n = hard ? 3 : 2
      for (let j = -n; j <= n; j++)
        shoot(a, e, e.angle + j * (0.19 + (k % 3) * 0.06), 112 + Math.abs(j) * 13, e.damage, undefined, e)
    } else if (e.pattern === 1) {
      e.rush = 0.32
    } else if (hard)
      for (let j = 0; j < 8; j++) shoot(a, e, e.angle + (j * Math.PI) / 4, 88, e.damage, undefined, e)
    return
  }
  if (e.rush > 0) {
    move(e, e.angle, 260 * dt, a.walls, e.r)
    e.rush -= dt
    if (dist(e, p) < 15) a.hurt(e.damage, e)
    if (e.rush <= 0) mark(a, e, e, 23, 0.38)
    return
  }
  if (e.cd > 0) {
    if (dist(e, p) > 47) move(e, steer(e, p, a.walls, e.r), e.speed * dt, a.walls, e.r)
    return
  }
  e.angle = dir(e, p)
  e.pattern = (e.pattern + 1) % 3
  e.warn = 0.68
  a.cues.add('warn')
  if (e.pattern === 1) line(a, e, e.angle, 6, 84, e.warn)
  if (e.pattern === 2) {
    const tag = ['root', 'push', '', '', 'mist', '', '', 'freeze', ''][k]
    for (let i = 0; i < 3; i++)
      mark(
        a,
        e,
        i ? at(p, e.angle + (i === 1 ? 1 : -1) * 1.57 + k * 0.24, 38) : p,
        17,
        0.75 + i * 0.18,
        tag,
        tag === 'mist' ? 1.45 : 0.2,
        e.angle,
      )
  }
}
