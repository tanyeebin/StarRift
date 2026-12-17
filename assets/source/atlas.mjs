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
const palettes = ['7dbe4c', '48c2ca', 'edac50', 'b575e7', 'a1b547', 'e7a04b', 'dc5738', '82dfe9', '9c92f1']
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
function monster({ row, f, rect: r, disc: d, line: l, dot }, boss) {
  const i = boss ? row : Math.floor(row / 3),
    j = boss ? 1 : row % 3,
    size = boss ? 48 : 24,
    x = size / 2,
    y = (boss ? 26 : 13) + [0, 1, 0, -1][f % 4] + (f % 18 > 13 ? ((f % 18) - 13) * 2 : 0),
    s = boss ? 2 : 1
  const k = f % 18,
    c = k === 12 ? 'fff6de' : palettes[i],
    h = tone(c, 65),
    b = tone(c, -58),
    z = f >= 18 ? 'ff4f37' : gold
  const w = (j === 2 ? 8 : 6) * s,
    v = (j === 0 ? 5 : 6) * s
  if (k === 17) {
    for (let q = -3; q <= 3; q++) r(x + q * 3, y - 1 - ((q * q) % 5), 2, 2, c)
    return
  }
  for (const sign of [-1, 1]) {
    const step = k >= 4 && k < 8 ? (k % 2 ? 1 : -1) * sign : 0
    r(x + sign * (w - 2 * s) - 2 * s, y + v - s + step, 4 * s, 3 * s, ink)
    if ([1, 2, 5].includes(i))
      for (let t = 0; t < 3; t++) l(x, y + 1, x + sign * (w + 3 * s), y + (t - 1) * 4 * s + step, c, s)
    if (i === 3 || i === 8 || (i === 5 && j === 0)) {
      l(x + sign * 3 * s, y, x + sign * 10 * s, y - 6 * s + step, h, 2 * s)
      l(x + sign * 10 * s, y - 6 * s + step, x + sign * 9 * s, y - s, b, s)
    }
    if (j === 2 || boss) {
      d(x + sign * (w + 1), y + 2 * s, 3 * s, 4 * s, ink)
      d(x + sign * (w + 1), y + s, 2 * s, 3 * s, b)
    }
  }
  if (i === 5) {
    r(x - w, y - v, 2 * w, 2 * v, ink)
    r(x - w + s, y - v + s, 2 * w - 2 * s, 2 * v - 2 * s, c)
    r(x - 2 * s, y - v - 2 * s, 4 * s, 2 * s, b)
  } else {
    d(x, y, w + s, v + s, ink)
    d(x, y, w, v, c)
    d(x, y + 2 * s, w - s, v - 2 * s, b)
    d(x - 2 * s, y - 3 * s, 2 * s, s, h)
  }
  for (const sign of [-1, 1]) {
    if (i === 0 || i === 4) {
      l(x + sign * 2 * s, y - v + 1, x + sign * 5 * s, y - v - 4 * s, h, s)
      d(x + sign * 4 * s, y - v - 2 * s, 2 * s, s, c)
    }
    if (i === 1 || i === 2 || i === 6 || i === 7)
      l(x + sign * 4 * s, y - v + 2 * s, x + sign * 6 * s, y - v - 3 * s, h, 2 * s)
    if (j === 1 || boss) {
      d(x + sign * 4 * s, y - v + 1, 2 * s, s, z)
    }
    if (boss) {
      const u = x + sign * 8 * s
      if (i === 1) {
        d(u, y - 8, 6, 7, c)
        r(u - 1, y - 15, 3, 7, ink)
      } else if (i === 0 || i === 4) {
        for (let t = 0; t < 4; t++) d(u + sign * (t % 2) * 3, y - 12 + t * 3, 4, 4, t % 2 ? h : b)
      } else {
        l(u, y - 4, u - sign * (i % 4), y - 18, h, 3)
        l(u, y - 6, u + sign * 4, y - 13, z, 2)
      }
    }
  }
  if (j === 2 || boss) {
    r(x - 3 * s, y - v - 2 * s, 6 * s, 3 * s, h)
    r(x - s, y - v - 4 * s, 2 * s, 5 * s, z)
  }
  r(x - w + s, y - s, 2 * w - s, 4 * s, ink)
  for (const sign of [-1, 1]) r(x + sign * 2 * s - s, y, 2 * s, 2 * s, k >= 8 && k < 12 ? white : z)
  if (k >= 8 && k < 12) r(x - 2 * s, y + 3 * s, 4 * s, 2 * s, 'ff3928')
  if (boss) {
    // 各位面首领的冠饰、外肢与轮廓
    for (const s of [-1, 1]) {
      if (i === 0) {
        for (let q = 0; q < 3; q++) {
          l(x + s * (q * 3 + 2), y + 5, x + s * (q * 6 + 5), y + 16, '653732', 3)
          l(x + s * (q * 3 + 2), y + 5, x + s * (q * 6 + 5), y + 16, 'b08148')
        }
        d(x + s * 9, y - 15, 9, 7, '23533c')
        d(x + s * 8, y - 16, 8, 5, c)
        d(x + s * 6, y - 18, 4, 2, h)
        l(x + s * 9, y - 10, x + s * 6, y - 3, '704732', 3)
      }
      if (i === 1) {
        l(x + s * 10, y + 6, x + s * 19, y + 12, c, 3)
        d(x + s * 7, y - 10, 5, 5, ink)
        d(x + s * 7, y - 10, 3, 3, white)
        d(x + s * 7, y - 9, 2, 2, ink)
      }
      if (i === 2) {
        for (let j = 0; j < 8; j++) r(x + s * (j + 3), y - 18 + j * 2, 4, 3, j % 2 ? teal : gold)
        l(x + s * 6, y + 8, x + s * 17, y + 15, gold, 3)
      }
      if (i === 3) {
        for (let j = 0; j < 20; j++)
          r(x + s * 15 - Math.floor(j / 5), y - 19 + j, 2 + Math.floor(j / 3), 1, j % 4 ? b : h)
        l(x, y + 19, x + s * 10, y + 7, h, 2)
      }
      if (i === 4) {
        d(x + s * 7, y - 13, 13, 7, '5f234d')
        d(x + s * 7, y - 15, 12, 5, 'cd5571')
        d(x + s * 9, y - 16, 3, 2, white)
        for (let j = 0; j < 4; j++)
          l(x + s * (2 + j * 3), y + 6, x + s * (1 + j * 4), y + 14 - (j % 2) * 3, c, 2)
      }
      if (i === 5) {
        d(x + s * 15, y + 4, 7, 8, ink)
        d(x + s * 15, y + 4, 6, 6, metal)
        d(x + s * 15, y + 4, 4, 4, b)
        r(x + s * 15 - 1, y, 2, 6, white)
        l(x + s * 15, y + 4, x + s * 18, y + 5, red, 2)
      }
      if (i === 6) {
        r(x + s * 14 - 6, y - 10, 12, 21, '392739')
        r(x + s * 14 - 5, y - 8, 10, 8, '78443e')
        r(x + s * 14 - 5, y, 10, 3, c)
        for (let j = 0; j < 3; j++) l(x + s * 14 + j * 3 - 4, y + 6, x + s * 14 + j * 3 - 4, y + 14, red, 2)
      }
      if (i === 7) {
        for (let j = 1; j < 5; j++) {
          l(x + s * 4, y + 6, x + s * (j * 3 + 6), y + 15 - j, h, 2)
          l(x + s * j * 4, y - 7, x + s * (j * 4 + 2), y - 21 + j * 2, h, 3)
        }
      }
      if (i === 8) {
        for (let j = 0; j < 4; j++)
          l(x + s * 8, y + 6 - j * 3, x + s * 20, y - 4 - j * 4, j % 2 ? white : metal, 2)
        l(x + s * 15, y + 8, x + s * 18, y + 14, z, 2)
        l(x + s * 18, y + 14, x + s * 11, y + 17, z, 2)
      }
    }
    d(x, y + 8, 4, 4, ink)
    d(x, y + 8, 2, 3, z)
    if (f >= 18) for (let t = 0; t < 5; t++) l(7 + t * 8, 9, 8 + t * 8, (t + f) % 5, red, 2)
  }
}
sheet(
  'enemies/foes',
  24,
  names.flatMap((n) => [0, 1, 2].map((i) => n + i)),
  18,
  (a) => monster(a, false),
)
sheet('bosses/lords', 48, names, 36, (a) => monster(a, true))
sheet('weapons/gear', 24, Object.keys(arms), 1, (a) => weaponArt(a, tone, arms[a.id]))
const itemIds = [...readFileSync('src/data/items.ts', 'utf8').matchAll(/item\(\s*'([a-z_]+)'/g)].map(
  (m) => m[1],
)
sheet('items/supplies', 24, itemIds, 1, ({ row: i, rect: r, disc: d, line: l }) => {
  const c = [red, '579efc', teal, gold, red, '7667ed', 'ff76a3', teal, ...dye, 'ffce59'][i]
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
