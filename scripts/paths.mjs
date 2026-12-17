import { createServer } from 'vite'
const v = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' })
try {
  const { graph } = await v.ssrLoadModule('/src/world/map.ts')
  const { biomeFor } = await v.ssrLoadModule('/src/data/biomes.ts')
  const { stockRoom } = await v.ssrLoadModule('/src/data/loot.ts')
  const { upgrades, cards } = await v.ssrLoadModule('/src/data/rewards.ts')
  const { Arena } = await v.ssrLoadModule('/src/systems/arena.ts')
  const a = new Arena(7)
  let found = 0
  for (let seed = 0; seed < 3000000; seed++) {
    if (!cards(seed, 1, a).includes('coins2')) continue
    const g = graph(seed, 1)
    if (g[1].kind !== 'fight' || g[2].kind !== 'shop' || biomeFor(seed, 1) === 1) continue
    stockRoom(g[2], 1)
    if (!g[2].stock.includes('sun_bow')) continue
    const route = [1, 2, 3].map((f) => {
      const rooms = graph(seed, f)
      for (const r of rooms) stockRoom(r, f)
      return {
        theme: biomeFor(seed, f),
        dir: rooms[0].edges.indexOf(1),
        path: rooms
          .slice(
            1,
            rooms.findIndex((r) => r.kind === 'boss'),
          )
          .map((r) => (r.kind === 'event' ? 'event' + r.statue : r.kind)),
      }
    })
    if (
      !route.slice(0, 2).some((r) => r.path.includes('event2')) ||
      !route.some((r) => r.path.includes('chest'))
    )
      continue
    if (route[2].path.includes('elite') || route[1].path.includes('elite')) continue
    console.log(seed, JSON.stringify(route), cards(seed, 2, a), cards(seed, 3, a))
    if (++found >= 5) break
  }
} finally {
  await v.close()
}
