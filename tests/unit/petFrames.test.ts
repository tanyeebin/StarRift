import { expect, it } from 'vitest'
import { Arena, controls, mob } from '../../src/systems/arena'
import { petFrame } from '../../src/systems/companions'
import { zoo } from '../../src/data/inn'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
const { PNG } = createRequire(import.meta.url)('pngjs')
it('图集逐行动作完整，各动作内没有空白或重复帧', () => {
  const img = PNG.sync.read(readFileSync('public/assets/pets16.png'))
  expect(img.width).toBe(44 * 40)
  expect(img.height).toBe(40 * Object.keys(zoo).length)
  for (let row = 0; row < 12; row++)
    for (const [start, count] of [
      [0, 8],
      [8, 12],
      [20, 8],
      [28, 8],
      [36, 8],
    ]) {
      const frames = new Set<string>()
      for (let i = start; i < start + count; i++) {
        const tile = new PNG({ width: 40, height: 40 })
        PNG.bitblt(img, tile, i * 40, row * 40, 40, 40, 0, 0)
        expect(tile.data.some((v: number) => v > 0)).toBe(true)
        frames.add(tile.data.toString('base64'))
      }
      expect(frames.size, 'row ' + row + ' start ' + start).toBe(count)
    }
})
it('休息、醒来、技能优先、清场欢呼、切房清理', () => {
  const a = new Arena(7)
  a.companion = 'rabbit'
  a.friend = { x: a.p.x - 26, y: a.p.y + 9 }
  for (let i = 0; i < 200; i++) a.step(controls(), 1 / 60)
  expect(petFrame(a)).toBeGreaterThanOrEqual(28)
  a.locked = true
  a.enemies = [mob(0, 320, 132)]
  a.step(controls(), 1 / 60)
  expect(petFrame(a)).toBeLessThan(28)
  a.step({ ...controls(), dash: true }, 1 / 60)
  a.enemies = []
  a.cleared()
  const frames = new Set<number>()
  for (let i = 0; i < 48; i++) {
    frames.add(petFrame(a))
    a.step(controls(), 1 / 60)
  }
  expect(frames.size).toBe(12)
  a.step(controls(), 1 / 60)
  expect(petFrame(a)).toBeGreaterThanOrEqual(36)
  a.leave()
  expect(petFrame(a)).toBeLessThan(28)
})

it('十二只旅伴的原始 96 帧必须逐像素保留，四周各补四格透明边距', () => {
  const old = PNG.sync.read(readFileSync('public/assets/pets15.png'))
  const current = PNG.sync.read(readFileSync('public/assets/pets16.png'))
  const keys = [0, 2, 4, 6, 9, 12, 14, 18]
  for (let row = 0; row < 12; row++)
    for (const [key, col] of keys.entries()) {
      const original = new PNG({ width: 40, height: 40 }),
        next = new PNG({ width: 40, height: 40 })
      PNG.bitblt(old, original, key * 32, row * 32, 32, 32, 4, 4)
      PNG.bitblt(current, next, col * 40, row * 40, 40, 40, 0, 0)
      expect(next.data.equals(original.data), row + ' / ' + key).toBe(true)
    }
})
