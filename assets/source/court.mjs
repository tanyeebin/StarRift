import { PNG } from 'pngjs'
import { readFileSync, writeFileSync } from 'node:fs'
// Pack individual transparent cells at portrait and battle resolutions.
const sheets = Array.from({ length: 5 }, (_, i) =>
  PNG.sync.read(readFileSync('assets/source/court' + i + '.png')),
)
for (const size of [192, 52, 36, 24]) {
  const out = new PNG({ width: 6 * size, height: 9 * size })
  for (let id = 0; id < 53; id++) {
    const n = id < 36 ? Math.floor(id / 12) : 3 + Math.floor((id - 36) / 9),
      src = sheets[n],
      cols = n < 3 ? 4 : 3
    const j = id < 36 ? id % 12 : (id - 36) % 9
    const bounds = [
      [0, 336, 676, 1024],
      [0, 341, 651, 1024],
      [0, 329, 676, 1024],
      [0, 400, 826, 1254],
      [0, 390, 790, 1254],
    ][n]
    // Columns follow the transparent gutters, including the wider solar wings.
    const edges = [
      [0, 382, 763, 1152, 1536],
      [0, 384, 763, 1148, 1536],
      [0, 374, 766, 1152, 1536],
      [0, 412, 827, 1254],
      [0, 428, 826, 1254],
    ][n]
    const x0 = edges[j % cols],
      y0 = bounds[Math.floor(j / cols)],
      h = bounds[Math.floor(j / cols) + 1] - y0,
      w = edges[(j % cols) + 1] - x0
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        const step = Math.max(w, h) / (size - 2)
        const X = x0 + w / 2 + (x - size / 2) * step,
          Y = y0 + h / 2 + (y - size / 2) * step
        let r = 0,
          g = 0,
          b = 0,
          a = 0
        for (let i = 0; i < 4; i++)
          for (let l = 0; l < 4; l++) {
            const u = Math.floor(X + (step * (i + 0.5)) / 4),
              v = Math.floor(Y + (step * (l + 0.5)) / 4)
            if (u < x0 || v < y0 || u >= x0 + w || v >= y0 + h) continue
            const k = (u + v * src.width) * 4,
              t = src.data[k + 3]
            if (t < 100) continue
            r += src.data[k] * t
            g += src.data[k + 1] * t
            b += src.data[k + 2] * t
            a += t
          }
        if (a < 1510) continue
        const tint = (v) => Math.min(255, Math.max(0, Math.round(((v / a - 96) * 1.14 + 99) / 8) * 8))
        out.data.set(
          [tint(r), tint(g), tint(b), 255],
          4 * ((id % 6) * size + x + (Math.floor(id / 6) * size + y) * out.width),
        )
      }
  }
  writeFileSync('public/assets/court' + size + '.png', PNG.sync.write(out))
}
