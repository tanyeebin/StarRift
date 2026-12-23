import { planChance, goldKing } from '../data/balance'
import { annex, round, duel, swarm, reflection } from './challenge'
import { modes } from '../data/fate'
import { trade } from './night'
import { prepare } from './guild'
import { ascend } from './ascent'
import { sentries, tactics, roamingModes, bossName, roaming, flying } from '../data/rivals'
import { captains } from './captains'
import { combat } from '../data/balance'
import { difference, type Snapshot } from './statistics'
import { layout, spawnSites } from '../world/layout'
import { biomes, biomeFor } from '../data/biomes'
import { initialize } from './passives'
import { plans, gear, arms } from '../data/weapons'
import {
  chestWeights,
  weighted,
  draw,
  shrineOrder,
  catalog,
  instance,
  stockRoom,
  marketPool,
} from '../data/loot'
import { buffs, cards, grant, upgrades, useful } from '../data/rewards'
import { trialGraph, type Room, sector, graph, destination, opposite, entrance, exits } from '../world/map'
import { Arena, mob, forest, type Controls } from './arena'
import { Random } from '../core/random'
import type { Save, Score } from './save'
import { dist, center } from '../core/math'
export class Run extends Arena {
  rule = ''
  target = -1
  depth = 1
  waveIndex = 0
  nextWave = 0
  payout = 0
  get fullPayout() {
    return this.victory || (this.rule === 'horde' && this.p.hp <= 0)
  }
  get challenge() {
    return modes.includes(this.rule)
  }
  get twins() {
    return !this.trial && (this.rule === 'dual' || (this.rule === 'endless' && this.depth % 3 === 0))
  }
  get points() {
    return this.rule === 'mirror'
      ? this.victory
        ? Math.round(this.time * 1000)
        : 0
      : this.rule === 'horde'
        ? Math.floor(this.time)
        : this.rule === 'rush'
          ? this.clearedCount
          : this.depth
  }
  trial?: { rooms: Room[]; parent: Room; x: number; y: number }
  purchases = 0
  offerFloor = 0
  usurper = false
  get shrineGold() {
    return !this.trial && this.room.kind === 'event' && this.stage === 2 && this.floor !== this.offerFloor
  }
  get atGreed() {
    return this.shrineGold && !this.locked && dist(this.p, { x: 322, y: 135 }) < 33
  }
  researched: string[] = []
  known: string[] = []
  finalLoot = false
  fastExit = false
  get carried() {
    return this.bag.flatMap((v) =>
      v && 'item' in v && v.item.startsWith('plan_') ? [v.item.slice(5)] : [],
    )
  }
  get exitGate() {
    if (!this.finalLoot || this.locked || this.room.kind !== 'boss' || !this.p.hp) return ''
    if (dist(this.p, { x: 159, y: 135 }) < 28) return 'retire'
    if (this.fastExit && this.floor === 3 && dist(this.p, { x: 321, y: 135 }) < 28) return 'ascend'
    return ''
  }
  trials = 0
  bossStarted = 0
  resolveHidden(accept: boolean) {
    if (this.exitGate !== (accept ? 'ascend' : 'retire')) return false
    this.finalLoot = this.fastExit = false
    if (!accept) {
      this.victory = true
      return true
    }
    this.checkpoints.push(this.snapshot())
    this.feats.items = 0
    this.floor = 4
    this.theme = this.target >= 27 ? Math.floor(this.target / 3) : biomeFor(this.seed, 4)
    this.themes.push(biomes[this.theme].name)
    this.beginStage(1)
    this.stageChoice = this.choice = true
    return true
  }
  contract = false
  stage = 1
  arrival = 0
  floor = 0
  rooms = graph(0, 1)
  room = this.rooms[0]
  themes: string[] = []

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
    this.researched = [...s.guild.built]
    this.known = [...s.guild.plans]
    this.difficulty = s.difficulty
    initialize(this, s.selectedCharacterId, s.prepWeaponId)
    if (s.prepBuffId) buffs[s.prepBuffId].apply(this)
    prepare(this, s)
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
  stageChoice = false
  get limit() {
    return combat.hiddenSeconds(this.difficulty)
  }
  keysHeld = 0
  orb = false
  bought = new Set<number>()
  watches = 0
  redraw = 0
  rerollSpark() {
    if (!this.choice || !this.watches) return false
    const prev = this.offers.join()
    for (let i = 0; i < 32; i++) {
      this.redraw++
      if (this.offers.join() !== prev) {
        this.watches--
        return true
      }
    }
    this.redraw -= 32
    return false
  }
  get offers() {
    if (this.stageChoice) return cards(this.room.seed ^ this.redraw, this.floor, this)
    return cards(this.seed ^ this.redraw, this.floor + 1, this)
  }
  choose(id: string) {
    if (!this.choice || !this.offers.includes(id) || (!this.stageChoice && this.floor >= 3)) return false
    const before = this.snapshot()
    if (!grant(this, this.stageChoice ? this.room.seed : this.seed ^ this.floor, id)) {
      this.message = '背包已满，请选择其他星火'
      return false
    }
    if (this.stageChoice) {
      this.stageChoice = this.choice = false
      this.arrival = this.time
      return true
    }
    this.checkpoints.push(before)
    this.choice = false
    this.feats.items = 0
    if (this.challenge) {
      round(this)
      return true
    }
    this.floor++
    this.theme = biomeFor(this.seed, this.floor)
    if (this.rule.startsWith('mark:')) this.target = Number(this.rule.slice(5))
    if (this.floor === 1 && ['forest', 'sea'].includes(this.rule)) this.theme = Number(this.rule === 'sea')
    if (Math.floor(this.target / 9) + 1 === this.floor) this.theme = Math.floor(this.target / 3)
    this.themes.push(biomes[this.theme].name)
    this.beginStage(this.contract && this.floor === 1 ? 3 : 1)
    return true
  }
  beginStage(stage: number) {
    this.stage = stage
    this.bought.clear()
    this.purchasedRelic = false
    this.arrival = this.time
    this.rooms = sector(
      this.rule === 'endless' ? new Random(this.seed).fork('end' + this.depth).seed : this.seed,
      this.floor,
      stage,
    )
    if (stage === 1 && this.rule === 'shops') annex(this, 'shop')
    if (stage === 1 && this.rule === 'elite') annex(this, 'elite')
    const shrine = shrineOrder(this.seed, this.floor)[stage - 1]
    for (const r of this.rooms)
      stockRoom(r, Math.min(this.floor, 3), shrine, this.drink === 'luck', this.researched)
    if (this.rule === 'luck')
      for (const r of this.rooms)
        if (r.kind === 'chest' && r.tier < 4)
          r.loot = [
            draw(new Random(r.seed), weighted(new Random(r.seed).fork('luck'), chestWeights[++r.tier])),
          ]
    this.enter(0, -1)
    return true
  }
  enter(id: number, door: number) {
    this.coins = []
    this.mark = undefined
    this.freshDrops.clear()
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
    if (this.sideSite) {
      // Keep the north-west props clear of the canopy, halo and approach.
      this.boxes[0].x = 94
      this.boxes[4].x = 209
      this.boxes.push({ x: 143, y: 116, w: 51, h: 22 })
    }
    if (this.shrineGold) this.boxes.push({ x: 306, y: 124, w: 32, h: 15 })
    if (door < 0 && ['shop', 'event', 'chest'].includes(r.kind)) {
      this.p.y = 157
      if (this.pet) this.pet.y = 157
      if (this.ally) this.ally.y = 157
    }
    this.terrain = template.terrain
    if (this.locked && r.kind === 'fight' && new Random(r.seed).fork('waves').int(2)) this.waves = 2
    if (this.challenge && this.rule !== 'endless') {
      this.boxes = []
      this.terrain = []
      this.p.y = 197
      this.waves = 0
      if (this.rule === 'mirror') return reflection(this)
      if (this.rule === 'horde') return swarm(this)
      this.waves = 1
    }
    if (this.locked) this.spawn()
  }
  defeated = new Set<number>()
  spawn() {
    this.defeated.clear()
    this.spawnWave()
    for (const e of this.enemies) {
      const boost = this.rule === 'endless' ? this.depth - 1 : 0
      e.max = e.hp = Math.ceil(e.max * (this.orb ? 1.25 : 1) * (1 + 0.18 * boost))
      e.speed *= 1 + Math.min(0.8, boost * 0.035)
    }
  }
  spawnWave() {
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
      if (!this.trial && Math.floor(this.target / 3) === this.theme) e.variant = this.target % 3
      e.name = bossName(this.theme, e.variant)
      e.r = 16
      e.boss = true
      e.mode = 'boss'
      e.pattern = -1
      e.speed = 16
      e.damage = (this.floor + 1) * 0.5
      this.enemies = [ascend(e, this.difficulty)]
      if (this.twins) {
        e.x = 181
        const other = structuredClone(e)
        other.variant = (e.variant + 1 + rng.int(2)) % 3
        other.name = bossName(this.theme, other.variant)
        other.x = 299
        other.cd += 0.6
        this.enemies.push(other)
      }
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
        realm = this.rule === 'chaos' && i > 0 && i < count - 1 ? rng.int(11) : this.theme,
        [name, hp, mode] = biomes[realm].cast[type]
      const e = mob(type, v.x, v.y, hp, name)
      e.native = realm
      e.mode = mode
      e.cd += i * 0.14
      e.speed += this.floor * 3
      e.damage = this.floor === 1 ? 1 : (this.floor + Number(type === 2)) * 0.5
      if (!elite && this.theme < 9 && this.stage === 2 && i === 0) {
        e.variant = 2
        e.name = roaming[this.theme]
        e.mode = roamingModes[this.theme]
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
      e.appear = 0.38
      return ascend(e, this.difficulty)
    })
  }
  override hit(...args: Parameters<Arena['hit']>) {
    super.hit(...args)
    const e = args[0]
    if (e.boss && e.hp <= 0) this.defeated.add(e.variant)
  }
  cleared() {
    if (this.rule === 'horde') return
    if (this.room.cleared || !this.locked || this.delay > 0) return
    if (this.waves > 0) {
      this.delay = 0.6
      return
    }
    // A trial returns to a different scene. Let the defeated boss disperse before leaving.
    if (this.trial && this.fallen.some((e) => e.boss)) return
    this.room.cleared = true
    this.cheerPet()
    if (this.usurper) {
      this.usurper = this.locked = false
      this.bullets = []
      this.gold += 12
      this.talents.add('midas')
      const loot = gear('crown')
      this.spots.set(loot, { x: 320, y: 157 })
      this.room.ground.push(loot)
      const drop =
        new Random(this.room.seed).fork('midasPlan').next() < goldKing.planChance &&
        !this.known.includes('crown') &&
        !this.carried.includes('crown')
      if (drop) this.room.ground.push({ item: 'plan_crown', count: 1 })
      this.message =
        '米达斯陨落 · 12 金 · 王冠遗物（清房 +1 金） · 金权已落在神像前' + (drop ? ' · 蓝图在房心' : '')
      return
    }
    if (this.talents.has('bastion')) this.shield(1)
    if (this.talents.has('tide')) for (const w of this.equipped) w.skill = Math.max(0, w.skill - 3)
    this.clearedCount++
    if (this.rule === 'secret' && this.clearedCount === 1) {
      const extra = annex(this.trial ?? this, 'chest')
      if (extra) stockRoom(extra, 1, 0, true, this.researched)
    }
    if (this.rule === 'mirror' || (this.rule === 'rush' && this.depth === 33)) {
      this.victory = true
      this.locked = false
      this.gold += this.rule === 'mirror' ? 6 : 3
      return
    }
    if (this.rule === 'rush') {
      this.gold += 3
      if (this.depth % 3 === 0) this.heal(4, 5)
      this.depth++
      this.checkpoints.push(this.snapshot())
      round(this)
      return
    }
    if (this.drink === 'wine' && this.clearedCount % 3 === 0) this.heal(1)
    this.dangers = []
    this.bullets = []
    this.locked = false
    const boss = this.room.kind === 'boss',
      amount =
        (boss ? 3 : this.room.kind === 'elite' ? (this.rule === 'elite' ? 4 : 2) : 1) +
        Number(this.talents.has('gilded')) +
        Number(this.talents.has('midas')) +
        (this.orb ? 2 : 0)
    if (!boss) this.heal(0, 0.5)
    this.cues.add('coin')
    const interest = this.talents.has('miser') && ++this.thrift === 3 ? 2 : 0
    if (interest) this.thrift = 0
    const bonus = boss && this.twins ? amount + interest : 0
    this.gold += amount + interest + bonus
    this.changeBand()
    this.message =
      (this.rule === 'secret' && this.clearedCount === 1 ? '起点发现隐藏宝库 · ' : '') +
      '肃清　+' +
      (amount + interest + bonus) +
      ' 金'
    if (boss && !this.trial && !this.contract && !this.challenge)
      for (const variant of this.defeated.size
        ? this.defeated
        : this.fallen.filter((e) => e.boss).map((e) => e.variant)) {
        const r = new Random(this.room.seed).fork('plans' + (this.twins ? variant : '')),
          plan = plans[this.theme * 3 + variant]
        if (
          plan &&
          !this.known.includes(plan) &&
          !this.carried.includes(plan) &&
          r.next() < planChance[this.floor]
        ) {
          this.room.ground.push({ item: 'plan_' + plan, count: 1 })
          this.message = '房间中央掉落蓝图 · 靠近按 E 拾取'
        }
      }
    if (boss && this.trial) {
      const { rooms, parent, x, y } = this.trial
      this.trial = undefined
      this.trials++
      this.rooms = rooms
      this.enter(parent.id, -1)
      Object.assign(this.p, { x, y })
      parent.ground.push(...parent.prize.map(instance))
      this.message = '试炼胜利　·　两件奖励已落在房心'
    } else if (boss && !this.challenge && this.floor >= 3) {
      this.fastExit = this.floor === 3 && this.time - this.bossStarted <= this.limit + 1e-6
      this.finalLoot = !!this.p.hp
    }
  }
  step(c: Controls, dt: number) {
    if (this.victory) {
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
    if (this.rule === 'horde') {
      if (this.time >= this.nextWave) swarm(this)
      if (this.time >= 15 * (this.payout + 1)) {
        this.payout++
        this.gold += 2
      }
    }
    if (this.reflection) duel(this, dt)
    super.step(c, dt)
    for (const v of this.freshDrops) if (dist(this.p, this.spot(v)) >= 14) this.freshDrops.delete(v)
    const d = destination(this.p, this.room)
    if (!this.finalLoot && this.p.hp && !this.victory && d >= 0 && !this.locked && this.gate <= 0)
      this.enter(this.room.edges[d], opposite(d))
  }

  purchasedRelic = false
  get sideSite() {
    if (this.trial || this.floor >= 4 || this.room.kind !== 'start' || this.stage === 1) return ''
    return this.stage === 2 ? 'night' : 'altar'
  }
  get atSite() {
    return !!this.sideSite && !this.locked && dist(this.p, { x: 169, y: 131 }) < 39
  }
  get fee() {
    return 8
  }
  bargain(n = 0, currency = 'gold') {
    if (this.sideSite === 'night') return trade(this, n, currency)
    if (
      !this.atSite ||
      !this.p.hp ||
      this.choice ||
      this.gold < this.fee ||
      this.purchasedRelic ||
      this.oath
    )
      return false
    this.oath = true
    this.purchasedRelic = true
    this.purchases++
    this.pay(this.fee)
    return true
  }
  get near() {
    return !this.locked && dist(this.p, center) < 36
  }
  get facility() {
    const r = this.room
    return (
      r.kind === 'portal' ||
      (r.kind === 'boss' && (this.rule === 'endless' || this.floor < 3)) ||
      (r.kind === 'event' && !r.opened) ||
      (r.kind === 'chest' && r.loot.length > 0) ||
      r.kind === 'shop'
    )
  }
  interact() {
    if (!this.near) return ''
    const r = this.room
    if (r.kind === 'boss' && this.rule === 'endless' && !this.trial) {
      this.depth++
      this.checkpoints.push(this.snapshot())
      round(this)
      this.stageChoice = this.choice = true
      return 'portal'
    }
    if (r.kind === 'portal' && this.stage < 3) {
      this.beginStage(this.stage + 1)
      this.stageChoice = this.choice = true
      return 'portal'
    }
    if (r.kind === 'boss' && (this.rule === 'endless' || this.floor < 3)) {
      this.choice = true
      return 'choice'
    }
    if (r.kind === 'event' && !r.opened) return 'statue'
    if (r.kind === 'chest') {
      if (!r.opened && r.tier < 4 && this.keysHeld) {
        this.keysHeld--
        r.tier++
        const roll = new Random(r.seed).fork('divine')
        r.loot = [draw(roll, weighted(roll, chestWeights[r.tier]))]
      }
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
  private freshDrops = new Set<object>()
  private spots = new WeakMap<object, { x: number; y: number }>()
  spot(v: object) {
    return this.spots.get(v) ?? center
  }
  nearby(v: object) {
    return (
      !this.locked && !this.freshDrops.has(v) && dist(this.p, this.spot(v)) < (this.spots.has(v) ? 14 : 36)
    )
  }
  get localLoot() {
    return this.room.ground.some((v) => this.nearby(v))
  }
  private discard(v: object) {
    this.freshDrops.add(v)
    this.spots.set(v, { x: this.p.x, y: this.p.y })
  }
  drop(i: number) {
    const w = this.all[i]
    if (!w || this.locked || ('id' in w && w.away) || (i < 2 && this.equipped.length === 1)) return false
    this.discard(w)
    this.room.ground.push(w)
    this.put(i, null)
    return true
  }
  pickup(i: number, slot = -1) {
    const list = this.room.ground,
      w = list[i]
    if (!w || !this.nearby(w)) return false
    if (slot < 0) {
      if (!this.insert(w)) return false
      list.splice(i, 1)
    } else {
      const old = this.all[slot]
      if (!old || ('id' in old && old.away) || !this.put(slot, w)) return false
      this.discard(old)
      list[i] = old
    }
    return true
  }
  refreshShop() {
    const r = this.room
    if (!this.near || this.choice || this.victory || !this.p.hp || r.kind !== 'shop' || this.gold < 1)
      return false
    const rng = new Random(r.seed).fork('market:' + r.refreshes)
    let next = marketPool(rng, Math.min(this.floor, 3), this.researched)
    while (next.every((id, i) => id === r.stock[i]))
      next = marketPool(rng, Math.min(this.floor, 3), this.researched)
    r.stock = next
    r.refreshes++
    this.pay(1)
    return true
  }
  take(id: string, slot = -1) {
    const r = this.room,
      isShop = r.kind === 'shop',
      stock = isShop ? r.stock : r.loot
    const i = stock.indexOf(id),
      cost = isShop ? (this.researched.includes(id) ? 3 : catalog[id]?.price) : 0
    if (
      !this.near ||
      (!isShop && !r.opened) ||
      i < 0 ||
      this.gold < cost ||
      (!catalog[id]?.price && !this.researched.includes(id))
    )
      return false
    if (slot < 0) {
      if (!this.insert(instance(id))) return false
    } else {
      const old = this.all[slot]
      if (!old || ('id' in old && old.away) || !this.put(slot, instance(id))) return false
      this.discard(old)
      r.ground.push(old)
    }
    if (cost) {
      this.purchases++
      this.pay(cost)
    }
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
