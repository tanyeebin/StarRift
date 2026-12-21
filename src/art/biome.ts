import { detonate } from './surge'
import { biomes } from '../data/biomes'
import { tile } from './weather'
import { spell } from './omen'
import { Pen } from './pixel'
import type { Arena } from '../systems/arena'
import { at } from '../core/math'
export function hazards(p: Pen, a: Arena) {
  const t = a.time
  for (const b of a.terrain) tile(p, a.theme, t, b.x, b.y, b.w, b.h)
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
      for (const s of [-1, 1]) {
        p.r(0, h.r * s - 1, h.length, 3, '#250f29ce')
        p.r(0, h.r * s, h.length, 1, h.wait > 0 ? '#ff9562' : c)
      }
      g.restore()
    } else {
      p.oval(h.x, h.y, h.r, h.r, c + (h.wait > 0 ? '50' : 'c0'))
      for (let j = 0; j < 30; j++) {
        const q = at(h, t + j * 0.21, h.r)
        p.r(q.x - 1, q.y - 1, 4, 4, '#270d28cd')
        p.r(q.x, q.y, 2, 2, j % 3 === 0 ? '#ffebae' : c)
      }
      if (h.wait > 0) p.star(h.x, h.y, 3, '#ffdb9a')
    }
    spell(p, h, a.theme, t)
    if (!h.length && h.wait <= 0 && h.wait > -0.18)
      detonate(p, h, h.r, -h.wait / 0.18, biomes[a.theme].colors[2])
  }
}
