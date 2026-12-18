import { test, expect } from '@playwright/test'
test('立绘动画、关卡换货与左向持枪', async ({ page }) => {
  test.skip(!!process.env.PREVIEW)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/?train')
  for (const name of ['开始旅程', '进入裂隙']) await page.getByRole('button', { name, exact: true }).click()
  const frame = () => page.locator('canvas.detail').evaluate((c) => (c as HTMLCanvasElement).toDataURL())
  const first = await frame()
  await expect.poll(frame).not.toBe(first)
  await page.getByRole('button', { name: '选择 1', exact: true }).click()
  await page.evaluate(() => {
    const a = (window as any).riftLab
    a.enter(a.rooms.find((r: any) => r.kind === 'shop').id, -1)
    a.gold = 1
  })
  await page.keyboard.press('e')
  const btn = page.locator('[data-action="restock"]')
  const stock = () => page.evaluate(() => (window as any).riftLab.room.stock)
  const old = await stock()
  await btn.click()
  await expect(btn).toBeDisabled()
  expect(await stock()).not.toEqual(old)
  expect(await page.evaluate(() => (window as any).riftLab.gold)).toBe(0)
  await page.screenshot({ path: 'artifacts/restock.png' })
  await page.keyboard.press('Escape')
  await page.evaluate(() => {
    const a = (window as any).riftLab
    a.enter(0, -1)
    a.slots[0].id = 'blue_gun'
    a.arrival = -10
  })
  await page.mouse.move(360, 275)
  await page.mouse.down()
  await page.waitForTimeout(140)
  await page.screenshot({ path: 'artifacts/aim-left.png' })
  await page.mouse.up()
  expect(errors).toEqual([])
})
