import { test, expect } from '@playwright/test'
import { buffs, upgrades } from '../../src/data/rewards'
import { menu } from '../../src/data/inn'
test('全增益图鉴与三位店主的框外立绘、对话和固定商人', async ({ page }) => {
  test.skip(!!process.env.PREVIEW)
  test.setTimeout(100000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  const click = (id: string) => page.locator('[data-action="' + id + '"]').click({ timeout: 4500 })
  const shot = (name: string) => page.screenshot({ path: 'artifacts/host16-' + name + '.png' })
  await page.goto('/?train')
  await click('start')
  for (const lang of ['zh', 'en']) {
    await page.evaluate((lang) => {
      const key = 'star-rift.training.v1',
        s = JSON.parse(localStorage.getItem(key)!)
      s.guild.sites = ['bar', 'forge']
      s.metaGold = 100
      s.settings.language = lang === 'en' ? 'en' : 'zh'
      localStorage.setItem(key, JSON.stringify(s))
    }, lang)
    await page.setViewportSize(lang === 'zh' ? { width: 1440, height: 810 } : { width: 844, height: 390 })
    await page.reload()
    await click('start')
    for (const site of ['bar', 'forge', 'weapon']) {
      await click(site === 'weapon' ? site : 'guild:site:' + site)
      const portrait = page.locator(site === 'weapon' ? '.dealer' : '.keeper')
      const box = (await portrait.boundingBox())!
      const panel = (await page.getByRole('dialog').boundingBox())!
      expect(box.x + box.width).toBeLessThanOrEqual(panel.x + 1)
      const line = portrait.locator('span').first()
      const before = await line.innerText()
      if (lang === 'en') expect(before).not.toMatch(/[一-龥]/)
      if (site !== 'weapon') {
        await expect(portrait.locator('.seeker')).toHaveCount(0)
        if (lang === 'zh') await expect(line).not.toHaveText(before, { timeout: 6000 })
      } else {
        await expect(portrait.locator('img.veil')).toHaveJSProperty('naturalHeight', 384)
        await expect(portrait.locator('.seeker')).toHaveCount(0)
      }
      await shot(lang + site)
      await click('close')
    }
    await click('book:0')
    await click('book:9')
    const cards = page.locator('.perks .shelf button')
    const total = Object.keys(buffs).length + Object.keys(upgrades).length + Object.keys(menu).length + 5
    await expect(cards).toHaveCount(total)
    await shot(lang + 'all')
    if (lang === 'en') {
      const missing = await page.evaluate(() => {
        const issues: string[] = []
        const run = (key: string) => {
          document.querySelector<HTMLButtonElement>('[data-action="' + key + '"]')!.click()
        }
        for (const el of Array.from(document.querySelectorAll<HTMLButtonElement>('.perks .shelf button'))) {
          run(el.dataset.action!)
          const txt = document.querySelector<HTMLElement>('.reading')!.innerText
          if (/[一-龥]/.test(txt)) issues.push(txt)
        }
        return issues
      })
      expect.soft(missing).toEqual([])
    }
    for (let n = 1; n <= 6; n++) {
      await click('book:9:' + n + '-0')
      await expect(cards.first()).toBeVisible()
      if (n === 4) await expect(cards).toHaveCount(8)
      if (n === 3 || n === 4) await shot(lang + 'group' + n)
    }
    await click('close')
  }
  expect(errors).toEqual([])
})
