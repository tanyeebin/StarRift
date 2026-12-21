import { test, expect } from '@playwright/test'
test('公会入座、商人固定立绘、英文设置与存档', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/')
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click()
  await click('游戏设置')
  await click('English')
  await click('Back')
  await page.reload()
  await click('Start journey')
  await click('Sit')
  await page.waitForTimeout(250)
  await page.screenshot({ path: 'artifacts/guild.png' })
  await click('Stand')
  await click('Guild board')
  await page.screenshot({ path: 'artifacts/board.png' })
  await click('Back')
  await click('Guild shop')
  const merchant = page.locator('.dealer')
  await page.mouse.move(350, 55)
  await page.waitForTimeout(480)
  const y = (await merchant.boundingBox())!.y
  await expect(merchant.locator('img.veil')).toHaveJSProperty('naturalWidth', 200)
  await expect(merchant.locator('i b,.seeker')).toHaveCount(0)
  await page.mouse.move(750, 650)
  await page.waitForTimeout(480)
  expect((await merchant.boundingBox())!.y).toBeCloseTo(y, 1)
  await expect(merchant).not.toContainText('Welcome', { timeout: 6500 })
  await page.screenshot({ path: 'artifacts/merchant.png' })
  await click('Back')
  await click('Enter rift')
  await page.screenshot({ path: 'artifacts/sparks.png' })
  await click('Pick 1')
  await page.waitForTimeout(450)
  await page.keyboard.press('b')
  await page.waitForTimeout(150)
  await expect(page.getByRole('dialog')).toContainText('Traveler')
  await page.screenshot({ path: 'artifacts/pack.png' })
  await click('Continue')
  await page.keyboard.press('Escape')
  await click('Settings')
  await click('简体中文')
  await page.screenshot({ path: 'artifacts/settings.png' })
  await click('返回')
  await click('继续战斗')
  await expect(page.locator('.hud').first()).toContainText('生命')
  expect(errors).toEqual([])
})
test('三神殿、五级宝箱与地下商店', async ({ page }) => {
  test.skip(!!process.env.PREVIEW)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/?train')
  for (const name of ['开始旅程', '进入裂隙', '选择 1']) await page.getByText(name, { exact: true }).click()
  for (let k = 0; k < 9; k++) {
    await page.evaluate((i) => {
      const a = (window as any).riftLab,
        r = a.rooms.find((v: any) => v.kind === (i < 5 ? 'chest' : i === 8 ? 'shop' : 'event'))
      if (i < 5) r.tier = i
      else if (i < 8) r.statue = i - 5
      r.opened = false
      a.enter(r.id, -1)
    }, k)
    await page.waitForTimeout(450)
    await page.screenshot({ path: 'artifacts/venues/' + k + '.png' })
    await page.keyboard.press('e')
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    expect(await dialog.evaluate((d) => d.scrollHeight - d.clientHeight)).toBeLessThan(3)
    if (k === 8) await expect(page.locator('.dealer img.veil')).toHaveJSProperty('naturalWidth', 200)
    await page.screenshot({ path: 'artifacts/venues/dialog' + k + '.png' })
    await page.keyboard.press('Escape')
    if (k < 5) {
      await page.waitForTimeout(250)
      await page.screenshot({ path: 'artifacts/venues/open' + k + '.png' })
    }
  }
  expect(errors).toEqual([])
})

test('弓箭与枪弹在同一帧拥有不同像素图案', async ({ page }) => {
  test.skip(!!process.env.PREVIEW)
  await page.goto('/')
  const count = await page.evaluate(async () => {
    const load = (path: string) => import(/* @vite-ignore */ path)
    const { missile, impact } = await load('/src/art/effects.ts'),
      { Pen, layer } = await load('/src/art/pixel.ts'),
      { arms } = await load('/src/data/weapons.ts')
    const g = layer(1200, 280),
      tile = layer(50, 56),
      p = new Pen(tile),
      unique = new Set<string>()
    for (const [row, kind] of ['bow', 'gun', 'sword', 'hammer', 'fist'].entries()) {
      const ids = Object.keys(arms).filter((id) => arms[id].kind === kind)
      ids.forEach((id, i) => {
        tile.clearRect(0, 0, 50, 56)
        if (row <= 1) {
          missile(p, { x: 35, y: 28, dir: 0 }, id, 1)
          unique.add(tile.canvas.toDataURL())
        } else
          impact(p, { x: 24, y: 27, angle: 0, r: 23, kind: kind === 'hammer' ? 'burst' : 'arc' }, id, 0.45)
        g.fillStyle = (i + row) % 2 ? '#161c36' : '#222946'
        g.fillRect(i * 50, row * 56, 50, 56)
        g.drawImage(tile.canvas, i * 50, row * 56)
      })
    }
    const out = layer(3600, 840)
    out.drawImage(g.canvas, 0, 0, 3600, 840)
    return { n: unique.size, png: out.canvas.toDataURL() }
  })
  expect(count.n).toBe(37)
  const { writeFileSync } = await import('node:fs')
  writeFileSync('artifacts/effects.png', Buffer.from(count.png.split(',')[1], 'base64'))
})
