import { test, expect } from '@playwright/test'
import { Random } from '../../src/core/random'
import { biomes } from '../../src/data/biomes'

test('11 个主题的战场、统领和首领实机检查', async ({ page }) => {
  test.skip(!!process.env.PREVIEW)
  test.setTimeout(190000)
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('response', (res) => {
    if (res.status() >= 400) errors.push(res.url())
  })
  await page.goto('/?train')
  for (const name of ['开始旅程', '进入裂隙', '选择 1']) await page.getByText(name, { exact: true }).click()
  // Dragon variants fire a ring after their telegraph in every biome.
  let dragonSeed = 1
  while (new Random(dragonSeed).fork('sovereign').int(3) !== 2) dragonSeed++
  let shots = 0,
    warnings = 0
  for (const [i, b] of biomes.entries()) {
    for (const kind of ['fight', 'elite', 'boss']) {
      await page.evaluate(
        ({ kind, i, name, dragonSeed }) => {
          const a = (window as any).riftLab
          a.floor = 1 + Math.floor(i / 3)
          a.theme = i
          a.themes = [name]
          a.buffs.rainbow_star = 180
          a.beginStage(3)
          // Fourth-floor elite artwork is previewed only in this isolated training run.
          const r = a.rooms.find((v: any) => v.kind === (i >= 9 && kind === 'elite' ? 'fight' : kind))
          if (kind === 'boss') r.seed = dragonSeed
          r.cleared = false
          a.enter(r.id, 2)
          if (i >= 9 && kind === 'elite') {
            // Keep real fourth-floor enemies. No captain exists for these two biomes.
            r.kind = kind
            a.version++
          }
        },
        { kind, i, name: b.name, dragonSeed },
      )
      await page.waitForFunction(
        (kind) => {
          const a = (window as any).riftLab
          return a.room.kind === kind && a.enemies.length && a.enemies.every((e: any) => !(e.appear > 0))
        },
        kind,
        { timeout: 4000 },
      )
      await page.waitForTimeout(kind === 'boss' ? 1050 : 650)
      const live = await page.evaluate(() => {
        const a = (window as any).riftLab
        return {
          shots: a.bullets.some((b: any) => b.source),
          warnings: a.dangers.some((v: any) => v.wait > 0) || a.enemies.some((e: any) => e.warn > 0),
          boss: a.enemies.some((e: any) => e.boss),
          elite: a.enemies.some((e: any) => e.elite),
        }
      })
      expect(live.boss).toBe(kind === 'boss')
      expect(live.elite).toBe(kind === 'elite' && i < 9)
      shots += Number(live.shots)
      warnings += Number(live.warnings)
      await page.screenshot({ path: 'artifacts/lands/' + i + '-' + kind + '.png' })
      if (kind === 'boss') {
        await page.evaluate(() => {
          const a = (window as any).riftLab,
            boss = a.enemies[0]
          a.hit(boss, boss.max * 0.6)
        })
        // Move off the target so a burrowing boss does not release inside the player.
        await page.keyboard.down('d')
        await page.waitForFunction(
          () => {
            const a = (window as any).riftLab
            return a.enemies[0].phase === 2 && a.bullets.filter((b: any) => b.source).length >= 6
          },
          null,
          { timeout: 9000 },
        )
        shots++
        await page.keyboard.up('d')
        await page.waitForTimeout(370)
        await page.screenshot({ path: 'artifacts/lands/' + i + '-phase2.png' })
      }
    }
  }
  console.log({ shots, warnings })
  expect(shots).toBeGreaterThanOrEqual(biomes.length)
  expect(warnings).toBeGreaterThan(0)
  expect(errors).toEqual([])
})
