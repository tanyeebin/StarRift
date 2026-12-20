import { Random } from '../core/random'
import { arms, gear } from './weapons'
import { items } from './items'
import type { Room } from '../world/map'
import type { Entry } from '../systems/inventory'
export const catalog = { ...arms, ...items }
export const instance = (id: string): NonNullable<Entry> => (arms[id] ? gear(id) : { item: id, count: 1 })
export const itemName = (w: NonNullable<Entry>) =>
  'id' in w
    ? arms[w.id].name
    : w.item.startsWith('plan_')
      ? '蓝图 · ' + arms[w.item.slice(5)].name
      : items[w.item].name + ' ×' + w.count
export const chestNames = ['普通', '银色', '金色', '钻石', '传说']
export const chestWeights = [
  [50, 0, 0, 50, 0, 0],
  [30, 35, 0, 35, 0, 0],
  [0, 55, 0, 0, 45, 0],
  [0, 20, 25, 0, 30, 25],
  [0, 0, 60, 0, 0, 40],
]
export const weaponWeights = [
  [70, 27, 3],
  [70, 27, 3],
  [50, 40, 10],
  [35, 50, 15],
]
export const itemWeights = [
  [70, 25, 5],
  [35, 50, 15],
  [20, 45, 35],
]
export function weighted(r: Random, weights: number[]) {
  let n = r.next() * weights.reduce((a, b) => a + b, 0)
  for (let i = 0; i < weights.length; i++) if ((n -= weights[i]) < 0) return i
  throw Error('权重为空')
}
export function draw(r: Random, category: number, except: string[] = []) {
  const obj = category < 3 ? arms : items,
    price = category < 3 ? category + 1 : category - 1
  return r.pick(Object.keys(obj).filter((id) => obj[id].price === price && !except.includes(id)))
}
export function marketPool(r: Random, floor = 0, built: string[] = []) {
  const ids: string[] = []
  for (let j = 0; j < 3; j++) ids.push(draw(r, weighted(r, weaponWeights[floor]), ids))
  if (floor) for (let j = 0; j < 3; j++) ids.push(draw(r, 3 + weighted(r, itemWeights[floor - 1]), ids))
  if (floor && built.length && r.next() < 0.15) ids[r.int(3)] = r.pick(built)
  return ids
}
export const shrineOrder = (seed: number, floor: number) =>
  new Random(seed).fork('shrines:' + floor).shuffle([0, 1, 2])
export function stockRoom(room: Room, floor: number, shrine?: number, lucky = false, built: string[] = []) {
  const r = new Random(room.seed).fork('loot')
  if (room.kind === 'shop') room.stock = marketPool(r, floor, built)
  if (room.kind === 'chest') {
    room.tier = floor - 1 + weighted(r, [50, 35, 15])
    if (lucky && r.next() < 0.4) room.tier = Math.min(4, room.tier + 1)
    room.loot = [draw(r, weighted(r, chestWeights[room.tier]))]
  }
  if (room.kind === 'event') {
    room.statue = shrine ?? r.int(3)
    room.cost = r.int(2) + 1
    room.blood = r.int(2) === 1
    room.prize =
      room.statue === 1
        ? [draw(r, [3, 4, 1][weighted(r, [40, 35, 25])])]
        : room.statue === 2
          ? [draw(r, 1 + weighted(r, [60, 40])), draw(r, 5)]
          : []
  }
}
