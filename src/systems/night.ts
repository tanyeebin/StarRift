import type { Run } from './run'
import { Random } from '../core/random'
import { plans, gear, recipes } from '../data/weapons'
import { grant, useful, talents } from '../data/rewards'
export const goods: [string, string, number, string, string][] = [
  ['神之钥匙', '下个未满级宝箱升一档', 5, 'Divine key', 'Upgrade the next non-max chest'],
  [
    '不稳定融合石',
    '将两栏不同的普通商店武器随机融合',
    8,
    'Flux stone',
    'Fuse two different equipped shop weapons',
  ],
  ['命运怀表', '星火三选一时可重抽一次', 6, 'Fate watch', 'Reroll a spark choice once'],
  [
    '贪婪宝珠',
    '每清房多得 2 金，后续敌人生命 +25%',
    5,
    'Greed orb',
    '+2 gold per room, future foes +25% HP',
  ],
  ['虚空背包', '本局增加两个背包格', 8, 'Void pack', 'Two extra bag slots'],
  ['武器复制器', '复制当前商店武器', 10, 'Duplicator', 'Copy equipped shop weapon'],
  ['禁忌魔典', '随机新天赋，移动速度降低 10%', 12, 'Forbidden tome', 'New talent, lose 10% speed'],
]
export function trade(a: Run, n: number, currency: string) {
  const item = goods[n]
  if (
    !item ||
    !Number.isInteger(n) ||
    a.sideSite !== 'night' ||
    !a.atSite ||
    a.choice ||
    a.locked ||
    !a.p.hp ||
    a.bought.has(n)
  )
    return false
  const cost = item[2],
    p = a.p,
    w = a.slots[a.active],
    r = new Random(a.room.seed).fork('night' + n)
  if (
    currency === 'gold'
      ? a.gold < cost
      : currency === 'hp'
        ? p.hp <= 2
        : currency === 'mp'
          ? p.cap <= 2
          : true
  )
    return false
  switch (n) {
    case 0:
      a.keysHeld++
      break
    case 1: {
      const [l, h] = a.slots
      if (
        !l ||
        !h ||
        l.away ||
        h.away ||
        l.id === h.id ||
        plans.includes(l.id) ||
        plans.includes(h.id) ||
        recipes[l.id] ||
        recipes[h.id]
      )
        return false
      a.cancel()
      a.slots = [gear(r.pick(Object.keys(recipes))), null]
      a.active = 0
      a.feats.fusions++
      break
    }
    case 2:
      a.watches++
      break
    case 3:
      if (a.orb) return false
      a.orb = true
      break
    case 4:
      if (a.bag.length !== 6) return false
      a.bag.push(null, null)
      break
    case 5:
      if (!w || w.away || plans.includes(w.id) || recipes[w.id] || !a.insert(gear(w.id))) return false
      break
    case 6: {
      const id = r.shuffle(Object.keys(talents)).find((id) => useful(a, id) && grant(a, a.room.seed, id))
      if (!id) return false
      p.speed *= 0.9
      a.message = talents[id]
      break
    }
  }
  if (currency === 'gold') a.pay(cost)
  else if (currency === 'hp') p.hp -= 2
  else {
    p.cap -= 2
    p.mp = Math.min(p.mp, p.cap)
  }
  a.purchases++
  a.bought.add(n)
  return true
}
