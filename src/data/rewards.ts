import { draw, instance, weighted } from './loot'
import { Random } from '../core/random'
import { arms } from './weapons'
import type { Arena } from '../systems/arena'
export const buffs: Record<string, { name: string; price: number; apply: (a: Arena) => void }> = {}
for (const i of [1, 2, 3]) {
  buffs['hp' + i] = {
    name: '生命上限 +' + (i + 1),
    price: i,
    apply: (a) => {
      a.p.max += i + 1
      a.heal(i + 1)
    },
  }
  buffs['mp' + i] = {
    name: '法术上限 +' + i,
    price: i,
    apply: (a) => {
      a.p.cap += i
      a.heal(0, i)
    },
  }
  buffs['atk' + i] = {
    name: '主伤害 +' + i,
    price: i,
    apply: (a) => {
      a.p.atk += i
    },
  }
  if (i < 3) buffs['shield' + i] = { name: '初始护盾 +' + (i + 2), price: i, apply: (a) => a.shield(i + 2) }
}
buffs.def3 = {
  name: '敌伤 -1（常驻上限80%）',
  price: 3,
  apply: (a) => {
    a.p.def++
  },
}
export function pool(r: Random, count: number, ids = Object.keys(arms).filter((id) => arms[id].price > 0)) {
  return r.shuffle(ids).slice(0, count)
}
export function cards(seed: number, floor: number, a: Arena) {
  const r = new Random(seed).fork('choice' + floor)
  const level = () => 1 + weighted(r, [60, 30, 10])
  const growth = r.pick(
    ['life' + level(), 'mana' + level(), 'attack', 'speed', 'rapid'].filter((id) => useful(a, id)),
  )
  const resource = r.pick(
    ['armor' + level(), 'coins' + (1 + r.int(2)), 'recover'].filter((id) => useful(a, id)),
  )
  const special = Object.keys(talents).filter((k) => !a.talents.has(k))
  const reward = floor > 1 && special.length && r.next() < 0.55 ? r.pick(special) : resource
  return r.shuffle([growth, reward, 'gift' + r.int(3)])
}
export const upgrades: Record<string, { name: string; apply: (a: Arena, r: Random) => boolean }> = {}
function up(id: string, name: string, change: (a: Arena) => void) {
  upgrades[id] = {
    name,
    apply: (a) => {
      change(a)
      return true
    },
  }
}
for (const i of [1, 2, 3]) {
  up('life' + i, '生命上限 +' + i, (a) => {
    a.p.max += i
    a.heal(i)
  })
  up('mana' + i, '法术上限 +' + i, (a) => {
    a.p.cap += i
    a.heal(0, i)
  })
  up('armor' + i, '护盾 +' + (i + 1), (a) => a.shield(i + 1))
  if (i < 3)
    up('coins' + i, '局内金币 +' + i, (a) => {
      a.gold += i
    })
}
up('attack', '主伤 +1', (a) => {
  a.p.atk++
})
up('speed', '移动速度 +5%', (a) => {
  a.haste = Math.min(0.15, a.haste + 0.05)
})
up('rapid', '攻击间隔 ×0.9', (a) => {
  a.p.rate = Math.max(0.75, a.p.rate * 0.9)
})
up('recover', '回复 2 生命和 1 法术', (a) => a.heal(2, 1))
for (const [i, name] of ['普通道具', '珍贵道具', '2 金武器'].entries())
  upgrades['gift' + i] = { name: '随机' + name, apply: (a, r) => a.insert(instance(draw(r, [3, 4, 1][i]))) }
export const wealth = {
  goldbody: '黄金之躯 · 每 5 金 +1 盾，上限 4',
  wealth: '富可敌国 · 每金增伤 1%，上限 20%',
  stake: '一掷千金 · 有余金时伤害技能耗 1 金翻倍',
  poor: '穷途末路 · 余额为零增伤 25%',
  miser: '守财奴 · 连清三房不消费 +2 金',
  credit: '金钱至上 · 缺蓝时按 1 金抵 1 蓝',
  huntergold: '赏金猎人 · 击败精英 +3 金',
  luxury: '奢侈主义 · 消费后 8 秒攻速 +25%',
}
export const talents: Record<string, string> = {
  ...wealth,
  ember_oath: '火誓 · 每 5 杀回复 1 生命',
  moon_well: '月井 · 每 4 杀回复 1 法术',
  feather: '轻羽 · 闪避冷却缩短 20%',
  bastion: '堡垒 · 每次清房获得 1 护盾',
  gilded: '镀金 · 每次清房多得 1 金',
  pulse: '脉冲 · 闪避时对周围造成 4 伤害',
  glass: '琉璃 · 满血时主伤 +2',
  vengeance: '反攻 · 半血以下主伤 +3',
  tide: '海潮 · 每次清房技能冷却减少 3 秒',
  oracle: '先知 · 每 8 杀获得一次魔法盾',
}
for (const [id, name] of Object.entries(talents)) up(id, name, (a) => a.talents.add(id))
export function useful(a: Arena, id: string) {
  if (talents[id]) return !a.talents.has(id)
  if (id === 'speed') return a.haste < 0.15
  if (id === 'rapid') return a.p.rate > 0.75
  if (id === 'recover') return a.p.hp < a.p.max || a.p.mp < a.p.cap
  if (id.startsWith('armor')) return a.p.shield + a.earth < a.p.max * 3 + 10
  return true
}
export function grant(a: Arena, seed: number, id: string) {
  return upgrades[id].apply(a, new Random(seed).fork('reward' + id))
}
