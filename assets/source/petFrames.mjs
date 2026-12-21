// Expand the shipped 32px poses on a padded canvas. Even steps and skill
// accents stay byte-identical to the original, including transparent pixels.
import fs from 'node:fs'
import { PNG } from 'pngjs'
const src = PNG.sync.read(fs.readFileSync('public/assets/pets15.png'))
const size = 40
const atlas = new PNG({ width: size * 44, height: size * 12 })
const anchors = [0, 2, 4, 6, 9, 12, 14, 18]
// Eye centres on the original neutral poses, lid colour, local fur colour.
const lids = [
  [[24, 17], [29, 17], '582111', 'ffb43b'],
  [[21, 12], [27, 12], '452420', 'ffdda1'],
  [[16, 15], [23, 15], '39234c', 'ffeac3'],
  [[23, 14], null, '490f22', 'ce311e'],
  [[22, 18], [27, 18], '683552', 'fff5f6'],
  [[17, 17], [22, 17], '2e1539', '793055'],
  [[16, 15], [22, 15], '4349a3', 'd7ffff'],
  [[18, 21], [24, 21], '663351', 'fff5ed'],
  [[18, 13], [22, 13], '42394d', '82736b'],
  [[24, 13], null, '2a2b6a', 'c5eeff'],
  [[17, 18], null, 'f49afa', '582163'],
  [[21, 14], null, '7e371c', 'ffcc31'],
]
// Each row specifies which contour moves in the passing, lift and landing poses.
const motion = [
  ['paw', 12, 18, 22],
  ['paw', 13, 16, 22],
  ['wing', 13, 25, 17],
  ['sail', 15, 24, 18],
  ['fan', 15, 17, 22],
  ['wing', 13, 24, 16],
  ['wisp', 12, 25, 16],
  ['ear', 15, 23, 16],
  ['fist', 13, 23, 17],
  ['sail', 15, 24, 18],
  ['wing', 11, 22, 17],
  ['plume', 14, 22, 15],
]
const { round } = Math
for (let row = 0; row < 12; row++) {
  const [type, left, right, hinge] = motion[row]
  const [eye, other, ink, fur] = lids[row]
  for (let frame = 0; frame < 44; frame++) {
    const index = anchors.indexOf(frame)
    const put = (x, y, c) => {
      if (x >= -4 && x < 36 && y >= -4 && y < 36)
        atlas.data.writeUInt32BE(c, 4 * ((row * size + 4 + y) * atlas.width + frame * size + 4 + x))
    }
    const get = (key, x, y) =>
      x < 0 || x >= 32 || y < 0 || y >= 32
        ? 0
        : src.data.readUInt32BE(4 * ((row * 32 + y) * 256 + key * 32 + x))
    if (index >= 0) {
      PNG.bitblt(src, atlas, index * 32, row * 32, 32, 32, frame * size + 4, row * size + 4, 32, 32)
      continue
    }
    const walk = frame < 8,
      skill = frame >= 8 && frame < 20,
      rest = frame >= 28 && frame < 36,
      cheer = frame >= 36
    const i = walk ? (frame - 1) / 2 : skill ? frame - 8 : (frame - 20) % 8
    const air = ['wing', 'sail', 'wisp', 'plume'].includes(type)
    let key = 0,
      lift = 0,
      sweep = 0,
      stride = 0,
      nod = 0,
      lean = 0
    if (walk) {
      key = [0, 1, 2, 3][i]
      lift = air ? [1, 1, -1, 0][i] : [1, 2, -2, -1][i]
      sweep = [-2, -3, 3, 2][i]
      stride = [2, 1, -2, -1][i]
      nod = [-1, 0, 1, 0][i]
    } else if (skill) {
      key = [0, 4, 4, 5, 5, 5, 6, 6, 6, 7, 7, 0][i]
      lift = [-1, 0, 1, -1, 0, 2, 0, 1, 0, 1, 0, 0][i]
      sweep = [1, 0, -2, -3, 0, 3, 0, -2, 2, 2, 0, -1][i]
      lean = [-1, 0, 1, -1, 0, 1, 0, -1, -2, -1, 0, 0][i]
      stride = [-1, 0, 2, 2, 0, 3, 0, 1, -1, -1, 0, 1][i]
      nod = [1, 0, -1, -1, 0, 1, 0, -1, 1, 1, 0, 0][i]
    } else if (cheer) {
      key = [0, 1, 2, 2, 2, 1, 0, 0][i]
      lift = [-1, 1, 3, 4, 3, 2, -1, 0][i]
      sweep = [2, -1, -2, 0, 2, 3, 1, -1][i]
      stride = [-1, 1, 2, 3, 1, -1, -2, 0][i]
      nod = [1, 0, -1, 0, 1, 1, 0, 0][i]
    } else {
      lift = rest
        ? [0, 0, 0, 1, 1, 1, 0, 0][i] - 2
        : air
          ? [0, 1, 2, 2, 1, 0, -1, -1][i]
          : [0, 0, 1, 1, 1, 0, 0, 0][i]
      sweep = rest ? [1, 2, 3, 2, 1, 0, -1, 0][i] : [0, -1, -2, -1, 1, 2, 3, 1][i]
      nod = rest ? [1, 1, 0, 0, 1, 2, 2, 1][i] : [0, 0, -1, -1, 0, 1, 1, 1][i]
    }
    const close = key === 0 && (rest || frame === 25 || frame === 42)
    // Use nearest whole texels. Keep the face, collar, horns and eyes together.
    for (let y = -3; y <= 34; y++)
      for (let x = -3; x <= 34; x++) {
        let dx = 0,
          dy = 0
        const l = Math.max(0, Math.min(1, (left - x) / 10)),
          r = Math.max(0, Math.min(1, (x - right) / 7))
        const head =
          Math.min(1, Math.max(0, (x - left + 2) / 6)) * Math.min(1, Math.max(0, (hinge - y + 4) / 6))
        const feet = Math.max(0, Math.min(1, (y - 21) / 6))
        if (type === 'wing') {
          dy = sweep * (l + r)
          dx = (r - l) * Math.abs(sweep) * 0.4
        } else if (type === 'wisp') {
          dy = sweep * (l - r)
          dx = -stride * l
        } else if (type === 'sail' || type === 'plume') {
          dy = sweep * l * (y > 21 ? -0.52 : 1) + nod * head
          dx = -stride * l * 0.6
        } else if (type === 'fist') {
          dy = sweep * (l - r) + nod * head
          dx = stride * (r - l) * 0.7
        } else {
          const ear = type === 'ear' ? Math.max(0, (16 - y) / 9) : 0
          dy = sweep * l * (type === 'fan' ? (y - 16) / 12 : 1) + nod * head
          dx = ear * sweep + (type === 'fan' ? l * sweep * 0.55 : 0)
          if (type === 'ear') dy += Math.abs(ear * sweep) * 0.5
        }
        if (!air) {
          dx += feet * stride * (x >= 16 ? 1 : -1)
          dy += feet * (rest ? -1 : walk ? Math.sign(stride) * (x >= 16 ? 1 : -1) : 0)
          if (rest) dy += Math.max(0, Math.min(1, (22 - y) / 10)) * 1
        }
        const u = x - round(dx),
          v = y - round(dy)
        let pixel = get(key, u, v)
        if (!pixel) continue
        if (close) {
          for (const pt of [eye, other]) {
            if (!pt) continue
            const span = row === 10 ? 4 : row === 2 ? 2 : 1
            const a = u - pt[0],
              b = v - pt[1]
            if (Math.abs(a) <= span && Math.abs(b) <= (row === 10 ? 4 : 2)) {
              const line = b === (Math.abs(a) === span ? 0 : 1)
              pixel = parseInt((line ? ink : fur) + 'ff', 16)
            }
          }
        }
        put(x + lean, y - lift, pixel)
      }
  }
}
fs.writeFileSync('public/assets/pets16.png', PNG.sync.write(atlas))
