import { test, expect } from '@playwright/test'
import { heroes } from '../../src/data/heroes'
test('新动作图集、持械攻击和全场预警', async ({ page }) => {
  test.skip(!!process.env.PREVIEW)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (!r.ok() && r.status() >= 400) errors.push(r.url())
  })
  await page.goto('/?train')
  for (const name of ['开始旅程', '进入裂隙', '选择 1'])
    await page.getByRole('button', { name, exact: true }).click()
  await page.waitForTimeout(1800)
  await page.mouse.move(970, 383)
  for (const [i, id] of Object.keys(heroes).entries()) {
    const weapon = [
      'reed_sabre',
      'aurora_bow',
      'moth_staff',
      'eclipse_rod',
      'nova_rifle',
      'rail_gun',
      'bell_maul',
      'quartz_maul',
      'lynx_wrap',
      'coral_blade',
      'syzygy',
    ][i]
    await page.evaluate(
      ({ id, weapon }) => {
        const a = (window as any).riftLab
        a.arrival = -10
        a.p.hero = id
        a.p.mp = a.p.cap = 10
        Object.assign(a.slots[0], { id: weapon, cd: 0, skill: 0, held: 0 })
      },
      { id, weapon },
    )
    await page.mouse.down()
    await page.waitForFunction(() => {
      const a = (window as any).riftLab
      return a.p.swing > 0.08 || a.slots[0].held > 0.18
    })
    await page.screenshot({ path: 'artifacts/cast10/' + id + '.png' })
    await page.mouse.up()
    await page.waitForTimeout(230)
  }
  await page.evaluate(() => {
    const a = (window as any).riftLab
    a.p.hero = 'hunter'
    a.difficulty = 10
    a.floor = 1
    a.theme = 0
    a.themes = ['森林']
    a.buffs.rainbow_star = 60
    a.beginStage(3)
    a.enter(a.rooms.find((r: any) => r.kind === 'boss').id, 2)
  })
  await expect(page.locator('.boss')).toContainText('命印')
  await page.waitForFunction(() => (window as any).riftLab.dangers.length >= 8)
  await page.screenshot({ path: 'artifacts/ascent10.png' })
  await page.evaluate(() => {
    const a = (window as any).riftLab
    a.hit(a.enemies[0], 99999)
  })
  await expect(page.locator('.boss')).toContainText('再临')
  expect(await page.evaluate(() => (window as any).riftLab.locked)).toBe(true)
  expect(errors).toEqual([])
})
