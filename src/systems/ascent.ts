import type { Arena, Enemy } from './arena'
import { mark } from './hazards'
export function ascend(e: Enemy, level: number) {
  const tier = Math.floor(level / 2)
  if (!level) return e
  e.max = e.hp = Math.ceil(e.max * (e.boss ? (tier ? 2 + (level - 2) * 0.17 : 1.15) : 1 + 0.115 * level))
  e.speed *= 1 + 0.035 * level
  return e
}
// Stagger perimeter sweeps. The gap is defined by the cast index, independent of player coordinates.
export function perimeter(a: Arena, e: Enemy) {
  const tier = Math.floor(a.difficulty / 2)
  if (!tier) return
  const side = (e.pattern + a.theme + e.variant) % 4
  const horizontal = side % 2 === 0
  const count = horizontal ? 6 : 10
  for (let j = 0; j < count; j++) {
    if ((j + e.pattern) % 3 === 0) continue
    const pt = horizontal
      ? { x: side ? 400 : 80, y: 60 + 30 * j }
      : { x: 105 + 30 * j, y: side === 1 ? 43 : 227 }
    mark(
      a,
      e,
      pt,
      3 + tier * 0.6,
      0.95 + 0.1 * (j % 3),
      '',
      0.18,
      (side * Math.PI) / 2,
      horizontal ? 320 : 184,
    )
  }
  if (tier >= 2)
    for (let j = 0; j < tier; j++) {
      const t = e.pattern + (j * Math.PI * 2) / tier
      mark(a, e, { x: 240 + 105 * Math.cos(t), y: 135 + 60 * Math.sin(t) }, 10 + tier, 1.2 + j * 0.12)
    }
  if (tier >= 3) mark(a, e, { x: 240, y: 135 }, 22, 1.55)
  if (tier >= 4) for (const x of [130, 350]) mark(a, e, { x, y: 135 }, 19, 1.85)
  if (tier === 5) for (const y of [80, 190]) mark(a, e, { x: 80, y }, 6, 2.15, '', 0.2, 0, 320)
}
