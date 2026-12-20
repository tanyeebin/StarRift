import { test, expect } from '@playwright/test'
test('公会手册和衣橱', async ({ page }) => {
  test.skip(!!process.env.PREVIEW)
  test.setTimeout(120000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/?train')
  const click = (k: string) => page.locator('[data-action="' + k + '"]').click({ timeout: 4000 })
  const shot = async (k: string) => {
    await page.waitForTimeout(150)
    await page.screenshot({ path: 'artifacts/view13-' + k + '.png' })
  }
  await page.getByText('开始旅程', { exact: true }).click()
  await page.evaluate(async () => {
    const key = 'star-rift.training.v1',
      s = JSON.parse(localStorage.getItem(key)!)
    s.metaGold = 900
    s.unlockedCharacterIds =
      'knight elf sage angel demon hunter berserker guard werewolf vampire weapon_master'.split(' ')
    localStorage.setItem(key, JSON.stringify(s))
  })
  await page.reload()
  await page.getByText('开始旅程', { exact: true }).click()
  await shot('hall')
  for (const k of ['jobs', 'board', 'weapon', 'roster']) {
    await click(k)
    await shot(k)
    if (k === 'jobs') {
      await page.locator('[data-action^="task:"]').first().click()
      await shot('active')
    }
    await click('close')
  }
  for (const id of 'knight elf sage angel demon hunter berserker guard werewolf vampire weapon_master'.split(
    ' ',
  )) {
    await click('roster')
    await click('view:' + id)
    await click('dress:' + id)
    await shot(id)
    if (id === 'knight') await click('wear:knight:look2')
    await click('close')
  }
  await shot('skin')
  await click('book:0')
  for (const i of [5, 6, 7, 8, 9]) {
    await click('book:' + i)
    await shot('book' + i)
  }
  expect(errors).toEqual([])
})
test('米达斯、蓝图掉落和铁匠锻造', async ({ page }) => {
  test.skip(!!process.env.PREVIEW)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/?train')
  const click = (k: string) => page.locator('[data-action="' + k + '"]').click({ timeout: 5000 })
  const shot = async (k: string) => {
    await page.waitForTimeout(200)
    await page.screenshot({ path: 'artifacts/view13-' + k + '.png' })
  }
  const start = () => page.getByText('开始旅程', { exact: true }).click()
  await start()
  await page.evaluate(() => {
    const k = 'star-rift.training.v1',
      s = JSON.parse(localStorage.getItem(k)!)
    s.guild.sites = ['forge']
    s.metaGold = 125
    localStorage.setItem(k, JSON.stringify(s))
  })
  await page.reload()
  await start()
  await click('go')
  await page.getByText('选择 1', { exact: true }).click()
  await page.evaluate(() => {
    const a = (window as any).riftLab
    a.beginStage(2)
    a.enter(a.rooms.find((r: any) => r.kind === 'event').id, -1)
    Object.assign(a.p, { x: 322, y: 158, shield: 50 })
    a.gold = 26
  })
  await page.waitForTimeout(1800)
  await shot('greed')
  await page.keyboard.press('e')
  await shot('tribute')
  await click('tribute:steal')
  await page.waitForTimeout(1800)
  await shot('midas')
  await page.evaluate(() => {
    const a = (window as any).riftLab
    a.hit(a.enemies[0], a.enemies[0].max * 0.55)
  })
  await shot('awaken')
  await page.waitForTimeout(1650)
  await shot('coinwave')
  await page.evaluate(() => {
    const a = (window as any).riftLab
    for (let i = 0; i < 2; i++) {
      const e = a.enemies[0]
      e.rebirth = 0
      a.hit(e, 99999)
    }
  })
  await page.waitForTimeout(1000)
  await shot('treasure')
  await page.evaluate(() => {
    const a = (window as any).riftLab
    if (a.locked || !a.talents.has('midas')) throw Error('米达斯未结算')
    for (let i = 1; i <= 60; i++) {
      a.seed = i
      a.beginStage(3)
      a.enter(a.rooms.find((r: any) => r.kind === 'boss').id, 2)
      const e = a.enemies[0]
      a.hit(e, 99999)
      e.rebirth = 0
      a.hit(e, 99999)
      a.enemies = []
      a.cleared()
      if (a.room.ground.some((v: any) => v.item?.startsWith('plan_'))) break
    }
    Object.assign(a.p, { x: 240, y: 154 })
  })
  await page.waitForTimeout(1800)
  await shot('drop')
  await page.keyboard.press('e')
  await shot('pick')
  await click('ground:0')
  await page.keyboard.press('b')
  await shot('bag')
  await page.keyboard.press('Escape')
  const plan=await page.evaluate(()=> (window as any).riftLab.carried[0])
  await page.evaluate(() => {
    const a = (window as any).riftLab
    if (!a.carried.length) throw Error('未携带')
    a.p.hp = 0
  })
  await click('back')
  await click('guild:site:forge')
  await click('guild:plans')
  await shot('plans')
  await page.locator('[data-action^="guild:craft:"]:enabled').first().click({ timeout: 4000 })
  await shot('crafted')
  await click('close')
  await click('go')
  await page.getByText('选择 1', { exact: true }).click()
  expect(
    await page.evaluate(() => {
      const a = (window as any).riftLab
      return a.slots[1].id
    }),
  ).toBe(plan)
  await page.waitForTimeout(1800)
  await page.keyboard.press('2')
  await page.mouse.click(850, 360, { button: 'right' })
  await shot('cast')
  for (const id of ['sunforge', 'typhoon', 'crown']) {
    await page.evaluate(async (id) => {
      const a = (window as any).riftLab
      const { gear } = await import('/src/data/weapons.ts' as string)
      a.beginStage(1)
      a.enter(a.rooms.find((r: any) => r.kind === 'fight').id, 2)
      a.slots[1] = gear(id)
      a.p.mp = a.p.cap = 9
      a.p.shield = 10
      a.gold = 12
      a.p.y = 156
    }, id)
    await page.waitForTimeout(540)
    await page.mouse.click(850, 360, { button: 'right' })
    await page.waitForTimeout(85)
    await page.screenshot({ path: 'artifacts/view13-' + id + '.png' })
    expect(await page.evaluate(() => (window as any).riftLab.slots[1].skill)).toBeGreaterThan(0)
  }
  expect(errors).toEqual([])
})
