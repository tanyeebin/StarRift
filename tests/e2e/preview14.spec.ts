import { test, expect } from '@playwright/test'
import { zoo } from '../../src/data/inn'
test('购买全部旅伴并在地牢移动，检查跟随距离、黑市与祭坛', async ({ page }) => {
  test.skip(!!process.env.PREVIEW)
  test.setTimeout(150000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  const click = (key: string) => page.locator('[data-action="' + key + '"]').click({ timeout: 4000 })
  await page.goto('/?train')
  await click('start')
  const key = 'star-rift.training.v1'
  const seed = await page.evaluate((k) => localStorage.getItem(k)!, key)
  for (const [id, [, price]] of Object.entries(zoo)) {
    await page.evaluate(
      ({ key, seed }) => {
        const s = JSON.parse(seed)
        s.metaGold = 150
        s.guild.sites = ['den']
        localStorage.setItem(key, JSON.stringify(s))
      },
      { key, seed },
    )
    await page.reload()
    await click('start')
    await click('guild:site:den')
    await click('guild:den:' + id)
    if (id === 'ginger') {
      await page.screenshot({ path: 'artifacts/adopt15.png' })
      await click('guild:visitden')
      const before = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), key)
      expect(before.metaGold).toBe(150)
      expect(before.guild.pets).toEqual([])
      await click('guild:den:' + id)
    }
    await click('guild:adopt:' + id)
    const save = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), key)
    expect(save.metaGold).toBe(150 - price)
    expect(save.guild.pet).toBe(id)
    await click('close')
    await click('go')
    await page.getByText('选择 1', { exact: true }).click()
    await page.waitForTimeout(1450)
    await page.mouse.move(180, 380)
    await page.keyboard.down('a')
    await page.waitForTimeout(430)
    await page.keyboard.up('a')
    await page.waitForTimeout(300)
    const state = await page.evaluate(() => {
      const a = (window as any).riftLab
      return [a.companion, a.p.x, a.friend.x - a.p.x]
    })
    expect(state[0]).toBe(id)
    expect(state[1]).toBeLessThan(220)
    expect(state[2]).toBeCloseTo(26, 0)
    await page.screenshot({ path: 'artifacts/follow-' + id + '.png' })
    if (id === 'fox')
      for (const i of [2, 3]) {
        await page.evaluate((i) => (window as any).riftLab.beginStage(i), i)
        await page.waitForTimeout(1600)
        await page.keyboard.down('a')
        await page.waitForTimeout(460)
        await page.keyboard.up('a')
        await page.waitForTimeout(300)
        await page.screenshot({ path: 'artifacts/site14-' + i + '.png' })
        await page.keyboard.press('e')
        await expect(page.locator('[data-action="bargain"],[data-action="night:0"]')).toBeVisible()
        await page.screenshot({ path: 'artifacts/deal14-' + i + '.png' })
        await page.keyboard.press('Escape')
      }
  }
  expect(errors).toEqual([])
})

test('English guild, bestiary, blueprints and all twelve research pages', async ({ page }) => {
  test.skip(!!process.env.PREVIEW)
  await page.goto('/?train')
  const click = (k: string) => page.locator('[data-action="' + k + '"]').click({ timeout: 4000 })
  await click('start')
  await page.evaluate(() => {
    const k = 'star-rift.training.v1',
      s = JSON.parse(localStorage.getItem(k)!)
    s.settings.language = 'en'
    s.guild.sites = ['den', 'bar', 'forge', 'lab']
    localStorage.setItem(k, JSON.stringify(s))
  })
  await page.reload()
  await click('start')
  const check = async (k: string) => {
    const panel = page.getByRole('dialog')
    const txt = await panel.innerText()
    expect.soft(txt.match(/[一-龥]+/g), k).toBeNull()
    await page.screenshot({ path: 'artifacts/en14-' + k + '.png' })
  }
  for (const k of [
    'jobs',
    'board',
    'guild:site:den',
    'guild:site:bar',
    'guild:site:lab',
    'guild:site:forge',
  ]) {
    await click(k)
    await check(k.replaceAll(':', '-'))
    if (k.endsWith('forge')) {
      await click('guild:plans')
      for (let i = 0; i < 12; i++) {
        await check('plan' + i)
        if (i < 11) await click('guild:plans:' + (i + 1))
      }
    }
    await click('close')
  }
  await click('book:0')
  for (let i = 0; i <= 10; i++) {
    if (i) await click('book:' + i)
    await check('book' + i)
  }
})
