import { test, expect } from '@playwright/test'

for (const touch of [false, true])
  test.describe(touch ? '触屏' : '桌面', () => {
    test.use({
      hasTouch: touch,
      isMobile: touch,
      viewport: touch ? { width: 844, height: 390 } : { width: 1366, height: 768 },
    })
    test('双首领立绘分列、独立转阶段和单人回退', async ({ page }) => {
      test.skip(!!process.env.PREVIEW)
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      await page.goto('/?train')
      for (const name of ['开始旅程', '进入裂隙', '选择 1'])
        await page.getByRole('button', { name, exact: true }).click()
      await page.evaluate((endless) => {
        const a = (window as any).riftLab
        a.rule = endless ? 'endless' : 'dual'
        a.depth = 3
        a.theme = 0
        a.beginStage(3)
        a.enter(a.rooms.find((r: any) => r.kind === 'boss').id, 2)
        a.buffs.rainbow_star = 120
      }, touch)
      const panels = page.locator('.sovereign')
      await expect(panels).toHaveCount(2)
      await expect(page.locator('.boss')).toHaveCount(2)
      const positions = await panels
        .locator('div')
        .evaluateAll((els) => els.map((el) => getComputedStyle(el).backgroundPosition))
      expect(positions[0]).not.toEqual(positions[1])
      const boxes = await panels.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON()))
      const stage = await page.locator('#game canvas').boundingBox()
      expect(boxes[0].right).toBeLessThan(stage!.x + stage!.width / 6)
      expect(boxes[1].left).toBeGreaterThan(stage!.x + (stage!.width * 5) / 6)
      if (touch)
        expect(
          await panels.evaluateAll((els) =>
            els.some((el) =>
              Array.from(document.querySelectorAll('.pad')).some((p) => {
                const a = el.getBoundingClientRect(),
                  b = p.getBoundingClientRect()
                return a.right > b.left && b.right > a.left && a.bottom > b.top && b.bottom > a.top
              }),
            ),
          ),
        ).toBe(false)
      const snap = async (id: string) =>
        page.screenshot({ path: 'artifacts/twins-' + (touch ? 'mobile' : 'desktop') + '-' + id + '.png' })
      await page.waitForTimeout(1200)
      await snap('both')
      await page.evaluate(() => {
        const b = (window as any).riftLab.enemies.filter((e: any) => e.boss)[1]
        b.hp = b.max * 0.4
      })
      await expect(panels.nth(1)).toHaveClass(/phase2/)
      await expect(panels.first()).toHaveClass(/phase1/)
      await snap('phase')
      await page.evaluate((first) => {
        const a = (window as any).riftLab,
          b = a.enemies.filter((e: any) => e.boss)[first ? 0 : 1]
        b.reborn = true
        a.hit(b, 100000)
      }, !touch)
      await expect(panels).toHaveCount(1)
      await expect(page.locator('.boss')).toHaveCount(1)
      await expect(panels).not.toHaveClass(/east/)
      expect(await panels.locator('div').evaluate((el) => getComputedStyle(el).backgroundPosition)).toBe(
        positions[touch ? 0 : 1],
      )
      await snap('solo')
      expect(errors).toEqual([])
    })
  })
