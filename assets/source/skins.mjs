import fs from 'node:fs'
import { PNG } from 'pngjs'
const frost = 'knight elf sage angel demon hunter berserker guard werewolf vampire weapon_master'.split(' ')
const preview = new PNG({ width: 11 * 84, height: 4 * 192 })
for (const i of [0, 1, 2, 4]) {
  const path = 'assets/source/skin' + i + '.png'
  if (!fs.existsSync(path)) throw Error(path)
  const src = PNG.sync.read(fs.readFileSync(path)),
    { width: W, height: H } = src,
    cols = i === 4 ? 4 : 6
  const alpha = (x, y) => src.data[(y * W + x) * 4 + 3]
  const mid = Array.from({ length: Math.floor(H * 0.16) }, (_, j) => Math.floor(0.42 * H) + j).sort(
    (a, b) => count(a) - count(b) || Math.abs(a - H / 2) - Math.abs(b - H / 2),
  )[0]
  function count(y) {
    let n = 0
    for (let x = 0; x < W; x++) n += alpha(x, y) > 100 ? 1 : 0
    return n
  }
  console.log(i, W, H, mid, count(mid))
  for (let row = 0; row < 2; row++) {
    const start = row ? mid : 0,
      end = row ? H : mid
    // Trace the lowest-alpha seam through the gutter, allowing capes to cross grid lines.
    function seam(k) {
      const x0 = Math.round((W * k) / cols)
      if (!k || k === cols) return Array(H).fill(x0)
      let scores = Array(101).fill(0)
      const routes = []
      for (let y = start; y < end; y++) {
        const path = []
        scores = scores.map((_, j) => {
          let best = j
          for (let n = Math.max(0, j - 2); n <= Math.min(100, j + 2); n++)
            if (scores[n] + Math.abs(n - j) < scores[best] + Math.abs(best - j)) best = n
          path.push(best)
          return scores[best] + Math.abs(best - j) + Math.abs(j - 50) * 0.02 + alpha(x0 + j - 50, y)
        })
        routes[y] = path
      }
      let j = scores.indexOf(Math.min(...scores))
      const line = []
      for (let y = end - 1; y >= start; y--) {
        line[y] = x0 + j - 50
        j = routes[y][j]
      }
      return line
    }
    let left = seam(0)
    for (let k = 0; k < cols; k++) {
      const right = seam(k + 1),
        n = (i === 4 ? 36 : i * 12) + row * cols + k
      let l = W,
        r = 0,
        t = H,
        b = 0
      for (let y = start; y < end; y++)
        for (let x = left[y]; x < right[y]; x++)
          if (alpha(x, y) > 150) {
            l = Math.min(l, x)
            r = Math.max(r, x)
            t = Math.min(t, y)
            b = Math.max(b, y)
          }
      if (r - l < (W / cols) * 0.38 || b - t < H * 0.32) throw Error('Bad frame ' + n)
      const dst = new PNG({ width: 168, height: 384 }),
        scale = Math.max((r - l + 1) / 162, (b - t + 1) / 374)
      for (let v = 0; v < 384; v++)
        for (let u = 0; u < 168; u++) {
          const x = Math.round((l + r) / 2 + (u - 84) * scale),
            y = Math.round(b + (v - 378) * scale)
          if (y < t || y > b || x < left[y] || x >= right[y] || alpha(x, y) < 120) continue
          const p = (v * 168 + u) * 4
          for (let c = 0; c < 3; c++) dst.data[p + c] = src.data[(y * W + x) * 4 + c] & 248
          dst.data[p + 3] = 255
        }
      const name = n < 33 ? 'look' + n : 'frost_' + frost[n - 33]
      fs.writeFileSync('public/assets/portraits/' + name + '.png', PNG.sync.write(dst))
      for (let y = 0; y < 192; y++)
        for (let x = 0; x < 84; x++)
          preview.data.writeUInt32BE(
            dst.data.readUInt32BE((y * 336 + x * 2) * 4) || 0x191930ff,
            4 * ((y + Math.floor(n / 11) * 192) * preview.width + x + (n % 11) * 84),
          )
      left = right
    }
  }
}
fs.mkdirSync('artifacts', { recursive: true })
fs.writeFileSync('artifacts/wardrobe19.png', PNG.sync.write(preview))
