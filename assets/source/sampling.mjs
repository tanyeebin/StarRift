import fs from 'node:fs'
import { PNG } from 'pngjs'
const read = (path) => PNG.sync.read(fs.readFileSync(path))
const save = (name, p) => fs.writeFileSync('public/assets/' + name + '.png', PNG.sync.write(p))
const blank = (width, height) => new PNG({ width, height })
// Area sampling with alpha weighting keeps dark outlines off transparent edges.
function pack(src, out, x, y, w, h, u, v, dw, dh, mask = () => true) {
  for (let j = 0; j < dh; j++)
    for (let i = 0; i < dw; i++) {
      const a = x + (i * w) / dw,
        b = y + (j * h) / dh,
        c = a + w / dw,
        d = b + h / dh
      let r = 0,
        g = 0,
        t = 0,
        alpha = 0
      for (let yy = Math.floor(b); yy < d; yy++)
        for (let xx = Math.floor(a); xx < c; xx++) {
          if (!mask(xx, yy)) continue
          const n = 4 * (xx + yy * src.width),
            m = src.data
          const f =
            m[n + 3] * (Math.min(xx + 1, c) - Math.max(xx, a)) * (Math.min(yy + 1, d) - Math.max(yy, b))
          alpha += f
          r += m[n] * f
          g += m[n + 1] * f
          t += m[n + 2] * f
        }
      if (alpha / ((c - a) * (d - b)) < 105) continue
      const o = 4 * (u + i + (v + j) * out.width)
      out.data.set([r, g, t].map((z) => Math.min(255, Math.round(z / alpha / 6) * 6)).concat(255), o)
    }
}
export { read, save, blank, pack }
