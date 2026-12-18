import type { Pen } from './pixel'
import type { Arena, Enemy } from '../systems/arena'
import { motionFrame } from '../systems/choreography'
import { store } from '../systems/save'
import { moveSet } from '../data/rivals'
import { heroes } from '../data/heroes'
let page: HTMLImageElement
export async function loadActors() {
  page = new Image()
  page.src = import.meta.env.BASE_URL + 'assets/actors.png?v=10'
  await page.decode()
}
const rows = Object.keys(heroes)
const clipKeys = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [0, 1, 1, 1, 0, 1, 1, 1],
  [0, 1, 1, 2, 2, 2, 2, 2],
  [2, 1, 3, 3, 3, 3, 1, 0],
  [4, 4, 4, 4, 1, 1, 0, 0],
  [1, 2, 5, 5, 5, 5, 3, 0],
  [4, 4, 6, 6, 7, 7, 7, 7],
  [2, 2, 3, 3, 3, 3, 1, 1],
  [2, 1, 3, 3, 3, 3, 2, 0],
]
function cel(p: Pen, index: number, pose: number, size: number, x: number, y: number, fade = 0) {
  if (pose >= 4) {
    index += 108
    pose -= 4
  }
  const sx = ((index % 4) * 4 + pose) * 80,
    sy = Math.floor(index / 4) * 80
  const g = p.g
  if (!fade)
    g.drawImage(page, sx, sy, 80, 80, Math.round(x - size / 2), Math.round(y - size / 2), size, size)
  else {
    for (let j = 0; j < 20; j++) {
      const drift = Math.round(Math.sin(j * 17 + index) * size * fade * 0.45)
      const dy = Math.round((j * size) / 20)
      g.drawImage(
        page,
        sx,
        sy + j * 4,
        80,
        4,
        Math.round(x - size / 2) + drift,
        Math.round(y - size / 2) + dy,
        size,
        Math.round(((j + 1) * size) / 20) - dy,
      )
    }
  }
}
export function actor(
  p: Pen,
  id: string,
  t: number,
  walk: number,
  swing: number,
  hurt: number,
  dying: number,
  kind: string,
  held: number,
) {
  const idx = rows.indexOf(id),
    beat = Math.floor(walk * 14) % 6
  const fire = Math.floor(Math.min(3, Math.max(0, (0.15 - swing) * 26)))
  const poses =
    kind === 'gun' || kind === 'beam'
      ? [6, 6, 1, 0]
      : kind === 'bow'
        ? [5, 3, 3, 1]
        : kind === 'staff' || kind === 'meteor'
          ? [2, 3, 3, 1]
          : kind === 'fist'
            ? [3, 1, 3, 1]
            : [4, 3, 3, 1]
  const pose = dying
    ? 7
    : hurt > 0.3
      ? 2
      : held
        ? kind === 'bow'
          ? 5
          : 2
        : swing
          ? poses[fire]
          : walk
            ? [0, 1, 1, 0, 1, 1][beat]
            : 0
  const bounce = store.data.settings.reduce
    ? 0
    : walk
      ? [0, -1, -2, 0, -1, -2][beat]
      : Math.sin(4 * t + idx) * 0.75
  const g = p.g
  if (dying) g.globalAlpha *= Math.max(0, 1 - dying * 3)
  cel(p, idx, pose, 34, hurt > 0.3 ? -2 : 0, -9 + bounce + dying * 18, dying * 3)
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
  const beat = Math.floor(e.walk * 12) % 6
  const pose =
    e.hp <= 0
      ? 2
      : e.warn > 0
        ? 2
        : e.rush > 0 || e.burst > 0 || e.release > 0
          ? 3
          : e.flash > 0
            ? 2
            : e.moving
              ? [0, 1, 1, 0, 1, 1][beat]
              : 0
  const g = p.g
  const y =
    e.y -
    (captain ? 10 : 5) -
    (store.data.settings.reduce ? 0 : Math.sin(e.walk * (e.moving ? 14 : 5)) * (captain ? 2 : 1))
  const fall = Math.min(1, e.death / 0.27)
  g.save()
  g.translate(Math.round(e.x), Math.round(y))
  g.scale(
    Math.cos(e.warn > 0 || e.release > 0 ? e.angle : Math.atan2(a.p.y - e.y, a.p.x - e.x)) < 0 ? -1 : 1,
    1,
  )
  g.globalAlpha *= 1 - fall
  cel(p, id, pose, captain ? 44 : 26, 0, fall * 9, fall)
  g.restore()
}
export function lord(p: Pen, a: Arena, e: Enemy, id: number) {
  const f = motionFrame(e, a.time),
    clip = Math.floor(f / 8),
    j = f % 8
  const move = moveSet(a.theme, e.variant)[Math.max(0, e.pattern) % 3]
  const lifting = [
    'sprouts',
    'crystal',
    'spikes',
    'scan',
    'bots',
    'pillars',
    'rubble',
    'snow',
    'thunder',
    'spores',
  ].includes(move)
  const submerged = move === 'burrow'
  const attacking = clip === 3 || clip === 7 || clip === 8
  const pose =
    attacking && lifting
      ? [2, 2, 5, 5, 5, 2, 1, 0][j]
      : attacking && submerged
        ? [6, 6, 3, 3, 3, 1, 1, 0][j]
        : clipKeys[clip][j]
  const still = store.data.settings.reduce
  const dx = clip === 4 ? -Math.round(Math.sin(j * 0.45) * 5) : clip === 2 ? -Math.round(j * 0.43) : 0
  const dy = still
    ? 0
    : clip === 1
      ? -[0, 1, 3, 1, 0, 1, 3, 1][j]
      : clip === 5
        ? -Math.sin(j * 0.45) * 6
        : clip === 6
          ? j * 0.35
          : clip === 0
            ? Math.sin(j * 0.785 + id) * 1.5
            : 0
  cel(p, id + 12, pose, 66, dx, dy, clip === 6 ? Math.max(0, (j - 4) / 3) : 0)
}
