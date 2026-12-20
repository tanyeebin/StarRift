import { test, expect } from '@playwright/test'
import { writeFileSync } from 'node:fs'
test('多分辨率、设置存储和请求检查', async ({ page, browser }) => {
  const faults: string[] = [],
    sounds = new Set<string>(),
    data = []
  page.on('pageerror', (e) => faults.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') faults.push(m.text())
  })
  page.on('response', (res) => {
    if (res.status() >= 400) faults.push(res.url())
    if (new URL(res.url()).pathname.endsWith('.wav')) sounds.add(res.url().split('/').pop()!)
  })
  const click = async (name: string) => page.getByRole('button', { name, exact: true }).click()
  const check = async () => {
    expect(
      await page.locator('button:visible').evaluateAll((nodes) =>
        nodes
          .filter((n) => {
            const b = n.getBoundingClientRect()
            return (
              b.left < 0 ||
              b.right > innerWidth + 1 ||
              b.top < 0 ||
              b.bottom > innerHeight + 1 ||
              n.scrollWidth > n.clientWidth + 2
            )
          })
          .map((n) => n.textContent),
      ),
    ).toEqual([])
  }
  for (const [width, height] of [
    [1024, 576],
    [1366, 768],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await click('游戏设置')
    await check()
    await page.locator('#sound').fill('27')
    await page.screenshot({ path: 'artifacts/layout/' + width + '-options.png' })
    await click('返回')
    await click('开始旅程')
    await check()
    await page.screenshot({ path: 'artifacts/layout/' + width + '-port.png' })
    await click('工匠商店')
    await check()
    await click('返回')
    await click('星港图鉴')
    for (const title of ['普通武器', '珍贵武器', '传说武器', '消耗品', '融合配方', '武器蓝图']) {
      await click(title)
      await page.locator('.shelf button').last().click()
      await check()
      await expect(page.locator('.reading h3')).toHaveText(
        (await page.locator('.shelf button').last().innerText()).trim(),
      )
    }
    await page.screenshot({ path: 'artifacts/layout/' + width + '-journal.png' })
    await click('返回')
    await click('进入裂隙')
    await click('选择 1')
    await page.waitForTimeout(500)
    await page.keyboard.press('b')
    await check()
    await page.keyboard.press('Escape')
    await page.screenshot({ path: 'artifacts/layout/' + width + '-play.png' })
    const fps = await page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          let frames = 0,
            start = performance.now()
          function sample(t: number) {
            if (t - start >= 1150) resolve(Math.round((frames * 1000) / (t - start)))
            else {
              frames++
              requestAnimationFrame(sample)
            }
          }
          requestAnimationFrame(sample)
        }),
    )
    data.push({ width, height, fps })
    await page.keyboard.press('Escape')
    await click('放弃本局')
    await click('确认放弃')
    await click('回到星港')
    await click('返回标题')
    await page.reload()
    await click('游戏设置')
    await expect(page.locator('#sound')).toHaveValue('27')
  }
  await click('静音')
  await page.reload()
  await click('游戏设置')
  await expect(page.getByText('开启声音')).toBeVisible()
  expect(sounds.size).toBeGreaterThan(3)
  expect(faults).toEqual([])
  writeFileSync(
    'artifacts/' + (process.env.PREVIEW ? 'prod' : 'dev') + '-performance.json',
    JSON.stringify({ chrome: browser.version(), samples: data, loaded: [...sounds] }, null, 2),
  )
})
