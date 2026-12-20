import { expect, type Page } from '@playwright/test'
// Training mode only. Let the game complete its own rise and phase change.
export async function finishRebirth(page: Page) {
  const rising = await page.evaluate(() => (window as any).riftLab.enemies.some((e: any) => e.rebirth > 0))
  if (!rising) return
  await expect(page.locator('.boss')).toContainText('复苏中')
  await expect(page.locator('.boss')).toContainText('再临')
  await page.evaluate(() => {
    const a = (window as any).riftLab
    a.hit(
      a.enemies.find((e: any) => e.boss),
      99999,
    )
  })
}

export async function leavePlans(page: Page) {
  await page.waitForFunction(() => {
    const a = (window as any).riftLab
    return a && !a.locked
  })
  const blue = await page.evaluate(() => {
    const a = (window as any).riftLab
    if (!a.finalLoot && !a.room.ground.some((v: any) => v.item?.startsWith('plan_'))) return false
    Object.assign(a.p, { x: 240, y: 151 })
    return true
  })
  if (blue) {
    await page.keyboard.press('e')
    await page.getByRole('button', { name: '操作房间设施' }).click({ timeout: 3000 })
    expect(await page.evaluate(() => (window as any).riftLab.carried)).toEqual([])
  }
}
