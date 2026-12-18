import { test, expect } from '@playwright/test'
import { recipes } from '../../src/data/weapons'
import { heroes } from '../../src/data/heroes'
test('公会第四次刷新扣一金并保留，11 幅立绘像素独立', async ({ page }) => {
  test.skip(!!process.env.PREVIEW)
  await page.goto('/?train')
  const click = async (name: string) => page.getByRole('button', { name, exact: true }).click()
  await click('开始旅程')
  await click('工匠商店')
  for (let i = 0; i < 4; i++) await page.locator('[data-action="roll:weapon"]').click()
  await expect(page.getByRole('heading', { level: 2 })).toContainText('4 金')
  await page.reload()
  await click('开始旅程')
  await expect(page.getByText(/余款/)).toContainText('4 金')
  const count = await page.evaluate(async (ids) => {
    const path = '/src/art/figure.ts'
    const { figure } = await import(path)
    const url = ids.map((id) => figure(id))
    const c = document.createElement('canvas')
    c.width = 96 * 6
    c.height = 220 * 2
    const ctx = c.getContext('2d')!
    ctx.imageSmoothingEnabled = false
    ctx.fillStyle = '#151733'
    ctx.fillRect(0, 0, c.width, c.height)
    for (const [i, src] of url.entries()) {
      const img = new Image()
      img.src = src
      await img.decode()
      ctx.drawImage(img, 96 * (i % 6), 220 * Math.floor(i / 6), 96, 220)
    }
    const node = document.createElement('div')
    node.id = 'sheet'
    node.style.cssText = 'position:fixed;left:0;top:0;width:995px;height:760px'
    node.append(c)
    document.body.append(node)
    return new Set(url).size
  }, Object.keys(heroes))
  expect(count).toBe(11)
  await page.locator('#sheet').screenshot({ path: 'artifacts/portraits.png' })
})
test('七把融合武器在非战斗房施法有真实效果', async ({ page }) => {
  test.skip(!!process.env.PREVIEW)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/?train')
  for (const name of ['开始旅程', '进入裂隙', '选择 1'])
    await page.getByRole('button', { name, exact: true }).click()
  for (const id of Object.keys(recipes)) {
    await page.evaluate((id) => {
      const a = (window as any).riftLab
      a.enter(0, -1)
      a.arrival = -10
      a.p.cap = a.p.mp = 12
      a.buffs = {}
      Object.assign(a.slots[0], { id, skill: 0, cd: 0, soul: 1, alt: 0 })
    }, id)
    await page.mouse.move(825, 355)
    await page.keyboard.press('Space')
    await page.waitForFunction(
      (id) => (window as any).riftLab.effects.some((e: any) => e.kind === 'cast' && e.weapon === id),
      id,
      { timeout: 3000 },
    )
    await page.waitForTimeout(125)
    await page.screenshot({ path: 'artifacts/cast-' + id + '.png' })
  }
  expect(errors).toEqual([])
})
