import { ruler, reign } from './greed'
import { ascend, perimeter } from './ascent'
import { breathBoss, jawPoint } from './choreography'
import { moveSet } from '../data/rivals'
import { combat } from '../data/balance'
import { at, dir, dist, move, solid, clamp, type Point } from '../core/math'
import { biomes } from '../data/biomes'
import { mob, type Arena, type Enemy } from './arena'
import { line, mark } from './hazards'
import { shoot } from './attack'
const turn = Math.PI * 2
function summon(a: Arena, e: Enemy, n: number, crystal = false) {
  const theme = biomes[a.theme]
  for (let j = 0; j < n; j++) {
    if (a.enemies.filter((o) => o.add && o.hp > 0).length >= n) break
    const v = [
      { x: 155, y: 90 },
      { x: 326, y: 175 },
      { x: 166, y: 179 },
      { x: 312, y: 90 },
    ].find((v) => dist(a.p, v) > 54 && !solid(v, a.terrain, 10) && a.enemies.every((o) => dist(o, v) > 24))
    if (!v) break
    const [name, hp, mode] = theme.cast[0],
      unit = mob(0, v.x, v.y, crystal ? 12 : hp, crystal ? '护晶' : name)
    unit.appear = 0.38
    unit.add = true
    unit.mode = crystal ? 'crystal' : mode
    unit.damage = e.damage
    unit.cd = 1.2
    a.enemies.push(ascend(unit, a.difficulty))
    a.effect(unit, 'burst', '#ffcc56', 20, 0.6)
  }
}
export function bossAI(a: Arena, e: Enemy, dt: number) {
  if (e.name === ruler) return reign(a, e, dt)
  const p = a.p,
    moves = moveSet(a.theme, e.variant),
    angle = dir(e, p)
  if (e.rebirth > 0) return
  if (e.warn <= 0 && e.sequence <= 0) e.facing = p.x < e.x ? -1 : 1
  if (e.hp < e.max * 0.5 && e.phase === 1) {
    e.phase = 2
    e.awakened = a.time
    e.warn = 0
    e.cd = 0.8
    e.sequence = 0
    a.bullets = a.bullets.filter((b) => !b.source)
    a.dangers = []
    a.effect(e, 'burst', '#ffaa50', 50, 0.8)
    if (a.theme === 4) summon(a, e, 2)
    if (a.theme === 7) {
      for (const x of [165, 297]) {
        const block = { x, y: 115, w: 18, h: 38 }
        if (dist(p, { x: x + 9, y: 134 }) > 38 && dist(e, { x: x + 9, y: 134 }) > 38) a.ice.push(block)
      }
    }
    return
  }
  const hard = e.phase === 2
  const fire = (v: number, s = 135) => shoot(a, e, v, s, e.damage, undefined, e)
  const ring = (n: number, off = 0, gap = 0, s = 112) => {
    for (let j = 0; j < n; j++) if (!gap || j % (n / 2) >= gap) fire(e.angle + (j * turn) / n + off, s)
  }
  const cast = moves[e.pattern % 3]
  if (e.warn > 0) {
    if ((e.warn -= dt) > 1e-7) return
    a.cues.add(['hammer:', 'magic:', 'gun:'][e.pattern % 3] + (0.55 + a.theme * 0.05))
    switch (cast) {
      case 'fan':
        for (let j = -1; j <= 1; j++) fire(e.angle + j * 0.29)
        break
      case 'sprouts':
        summon(a, e, 2)
        break
      case 'ripple':
        ring(14, 0, 2)
        if (hard) ring(14, 0.14, 2, 155)
        break
      case 'rubble':
        ring(12)
        if (hard) fire(e.angle, 55)
        break
      case 'burrow':
        Object.assign(e, e.target)
        break
      case 'crystal':
        summon(a, e, 2, true)
        break
      case 'spores':
        for (let j = -3; j <= 3; j++) fire(e.angle + j * 0.28, 100 + Math.abs(j) * 11)
        break
      case 'bots':
        summon(a, e, 3)
        break
      case 'rotate':
        ring(10)
        if (hard) ring(10, 0.31, 0, 156)
        break
      case 'flames':
        ring(18, 0, 2)
        break
      case 'snow':
        ring(6)
        ring(6, 0.19, 0, 145)
        ring(6, -0.19, 0, 145)
        break
    }
    if (e.variant === 1) {
      for (const side of [-1, 1]) line(a, e, e.angle + side * 0.3, 4, 176, 0.62)
    }
    if (e.variant === 2) ring(hard ? 12 : 8, 0.18, 1, 94)
    if (hard && a.theme >= 6) {
      for (let j = 0; j < 3; j++)
        mark(a, e, at(e.target, e.angle + (j * turn) / 3 + e.pattern, 39), 14, 0.62 + j * 0.16)
    }
    e.sequence = 1.15
    e.cd = combat.bossRecovery[Math.floor(a.theme / 3)] * (e.reborn ? combat.rebirthRate : 1)
    return
  }
  if (e.sequence > 0) {
    const old = e.sequence
    e.sequence -= dt
    for (let j = 0; j < 3; j++)
      if (old > 1 - j * 0.32 && e.sequence <= 1 - j * 0.32) {
        if (hard && e.pattern % 3 === 1) {
          for (const side of [-1, 1]) fire(e.angle + side * (0.48 - j * 0.18), 120 + j * 12)
        } else if (e.pattern % 3 === 2 && j === 1) {
          const theta = dir(e, p)
          for (let i = -1; i <= 1; i++) fire(theta + i * 0.33, 125)
        }
        if (cast === 'wind') for (let k = 0; k < 3; k++) fire(e.angle + (k * turn) / 3 + j * 0.24, 158)
        if (cast === 'rotate') fire(e.angle + j * 0.42, 165)
        if (cast === 'ray' && hard) line(a, e, e.angle + 0.24 * (j + 1), 4, 355, 0.46)
        if (cast === 'roots' && hard && j < 2)
          for (const v of [-0.7, 0.7]) line(a, e, e.angle + v + j * 0.32, 4, 360, 0.55)
      }
    return
  }
  if (e.cd > 0) {
    if (dist(e, p) > 55) {
      const before = { x: e.x, y: e.y }
      move(e, angle, e.speed * dt, [...a.boxes, ...a.ice], e.r)
      e.moving = dist(before, e) > 0.001
    }
    return
  }
  a.cues.add('warn')
  e.pattern++
  e.angle = angle
  perimeter(a, e)
  e.warn = 0.7
  const mode = moves[e.pattern % 3]
  e.target = { x: clamp(p.x, 100, 380), y: clamp(p.y, 68, 204) }
  if (breathBoss(a.theme, e.variant) && e.pattern % 3 === (moves[0] === 'burrow' ? 1 : 0)) {
    const mouth = jawPoint(e, a.theme)
    mark(a, e, mouth, 7, e.warn, 'breath', 0.32, dir(mouth, e.target), 148)
  }
  if (e.reborn) {
    for (const s of [-1, 1]) mark(a, e, at(e.target, angle + Math.PI / 2, s * 36), 13, 0.95)
  }
  switch (mode) {
    case 'roots':
    case 'tide':
    case 'ray':
    case 'icicle':
      line(a, e, angle, mode === 'tide' ? 14 : 6, 360, 0.7, mode === 'icicle' ? 'freeze' : '')
      break
    case 'claws':
      for (const i of [-1, 1]) mark(a, e, at(e, angle + i * 0.45, 34), 25, 0.7)
      break
    case 'blades':
      for (const i of [-1, 1]) line(a, e, angle + i * 0.2, 6, 360, 0.7)
      break
    case 'burrow':
      mark(a, e, e.target, 32, 0.7)
      break
    case 'spikes':
      for (let j = 0; j < 8; j++) mark(a, e, at(e, (j * turn) / 8, 59), 15, 0.7)
      break
    case 'plague':
      for (let i = 0; i < (hard ? 3 : 1); i++)
        mark(a, e, i ? at(p, angle + i * 2, 50) : p, 29, 1, 'mist', 3, 0, 0, 0.5)
      break
    case 'tongue':
      for (let i = -1; i <= 1; i++) line(a, e, angle + i * 0.32, 12, 65, 0.7)
      break
    case 'scan': {
      const safe = a.rng.int(5)
      for (let j = 0; j < 5; j++)
        if (j !== safe) mark(a, e, { x: 112 + j * 64, y: 48 }, 25, 1, '', 0.26, Math.PI / 2, 176)
      break
    }
    case 'pillars':
      for (let i = 0; i < (hard ? 5 : 3); i++) mark(a, e, i ? at(p, i * 1.5, 56) : p, 16, 0.7 + i * 0.14)
      break
    case 'quake':
      for (let j = -2; j <= 2; j++) line(a, e, angle + j * 0.28, 11, 62, 0.7)
      break
    case 'crack':
      for (const v of [0, Math.PI / 2]) mark(a, e, at(p, v, -49), 6, 0.75, 'freeze', 0.26, v, 98)
      break
    case 'thunder':
      for (let j = 0; j < 3; j++) line(a, e, angle + (j % 2 ? -0.33 : 0.23) * j, 5, 360, 0.55 + j * 0.32)
      break
    case 'cyclone':
      mark(a, e, e, 25, 0.65, 'wind', 2.8, angle)
      break
  }
  if (hard && a.theme === 8) mark(a, e, p, 19, 0.8, 'root', 0.2, 0, 0, 0)
}
