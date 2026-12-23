import { travel } from './companions'
import { secondLife, combat, defeatDuration } from '../data/balance'
import { type Point, type Box, dir, dist, move, round, clamp, center } from '../core/math'
import { CombatLog } from './statistics'
import { Random } from '../core/random'
import { tickHazards, type Hazard } from './hazards'
import { tickItems } from '../data/items'
import { Inventory } from './inventory'
import { damagePlayer, tickPassives, hitTraits, ailments } from './passives'
import { events, type Zone, type Hammer } from './skills'
import { gear, type Gear, arms } from '../data/weapons'
import { attack, tickBullets } from './attack'
import { ai } from './enemy'
export const controls = () => ({
  x: 0,
  y: 0,
  aim: { x: 340, y: 136 },
  fire: false,
  alt: false,
  dash: false,
  tap: false,
  pulse: false,
})
export type Controls = ReturnType<typeof controls>
export const forest = [
  { x: 144, y: 80, w: 32, h: 32 },
  { x: 304, y: 160, w: 32, h: 32 },
  { x: 304, y: 80, w: 32, h: 32 },
  { x: 144, y: 160, w: 32, h: 32 },
]
export function mob(
  type: number,
  x: number,
  y: number,
  hp = [6, 10, 20][type],
  name = ['苔团', '芽刺怪', '藤甲兽'][type],
) {
  return {
    native: -1,
    death: 0,
    appear: 0,
    awakened: -1,
    rebirth: 0,
    reborn: false,
    moving: false,
    facing: 1,
    mode: ['touch', 'thorn', 'charge'][type],
    target: { x, y },
    sequence: 0,
    add: false,
    burst: 0,
    chain: 0,
    interval: 0,
    pushTime: 0,
    push: 0,
    pushAngle: 0,
    landing: 0,
    burn: 0,
    bleed: 0,
    type,
    x,
    y,
    hp,
    max: hp,
    name,
    boss: false,
    elite: false,
    r: 7,
    damage: 1,
    speed: [25, 20, 32][type],
    cd: 0.65,
    flash: 0,
    release: 0,
    warn: 0,
    rush: 0,
    angle: 0,
    phase: 1,
    pattern: 0,
    variant: 0,
    walk: 0,
    route: 0,
    bearing: 0,
    effects: {} as Record<string, number>,
  }
}
export type Enemy = ReturnType<typeof mob>
export type Bullet = Point & {
  breech?: Point
  dir: number
  speed: number
  damage: number
  source?: Enemy
  gun?: Gear
  life: number
  hits: Set<Enemy>
  petShot?: string
  aux: boolean
  proc: { heal: number }
}
export type Fx = Point & {
  weapon?: string
  kind: string
  t: number
  life: number
  angle: number
  r: number
  color: string
  text: string
}
export class Arena extends Inventory {
  feats = {
    bows: 0,
    forest: 0,
    fusions: 0,
    dodged: 0,
    fast: 0,
    clean: 0,
    basic: 0,
    bosses: [] as string[],
    items: 0,
  }
  stats = new CombatLog()
  death = 0
  get walls() {
    return this.ice.length ? [...this.boxes, ...this.ice] : this.boxes
  }
  theme = 0
  terrain: Box[] = []
  dangers: Hazard[] = []
  ice: Box[] = []
  root = 0
  freeze = 0
  storm = 0
  lava = 0
  chill = 0
  pet?: Point & { t: number }
  roll = 0
  haste = 0
  difficulty = 0
  talents = new Set<string>()
  magic = 0
  scales = 0
  scaleTimer = 0
  sageTimer = combat.sageInterval
  defenseReady = 0
  firstBlock = false
  petAction = -10
  petWalk = 0
  petFacing = 1
  petRest = 0
  petJoy = -10
  petTarget: Point = { x: 0, y: 0 }
  petOrigin: Point = { x: 0, y: 0 }
  animatePet(x = this.p.x, y = this.p.y) {
    this.petOrigin = { ...this.friend }
    this.petTarget = { x, y }
    this.petRest = 0
    this.petAction = this.time
    this.petFacing = x < this.friend.x ? -1 : 1
  }
  earth = 0
  stone = 0
  candy = 0
  rageUsed = false
  authorityUsed = false
  revives = 0
  divine = 0
  extraHp = 0
  ringTick = 0
  bone = false
  zones: Zone[] = []
  hammers: Hammer[] = []
  ally?: Point & { hp: number; cd: number }
  power(d: number) {
    const p = this.p,
      b = this.buffs
    return (
      (d +
        p.atk +
        (this.talents.has('glass') && p.hp === p.max ? 2 : 0) +
        (this.talents.has('vengeance') && p.hp < p.max / 2 ? 3 : 0) +
        this.divine +
        this.stone * 6 +
        this.candy * 3 +
        (b.petPower ? 2 : 0) +
        (b.power_potion ? 1 : 0) +
        (b.sword_will ? 3 : 0) +
        (b.meteor_gun ? 5 : 0) +
        (b.stellar_cannon ? 5 : 0) +
        (p.hero === 'berserker' && p.hp <= 3 ? 2 : 0)) *
      (b.lollipop ? 2 : 1)
    )
  }
  blast(pt: Point, r: number, d: number, w?: Gear, proc = { heal: 0 }) {
    this.effect(pt, 'burst', '#ffbc63', r, 0.3, 0, '', w?.id)
    for (const e of this.enemies) if (dist(pt, e) <= r + e.r) this.hit(e, d, w, !!w, proc)
  }
  override fuse(i: number, j: number, id: string) {
    if (this.locked || !super.fuse(i, j, id)) return false
    this.feats.fusions++
    if (id === 'dragon_slayer') {
      this.scales = 3
      this.scaleTimer = 15
    }
    return true
  }
  leave() {
    this.fallen = []
    this.root = this.freeze = this.storm = this.chill = this.lava = 0
    this.dangers = []
    this.ice = []
    this.cancel()
    for (const h of this.hammers) h.gun.away = false
    this.hammers = []
    this.zones = []
    this.bullets = []
    this.effects = []
    delete this.buffs.stellar_cannon
    this.rageUsed = false
    this.firstBlock = this.p.hero === 'knight'
    this.petAction = this.petJoy = -10
    this.petRest = 0
    this.petWalk = 0
  }

  forge: Record<string, import('./guild').Mod> = {}
  drink = ''
  friend = { x: 0, y: 0 }
  coins: Point[] = []
  copyShot = 0
  petReady = 0
  phoenixFloor = -1
  mark?: Enemy
  companion = ''
  oath = false
  rng: Random
  private readonly manaRoll: Random
  p = {
    ...center,
    hp: 5,
    max: 5,
    mp: 5,
    cap: 5,
    shield: 0,
    iframe: 0,
    dodge: 0,
    dash: 0,
    heading: 0,
    angle: 0,
    swing: 0,
    walk: 0,
    speed: 100,
    atk: 0,
    def: 0,
    rate: 1,
    hero: 'knight',
  }
  buffs: Record<string, number> = {}

  boxes: Box[] = forest
  fallen: Enemy[] = []
  reflection?: Arena
  enemies: Enemy[] = []
  bullets: Bullet[] = []
  spareShots: Bullet[] = []
  spareFx: Fx[] = []
  releaseShot(b: Bullet) {
    b.hits.clear()
    b.source = undefined
    b.gun = undefined
    if (this.spareShots.length < 300) this.spareShots.push(b)
  }

  effects: Fx[] = []
  aim = { x: 340, y: 136 }
  time = 0
  gold = 0
  spent = 0
  thrift = 0
  goldBand = 0
  changeBand() {
    const n = this.talents.has('goldbody') ? Math.min(4, Math.floor(this.gold / 5)) : 0
    if (n !== this.goldBand) {
      this.shield(n - this.goldBand)
      this.goldBand = n
    }
  }
  pay(n: number) {
    if (!Number.isInteger(n) || n <= 0 || this.gold < n) return false
    this.gold -= n
    this.spent += n
    this.thrift = 0
    if (this.talents.has('luxury')) this.buffs.luxury = 8
    this.changeBand()
    return true
  }
  kills = 0
  locked = false
  message = ''
  cues = new Set<string>()
  used = new Set<string>()
  constructor(seed: number) {
    super()
    this.rng = new Random(seed).fork('fight')
    this.manaRoll = new Random(seed).fork('mana')
  }

  effect(
    pt: Point,
    kind: string,
    color: string,
    r = 5,
    life = 0.18,
    angle = 0,
    text = '',
    weapon?: string,
  ) {
    const recycled = this.effects.length >= 180 ? this.effects.shift() : this.spareFx.pop()
    this.effects.push(
      Object.assign(recycled ?? {}, {
        x: pt.x,
        y: pt.y,
        kind,
        color,
        r,
        t: life,
        life,
        angle,
        text,
        weapon,
      }),
    )
  }
  heal(hp: number, mp = 0) {
    const p = this.p
    if (!p.hp && hp > 0) return
    const before = p.hp,
      blue = p.mp
    p.hp = round(clamp(p.hp + hp, 0, p.max))
    p.mp = round(clamp(p.mp + mp, 0, p.cap))
    if (hp > 0) this.stats.healed += p.hp - before
    if (hp < 0) this.stats.lost += before - p.hp
    if (mp < 0) this.stats.mana += blue - p.mp
  }
  ward = 'aegis'
  shield(v: number, source = 'aegis') {
    if (v > 0 && this.p.shield < this.p.max * 3 + 10 - this.earth) this.ward = source
    this.p.shield = round(clamp(v + this.p.shield, 0, this.p.max * 3 + 10 - this.earth))
  }
  hurt(damage: number, source?: Enemy, terrain = false) {
    damagePlayer(this, damage, source, terrain)
  }
  hit(e: Enemy, d: number, w?: Gear, primary = true, proc = { heal: 0 }) {
    if (e.hp <= 0 || e.rebirth > 0 || (e.boss && e.appear > 0)) return
    if (this.talents.has('poor') && !this.gold) d *= 1.25
    if (this.talents.has('wealth')) d *= 1 + Math.min(this.gold, 20) / 100
    if (this.drink === 'blood') d *= 1.2
    if (this.mark === e) d *= 1.25
    if (w) {
      const m = this.forge[w.id]
      if (m) {
        const has = (k: string) => m.stones.includes(k)
        d *=
          1 +
          m.level * 0.05 +
          (has('giant') && e.boss ? 0.12 : 0) +
          (has('hunt') && !e.boss ? 0.09 : 0) +
          (has('dawn') && this.p.hp === this.p.max ? 0.1 : 0) +
          (has('night') && e.hp < e.max * 0.3 ? 0.18 : 0)
      }
    }
    if (primary && w) {
      if (this.p.hero === 'werewolf' && e.effects.bleed) d++
      if (w.id === 'bone_bow' && this.rng.next() < 0.15) d *= 2
    }
    if (e.boss && this.enemies.some((o) => o.hp > 0 && o.mode === 'crystal')) d *= 0.7
    d = Math.max(0.1, round(d * (this.p.hero === 'weapon_master' ? 0.5 : 1)))
    if (
      w &&
      primary &&
      !e.boss &&
      ['phantom_fist', 'authority_staff'].includes(w.id) &&
      this.rng.next() < 0.05
    )
      d = e.hp
    this.cues.add('hit')
    if (e.mode === 'mirror' && this.reflection) {
      const b = this.reflection
      b.locked = true
      b.hurt(d)
      b.locked = false
      const remaining = round(b.p.hp + b.p.shield + b.earth)
      if (remaining >= e.hp) return
      d = e.hp - remaining
      e.hp = remaining
    } else e.hp = Math.max(0, round(e.hp - d))
    e.flash = e.boss ? 0.18 : 0.11
    this.effect(e, 'hit', '#ffe7a1', 8, 0.35, dir(this.p, e), String(round(d)), w?.id)
    if (!e.hp) {
      if (
        e.boss &&
        !e.reborn &&
        (('usurper' in this && this.usurper) || secondLife(this.theme, e.variant, this.difficulty))
      ) {
        e.reborn = true
        e.rebirth = combat.rebirthTime
        e.hp = e.max = Math.ceil(e.max * combat.rebirthHealth)
        e.warn = e.sequence = e.flash = e.burn = e.bleed = 0
        e.effects = {}
        this.bullets = this.bullets.filter((b) => !b.source)
        this.dangers = []
        this.ice = []
        this.cues.add('warn')
        return
      }
      this.fallen.push(e)
      this.kills++
      if (e.elite && this.talents.has('huntergold')) this.gold += 3
      if (w && arms[w.id].kind === 'bow') this.feats.bows++
      if (
        e.boss &&
        'room' in this &&
        (this.room as { kind: string }).kind === 'boss' &&
        !('trial' in this && this.trial)
      ) {
        const f = this.feats
        f.bosses.push(e.name)
        if (!this.theme) f.forest++
        if ('bossStarted' in this && this.time - Number(this.bossStarted) <= 30) f.fast++
        if (!f.items) f.clean++
        if ('floor' in this && this.floor === 3 && w && arms[w.id].price === 1) f.basic++
      }
      if (this.companion === 'ginger' && this.kills % 4 === 0) this.coins.push({ x: e.x, y: e.y })
      if (w && this.forge[w.id]?.stones.includes('soul')) this.heal(0, 0.1)
      if (this.companion === 'fox' && this.kills % 12 === 0) this.heal(1)
      if (this.companion === 'owl' && this.kills % 8 === 0) {
        this.heal(0, 1)
        this.animatePet()
      }
      if (this.companion === 'cat' && this.kills % 10 === 0) this.shield(1)
      if (this.talents.has('ember_oath') && this.kills % 5 === 0) this.heal(1)
      if (this.talents.has('moon_well') && this.kills % 4 === 0) this.heal(0, 1)
      if (this.talents.has('oracle') && this.kills % 8 === 0) this.magic++
      if (this.manaRoll.next() < combat.manaOnKill && this.p.mp < this.p.cap) {
        const before = this.p.mp
        this.heal(0, 1)
        this.effect(this.p, 'burst', '#68eaff', 12, 0.65, 0, '+' + round(this.p.mp - before) + ' MP')
      }
      this.effect(e, 'burst', '#ffb047', 14, 0.3)
      if (this.p.hero === 'guard' && this.p.shield < combat.guardLimit)
        this.shield(Math.min(combat.guardKill, combat.guardLimit - this.p.shield))
      if (this.p.hero === 'demon' && this.kills % 3 === 0 && this.p.shield < 3)
        this.shield(Math.min(0.75, 3 - this.p.shield))
      for (const slot of this.equipped)
        if (['reaper_staff', 'authority_staff'].includes(slot.id))
          slot.soul = round(Math.min(1, slot.soul + 0.2))
    }
    if (w && primary) hitTraits(this, e, w, d, proc)
  }
  cheerPet() {
    if (this.companion) {
      this.petJoy = Math.max(this.time, this.petAction + 0.8)
      this.petRest = 0
    }
  }
  cleared() {
    this.cheerPet()
    this.locked = false
    this.bullets = []
    this.gold++
    this.heal(0, 0.5)
    this.message = '林地肃清　+1 金　·　北门已开启'
  }
  tickFallen(dt: number) {
    this.fallen = this.fallen.filter((e) => (e.death += dt) < defeatDuration(e.boss))
  }
  step(c: Controls, dt: number) {
    const p = this.p
    if (!p.hp) return
    this.changeBand()
    this.tickFallen(dt)
    this.time += dt
    tickItems(this, dt)
    tickHazards(this, dt)
    if (!p.hp) return
    for (const k of Object.keys(this.buffs)) if ((this.buffs[k] -= dt) <= 1e-7) delete this.buffs[k]
    travel(this, dt)
    tickPassives(this, dt)
    events(this, dt)
    for (const f of this.effects) f.t -= dt
    this.effects = this.effects.filter((f) => {
      if (f.t > 0) return true
      this.spareFx.push(f)
      return false
    })
    p.iframe = Math.max(0, p.iframe - dt)
    p.dodge = Math.max(0, p.dodge - dt)
    p.swing = Math.max(0, p.swing - dt)
    p.angle = dir(p, c.aim)
    const moving = c.x || c.y,
      angle = moving ? Math.atan2(c.y, c.x) : p.angle
    if (!this.root && !this.freeze && c.dash && p.dodge <= 1e-7) {
      this.cues.add('dash')
      if (this.companion === 'rabbit') {
        this.buffs.petSpeed = 1.2
        this.animatePet()
      }
      p.dash = 0.15
      p.dodge = combat.dodgeSeconds * (p.hero === 'hunter' ? 0.5 : 1)
      p.iframe = Math.max(p.iframe, p.hero === 'elf' ? 0.32 : combat.dashGuard)
      if (this.talents.has('feather')) p.dodge *= 0.8
      if (this.talents.has('pulse')) this.blast(p, 42, 4)
      p.heading = angle
    }
    c.dash = false
    if (this.root || this.freeze) {
      p.dash = 0
      p.walk = 0
    } else if (p.dash > 0) {
      move(p, p.heading, 320 * Math.min(dt, p.dash), this.walls)
      p.dash -= dt
      this.effect(p, 'dust', '#87fff4', 4, 0.12)
    } else if (moving) {
      move(
        p,
        angle,
        p.speed *
          (this.chill ? 0.6 : 1) *
          (1 +
            this.haste +
            0.15 * (this.candy + Number(!!this.buffs.petSpeed) + Number(!!this.buffs.mineral_water))) *
          dt,
        this.walls,
      )
      p.walk += dt
    } else p.walk = 0
    for (const w of this.all)
      if (w && 'id' in w) {
        w.stroke = Math.max(0, w.stroke - dt)
        w.cd = Math.max(0, w.cd - dt)
        w.skill = Math.max(0, w.skill - dt)
      }
    if (!this.freeze)
      attack(this, c.tap || c.pulse ? { ...c, fire: c.fire || c.tap, alt: c.alt || c.pulse } : c, dt)
    if (!this.locked) {
      if (this.bullets.length) tickBullets(this, dt)
    } else {
      for (const e of this.enemies) {
        e.appear = Math.max(0, e.appear - dt)
        e.moving = false
        if (e.rebirth > 0) {
          e.rebirth = Math.max(0, e.rebirth - dt)
          if (!e.rebirth) {
            e.phase = 2
            e.awakened = this.time
            e.cd = 0.85
            e.speed *= 1.35
            e.pattern = -1
            this.effect(e, 'burst', '#ffbf4d', 42, 0.6)
            this.cues.add('magic:1')
          }
          continue
        }
        if (e.hp > 0 && ailments(this, e, dt)) {
          const speed = e.speed,
            s = e.effects
          e.speed *= s.root ? 0 : (s.frost ? 0.5 : s.slow ? 0.6 : 1) * (s.numb ? 0.8 : 1)
          if (s.numb) e.cd += dt * 0.5
          const x = e.x,
            y = e.y,
            warning = e.warn,
            burst = e.burst
          if (e.mode !== 'mirror') ai(this, e, dt)
          if (!e.boss) {
            e.moving = e.x !== x || e.y !== y
            e.release = (warning > 0 && e.warn <= 0) || e.burst < burst ? 0.42 : Math.max(0, e.release - dt)
          }
          e.speed = speed
        }
      }
      tickBullets(this, dt)
      if (!this.enemies.some((e) => e.boss && e.hp > 0) && this.enemies.some((e) => e.boss && e.hp <= 0)) {
        this.enemies = []
        this.dangers = []
        this.ice = []
      } else this.enemies = this.enemies.filter((e) => e.hp > 0)
      if (p.hp && !this.enemies.length) this.cleared()
    }
    c.tap = c.pulse = false
  }
}
