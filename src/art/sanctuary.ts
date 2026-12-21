import { Pen, layer } from './pixel'
import { landscapes } from './guild'
import type { Box } from '../core/math'
import type { Kind } from '../world/map'

export function sanctuary(boxes: Box[], k = 0, kind: Kind = 'fight') {
  const p = new Pen(layer()),
    g = p.g
  const col = kind === 'boss' ? 2 : kind === 'elite' ? 1 : 0
  p.r(0, 0, 480, 270, '#101426')
  g.drawImage(landscapes, 480 * col, 220 * k, 480, 220, 0, 25, 480, 220)
  for (const b of boxes) {
    const small = b.w < 22,
      size = small ? 18 : 36
    g.save()
    g.translate(b.x + b.w / 2, b.y + b.h)
    if (b.x > 240) g.scale(-1, 1)
    p.oval(0, -3, b.w / 2 + 1, 5, '#0a0a21aa')
    g.drawImage(landscapes, 54 * k + (small ? 36 : 0), 2420, size, size, -size / 2, -size, size, size)
    g.restore()
  }
  return g.canvas
}
