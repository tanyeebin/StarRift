import fs from 'node:fs'
import { PNG } from 'pngjs'
for (const [key, n] of [
  ['hall13', 0],
  ['friends13', 5],
]) {
  const s = PNG.sync.read(fs.readFileSync('assets/source/' + key + '.png'))
  const d = new PNG({ width: n ? 320 : 960, height: n ? 320 : 540 })
  for (let y = 0; y < d.height; y++)
    for (let x = 0; x < d.width; x++) {
      const row = y >> 6,
        col = x >> 6,
        b = [5, 260, 499, 740, 976, 1240]
      const u = n ? col * 251 + 4 + (((x % 64) + 0.5) * 242) / 64 : ((x + 0.5) * s.width) / 960
      const v = n ? b[row] + (((y % 64) + 0.5) * (b[row + 1] - b[row])) / 64 : ((y + 0.5) * s.height) / 540
      let i = 4 * ((v | 0) * s.width + (u | 0)),
        j = 4 * (y * d.width + x)
      if (!n || s.data[i + 3] > 110) {
        d.data.writeUInt32LE(s.data.readUInt32LE(i), j)
        d.data[j + 3] = 255
      }
    }
  fs.writeFileSync('public/assets/' + key + '.png', PNG.sync.write(d))
}
const src = PNG.sync.read(fs.readFileSync('assets/source/finery13.png')),
  out = new PNG({ width: 288, height: 288 })
const ys = [1, 211, 420, 627, 832, 1038, 1254]
for (let i = 0; i < 36; i++)
  for (let y = 0; y < 46; y++)
    for (let x = 0; x < 46; x++) {
      const r = Math.floor(i / 6),
        c = i % 6,
        u = c * 209 + 4 + Math.floor(((x + 0.5) * 201) / 46),
        v = ys[r] + 3 + Math.floor(((y + 0.5) * (ys[r + 1] - ys[r] - 6)) / 46)
      const o = (v * 1254 + u) * 4,
        j = ((r * 48 + 1 + y) * 288 + c * 48 + x + 1) * 4
      if (src.data[o + 3] > 140) {
        out.data.writeUInt32LE(src.data.readUInt32LE(o), j)
        out.data[j + 3] = 255
      }
    }
fs.writeFileSync('public/assets/finery13.png', PNG.sync.write(out))
const m = PNG.sync.read(fs.readFileSync('assets/source/midas13.png')),
  d = new PNG({ width: 384, height: 384 })
for (let i = 0; i < 16; i++)
  for (let y = 0; y < 94; y++)
    for (let x = 0; x < 94; x++) {
      const r = i >> 2,
        c = i % 4,
        u = Math.floor(c * 313.5 + 4 + (x * 305) / 94),
        v = Math.floor([269, 605, 906, 1224][r] - ((94 - y) * 305) / 94)
      if (v < 0) continue
      const o = 4 * (v * m.width + u),
        j = 4 * ((r * 96 + y) * 384 + c * 96 + x)
      if (m.data[o + 3] > 115) {
        d.data.writeUInt32LE(m.data.readUInt32LE(o), j)
        d.data[j + 3] = 255
      }
    }
fs.writeFileSync('public/assets/midas13.png', PNG.sync.write(d))
const relics = new PNG({ width: 24, height: 120 })
const grid = [
  [
    '.....g....g..g',
    '....gyggggyyg',
    '....gyyyyyygggggg',
    '...gywrrrryyyyyyyggg',
    'ggggywwwwwwwwwwwwwwwyg',
    'ggggywwwwwwwwwwwwwwwyg',
    '...gywrrrryyyyyyyggg',
    '....gyyyyyygggggg',
    '....gyggggyyg',
    '.....g....g..g',
  ],
  [
    '...yy.....gg',
    '..gvvyggggvvgggggggggg',
    'ggvwwvvvvvvvvvvvvvvvvvg',
    'gygwwwwwwwwwwwwwwwwwwyg',
    'ggvvvgggyyygggggggggggg',
    '..gvygg....g',
    '..gvvg',
    '..gyyg',
    '..ggg',
  ],
  [
    '................c..cc',
    '...............cvccc',
    '..............cvvvg.cc',
    '.............gvcwwccc',
    'yyyygggggyyygcwwwwgggg',
    '.............gvcwwccc',
    '..............cvvvg.cc',
    '...............cvccc',
    '................c..cc',
  ],
  [
    '...............y....y',
    '..............gyg..gy',
    '.............gyyyyyyg',
    '............gyrrryywwy',
    'gggygyyyygggyrwwryyyyg',
    '............gyrrryywwy',
    '.............gyyyyyyg',
    '..............gyg..gy',
    '...............y....y',
  ],
  [
    '....yyyyyyyyyyyyy',
    '....ywwwwwwwwwwwy',
    '....yyyyyyyyyyyyy',
    '.....yvvvvvvvvvy',
    '.....yvcwwwccvvy',
    '.....yvccvcvcvvy',
    '.....yvvcccvcvvy',
    '.....yvvvvvvvvvy',
    '....yyyyyyyyyyyyy',
    '....ywwwwwwwwwwwy',
    '....yyyyyyyyyyyyy',
  ],
]
grid.forEach((rows, k) =>
  rows.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (c === '.') return
      const i = 4 * ((k * 24 + 7 + y) * 24 + x)
      relics.data.writeUInt32BE(
        ({ g: 0x63274e, y: 0xffbf2c, w: 0xfffce5, r: 0xff4930, v: 0x6638bf, c: 0x2ceeff }[c] * 256 +
          255) >>>
          0,
        i,
      )
    }),
  ),
)
fs.writeFileSync('public/assets/relics13.png', PNG.sync.write(relics))
