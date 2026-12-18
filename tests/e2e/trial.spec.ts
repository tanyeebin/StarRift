import { finishRebirth } from './lives'
import { test, expect } from '@playwright/test'
test('地下消费、用药、五房试炼返回', async ({ page }) => {
  test.skip(!!process.env.PREVIEW, '开发隔离档')
  await page.goto('/?train')
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click()
  await click('开始旅程')
  await click('进入裂隙')
  await click('选择 1')
  await page.evaluate(() => {
    const a = (window as any).riftLab
    a.gold = 8
    a.enter(
      a.rooms.findIndex((r: any) => r.kind === 'shop'),
      -1,
    )
    a.room.stock[3] = 'health_potion'
    a.p.hp = 1
  })
  await page.keyboard.press('e')
  await page.locator('article button').nth(3).click()
  await page.keyboard.press('b')
  await page
    .getByRole('button', { name: /生命药水/ })
    .first()
    .click()
  await click('使用')
  await click('继续')
  await expect(page.locator('.vitals')).toContainText('3 /')
  await page.evaluate(() => {
    const a = (window as any).riftLab
    a.enter(
      a.rooms.findIndex((r: any) => r.kind === 'event'),
      -1,
    )
    a.room.statue = 2
    a.room.prize = ['bone_gun', 'egg']
  })
  await page.keyboard.press('e')
  await click('接受试炼')
  await page.keyboard.down('d')
  await page.waitForTimeout(1700)
  await page.keyboard.up('d')
  await expect(page.locator('.region').first()).toContainText('试炼 / 精英')
  await page.screenshot({ path: 'artifacts/trial.png' })
  for (let i = 1; i <= 4; i++) {
    await page.evaluate((i) => {
      const a = (window as any).riftLab
      if (i > 1) a.enter(i, 3)
      a.waves = 0
      for (const e of a.enemies) a.hit(e, 9999)
    }, i)
    await finishRebirth(page)
    await page.waitForTimeout(180)
  }
  await expect(page.locator('.region').first()).toContainText('/ 雕像')
  await page.keyboard.press('e')
  await expect(page.getByText(/鸡蛋/)).toBeVisible()
})
