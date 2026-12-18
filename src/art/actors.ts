import type { Pen } from './pixel'
import type { Arena, Enemy } from '../systems/arena'
import { motionFrame } from '../systems/choreography'
import { store } from '../systems/save'
import { body } from './joints'
import { playerFrame, rest } from '../systems/performance'
import { hostileFrame } from '../systems/hostileMotion'
import type { Gear } from '../data/weapons'
import { biomes } from '../data/biomes'
import { release } from './release'
import { heroes } from '../data/heroes'
let page: HTMLImageElement
export async function loadActors() {
  page = new Image()
  page.src = import.meta.env.BASE_URL + 'assets/actors.png?v=10'
  await page.decode()
}
const rows = Object.keys(heroes)

function walking(walk: number) {
  const s = rest()
  if (walk) {
    const phase = Math.floor(walk * 30) * 0.48
    s.stride = 15 * Math.sin(phase)
    s.arm = -s.stride
    s.mantle = 9 + 6 * Math.cos(phase)
    s.lean = 4
    s.rise = 2 * Math.abs(Math.sin(phase))
    s.nod = -4
  }
  return s
}
export function actor(
  p: Pen,
  id: string,
  t: number,
  walk: number,
  w: Gear | null | undefined,
  hurt: number,
  dying: number,
) {
  const idx = rows.indexOf(id)
  const stroke = w && playerFrame(id, w)
  const s = stroke || walking(walk)
  if (!stroke && !walk && !store.data.settings.reduce) {
    s.rise = Math.sin(4 * t + idx) * 1.3
    s.mantle = 4 * Math.sin(t * 3)
  }
  if (hurt > 0.3 && !stroke) s.lean = -10
  const g = p.g
  if (dying) {
    g.globalAlpha *= Math.max(0, 1 - dying * 3)
    g.rotate(-dying * 3)
  }
  g.translate(0, -9 + dying * 18)
  body(g, page, idx, 36, s)
}
export function opponent(p: Pen, a: Arena, e: Enemy) {
  const captain = e.mode === 'captain'
  const id = captain
    ? a.theme >= 7
      ? 156 + a.theme - 7
      : 45 + a.theme
    : e.variant === 2
      ? 96 + a.theme
      : 52 + a.theme * 4 + (e.variant === 3 ? 3 : e.type)
  const motion = hostileFrame(e, a.theme)
  const s = motion ?? walking(e.moving ? e.walk : 0)
  const g = p.g
  const fall = Math.min(1, e.death / 0.27)
  g.save()
  g.translate(Math.round(e.x), Math.round(e.y - (captain ? 10 : 5) + fall * 9))
  g.scale(Math.cos(motion ? e.angle : Math.atan2(a.p.y - e.y, a.p.x - e.x)) < 0 ? -1 : 1, 1)
  g.globalAlpha *= 1 - fall
  if (fall) g.rotate(fall * 1.36)
  if (e.flash > 0 && !motion) s.lean = -15
  body(g, page, id, captain ? 46 : 28, s)
  if (motion && e.release > 0.31 && !store.data.settings.reduce) {
    const c = biomes[a.theme].colors[2]
    p.star(captain ? 11 : 6, -1, 1 + Math.round((e.release - 0.31) * 16), c)
  }
  g.restore()
}
export function lord(p: Pen, a: Arena, e: Enemy, id: number) {
  const f = motionFrame(e, a.time),
    clip = Math.floor(f / 8),
    j = f % 8
  const strike = hostileFrame(e, a.theme)
  const s = strike ?? walking(clip === 1 ? e.walk : 0)
  const still = store.data.settings.reduce
  const g = p.g
  if (!strike) {
    if (clip === 4) s.lean = -Math.sin(j * 0.45) * 14
    if (clip === 5) {
      s.mantle = 32 * Math.sin(j * 0.45)
      s.arm = 48 * Math.sin(j * 0.45)
      s.rise = 7 * Math.sin(j * 0.45)
    }
    if (clip === 0 && !still) {
      s.rise = Math.sin(j * 0.785 + id) * 1.6
      s.mantle = s.rise * 4
    }
    if (clip === 6) {
      g.translate(0, j * 2)
      g.rotate(-j * 0.17)
      s.arm = -j * 5
      s.nod = j * 3
      g.globalAlpha *= 1 - j / 8
    }
  }
  body(g, page, id + 12, 66, s)
  release(p, a, e, id, s, !!strike)
}
