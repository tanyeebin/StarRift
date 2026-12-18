import { type Box, solid, dist, center } from '../core/math'
import { Random } from '../core/random'
import { exits, type Room } from './map'
export function layout(r: Room, theme: number) {
  const pattern = new Random(r.seed).fork('tiles').int(8)
  const boxes: Box[] = [],
    terrain: Box[] = []
  for (let j = 0; j < 4; j++) {
    const east = j % 2 === 1,
      south = j > 1
    const outer = !!(pattern & (1 << (j % 3)))
    const x = east ? (outer ? 336 : 288) : outer ? 112 : 160,
      y = south ? 164 : 76
    boxes.push({ x, y, w: 32, h: 32 })
    if (theme >= 6 && theme < 9 && ['fight', 'elite', 'boss'].includes(r.kind))
      terrain.push({ x: east ? (outer ? 286 : 337) : outer ? 162 : 111, y, w: 32, h: 32 })
  }
  if (r.kind !== 'boss') boxes.push({ x: 198, y: 54, w: 16, h: 16 }, { x: 266, y: 202, w: 16, h: 16 })
  else boxes.length = 0
  if (r.kind === 'shop') boxes.push({ x: 216, y: 120, w: 48, h: 22 })
  if (r.kind === 'chest') boxes.push({ x: 224, y: 123, w: 32, h: 19 })
  if (r.kind === 'event') boxes.push({ x: 226, y: 125, w: 28, h: 17 })
  return { boxes, terrain, pattern }
}
export function spawnSites(boxes: Box[], terrain: Box[], spacing = 32) {
  const points = []
  for (let x = 104; x <= 376; x += spacing)
    for (let y = 70; y <= 205; y += spacing) {
      const v = { x, y }
      if (
        !solid(v, [...boxes, ...terrain], 11) &&
        dist(center, v) > 29 &&
        exits.every((q) => dist(v, q) >= 40)
      )
        points.push(v)
    }
  return points
}
