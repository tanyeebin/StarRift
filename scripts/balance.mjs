import { mkdirSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'
const v = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' })
try {
  const { Run } = await v.ssrLoadModule('/src/systems/run.ts')
  const { fresh } = await v.ssrLoadModule('/src/systems/save.ts')
  const { mob, controls } = await v.ssrLoadModule('/src/systems/arena.ts')
  const { gear, arms, charge } = await v.ssrLoadModule('/src/data/weapons.ts')
  const { heroes } = await v.ssrLoadModule('/src/data/heroes.ts')
  const { dist, dir, visible, steer } = await v.ssrLoadModule('/src/core/math.ts')
  const { biomes, biomeFor } = await v.ssrLoadModule('/src/data/biomes.ts')
  const samples = []
  // Test a fight and the boss from each generated floor, making no changes to combat rules.
  function challenge(seed, hero, id, floor) {
    const save = fresh()
    save.selectedCharacterId = hero
    const a = new Run(seed, 'balance', save)
    a.floor = floor - 1
    a.choose(a.offers.find((k) => !k.startsWith('gift')))
    const w = gear(id)
    a.slots = [w, null]
    const c = controls(),
      ranged = !['sword', 'hammer'].includes(arms[id].kind)
    for (const kind of ['fight', 'boss']) {
      const room = a.rooms.find((r) => r.kind === kind)
      a.enter(room.id, 2)
      for (let tick = 0; tick < 5400 && a.locked && a.p.hp > 0; tick++) {
        const p = a.p,
          target = a.enemies.slice().sort((x, y) => dist(x, p) - dist(y, p))[0]
        if (target) {
          const d = dist(target, p),
            sight = visible(p, target, a.walls, 2)
          c.aim = { x: target.x, y: target.y }
          if (tick % 6 === 0) {
            const t = !sight
              ? steer(p, target, a.walls)
              : dir(p, target) + (ranged ? (d < 45 ? 2.25 : d < 120 ? 1.48 : 0) : d < 22 ? 1.52 : 0)
            c.x = Math.round(Math.cos(t))
            c.y = Math.round(Math.sin(t))
            c.dash = !p.dodge && a.bullets.some((b) => b.source && dist(b, p) < 19)
          }
          c.fire = !arms[id].charge || w.held < charge(w, hero) - 1e-7
          c.alt = tick % 60 === 0
        } else {
          c.x = c.y = 0
          c.fire = c.alt = false
        }
        a.step(c, 1 / 60)
      }
      if (!a.p.hp || a.locked) break
    }
    const r = a.report()[0]
    const outcome =
      (!a.p.hp ? '阵亡' : a.locked ? '超时' : '过关') + (a.room.kind === 'fight' ? '·普通' : '·首领')
    return [
      seed,
      biomes[biomeFor(seed, floor)].name,
      arms[id].name,
      outcome,
      r.seconds.toFixed(1),
      r.kills,
      r.lost.toFixed(1),
      r.healed.toFixed(1),
      r.mana,
      r.earned,
      r.spent,
      r.weapons[0]?.percent ?? 0,
    ]
  }
  const lines = [
    '# 基础输出采样',
    '',
    '以下为纯逻辑模拟。在同一空场地距静止首领目标 15 像素，持续 60 秒，不施放技能、不受伤。弓蓄满即放。三种战斗随机流独立采样。数字不能代表实际通关时长或胜率。',
    '',
    '|角色|装备|种子 7|种子 83|种子 2026|',
    '|---|---|---:|---:|---:|',
  ]
  for (const [id, hero] of [
    ['knight_sword', 'knight'],
    ['wooden_bow', 'elf'],
    ['black_pistol', 'demon'],
    ['earth_hammer', 'knight'],
    ['sun_bow', 'angel'],
    ['authority_staff', 'knight'],
  ]) {
    for (const seed of [7, 83, 2026])
      for (let f = 1; f <= 3; f++) samples.push(challenge(seed, hero, id, f))
    const values = []
    for (const seed of [7, 83, 2026]) {
      const s = fresh()
      s.selectedCharacterId = hero
      const a = new Run(seed, 'sample', s),
        c = controls(),
        w = gear(id),
        e = mob(0, 255, 136, 100000)
      e.boss = true
      e.cd = 120
      e.speed = 0
      a.enemies = [e]
      a.slots = [w, null]
      a.locked = true
      a.choice = false
      a.boxes = []
      for (let j = 0; j < 3600; j++) {
        c.fire = !arms[id].charge || w.held < charge(w, hero) - 1e-7
        a.step(c, 1 / 60)
      }
      values.push(((e.max - e.hp) / 60).toFixed(2))
    }
    lines.push('|' + [heroes[hero].name, arms[id].name, ...values].join('|') + '|')
  }
  lines.push(
    '',
    '## 分层对抗模拟',
    '',
    '模拟 54 场独立样本。每组使用上表所示角色，以指定装备替换初武器。每层从满血新角色开始，选择首张非装备卡，直接进入该层首间普通战斗房，若清场则保留本层状态挑战首领。每房 90 秒超时，无购买与局外增益。以最近敌人为目标，近战接近，远程绕行，附近有弹幕则尝试闪避。只用指定武器。场景切换、距离判断和输入由脚本驱动，不能据此推断真人胜率。',
    '',
    '失血和恢复按实际生命变化统计，包含升级和代价，复活及护盾另计。时长以秒计，使用率为主攻击次数百分比。',
    '',
    '|种子|主题|装备|终点|秒|击杀|失血|恢复|耗蓝|收入|支出|使用率|',
    '|---:|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|',
    ...samples.map((row) => '|' + row.join('|') + '|'),
    '',
    '## 结论',
    '',
    '同一木桩近距离输出的差异很大。太阳弓无需蓄力和手动瞄准。天使与大厅防御增幅叠加后，伤害为 2 或以下的常规攻击可以完全抵消。该规则与策划一致，当前未改动伤害和价格。',
    '',
    '单套装备各 9 场过关数量如下。',
    '',
    '|武器|通过普通房并击败首领|',
    '|---|---:|',
    ...[...new Set(samples.map((row) => row[2]))].map(
      (k) =>
        '|' + k + '|' + samples.filter((row) => row[2] === k && row[3].startsWith('过关')).length + ' / 9|',
    ),
    '',
    '生产版实机操作和分层记录见 [测试报告](TEST_REPORT.md)。平衡验收仍需新手用初始装备试玩第一层，并与熟练玩家的无稀有装备路线对照。',
  )
  mkdirSync('docs', { recursive: true })
  writeFileSync('docs/BALANCE.md', lines.join('\n') + '\n')
} finally {
  await v.close()
}
