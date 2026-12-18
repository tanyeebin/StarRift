import { motionFrame } from '../systems/choreography'
import type { Arena, Enemy } from '../systems/arena'
import { defeatDuration } from '../data/balance'
import { store } from '../systems/save'
import type { Pen } from './pixel'
import { biomes } from '../data/biomes'
const plates = new Map<number, HTMLImageElement>()
export async function loadCourt() {
  await Promise.all(
    [0, 1, 2].map(async (i) => {
      const img = new Image()
      img.src = import.meta.env.BASE_URL + 'assets/motion' + i + '.png?v=9'
      await img.decode()
      plates.set(1000 + i, img)
    }),
  )
  await Promise.all(
    [24, 36, 52, 192].map(async (n) => {
      const img = new Image()
      img.src = import.meta.env.BASE_URL + 'assets/court' + n + '.png?v=8'
      await img.decode()
      plates.set(n, img)
    }),
  )
}
export function medallion(k: number, v: number, phase: number) {
  const id = k * 3 + v
  return (
    '<aside class="sovereign phase' +
    phase +
    '" aria-hidden="true"><div style="background-position:' +
    (id % 6) * 20 +
    '% ' +
    Math.floor(id / 6) * 12.5 +
    '%;background-image:url(' +
    import.meta.env.BASE_URL +
    'assets/court192.png?v=8)"></div></aside>'
  )
}
export function court(p: Pen, a: Arena, e: Enemy) {
  const k = a.theme,
    boss = e.boss,
    captain = e.mode === 'captain' && k < 9
  if (!boss && !captain && e.variant !== 3) return false
  const id = boss ? k * 3 + e.variant : captain ? 33 + k : 42 + k
  const size = boss ? 52 : captain ? 36 : 24,
    img = plates.get(size)
  if (!img) return false
  const g = p.g,
    still = store.data.settings.reduce,
    t = still ? 0 : a.time,
    c = biomes[k].colors[2]
  const x = Math.round(e.x),
    y = Math.round(e.y - (boss ? 7 : captain ? 6 : 4))
  const dying = Math.min(1, e.death / defeatDuration(boss))
  const sx = (id % 6) * size,
    sy = Math.floor(id / 6) * size,
    half = size / 2
  const surge = e.sequence > 0.85 ? (e.sequence - 0.85) / 0.3 : 0
  const float = (boss && e.variant === 2) || (e.variant === 2 && captain)
  const step = Math.sin(t * (float ? 4 : 7) + id)
  g.save()
  g.translate(x, y)
  if (e.hp > 0 && (e.phase === 2 || (captain && e.variant === 2))) {
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const h = half * 0.65 + i * 2 + Math.sin(t * 5 + i) * 2
        const x = side * (half - 5 + i * 2)
        p.line(x, 4, x + side * 5, -h, c + '88', 2)
        p.line(x + side * 5, -h, x + side * 8, 0, '#ffe69b')
      }
    }
    p.star(0, -half, 3, '#ffcf69')
  }
  if (!boss && !still) {
    g.translate(
      Math.round(surge * Math.cos(e.angle) * 5),
      Math.round(step * (float ? 3 : 1) + surge * Math.sin(e.angle) * 4 + (e.warn > 0 ? 2 : 0)),
    )
    if (e.flash > 0) g.translate(-2, 0)
  }
  const animate = () => {
    if (!boss) {
      g.drawImage(img, sx, sy, size, size, -half, -half, size, size)
      return
    }
    const frame = motionFrame(e, a.time)
    const atlas = plates.get(1000 + Math.floor(id / 11))!
    g.save()
    g.scale(e.facing, 1)
    if (e.hp <= 0) g.globalAlpha = 1 - dying
    g.drawImage(
      atlas,
      (frame % 24) * 64,
      ((id % 11) * 3 + Math.floor(frame / 24)) * 64,
      64,
      64,
      -32,
      -32,
      64,
      64,
    )
    g.restore()
    if (e.rebirth > 0 || (e.reborn && e.hp > 0)) {
      for (let j = 0; j < 8; j++)
        p.star(Math.cos(j * 0.785 + t) * 20, Math.sin(j * 0.785 + t) * 6 + 16, 1, '#ff7052')
    }
  }
  if (boss && e.hp <= 0) animate()
  else if (e.hp <= 0) {
    g.globalAlpha = 1 - dying
    for (let j = 0; j < size; j += 4) {
      const off = still ? 0 : Math.round(Math.sin(j * 13 + id) * dying * 21)
      g.drawImage(img, sx, sy + j, size, 4, -half + off, -half + j + Math.round(dying * 6), size, 4)
    }
  } else {
    animate()
    if (boss && e.sequence > 0.68 && !still) {
      // Release follows the direction locked during the telegraph.
      const u = (1.15 - e.sequence) / 0.47
      g.save()
      g.rotate(e.angle)
      g.globalAlpha = Math.max(0, 1 - u * u)
      if (e.variant === 1) {
        // A paired crescent for humanoid bosses.
        for (const side of [-1, 1])
          for (let j = 0; j < 56; j++) {
            const a = side * ((j / 55) * 1.75 - 0.7 + u * 0.78),
              r = 24 + u * 13,
              h = Math.sin((j * Math.PI) / 55) * 6
            p.line(Math.cos(a) * (r - h), Math.sin(a) * (r - h), Math.cos(a) * r, Math.sin(a) * r, c, 2)
            p.r(Math.cos(a) * r, Math.sin(a) * r, 2, 2, '#fff5ca')
          }
      } else if (e.variant === 2) {
        // Feather and scale streamers peel off in opposing spirals.
        for (const side of [-1, 1])
          for (let i = 0; i < 36; i++) {
            const a = side * (i * 0.09 - u * 5),
              r = 21 + i * 0.28 + u * 6
            const x = Math.cos(a) * r,
              y = Math.sin(a) * r
            p.line(x, y, x + Math.cos(a + side) * i * 0.21, y + Math.sin(a + side) * i * 0.21, c, 2)
            if (i % 4 === 0) p.star(x, y, 1)
          }
      } else {
        for (let i = 0; i < 16; i++) {
          const a = (i * Math.PI) / 8,
            r = 18 + u * 20,
            h = 5 + (i % 3) * 4
          p.line(Math.cos(a) * r, Math.sin(a) * r, Math.cos(a) * (r + h), Math.sin(a) * (r + h), c, 2)
          p.star(Math.cos(a) * (r + h), Math.sin(a) * (r + h), 1)
        }
      }
      g.restore()
    }
    if (e.warn > 0) {
      const q = half * 0.85
      for (let i = 0; i < 6; i++) {
        const theta = i * 1.047 + t * 4
        p.star(Math.cos(theta) * q, Math.sin(theta) * q, 1, c)
      }
      p.glow(Math.cos(e.angle) * half, Math.sin(e.angle) * half, 10, c + 'cc')
    }
    if (e.effects.burn) p.star(-7, -7, 3, '#ff7934')
    if (e.effects.freeze || e.effects.slow || e.effects.frost) p.glow(0, 0, size, '#82eaffaa')
    if (e.effects.root) p.r(-8, 5, 16, 2, '#ba86ff')
    if (e.effects.bleed) p.r(6, -11, 2, 4, '#ff3251')
  }
  g.restore()
  return true
}
