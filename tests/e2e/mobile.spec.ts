import { test, expect } from '@playwright/test'
test.use({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 } })
test('触屏双指同时移动攻击，暂停及竖屏恢复', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/?train')
  for (const name of ['开始旅程', '进入裂隙', '选择 1'])
    await page.getByRole('button', { name, exact: true }).tap()
  const pad = (k: string) => page.locator('.pad.' + k)
  await expect(pad('walk')).toBeVisible()
  const session = await page.context().newCDPSession(page)
  const point = async (k: string, id: number) => {
    const b = (await pad(k).boundingBox())!
    return { x: b.x + b.width * 0.78, y: b.y + b.height * 0.5, id }
  }
  const touchPoints = [await point('walk', 1), await point('fire', 2)]
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints })
  await page.waitForTimeout(360)
  await page.screenshot({ path: 'artifacts/mobile.png' })
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  if (!process.env.PREVIEW) {
    const [x, n] = await page.evaluate(() => {
      const a = (window as any).riftLab
      return [a.p.x, a.used.size]
    })
    expect(x).toBeGreaterThan(245)
    expect(n).toBeGreaterThan(0)
  }
  await pad('Escape').tap()
  await expect(pad('walk')).toBeHidden()
  await page.getByText('继续战斗').tap()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(200)
  await page.screenshot({ path: 'artifacts/portrait.png' })
  await pad('KeyB').tap()
  await expect(page.locator('.pockets')).toBeVisible()
  expect(errors).toEqual([])
})
