import { test, expect } from '@playwright/test'
test('女神恩赐、精英统领和蓄力陨石', async ({ page }) => {
  test.skip(!!process.env.PREVIEW)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/?train')
  for (const name of ['开始旅程', '进入裂隙', '选择 1'])
    await page.getByRole('button', { name, exact: true }).click()
  await page.evaluate(() => {
    const a = (window as any).riftLab,
      r = a.rooms.find((r: any) => r.kind === 'event')
    r.statue = 0
    a.enter(r.id, -1)
  })
  await page.keyboard.press('e')
  await page.getByText('祈祷', { exact: true }).click()
  await expect(page.getByRole('dialog')).toContainText('女神祝福')
  await page.screenshot({ path: 'artifacts/grace.png' })
  await page.getByText('继续', { exact: true }).click()
  await page.evaluate(() => {
    const a = (window as any).riftLab
    a.enter(a.rooms.find((r: any) => r.kind === 'elite').id, 2)
    a.buffs.rainbow_star = 20
    a.slots[0].id = 'meteor_staff'
  })
  await page.mouse.move(635, 345)
  await page.mouse.down()
  await page.waitForTimeout(3900)
  await page.mouse.up()
  await page.waitForFunction(() => (window as any).riftLab.zones.some((z: any) => z.kind === 'meteor'))
  await page.waitForTimeout(100)
  await page.screenshot({ path: 'artifacts/meteor.png' })
  await page.evaluate(() => {
    const a = (window as any).riftLab
    a.slots[0].id = 'laser_gun'
  })
  await page.mouse.down()
  await page.waitForTimeout(330)
  await page.screenshot({ path: 'artifacts/laser.png' })
  await page.mouse.up()
  expect(errors).toEqual([])
})
