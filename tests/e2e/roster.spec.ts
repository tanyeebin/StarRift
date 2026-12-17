import { test, expect } from '@playwright/test'
import { writeFileSync } from 'node:fs'
import { heroes } from '../../src/data/heroes'
import { arms } from '../../src/data/weapons'
test('依次出战 11 名成员，返回后清理场景与存档', async ({ page, browser }) => {
  test.setTimeout(90000)
  const samples = [],
    errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  const click = async (name: string) => page.getByRole('button', { name, exact: true }).click()
  const cdp = await page.context().newCDPSession(page)
  const retained = []
  await page.goto('/')
  for (const [id, h] of Object.entries(heroes)) {
    if (id !== 'knight') {
      await click('游戏设置')
      await click('重置存档')
      await click('确认重置')
      await click('返回')
    }
    await click('开始旅程')
    if (id !== 'knight') {
      await page.getByText(/角色台/).click()
      await click(h.name + ' · 2 金')
      await click('解锁并出战')
    }
    await click('指定种子')
    await page.getByLabel('种子', { exact: true }).fill('92')
    await click('出发')
    await page.locator('article').filter({ hasText: '护盾 +4' }).getByRole('button').click()
    await expect(page.locator('.hud').first()).toContainText(h.name)
    await expect(page.locator('.vitals')).toContainText(h.hp + ' / ' + h.hp)
    await expect(page.locator('.vitals')).toContainText(h.mp + ' / ' + h.mp)
    if (h.start) await expect(page.locator('.chosen')).toContainText(arms[h.start].name)
    else await expect(page.locator('.equip[data-grade="1"]')).toHaveCount(2)
    await page.keyboard.press('Escape')
    await click('放弃本局')
    await click('确认放弃')
    await click('回到星港')
    await expect(page.locator('canvas')).toHaveCount(1)
    await click('返回标题')
    await expect(page.getByText('开始旅程')).toBeVisible()
    samples.push(
      await page.evaluate(() => {
        const s = JSON.parse(localStorage.getItem('star-rift.save.v1')!)
        if (s.runInProgress || s.topRuns.length || s.prepBuffId || s.prepWeaponId)
          throw Error('回港状态错误')
        return {
          hero: s.selectedCharacterId,
          heap: (performance as any).memory?.usedJSHeapSize,
          nodes: document.getElementsByTagName('*').length,
        }
      }),
    )
    if (samples.length === 1 || samples.length % 2 === 1) {
      // Compare retained objects after collection separately from raw, fluctuating heap measurements.
      await cdp.send('HeapProfiler.collectGarbage')
      const { usedSize } = await cdp.send('Runtime.getHeapUsage')
      const { nodes, jsEventListeners } = await cdp.send('Memory.getDOMCounters')
      retained.push({ round: samples.length, usedSize, nodes, jsEventListeners })
    }
  }
  await cdp.detach()
  expect(errors).toEqual([])
  writeFileSync(
    'artifacts/' + (process.env.PREVIEW ? 'prod' : 'dev') + '-roster.json',
    JSON.stringify({ chrome: browser.version(), samples, retained, errors }, null, 2),
  )
})
