import { breathBoss } from './choreography'
import { moveSet } from '../data/rivals'
import type { Enemy } from './arena'
import { rest } from './performance'

// 33 encounter scores, one row per lord. Front joint travel, transfer of weight,
// elevation and rear joint follow-through at each of its three contacts.
const lords = [
  [
    [55, 13, -4, -16],
    [21, -9, 3, 24],
    [-44, -5, 6, 32],
  ],
  [
    [-61, 16, 3, 29],
    [22, 7, -3, -18],
    [-12, -8, 8, 42],
  ],
  [
    [14, 8, 0, -25],
    [-38, 16, -5, 13],
    [46, -12, 7, 35],
  ],
  [
    [-52, 13, -4, 41],
    [29, -4, 4, -25],
    [9, 12, 1, 14],
  ],
  [
    [19, 14, 3, 28],
    [-49, 18, -3, 17],
    [-38, -6, 5, -15],
  ],
  [
    [42, 18, -9, 11],
    [-16, -6, 8, -39],
    [-35, 11, 3, 36],
  ],
  [
    [-40, 12, -1, 32],
    [28, -12, 5, -12],
    [51, 19, -8, 22],
  ],
  [
    [-55, 17, 2, 19],
    [33, -9, 5, -26],
    [58, 11, -6, 32],
  ],
  [
    [32, 15, -8, 28],
    [17, -7, 2, 34],
    [-32, 9, 6, -16],
  ],
  [
    [36, 14, 1, 24],
    [-53, -5, 5, -38],
    [22, -10, 8, 32],
  ],
  [
    [26, -8, 6, -16],
    [-30, 12, 2, 28],
    [-44, 3, 8, 39],
  ],
  [
    [44, 8, 1, -32],
    [-28, -14, 7, 39],
    [24, 7, -4, 25],
  ],
  [
    [33, -8, 3, 14],
    [13, 20, -4, 28],
    [-43, -6, 6, -13],
  ],
  [
    [-42, -4, 8, 31],
    [27, 11, -3, -16],
    [-19, 13, 1, 22],
  ],
  [
    [21, 12, 1, 38],
    [-46, -11, 6, -26],
    [34, 6, 4, 23],
  ],
  [
    [-26, 9, 4, 36],
    [33, 12, -1, -22],
    [44, -7, 5, 17],
  ],
  [
    [-15, -13, 5, 22],
    [-68, 18, -3, 36],
    [46, 7, 3, -32],
  ],
  [
    [15, -6, 7, 42],
    [37, 10, 1, -43],
    [-19, 14, -2, 18],
  ],
  [
    [52, 12, -5, 24],
    [26, -9, 3, -32],
    [-54, 17, -7, 33],
  ],
  [
    [61, 13, -6, 36],
    [-53, 19, 1, 22],
    [39, -8, 7, -21],
  ],
  [
    [17, 9, 0, 34],
    [44, 15, -10, 27],
    [-33, -8, 6, -38],
  ],
  [
    [19, 7, 3, -28],
    [43, -6, 8, 29],
    [-48, 13, -4, 24],
  ],
  [
    [23, 8, 5, -32],
    [-52, 12, 2, 28],
    [42, -7, -3, 31],
  ],
  [
    [12, 9, 1, -37],
    [-32, -13, 9, 37],
    [39, 12, -4, 21],
  ],
  [
    [-38, -4, 8, 27],
    [26, 11, 4, -36],
    [47, -9, 6, 18],
  ],
  [
    [32, 15, -2, -19],
    [-25, -9, 5, 29],
    [-56, 10, 3, 39],
  ],
  [
    [22, 10, 2, 36],
    [36, -7, 6, -29],
    [-17, -14, 9, 41],
  ],
  [
    [-32, 12, 1, 37],
    [44, -7, 7, -25],
    [26, 6, 5, 41],
  ],
  [
    [-26, 11, 1, -23],
    [44, 14, -5, 31],
    [-51, -7, 6, 36],
  ],
  [
    [17, 11, 2, 38],
    [-37, -6, 6, -34],
    [42, 13, -3, 24],
  ],
  [
    [39, 9, -5, 33],
    [-29, -6, 4, -28],
    [52, 17, -7, 37],
  ],
  [
    [59, 14, -6, 28],
    [-32, -11, 4, 17],
    [-48, 18, -2, 39],
  ],
  [
    [33, 14, -9, 28],
    [14, 9, 1, -36],
    [-31, -8, 7, 41],
  ],
]
const captains = [
  [31, 16, 43],
  [44, 10, -32],
  [-52, 18, 36],
  [38, 8, -45],
  [25, 13, 51],
  [22, 19, -36],
  [48, 22, -49],
  [34, 12, 41],
  [-39, 9, 47],
]
const modes: Record<string, number[]> = {
  touch: [29, 21, -3],
  thorn: [-19, -13, 4],
  charge: [33, 17, -4],
  crab: [-55, 13, -2],
  bubble: [36, -7, 3],
  eel: [23, 18, 2],
  dig: [41, 12, 6],
  triple: [27, -14, 2],
  tail: [-46, 17, 4],
  bat: [-36, 12, 5],
  orb: [54, -9, 7],
  worm: [38, 21, -2],
  jump: [47, -9, 2],
  mist: [-22, 8, 6],
  seek: [19, -11, 1],
  bee: [-34, 17, -1],
  turret: [-13, -16, 0],
  rail: [18, 14, -3],
  hot: [-42, 14, -3],
  fire: [33, -9, 4],
  smash: [58, 19, -7],
  leap: [-43, 14, 4],
  arrows: [32, -12, 2],
  crush: [54, 11, -6],
  orbit: [-38, 18, 3],
  bolt: [-17, -8, 6],
  push: [26, 16, -5],
  bloom: [-36, 6, 7],
  fork: [34, -13, 4],
  pounce: [27, 21, -4],
  snare: [41, 8, 5],
}
export function hostileFrame(e: Enemy, k: number) {
  if (
    e.hp <= 0 ||
    e.rebirth ||
    !(e.warn > 0 || e.release > 0 || e.rush > 0 || e.sequence > 0 || e.burst > 0)
  )
    return
  const j = Math.max(0, e.pattern) % 3,
    cap = e.mode === 'captain'
  const move = e.boss ? moveSet(k, e.variant)[j] : e.mode
  const warm = e.boss
    ? 0.7
    : cap
      ? 0.68
      : move === 'touch'
        ? 0.27
        : ['thorn', 'mist'].includes(move)
          ? 0.4
          : 0.55
  const pre = e.warn > 1e-7
  const elapsed = pre ? -e.warn : e.boss ? 1.15 - e.sequence : 0.42 - e.release
  const t = Math.round(elapsed * 36) / 36
  const wind = pre ? Math.sin(Math.PI * 0.73 * (1 + t / warm)) : 0
  const snap = pre ? Math.max(0, 1 + t / 0.15) ** 2 : 0
  const u = Math.max(0, t) / (e.boss ? 1.15 : 0.42)
  const tail = Math.max(0, 1 - u)
  let hit = pre ? snap : e.rush > 0 ? 0.91 + 0.09 * Math.cos(e.rush * 34) : tail ** 2
  const pulse = (delay: number) => Math.max(0, 1 - Math.abs(elapsed - delay) / 0.13)
  if (e.boss && !pre) {
    for (let i = 0; i < 3; i++) {
      if ((e.phase === 2 && j === 1) || (j === 2 && i === 1) || move === 'wind' || move === 'rotate')
        hit += pulse(0.15 + 0.32 * i) * 0.62
    }
  }
  const pose = rest()
  const spec = captains[k]
  const [drive, lean, rise, back] = e.boss
    ? lords[k * 3 + e.variant][j]
    : cap
      ? [
          [spec[0], -7, 2, 19 + k],
          [spec[1], spec[1], -3, 32 - k],
          [spec[2], 6, 6, -27 - k],
        ][j]
      : (modes[move] ?? [31, 9, -1])
  const accent = (k - 4) * 0.064 + (e.variant === 2 ? 0.22 : 0)
  const sweep = pre ? wind * (1 - snap) : Math.sin(u * Math.PI * 2) * tail
  const load = hit - 0.58 * wind * (1 - snap)
  pose.arm = drive * load + accent * 24 * sweep
  pose.lean = lean * load - 4 * sweep
  pose.rise = rise * hit - 2 * wind * (1 - snap) + accent * 4 * sweep
  pose.stride = (9 + accent * 8) * load
  pose.mantle = (back ?? 18 + accent * 22) * (hit * 0.68 + sweep * 0.67)
  pose.nod = -pose.lean * 0.6 + (6 + accent * 5) * sweep
  pose.twist = (drive / 48) * load + 1.3 * sweep
  pose.reach = hit * 5
  if (['rotate', 'cyclone', 'wind', 'ripple'].includes(move)) {
    pose.mantle += 22 * Math.sin(t * 17) * tail
    pose.arm += 19 * Math.sin(t * 17 + 1) * tail
  }
  if (move === 'burrow') pose.rise += pre ? -11 * wind : 12 * Math.sin(u * Math.PI * 3) * tail
  if (['quake', 'pillars', 'smash', 'crush'].includes(move)) pose.rise += 5 * wind - 3 * pulse(0.05)
  if (cap && e.variant === 2) {
    pose.rise += 5 * wind + 6 * Math.sin(Math.PI * u) * tail
    pose.mantle += 26 * Math.sin(t * 14) * tail
    pose.arm -= 15 * load
  }
  if (e.boss && breathBoss(k, e.variant) && j === (moveSet(k, e.variant)[0] === 'burrow' ? 1 : 0)) {
    // Pin the muzzle through the active beam. Transfer the recoil to shoulders and wings.
    const lock = Math.min(1, Math.max(0, (t + 0.36) / 0.24), Math.max(0, (0.56 - t) / 0.24))
    pose.lean *= 1 - lock * 0.9
    pose.nod *= 1 - lock
    pose.rise *= 1 - lock
    pose.arm += lock * 16 * Math.sin(15 * t)
    pose.mantle += lock * 23 * Math.cos(10 * t)
  }
  return pose
}
