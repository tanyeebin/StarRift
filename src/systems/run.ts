import { ascend } from './ascent'
import { sentries, tactics, bossName, roaming, flying } from '../data/rivals'
import { captains } from './captains'
import { combat } from '../data/balance'
import { difference, type Snapshot } from './statistics'
import { layout, spawnSites } from '../world/layout'
import { biomes, biomeFor } from '../data/biomes'
import { initialize } from './passives'
import { gear, arms } from '../data/weapons'
import { shrineOrder, catalog, instance, stockRoom, marketPool } from '../data/loot'
import { buffs, cards, grant, upgrades, useful } from '../data/rewards'
import { trialGraph, type Room, sector, graph, destination, opposite, entrance, exits } from '../world/map'
import { Arena, mob, forest, type Controls } from './arena'
import { Random } from '../core/random'
import type { Save, Score } from './save'
import { dist, center } from '../core/math'
export class Run extends Arena {
  trial?: { rooms: Room[]; parent: Room; x: number; y: number }
  trials = 0
  hiddenOffer = false
  bossStarted = 0
  resolveHidden(accept: boolean) {
    if (!this.hiddenOffer || this.floor !== 3 || !this.p.hp) return false
    this.hiddenOffer = false
    if (!accept) {
      this.victory = true
      return true
    }
    this.checkpoints.push(this.snapshot())
    this.floor = 4
    this.theme = biomeFor(this.seed, 4)
    this.themes.push(biomes[this.theme].name)
    this.beginStage(1)
    return true
  }
  contract = false
  stage = 1
  arrival = 0
  floor = 0
  rooms = graph(0, 1)
  room = this.rooms[0]
  themes: string[] = []
  spent = 0
  clearedCount = 0
  choice = true
  victory = false
  waves = 0
  delay = 0
  gate = 0
  version = 0
  constructor(
    public seed: number,
    public id: string,
    s: Save,
  ) {
    super(seed)
    this.difficulty = s.difficulty
    initialize(this, s.selectedCharacterId, s.prepWeaponId)
    if (s.prepBuffId) buffs[s.prepBuffId].apply(this)
  }
  readonly checkpoints: Snapshot[] = []
  snapshot(): Snapshot {
    const { lost, healed, mana, strikes } = this.stats
    return {
      seconds: this.time,
      kills: this.kills,
      earned: this.gold + this.spent,
      spent: this.spent,
      lost,
      healed,
      mana,
      strikes: { ...strikes },
    }
  }
  report() {
    return this.checkpoints.map((v, i) => difference(v, this.checkpoints[i + 1] ?? this.snapshot()))
  }
  get offers() {
    return cards(this.seed, this.floor + 1, this)
  }
  choose(id: string) {
    if (!this.choice || !this.offers.includes(id) || this.floor >= 3) return false
    const before = this.snapshot()
    if (!grant(this, this.seed ^ this.floor, id)) {
      this.message = '背包已满，请选择其他星火'
      return false
    }
    this.checkpoints.push(before)
    this.choice = false
    this.floor++
    this.theme = biomeFor(this.seed, this.floor)
    this.themes.push(biomes[this.theme].name)
    this.beginStage(this.contract && this.floor === 1 ? 3 : 1)
    return true
  }
  beginStage(stage: number) {
    this.stage = stage
    this.arrival = this.time
    this.rooms = sector(this.seed, this.floor, stage)
    const shrine = shrineOrder(this.seed, this.floor)[stage - 1]
    for (const r of this.rooms) stockRoom(r, Math.min(this.floor, 3), shrine)
    this.enter(0, -1)
    return true
  }
  enter(id: number, door: number) {
    this.leave()
    this.enemies = []
    const r = (this.room = this.rooms[id])
    r.visited = true
    this.locked = !r.cleared
    this.version++
    Object.assign(this.p, entrance(door), { dash: 0 })
    if (this.pet) Object.assign(this.pet, entrance(door))
    if (this.ally) Object.assign(this.ally, entrance(door))
    this.gate = 0.4
    this.delay = 0
    this.waves = 1
    const template = layout(r, this.theme)
    this.boxes = template.boxes
    if (door < 0 && ['shop', 'event', 'chest'].includes(r.kind)) {
      this.p.y = 157
      if (this.pet) this.pet.y = 157
      if (this.ally) this.ally.y = 157
    }
    this.terrain = template.terrain
    if (this.locked && r.kind === 'fight' && new Random(r.seed).fork('waves').int(2)) this.waves = 2
    if (this.locked) this.spawn()
  }
  spawn() {
    const r = this.room,
      rng = new Random(r.seed).fork('spawn' + this.waves)
    this.waves--
    if (r.kind === 'boss') {
      const theme = biomes[this.theme],
        e = mob(
          2,
          240,
          136,
          Math.round(theme.hp * combat.bossHealth[this.floor - 1] * (this.trial ? 0.8 : 1)),
          theme.boss,
        )
      if (!this.trial) this.bossStarted = this.time
      e.variant = this.contract && this.floor === 1 ? 0 : new Random(r.seed).fork('sovereign').int(3)
      e.name = bossName(this.theme, e.variant)
      e.r = 16
      e.boss = true
      e.mode = 'boss'
      e.pattern = -1
      e.speed = 16
      e.damage = (this.floor + 1) * 0.5
      this.enemies = [ascend(e, this.difficulty)]
      return
    }
    const spawns = rng.shuffle(spawnSites(this.boxes, this.terrain)).filter((v) => dist(v, this.p) > 46)
    const elite = r.kind === 'elite',
      multi = !elite && !!new Random(r.seed).fork('waves').int(2)
    const total = elite
      ? this.floor + 2
      : combat.reinforcements[this.floor - 1] +
        2 +
        this.floor +
        new Random(r.seed).fork('count').int(2 + this.floor)
    const count = multi ? Math.floor((total + this.waves) / 2) : total
    if (spawns.length < count) {
      for (const pt of rng.shuffle(spawnSites(this.boxes, this.terrain, 8))) {
        if (dist(pt, this.p) > 46 && spawns.every((o) => dist(pt, o) >= 19)) spawns.push(pt)
        if (spawns.length >= count) break
      }
    }
    this.enemies = spawns.slice(0, count).map((v, i) => {
      const type = rng.int(3),
        [name, hp, mode] = biomes[this.theme].cast[type]
      const e = mob(type, v.x, v.y, hp, name)
      e.mode = mode
      e.cd += i * 0.14
      e.speed += this.floor * 3
      e.damage = this.floor === 1 ? 1 : (this.floor + Number(type === 2)) * 0.5
      if (!elite && this.theme < 9 && this.stage === 2 && i === 0) {
        e.variant = 2
        e.name = roaming[this.theme]
        e.mode = ['triple', 'bubble', 'seek', 'orb', 'mist', 'turret', 'fire', 'arrows', 'bolt'][this.theme]
        e.speed = 31 + this.floor * 2
      }
      if (!elite && i === Math.min(count, spawns.length) - 1 && (!multi || this.waves === 0)) {
        e.name = sentries[this.theme]
        e.mode = tactics[this.theme]
        e.variant = 3
        e.hp = e.max = biomes[this.theme].cast[0][1] + this.floor
        e.damage = Math.max(1, this.floor * 0.5)
      }
      if (!i && elite) {
        e.max = e.hp = 18 + this.floor * 14
        e.speed = 33 + this.floor * 3
        e.r = 10
        e.damage = 1 + this.floor * 0.5
        e.elite = true
        e.mode = 'captain'
        e.pattern = rng.int(3)
        e.variant = this.stage === 2 ? 2 : 0
        e.name = e.variant ? flying[this.theme] + '领主' : captains[this.theme]
      }
      return ascend(e, this.difficulty)
    })
  }
  cleared() {
    if (this.room.cleared || !this.locked || this.delay > 0) return
    if (this.waves > 0) {
      this.delay = 0.6
      return
    }
    // A trial returns to a different scene. Let the defeated boss disperse before leaving.
    if (this.trial && this.fallen.some((e) => e.boss)) return
    this.room.cleared = true
    if (this.talents.has('bastion')) this.shield(1)
    if (this.talents.has('tide')) for (const w of this.equipped) w.skill = Math.max(0, w.skill - 3)
    this.clearedCount++
    this.dangers = []
    this.bullets = []
    this.locked = false
    const boss = this.room.kind === 'boss',
      amount = (boss ? 3 : this.room.kind === 'elite' ? 2 : 1) + Number(this.talents.has('gilded'))
    if (!boss) this.heal(0, 0.5)
    this.cues.add('coin')
    this.gold += amount
    this.message = '肃清　+' + amount + ' 金'
    if (boss && this.trial) {
      const { rooms, parent, x, y } = this.trial
      this.trial = undefined
      this.trials++
      this.rooms = rooms
      this.enter(parent.id, -1)
      Object.assign(this.p, { x, y })
      parent.ground.push(...parent.prize.map(instance))
      this.message = '试炼胜利　·　两件奖励已落在房心'
    } else if (boss && this.floor >= 3) {
      if (this.p.hp && this.floor === 3 && this.time - this.bossStarted <= combat.hiddenSeconds + 1e-6)
        this.hiddenOffer = true
      else this.victory = true
    }
  }
  step(c: Controls, dt: number) {
    if (this.victory || this.hiddenOffer) {
      this.tickFallen(dt)
      return
    }
    if (this.choice || !this.p.hp) return
    if (this.trial && !this.enemies.length && this.fallen.some((e) => e.boss)) {
      this.tickFallen(dt)
      this.cleared()
      return
    }
    this.gate -= dt
    if (this.delay > 0 && (this.delay -= dt) <= 0) this.spawn()
    super.step(c, dt)
    const d = destination(this.p, this.room)
    if (this.p.hp && !this.hiddenOffer && !this.victory && d >= 0 && !this.locked && this.gate <= 0)
      this.enter(this.room.edges[d], opposite(d))
  }
  get near() {
    return !this.locked && dist(this.p, center) < 36
  }
  get facility() {
    const r = this.room
    return (
      r.kind === 'portal' ||
      (r.kind === 'boss' && this.floor < 3) ||
      (r.kind === 'event' && !r.opened) ||
      (r.kind === 'chest' && r.loot.length > 0) ||
      r.kind === 'shop'
    )
  }
  interact() {
    if (!this.near) return ''
    const r = this.room
    if (r.kind === 'portal' && this.stage < 3) {
      this.beginStage(this.stage + 1)
      return 'portal'
    }
    if (r.kind === 'boss' && this.floor < 3) {
      this.choice = true
      return 'choice'
    }
    if (r.kind === 'event' && !r.opened) return 'statue'
    if (r.kind === 'chest') {
      r.opened = true
      if (r.loot.length) return 'chest'
    }
    if (r.kind === 'shop') return 'shop'
    return ''
  }
  pray() {
    const r = this.room,
      p = this.p
    if (!this.near || r.kind !== 'event' || r.opened || this.trial) return false
    if (r.statue === 0) {
      const random = new Random(r.seed).fork('goddess')
      const id = random
        .shuffle(Object.keys(upgrades))
        .find((k) => useful(this, k) && grant(this, r.seed, k))
      if (!id) return false
      this.message = '女神祝福　' + upgrades[id].name
    } else if (r.statue === 1) {
      if (r.blood ? p.hp <= r.cost : p.mp < r.cost) return false
      this.heal(r.blood ? -r.cost : 0, r.blood ? 0 : -r.cost)
      r.ground.push(...r.prize.map(instance))
      this.message = '献祭完成　·　奖励已落在房心'
    } else {
      this.trial = { rooms: this.rooms, parent: r, x: p.x, y: p.y }
      this.rooms = trialGraph(r.seed)
      this.enter(0, -1)
    }
    r.opened = true
    return true
  }
  drop(i: number) {
    const w = this.all[i]
    if (!w || this.locked || ('id' in w && w.away) || (i < 2 && this.equipped.length === 1)) return false
    this.room.ground.push(w)
    this.put(i, null)
    return true
  }
  pickup(i: number, slot = -1) {
    const list = this.room.ground,
      w = list[i]
    if (!w || !this.near) return false
    if (slot < 0) {
      if (!this.insert(w)) return false
      list.splice(i, 1)
    } else {
      const old = this.all[slot]
      if (!old || ('id' in old && old.away) || !this.put(slot, w)) return false
      list[i] = old
    }
    return true
  }
  refreshShop() {
    const r = this.room
    if (
      !this.near ||
      this.choice ||
      this.victory ||
      this.hiddenOffer ||
      !this.p.hp ||
      r.kind !== 'shop' ||
      this.gold < 1
    )
      return false
    const rng = new Random(r.seed).fork('market:' + r.refreshes)
    let next = marketPool(rng, Math.min(this.floor, 3))
    while (next.every((id, i) => id === r.stock[i])) next = marketPool(rng, Math.min(this.floor, 3))
    r.stock = next
    r.refreshes++
    this.gold--
    this.spent++
    return true
  }
  take(id: string, slot = -1) {
    const r = this.room,
      isShop = r.kind === 'shop',
      stock = isShop ? r.stock : r.loot
    const i = stock.indexOf(id),
      cost = isShop ? catalog[id]?.price : 0
    if (!this.near || (!isShop && !r.opened) || i < 0 || this.gold < cost || !catalog[id]?.price)
      return false
    if (slot < 0) {
      if (!this.insert(instance(id))) return false
    } else {
      const old = this.all[slot]
      if (!old || ('id' in old && old.away) || !this.put(slot, instance(id))) return false
      r.ground.push(old)
    }
    this.spent += cost
    this.gold -= cost
    stock.splice(i, 1)
    return true
  }
  score(): Score {
    return {
      runId: this.id,
      elapsedMs: Math.round(this.time * 1000),
      seed: this.seed,
      characterId: this.p.hero,
      weaponsAtEnd: this.slots.flatMap((w) => (w ? [w.id] : [])),
      usedWeaponIds: [...this.used],
      themeIds: this.themes,
      timestamp: Date.now(),
    }
  }
}
