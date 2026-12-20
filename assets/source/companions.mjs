import fs from 'node:fs'
import { PNG } from 'pngjs'
const read = (name) => PNG.sync.read(fs.readFileSync('assets/source/' + name + '15.png'))
const save = (name, img) => fs.writeFileSync('public/assets/' + name + '15.png', PNG.sync.write(img))
const scene = read('loading'),
  sky = new PNG({ width: 768, height: 432 })
for (let y = 0; y < 432; y++)
  for (let x = 0; x < 768; x++) {
    const i =
      4 *
      (Math.floor(((y + 0.5) * scene.height) / 432) * scene.width +
        Math.floor(((x + 0.5) * scene.width) / 768))
    for (let c = 0; c < 3; c++) sky.data[4 * (768 * y + x) + c] = scene.data[i + c] & 248
    sky.data[4 * (768 * y + x) + 3] = 255
  }
save('loading', sky)
const src = read('pets'),
  out = new PNG({ width: 256, height: 384 })
const rows = [0, 141, 273, 416, 547, 699, 822, 935, 1062, 1180, 1288, 1410, 1536]
for (let row = 0; row < 12; row++)
  for (let col = 0; col < 8; col++) {
    const cx = [68, 196, 326, 451, 574, 698, 830, 957][col],
      cy = (rows[row] + rows[row + 1]) / 2
    for (let y = 0; y < 32; y++)
      for (let x = 0; x < 32; x++) {
        const u = cx + (x - 16) * 4,
          v = Math.floor(cy) + (y - 16) * 4
        const q = 4 * ((row * 32 + y) * 256 + col * 32 + x)
        let n = 0,
          r = 0,
          g = 0,
          b = 0
        for (let j = 0; j < 4; j++)
          for (let i = 0; i < 4; i++) {
            if (v + j < rows[row] || v + j >= rows[row + 1]) continue
            const a = 4 * ((v + j) * 1024 + u + i)
            if (src.data[a + 3] < 116) continue
            n++
            r += src.data[a]
            g += src.data[a + 1]
            b += src.data[a + 2]
          }
        if (n >= 7) {
          for (const [i, t] of [r, g, b].entries())
            out.data[q + i] = Math.max(0, Math.min(255, (t / n - 120) * 1.23 + 120))
          out.data[q + 3] = 255
        }
      }
  }
save('pets', out)
