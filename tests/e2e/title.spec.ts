import { test, expect } from '@playwright/test'
test('标题、设置和星港可往返', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: '星火回廊' })).toBeVisible()
  await expect(page.locator('#game canvas')).toHaveAttribute('width', '480')
  await page.waitForTimeout(400)
  await page.screenshot({ path: 'artifacts/title.png' })
  await page.getByText('按键说明').click()
  await page.keyboard.press('Escape')
  await page.getByText('游戏设置').click()
  await page.getByRole('button', { name: '返回', exact: true }).click()
  await page.getByText('开始旅程').click()
  await expect(page.getByText('星港据点')).toBeVisible()
  await page.waitForTimeout(200)
  await page.screenshot({ path: 'artifacts/hub.png' })
  await page.getByText('返回标题').click()
  await expect(page.getByText('开始旅程')).toBeVisible()
  expect(errors).toEqual([])
})
