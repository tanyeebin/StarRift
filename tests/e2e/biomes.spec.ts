import { finishRebirth } from './lives'
import { test, expect } from '@playwright/test'
test('九种首领真场景，隔离切换与伤害', async ({ page }) => {
  test.skip(!!process.env.PREVIEW, '仅开发模式')
  test.setTimeout(90000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/?train')
  await page.getByText('开始旅程').click()
  await page.getByText('进入裂隙').click()
  await page.getByText('选择 1').click()
  for (let i = 0; i < 9; i++) {
    await page.evaluate((index) => {
      const a = (window as any).riftLab
      a.theme = index
      a.floor = 1 + Math.floor(index / 3)
      a.themes = ['森林', '海洋', '沙漠', '地底', '沼泽', '机械', '火山', '冰山', '风暴'].slice(
        0,
        index + 1,
      )
      a.enter(0, -1)
    }, i)
    await page.waitForTimeout(350)
    await page.screenshot({ path: 'artifacts/scenery/' + i + '.png' })
    await page.evaluate(
      ({ i, label }) => {
        const a = (window as any).riftLab
        a.theme = i
        a.floor = 1 + Math.floor(i / 3)
        a.themes = [label]
        a.buffs.rainbow_star = 80
        a.beginStage(3)
        const r = a.rooms.find((r: any) => r.kind === 'boss')
        r.cleared = false
        a.enter(r.id, 2)
      },
      { i, label: ['森林', '海洋', '沙漠', '地底', '沼泽', '机械', '火山', '冰山', '风暴'][i] },
    )
    await page.waitForTimeout(1100)
    await page.screenshot({ path: 'artifacts/themes/' + i + '.png' })
    await page.evaluate(() => {
      const a = (window as any).riftLab
      a.hit(a.enemies[0], a.enemies[0].max * 0.6)
    })
    await expect(page.locator('.boss')).toContainText('阶段 2')
    await page.waitForTimeout(380)
    await page.screenshot({ path: 'artifacts/awakened/' + i + '.png' })
    await page.evaluate(() => {
      const a = (window as any).riftLab
      a.floor = 1
      a.hit(a.enemies[0], 9999)
    })
    await finishRebirth(page)
    await expect(page.locator('.boss')).toHaveCount(0)
    await page.waitForTimeout(240)
    await page.screenshot({ path: 'artifacts/defeated/' + i + '.png' })
  }
  expect(errors).toEqual([])
})
