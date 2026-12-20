import { design } from '../data/heirlooms'
import { wardrobe } from '../data/finery'
import { menu, zoo } from '../data/inn'
import { plans, gear } from '../data/weapons'
import { buffs } from '../data/rewards'
import { heroes } from '../data/heroes'
import { arms } from '../data/weapons'
import type { Save } from './save'
import type { Arena } from './arena'
export type Mod = { level: number; base: boolean; stones: string[] }
export const sites: Record<string, [string, number]> = {
  forge: ['烬花铁匠铺', 15],
  bar: ['月桂酒馆', 10],
  lab: ['炼金工坊', 12],
  den: ['宠物小屋', 12],
}
export const counters = [
  { key: 'forge', x: 92, label: '铁匠铺', description: '永久强化武器、镶嵌附魔，满级可切换外观。' },
  { key: 'lab', x: 165, label: '炼金工坊', description: '出发前调配一瓶药剂，自动放入背包。' },
  { key: 'den', x: 314, label: '宠物小屋', description: '领养旅伴，每次可带一只出战。' },
  { key: 'bar', x: 400, label: '酒馆', description: '出发前选择一杯特饮，效果持续整局。' },
]
export const drinks: Record<string, string> = {
  ...Object.fromEntries(Object.entries(menu).map(([k, v]) => [k, v[0]])),
  berry: '赤莓蜜露 · 生命上限 +2',

  moon: '月光花茶 · 法术上限 +3',
  foam: '岩盐奶盖 · 开局护盾 +4',
}
export const elixirs = ['health_potion', 'mana_potion', 'guard_potion', 'power_potion']
export const pets: Record<string, string> = {
  ...Object.fromEntries(Object.entries(zoo).map(([k, v]) => [k, v[0]])),
  cat: '雪靴猫 · 每 10 杀加 1 盾',
}
export const stones: Record<string, string> = {
  giant: '巨人 · 对首领 +12%',
  dawn: '晨曦 · 满血时伤害 +10%',
  night: '暮色 · 敌血低于三成时 +18%',
  hunt: '狩猎 · 对小怪 +9%',
  soul: '汲魂 · 击杀回 0.1 法术',
}
export const guildData = () => ({
  plans: [] as string[],
  built: [] as string[],
  skins: [] as string[],
  worn: [] as string[],
  sites: [] as string[],
  forge: {} as Record<string, Mod>,
  pets: [] as string[],
  pet: '',
})
export const slots = (id: string) => ([0, 3].includes(arms[id].price) ? 2 : 1)
export const mod = (): Mod => ({ level: 0, base: false, stones: [] })
export const cost = (id: string, level: number) => [2, 4, 6, 9, 12][level] * (arms[id].price || 4)
function unique(xs: string[], dict: object) {
  return (
    Array.isArray(xs) &&
    xs.every((x) => typeof x === 'string' && Object.hasOwn(dict, x)) &&
    new Set(xs).size === xs.length
  )
}
export function guildValid(s: Save) {
  const g = s.guild
  return (
    unique(g.plans, Object.fromEntries(plans.map((k) => [k, 1]))) &&
    unique(g.built, Object.fromEntries(g.plans.map((k) => [k, 1]))) &&
    (s.order === '' || g.built.includes(s.order)) &&
    (!g.built.length || g.sites.includes('forge')) &&
    unique(g.skins, { ...heroes, ...wardrobe }) &&
    unique(g.worn, { ...heroes, ...wardrobe }) &&
    new Set(g.worn.map((k) => wardrobe[k]?.id ?? k)).size === g.worn.length &&
    g.worn.every((i) => g.skins.includes(i)) &&
    unique(g.sites, sites) &&
    unique(g.pets, pets) &&
    (!g.pets.length || g.sites.includes('den')) &&
    (g.pet === '' || g.pets.includes(g.pet)) &&
    (s.drink === '' ||
      (typeof s.drink === 'string' && g.sites.includes('bar') && Object.hasOwn(drinks, s.drink))) &&
    (s.flask === '' || (g.sites.includes('lab') && elixirs.includes(s.flask))) &&
    typeof g.forge === 'object' &&
    !Array.isArray(g.forge) &&
    Object.entries(g.forge).every(
      ([id, m]) =>
        g.sites.includes('forge') &&
        Object.hasOwn(arms, id) &&
        Number.isInteger(m.level) &&
        m.level >= 0 &&
        m.level <= 5 &&
        typeof m.base === 'boolean' &&
        (!m.base || m.level === 5) &&
        unique(m.stones, stones) &&
        m.stones.length <= slots(id),
    )
  )
}
export function transact(s: Save, op: string, id: string, k = '', stone = '') {
  const g = s.guild
  if (s.runInProgress) return false
  function pay(n: number) {
    if (!Number.isSafeInteger(n) || n < 0 || s.metaGold < n) return false
    s.metaGold -= n
    return true
  }
  const owner = wardrobe[id]?.id ?? id
  if (op === 'skin' && s.unlockedCharacterIds.includes(owner)) {
    if (!g.skins.includes(id)) {
      if (!pay(wardrobe[id]?.price ?? 12)) return false
      g.skins.push(id)
    }
    if (g.worn.includes(id)) g.worn = g.worn.filter((v) => v !== id)
    else g.worn = [...g.worn.filter((k) => (wardrobe[k]?.id ?? k) !== owner), id]
    return true
  }
  if (op === 'build' && Object.hasOwn(sites, id) && !g.sites.includes(id) && pay(sites[id][1])) {
    g.sites.push(id)
    return true
  }
  if (
    op === 'bar' &&
    g.sites.includes(op) &&
    !s.drink &&
    Object.hasOwn(drinks, id) &&
    pay(menu[id]?.[1] ?? 3)
  ) {
    s.drink = id
    return true
  }
  if (op === 'lab' && g.sites.includes(op) && !s.flask && elixirs.includes(id) && pay(2)) {
    s.flask = id
    return true
  }
  if (op === 'den' && g.sites.includes(op) && Object.hasOwn(pets, id)) {
    if (!g.pets.includes(id)) {
      if (!pay(zoo[id]?.[1] ?? 8)) return false
      g.pets.push(id)
    }
    g.pet = g.pet === id ? '' : id
    return true
  }
  if (!g.sites.includes('forge') || !Object.hasOwn(arms, id)) return false
  if (op === 'craft' && g.plans.includes(id) && !g.built.includes(id) && pay(design[id].fee)) {
    g.built.push(id)
    s.order = id
    return true
  }
  if (op === 'order' && g.built.includes(id)) {
    s.order = s.order === id ? '' : id
    return true
  }
  const m = g.forge[id] ?? mod(),
    i = Number(k)
  if (op === 'up' && m.level < 5 && pay(cost(id, m.level))) m.level++
  else if (op === 'look' && m.level === 5) m.base = !m.base
  else if (
    op === 'set' &&
    ['0', '1'].includes(k) &&
    i < slots(id) &&
    i <= m.stones.length &&
    Object.hasOwn(stones, stone) &&
    !m.stones.includes(stone) &&
    pay(m.stones[i] ? 10 : 5)
  )
    m.stones[i] = stone
  else return false
  g.forge[id] = m
  return true
}
export function prepare(a: Arena, s: Save) {
  a.forge = s.guild.forge
  a.companion = s.guild.pet
  const p = a.p
  if (s.drink === 'berry') {
    p.max += 2
    p.hp += 2
  }
  if (s.drink === 'wind') p.speed *= 1.12
  if (s.drink === 'moon') {
    p.cap += 3
    p.mp += 3
  }
  if (s.drink === 'foam') a.shield(4)
  const r = a.rng.fork('brew')
  a.drink = s.drink
  switch (s.drink) {
    case 'beer':
      p.max++
      p.hp++
      break
    case 'blue':
      p.mp += 2
      p.cap += 2
      break
    case 'blood':
      p.max = Math.max(1, p.max - 1)
      p.hp = Math.min(p.hp, p.max)
      break
    case 'giant':
      p.speed *= 0.9
      break
    case 'forget':
      a.slots[0] = gear(
        r.pick(Object.keys(arms).filter((k) => arms[k].price > 0 && !a.equipped.some((w) => w.id === k))),
      )
      break
    case 'soup': {
      const pair = r.shuffle(Object.values(buffs)).slice(0, 2)
      pair.forEach((v) => v.apply(a))
      const curse = r.int(3)
      if (!curse) p.rate *= 1.12
      else if (curse === 1) p.speed *= 0.88
      else p.cap = p.mp = Math.max(1, p.cap - 1)
      a.message =
        pair.map((v) => v.name).join(' · ') + ' / ' + ['攻速下降', '移速下降', '法术上限 −1'][curse]
      break
    }
    case 'god': {
      const i = r.int(3)
      if (!i) a.magic += 5
      else if (i === 1) p.atk += 2
      else {
        p.max += 4
        p.hp += 4
      }
      a.message = ['神恩 · 五次免伤', '神恩 · 攻击 +2', '神恩 · 生命 +4'][i]
    }
  }
  if (s.order) a.insert(gear(s.order))
  if (s.flask) a.insert({ item: s.flask, count: 1 })
}
