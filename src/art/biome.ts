import { spell } from './omen'
import { Pen } from './pixel'
import type { Arena } from '../systems/arena'
import { at } from '../core/math'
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
    const c = h.wait > 0 ? '#ff653c' : '#ffb443'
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
    spell(p, h, a.theme, t)
  }
}
