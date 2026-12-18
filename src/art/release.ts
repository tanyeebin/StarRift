import type { Pen } from './pixel'
import type { Arena, Enemy } from '../systems/arena'
import type { Stance } from '../systems/performance'
import { biomes } from '../data/biomes'
import { moveSet } from '../data/rivals'
import { breathBoss, jawPoint } from '../systems/choreography'
import { store } from '../systems/save'

const metals: Record<number, string> = {
  4: '#73fff1',
  7: '#ffbb46',
  16: '#49ebff',
  19: '#ff6125',
  22: '#a7dbff',
  25: '#da83ff',
  31: '#ff652e',
}
export function release(p: Pen, a: Arena, e: Enemy, id: number, s: Stance, active: boolean) {
  const g = p.g,
    still = store.data.settings.reduce
  const moves = moveSet(a.theme, e.variant),
    slot = Math.max(0, e.pattern) % 3,
    move = moves[slot]
  const c = biomes[a.theme].colors[2]
  const theta = Math.atan2(Math.sin(e.angle), Math.cos(e.angle) * e.facing)
  const time = e.warn > 0 ? -e.warn : 1.15 - e.sequence
  const wind = Math.min(1, Math.max(0, 1 + time / 0.7))
  const fade = Math.max(0, 1 - time / 0.45)
  const power = active ? (time < 0 ? wind : fade) : 0
  if (metals[id]) {
    const cut = move === 'blades' || move === 'rotate'
    const accent = metals[id]
    const arc = id === 22 ? -1 : 1
    const angle = cut
      ? time < 0
        ? -1.6 * Math.sin(wind * Math.PI) * arc
        : 1.32 * arc * Math.sin(Math.min(1, time / 0.45) * Math.PI)
      : s.twist * 0.7
    const x = 6 + s.lean * 0.23,
      y = 8 - s.rise * 0.8
    const lift = power * (cut ? 6 : 3)
    g.save()
    g.translate(x, y - lift)
    g.rotate(0.82 * (1 - power) + theta * power + angle)
    const length = id === 4 || id === 25 ? 28 : id === 7 ? 16 : 21
    p.line(-7, -1, length, -1, '#170e2b', 3)
    p.line(-6, 0, 2, 0, '#bc7041')
    p.line(2, -4, 2, 4, '#ffcf66', 2)
    const spear = id === 4 || id === 25
    const base = spear ? length - 9 : 3
    for (let i = base; i <= length; i++) {
      const t = (i - base) / (length - base)
      const offset = id === 7 || id === 19 ? -Math.round(t * t * 6) : 0
      const w = Math.round((spear ? 3 * Math.sin(Math.PI * t) : id === 19 ? 4 : 2) * (1 - t ** 5))
      p.r(i, offset - w, 1, w * 2 + 1, accent)
      p.r(i, offset - w, 1, 1, '#fff6cd')
      if (w >= 2) p.r(i, offset, 1, 1, '#534364')
    }
    p.star(2, 0, 1, '#ffffcc')
    if (cut && active && time >= 0 && time < 0.22 && !still) {
      for (let j = 1; j < 15; j++) {
        const a = -arc * j * 0.03
        p.r(length * Math.cos(a), length * Math.sin(a), 1, 2, accent + 'ca')
      }
    }
    g.restore()
  }
  if (!active) return
  const breath = breathBoss(a.theme, e.variant) && slot === (moves[0] === 'burrow' ? 1 : 0)
  if (breath && time < 0.32 && time > -0.4) {
    // The breath hazard and both jaws share one world-space anchor, including when facing left.
    const m = jawPoint(e, a.theme)
    const x = (m.x - e.x) * e.facing,
      y = m.y - e.y + 12
    const open = time < 0 ? wind ** 4 : Math.min(1, (0.32 - time) * 14)
    const flame = a.theme === 6 || a.theme === 10 ? '#ff8836' : c
    g.save()
    g.translate(x, y)
    g.rotate(theta)
    const gap = Math.round(open * 3)
    for (let j = 0; j < 7; j++) {
      const h = Math.round((gap * j) / 6)
      p.r(j - 5, -h, 1, h * 2 + 1, '#42152a')
      p.r(j - 5, -h - 1, 1, 1, flame)
      p.r(j - 5, h + 1, 1, 1, '#f3bc70')
      if (j % 3 === 0 && h > 1) p.r(j - 5, -h, 1, 2, '#fff5cd')
    }
    if (!still) p.glow(2, 0, 1 + open * 4, flame + '99')
    g.restore()
    return
  }
  if (still || breath) return
  if (time < 0) {
    const x = 15 + s.lean * 0.23,
      y = 4 - s.rise * 0.8
    p.glow(x, y, 3 + wind * 5, c + '99')
    for (let k = 0; k < 4; k++) {
      const angle = k * 1.57 + wind * 5,
        r = 3 + 12 * (1 - wind)
      p.star(x + r * Math.cos(angle), y + r * Math.sin(angle), 1, c)
    }
  } else {
    // Echoes match bossAI's staggered volleys, rather than playing throughout recovery.
    for (let j = 0; j < 3; j++) {
      if (!(
        move === 'wind' ||
        move === 'rotate' ||
        (slot === 1 && e.phase === 2) ||
        (slot === 2 && j === 1)
      ))
        continue
      const age = time - (0.15 + j * 0.32)
      if (age < 0 || age > 0.14) continue
      p.star(13 * Math.cos(theta), 12 + 13 * Math.sin(theta), Math.round(4 * (1 - age / 0.14)), c)
    }
  }
}
