import fs from 'node:fs'
import { PNG } from 'pngjs'
const src = PNG.sync.read(fs.readFileSync('assets/source/wayside.png'))
const out = new PNG({ width: 160, height: 88 })
for (let y = 0; y < 88; y++)
  for (let x = 0; x < 160; x++) {
    const k = x < 80 ? 0 : 1,
      u = ((x % 80) + 0.5) / 80,
      v = (y + 0.5) / 88
    const sx = Math.floor(src.width * (k ? 0.551 + 0.449 * u : 0.425 * u)),
      sy = Math.floor(v * src.height)
    const z = 4 * (x + y * 160)
    let sum = [0, 0, 0],
      n = 0
    for (let a = -3; a <= 3; a++)
      for (let b = -3; b <= 3; b++) {
        const i = 4 * ((sy + a) * src.width + sx + b)
        if (src.data[i + 3] > 128) {
          n++
          for (let j = 0; j < 3; j++) sum[j] += src.data[i + j]
        }
      }
    if (n >= 24) {
      for (let j = 0; j < 3; j++) out.data[z + j] = Math.min(255, Math.round(sum[j] / n / 8) * 8)
      out.data[z + 3] = 255
    }
  }
fs.writeFileSync('public/assets/wayside.png', PNG.sync.write(out))
import { newDesigns } from '../../src/data/heirlooms.ts'
const sheet = new PNG({ width: 24, height: 24 * (5 + newDesigns.length) })
PNG.bitblt(PNG.sync.read(fs.readFileSync('public/assets/relics13.png')), sheet, 0, 0, 24, 120, 0, 0)
newDesigns.forEach(({ kind, tint, index }, j) => {
  const o = (j + 5) * 24,
    ink = '170f29',
    white = 'fff9de',
    gold = 'ffbe54',
    low = '443361',
    mid = '996238'
  function dot(x, y, c) {
    if (x >= 0 && x < 24 && y >= 0 && y < 24)
      sheet.data.writeUInt32BE(parseInt(c + 'ff', 16), 4 * ((o + y) * 24 + x))
  }
  function rect(x, y, w, h, c) {
    for (let u = 0; u < w; u++) for (let v = 0; v < h; v++) dot(x + u, y + v, c)
  }
  function gem(x, y, r) {
    for (let a = -r; a <= r; a++)
      for (let b = -r; b <= r; b++)
        if (Math.abs(a) + Math.abs(b) <= r)
          dot(x + a, y + b, Math.abs(a) + Math.abs(b) === r ? gold : b < 0 ? white : tint)
  }
  rect(2, 11, 16, 3, low)
  rect(2, 11, 16, 1, mid)
  for (let k = 2; k < 10; k += 3) rect(k, 11, 1, 3, gold)
  const v = index % 3
  if (kind === 'staff') {
    gem(17, 12, 4)
    for (const d of [-1, 1])
      for (let i = 0; i < 6; i++)
        rect(12 + i, 12 + d * (2 + Math.round(Math.sin(i * 0.45) * 3)), 2, 1, i < 3 ? gold : tint)
  }
  if (kind === 'sword') {
    rect(7, 7, 2, 11, gold)
    for (let i = 0; i < 14; i++) {
      let h = i > 10 ? 13 - i : 2
      rect(i + 9, 12 - h, 1, 2 * h, low)
      rect(i + 9, 12 - h, 1, h, tint)
      dot(i + 9, 12 - h, white)
    }
    gem(8, 12, 2)
  }
  if (kind === 'hammer') {
    rect(13, 6, 8, 13, low)
    for (const d of [-1, 1])
      for (let i = 0; i < 9; i++) {
        rect(i + 13, 12 + d * (4 + Math.floor(i / 3)), 1, 2, tint)
        dot(i + 13, 12 + d * (5 + Math.floor(i / 3)), white)
      }
    gem(16, 12, 3)
  }
  if (kind === 'bow') {
    rect(7, 3, 1, 19, mid)
    for (let i = -9; i <= 9; i++) {
      let x = 8 + Math.round(Math.cos(i * 0.17) * (7 + v))
      rect(x, 12 + i, 3, 1, tint)
      dot(x, 12 + i, gold)
    }
    rect(13, 12, 9, 1, white)
    gem(20, 12, 2)
  }
  if (kind === 'gun') {
    rect(5, 9, 15, 6, low)
    rect(8, 8, 9, 2, gold)
    rect(5, 15, 4, 4, mid)
    rect(20, 10, 3, 4, gold)
    rect(9, 11, 13, 2, tint)
    gem(8, 11, 2)
  }
  if (kind === 'fist') {
    rect(6, 7, 10, 11, low)
    for (let i = 0; i < 3; i++) {
      rect(12, 8 + i * 4, 10 - i, 2, tint)
      rect(15, 8 + i * 4, 7 - i, 1, white)
    }
    gem(9, 12, 4)
  }
  for (let i = 0; i <= v; i++) dot(4 + i * 2, 10, tint)
  for (let y = 1; y < 23; y++)
    for (let x = 1; x < 23; x++) {
      const z = 4 * ((y + o) * 24 + x)
      if (sheet.data[z + 3] && sheet.data[z] !== 23)
        for (const d of [-96, 96, -4, 4])
          if (!sheet.data[z + d + 3]) sheet.data.writeUInt32BE(0x170f29ff, z + d)
    }
})
fs.writeFileSync('public/assets/heirlooms.png', PNG.sync.write(sheet))
