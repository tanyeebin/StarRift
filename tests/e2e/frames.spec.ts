import { test, expect } from '@playwright/test'
import { writeFileSync } from 'node:fs'
test('逐招像素序列与武器动作独立', async ({ page }) => {
  test.skip(!!process.env.PREVIEW)
  await page.goto('/?train')
  await page.getByRole('button', { name: '开始旅程' }).waitFor()
  const result = await page.evaluate(async () => {
    const load = (path: string) => import(/* @vite-ignore */ path)
    const { layer, Pen } = await load('/src/art/pixel.ts'),
      { lord, opponent } = await load('/src/art/actors.ts'),
      { drawPlayer } = await load('/src/art/room.ts'),
      { mob, Arena } = await load('/src/systems/arena.ts'),
      { gear, arms } = await load('/src/data/weapons.ts'),
      { heroes } = await load('/src/data/heroes.ts'),
      { startStroke } = await load('/src/systems/performance.ts'),
      { biomes } = await load('/src/data/biomes.ts'),
      { tactics, roamingModes } = await load('/src/data/rivals.ts')
    const a = new Arena(4),
      e = mob(0, 0, 0, 50),
      g = layer(96, 96),
      p = new Pen(g),
      sheet = layer(96 * 24, 96 * 18)
    const sequences = new Map<string, string>(),
      errors: string[] = []
    function check(id: string, row: number, draw: (t: number) => void) {
      const frames = []
      const n = row >= 0 ? 24 : 12
      for (let i = 0; i < n; i++) {
        g.clearRect(0, 0, 96, 96)
        g.save()
        g.translate(48, 48)
        draw(i / n)
        g.restore()
        const pixels = new Uint32Array(g.getImageData(0, 0, 96, 96).data.buffer)
        let hash = 0
        for (let j = 0; j < pixels.length; j++)
          if (pixels[j]) hash = Math.imul(hash ^ (pixels[j] + j), 16777619)
        if (!hash) errors.push('empty ' + id)
        frames.push(hash)
        if (row >= 0) sheet.drawImage(g.canvas, i * 96, row * 96)
      }
      if (new Set(frames).size < 5) errors.push('still ' + id)
      const key = frames.join(',')
      if (sequences.has(key)) errors.push('duplicate ' + id + ' ' + sequences.get(key))
      sequences.set(key, id)
    }
    for (let i = 0; i < 33; i++)
      for (let j = 0; j < 3; j++) {
        a.theme = Math.floor(i / 3)
        Object.assign(e, { pattern: j, variant: i % 3, boss: true, phase: 2 })
        const row = [0, 1, 2, 16, 20, 27, 5, 30, 23].indexOf(i)
        check('boss' + i + '-' + j, row >= 0 && j === [0, 1, 0, 1, 0, 2, 1, 2, 1][row] ? row : -1, (t) => {
          e.warn = Math.max(0, 0.7 - t * 1.85)
          e.sequence = e.warn ? 0 : 1.85 * (1 - t)
          lord(p, a, e, i)
        })
      }
    e.boss = false
    e.sequence = 0
    for (let k = 0; k < 11; k++) {
      a.theme = k
      for (const [v, mode] of [
        ...biomes[k].cast.map((m: string[]) => m[2]),
        tactics[k],
        ...(k < 9 ? [roamingModes[k], 'captain', 'captain'] : []),
      ].entries()) {
        for (let j = 0; j < (v >= 5 ? 3 : 1); j++) {
          Object.assign(e, {
            mode,
            type: v % 3,
            variant: v === 5 ? 0 : v === 6 || v === 4 ? 2 : v === 3 ? 3 : 0,
            pattern: j,
          })
          check('foe' + k + '-' + v + '-' + j, k === 0 && v === 5 ? 15 + j : -1, (t) => {
            e.warn = Math.max(
              0,
              (v >= 5 ? 0.68 : mode === 'touch' ? 0.27 : mode === 'thorn' || mode === 'mist' ? 0.4 : 0.55) *
                (1 - 2 * t),
            )
            e.release = e.warn ? 0 : 0.84 * (1 - t)
            opponent(p, a, e)
          })
        }
      }
    }
    a.boxes = []
    Object.assign(a.p, { x: 240, y: 135, angle: 0 })
    a.aim = { x: 345, y: 130 }
    for (const [h, hero] of Object.keys(heroes).entries()) {
      a.p.hero = hero
      for (const id of Object.keys(arms))
        for (const alt of arms[id].wait ? [false, true] : [false]) {
          const w = gear(id)
          a.slots = [w, null]
          w.cd = arms[id].cd
          startStroke(w, alt)
          check(
            hero + ' ' + id + ' ' + alt,
            id ===
              ['knight_sword', 'wooden_bow', 'wooden_staff', 'holy_staff', 'black_pistol', 'sniper'][h] &&
              !alt
              ? 9 + h
              : -1,
            (t) => {
              g.translate(-240, -126)
              w.stroke = w.span * (1 - t)
              drawPlayer(p, a)
            },
          )
        }
    }
    return { errors: errors.slice(0, 25), count: sequences.size, img: sheet.canvas.toDataURL() }
  })
  writeFileSync('artifacts/sequence11.png', Buffer.from(result.img.split(',')[1], 'base64'))
  console.log(result.count)
  expect(result.errors).toEqual([])
  expect(result.count).toBe(1328 + 34 * 2 * 11)
})
