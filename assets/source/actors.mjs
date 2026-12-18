// Pack keyed action drawings, keeping the same scale within each set of four poses.
import { PNG } from 'pngjs'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
const size = 80
const atlas = new PNG({ width: size * 16, height: size * 40 })
for (let sheet = 0; sheet < 40; sheet++) {
  const path = 'assets/source/act' + sheet + '.png'
  if (!existsSync(path)) throw Error(path)
  const { width: W, height: H, data } = PNG.sync.read(readFileSync(path))
  const mask = new Uint8Array(W * H)
  const groups = Array.from({ length: 16 }, () => [])
  for (let p = 0; p < W * H; p++) {
    const [r, g, b, a] = data.subarray(p * 4, p * 4 + 4)
    mask[p] = +(a > 120 && !(g > 114 && g > Math.max(r, b) * 1.43 && g - Math.max(r, b) > 47))
  }
  for (let i = 0; i < mask.length; i++) {
    if (mask[i] !== 1) continue
    const pixels = [i]
    mask[i] = 2
    let x0 = W,
      x1 = 0,
      y0 = H,
      y1 = 0
    for (let k = 0; k < pixels.length; k++) {
      const p = pixels[k],
        x = p % W,
        y = Math.floor(p / W)
      x0 = Math.min(x, x0)
      x1 = Math.max(x, x1)
      y0 = Math.min(y, y0)
      y1 = Math.max(y, y1)
      for (const n of [p - W, p + W, x ? p - 1 : -1, x < W - 1 ? p + 1 : -1])
        if (mask[n] === 1) {
          mask[n] = 2
          pixels.push(n)
        }
    }
    if (pixels.length > 45)
      groups[Math.floor(((y0 + y1) * 2) / H) * 4 + Math.floor(((x0 + x1) * 2) / W)].push({
        pixels,
        x0,
        x1,
        y0,
        y1,
      })
  }
  for (let row = 0; row < 4; row++) {
    const figures = groups.slice(row * 4, row * 4 + 4).map((parts) => {
      parts.sort((a, b) => b.pixels.length - a.pixels.length)
      const body = parts[0]
      if (!body || body.x1 - body.x0 > W * 0.32 || body.y1 - body.y0 > H * 0.32) {
        const col = groups.indexOf(parts) % 4
        const xStart = Math.round((col * W) / 4),
          xEnd = Math.round(((col + 1) * W) / 4)
        const yStart = Math.round((row * H) / 4),
          yEnd = Math.round(((row + 1) * H) / 4)
        let x0 = W,
          x1 = 0,
          y0 = H,
          y1 = 0
        const pixels = []
        for (let y = yStart; y < yEnd; y++)
          for (let x = xStart; x < xEnd; x++) {
            if (mask[y * W + x]) {
              pixels.push(y * W + x)
              x0 = Math.min(x, x0)
              x1 = Math.max(x, x1)
              y0 = Math.min(y, y0)
              y1 = Math.max(y, y1)
            }
          }
        if (!pixels.length) throw Error('Missing pose ' + [sheet, row, col])
        console.log('Split touching figures', sheet, row, col)
        return { pixels, x0, x1, y0, y1 }
      }
      const close = parts.filter(
        (b) =>
          b.pixels.length > body.pixels.length * 0.016 &&
          b.x0 < body.x1 + 20 &&
          b.x1 > body.x0 - 20 &&
          b.y0 < body.y1 + 20 &&
          b.y1 > body.y0 - 20,
      )
      return {
        pixels: close.flatMap((b) => b.pixels),
        x0: Math.min(...close.map((b) => b.x0)),
        x1: Math.max(...close.map((b) => b.x1)),
        y0: Math.min(...close.map((b) => b.y0)),
        y1: Math.max(...close.map((b) => b.y1)),
      }
    })
    const scale = 76 / Math.max(...figures.map((f) => (f ? Math.max(f.x1 - f.x0 + 1, f.y1 - f.y0 + 1) : 1)))
    for (let j = 0; j < 4; j++) {
      const f = figures[j]
      if (!f) throw Error('No figure ' + sheet + ' ' + row)
      const center = (f.x1 + f.x0) / 2
      const sums = new Float64Array(size * size * 4)
      for (const p of f.pixels) {
        const x = Math.floor(40 + ((p % W) - center) * scale),
          y = 77 - Math.floor((f.y1 - Math.floor(p / W)) * scale)
        const off = (x + y * size) * 4
        for (let c = 0; c < 3; c++) sums[off + c] += data[p * 4 + c]
        sums[off + 3]++
      }
      for (let k = 0; k < size * size; k++) {
        const n = sums[k * 4 + 3]
        if (n * scale * scale < 0.4) continue
        const off =
          ((sheet * size + Math.floor(k / size)) * atlas.width + (row * 4 + j) * size + (k % size)) * 4
        for (let c = 0; c < 3; c++)
          atlas.data[off + c] = Math.min(
            255,
            Math.max(0, Math.round(((sums[k * 4 + c] / n) * 1.15 - 12) / 4) * 4),
          )
        atlas.data[off + 3] = 255
      }
    }
  }
}
writeFileSync('public/assets/actors.png', PNG.sync.write(atlas))
