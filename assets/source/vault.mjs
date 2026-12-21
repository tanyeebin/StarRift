import { blank, pack, read, save } from './sampling.mjs'
const floor = blank(960, 540)
pack(read('assets/source/vault18.png'), floor, 0, 0, 1672, 941, 0, 0, 960, 540)
save('vault18', floor)
const stair = blank(112, 112)
pack(read('assets/source/stair18.png'), stair, 32, 40, 1160, 1160, 0, 0, 112, 112)
save('stair18', stair)
const src = read('assets/source/forge18.png')
const atlas = blank(48, 48 * 35)
const xs = [0, 220, 428, 624, 840, 1045, 1254],
  ys = [0, 212, 421, 630, 826, 1028, 1254]
for (let i = 0; i < src.data.length; i += 4)
  if (Math.max(...src.data.subarray(i, i + 3)) < 26) src.data[i + 3] = 0
for (let k = 0; k < 35; k++) {
  const x = k % 6,
    y = Math.floor(k / 6)
  pack(src, atlas, xs[x], ys[y], xs[x + 1] - xs[x], ys[y + 1] - ys[y], 0, k * 48, 48, 48)
}
save('forge18', atlas)
