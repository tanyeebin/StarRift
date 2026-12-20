import { Random } from '../core/random'
import type { Save } from './save'
import type { Run } from './run'
export const orders = [
  '弓类击败 30 敌',
  '击败森林首领',
  '完成三次融合',
  '闪避 20 次来袭',
  '击败熔炉战神',
  '30 秒内击败首领',
  '单层不用消耗品',
  '普通武器终结第三层首领',
  '全程无伤通关',
  '单武器通关',
  '不购买商品通关',
  '11 位角色各通关一次',
  '击败全部 33 名首领',
  '通关难度 Lv.10',
  '通关第四层',
]
export const goals = [30, 1, 3, 20, 1, 1, 1, 1, 1, 1, 1, 11, 33, 1, 1]
export const tier = (n: number) => (n < 4 ? 0 : n < 8 ? 1 : 2)
export const bounty = (n: number) => [5, 12, 30][tier(n)]
export function offers(seed: number) {
  const r = new Random(seed).fork('quests'),
    ids: number[] = []
  while (ids.length < 3) {
    const v = r.int(100),
      level = v < 60 ? 0 : v < 90 ? 1 : 2
    ids.push(r.pick(orders.map((_, i) => i).filter((i) => tier(i) === level && !ids.includes(i))))
  }
  return ids
}
export const ledger = () => ({
  active: [] as number[],
  progress: orders.map(() => 0),
  heroes: [] as string[],
  lords: [] as string[],
  claimed: 0,
})
export function task(s: Save, n: number) {
  const q = s.tasks
  if (s.runInProgress || !Number.isInteger(n) || !orders[n]) return false
  if (!q.active.includes(n)) {
    if (!offers(s.hubVisitId).includes(n) || q.claimed & (1 << n)) return false
    q.active.push(n)
  } else if (q.progress[n] >= goals[n]) {
    s.metaGold += bounty(n)
    q.progress[n] = 0
    q.claimed |= 1 << n
    q.active = q.active.filter((i) => i !== n)
    if (n === 11) q.heroes = []
    if (n === 12) q.lords = []
  } else return false
  return true
}
export function record(s: Save, a: Run) {
  const q = s.tasks
  q.claimed = 0
  if (a.contract) return
  if (q.active.includes(11) && a.victory && !q.heroes.includes(a.p.hero)) q.heroes.push(a.p.hero)
  if (q.active.includes(12)) q.lords = [...new Set([...q.lords, ...a.feats.bosses])]
  const f = a.feats
  const counts = [
    f.bows,
    f.forest,
    f.fusions,
    f.dodged,
    +f.bosses.includes('熔炉战神'),
    f.fast,
    f.clean,
    f.basic,
    +(!a.stats.lost && a.victory),
    +(a.used.size === 1 && a.victory),
    +(!a.purchases && a.victory),
    0,
    0,
    +(a.difficulty === 10 && a.victory),
    +(a.floor === 4 && a.victory),
  ]
  for (const n of q.active)
    q.progress[n] = Math.min(
      goals[n],
      n === 11 ? q.heroes.length : n === 12 ? q.lords.length : q.progress[n] + counts[n],
    )
}
