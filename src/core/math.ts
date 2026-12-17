export type Point = { x: number; y: number }
export type Box = Point & { w: number; h: number }
export const clamp = (x: number, l: number, h: number) => Math.min(h, Math.max(l, x))
export const round = (x: number) => Math.round(x * 100) / 100
export const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
export const dir = (a: Point, b: Point) => Math.atan2(b.y - a.y, b.x - a.x)
export const at = (a: Point, theta: number, l: number) => ({
  x: a.x + l * Math.cos(theta),
  y: a.y + l * Math.sin(theta),
})
export const center = { x: 240, y: 136 }
export const arena = { x: 80, y: 48, w: 320, h: 176 }
export const within = (a: Point, b: Box, r = 0) =>
  a.x >= b.x - r && a.x <= b.x + b.w + r && a.y >= b.y - r && a.y <= b.y + b.h + r
export const solid = (a: Point, boxes: Box[], r = 6) =>
  !within(a, arena, -r) || boxes.some((b) => within(a, b, r - 0.001))
export function move(a: Point, angle: number, length: number, boxes: Box[], r = 6) {
  const steps = Math.ceil(Math.abs(length) / 2)
  for (let i = 0; i < steps; i++) {
    const pt = at(a, angle, length / steps)
    if (!solid({ x: pt.x, y: a.y }, boxes, r)) a.x = pt.x
    if (!solid({ x: a.x, y: pt.y }, boxes, r)) a.y = pt.y
  }
}
export function visible(a: Point, b: Point, boxes: Box[], r = 1) {
  const l = dist(a, b),
    theta = dir(a, b)
  for (let i = 0; i < l; i += 3) if (solid(at(a, theta, i), boxes, r)) return false
  return true
}
// Recompute the next waypoint only when a direct route is blocked.
export function steer(a: Point, b: Point, boxes: Box[], r = 6) {
  if (visible(a, b, boxes, r)) return dir(a, b)
  const nodes = [
    a,
    ...boxes
      .flatMap((o) =>
        [o.x - r - 2, o.x + o.w + r + 2].flatMap((x) =>
          [o.y - r - 2, o.y + o.h + r + 2].map((y) => ({ x, y })),
        ),
      )
      .filter((q) => !solid(q, boxes, r)),
    b,
  ]
  const cost = nodes.map(() => Infinity),
    head = nodes.map(() => 0),
    seen = new Set<number>()
  cost[0] = 0
  while (true) {
    let j = -1
    for (let k = 0; k < nodes.length; k++) if (!seen.has(k) && cost[k] < (j < 0 ? Infinity : cost[j])) j = k
    if (j < 0 || j === nodes.length - 1) break
    seen.add(j)
    for (let i = 1; i < nodes.length; i++) {
      const d = cost[j] + dist(nodes[j], nodes[i])
      if (!seen.has(i) && cost[i] > d && visible(nodes[j], nodes[i], boxes, r)) {
        cost[i] = d
        head[i] = j === 0 ? i : head[j]
      }
    }
  }
  return dir(a, nodes[head.at(-1)!] === a ? b : nodes[head.at(-1)!])
}
