import { read, save, blank, pack } from './sampling.mjs'
const portrait = blank(200, 384)
pack(read('assets/source/veil16.png'), portrait, 112, 0, 800, 1536, 0, 0, 200, 384)
save('veil16', portrait)
const rooms = read('assets/source/rooms16.png'),
  out = blank(1440, 900)
for (let i = 0; i < 9; i++) {
  const x = i % 3,
    y = Math.floor(i / 3)
  pack(rooms, out, 512 * x + 6, Math.round((1024 * y) / 3) + 5, 500, 331, 480 * x, 240 * y, 480, 240)
}
const chests = read('assets/source/chests16.png')
const cuts = [0, 360, 718, 1066, 1416, 1774]
for (let i = 0; i < 5; i++)
  for (let j = 0; j < 2; j++)
    pack(
      chests,
      out,
      cuts[i],
      j ? 449 : 35,
      cuts[i + 1] - cuts[i],
      j ? 431 : 366,
      i * 80,
      720 + 90 * j,
      80,
      j ? 90 : 76,
    )
const edge = [
  [40, 237],
  [57, 233],
  [57, 208],
  [65, 207],
  [117, 183],
  [124, 173],
  [132, 181],
  [186, 207],
  [193, 200],
  [198, 220],
  [209, 239],
  [207, 251],
  [198, 255],
  [218, 270],
  [216, 295],
  [204, 303],
  [199, 317],
  [193, 317],
  [193, 326],
  [81, 326],
  [78, 316],
  [48, 316],
  [41, 310],
  [33, 308],
  [32, 274],
]
function canopy(x, y) {
  let inside = false
  edge.forEach(([a, b], i) => {
    const [c, d] = edge[(i + 1) % edge.length]
    if (b > y !== d > y && x < a + ((y - b) * (c - a)) / (d - b)) inside = !inside
  })
  return inside
}
pack(read('public/assets/hall13.png'), out, 32, 172, 188, 156, 400, 720, 94, 78, canopy)
// Prop cells have uneven gutters. Align each to its baseline in both sizes.
const props = read('assets/source/props16.png')
const rows = [0, 395, 789, 1254],
  cols = [0, 418, 831, 1254]
for (let k = 0; k < 9; k++) {
  const i = k % 3,
    j = Math.floor(k / 3)
  for (const size of [40, 20])
    pack(
      props,
      out,
      cols[i],
      rows[j],
      cols[i + 1] - cols[i],
      rows[j + 1] - rows[j],
      500 + 40 * k,
      size === 40 ? 720 : 760,
      size,
      size,
    )
}
save('interiors16', out)
