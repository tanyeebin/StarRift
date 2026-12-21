import { playerFrame } from './performance'
import { design } from '../data/heirlooms'
import { arms, type Gear } from '../data/weapons'
import { at, dir, solid, dist } from '../core/math'
import type { Arena } from './arena'

// Transform 24px atlas points with the same 20/24 scale used by held().
export function weaponHand(a: Arena, w: Gear) {
  const p = a.p,
    dual = p.hero === 'weapon_master' && a.equipped.length === 2
  const side = dual ? (w === a.slots[0] ? -1 : 1) : 0
  return at({ x: p.x, y: p.y - 5 }, p.angle + Math.PI / 2, side * 4)
}

export function weaponPose(a: Arena, w: Gear, contact = false) {
  const p = a.p,
    d = arms[w.id],
    hand = weaponHand(a, w)
  const aimed = ['bow', 'gun', 'beam', 'staff', 'meteor', 'global'].includes(d.kind)
  const aim = aimed ? dir(hand, w.target ?? a.aim) : p.angle
  const flip = Math.cos(aim) < 0 ? -1 : 1
  const frame = contact ? undefined : playerFrame(p.hero, w)
  const swing = frame?.twist ?? 0
  const diagonal = !!design[w.id] || ['sword', 'hammer', 'staff', 'global', 'meteor'].includes(d.kind)
  const turn = diagonal ? Math.PI / 4 : 0
  const rotation = aim + flip * swing
  const center = at(hand, rotation, 12 + (frame?.reach ?? 0))
  const long = ['sniper', 'rocket_launcher', 'gatling', 'stellar_cannon', 'laser_gun'].includes(w.id)
  const tip = diagonal
    ? design[w.id]
      ? [21, 3]
      : [16, 7]
    : d.kind === 'bow'
      ? [22, 11.5]
      : [long ? 22 : 20, w.id === 'laser_gun' ? 10.5 : 11]
  const x = ((tip[0] - 12) * 20) / 24,
    y = ((tip[1] - 12) * 20) / 24
  const raw = at(center, rotation + flip * (turn + Math.atan2(y, x)), Math.hypot(x, y))
  // Offset the sprite perpendicular to the barrel so its bore follows the aim ray.
  if (aimed) {
    const lateral = flip * (x * Math.sin(turn) + y * Math.cos(turn))
    const dx = Math.sin(rotation) * lateral,
      dy = -Math.cos(rotation) * lateral
    center.x += dx
    center.y += dy
    raw.x += dx
    raw.y += dy
  }
  const direction = dir(p, raw),
    len = dist(p, raw)
  const walls = a.walls
  let muzzle = raw
  // Retract along the line from the player's body if the barrel would cross a wall.
  if (aimed)
    for (let t = 1; t <= Math.ceil(len); t++) {
      const pt = at(p, direction, t)
      if (solid(pt, walls, 2)) {
        muzzle = at(p, direction, t - 1)
        center.x += muzzle.x - raw.x
        center.y += muzzle.y - raw.y
        break
      }
    }
  return { center, rotation, flip, turn, muzzle, angle: aim }
}
