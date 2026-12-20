import { sector } from '../../src/world/map'
import { test, expect, type Page } from '@playwright/test'
import { writeFileSync } from 'node:fs'
test.skip(!process.env.JOURNEY || !process.env.PREVIEW, '生产跑局专用')
// 只读画布可见的红色血条，将其坐标换算为鼠标位置。无游戏对象访问。
async function aim(page: Page) {
  const target = await page.locator('#game canvas').evaluate((el: HTMLCanvasElement) => {
    const ctx = el.getContext('2d')!,
      pixels = ctx.getImageData(0, 0, 480, 270).data,
      rect = el.getBoundingClientRect()
    let best = Infinity,
      pt = null
    for (let y = 27; y < 211; y++)
      for (let x = 75; x < 399; x++) {
        const i = (y * 480 + x) * 4
        if (pixels[i] === 237 && pixels[i + 1] === 72 && pixels[i + 2] === 83) {
          const score = Math.hypot(x + 8 - 240, y + 18 - 136)
          if (score < best) {
            pt = {
              x: rect.left + ((x + 8) * rect.width) / 480,
              y: rect.top + ((y + 18) * rect.height) / 270,
            }
            best = score
          }
          x += 16
        }
      }
    return pt
  })
  if (target) await page.mouse.move(target.x, target.y)
  else await page.mouse.move(735, 510)
}
const passive = process.env.JOURNEY === 'defense'
test(passive ? '天使叠加减伤在战斗房仍会阵亡' : '新档 · 生产三层正常操作和下一局失败', async ({ page }) => {
  test.setTimeout(640000)
  const extended = !!process.env.TRIAL_PATH,
    folder = extended ? 'extended' : 'production',
    seed = extended ? '833652' : '43488',
    first = extended ? 'd' : 'w'
  const errors: string[] = [],
    route: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  await page.setViewportSize({ width: 1440, height: 810 })
  page.setDefaultTimeout(6000)
  await page.goto('/')
  const click = async (name: string) => page.getByRole('button', { name, exact: true }).click()
  const shot = (id: string) => page.screenshot({ path: 'artifacts/' + folder + '/' + id + '.png' })
  const hud = page.locator('.hud').first(),
    region = page.locator('.region').first()
  const hold = async (k: string, t: number) => {
    await page.keyboard.down(k)
    await page.waitForTimeout(t)
    await page.keyboard.up(k)
  }
  const go = async (k: string, kind: string) => {
    // Walk around the solid counter, altar or chest before crossing to the opposite door.
    if (/商店|雕像|宝箱/.test(await region.innerText())) {
      await center(k)
      if (k === 'w') {
        await hold('d', 390)
        await hold('w', 490)
        await hold('a', 390)
      }
      if (k === 'd') {
        await hold('s', 185)
        await hold('d', 695)
        await hold('w', 185)
      }
    }
    await page.keyboard.down(k)
    try {
      await page.waitForFunction(
        (k) => document.querySelector('.region')?.textContent?.endsWith('/ ' + k),
        kind,
        { timeout: 5000 },
      )
    } finally {
      await page.keyboard.up(k)
    }
    await page.waitForTimeout(185)
    const record = await hud.innerText()
    route.push(record)
    console.log(record.replaceAll('\n', ' '))
  }
  const center = async (k: string) => hold(k, ['w', 's'].includes(k) ? 640 : 1370)
  const clear = async () => {
    await expect(region).toContainText('已清', { timeout: 49000 })
  }
  // Return to the door axis after each sidestep, including after a second wave.
  const bowFight = async () => {
    for (let j = 0; j < 10; j++) {
      if ((await region.innerText()).includes('已清')) return
      await page.waitForTimeout(j === 0 ? 6200 : 1700)
      if ((await region.innerText()).includes('已清')) return
      const key = ['s', 'w', 'a', 'd'][j % 4]
      const ms = j % 4 < 2 ? 365 : 290
      await hold(key, ms)
      await page.waitForTimeout(2600)
      await hold(({ s: 'w', w: 's', a: 'd', d: 'a' } as Record<string, string>)[key], ms)
    }
    await clear()
  }
  const pick = async (index: number) => {
    await click('选择 ' + index)
    await expect(region).toContainText('起点')
  }
  const exit = async (k: string) => {
    await clear()
    await center(k)
    await page.keyboard.press('e')
    await expect(page.getByText(/选择星火/)).toBeVisible()
  }
  await click('开始旅程')
  await page.getByText(/角色台/).click()
  await click('天使 · 2 金')
  await click('解锁并出战')
  for (let round = 0; round < 18; round++) {
    await click('工匠商店')
    await click('增益')
    for (let i = 0; i < 4; i++) {
      const def = page.locator('article').filter({ hasText: '敌伤 -1' })
      if (await def.count()) {
        await def.locator('button').click()
        break
      }
      if (i === 3) break
      await page.getByText(/共享刷新/).click()
    }
    await click('返回')
    if (await page.locator('.prep').textContent()) {
      console.log('准备阶段放弃次数', round)
      break
    }
    await click('进入裂隙')
    await pick(1)
    await page.keyboard.press('Escape')
    await click('放弃本局')
    await click('确认放弃')
    await click('回到星港')
  }
  if (passive) await expect(page.locator('.prep')).toContainText('敌伤')
  await shot('hub')
  await click('指定种子')
  await page.getByLabel('种子', { exact: true }).fill(seed)
  await click('出发')
  await page.locator('article').filter({ hasText: '局内金币 +2' }).getByRole('button').click()
  if (passive) {
    await expect(page.locator('.hud').first()).toContainText('天使')
    await go('wdsa'[sector(Number(seed), 1, 1)[0].edges.indexOf(1)], '战斗')
    await page.waitForTimeout(7000)
    await shot('defense')
    await expect(page.getByText('旅程结束')).toBeVisible({ timeout: 80000 })
    await shot('defense-loss')
    expect(errors).toEqual([])
    return
  }
  async function stages(floor: number) {
    for (let stage = 1; stage <= 2; stage++) {
      const rooms = sector(Number(seed), floor, stage)
      const direction = 'wdsa'[rooms[0].edges.indexOf(1)]
      await go(direction, '战斗')
      await center(direction)
      if (floor === 1) {
        await page.mouse.down()
        for (let n = 0; n < 490; n++) {
          if ((await region.innerText()).includes('已清')) break
          await aim(page)
          await page.waitForTimeout(135)
        }
        await page.mouse.up()
      }
      await expect(region).toContainText('已清', { timeout: 63000 })
      await go(direction, '传送')
      await center(direction)
      await page.keyboard.press('e')
      await page.getByRole('button', { name: '选择 1', exact: true }).click()
      await expect(region).toContainText(floor + '-' + (stage + 1))
      await page.waitForTimeout(350)
      await shot('portal-' + floor + '-' + stage)
    }
  }
  await stages(1)
  await go(first, '战斗')
  await center(first)
  await page.mouse.down()
  for (let i = 0; i < 400; i++) {
    if ((await region.textContent())?.includes('已清')) break
    await aim(page)
    await page.waitForTimeout(155)
    if (i === 6) await shot('combat')
    if (i % 60 === 59) {
      await shot('aim' + i)
      if (extended) await hold(i % 120 === 59 ? 'a' : 'd', 245)
    }
  }
  await page.mouse.up()
  await clear()
  await go(first, '商店')
  await center(first)
  await page.keyboard.press('e')
  await shot('shop')
  await page.locator('article').filter({ hasText: '太阳弓' }).getByRole('button').click()
  await page.keyboard.press('2')
  await expect(page.locator('.chosen')).toContainText('太阳弓')
  if (extended) {
    const chest = async (k: string) => {
      await go(k, '宝箱')
      await center(k)
      await page.keyboard.press('e')
      await shot('chest')
      await click('拾取')
      if (await page.getByText('暂不融合').count()) await click('暂不融合')
    }
    const fight = async (k: string, kind = '战斗') => {
      await go(k, kind)
      await center(k)
      for (let j = 0; j < 8; j++) {
        if ((await region.textContent())?.includes('已清')) break
        await page.waitForTimeout(2000)
        if ((await region.textContent())?.includes('已清')) break
        await hold('a', 410)
        await page.waitForTimeout(500)
        await hold('d', 830)
        await page.waitForTimeout(500)
        await hold('a', 420)
      }
      await clear()
    }
    await chest('d')
    await fight('d', '精英')
    await go('d', '首领')
    await page.waitForTimeout(1400)
    await shot('boss1')
    await exit('d')
    await pick(2)
    await stages(2)
    await go('d', '雕像')
    await center('d')
    await page.keyboard.press('e')
    await shot('statue')
    await click('接受试炼')
    for (let i = 0; i < 3; i++) {
      await fight('d', '精英')
      await shot('trial' + i)
    }
    await go('d', '首领')
    await page.waitForTimeout(1900)
    await shot('trial-boss')
    await expect(region).toContainText('雕像', { timeout: 28000 })
    await page.keyboard.press('e')
    await shot('trial-return')
    await click('返回')
    await chest('d')
    await fight('d')
    await go('d', '首领')
    await page.waitForTimeout(1500)
    await shot('boss2')
    await exit('d')
    await pick(2)
    await stages(3)
    await fight('w')
    await chest('w')
    await go('w', '首领')
    await page.waitForTimeout(3300)
    await shot('boss3')
  } else {
    await go('w', '首领')
    await page.waitForTimeout(1200)
    await shot('boss1')
    await exit('w')
    await pick(1)
    await stages(2)
    for (let i = 0; i < 3; i++) {
      await go('a', '战斗')
      await center('a')
      await bowFight()
    }
    await go('a', '首领')
    await page.waitForTimeout(2200)
    await shot('boss2')
    await exit('a')
    await pick(3)
    await stages(3)
    await go('w', '雕像')
    for (let i = 0; i < 2; i++) {
      await go('w', '战斗')
      await center('w')
      await clear()
    }
    await go('w', '首领')
    await page.waitForTimeout(3200)
    await shot('boss3')
  }
  await clear()
  await center('w')
  await hold('a', 810)
  await page.keyboard.press('e')
  await expect(page.getByText(/胜利结算|星核复燃/).first()).toBeVisible({ timeout: 55000 })
  if (await page.getByText('胜利结算').count()) await click('胜利结算')
  await expect(page.getByText(/星核复燃/)).toBeVisible()
  await shot('win')
  await page.locator('summary').click()
  const breakdown = await page.locator('.breakdown').innerText()
  await expect(page.locator('#toast')).toBeHidden()
  await shot('report')
  await page.locator('summary').click()
  await click('回到星港')
  await click('战绩布告栏')
  await expect(page.getByText(/第 1 名/)).toBeVisible()
  await shot('board')
  await click('返回')
  await page.getByText(/角色台/).click()
  await click('骑士')
  await click('出战')
  await click('指定种子')
  await page.getByLabel('种子', { exact: true }).fill('1238356')
  await click('出发')
  await pick(1)
  await go('wdsa'[sector(1238356, 1, 1)[0].edges.indexOf(1)], '战斗')
  await expect(page.getByText('旅程结束')).toBeVisible({ timeout: 35000 })
  await shot('loss')
  await click('回到星港')
  await page.reload()
  await click('开始旅程')
  await click('战绩布告栏')
  await expect(page.getByText(/第 1 名/)).toBeVisible()
  expect(errors).toEqual([])
  writeFileSync('artifacts/' + folder + '/log.json', JSON.stringify({ route, breakdown, errors }, null, 2))
})
