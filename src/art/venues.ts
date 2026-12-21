import { shrine, tile, interiors, sprite } from './guild'
import { Pen, layer } from './pixel'
import type { Room } from '../world/map'
import type { Run } from '../systems/run'
const dark = '#171428',
  cream = '#fff4cc'
const dyes = [
  '#ce8653',
  '#d4e9ff',
  '#ffbf43',
  '#5df4ff',
  '#ff90db',
  '#c9ffe3',
  '#ff654b',
  '#ffd362',
  '#c998ff',
]
export function venue(r: Room) {
  return r.kind === 'chest' ? r.tier : r.kind === 'event' ? 5 + r.statue : r.kind === 'shop' ? 8 : -1
}
export function merchant(p: Pen, x: number, y: number) {
  sprite(p, 1, x, y, 32)
}
export function barrel(p: Pen, x: number, y: number) {
  p.oval(x, y + 1, 10, 4, dark)
  p.r(x - 8, y - 14, 17, 15, dark)
  for (let j = 0; j < 5; j++)
    p.r(x - 7 + 3 * j, y - 14, 3, 14, ['#66343b', '#bb6940', '#e49956', '#a55939', '#713836'][j])
  for (const i of [-11, -4]) {
    p.r(x - 9, y + i, 19, 3, dark)
    p.r(x - 8, y + i, 17, 2, '#778093')
    p.r(x - 4, y + i, 6, 1, '#d3c8ad')
  }
  p.oval(x, y - 14, 9, 4, dark)
  p.oval(x, y - 14, 8, 3, '#edac66')
  p.oval(x, y - 14, 6, 2, '#904834')
}
export function venueMap(a: Run) {
  const k = venue(a.room),
    p = new Pen(layer())
  p.r(0, 0, 480, 270, dark)
  p.g.drawImage(interiors, (k % 3) * 480, Math.floor(k / 3) * 240, 480, 240, 0, 9, 480, 240)
  p.r(0, 9, 480, 240, k === 2 || k === 5 ? '#25132f41' : '#120f281c')
  for (const b of a.boxes.slice(0, -1)) {
    const x = b.x + b.w / 2,
      y = b.y + b.h
    p.oval(x, y - 2, b.w / 2 + 1, 5, dark + '96')
    const size = b.w < 22 ? 20 : 40
    p.g.save()
    p.g.translate(x, y + 1)
    if (x > 240) p.g.scale(-1, 1)
    p.g.drawImage(
      interiors,
      500 + k * 40,
      size === 40 ? 720 : 760,
      size,
      size,
      -size / 2,
      -size,
      size,
      size,
    )
    p.g.restore()
  }
  return p.g.canvas
}
export function chest(p: Pen, k: number, open: boolean) {
  const w = 42 + 4 * k,
    h = Math.round((w * (open ? 90 : 76)) / 80)
  p.oval(240, 141, w / 2 + 2, 6, '#150c2388')
  p.glow(240, 127, w * 0.8, dyes[k] + '55')
  p.g.drawImage(interiors, k * 80, open ? 810 : 720, 80, open ? 90 : 76, 240 - w / 2, 144 - h, w, h)
}
export function counter(p: Pen, t: number) {
  p.oval(240, 140, 48, 10, '#190e2877')
  p.g.drawImage(interiors, 400, 720, 94, 78, 193, 69, 94, 78)
  merchant(p, 245, 134 + Math.sin(t * 3))
  for (const x of [204, 276]) p.glow(x, 102, 14 + Math.sin(t * 4), '#ffb44070')
}
export function drawVenue(p: Pen, r: Room, t: number, reveal = 0) {
  const k = venue(r)
  if (k < 0) return
  const c = dyes[k]
  if (k === 8) counter(p, t)
  else if (k >= 5) {
    if (r.opened) {
      if (k === 5) {
        for (let j = 0; j < 15; j++) p.r(222 + j, 48, 36 - j * 2, 93, '#fff3ab0c')
        for (const sign of [-1, 1])
          for (let j = 0; j < 8; j++) {
            const x = 240 + sign * (49 - j * 3),
              y = 71 + j * 7 + Math.sin(t * 3) * 3
            p.line(240 + sign * 10, 110 + j * 2, x, y, '#ddb775', 5)
            p.line(241 + sign * 10, 110 + j * 2, x, y, '#fffad4', 3)
          }
      } else {
        const col = k === 6 ? '#ff4055' : '#75faff'
        for (let i = 0; i < 96; i++) {
          const a = (i * Math.PI) / 48 + t
          p.r(240 + 42 * Math.cos(a), 136 + 15 * Math.sin(a), 2, 1, col)
          if (i % 16 === 0)
            p.line(
              240 + 42 * Math.cos(a),
              136 + 15 * Math.sin(a),
              240 + 42 * Math.cos(a + 2.094),
              136 + 15 * Math.sin(a + 2.094),
              col,
            )
        }
      }
    }
    shrine(p, k - 5, t, !r.opened)
  } else {
    chest(p, k, r.opened && reveal < 0.46)
    if (reveal > 0) {
      const u = 1 - reveal / 0.58
      p.glow(240, 119, 16 + u * 34, '#ffda6bb0')
      for (let j = 0; j < 18; j++)
        p.star(240 + Math.sin(j * 2.4) * u * 33, 120 - u * (10 + ((j * 7) % 40)), j % 3, cream)
    }
  }
  for (let i = 0; i < (k === 5 ? 56 : 20); i++) {
    const x = 88 + ((i * 83) % 302) + Math.sin(t + i) * 4,
      y = 215 - ((i * 37 + t * (4 + (i % 6))) % 157)
    if (Math.sin(t * 2 + i * 11) > 0.25) p.star(x, y, Math.sin(t * 2 + i * 11) > 0.9 ? 1 : 0, c)
  }
  if (!r.opened && k !== 8) {
    p.glow(240, 112, 25, c + '64')
    if (k < 5) p.star(245, 111, 2, c)
  }
}
export function portrait(k: number) {
  const p = new Pen(layer(72, 64))
  p.g.translate(-204, -83)
  if (k === 8) {
    p.g.translate(240, 140)
    p.g.scale(2, 2)
    merchant(p, 0, 0)
  } else if (k >= 5) tile(p, k - 2, 240, 141, 58)
  else chest(p, k, true)
  return p.g.canvas.toDataURL()
}
