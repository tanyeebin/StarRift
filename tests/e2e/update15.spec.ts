import { test, expect } from '@playwright/test'
test('真实资源解码进度，失败重试和加载提示', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  await page.route('**/assets/pets15.png', (r) => r.abort(), { times: 1 })
  await page.goto('/')
  await expect(page.locator('#voyage button')).toBeVisible()
  await page.route('**/assets/pets15.png', async (r) => {
    await new Promise((resolve) => setTimeout(resolve, 1600))
    await r.continue()
  })
  await page.locator('#voyage button').click()
  await expect(page.locator('#percent')).not.toHaveText('0%')
  await page.waitForTimeout(450)
  await page.screenshot({ path: 'artifacts/load15.png' })
  await expect(page.locator('#voyage')).toHaveCount(0)
  expect(errors).toEqual([])
  await expect(page.locator('.version')).toHaveText('v0.15.0')
})
test('第三层真掉落，两个出口，取消离开、捡取图纸并带回', async ({ page }) => {
  test.skip(!!process.env.PREVIEW)
  await page.goto('/?train')
  for (const name of ['开始旅程', '进入裂隙', '选择 1'])
    await page.getByRole('button', { name, exact: true }).click()
  const plan = await page.evaluate(() => {
    const a = (window as any).riftLab
    a.floor = 3
    a.theme = 6
    a.themes = ['森林', '机械', '火山']
    for (let i = 1; i < 80; i++) {
      a.seed = i
      a.beginStage(3)
      a.enter(a.rooms.find((r: any) => r.kind === 'boss').id, 2)
      a.hit(a.enemies[0], 99999)
      a.enemies = []
      a.cleared()
      if (a.room.ground.length) {
        Object.assign(a.p, { x: 240, y: 192 })
        return a.room.ground[0].item.slice(5)
      }
      a.finalLoot = false
    }
  })
  expect(plan).toBeTruthy()
  await page.waitForTimeout(1400)
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.screenshot({ path: 'artifacts/gates15.png' })
  const at = async (x: number) => {
    await page.evaluate((x) => {
      Object.assign((window as any).riftLab.p, { x, y: 135 })
    }, x)
    await page.keyboard.press('e')
  }
  await at(321)
  await expect(page.getByRole('dialog')).toContainText('仍有蓝图')
  await page.getByText('继续整理').click()
  await at(240)
  await expect(page.getByText('操作房间设施')).toHaveCount(0)
  await page.locator('[data-action="ground:0"]').click()
  await at(159)
  await page.getByText('胜利结算').click()
  await expect(page.getByText(/星核复燃/)).toBeVisible()
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem('star-rift.training.v1')!).guild.plans),
  ).toContain(plan)
})
