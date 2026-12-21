import { eruption } from './burst'
import { defeatDuration } from '../data/balance'
import type { Arena, Enemy, Bullet } from '../systems/arena'
import type { Hazard } from '../systems/hazards'
import { at } from '../core/math'
import { moveSet } from '../data/rivals'
import type { Pen } from './pixel'
import { store } from '../systems/save'
const light = [
  '#a3ef65',
  '#70f8ff',
  '#ffbf4d',
  '#ef8fff',
  '#d2fa58',
  '#ffce57',
  '#ff8037',
  '#9ffaff',
  '#d6a5ff',
  '#ffde92',
  '#ff6844',
]
const shade = [
  '#488445',
  '#227bc3',
  '#d86730',
  '#8455ed',
  '#9b3f97',
  '#c66a2c',
  '#f53330',
  '#3389ef',
  '#7565fd',
  '#70fbff',
  '#bd2242',
]
const white = '#fff2c7'
export function fragments(p: Pen, k: number, e: Enemy) {
  const u = Math.min(1, e.death / defeatDuration(e.boss)),
    n = e.boss ? 30 : 9
  const g = p.g
  g.save()
  g.globalAlpha = 1 - u
  for (let i = 0; i < n; i++) {
    const d = ((e.boss ? 23 : 7) + (i % 6)) * u * 1.7,
      theta = i * 2.4 + k
    const x = e.x + Math.cos(theta) * d,
      y = e.y - 6 + Math.sin(theta) * d * 0.72 - 16 * u * (1 - u)
    const c = i % 2 ? light[k] : shade[k]
    switch (k) {
      case 0:
        p.line(x - 2, y + 1, x + 1, y - 1, c, 2)
        p.r(x, y, 1, 1, white)
        break
      case 1:
        p.oval(x, y, 2, 2, c)
        p.oval(x, y, 1, 1, '#27466e')
        p.r(x - 1, y - 1, 1, 1, white)
        break
      case 2:
        p.r(x, y, 4, 1, c)
        p.r(x - 1, y + 1, 1, 1, white)
        break
      case 3:
      case 7:
        p.line(x, y, x + 2, y - 5, c, 2)
        p.r(x + 2, y - 5, 1, 1, white)
        break
      case 4:
        p.oval(x, y - 12 * u, (i % 3) + 1, (i % 3) + 1, c)
        break
      case 5:
        p.r(x, y, 3, 3, c)
        p.r(x + 1, y + 1, 1, 1, '#17223a')
        break
      case 6:
        p.line(x, y, x + 1, y - 4, c, 2)
        p.r(x, y, 2, 1, white)
        break
      case 8:
        p.line(x - 2, y - 3, x + 1, y, c)
        p.line(x + 1, y, x - 2, y + 2, white)
        break
    }
  }
  g.restore()
}
export function wound(p: Pen, e: Enemy, k: number) {
  const u = 1 - e.flash / 0.11
  for (const s of [-1, 1]) {
    const x = e.x + s * (6 + u * 16),
      y = e.y - 8 + s * (k % 2 ? 5 : -5) * u
    p.line(x, y, x + s * 4, y - 3, light[k], 2)
    p.star(x, y, 1, white)
  }
}
export function bossAura(p: Pen, a: Arena, e: Enemy) {
  const k = a.theme,
    t = a.time,
    c = light[k],
    g = p.g
  if (e.hp <= 0) {
    fragments(p, k, e)
    return
  }
  const change = e.awakened < 0 ? 1 : Math.min(1, (t - e.awakened) / 0.75)
  const center = { x: e.x, y: e.y - 8 }
  if (e.phase === 2) {
    p.glow(e.x, e.y - 6, 38, c + '6c')
    for (let j = 0; j < 14; j++) {
      const v = at(center, j * 0.449 + t * 0.7, 27 + Math.sin(j + t * 4) * 3)
      p.r(v.x, v.y, 2, 2, j % 2 ? c : white)
    }
    if (change < 1 && !store.data.settings.reduce) {
      for (let j = 0; j < 52; j++) {
        const v = at(center, j * 0.121, 13 + change * 44)
        p.r(v.x, v.y, 2, 2, c + ['ff', 'bb', '77', '44'][Math.floor(change * 4)])
      }
    }
  }
  if (e.warn <= 0 && e.sequence <= 0.82) return
  const attack = moveSet(k, e.variant)[e.pattern % 3]
  const u = e.warn > 0 ? 1 - e.warn / 0.7 : 1 + (1.15 - e.sequence) * 3
  const radius = e.warn > 0 ? 38 - u * 14 : 22 + (u - 1) * 18
  g.save()
  for (let j = 0; j < 14; j++) {
    const theta = j * 0.449 + t * (k % 2 ? 2 : -2)
    const v = at(center, theta, radius)
    switch (attack) {
      case 'fan':
      case 'blades': {
        const q = at(
          center,
          e.angle + (attack === 'blades' ? (j ? -0.2 : 0.2) : (j - 1) * 0.29),
          26 + u * 6,
        )
        if (j < (attack === 'blades' ? 2 : 3))
          p.line(q.x, q.y, q.x + Math.cos(e.angle) * 7, q.y + Math.sin(e.angle) * 7, c, 2)
        break
      }
      case 'sprouts':
      case 'bots':
      case 'crystal':
        if (j % 3 === 0) {
          p.star(v.x, v.y, 2, c)
          p.r(v.x - 1, v.y - 7, 2, 3, white)
        }
        break
      case 'flames':
      case 'pillars':
        p.line(v.x, v.y, v.x + Math.sin(j + t * 8) * 3, v.y - 6, c, 2)
        p.r(v.x, v.y, 2, 2, white)
        break
      case 'ripple':
      case 'snow':
      case 'spores':
      case 'rubble':
        p.oval(v.x, v.y, k === 4 ? 3 : 2, 2, c)
        p.r(v.x - 1, v.y - 1, 1, 1, white)
        break
      case 'rotate':
      case 'scan':
        p.line(v.x, v.y, v.x + 6 * Math.sin(theta), v.y - 6 * Math.cos(theta), c, 2)
        break
      case 'wind':
      case 'cyclone':
      case 'thunder':
        p.line(v.x, v.y, v.x + 5, v.y - 4, c)
        p.line(v.x + 5, v.y - 4, v.x + 3, v.y - 6, white)
        break
      default:
        p.r(v.x, v.y, 2, 2, c)
    }
  }
  g.restore()
}
export function hostileShot(p: Pen, b: Bullet, k: number, t: number) {
  const x = b.x,
    y = b.y,
    c = light[k],
    g = p.g
  g.save()
  g.translate(Math.round(x), Math.round(y))
  g.rotate(b.dir)
  if (b.source?.boss || b.source?.elite) {
    for (let i = 0; i < 14; i++) {
      const v = Math.sin(i * 0.4 + t * 14) * i * 0.2
      for (const side of [-1, 1]) p.r(-i, side * (2 + v), 2, 1, i < 5 ? white : c + 'aa')
    }
  }
  p.glow(0, 0, 9, '#ff462aaa')
  p.line(-7, 0, 0, 0, '#ff402f99', 2)
  // Red outline and white center stay consistent for all damaging enemy shots.
  // Lava and infernal floors share the hue of enemy ammunition.
  const fireGround = k === 6 || k === 10
  p.oval(0, 0, 4, 4, fireGround ? '#160f32' : '#641632')
  p.oval(0, 0, 3, 3, '#ff432b')
  switch (k) {
    case 0:
    case 2:
    case 7:
      for (const s of [-1, 1]) p.line(-3, s * 2, 4, 0, c)
      break
    case 1:
    case 4:
      p.oval(0, 0, 2, 2, c)
      p.r(-1, -2, 2, 1, white)
      break
    case 3:
    case 8:
      p.line(-6, 2, -3, -1, c)
      p.line(-3, -1, 2, 1, c)
      break
    case 5:
      g.rotate(t * 7)
      for (let j = 0; j < 4; j++) {
        g.rotate(1.571)
        p.r(-1, 3, 2, 2, c)
      }
      break
    case 6:
      p.line(-8, Math.sin(t * 30) * 2, 0, 0, c, 2)
      break
  }
  if (fireGround) {
    p.oval(0, 0, 2, 2, '#ff4856')
    p.r(-1, -1, 2, 2, '#fffefa')
  } else p.oval(0, 0, 1, 1, white)
  g.restore()
}
// Extra pixels stay inside the actual telegraph, with its outline drawn separately.
export function spell(p: Pen, h: Hazard, k: number, t: number) {
  if (h.wait > 0) return
  eruption(p, h, k, light[k], shade[k])
  const c = light[k],
    g = p.g
  g.save()
  g.translate(h.x, h.y)
  g.rotate(h.angle)
  if (h.tag === 'breath') {
    const hot = k === 6 || k === 10,
      core = hot ? '#ffee81' : light[k],
      rim = hot ? '#ff4612' : shade[k]
    for (let i = 0; i < h.length; i++) {
      const hgt = 2 + Math.floor((0.4 + i / 250) * (4 + Math.sin(i * 0.41 - t * 38) * 2))
      const y = Math.sin(i * 0.1 - t * 24) * 1.7
      p.r(i, y - hgt, 1, hgt * 2 + 1, rim)
      p.r(i, y - hgt * 0.63, 1, hgt * 1.26, core)
      p.r(i, y, 1, 1, white)
      if (i % 8 === 0) p.r(i, y + Math.sin(i * 1.7 + t * 19) * 8, 2, 2, core)
    }
    g.restore()
    return
  }
  if (h.length) {
    const r = h.r,
      L = h.length
    if (k === 3 || k === 5 || k >= 9) {
      p.r(0, -r, L, r * 2, shade[k] + 'ce')
      p.r(0, -1, L, 3, white)
    }
    for (let i = 0; i < L; i += 9) {
      const y = Math.sin(i * 0.17 + t * 19) * (r - 2),
        u = Math.min(L, i + 9)
      switch (k) {
        case 0:
          p.line(i, y, u, -y, '#65323a', 3)
          p.line(i, y - 1, u, -y - 1, c)
          p.r(i + 2, y, 2, 2, '#dbff91')
          break
        case 1:
          p.line(i, y, u, Math.sin(u * 0.17 + t * 19) * (r - 2), c, 3)
          p.oval(i, -y, 2, 2, white)
          break
        case 2:
        case 7:
          p.line(i, -r + 2, u, 0, c, 2)
          p.line(i, r - 2, u, 0, white)
          break
        case 3:
        case 5:
          p.r(i, -r, 3, r * 2, c + '87')
          break
        case 4:
          p.r(i, -4, 9, 8, '#df4584')
          p.r(i, -3, 8, 2, '#ff97aa')
          break
        case 6:
        case 8:
          p.line(i, y, u, Math.sin(u * 0.17 + t * 19) * (r - 2), c, 3)
          p.line(i, y, u, Math.sin(u * 0.17 + t * 19) * (r - 2), white)
          break
      }
    }
  } else {
    const r = h.r
    for (let i = 0; i < 14; i++) {
      const x = Math.cos(i * 0.449 + t * 4) * r * 0.7,
        y = Math.sin(i * 0.449 + t * 4) * r * 0.7
      if (k === 1) {
        if (i < 3) p.line(-r * 0.55, i * 6 - 10, r * 0.45, i * 6 - 2, white, 2)
      } else if (k === 6 || k === 3) p.line(x, y, x * 0.75, y - r * 0.35, i % 2 ? white : c, 2)
      else if (k === 8) p.line(x, y, x * 0.6, y * 0.6, c)
      else if (k === 4) p.oval(x, y, 3, 3, c + 'bd')
      else p.r(x, y, 4, 2, c)
    }
  }
  g.restore()
}
