import type { Entry } from '../systems/inventory'
import { Random } from '../core/random'
import { center, type Point } from '../core/math'
export const labels = {
  start: '起点',
  fight: '战斗',
  elite: '精英',
  chest: '宝箱',
  shop: '商店',
  event: '雕像',
  boss: '首领',
  portal: '传送',
}
export type Kind = keyof typeof labels
export const dirs = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
]
export const opposite = (i: number) => (i + 2) % 4
export const exits = [
  { x: 240, y: 48 },
  { x: 400, y: 136 },
  { x: 240, y: 224 },
  { x: 80, y: 136 },
]
export function room(id: number, x: number, y: number, kind: Kind, seed: number) {
  return {
    id,
    x,
    y,
    kind,
    seed,
    tier: 0,
    statue: 0,
    cost: 0,
    blood: false,
    prize: [] as string[],
    edges: [-1, -1, -1, -1],
    visited: id === 0,
    cleared: !['fight', 'elite', 'boss'].includes(kind),
    opened: false,
    refreshes: 0,
    stock: [] as string[],
    loot: [] as string[],
    ground: [] as NonNullable<Entry>[],
  }
}
export type Room = ReturnType<typeof room>
export function trialGraph(seed: number) {
  return Array.from({ length: 5 }, (_, i) => {
    const r = room(
      i,
      i,
      0,
      i === 0 ? 'start' : i === 4 ? 'boss' : 'elite',
      new Random(seed).fork('trial' + i).seed,
    )
    if (i > 0) r.edges[3] = i - 1
    if (i < 4) r.edges[1] = i + 1
    return r
  })
}
export function graph(seed: number, floor: number) {
  const base = new Random(seed).fork('floor' + floor),
    rng = base.fork('map')
  const rooms: Room[] = []
  function add(parent: number, edge: number, kind: Kind) {
    const [dx, dy] = dirs[edge],
      prev = rooms[parent],
      i = rooms.length
    const r = room(i, prev ? prev.x + dx : 0, prev ? prev.y + dy : 0, kind, base.fork('room' + i).seed)
    if (prev) {
      prev.edges[edge] = i
      r.edges[opposite(edge)] = parent
    }
    rooms.push(r)
  }
  const path = rng.int(4),
    length = 3 + rng.int(3)
  const extra = rng.int(4),
    elite = extra === 3 ? 2 : extra === 0 ? 1 : 1 + rng.int(2)
  const kinds = rng.shuffle<Kind>([
    'chest',
    'shop',
    'event',
    ...Array(elite).fill('elite'),
    ...Array(4 + extra - elite).fill('fight'),
  ])
  add(-1, 0, 'start')
  for (let j = 1; j <= length; j++) add(j - 1, path, j === length ? 'boss' : kinds.pop()!)
  while (kinds.length) {
    const spaces = rooms.flatMap((r) =>
      r.kind === 'boss'
        ? []
        : dirs.flatMap(([dx, dy], i) =>
            rooms.some((o) => o.x === r.x + dx && o.y === r.y + dy) ? [] : [[r.id, i]],
          ),
    )
    const [parent, edge] = rng.pick(spaces)
    add(parent, edge, kinds.pop()!)
  }
  return rooms
}
export function sector(seed: number, floor: number, stage: number) {
  if (floor === 4) {
    const rooms = graph(seed, floor)
    for (const r of rooms)
      if (!['start', 'fight', 'shop', 'boss'].includes(r.kind)) {
        r.kind = 'fight'
        r.cleared = false
      }
    return rooms
  }
  if (stage === 3) return graph(seed, floor)
  const root = new Random(seed).fork('sector' + stage + '-' + floor),
    rng = root.fork('route'),
    axis = rng.int(4)
  const map: Room[] = []
  function add(parent: number, d: number, kind: Kind) {
    const prev = map[parent],
      id = map.length
    const next = room(
      id,
      prev ? prev.x + dirs[d][0] : 0,
      prev ? prev.y + dirs[d][1] : 0,
      kind,
      root.fork('cell' + id).seed,
    )
    if (prev) {
      prev.edges[d] = id
      next.edges[opposite(d)] = parent
    }
    map.push(next)
  }
  add(-1, 0, 'start')
  add(0, axis, 'fight')
  add(1, axis, 'portal')
  const options = rng.shuffle<Kind>(['shop', 'event', 'elite', 'chest'])
  for (let i = 0; i < 4; i++) add(i >> 1, (axis + (i % 2 ? 1 : 3)) % 4, options[i])
  return map
}
export function destination(pos: Point, r: Room) {
  return exits.findIndex(
    (v, i) =>
      r.edges[i] >= 0 &&
      (i % 2
        ? Math.abs(pos.y - v.y) < 16 && Math.abs(pos.x - v.x) <= 8
        : Math.abs(pos.x - v.x) < 16 && Math.abs(pos.y - v.y) <= 8),
  )
}
export function entrance(i: number) {
  if (i < 0) return { ...center }
  const [dx, dy] = dirs[i],
    v = exits[i]
  return { x: v.x - 20 * dx, y: v.y - 20 * dy }
}
export function reachable(rooms: Room[]) {
  const depths = new Map([[0, 0]])
  for (const [id, d] of depths)
    for (const child of rooms[id].edges) if (child >= 0 && !depths.has(child)) depths.set(child, d + 1)
  return depths
}
