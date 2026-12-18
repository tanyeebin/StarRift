import { monster } from './bestiary.mjs'
import { weaponArt } from './arsenal.mjs'
import { partyArt } from './party.mjs'
// 原创逐像素图集。运行 npm.cmd run assets 重建；逻辑命中框独立于帧边界。
import { PNG } from 'pngjs'
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { heroes } from '../../src/data/heroes.ts'
import { arms } from '../../src/data/weapons.ts'
const manifest = {}
const ink = '12152b',
  white = 'fff1c7',
  gold = 'ffb457',
  metal = '8cb2ce',
  red = 'ef4555',
  teal = '52e6d1'
const dye = [
  '9dbad2',
  '61d57d',
  '927df2',
  'fff1bc',
  'cd4563',
  '52bda0',
  'f06545',
  '6697ba',
  'a899a5',
  '99316d',
  'ffb45c',
]
const names = ['forest', 'sea', 'desert', 'cave', 'swamp', 'machine', 'lava', 'ice', 'storm']
function tone(c, v) {
  return c
    .match(/../g)
    .map((x) =>
      Math.min(255, Math.max(0, parseInt(x, 16) + v))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')
}
function sheet(file, size, keys, cols, draw) {
  const png = new PNG({ width: size * cols, height: size * keys.length })
  keys.forEach((id, row) => {
    for (let f = 0; f < cols; f++) {
      function dot(x, y, c) {
        x = Math.round(x)
        y = Math.round(y)
        if (x <= 0 || x >= size - 1 || y <= 0 || y >= size - 1) return
        const i = 4 * ((row * size + y) * png.width + f * size + x),
          n = parseInt(c, 16)
        png.data[i] = n >> 16
        png.data[i + 1] = (n >> 8) & 255
        png.data[i + 2] = n & 255
        png.data[i + 3] = 255
      }
      function rect(x, y, w, h, c) {
        for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) dot(x + i, y + j, c)
      }
      function disc(x, y, w, h, c) {
        for (let j = -h; j <= h; j++)
          for (let i = -w; i <= w; i++) if ((i / w) ** 2 + (j / h) ** 2 <= 1.08) dot(x + i, y + j, c)
      }
      function line(x, y, u, v, c, l = 1) {
        const n = Math.max(Math.abs(x - u), Math.abs(y - v), 1)
        for (let k = 0; k <= n; k++) rect(x + ((u - x) * k) / n, y + ((v - y) * k) / n, l, l, c)
      }
      const painted = []
      draw({ f, row, id, dot, rect, disc, line })
      if (file === 'weapons/gear') {
        const offset = row * size
        const alpha = (x, y) => png.data[(x + (offset + y) * png.width) * 4 + 3]
        for (let y = 1; y < size - 1; y++)
          for (let x = 1; x < size - 1; x++) {
            if (!alpha(x, y) && (alpha(x - 1, y) || alpha(x + 1, y) || alpha(x, y - 1) || alpha(x, y + 1)))
              painted.push([x, y])
          }
        for (const [x, y] of painted) dot(x, y, ink)
      }
    }
  })
  const path = 'public/assets/sprites/' + file + '.png'
  mkdirSync(path.slice(0, path.lastIndexOf('/')), { recursive: true })
  const bytes = PNG.sync.write(png)
  const verify = PNG.sync.read(bytes)
  if (verify.width !== cols * size || verify.height !== keys.length * size) throw Error(file)
  writeFileSync(path, bytes)
  manifest[file] = { size, keys, cols }
}
sheet('characters/party', 24, Object.keys(heroes), 54, (a) => partyArt(a, tone))
sheet(
  'enemies/foes',
  24,
  names.flatMap((n) => [0, 1, 2].map((i) => n + i)),
  18,
  (a) => monster(a, false),
)
sheet('bosses/lords', 64, names, 52, (a) => monster(a, true))
sheet('weapons/gear', 24, Object.keys(arms), 1, (a) => weaponArt(a, tone, arms[a.id]))
const itemIds = [...readFileSync('src/data/items.ts', 'utf8').matchAll(/item\(\s*'([a-z_]+)'/g)].map(
  (m) => m[1],
)
sheet('items/supplies', 24, itemIds, 1, ({ row: i, rect: r, disc: d, line: l }) => {
  const c = [red, '579efc', teal, gold, red, '7667ed', 'ff76a3', teal, ...dye, 'ffce59'][i]
  if (i >= 20) {
    const j = i - 20,
      b = ['f69295', '629eff', 'ffc353', 'c28af5', 'e43b45', '7cfcc7', 'fe812e', 'aed5fc', 'f0a4ff'][j]
    if (j === 2 || j === 3) {
      for (let k = 0; k < 5; k++) l(6, 5 + k * 3, 18, j === 2 ? 3 + k * 3 : 17 - k * 3, b, 2)
      r(4, 3, 16, 2, gold)
      r(4, 19, 16, 2, gold)
    } else if ([5, 6].includes(j)) {
      d(12, 14, 7, 6, b)
      r(9, 4, 6, 9, b)
      r(8, 3, 8, 3, gold)
      l(7, 13, 17, 13, white)
    } else {
      for (let k = -7; k <= 7; k++) {
        const w = Math.round((8 - Math.abs(k)) * (j === 7 ? 0.68 : 1))
        r(12 - w, 12 + k, w * 2 + 1, 1, k < 2 ? b : metal)
      }
      l(6, 12, 12, 5, white)
      l(12, 5, 16, 12, gold)
    }
    for (let k = 0; k < (j % 3) + 1; k++) r(10 + k * 3, 10, 1, 4, white)
    return
  }
  if (i === 17) {
    d(12, 12, 7, 9, white)
    d(10, 9, 3, 3, 'fffef3')
    return
  }
  if (i === 16) {
    l(4, 20, 13, 10, metal, 3)
    d(14, 9, 7, 7, ink)
    d(14, 9, 5, 5, '595877')
    return
  }
  if (i === 10) {
    l(5, 20, 14, 9, white, 2)
    d(14, 9, 7, 7, 'eb4877')
    d(14, 9, 5, 5, white)
    d(14, 9, 4, 4, 'f07498')
    r(12, 8, 4, 2, white)
    return
  }
  if (i === 18) {
    for (const x of [3, 16]) r(x, 8, 5, 9, teal)
    d(12, 12, 6, 6, 'f25f94')
    for (let j = 0; j < 3; j++) l(7 + j * 3, 16, 11 + j * 3, 9, dye[j], 2)
    return
  }
  if (i === 19) {
    for (let k = 0; k < 5; k++)
      l(11, 11, 11 + 8 * Math.cos(k * 1.256 - 1.57), 11 + 8 * Math.sin(k * 1.256 - 1.57), dye[k], 3)
    d(12, 12, 4, 4, gold)
    return
  }
  d(12, 14, 7, 7, ink)
  d(12, 14, 6, 6, metal)
  r(9, 5, 7, 8, metal)
  r(9, 3, 7, 3, 'c88352')
  r(8, 6, 9, 2, white)
  d(12, 15, 5, 4, c)
  r(8, 12, 9, 4, c)
  r(8, 11, 2, 4, white)
  r(12, 14, 1, 3, white)
  r(11, 15, 3, 1, white)
  if (i >= 4) {
    r(7, 6, 11, 2, gold)
    r(11, 3, 3, 4, c)
  }
})
const symbols = [
  'life',
  'mana',
  'armor',
  'attack',
  'def',
  'coins',
  'speed',
  'rapid',
  'recover',
  'gift',
  'burn',
  'freeze',
  'numb',
  'root',
  'bleed',
  'slow',
  'hide',
]
sheet('ui/symbols', 24, symbols, 1, ({ row: i, rect: r, disc: d, line: l }) => {
  const c = [
    red,
    '49a9ff',
    teal,
    gold,
    metal,
    'ffcf49',
    '75db9d',
    'ec8f50',
    'e48dbe',
    'ceb6fc',
    red,
    'a8eaff',
    'ecd074',
    '64a259',
    red,
    '549cd6',
    '9864db',
  ][i]
  d(12, 12, 10, 10, ink)
  d(12, 12, 9, 9, tone(c, -77))
  if (i === 0) {
    d(9, 10, 4, 4, c)
    d(15, 10, 4, 4, c)
    for (let k = 0; k < 6; k++) r(6 + k, 13 + k, 13 - 2 * k, 1, c)
  }
  if (i === 1 || i === 10 || i === 14) {
    for (let j = 0; j < 9; j++) {
      const w = Math.ceil(j / 2)
      r(12 - w, 4 + j, 2 * w + 1, 1, c)
    }
    d(12, 13, 5, 5, c)
    r(10, 13, 2, 3, white)
    if (i === 10) r(12, 9, 2, 8, gold)
    if (i === 14) r(5, 7, 2, 5, red)
  }
  if (i === 2 || i === 4) {
    r(6, 6, 13, 7, c)
    for (let k = 0; k < 6; k++) r(6 + k, 13 + k, 13 - k * 2, 1, c)
    if (i === 4) r(11, 6, 3, 11, white)
  }
  if (i === 3) {
    l(6, 17, 17, 6, c, 2)
    l(7, 12, 12, 17, white, 2)
  }
  if (i === 5) {
    d(12, 12, 6, 7, c)
    r(11, 8, 2, 8, white)
  }
  if (i === 6 || i === 7) {
    for (const x of [5, 11]) {
      l(x, 6, x + 5, 11, c, 2)
      l(x, 17, x + 5, 12, c, 2)
    }
    if (i === 7) r(8, 11, 9, 2, white)
  }
  if (i === 8) {
    r(5, 10, 14, 4, c)
    r(10, 5, 4, 14, c)
  }
  if (i === 9) {
    r(6, 10, 13, 8, c)
    r(5, 8, 15, 3, white)
    r(11, 6, 3, 12, gold)
  }
  if (i === 11 || i === 12 || i === 13 || i >= 15) {
    for (let j = 0; j < 6; j++)
      l(12, 12, 12 + 7 * Math.sin(i + j * 1.047), 12 + 7 * Math.cos(i + j * 1.047), c, 2)
    d(12, 12, (i % 4) + 1, 2, white)
  }
})
writeFileSync('public/assets/manifest.json', JSON.stringify(manifest, null, 2))
console.log(Object.entries(manifest).map(([k, v]) => [k, v.keys.length, v.cols]))
