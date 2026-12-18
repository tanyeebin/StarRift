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
