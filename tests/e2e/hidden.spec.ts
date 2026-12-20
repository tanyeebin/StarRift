import { leavePlans, finishRebirth } from './lives'
import { test, expect } from '@playwright/test'
test('第三层速杀进入隐藏层，天堂地狱战斗和结算', async ({ page }) => {
  test.skip(!!process.env.PREVIEW)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/?train')
  for (const name of ['开始旅程', '进入裂隙', '选择 1'])
    await page.getByRole('button', { name, exact: true }).click()
  await page.evaluate(() => {
    const a = (window as any).riftLab
    a.floor = 3
    a.theme = 6
    a.themes = ['森林', '机械', '火山']
    a.beginStage(3)
    a.enter(a.rooms.find((r: any) => r.kind === 'boss').id, 2)
    a.hit(a.enemies[0], 9999)
  })
  await leavePlans(page, true)
  await page.getByText('进入第四层').click()
  await page.getByText('选择 1', { exact: true }).click()
  await expect(page.locator('.region').first()).toContainText('第 4 层')
  for (const k of [9, 10]) {
    for (const v of [-1, 0, 1, 2]) {
      await page.evaluate(
        ({ k, v }) => {
          const a = (window as any).riftLab
          a.theme = k
          a.themes[3] = k === 9 ? '天堂' : '地狱'
          a.buffs.rainbow_star = 100
          a.enter(a.rooms.find((r: any) => r.kind === (v === -1 ? 'fight' : 'boss')).id, 2)
          if (v >= 0) {
            const e = a.enemies[0]
            e.variant = v
            e.name = (
              k === 9 ? ['堕落天使', '曙光行刑者', '白昼圣龙'] : ['原始恶魔', '狱门典狱长', '永劫魔龙']
            )[v]
            a.hit(e, e.max * 0.6)
          }
        },
        { k, v },
      )
      await page.waitForTimeout(750)
      await page.screenshot({ path: 'artifacts/hidden-' + k + '-' + v + '.png' })
    }
  }
  await page.evaluate(() => {
    const a = (window as any).riftLab
    a.hit(a.enemies[0], 99999)
  })
  await finishRebirth(page)
  await leavePlans(page)
  await page.getByText('胜利结算').click()
  await expect(page.getByText(/星核复燃/)).toBeVisible()
  await expect(page.getByText(/Lv\.0 → Lv\.2/)).toBeVisible()
  await page.getByText('回到星港').click()
  await expect(page.getByText(/星港据点 Lv\.2/)).toBeVisible()
  await page.reload()
  await page.getByRole('button', { name: '开始旅程', exact: true }).click()
  await expect(page.getByText(/星港据点 Lv\.2/)).toBeVisible()
  expect(errors).toEqual([])
})
