import { models } from '../../src/data/finery'
import { test, expect } from '@playwright/test'
test('零金币不能进入镜像', async ({ page }) => {
  test.skip(!!process.env.PREVIEW)
  await page.goto('/?train')
  const click = (id: string) => page.locator('[data-action="' + id + '"]').click()
  await click('start')
  await click('below')
  await page.evaluate(() => {
    const k = 'star-rift.training.v1',
      s = JSON.parse(localStorage.getItem(k)!)
    s.metaGold = 0
    s.difficulty = 1
    localStorage.setItem(k, JSON.stringify(s))
  })
  await page.reload()
  await click('start')
  await click('below')
  await click('arena')
  const entry = page.locator('[data-action="rite:mirror"]')
  await expect(entry).toBeDisabled()
  await page.screenshot({ path: 'artifacts/zero19.png' })
  expect(await page.evaluate(() => !!(window as any).riftLab)).toBe(false)
})
test('44 套皮肤换装与跨场景立绘', async ({ page }) => {
  test.setTimeout(120000)
  test.skip(!!process.env.PREVIEW)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  const click = (id: string) => page.locator('[data-action="' + id + '"]').click({ timeout: 5000 })
  await page.goto('/?train')
  await click('start')
  await click('roster')
  await page.evaluate((ids) => {
    const k = 'star-rift.training.v1',
      s = JSON.parse(localStorage.getItem(k)!)
    s.metaGold = 9000
    s.unlockedCharacterIds = ids
    localStorage.setItem(k, JSON.stringify(s))
  }, models)
  await page.reload()
  await click('start')
  await click('roster')
  const check = async (name: string) => {
    const p = page.locator('.adventurer img')
    await expect(p).toHaveAttribute('src', new RegExp('/' + name + '\\.png'))
    await expect(p).toHaveJSProperty('naturalWidth', 168)
  }
  for (const [i, id] of models.entries()) {
    await click('view:' + id)
    for (const skin of [id, ...[0, 1, 2].map((j) => 'look' + (3 * i + j))]) {
      await click('dress:' + id)
      await click('wear:' + id + ':' + skin)
      await click('view:' + id)
      await check(skin === id ? 'frost_' + id : skin)
      if (['look1', 'look4', 'look11', 'look32'].includes(skin))
        await page.screenshot({ path: 'artifacts/skin19-' + skin + '.png' })
    }
  }
  await click('close')
  await click('go')
  await check('look2')
  await page.getByText('选择 1', { exact: true }).click()
  for (const kind of ['chest', 'event']) {
    await page.evaluate((k) => {
      const a = (window as any).riftLab
      a.enter(a.rooms.find((r: any) => r.kind === k).id, -1)
    }, kind)
    await page.keyboard.press('e')
    await check('look2')
    await page.screenshot({ path: 'artifacts/skin19-' + kind + '.png' })
    await page.keyboard.press('Escape')
  }
  expect(errors).toEqual([])
})
test('百鬼夜行死亡全额结算', async ({ page }) => {
  test.skip(!!process.env.PREVIEW)
  const click = (id: string) => page.locator('[data-action="' + id + '"]').click({ timeout: 5000 })
  await page.goto('/?train')
  await click('start')
  await click('below')
  await page.evaluate(() => {
    const k = 'star-rift.training.v1',
      s = JSON.parse(localStorage.getItem(k)!)
    s.metaGold = 5
    s.difficulty = 1
    localStorage.setItem(k, JSON.stringify(s))
  })
  await page.reload()
  for (const id of ['start', 'below', 'arena', 'rite:horde', 'depart:horde']) await click(id)
  await page.getByText('选择 1', { exact: true }).click()
  await page.evaluate(() => {
    const a = (window as any).riftLab
    a.gold = 7
    a.firstBlock = false
    a.p.iframe = 0
    a.hurt(999)
  })
  await click('back')
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem('star-rift.training.v1')!).metaGold),
  ).toBe(7)
})

test('万金之主横扫、围合与复活', async ({ page }) => {
  test.skip(!!process.env.PREVIEW)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/?train')
  for (const name of ['开始旅程', '进入裂隙', '选择 1']) await page.getByText(name, { exact: true }).click()
  await page.evaluate(() => {
    const a = (window as any).riftLab
    a.beginStage(2)
    a.enter(a.rooms.find((r: any) => r.kind === 'event').id, -1)
    Object.assign(a.p, { x: 322, y: 158, shield: 50 })
  })
  await page.keyboard.press('e')
  await page.locator('[data-action="tribute:steal"]').click()
  for (const k of [3, 4]) {
    await page.evaluate((i) => {
      const a = (window as any).riftLab
      Object.assign(a.p, { x: 210, y: 145 })
      a.dangers = []
      Object.assign(a.enemies[0], { appear: 0, cd: 0, pattern: i - 1, warn: 0, release: 0 })
    }, k)
    await page.waitForFunction(() => (window as any).riftLab.dangers.length >= 6)
    await page.waitForTimeout(260)
    await page.screenshot({ path: 'artifacts/king19-' + k + '.png' })
  }
  await page.evaluate(() => {
    const a = (window as any).riftLab
    a.hit(a.enemies[0], 10000)
  })
  await page.waitForFunction(() => (window as any).riftLab.enemies[0].phase === 2)
  await expect(page.locator('.boss')).toContainText('396')
  await page.screenshot({ path: 'artifacts/king19-revive.png' })
  expect(errors).toEqual([])
})
test('正式包皮肤随旧存档加载', async ({ page }) => {
  test.skip(!process.env.PREVIEW)
  await page.goto('/')
  await page.locator('[data-action=start]').click()
  await page.locator('[data-action=roster]').click()
  await page.evaluate(() => {
    const k = 'star-rift.save.v1',
      s = JSON.parse(localStorage.getItem(k)!)
    s.guild.worn = s.guild.skins = ['look0']
    localStorage.setItem(k, JSON.stringify(s))
  })
  await page.reload()
  await page.locator('[data-action=start]').click()
  await page.locator('[data-action=go]').click()
  await expect(page.locator('.adventurer img')).toHaveJSProperty('naturalWidth', 168)
  await expect(page.locator('.adventurer img')).toHaveAttribute('src', /look0.png/)
  await page.screenshot({ path: 'artifacts/skin19-prod.png' })
})
