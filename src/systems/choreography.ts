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
export function jawPoint(e: Enemy, theme = 6) {
  const [x, y]: number[] = (
    {
      0: [14, -7],
      1: [17, -5],
      3: [9, -6],
      4: [14, -3],
      6: [7, -5],
      7: [6, -4],
      8: [15, -5],
      9: [9, -6],
      10: [11, -5],
    } as Record<number, number[]>
  )[theme] ?? [20, -8]
  return { x: e.x + e.facing * x, y: e.y + y - 5 }
}
