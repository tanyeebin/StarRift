import { test, expect } from '@playwright/test'
import { bossName } from '../../src/data/rivals'
import { biomes } from '../../src/data/biomes'
test('33名首领与场内立绘逐位对应，统领与新敌人实机检查', async ({ page }) => {
  test.skip(!!process.env.PREVIEW)
  test.setTimeout(100000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  await page.goto('/?train')
  for (const name of ['开始旅程', '进入裂隙', '选择 1'])
    await page.getByRole('button', { name, exact: true }).click()
  const positions = new Set<string>()
  for (let id = 0; id < 33; id++) {
    const k = Math.floor(id / 3),
      v = id % 3,
      name = bossName(k, v)
    await page.evaluate(
      ({ k, v, name, label }) => {
        const a = (window as any).riftLab
        a.floor = 1 + Math.floor(k / 3)
        a.theme = k
        a.themes = [label]
        a.buffs.rainbow_star = 120
        a.beginStage(k >= 9 ? 1 : 3)
        a.enter(a.rooms.find((r: any) => r.kind === 'boss').id, 2)
        Object.assign(a.enemies[0], { name, variant: v, cd: 0.06 })
      },
      { k, v, name, label: biomes[k].name },
    )
    await expect(page.locator('.boss')).toContainText(name)
    await page.waitForTimeout(id % 3 === 0 ? 900 : 870)
    // Query the active HUD in the same frame. The timer replaces its nodes.
    const pos = await page.evaluate(
      () => getComputedStyle(document.querySelector('.sovereign div')!).backgroundPosition,
    )
    expect(pos).toBe((id % 6) * 20 + '% ' + Math.floor(id / 6) * 12.5 + '%')
    positions.add(pos)
    await page.screenshot({ path: 'artifacts/court/' + id + '.png' })
  }
  expect(positions.size).toBe(33)
  for (const kind of ['elite', 'fight']) {
    await page.evaluate((kind) => {
      const a = (window as any).riftLab
      a.floor = 2
      a.theme = 4
      a.themes = ['沼泽']
      a.beginStage(1)
      a.enter(a.rooms.find((r: any) => r.kind === kind).id, 2)
      if (a.waves) a.spawn()
    }, kind)
    await page.waitForTimeout(610)
    await page.screenshot({ path: 'artifacts/court/' + kind + '.png' })
  }
  expect(errors).toEqual([])
})
