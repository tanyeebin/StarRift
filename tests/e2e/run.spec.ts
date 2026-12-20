import { leavePlans, finishRebirth } from './lives'
import { test, expect, type Page } from '@playwright/test'
test.skip(!!process.env.PREVIEW, '隔离调试流程')
const click = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click()
async function enter(page: Page, kind: string) {
  await page.evaluate((kind) => {
    const a = (window as any).riftLab
    a.enter(
      a.rooms.findIndex((r: any) => r.kind === kind),
      kind === 'boss' ? 2 : -1,
    )
  }, kind)
  await page.waitForTimeout(350)
}
test('开发隔离档三层、商店、宝箱、死亡和中断', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/?train')
  await click(page, '开始旅程')
  await click(page, '工匠商店')
  await page.screenshot({ path: 'artifacts/hub-shop.png' })
  await page.locator('article button').first().click()
  await click(page, '返回')
  await click(page, '进入裂隙')
  await page.screenshot({ path: 'artifacts/choice.png' })
  for (let i = 1; i <= 3; i++) {
    await page.locator('.cards button').first().click()
    await expect(page.locator('.region').first()).toContainText('第 ' + i + ' 层')
    if (i === 1) {
      await page.keyboard.press('m')
      await page.screenshot({ path: 'artifacts/map.png' })
      await page.keyboard.press('m')
      await enter(page, 'chest')
      await page.keyboard.press('e')
      await expect(page.getByText('拾取')).toBeVisible()
      await click(page, '返回')
      await enter(page, 'shop')
      await page.keyboard.press('e')
      await page.screenshot({ path: 'artifacts/shop.png' })
      await click(page, '返回')
      await enter(page, 'fight')
      await page.screenshot({ path: 'artifacts/battle.png' })
    }
    for (const stage of [1, 2]) {
      await enter(page, 'portal')
      await page.keyboard.press('e')
      await page.getByRole('button', { name: '选择 1', exact: true }).click()
      await expect(page.locator('.region').first()).toContainText(i + '-' + (stage + 1))
      await page.waitForTimeout(350)
      if (i === 1 && stage === 1) await page.screenshot({ path: 'artifacts/sector.png' })
    }
    await enter(page, 'boss')
    await page.waitForTimeout(1000)
    await page.screenshot({ path: 'artifacts/boss' + i + '.png' })
    await page.evaluate(() => {
      const a = (window as any).riftLab
      for (const e of a.enemies) a.hit(e, 10000)
    })
    await finishRebirth(page)
    await page.waitForFunction(() => !(window as any).riftLab.locked)
    const dropped = await page.evaluate(() =>
      (window as any).riftLab.room.ground.some((v: any) => v.item?.startsWith('plan_')),
    )
    if (dropped || i === 3) await leavePlans(page)
    else if (i < 3) {
      await page.keyboard.down('w')
      await page.waitForTimeout(620)
      await page.keyboard.up('w')
      await page.keyboard.press('e')
    }
  }
  await click(page, '胜利结算')
  await expect(page.getByText(/星核复燃/)).toBeVisible()
  await page.screenshot({ path: 'artifacts/result.png' })
  await click(page, '回到星港')
  await click(page, '进入裂隙')
  await click(page, '选择 1')
  await page.evaluate(() => {
    ;(window as any).riftLab.hurt(99)
  })
  await expect(page.getByText('旅程结束')).toBeVisible()
  await click(page, '回到星港')
  await click(page, '进入裂隙')
  await click(page, '选择 1')
  await page.reload()
  await click(page, '开始旅程')
  const [s, real] = await page.evaluate(() => [
    JSON.parse(localStorage.getItem('star-rift.training.v1')!),
    localStorage.getItem('star-rift.save.v1'),
  ])
  expect(real).toBeNull()
  expect(s.runInProgress).toBe('')
  expect(s.topRuns).toEqual([])
  expect(errors).toEqual([])
})
