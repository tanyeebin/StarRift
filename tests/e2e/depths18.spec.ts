import { test, expect } from '@playwright/test'
test('地下星盘、竞技场、种子与双首领', async ({ page }) => {
  test.skip(!!process.env.PREVIEW)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  const click = (id: string) => page.locator('[data-action="' + id + '"]').click({ timeout: 4000 })
  const snap = async (k: string) => {
    await page.waitForTimeout(320)
    await page.screenshot({ path: 'artifacts/d18-' + k + '.png' })
  }
  await page.goto('/?train')
  const start = () => page.getByText('开始旅程', { exact: true }).click()
  await start()
  await page.locator('[data-action="below"]').waitFor()
  await page.evaluate(() => {
    const k = 'star-rift.training.v1',
      s = JSON.parse(localStorage.getItem(k)!)
    s.metaGold = 99
    s.difficulty = 1
    localStorage.setItem(k, JSON.stringify(s))
  })
  await page.reload()
  await start()
  await snap('hub')
  await click('seed')
  await snap('seed')
  await click('close')
  await click('below')
  await snap('lower')
  await click('up')
  await click('below')
  for (const id of ['arena', 'infinite', 'stars']) {
    await click(id)
    await snap(id)
    await click('close')
  }
  await click('stars')
  await click('rite:mark')
  await snap('targets')
  await click('close')
  await click('stars')
  await click('rite:dual')
  await click('depart:dual')
  await page.getByText('选择 1', { exact: true }).click()
  await page.evaluate(() => {
    const a = (window as any).riftLab
    a.beginStage(2)
    Object.assign(a.p, { x: 169, y: 151 })
    a.gold = 25
  })
  await page.keyboard.press('e')
  await snap('night')
  await click('night:4')
  await click('bargain:4:gold')
  expect(
    await page.evaluate(() => {
      const a = (window as any).riftLab
      return [a.gold, a.bag.length]
    }),
  ).toEqual([17, 8])
  await page.keyboard.press('b')
  await snap('pack')
  await page.keyboard.press('Escape')
  await page.evaluate(() => {
    const a = (window as any).riftLab
    a.beginStage(3)
    a.enter(a.rooms.find((r: any) => r.kind === 'boss').id, 2)
  })
  await page.waitForTimeout(1000)
  await snap('dual')
  expect(
    await page.evaluate(() => [
      (window as any).riftLab.enemies.filter((e: any) => e.boss).length,
      JSON.parse(localStorage.getItem('star-rift.training.v1')!).metaGold,
    ]),
  ).toEqual([2, 94])
  expect(errors).toEqual([])
})
test('地下挑战 · 确认扣费、实战与独立结算', async ({ page }) => {
  test.skip(!!process.env.PREVIEW)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  const click = (id: string) => page.locator('[data-action="' + id + '"]').click({ timeout: 5000 })
  await page.goto('/?train')
  await click('start')
  await click('below')
  await click('arena')
  await expect(page.locator('[data-action="rite:rush"]')).toBeDisabled()
  await page.evaluate(() => {
    const k = 'star-rift.training.v1',
      s = JSON.parse(localStorage.getItem(k)!)
    s.metaGold = 99
    s.difficulty = 1
    localStorage.setItem(k, JSON.stringify(s))
  })
  await page.reload()
  await click('start')
  for (const [rule, fee] of Object.entries({ endless: 10, rush: 5, horde: 5, mirror: 3 })) {
    const read = () => page.evaluate(() => JSON.parse(localStorage.getItem('star-rift.training.v1')!))
    const balance = (await read()).metaGold
    await click('below')
    await click(rule === 'endless' ? 'infinite' : 'arena')
    await click('rite:' + rule)
    expect((await read()).metaGold).toBe(balance)
    await click('depart:' + rule)
    await page.getByText('选择 1', { exact: true }).click()
    expect((await read()).metaGold).toBe(balance - fee)
    await page.evaluate((key) => {
      const a = (window as any).riftLab
      a.p.iframe = 6
      if (key === 'rush') {
        for (const e of a.enemies) {
          e.reborn = true
          e.appear = 0
          a.hit(e, 100000)
        }
      }
    }, rule)
    await page.waitForTimeout(1450)
    await page.screenshot({ path: 'artifacts/d18-' + rule + '.png' })
    if (rule === 'mirror')
      await page.evaluate(() => {
        const a = (window as any).riftLab
        a.hit(a.enemies[0], 10000)
      })
    else {
      await page.keyboard.press('Escape')
      await click('quit')
      await click('abandon')
    }
    await click('back')
    const saved = await read()
    expect(saved.records[rule][0]).toBeGreaterThan(0)
    expect(saved.difficulty).toBe(1)
    expect(saved.topRuns).toHaveLength(0)
  }
  await page.reload()
  await click('start')
  await click('below')
  await click('arena')
  await page.screenshot({ path: 'artifacts/d18-records.png' })
  expect(errors).toEqual([])
})

test('正式包 · 老存档迁移、地下层与英文指定首领', async ({ page }) => {
  test.skip(!process.env.PREVIEW)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  const click = (id: string) => page.locator('[data-action="' + id + '"]').click({ timeout: 5000 })
  await page.goto('/?train')
  await click('start')
  await page.evaluate(() => {
    const k = 'star-rift.save.v1',
      s = JSON.parse(localStorage.getItem(k)!)
    delete s.lastSeed
    delete s.records
    s.metaGold = 5
    s.settings.language = 'en'
    localStorage.setItem(k, JSON.stringify(s))
  })
  await page.reload()
  await expect(page.locator('.version')).toHaveText('v0.19.0')
  await click('start')
  await click('below')
  await page.waitForTimeout(300)
  await page.screenshot({ path: 'artifacts/d18-production.png' })
  await click('stars')
  await click('rite:mark')
  await expect(page.getByRole('dialog')).not.toContainText(/[一-龥]/)
  await click('rite:mark:2')
  await click('depart:mark:2')
  await page.locator('[data-action^="choose:"]').first().click()
  await page.keyboard.down('a')
  await page.waitForTimeout(400)
  await page.keyboard.up('a')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toContainText('Seed')
  expect(
    await page.evaluate(() => {
      const s = JSON.parse(localStorage.getItem('star-rift.save.v1')!)
      return [s.metaGold, s.records, Number.isInteger(s.lastSeed), 'riftLab' in window]
    }),
  ).toEqual([0, {}, true, false])
  expect(errors).toEqual([])
})
