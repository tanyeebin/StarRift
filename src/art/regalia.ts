import type { Pen } from './pixel'
import type { Enemy } from '../systems/arena'
import { biomes } from '../data/biomes'
export function regalia(p: Pen, k: number, e: Enemy) {
  const [dark, mid, light, gem] = biomes[k].colors,
    ink = '#130e25',
    gold = '#ffd475'
  const x = Math.round(e.x),
    y = Math.round(e.y) + Math.round(Math.sin(e.walk * 6)),
    c = e.flash > 0 ? '#fffad4' : light
  p.g.save()
  p.g.translate(x, y)
  for (const s of [-1, 1]) {
    const l = s * 6
    p.line(l, -16, l * 2, 5, ink, 5)
    p.line(l, -16, l * 2, 2, mid, 3)
    p.line(l, -7, l, 4, ink, 4)
    p.r(l, 2, 4, 1, gold)
    if (k === 0 || k === 6) {
      p.line(l, -18, 13 * s, -28, c, 2)
      p.line(10 * s, -23, 15 * s, -22, gold, 2)
    }
    if (k === 1 || k === 4 || k === 7)
      for (let i = 0; i < 4; i++) p.line(l, -10, 19 * s, -23 + i * 6, i % 2 ? c : gem, 2)
    if (k === 3 || k === 8)
      for (let i = 0; i < 3; i++) p.star(14 * s, -22 + i * 7 + Math.sin(e.walk * 4 + i) * 3, 2, c)
    if (k === 2 || k === 5) p.r(10 * s, -19, 4, 14, gem)
  }
  p.oval(0, -7, 9, 8, ink)
  p.oval(0, -8, 8, 6, mid)
  p.line(-7, -11, 0, -6, c, 2)
  p.line(7, -11, 0, -6, c, 2)
  p.r(-7, -3, 15, 2, gold)
  p.oval(0, -17, 9, 8, ink)
  p.oval(0, -18, 8, 6, mid)
  p.r(-7, -19, 15, 5, ink)
  p.r(-5, -18, 4, 2, gem)
  p.r(2, -18, 4, 2, gem)
  for (let i = -1; i <= 1; i++) p.line(i * 5, -21, i * 7, -28 + Math.abs(i) * 3, c, 2)
  p.star(0, -22, 2, gold)
  p.g.rotate(e.warn > 0 ? -0.44 : e.rush > 0 ? 1.15 : 0.15)
  p.line(10, 5, 13, -24, ink, 3)
  p.line(11, 5, 14, -24, gold)
  if (k % 3 === 1) p.star(14, -22, 4, c)
  else p.line(12, -12, 15, -26, c, 3)
  p.g.restore()
}
