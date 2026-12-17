import { test, expect } from '@playwright/test'
import { writeFileSync } from 'node:fs'
test('隔离压力采样、暂停与房间清理', async ({ page, browser }) => {
  test.skip(!!process.env.PREVIEW, '仅隔离模式')
  const start = Date.now()
  await page.goto('/?train')
  await page.getByText('开始旅程').click()
  await page.getByText('进入裂隙').click()
  await page.getByText('选择 1').click()
  const loading = Date.now() - start
  const perf = await page.evaluate(async () => {
    const a = (window as any).riftLab,
      frames: number[] = [],
      heap: number[] = [],
      peak = { bullets: 0, fx: 0 }
    const start = performance.now()
    let t = 0
    for (let n = 0; n < 12; n++) {
      a.enter(
        a.rooms.findIndex((r: any) => r.kind === 'elite'),
        2,
      )
      a.buffs.rainbow_star = 45
      const e = a.enemies[0]
      for (let j = 0; j < 260; j++)
        a.bullets.push({
          x: 240,
          y: 136,
          source: e,
          dir: (Math.PI * 2 * j) / 260,
          speed: 95,
          damage: 1,
          life: 1.3,
          hits: new Set(),
          aux: false,
          proc: { heal: 0 },
        })
      for (let j = 0; j < 250; j++)
        a.effect({ x: 100 + (j % 30) * 9, y: 60 + (j % 14) * 11 }, 'burst', '#ffda95', 8, 0.22)
      const now = performance.now()
      while (performance.now() - now < 450) {
        await new Promise(requestAnimationFrame)
        peak.bullets = Math.max(peak.bullets, a.bullets.length)
        peak.fx = Math.max(peak.fx, a.effects.length)
        if (t) frames.push(performance.now() - t)
        t = performance.now()
      }
      a.enter(0, -1)
      if (a.enemies.length + a.effects.length + a.bullets.length + a.dangers.length)
        throw Error('切换后存在残留实体')
      heap.push((performance as any).memory?.usedJSHeapSize || 0)
    }
    return {
      peak,
      heap,
      ms: Math.round(performance.now() - start),
      fps: Math.round((frames.length * 1000) / (performance.now() - start)),
      p95ms: frames.sort((a, b) => a - b)[Math.floor(frames.length * 0.95)],
    }
  })
  expect(perf.peak.fx).toBeLessThanOrEqual(180)
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  await expect(page.getByRole('heading', { name: '暂停' })).toBeVisible()
  await page.getByText('继续战斗').click()
  writeFileSync(
    'artifacts/stress.json',
    JSON.stringify({ chrome: browser.version(), loading, ...perf }, null, 2),
  )
})
