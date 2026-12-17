// 只查看地图、奖励和演练测试所用种子，不修改浏览器或存档。
import { createServer } from 'vite'
const v = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' })
try {
  const { graph } = await v.ssrLoadModule('/src/world/map.ts')
  const { Run } = await v.ssrLoadModule('/src/systems/run.ts')
  const { fresh } = await v.ssrLoadModule('/src/systems/save.ts')
  const { biomeFor } = await v.ssrLoadModule('/src/data/biomes.ts')
  const { Random } = await v.ssrLoadModule('/src/core/random.ts')
  const { stockRoom } = await v.ssrLoadModule('/src/data/loot.ts')
  let found = 0
  for (let seed = 1; seed < 1800000; seed++) {
    const rooms = graph(seed, 1)
    if (rooms[1].kind !== 'fight' || rooms[2].kind !== 'shop') continue
    stockRoom(rooms[2], 1)
    if (!rooms[2].stock.includes('sun_bow')) continue
    const s = fresh()
    s.selectedCharacterId = 'angel'
    const a = new Run(seed, 'sample', s)
    if (!a.offers.includes('coins2')) continue
    const levels = [1, 2, 3].map((f) => {
      const g = graph(seed, f)
      return [
        biomeFor(seed, f),
        g[0].edges.indexOf(1),
        g
          .slice(
            1,
            g.findIndex((r) => r.kind === 'boss'),
          )
          .map((r) => r.kind),
      ]
    })
    if (
      levels[0][2].includes('elite') ||
      levels[2][2].includes('elite') ||
      levels[2][2].filter((k) => k === 'fight').length > 1
    )
      continue
    a.choose('coins2')
    a.enter(1, (levels[0][1] + 2) % 4)
    const first = a.enemies.map((e) => [e.name, e.x, e.y])
    if (a.waves || a.enemies.reduce((s, e) => s + e.hp, 0) > 42) continue
    a.choice = true
    const buffs2 = a.offers
    a.choose(buffs2[0])
    a.choice = true
    const buffs3 = a.offers
    console.log(buffs2, buffs3)
    console.log(seed, JSON.stringify(levels), JSON.stringify(first), a.waves + 1)
    if (++found >= 10) break
  }
} finally {
  await v.close()
}
