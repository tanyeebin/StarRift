import type { Pen } from './pixel'
import type { Enemy } from '../systems/arena'
import { biomes } from '../data/biomes'
import { defeatDuration } from '../data/balance'
import { store } from '../systems/save'
export function outsider(p: Pen, k: number, e: Enemy, t: number) {
  const g = p.g,
    [deep, mid, lit, gem] = biomes[k].colors,
    ink = '#130e29',
    gold = '#ffcd69',
    white = '#fff4cc',
    hard = e.phase === 2
  const u = e.hp ? 0 : e.death / defeatDuration(e.boss)
  const flare = e.flash > 0 && !store.data.settings.reduce,
    light = flare ? white : hard ? gem : lit
  const scale = e.boss ? 1 : e.elite ? 0.68 : 0.44
  const dragon = e.variant === 2,
    holy = k === 9,
    hell = k === 10
  const bob = Math.round(Math.sin(t * 5) * 2),
    swing = e.warn > 0 ? -e.warn : e.sequence > 0.85 ? 1 : Math.sin(t * 3) * 0.14
  g.save()
  g.translate(Math.round(e.x), Math.round(e.y))
  g.scale(scale, scale)
  g.globalAlpha = Math.max(0, 1 - u)
  g.translate(0, Math.round(u * 12 + bob))
  if (!e.boss && !e.elite && k >= 9 && e.type === 0) {
    for (const sign of [-1, 1])
      for (let i = 0; i < 5; i++) {
        const h = -26 + i * 7 + Math.sin(t * 8) * 7
        p.line(sign * 6, -6, sign * (26 - i * 2), h, mid, 6)
        p.line(sign * 6, -7, sign * (26 - i * 2), h - 2, light, 2)
      }
    p.oval(0, -8, 14, 15, ink)
    p.oval(0, -10, 12, 12, light)
    p.oval(0, -11, 9, 7, mid)
    p.oval(0, -11, 4, 6, ink)
    p.star(1, -12, 2, white)
    p.r(-5, 1, 10, 6, light)
    p.r(-2, 1, 2, 6, ink)
    g.restore()
    return
  }
  if (!e.boss && k >= 9 && e.type === 2) {
    p.oval(0, -7, 21, 19, ink)
    p.oval(0, -9, 19, 17, mid)
    for (const s of [-1, 1]) {
      p.line(s * 6, -15, s * 19, -31, light, 4)
      p.r(s * 17 - 6, -7, 13, 15, ink)
      p.r(s * 17 - 5, -6, 11, 9, light)
      p.line(0, -8, s * 11, -13, ink, 5)
      p.line(0, -8, s * 11, -13, gem, 2)
    }
    p.star(0, -18, 4, gold)
    g.restore()
    return
  }
  if ((holy || hard) && e.type !== 1) {
    p.oval(0, -40, 15, 4, gold)
    p.oval(0, -40, 12, 3, deep)
    p.star(0, -40, 3, light)
  }
  for (const s of [-1, 1]) {
    const X = (x: number) => s * x
    if (dragon || holy || hell || hard || e.type === 0) {
      const flap = Math.sin(t * 5) * 5 - (e.warn > 0 ? 9 : 0)
      for (let i = 0; i < 7; i++) {
        const x = X(34 + (hard ? 7 : 0) - i * 2),
          y = -37 + i * 6 + flap
        p.line(X(6), -13, x, y, ink, 4)
        p.line(X(6), -14, x, y, holy ? white : i % 2 ? mid : deep, 3)
        p.line(X(8), -14, x, y, light)
        if (hell || k === 5) p.r(x, y, 3, 4, gem)
      }
    } else {
      for (let i = 0; i < 5; i++) p.line(X(7), -17, X(27 - i), 9 - i * 4, i === 4 ? gold : mid, 4)
    }
  }
  if (!dragon && e.variant === 1) {
    for (const s of [-1, 1])
      for (let j = 0; j < 4; j++) {
        const h = Math.sin(t * 4 + j) * 3
        p.line(5 * s, -22, s * (28 - j * 3), h + 8 - j * 3, ink, 5)
        p.line(5 * s, -22, s * (28 - j * 3), h + 8 - j * 3, j === 0 ? gold : mid, 2)
      }
  }
  if (dragon) {
    for (let i = 19; i >= 0; i--) {
      const x = Math.sin(i * 0.36 + t * 2) * (5 + i * 0.62),
        y = 8 - i * 1.55
      const r = 9 - Math.floor(i * 0.25)
      p.oval(x, y, r + 1, 5, ink)
      p.oval(x, y, r, 4, mid)
      p.r(x - 4, y, 8, 2, light)
      if (i % 3 === 0) p.line(x + r - 2, y, x + r + 4, y - 6, gem, 2)
    }
  } else {
    for (const s of [-1, 1]) {
      p.line(4 * s, -6, 10 * s, 7, ink, 6)
      p.line(4 * s, -7, 10 * s, 6, mid, 4)
      p.r(s * 10, 7, 6, 2, gold)
      for (let j = 0; j < 4; j++) {
        p.line(s * (3 + j), -13, s * (15 - j * 3), 5 - j * 3, deep, 4)
        p.r(s * (15 - j * 3), 5 - j * 3, 4, 1, light)
      }
      p.oval(13 * s, -17, 8, 6, ink)
      p.oval(13 * s, -18, 7, 5, mid)
      p.line(8 * s, -18, 18 * s, -21, light, 2)
      p.line(13 * s, -16, 18 * s, -7, ink, 5)
      p.r(s * 18, -8, 5, 4, gold)
    }
    p.oval(0, -15, 10, 10, ink)
    p.oval(0, -15, 8, 9, mid)
    for (let j = 0; j < 3; j++) {
      p.line(-7, -19 + j * 4, 0, -15 + j * 4, lit, 2)
      p.line(7, -19 + j * 4, 0, -15 + j * 4, light, 2)
    }
    p.star(0, -14, 3, gem)
  }
  const y = dragon ? -19 : -28
  p.oval(0, y, dragon ? 15 : 11, 10, ink)
  p.oval(0, y - 1, dragon ? 14 : 10, 8, mid)
  for (const s of [-1, 1]) {
    const tip = y - 11 - (k % 3) * 3
    p.line(7 * s, y - 4, 16 * s, tip, ink, 4)
    p.line(8 * s, y - 5, 16 * s, tip, light, 2)
    if (k === 0 || hell || dragon) p.line(13 * s, tip + 3, 12 * s, tip - 5, gold, 2)
    p.line(0, y, 8 * s, y - 3, ink, 4)
    p.line(2 * s, y + 1, 6 * s, y, hard ? '#ff665a' : gem, 2)
  }
  p.r(-2, y - 9, 5, 6, deep)
  p.star(0, y - 7, 2, gold)
  if (e.variant === 1) {
    p.r(-7, y - 3, 15, 9, '#ffc499')
    for (const s of [-1, 1]) {
      p.r(s * 4 - 2, y - 1, 4, 3, ink)
      p.r(s * 4, y, 1, 2, gem)
      p.line(8 * s, y - 7, 13 * s, y + 10, light, 3)
      p.line(8 * s, y - 7, 11 * s, y + 10, mid)
    }
    for (let i = -2; i <= 2; i++) p.line(i * 4, y - 5, i * 5, y - 15 + Math.abs(i) * 3, gold, 2)
    p.star(0, y - 8, 2, gem)
  }
  if (dragon) {
    p.oval(0, y + 6, 8, 4, deep)
    for (let j = -2; j <= 2; j++) p.r(j * 3, y + 7, 1, 3, white)
    if (e.warn > 0) p.glow(0, y + 10, 18, gem + 'cc')
  } else {
    g.save()
    g.translate(20, -6)
    g.rotate(swing)
    p.line(0, 11, 0, -30, ink, 4)
    p.r(1, -30, 2, 41, gold)
    if (k % 3 === 0 || holy) {
      p.oval(1, -30, 7, 8, light)
      p.oval(1, -31, 6, 7, ink)
      p.star(1, -31, 4, gem)
    }
    if (k % 3 === 1 && !holy) {
      p.line(-6, -12, 0, -35, light, 3)
      p.line(6, -12, 0, -35, gem, 3)
      p.r(-7, -14, 16, 2, gold)
    }
    if (k % 3 === 2) {
      p.oval(2, -25, 10, 9, light)
      p.oval(6, -27, 8, 7, deep)
      p.star(1, -24, 3, gem)
    }
    g.restore()
  }
  if (e.boss && k === 10 && !e.variant)
    for (const s of [-1, 1]) {
      p.line(9 * s, -31, 20 * s, -37, mid, 5)
      p.line(20 * s, -37, 17 * s, -51, light, 3)
      p.oval(s * 17, -9, 9, 8, ink)
      p.oval(s * 17, -10, 8, 6, mid)
      for (let i = 0; i < 3; i++) p.line(s * (13 + i * 4), -9, s * (14 + i * 4), 1 + (i % 2) * 4, light, 2)
    }
  if (k === 5 || k === 8)
    for (let j = 0; j < 3; j++) {
      const theta = t * 2 + j * 2.094
      p.star(Math.cos(theta) * 24, -18 + Math.sin(theta) * 22, 3, gem)
    }
  g.restore()
}
