import { gates } from './guild'
import { exits } from '../world/map'
import type { Pen } from './pixel'

// Frames follow the room the player stands in. Destination type remains hidden
// until discovered, except for the existing elite and boss danger warning.
const venueFrames = [11, 1, 2, 7, 8, 0, 6, 9, 11]
const stone = [
  '#607047',
  '#336987',
  '#ad7137',
  '#704792',
  '#595733',
  '#805639',
  '#633b38',
  '#6ba2c1',
  '#604593',
  '#c59f6b',
  '#67313a',
  '#794732',
]

export function door(p: Pen, i: number, locked: boolean, danger = false, theme = 0, venue = -1, time = 0) {
  const k = venueFrames[venue] ?? theme,
    g = p.g,
    { x, y } = exits[i]
  const side = i % 2 !== 0,
    direction = i === 1 ? 1 : -1
  const u = side ? x + direction * 32 : x,
    v = side ? y : i === 0 ? 39 : 231
  const pulse = Math.sin(time * 3)
  g.save()
  g.translate(u, v)
  // Leave the small north-west obstacle clear in rooms with a wayside stall.
  if (i === 0) g.scale(0.8, 0.8)
  p.oval(0, 12, 31, 7, '#10091d54')
  // Side passages bridge the space between the arena and the painted walls.
  if (side) {
    g.save()
    g.scale(direction, 1)
    for (let j = 0; j < 4; j++) {
      const a = -38 + 4 * j
      p.r(a, -10 + j, 5, 26 - j, '#190f2180')
      p.r(a, -10 + j, 4, 24 - j, stone[k])
      p.r(a, -10 + j, 1, 23 - j, '#ffe4a653')
      p.r(a + 3, -9 + j, 1, 23 - j, '#190f2159')
      p.r(a, 3 + (j % 2) * 4, 4, 1, '#23152b70')
    }
    g.restore()
  } else if (i === 0) {
    for (let j = 0; j < 3; j++) {
      p.r(-15 - j, 12 + j * 3, 30 + j * 2, 4, '#190f21ab')
      p.r(-14 - j, 12 + j * 3, 28 + j * 2, 2, stone[k])
      p.r(-14 - j, 12 + j * 3, 28 + j * 2, 1, '#ffe4a659')
    }
  }
  // Dark passage behind the transparent arch, visible even over a bright wall.
  p.oval(0, 5, 13, 10, '#100e20')
  g.drawImage(gates, k * 56, 0, 56, 36, -28, -18, 56, 36)
  if (locked) {
    for (let j = -9; j <= 9; j += 3) {
      const top = -5 + Math.floor((j * j) / 16)
      p.r(j - 1, top, 3, 13 - top, '#140f21')
      p.r(j, top, 1, 12 - top, '#998489')
    }
    for (const y of [2, 9]) {
      p.r(-11, y, 23, 3, '#23182c')
      p.r(-11, y, 23, 1, '#8a6651')
    }
    p.oval(0, 5, 5, 5, '#271524')
    p.oval(0, 5, 4, 4, '#ad4c37')
    p.r(-2, 4, 5, 3, '#ffe5ae')
    p.r(-1, 2, 3, 2, '#ffe5ae')
    p.r(0, 3, 1, 3, '#6f2331')
  } else {
    const light = danger ? '#ff7144' : '#62efd8'
    p.glow(0, 5, 12 + pulse * 2, light + '6a')
    g.translate(0, 5)
    g.rotate((i * Math.PI) / 2)
    const dy = Math.round(pulse)
    for (const sign of [-1, 1]) {
      p.line(0, dy - 3, sign * 4, dy + 1, '#131327', 3)
      p.line(0, dy - 3, sign * 4, dy + 1, light, 2)
      p.line(0, dy - 3, sign * 3, dy, '#fff6d4')
      if (danger) p.line(0, dy + 1, sign * 4, dy + 5, light, 2)
    }
  }
  g.restore()
}
