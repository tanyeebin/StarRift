import { test, expect } from '@playwright/test'
import { designs } from '../../src/data/heirlooms'
import { bossName } from '../../src/data/rivals'
test('蓝图展柜的 33 名首领、价格与图鉴逐页核对', async ({ page }) => {
  test.skip(!!process.env.PREVIEW)
  await page.goto('/?train')
  const click = (k: string) => page.locator('[data-action="' + k + '"]').click({ timeout: 4000 })
  await click('start')
  await page.evaluate(() => {
    const k = 'star-rift.training.v1',
      s = JSON.parse(localStorage.getItem(k)!)
    s.guild.sites = ['forge']
    localStorage.setItem(k, JSON.stringify(s))
  })
  await page.reload()
  await click('start')
  await click('guild:site:forge')
  await click('guild:plans')
  for (let i = 0; i < 11; i++) {
    if (i) await click('guild:plans:' + i)
    for (let j = 0; j < 3; j++) {
      const d = designs[3 * i + j]
      const b = page.locator('[data-action="guild:craft:' + d.id + '"]')
      await expect(b).toBeDisabled()
      await expect(b).toContainText(
        d.name +
          ' · ' +
          bossName(i, j) +
          ' · ' +
          [12, 8, 5, 3][Math.floor(i / 3)] +
          '% · 未收集 · ' +
          d.fee +
          ' 金',
      )
    }
    await page.screenshot({ path: 'artifacts/zh14-plan' + i + '.png' })
  }
  await click('guild:plans:11')
  await expect(page.getByRole('dialog')).toContainText('金权 · 米达斯 · 6% · 未收集 · 70 金')
  await page.screenshot({ path: 'artifacts/zh14-plan11.png' })
  await click('close')
  await click('book:0')
  await click('book:10')
  await page.locator('[data-action="book:10:doomsday"]').click()
  await expect(page.locator('.reading')).toContainText('永劫魔龙')
  await page.screenshot({ path: 'artifacts/zh14-list.png' })
  await click('book:6')
  await expect(page.locator('.reading')).toContainText('世界树法杖')
  await page.screenshot({ path: 'artifacts/zh14-codex.png' })
})
