import type { Arena } from '../systems/arena'
import { round, move, dir, dist, steer, type Point } from '../core/math'
export const items: Record<
  string,
  { name: string; price: number; info: string; seconds: number; policy: string }
> = {}
function item(id: string, name: string, price: number, info: string, seconds = 0, policy = 'none') {
  items[id] = { name, price, info, seconds, policy }
}
item('health_potion', '生命药水', 2, '回复 2 生命')
item('mana_potion', '法术药水', 2, '回复 2 法术')
item('guard_potion', '减伤药水', 2, '敌伤 -1', 20)
item('power_potion', '增伤药水', 2, '主伤 +1', 20)
item('holy_elixir', '圣水药剂', 3, '回复 4 生命')
item('sage_mix', '贤者特调', 3, '回复 4 法术')
item('cocktail', '鸡尾酒', 3, '回复 2 生命和 2 法术')
item('mineral_water', '矿泉水', 3, '移速 +15%，40% 闪避敌伤', 20)
item('shield_will', '盾之意志', 3, '敌伤 -3', 20)
item('sword_will', '剑之意志', 3, '主伤 +3', 20)
item('lollipop', '棒棒糖', 3, '40% 主伤翻倍，失败仍消耗', 30)
item('bitter_tonic', '苦雾药剂', 3, '支付 1 生命，回满法术')
item('healing_roll', '绷带卷', 3, '每 2 秒回复 1 生命，共 6 次', 12)
item('goddess_kiss', '女神之吻', 4, '回满生命')
item('goddess_gift', '女神之赐', 4, '回满法术')
item('whetstone', '磨刀石', 4, '主伤 +6，可叠加数值', 20, 'amount')
item('pan', '平底锅', 4, '敌伤 -6，可延时', 20, 'time')
item('egg', '鸡蛋', 4, '召唤小鸡，每 25 秒触发随机效果')
item('rainbow_candy', '彩虹糖', 4, '主伤 +3，敌伤 -3，移速 +15%，加 3 盾，可叠加数值', 10, 'amount')
item('rainbow_star', '彩虹星星', 4, '免疫敌伤与地形伤害，可延时', 6.7, 'time')
item('shell', '空蝉壳', 2, '获得 2 护盾')
item('salt', '蓝盐', 2, '恢复 1 法术并获得 1 护盾')
item('spring', '发条簧', 2, '重置闪避，获得 1 护盾')
item('hourglass', '逆砂漏', 3, '重置双武器技能冷却')
item('coal', '炽心炭', 3, '支付 1 生命，获得 5 护盾')
item('flask', '萤光瓶', 3, '获得 1 次魔法盾并恢复 1 法术')
item('phoenix_tea', '凤羽茶', 4, '恢复 3 生命并获得 3 护盾')
item('mirror_seed', '镜界种子', 4, '获得 3 次魔法盾')
item('opal', '虹彩欧泊', 4, '重置技能和闪避，恢复 3 法术')
export const describeItem = (id: string) =>
  items[id].info + (items[id].seconds ? ' · ' + items[id].seconds + ' 秒' : '')
export function use(a: Arena, i: number) {
  const w = a.all[i]
  if (!w || !('item' in w) || w.count < 1) return false
  const id = w.item,
    d = items[id],
    p = a.p,
    b = a.buffs
  if (
    !d ||
    !p.hp ||
    (b[id] && d.policy === 'none') ||
    (id === 'egg' && a.pet) ||
    (id === 'bitter_tonic' && p.hp <= 1)
  )
    return false
  let active = true
  switch (id) {
    case 'shell':
      a.shield(2)
      break
    case 'salt':
      a.heal(0, 1)
      a.shield(1)
      break
    case 'spring':
      p.dodge = 0
      a.shield(1)
      break
    case 'hourglass':
    case 'opal':
      if (id === 'hourglass' && !a.equipped.some((g) => g.skill > 0)) return false
      for (const g of a.equipped) g.skill = 0
      if (id === 'opal') {
        p.dodge = 0
        a.heal(0, 3)
      }
      break
    case 'coal':
      if (p.hp <= 1) return false
      a.heal(-1)
      a.shield(5)
      break
    case 'flask':
      a.magic++
      a.heal(0, 1)
      break
    case 'phoenix_tea':
      a.heal(3)
      a.shield(3)
      break
    case 'mirror_seed':
      a.magic += 3
      break
    case 'health_potion':
    case 'holy_elixir':
    case 'goddess_kiss':
      if (p.hp >= p.max) return false
      a.heal(id === 'health_potion' ? 2 : id === 'holy_elixir' ? 4 : p.max)
      break
    case 'mana_potion':
    case 'sage_mix':
    case 'goddess_gift':
      if (p.mp >= p.cap) return false
      a.heal(0, id === 'mana_potion' ? 2 : id === 'sage_mix' ? 4 : p.cap)
      break
    case 'cocktail':
      if (p.mp >= p.cap && p.hp >= p.max) return false
      a.heal(2, 2)
      break
    case 'bitter_tonic':
      a.heal(-1, p.cap)
      break
    case 'lollipop':
      active = a.rng.next() < 0.4
      a.message = active ? '主伤翻倍' : '这颗糖没有生效'
      break
    case 'egg':
      a.pet = { x: p.x, y: p.y, t: 25 }
      break
    case 'whetstone':
      a.stone++
      break
    case 'rainbow_candy':
      a.candy++
      a.shield(3)
      break
    case 'healing_roll':
      a.roll = 2
      break
  }
  if (active && d.seconds) b[id] = d.policy === 'time' ? (b[id] || 0) + d.seconds : b[id] || d.seconds
  a.feats.items++
  if (!--w.count) a.put(i, null)
  return true
}
export function tickItems(a: Arena, dt: number) {
  const b = a.buffs,
    p = a.p
  if (b.healing_roll && (a.roll -= dt) <= 1e-7) {
    a.roll += 2
    a.heal(1)
  }
  const pet = a.pet
  if (!pet) return
  if (dist(pet, p) > 19) move(pet, steer(pet, p, a.boxes, 4), 115 * dt, a.boxes, 4)
  if ((pet.t -= dt) > 1e-7) return
  pet.t += 25
  const i = a.rng.int(7)
  if (i === 0) b.petPower = 10
  if (i === 1) b.petGuard = 10
  if (i === 2) a.heal(2)
  if (i === 3) a.heal(0, 2)
  if (i === 4) a.heal(-Math.min(1, round(p.hp - 0.1)))
  if (i === 5) a.shield(1)
  if (i === 6) b.petSpeed = 10
  a.message = '小鸡　' + ['主伤 +2', '敌伤 -2', '生命 +2', '法术 +2', '生命 -1', '护盾 +1', '移速 +15%'][i]
}
