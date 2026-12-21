import { test, expect } from '@playwright/test'
import { biomes } from '../../src/data/biomes'
test('主题门框、战斗封锁与四向通行', async ({ page }) => {
  test.skip(!!process.env.PREVIEW)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  await page.goto('/?train')
  for (const name of ['开始旅程', '进入裂隙', '选择 1']) await page.getByText(name, { exact: true }).click()
  for (const [k, b] of biomes.entries()) {
    await page.evaluate(
      ({ k, name }) => {
        const a = (window as any).riftLab
        a.theme = k
        a.themes = [name]
        a.floor = 1 + Math.floor(k / 3)
        a.beginStage(k === 2 ? 2 : 1)
        a.arrival = -10
        // Exercise all orientations in a controlled training room.
        const fights = a.rooms.filter((v: any) => !['start', 'elite', 'boss'].includes(v.kind))
        const danger = a.rooms.find((v: any) => v.kind === 'elite' || v.kind === 'boss')
        a.room.edges = [fights[0].id, danger?.id ?? fights[0].id, fights[1].id, fights[2].id]
      },
      { k, name: b.name },
    )
    await page.waitForTimeout(650)
    const box = await page.locator('.hint.besideGate').first().boundingBox()
    expect(box!.x).toBeGreaterThan((1366 * 268) / 480)
    await page.screenshot({ path: 'artifacts/doors/' + k + '.png' })
  }
  for (const [i, key] of ['w', 'd', 's', 'a'].entries()) {
    const next = await page.evaluate((i) => {
      const a = (window as any).riftLab
      a.floor = 1
      a.theme = 2
      a.themes = ['沙漠']
      a.beginStage(1)
      const r = a.rooms.find((v: any) => v.kind === 'fight')
      a.room.edges[i] = r.id
      r.edges[(i + 2) % 4] = 0
      a.buffs.rainbow_star = 60
      return r.id
    }, i)
    await page.keyboard.down(key)
    try {
      await page.waitForFunction((id) => (window as any).riftLab.room.id === id, next, { timeout: 4000 })
    } finally {
      await page.keyboard.up(key)
    }
    await page.waitForTimeout(650)
    await page.keyboard.down(['s', 'a', 'w', 'd'][i])
    await page.waitForTimeout(350)
    await page.keyboard.up(['s', 'a', 'w', 'd'][i])
    expect(
      await page.evaluate(() => {
        const a = (window as any).riftLab
        return a.locked && a.room.id
      }),
    ).toBe(next)
    if (i === 1) await page.screenshot({ path: 'artifacts/doors/locked.png' })
  }
  expect(errors).toEqual([])
})
