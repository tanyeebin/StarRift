import fs from 'node:fs'
import { PNG } from 'pngjs'
// Atlas rows are in heroes.ts order. Preserve small highlights and reject transparent fringe.
const sheet = new PNG({ width: 96, height: 48 * 11 })
for (const [skin, key] of ['base', 'frost'].entries()) {
  const src = PNG.sync.read(fs.readFileSync('assets/source/chibi-' + key + '.png'))
  const read = (x, y) => 4 * (x + y * src.width)
  for (let i = 0; i < 11; i++) {
    const x0 = (i % 4) * 362,
      y0 = Math.floor(i / 4) * 362
    let left = 362,
      right = 0,
      top = 362,
      bottom = 0
    for (let y = 0; y < 362; y++)
      for (let x = 0; x < 362; x++) {
        if (src.data[read(x + x0, y + y0) + 3] < 180) continue
        left = Math.min(x, left)
        right = Math.max(x, right)
        top = Math.min(y, top)
        bottom = Math.max(y, bottom)
      }
    const h = 44,
      step = (bottom - top + 1) / h
    const mid = Math.round((left + right) / 2) + x0
    for (let y = 0; y < h; y++)
      for (let x = 0; x < 48; x++) {
        const tx = mid + (x - 23.5) * step,
          ty = y0 + top + (y + 0.5) * step
        let weight = 0
        const rgb = [0, 0, 0]
        for (let v = -3; v <= 3; v++)
          for (let u = -3; u <= 3; u++) {
            const X = Math.round(tx + u),
              Y = Math.round(ty + v)
            if (X < x0 || X >= x0 + 362 || Y < y0 || Y >= y0 + 362) continue
            const a = read(X, Y),
              w = (src.data[a + 3] / 255) * (4 - Math.abs(u)) * (4 - Math.abs(v))
            weight += w
            for (let c = 0; c < 3; c++) rgb[c] += w * src.data[a + c]
          }
        if (weight < 117) continue
        const a = ((48 * i + y + 2) * sheet.width + 48 * skin + x) * 4
        for (let c = 0; c < 3; c++)
          sheet.data[a + c] = Math.max(
            8,
            Math.min(255, Math.round(((rgb[c] / weight - 126) * 1.14 + 126) / 10) * 10),
          )
        sheet.data[a + 3] = 255
      }
  }
}
// Eye anchors in local 48px cells. Re-ink lashes, iris lights and cheeks after sampling.
const faces = [
  [27, 14, 32, 26, 16, 32, 0x319aff],
  [29, 14, 34, 27, 17, 32, 0x6bc131],
  [26, 16, 31, 26, 18, 30, 0xe448ba],
  [27, 16, 31, 26, 17, 31, 0x42a6fa],
  [26, 15, 31, 26, 17, 31, 0xff343f],
  [28, 14, 33, 28, 17, 33, 0x6bb934],
  [28, 14, 33, 28, 16, 32, 0xff4231],
  null,
  [31, 11, 0, 31, 11, 0, 0xffbc27],
  [27, 13, 32, 27, 15, 31, 0xe21941],
  [31, 15, 35, 29, 16, 33, 0x26a2ff],
]
for (const [i, face] of faces.entries())
  for (let k = 0; k < 2; k++) {
    const dot = (x, y, rgb) =>
      sheet.data.writeUInt32BE(rgb * 256 + 255, 4 * ((i * 48 + y) * 96 + k * 48 + x))
    if (!face) continue
    const [x, y, b] = face.slice(k * 3, k * 3 + 3),
      ink = 0x201127
    for (const u of [x, b]) {
      if (!u) continue
      const wide = u === x
      dot(u - 1, y, ink)
      dot(u, y, ink)
      dot(u + 1, y, ink)
      dot(u, y + 1, ink)
      dot(u + 1, y + 1, wide ? 0xffffff : face[6])
      dot(u, y + 2, face[6])
      dot(u + 1, y + 2, wide ? face[6] : ink)
      if (wide) {
        dot(u - 1, y + 1, 0xfff6eb)
        dot(u - 1, y + 2, ink)
      }
    }
    if (b) {
      dot(x - 1, y + 3, 0xffb197)
      dot(x + 3, y + 4, 0xc77061)
    }
  }
fs.writeFileSync('public/assets/chibi.png', PNG.sync.write(sheet))
