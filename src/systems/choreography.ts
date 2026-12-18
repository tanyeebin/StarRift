import { combat, defeatDuration } from '../data/balance'
import type { Enemy } from './arena'
export const actionNames = [
  'idle',
  'move',
  'charge',
  'strike',
  'hurt',
  'awaken',
  'death',
  'sweep',
  'release',
]
export function motionFrame(e: Enemy, time: number) {
  const clip = (n: number, u: number) => 8 * n + Math.max(0, Math.min(7, Math.floor(8 * u)))
  if (e.hp <= 0) return clip(6, e.death / defeatDuration(true))
  if (e.rebirth > 0) {
    const t = 1 - e.rebirth / combat.rebirthTime
    return clip(6, t < 0.55 ? t / 0.55 : (1 - t) / 0.45)
  }
  if (e.awakened >= 0 && time - e.awakened < 0.74) return clip(5, (time - e.awakened) / 0.74)
  const strike = [3, 7, 8][Math.max(0, e.pattern) % 3]
  if (e.warn > 1e-7)
    return e.warn > 0.15 ? clip(2, (0.7 - e.warn) / 0.55) : clip(strike, (0.15 - e.warn) / 0.6)
  if (e.sequence > 0.7) return clip(strike, (1.3 - e.sequence) / 0.6)
  if (e.flash > 0) return clip(4, 1 - e.flash / 0.18)
  return clip(e.moving ? 1 : 0, (e.walk * (e.moving ? 1.85 : 0.87)) % 1)
}
export const breathBoss = (theme: number, variant: number) =>
  variant === 2 && [0, 1, 3, 4, 6, 7, 8, 9, 10].includes(theme)
// Muzzle pins on the fixed costume master. Shared with the telegraph, beam and jaw.
const mouths: Record<number, number[]> = {
  0: [21, 5],
  1: [21, 5],
  3: [20, 6],
  4: [20, 14],
  6: [21, 10],
  7: [23, 1],
  8: [20, 11],
  9: [19, 4],
  10: [23, 5],
}
export function jawPoint(e: Enemy, theme = 6) {
  const [x, y] = mouths[theme] ?? [20, 1]
  return { x: e.x + e.facing * x, y: e.y + y - 12 }
}
