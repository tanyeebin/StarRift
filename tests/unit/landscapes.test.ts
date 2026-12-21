import { expect, it } from 'vitest'
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { biomes } from '../../src/data/biomes'
const { PNG } = createRequire(import.meta.url)('pngjs')

it('33 张战场没有重复，活动区为亮色预警保留明暗差', () => {
  const atlas = PNG.sync.read(readFileSync('public/assets/lands16.png'))
  expect([atlas.width, atlas.height]).toEqual([1440, 2460])
  const unique = new Set<string>()
  for (const [row, theme] of biomes.entries()) {
    for (let col = 0; col < 3; col++) {
      const tile = new PNG({ width: 320, height: 176 })
      PNG.bitblt(atlas, tile, 480 * col + 80, 220 * row + 23, 320, 176, 0, 0)
      unique.add(createHash('sha256').update(tile.data).digest('hex'))
      let peak = 0,
        opaque = 0
      for (let i = 0; i < tile.data.length; i += 4) {
        const p = tile.data
        peak = Math.max(peak, 0.25 * p[i] + 0.65 * p[i + 1] + 0.1 * p[i + 2])
        if (p[i + 3] === 255) opaque++
      }
      expect(opaque, theme.name).toBe(320 * 176)
      expect(peak, theme.name).toBeLessThan(155)
    }
  }
  expect(unique.size).toBe(33)
})
