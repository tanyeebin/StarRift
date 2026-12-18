// Pack the three transparent concept sheets into individual pixel sprites.
// Row-specific gutters follow the overlap of silhouettes in the atlas grid.
import { PNG } from 'pngjs'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
const out = 'public/assets/portraits/'
mkdirSync(out, { recursive: true })
const names = [
  'knight',
  'elf',
  'sage',
  'angel',
  'demon',
  'hunter',
  'berserker',
  'guard',
  'werewolf',
  'vampire',
  'weapon_master',
  'dealer',
]
const centers = [192, 560, 928, 1328, 184, 552, 936, 1336, 200, 560, 960, 1336]
for (let i = 0; i < 3; i++) {
  const src = PNG.sync.read(readFileSync('assets/source/journey' + (i + 1) + '.png'))
  if (src.width !== 1536 || src.height !== 1024 || src.data[3]) throw Error('Unexpected sheet geometry')
  for (let j = 0; j < 4; j++) {
    const n = i * 4 + j,
      dst = new PNG({ width: 168, height: 384 })
    for (let y = 0; y < 384; y++)
      for (let x = 0; x < 168; x++) {
        const X = centers[n] + Math.floor(((x - 84) * 8) / 3),
          Y = Math.floor((y * 8) / 3)
        const edges = [
          [0, 371, Y < 656 ? 747 : Y < 760 ? 730 : 686, Y < 247 ? 1166 : 1118, 1536],
          [0, 360, 749, Y < 565 ? 1155 : 1127, 1536],
          [0, Y < 693 ? 393 : 374, 758, Y < 438 ? 1169 : 1140, 1536],
        ][i]
        if (X < edges[j] || X >= edges[j + 1]) continue
        const idx = (y * 168 + x) * 4
        let a = 0,
          r = 0,
          g = 0,
          b = 0
        for (let dy = 0; dy < 3; dy++)
          for (let dx = 0; dx < 3; dx++) {
            const off = ((Y + dy) * src.width + X + dx) * 4,
              opacity = src.data[off + 3]
            if (X + dx >= edges[j + 1]) continue
            r += src.data[off] * opacity
            g += src.data[off + 1] * opacity
            b += src.data[off + 2] * opacity
            a += opacity
          }
        if (a < 1080) continue
        const quant = (v) => Math.min(255, Math.round(v / a / 8) * 8)
        dst.data.set([quant(r), quant(g), quant(b), 255], idx)
      }
    // Reject detached flecks at the gutters, preserving jewellery and the central silhouette.
    const seen = new Set()
    for (let k = 0; k < 168 * 384; k++) {
      if (seen.has(k) || !dst.data[k * 4 + 3]) continue
      const component = [k]
      seen.add(k)
      for (const pixel of component) {
        for (const delta of [-169, -168, -167, -1, 1, 167, 168, 169]) {
          const q = pixel + delta
          if (!seen.has(q) && dst.data[q * 4 + 3] && Math.abs((q % 168) - (pixel % 168)) <= 1) {
            seen.add(q)
            component.push(q)
          }
        }
      }
      if (component.length < 80 && component.every((q) => Math.abs((q % 168) - 84) > 55))
        for (const q of component) dst.data.fill(0, q * 4, q * 4 + 4)
    }
    writeFileSync(out + names[n] + '.png', PNG.sync.write(dst))
  }
}
