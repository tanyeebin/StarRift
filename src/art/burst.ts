import { at } from '../core/math'
import { arms, recipes } from '../data/weapons'
import type { Fx } from '../systems/arena'
import type { Hazard } from '../systems/hazards'
import { store } from '../systems/save'
import type { Pen } from './pixel'
const white = '#fffbe2'
// A taper composed of stepped cross-sections, with independent rim and core.
function lance(p: Pen, x: number, y: number, angle: number, length: number, width: number, c: string) {
  const g = p.g
  g.save()
  g.translate(Math.round(x), Math.round(y))
  g.rotate(angle)
  for (let i = 0; i < length; i++) {
    const h = Math.floor(width * (1 - i / length))
    p.r(i, -h, 1, h * 2 + 1, c)
    if (h > 0) p.r(i, 0, 1, h + 1, '#33145466')
    if (h > 1) p.r(i, -1, 1, Math.ceil(h * 0.45), white)
  }
  g.restore()
}
export function flare(p: Pen, f: Fx, u: number, c: string, id: string) {
  const k = arms[id].kind,
    g = p.g,
    rare = !!recipes[id]
  const reduced = store.data.settings.reduce
  g.save()
  g.translate(Math.round(f.x), Math.round(f.y))
  g.globalAlpha = (1 - u * u) * (reduced ? 0.44 : 1)
  if (f.kind === 'muzzle') {
    g.rotate(f.angle)
    if (k === 'gun') {
      p.glow(3, 0, 13, c + 'bb')
      for (const side of [-1, 1]) lance(p, 0, 0, side * 0.48, 9 * (1 - u), 2, c)
      lance(p, 0, 0, 0, 17 * (1 - u), 4, c)
      p.star(1, 0, 3)
    } else {
      for (let i = 0; i < 18; i++) {
        const v = (i * Math.PI) / 9 + u * 2,
          r = 3 + 9 * u
        p.r(Math.cos(v) * r * 0.46, Math.sin(v) * r, 1, 2, i % 3 ? c : white)
      }
      p.star(0, 0, Math.ceil(4 * (1 - u)))
    }
  } else if (f.kind === 'hit') {
    const n = rare ? 13 : k === 'gun' ? 5 : 7
    for (let i = 0; i < n; i++) {
      const a = i * 2.4 + f.angle,
        r = u * (9 + (i % 4) * 3)
      lance(
        p,
        Math.cos(a) * r,
        Math.sin(a) * r + u * u * 5,
        a,
        (4 + (i % 5)) * (1 - u),
        2,
        i % 3 ? c : white,
      )
    }
    if (u < 0.36) p.star(0, 0, Math.ceil(5 - 12 * u))
  } else if (f.kind === 'cast') {
    const n = rare ? 12 : 7
    for (let j = 0; j < n; j++) {
      const a = (j * Math.PI * 2) / n,
        r = (rare ? 36 : 23) * (1 - (1 - u) ** 3)
      const x = Math.cos(a) * r,
        y = Math.sin(a) * r * 0.58
      const col =
        id === 'white_gauntlet' ? ['#ff5f5f', '#71eeff', '#8bff7c', '#ffe33f', '#df78ff'][j % 5] : c
      if (k === 'hammer' || id === 'dragon_slayer') {
        lance(
          p,
          x,
          y,
          -Math.PI / 2 + 0.45 * Math.cos(a),
          Math.sin(u * Math.PI) * (14 + (j % 3) * 7),
          4,
          col,
        )
      } else if (id === 'law_bow' || k === 'gun' || k === 'beam') {
        lance(p, x, y, f.angle, 16 * (1 - u), 3, col)
      } else {
        for (let l = 0; l < 15; l++) {
          const v = a + l * 0.035 + u * 1.6,
            rad = r + l * 0.44
          p.r(
            Math.cos(v) * rad,
            Math.sin(v) * rad * 0.76 - u * l,
            1 + Math.floor(l / 7),
            2,
            l > 11 ? white : col,
          )
        }
      }
      p.star(x, y - u * 26, 1 + (j % 2), col)
    }
  } else if (k === 'sword' || k === 'wave' || k === 'fist') {
    const span = id === 'moon_sword' ? Math.PI : id === 'katana' ? 1.31 : k === 'fist' ? 0.78 : 0.96
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < 56; i++) {
        const v = i / 55,
          a = f.angle + span * (2 * v - 1) + 0.34 * (u - 0.5) - j * 0.11
        const r = f.r * (0.64 + 0.36 * u) - j * 4 + Math.sin(v * Math.PI) * 2
        const h = Math.sin(v * Math.PI) * (4 - j)
        const x = Math.cos(a),
          y = Math.sin(a)
        p.line(x * r, y * r, x * (r - h), y * (r - h), j === 0 ? white : c + (j === 1 ? 'ce' : '75'))
        if (i % 11 === 0) p.star(x * r, y * r, 1, c)
      }
    }
  } else if (k === 'hammer') {
    for (let i = 0; i < 10; i++) {
      const a = i * 2.4,
        r = f.r * (0.3 + u * 0.62)
      const x = Math.cos(a) * r,
        y = Math.sin(a) * r * 0.8
      lance(p, x, y, -Math.PI / 2 + 0.65 * Math.cos(a), Math.sin(u * Math.PI) * (9 + (i % 3) * 4), 3, c)
      p.r(x + 3, y - 17 * u, 2, 2, white)
    }
  }
  g.restore()
}
export function eruption(p: Pen, h: Hazard, k: number, c: string, deep: string) {
  if (h.wait > 0 || h.wait < -0.46 || store.data.settings.reduce) return
  const u = -h.wait / 0.46,
    g = p.g
  g.save()
  g.globalAlpha = (1 - u) ** 0.65
  if (h.length) {
    for (let i = 0; i < h.length; i += 14) {
      const v = at(h, h.angle, i),
        w = at(v, h.angle + Math.PI / 2, Math.sin(i * 3 + u * 10) * h.r * 0.7)
      lance(p, w.x, w.y, h.angle, 12 + Math.sin(i) * 5, 3, c)
      if (i % 42 === 0) p.star(w.x, w.y, 2, white)
    }
  } else {
    const n = 9,
      peak = Math.sin(Math.min(1, u * 1.5) * Math.PI)
    for (let j = 0; j < n; j++) {
      const theta = j * 2.4,
        r = h.r * (0.18 + 0.68 * u) * (1 + (j % 3) * 0.13)
      const x = h.x + Math.cos(theta) * r,
        y = h.y + Math.sin(theta) * r * 0.66
      if ([0, 2, 3, 7].includes(k)) {
        const l = (13 + 6 * (j % 3)) * peak
        lance(p, x, y, -Math.PI / 2 + 0.65 * Math.cos(theta), l, 5, deep)
        lance(p, x + 1, y, -Math.PI / 2 + 0.65 * Math.cos(theta), l * 0.8, 3, c)
      } else if ([1, 4, 6, 10].includes(k)) {
        for (let i = 0; i < 13; i++) {
          const v = theta + i * 0.09 + u * 4
          p.r(
            h.x + Math.cos(v) * r,
            h.y + Math.sin(v) * r * 0.65 - i * peak * 1.6,
            3,
            2,
            i < 7 ? deep : i < 11 ? c : white,
          )
        }
      } else {
        const q = { x, y: y - peak * 32 }
        p.line(x, y, q.x + 4, q.y + 12, deep, 3)
        p.line(q.x + 4, q.y + 12, q.x, q.y, c, 2)
        p.star(q.x, q.y, 2)
      }
      p.r(x, y - 26 * u, 2, 2, white)
    }
  }
  g.restore()
}
