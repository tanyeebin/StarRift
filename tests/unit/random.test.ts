import { expect, it } from 'vitest'
import { Random } from '../../src/core/random'
it('表现流与掉落流独立', () => {
  const r = new Random(123),
    loot = () => r.fork('loot').shuffle([1, 2, 3, 4, 5])
  const a = loot()
  r.fork('art').next()
  expect(loot()).toEqual(a)
  expect(new Set(a).size).toBe(5)
})
