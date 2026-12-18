import { test, expect } from '@playwright/test'
import { biomes } from '../../src/data/biomes'
import { bossName } from '../../src/data/rivals'
test('龙息、剑圣挥刀与堕落天使再临', async ({ page }) => {
  test.skip(!!process.env.PREVIEW)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/?train')
  for (const name of ['开始旅程', '进入裂隙', '选择 1'])
    await page.getByRole('button', { name, exact: true }).click()
  for (const [k, v, file] of [
    [6, 2, 'breath'],
    [5, 1, 'katana'],
    [9, 0, 'rebirth'],
  ] as const) {
    await page.evaluate(
      ({ k, v, name, label }) => {
        const a = (window as any).riftLab
        a.floor = 1 + Math.floor(k / 3)
        a.theme = k
        a.themes = [label]
        a.buffs.rainbow_star = 120
        a.beginStage(k >= 9 ? 1 : 3)
        a.enter(a.rooms.find((r: any) => r.kind === 'boss').id, 2)
        Object.assign(a.enemies[0], {
          name,
          variant: v,
          pattern: k === 5 ? 0 : -1,
          cd: 0.25,
          x: 200,
          y: 130,
        })
        a.p.x = 340
        a.p.y = 136
      },
      { k, v, name: bossName(k, v), label: biomes[k].name },
    )
    if (k === 9) {
      await expect(page.locator('.boss')).toContainText('命印')
      await page.evaluate(() => {
        const a = (window as any).riftLab
        a.hit(a.enemies[0], 99999)
      })
      await expect(page.locator('.boss')).toContainText('复苏中')
      await expect(page.locator('.boss')).toContainText('再临')
      await page.waitForTimeout(240)
    } else await page.waitForFunction(() => (window as any).riftLab.enemies[0].sequence > 1)
    await page.screenshot({ path: 'artifacts/' + file + '.png' })
  }
  expect(errors).toEqual([])
})
