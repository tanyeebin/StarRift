import { test, expect } from '@playwright/test'
test('零购买骑士剑挑战第一层潮核巨蟹', async ({ page }) => {
  test.skip(!process.env.PREVIEW, '仅在生产包回归')
  test.setTimeout(90000)
  const click = async (name: string) => page.getByRole('button', { name, exact: true }).click()
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/')
  await click('开始旅程')
  await click('战绩布告栏')
  await click('接受并出发')
  await page.locator('article').filter({ hasText: '护盾 +4' }).getByRole('button').click()
  await page.keyboard.down('w')
  for (const kind of ['地下商店', '雕像']) {
    await expect(page.locator('.hint').first()).toContainText(kind)
    await page.waitForTimeout(830)
    await page.keyboard.up('w')
    for (const [key, ms] of [
      ['d', 400],
      ['w', 500],
      ['a', 400],
    ] as const) {
      await page.keyboard.down(key)
      await page.waitForTimeout(ms)
      await page.keyboard.up(key)
    }
    await page.keyboard.down('w')
  }

  await page.waitForFunction(
    () => document.querySelector('.boss')?.textContent?.includes('潮核巨蟹'),
    undefined,
    { timeout: 8000 },
  )
  const entered = Date.now()
  await page.waitForTimeout(414)
  await page.keyboard.up('w')
  await page.mouse.move(683, 200)
  await page.mouse.down()
  // Step through each frontal strike during the telegraph and turn back towards the boss.
  const dodge = async (start: number, offset: number, down: boolean) => {
    await page.waitForTimeout(Math.max(0, start + offset - Date.now()))
    await page.keyboard.press('Shift')
    await page.waitForTimeout(160)
    await page.mouse.move(683, down ? 565 : 200)
  }
  for (let i = 0; i < 7; i++) {
    await dodge(entered, 1250 + 2550 * i, i % 2 === 0)
    if (!i) await page.screenshot({ path: 'artifacts/starter-fight.png' })
  }
  await page.waitForFunction(
    () => document.querySelector('.boss')?.textContent?.includes('阶段 2'),
    undefined,
    { timeout: 5000 },
  )
  const changed = Date.now()
  await page.screenshot({ path: 'artifacts/starter-half.png' })
  // The previous dodge is still on cooldown when phase two starts.
  for (let i = 0; i < 7; i++) await dodge(changed, 1400 + 2550 * i, i % 2 === 1)
  await expect(page.locator('.hud').first()).toContainText('首领 · 已清', { timeout: 17000 })
  await page.mouse.up()
  await page.screenshot({ path: 'artifacts/starter-clear.png' })
  await page.keyboard.down('w')
  await page.waitForTimeout(220)
  await page.keyboard.up('w')
  await page.keyboard.press('e')
  await expect(page.getByText(/第 2 层.*选择星火/)).toBeVisible()
  expect(errors).toEqual([])
})
