import { Pen } from './pixel'
import { biomes } from '../data/biomes'
import type { Arena } from '../systems/arena'
import { at, type Box } from '../core/math'
import { Random } from '../core/random'
export function decorate(p: Pen, theme: number, boxes: Box[], seed: number) {
  const [dark, base, bright, light, shadow] = biomes[theme].colors
  const r = new Random(seed)
  if (!theme) return
  p.r(0, 0, 480, 270, dark + 'bd')
  for (let x = 80; x < 400; x += 16)
    for (let y = 48; y < 224; y += 16) {
      p.r(x, y, 16, 16, shadow)
      p.r(x, y, 15, 15, base)
      p.r(x + 1, y, 13, 1, bright + '30')
      if (r.int(3)) p.r(x + r.int(10), y + r.int(12) + 1, r.int(4) + 1, 1, dark + '55')
      if (theme === 1 || theme === 2 || theme === 4) p.line(x + 3, y + 7, x + 8, y + 6, bright + '30')
      if (theme === 5) {
        p.r(x + 1, y + 1, 1, 1, '#95aaad')
        p.r(x + 13, y + 13, 1, 1, '#95aaad')
      }
    }
  for (const b of boxes) {
    p.r(b.x, b.y, b.w, b.h, dark)
    p.r(b.x, b.y - 5, b.w, b.h, shadow)
    p.r(b.x + 1, b.y - 7, b.w - 2, b.h - 5, base)
    p.r(b.x + 1, b.y - 7, b.w - 2, 2, bright)
    p.r(b.x + 3, b.y - 3, 2, b.h - 12, light + '55')
  }
  for (let i = 0; i < 22; i++)
    for (let j = 0; j < 13; j++)
      if (i === 0 || i === 21 || j === 0 || j === 12) {
        const x = 64 + i * 16,
          y = 32 + j * 16
        p.r(x, y - 4, 15, 19, shadow)
        p.r(x, y - 4, 15, 3, base)
        p.r(x + 1, y - 1, 13, 1, bright + '70')
        p.r(x + 1, y + 10, 13, 4, dark)
      }
  for (let i = 0; i < 120; i++) {
    const x = i % 2 ? r.int(64) : 417 + r.int(64),
      y = r.int(268)
    glyph(p, x, y, theme, i, bright, shadow, light, base)
  }
  boxes.forEach((b, i) => glyph(p, b.x + b.w / 2, b.y + 6, theme, i, bright, shadow, light, base))
  for (const x of [94, 386])
    for (const y of [52, 213]) {
      p.star(x, y, 3, light)
      p.glow(x, y, 25, light + '88')
    }
}
function glyph(
  p: Pen,
  x: number,
  y: number,
  k: number,
  i: number,
  c: string,
  d: string,
  h: string,
  b: string,
) {
  const col = i % 7 ? b : c
  if (k === 1) {
    p.line(x, y, x, y - 13, col, 2)
    p.line(x, y - 3, x - 5, y - 8, col, 2)
    p.line(x, y - 8, x + 4, y - 13, col, 2)
    p.r(x - 5, y - 9, 2, 2, h)
    p.oval(x + 4, y - 17, 1, 1, c)
  }
  if (k === 2) {
    p.r(x - 3, y - 9, 7, 12, col)
    p.r(x - 5, y - 4, 11, 3, col)
    p.r(x - 2, y - 9, 1, 11, h)
    p.r(x - 1, y - 11, 3, 3, c)
  }
  if (k === 3 || k === 7) {
    for (let j = 0; j < 15; j++) {
      const w = Math.min(5, Math.floor(j / 2))
      p.r(x - w, y - 14 + j, 2 * w, 1, col)
      p.r(x - w, y - 14 + j, w, 1, i % 3 ? d : c)
    }
    p.r(x - 1, y - 11, 1, 8, h)
  }
  if (k === 4) {
    p.r(x - 1, y - 7, 3, 8, b)
    p.oval(x, y - 7, 7, 4, col)
    p.r(x - 4, y - 9, 3, 1, h)
    p.r(x + 2, y - 7, 2, 1, h)
  }
  if (k === 5) {
    p.oval(x, y - 5, 7, 7, col)
    p.oval(x, y - 5, 4, 4, d)
    for (let j = 0; j < 8; j++) {
      const q = at({ x, y: y - 5 }, j * 0.785, 7)
      p.r(q.x - 1, q.y - 1, 3, 3, col)
    }
  }
  if (k === 6) {
    p.oval(x, y, 8, 6, d)
    for (let j = 0; j < 4; j++) p.line(x - 5 + j * 3, y + 1, x - 4 + j * 3, y - 4 - ((i + j) % 5), col, 2)
    p.r(x, y - 2, 2, 3, h)
  }
  if (k === 8) {
    p.line(x, y - 14, x - 4, y - 7, col, 2)
    p.line(x - 4, y - 7, x + 3, y - 7, col, 2)
    p.line(x + 3, y - 7, x - 2, y, col, 2)
  }
}
export function hazards(p: Pen, a: Arena) {
  const t = a.time
  for (const b of a.terrain) {
    if (a.theme === 8 && t % 3.5 >= 2.4) continue
    const color = a.theme === 6 ? '#ff7b34' : a.theme === 7 ? '#89ddff' : '#ebccff'
    p.r(b.x, b.y, b.w, b.h, color + '73')
    for (let k = 0; k < 16; k++) {
      const x = b.x + ((k * 17) % 29),
        y = b.y + ((k * 13) % 29)
      if (a.theme === 6) p.r(x, y, 4, 2, Math.sin(t * 6 + k) > 0 ? '#ffdf65' : '#ee4633')
      if (a.theme === 7) p.line(x, y, x + 3, y - 3, '#bcf4ff')
      if (a.theme === 8) {
        const pt = at({ x: b.x + 16, y: b.y + 16 }, t * 6 + k * 0.39, t % 3.5 < 0.5 ? 15 : 4 + k * 0.7)
        p.r(pt.x, pt.y, 2, 2, color)
      }
    }
  }
  for (const v of a.ice) {
    p.r(v.x, v.y, v.w, v.h, '#94f7ff')
    p.r(v.x + 3, v.y, v.w - 4, v.h, '#508dda')
    p.star(v.x + 6, v.y + 5, 3)
  }
  for (const h of a.dangers) {
    const c = h.wait > 0 ? '#ff653c' : '#ffb443',
      v = at(h, h.angle, h.length)
    if (h.length) {
      const g = p.g
      g.save()
      g.translate(h.x, h.y)
      g.rotate(h.angle)
      p.r(0, -h.r, h.length, h.r * 2, c + (h.wait > 0 ? '50' : 'bf'))
      for (const s of [-1, 1]) p.r(0, h.r * s, h.length, 1, c)
      g.restore()
    } else {
      p.oval(h.x, h.y, h.r, h.r, c + (h.wait > 0 ? '50' : 'c0'))
      for (let j = 0; j < 30; j++) {
        const q = at(h, t + j * 0.21, h.r)
        p.r(q.x, q.y, 2, 2, c)
      }
      if (h.wait > 0) p.star(h.x, h.y, 3, '#ffdb9a')
    }
  }
}
