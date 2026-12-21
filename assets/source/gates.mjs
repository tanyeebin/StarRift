import { blank, pack, read, save } from './sampling.mjs'
const src = read('assets/source/gate17.png')
// Ignore faint matte pixels outside the painted arch before area sampling.
for (let i = 3; i < src.data.length; i += 4) if (src.data[i] < 244) src.data[i] = 0
const atlas = blank(12 * 56, 36)
const xs = [0, 446, 889, 1333, 1774],
  ys = [0, 292, 585, 887]
for (let k = 0; k < 12; k++) {
  const x = k % 4,
    y = Math.floor(k / 4)
  let l = src.width,
    r = 0,
    t = src.height,
    b = 0
  for (let j = ys[y]; j < ys[y + 1]; j++)
    for (let i = xs[x]; i < xs[x + 1]; i++) {
      if (src.data[4 * (j * src.width + i) + 3] < 175) continue
      l = Math.min(l, i)
      r = Math.max(r, i)
      t = Math.min(t, j)
      b = Math.max(b, j)
    }
  pack(src, atlas, l, t, r - l + 1, b - t + 1, k * 56, 0, 56, 36)
}
save('gates17', atlas)
