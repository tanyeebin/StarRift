import { test, expect } from '@playwright/test'
test('建设公会、永久强化、附魔和出战', async ({ page }) => {
  test.skip(!!process.env.PREVIEW)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/?train')
  const click = (a: string) => page.locator('[data-action="' + a + '"]').click({ timeout: 5000 })
  const start = () => page.getByText('开始旅程', { exact: true }).click()
  await start()
  await page.evaluate(() => {
    const k = 'star-rift.training.v1',
      s = JSON.parse(localStorage.getItem(k)!)
    s.metaGold = 500
    localStorage.setItem(k, JSON.stringify(s))
  })
  await page.reload()
  await start()
  await click('guild')
  await click('guild:skin:knight')
  await page.screenshot({ path: 'artifacts/guildhall.png' })
  for (const site of ['bar', 'lab', 'den', 'forge']) {
    await click('guild:build:' + site)
    if (site === 'forge') break
    await page.screenshot({ path: 'artifacts/inn-' + site + '.png' })
    if (site === 'bar') await page.screenshot({ path: 'artifacts/tavern.png' })
    await click(
      'guild:' +
        ({ bar: 'bar:beer', lab: 'lab:mana_potion', den: 'den:fox' } as Record<string, string>)[site],
    )
    if (site === 'den') await click('guild:adopt:fox')
    await click('guild:')
  }
  await page.screenshot({ path: 'artifacts/catalogue.png' })
  await click('guild:detail:knight_sword')
  for (let i = 0; i < 5; i++) await click('guild:up:knight_sword')
  await click('guild:socket:knight_sword:0')
  await click('guild:set:knight_sword:0:giant')
  await page.screenshot({ path: 'artifacts/smith.png' })
  await click('close')
  await page.reload()
  await start()
  await page.waitForTimeout(400)
  await page.screenshot({ path: 'artifacts/workshops.png' })
  for (const site of ['bar', 'lab', 'den', 'forge']) {
    await click('guild:site:' + site)
    await expect(page.getByRole('dialog')).toBeVisible()
    await expect(page.locator('[data-action="guild:build:' + site + '"]')).toHaveCount(0)
    await click('close')
  }
  await click('go')
  await expect(page.getByText('选择 1', { exact: true })).toBeVisible()
  // Check the prepared loadout before a seeded reward can add more HP.
  expect(
    await page.evaluate(() => {
      const a = (window as any).riftLab
      return [
        a.companion,
        a.forge.knight_sword.level,
        a.forge.knight_sword.stones[0],
        a.p.max,
        a.bag[0]?.item,
      ]
    }),
  ).toEqual(['fox', 5, 'giant', 6, 'mana_potion'])
  await page.getByText('选择 1', { exact: true }).click()
  await expect(page.locator('.region').first()).toContainText('1-1')
  expect(errors).toEqual([])
})

test('恶魔在商店丢弃、离开落点、返回拾取及支线设施', async ({ page }) => {
  test.skip(!!process.env.PREVIEW)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/?train')
  const click = (a: string) => page.locator('[data-action="' + a + '"]').click({ timeout: 5000 })
  await page.getByText('开始旅程', { exact: true }).click()
  await click('roster')
  await click('view:demon')
  await click('join:demon')
  await click('go')
  await page.getByText('选择 1', { exact: true }).click()
  await page.evaluate(() => {
    const a = (window as any).riftLab
    a.enter(a.rooms.find((r: any) => r.kind === 'shop').id, -1)
    a.put(2, { item: 'mana_potion', count: 1 })
    a.gold = 15
  })
  await page.waitForTimeout(600)
  await page.keyboard.press('b')
  await click('cell:2')
  await click('drop:2')
  await page.keyboard.press('Escape')
  await page.keyboard.press('e')
  await expect(page.getByRole('dialog')).toContainText('地下商店')
  await page.keyboard.press('Escape')
  await page.keyboard.down('d')
  await page.waitForTimeout(200)
  await page.keyboard.up('d')
  await page.screenshot({ path: 'artifacts/demon-loot.png' })
  await page.keyboard.press('e')
  await expect(page.getByRole('dialog')).toContainText('地下商店', { timeout: 3000 })
  await page.keyboard.press('Escape')
  await page.evaluate(() => {
    const a = (window as any).riftLab
    Object.assign(a.p, a.spot(a.room.ground[0]))
  })
  await page.keyboard.press('e')
  await click('ground:0')
  expect(await page.evaluate(() => (window as any).riftLab.room.ground.length)).toBe(0)
  for (const stage of [2, 3]) {
    await page.evaluate((i) => {
      const a = (window as any).riftLab
      a.beginStage(i)
      a.p.x = 202
    }, stage)
    await page.waitForTimeout(1800)
    await page.screenshot({ path: 'artifacts/wayside' + stage + '.png' })
    await page.keyboard.press('e')
    if (stage === 2) {
      await click('night:0')
      await click('bargain:0:gold')
    } else await click('bargain')
  }
  expect(await page.evaluate(() => (window as any).riftLab.oath)).toBe(true)
  expect(errors).toEqual([])
})

test('第一次进大厅可直接查看四处设施及所缺金币', async ({ page }) => {
  await page.goto('/')
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click({ timeout: 5000 })
  await click('开始旅程')
  await page.waitForTimeout(500)
  await page.screenshot({ path: 'artifacts/patch-hub.png' })
  for (const [site, name] of Object.entries({
    forge: '铁匠铺',
    lab: '炼金工坊',
    den: '宠物小屋',
    bar: '酒馆',
  })) {
    await click(name)
    await expect(page.getByRole('dialog')).toContainText('还差')
    await expect(page.locator('[data-action="guild:build:' + site + '"]')).toBeDisabled()
    await click('返回大厅')
  }
})
