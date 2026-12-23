import { modes, milestones } from '../data/fate'
import { ledger, orders, goals } from './quests'
import { guildData, guildValid } from './guild'
import { Random } from '../core/random'
import { biomes } from '../data/biomes'
import { marketPool } from '../data/loot'
import { heroes } from '../data/heroes'
import { arms } from '../data/weapons'
import { buffs, pool } from '../data/rewards'
export const training =
  import.meta.env.DEV &&
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).has('train')
export const key = training ? 'star-rift.training.v1' : 'star-rift.save.v1'
export type Score = {
  runId: string
  elapsedMs: number
  characterId: string
  weaponsAtEnd: string[]
  usedWeaponIds: string[]
  themeIds: string[]
  seed: number
  timestamp: number
}
export const randomSeed = () => crypto.getRandomValues(new Uint32Array(1))[0]
export function visit(seed = randomSeed()) {
  const r = new Random(seed)
  return {
    hubVisitId: seed,
    hubStock: { weapon: marketPool(r), buff: pool(r, 2, Object.keys(buffs)) },
    sharedRerolls: 3,
    weaponPurchased: false,
    buffPurchased: false,
    prepWeaponId: '',
    prepBuffId: '',
    order: '',
    drink: '',
    flask: '',
  }
}
export function fresh() {
  return {
    schemaVersion: 1,
    difficulty: 0,
    guild: guildData(),
    tasks: ledger(),
    metaGold: 5,
    unlockedCharacterIds: ['knight'],
    selectedCharacterId: 'knight',
    ...visit(),
    settings: { language: 'zh', muted: false, music: 40, sound: 50, reduce: false, zoom: 0, numbers: true },
    topRuns: [] as Score[],
    records: {} as Record<string, number[]>,
    lastSeed: null as number | null,
    runInProgress: '',
    lastSettledRunId: '',
  }
}
export type Save = ReturnType<typeof fresh>
const nat = (n: number) => Number.isSafeInteger(n) && n >= 0
const ids = (a: string[], obj: object) =>
  Array.isArray(a) &&
  a.length <= Object.keys(obj).length &&
  a.every((i) => typeof i === 'string' && Object.hasOwn(obj, i))
export function valid(s: Save) {
  try {
    const h = s.hubStock
    return (
      s.schemaVersion === 1 &&
      !!s.records &&
      typeof s.records === 'object' &&
      !Array.isArray(s.records) &&
      Object.keys(s.records).every((k) => modes.includes(k)) &&
      Object.values(s.records).every((v) => Array.isArray(v) && v.length <= 3 && v.every(nat)) &&
      (s.lastSeed === null || (nat(s.lastSeed) && s.lastSeed <= 4294967295)) &&
      guildValid(s) &&
      Array.isArray(s.tasks.active) &&
      s.tasks.active.every((i) => nat(i) && orders[i]) &&
      new Set(s.tasks.active).size === s.tasks.active.length &&
      s.tasks.progress.length === orders.length &&
      s.tasks.progress.every((n, i) => nat(n) && n <= goals[i]) &&
      nat(s.tasks.claimed) &&
      Array.isArray(s.tasks.heroes) &&
      Array.isArray(s.tasks.lords) &&
      nat(s.metaGold) &&
      nat(s.difficulty) &&
      s.difficulty <= 10 &&
      nat(s.hubVisitId) &&
      s.hubVisitId <= 4294967295 &&
      nat(s.sharedRerolls) &&
      s.sharedRerolls <= 3 &&
      ids(s.unlockedCharacterIds, heroes) &&
      new Set(s.unlockedCharacterIds).size === s.unlockedCharacterIds.length &&
      s.unlockedCharacterIds.includes(s.selectedCharacterId) &&
      s.unlockedCharacterIds.includes('knight') &&
      ids(h.weapon, arms) &&
      h.weapon.every((k) => arms[k].price > 0) &&
      h.weapon.length === 3 &&
      new Set(h.weapon).size === 3 &&
      ids(h.buff, buffs) &&
      h.buff.length === 2 &&
      new Set(h.buff).size === 2 &&
      (s.weaponPurchased === true
        ? h.weapon.includes(s.prepWeaponId)
        : s.weaponPurchased === false && s.prepWeaponId === '') &&
      (s.buffPurchased === true
        ? h.buff.includes(s.prepBuffId)
        : s.buffPurchased === false && s.prepBuffId === '') &&
      (s.settings.language === undefined || ['zh', 'en'].includes(s.settings.language)) &&
      [0, 2, 3, 4].includes(s.settings.zoom) &&
      typeof s.settings.numbers === 'boolean' &&
      typeof s.settings.muted === 'boolean' &&
      typeof s.settings.reduce === 'boolean' &&
      [s.settings.music, s.settings.sound].every((x) => nat(x) && x <= 100) &&
      [s.runInProgress, s.lastSettledRunId].every((x) => typeof x === 'string' && x.length <= 80) &&
      Array.isArray(s.topRuns) &&
      s.topRuns.length <= 3 &&
      new Set(s.topRuns.map((o) => o.runId)).size === s.topRuns.length &&
      s.topRuns.every((v, i) => !i || s.topRuns[i - 1].elapsedMs <= v.elapsedMs) &&
      s.topRuns.every(
        (v) =>
          typeof v.runId === 'string' &&
          v.runId.length > 0 &&
          v.runId.length <= 80 &&
          nat(v.seed) &&
          v.seed <= 4294967295 &&
          v.weaponsAtEnd.length <= 2 &&
          nat(v.elapsedMs) &&
          nat(v.timestamp) &&
          typeof v.characterId === 'string' &&
          Object.hasOwn(heroes, v.characterId) &&
          ids(v.weaponsAtEnd, arms) &&
          ids(v.usedWeaponIds, arms) &&
          Array.isArray(v.themeIds) &&
          [3, 4].includes(v.themeIds.length) &&
          v.themeIds.every((t, i) => biomes.slice(i * 3, i * 3 + 3).some((b) => b.name === t)),
      )
    )
  } catch {
    return false
  }
}
export function recruit(s: Save, id: string) {
  if (!Object.hasOwn(heroes, id)) return false
  if (!s.unlockedCharacterIds.includes(id)) {
    if (s.metaGold < 2) return false
    s.metaGold -= 2
    s.unlockedCharacterIds.push(id)
  }
  s.selectedCharacterId = id
  return true
}
export function buy(s: Save, tab: 'weapon' | 'buff', id: string) {
  if (s[tab === 'weapon' ? 'weaponPurchased' : 'buffPurchased'] || !s.hubStock[tab].includes(id))
    return false
  const item = tab === 'weapon' ? arms[id] : buffs[id]
  if (!item || item.price <= 0 || s.metaGold < item.price) return false
  s.metaGold -= item.price
  if (tab === 'weapon') {
    s.weaponPurchased = true
    s.prepWeaponId = id
  } else {
    s.buffPurchased = true
    s.prepBuffId = id
  }
  return true
}
export function reroll(s: Save, tab: 'weapon' | 'buff') {
  if ((!s.sharedRerolls && !s.metaGold) || (tab === 'weapon' ? s.weaponPurchased : s.buffPurchased))
    return false
  const r = new Random(s.hubVisitId).fork(
    tab + (s.sharedRerolls || 'paid' + s.metaGold + s.hubStock[tab].join(',')),
  )
  s.hubStock[tab] = tab === 'weapon' ? marketPool(r) : pool(r, 2, Object.keys(buffs))
  if (s.sharedRerolls) s.sharedRerolls--
  else s.metaGold--
  return true
}
export function settle(
  s: Save,
  score: Score,
  gold: number,
  win: boolean,
  rank = true,
  floor = 3,
  story = true,
  fullPayout = win,
) {
  if (!nat(gold) || !score.runId || s.runInProgress !== score.runId || score.runId === s.lastSettledRunId)
    return false
  if (win && story) s.difficulty = Math.min(10, s.difficulty + (floor === 4 ? 2 : 1))
  s.metaGold += fullPayout ? gold : Math.floor(gold / 2)
  if (win && rank)
    s.topRuns = [...s.topRuns, score]
      .sort((a, b) => a.elapsedMs - b.elapsedMs || a.timestamp - b.timestamp)
      .slice(0, 3)
  s.lastSettledRunId = score.runId
  s.runInProgress = ''
  Object.assign(s, visit())
  return true
}
export function recordChallenge(s: Save, key: string, score: number) {
  if (!modes.includes(key) || !nat(score) || !score) return ''
  s.records[key] = [...(s.records[key] || []), score]
    .sort((x, y) => (key === 'mirror' ? x - y : y - x))
    .slice(0, 3)
  const [goal, look] = milestones[key]
  if (score < goal || s.guild.skins.includes(look)) return ''
  s.guild.skins.push(look)
  return look
}
export class Storage {
  data = fresh()
  error = ''
  raw = ''
  load() {
    try {
      this.raw = localStorage.getItem(key) ?? ''
      if (this.raw) {
        const s = JSON.parse(this.raw)
        if (s.schemaVersion === 1 && s.settings) {
          s.records ??= {}
          s.lastSeed ??= null
          s.difficulty ??= 0
          s.tasks ??= ledger()
          s.guild ??= guildData()
          s.guild.skins ??= []
          s.guild.worn ??= []
          s.guild.plans ??= []
          s.guild.built ??= []
          s.order ??= ''
          s.drink ??= ''
          s.flask ??= ''
          s.settings.language ??= 'zh'
          s.settings.zoom ??= 0
          s.settings.numbers ??= true
        }
        if (!valid(s)) throw Error()
        this.data = s
      } else if (localStorage.getItem(key) !== null) throw Error()
      if (this.data.runInProgress) {
        this.data.lastSettledRunId = this.data.runInProgress
        this.data.runInProgress = ''
        Object.assign(this.data, visit())
      }
      this.change(() => true)
    } catch {
      this.error = '存档无法读取或版本不兼容，原数据已保留'
    }
  }
  resetting = false
  replace(data: Save) {
    this.resetting = true
    try {
      return this.change((s) => {
        Object.assign(s, data)
        return true
      })
    } finally {
      this.resetting = false
    }
  }
  change(fn: (s: Save) => boolean) {
    if (this.error.includes('原数据已保留') && !this.resetting) return false
    const s = structuredClone(this.data)
    if (!fn(s) || !valid(s)) return false
    try {
      if ((localStorage.getItem(key) ?? '') !== this.raw) {
        this.error = '存档已在其他窗口改变，请重新载入'
        return false
      }
      const raw = JSON.stringify(s)
      localStorage.setItem(key, raw)
      this.data = s
      this.raw = raw
      this.error = ''
      return true
    } catch {
      this.error = '存档写入失败，请检查浏览器存储空间或权限'
      return false
    }
  }
}
export const store = new Storage()
