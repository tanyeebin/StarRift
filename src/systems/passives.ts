import { omens } from '../data/weapons'
import { combat } from '../data/balance'
import { at, clamp, dir, dist, move, round, steer, type Point } from '../core/math'
import { starters, heroes } from '../data/heroes'
import { type Gear, gear } from '../data/weapons'
import type { Arena, Enemy } from './arena'
export function initialize(a: Arena, id: string, prepared = '') {
  const h = heroes[id],
    p = a.p
  Object.assign(p, {
    hero: id,
    hp: h.hp,
    max: h.hp,
    mp: h.mp,
    cap: h.mp,
    speed: id === 'elf' ? 115 : 100,
    shield: id === 'guard' ? 7 : 0,
    atk: id === 'demon' ? 1 : 0,
    def: id === 'angel' ? 1 : 0,
  })
  a.firstBlock = id === 'knight'
  a.magic = Number(id === 'sage')
  if (id === 'weapon_master') {
    a.slots = a.rng.shuffle(starters).slice(0, 2).map(gear)
    if (prepared) a.bag[0] = gear(prepared)
  } else a.slots = [gear(h.start), prepared ? gear(prepared) : null]
}
export function revive(a: Arena) {
  const p = a.p
  if (p.hp > 0) return
  if (p.hero === 'berserker' && !a.rageUsed) a.rageUsed = true
  else if (a.owns('authority_staff') && !a.authorityUsed) a.authorityUsed = true
  else if (a.oath) a.oath = false
  else return
  a.revives++
  p.hp = p.max
  p.iframe = 1.5
  a.bullets = a.bullets.filter((b) => !b.source || dist(p, b) > 42)
  a.message = '重生　·　生命回满'
  a.effect(p, 'burst', '#fff693', 36, 0.55)
}
export function damagePlayer(a: Arena, damage: number, source?: Enemy, terrain = false) {
  const p = a.p,
    b = a.buffs
  if (p.hp <= 0 || p.iframe > 0 || damage <= 0 || b.rainbow_star || b.dragon_slayer) return
  if (b.dragon_staff) {
    if (source && !source.effects.reflect) {
      a.hit(source, damage * 0.5, undefined, false)
      source.effects.reflect = 1
    }
    return
  }
  if (!terrain && (b.meteor_gun || (b.mineral_water && a.rng.next() < 0.4))) return
  const flat =
    Math.min(p.def, damage * combat.defenseCap) +
    (b.guard_potion ? 1 : 0) +
    (b.shield_will ? 3 : 0) +
    (b.pan ? 6 : 0) +
    a.candy * 3 +
    (b.petGuard ? 2 : 0)
  const mult = a.equipped.some(
    (w) => (w.id === 'dragon_bow' && w.held > 0) || (w.id === 'burst_hammer' && w.alt > 0),
  )
    ? 0.5
    : 1
  const d = round(
    Math.max(0, damage + (p.hero === 'berserker' && !terrain ? 1 : 0) - flat) *
      mult *
      (a.earth > 0 ? 0.5 : 1),
  )
  if (!d) return
  if (a.magic || a.scales) {
    if (a.magic) a.magic--
    else a.scales--
    p.iframe = 0.45
    return
  }
  if (!terrain && a.locked && p.hero === 'knight' && a.firstBlock && d <= 4) {
    a.firstBlock = false
    p.iframe = 0.45
    a.effect(p, 'burst', '#ffda85', 32, 0.38)
    return
  }
  const floor = 'floor' in a ? Number(a.floor) : 0
  if (a.companion === 'phoenix' && a.phoenixFloor !== floor && d >= a.earth + p.shield + p.hp) {
    a.animatePet()
    a.phoenixFloor = floor
    a.shield(3)
    p.iframe = 1
    a.effect(p, 'burst', '#ffac42', 26, 0.5)
    return
  }
  a.cues.add('hurt')
  const absorb = Math.min(a.earth, d)
  a.earth = round(a.earth - absorb)
  a.heal(-Math.max(0, d - absorb - p.shield))
  a.shield(-(d - absorb))
  p.iframe = p.hero === 'berserker' && p.hp <= 3 ? 0.85 : 0.45
  if (p.hero === 'angel' && p.hp > 0 && p.hp <= p.max / 2 && a.time >= a.defenseReady) {
    a.defenseReady = a.time + 16
    a.bullets = a.bullets.filter((v) => !v.source || dist(v, p) > 68)
    a.effect(p, 'burst', '#fffab5', 68, 0.5)
  }
  a.effect(p, 'hit', '#ff645a', 10, 0.36, 0, '-' + d)
  revive(a)
}
export function status(e: Enemy, id: string, t: number) {
  if (e.boss) {
    if (id === 'root') t = Math.min(1, t)
    if (id === 'freeze') {
      id = 'frost'
      t = 0.5
    }
    if (id === 'numb') t *= 0.5
  }
  e.effects[id] = Math.max(e.effects[id] || 0, t)
  if (id === 'freeze') e.rush = e.warn = 0
}
export function push(a: Arena, e: Enemy, n: number, from: Point = a.p, bonus = 0) {
  if (e.boss) return
  e.rush = e.warn = 0
  e.pushAngle = dir(from, e)
  e.push = n
  e.pushTime = 0.25
  e.landing = bonus
}
export function ailments(a: Arena, e: Enemy, dt: number) {
  const s = e.effects
  for (const k in s) {
    if ((s[k] -= dt) <= 1e-7) delete s[k]
  }
  for (const k of ['burn', 'bleed'] as const) {
    if (s[k] !== undefined || e[k] > 0) {
      const interval = k === 'burn' ? 0.5 : 1
      if ((e[k] += dt) >= interval - 1e-7) {
        e[k] = 0
        a.hit(e, 0.5, undefined, false)
      }
      if (!s[k]) e[k] = 0
    }
  }
  if (e.pushTime > 0) {
    move(e, e.pushAngle, e.push * Math.min(dt, e.pushTime) * 4, a.boxes, e.r)
    e.pushTime -= dt
    if (e.pushTime <= 0 && e.landing) a.hit(e, e.landing, undefined, false)
    return false
  }
  return !s.freeze && e.hp > 0
}
export function hitTraits(a: Arena, e: Enemy, w: Gear, d: number, proc: { heal: number }) {
  const p = a.p,
    b = a.buffs,
    id = w.id,
    roll = (x = 0.15) => a.rng.next() < x
  const heal = (value: number) => {
    const h = clamp(value, 0, 1 - proc.heal)
    a.heal(h)
    proc.heal += h
  }
  const sigil = omens[id]
  if (sigil && sigil.n && (sigil.chance === 1 || roll(sigil.chance))) {
    if (sigil.effect === 'heal') heal(sigil.n)
    else if (sigil.effect === 'push') push(a, e, sigil.n)
    else status(e, sigil.effect, sigil.n)
  }
  if (p.hero === 'werewolf') {
    if (roll(0.25)) status(e, 'bleed', 4)
    if (e.effects.bleed && p.hp < p.max && a.time >= a.defenseReady) {
      heal(0.4)
      a.defenseReady = a.time + combat.leechCooldown
    }
  }
  if (p.hero === 'vampire' && roll(0.25)) heal(0.3)
  if (id === 'claws' && roll()) status(e, 'bleed', 4)
  if (id === 'ice_staff' || id === 'ice_bow' || (id === 'earth_hammer' && roll())) status(e, 'slow', 2)
  if (
    (id === 'fire_bow' && roll()) ||
    ['sun_bow', 'law_bow', 'dragon_slayer'].includes(id) ||
    ((['dragon_staff', 'dragon_bow'].includes(id) || (id === 'dragon_blade' && b.dragon_blade)) &&
      roll(0.7))
  )
    status(e, 'burn', 3)
  if (id === 'dark_gun' && roll()) status(e, 'root', 3)
  if (id === 'thunder_hammer' && roll()) status(e, 'numb', 1.5)
  if (id === 'life_staff') heal(0.1)
  if (id === 'authority_staff' && (b[id] || roll(0.7))) heal(0.2)
  if (id === 'holy_staff') push(a, e, 12)
  if (id === 'bone_god_hammer') push(a, e, 32, p, 5)
  if (id === 'earth_hammer' || id === 'masonry_hammer') {
    push(a, e, id === 'earth_hammer' ? 24 : 12)
    a.hit(e, id === 'earth_hammer' ? 2 : 1, undefined, false)
  }
  if (id === 'blood_goblet') {
    const other = a.enemies
      .filter((o) => o !== e && o.hp > 0 && dist(o, e) <= 64)
      .sort((x, y) => dist(e, x) - dist(e, y))[0]
    if (other) {
      a.effect(e, 'line', '#ef6991', dist(other, e), 0.16, dir(e, other))
      a.hit(other, 0.5, undefined, false)
    }
  }
  if (id === 'grand_sage_staff' || id === 'white_gauntlet') {
    const count =
      id === 'white_gauntlet' ? (b[id] ? 5 : roll(0.7) ? 2 : 0) : roll(b[id] ? 0.7 : 0.15) ? 1 : 0
    for (const k of a.rng.shuffle(['burn', 'freeze', 'numb', 'root', 'heal']).slice(0, count))
      if (k === 'heal') heal(d / 2)
      else status(e, k, k === 'freeze' ? 1 : k === 'numb' ? 1.5 : 3)
  }
}
export function tickPassives(a: Arena, dt: number) {
  const p = a.p,
    b = a.buffs
  if (p.hero === 'sage' && (a.sageTimer -= dt) <= 1e-7) {
    a.magic = Math.max(a.magic, 1)
    a.sageTimer += combat.sageInterval
  }
  if (a.owns('dragon_slayer')) {
    if ((a.scaleTimer -= dt) <= 1e-7) {
      a.scales = 3
      a.scaleTimer = 15
    }
  } else {
    a.scales = 0
    a.scaleTimer = 0
  }
  if (!b.divine_blade) a.divine = 0
  if (!b.dragon_blade && a.extraHp) {
    p.max = round(p.max - a.extraHp)
    a.extraHp = 0
    a.heal(0)
    a.shield(0)
  }
  if (!b.whetstone) a.stone = 0
  if (!b.rainbow_candy) a.candy = 0
  if (a.ally && a.locked) {
    const o = a.ally,
      e = a.enemies.filter((e) => e.hp > 0).sort((x, y) => dist(o, x) - dist(o, y))[0]
    o.cd -= dt
    if (e) {
      if (dist(e, o) > 18) move(o, steer(o, e, a.boxes), 80 * dt, a.boxes)
      else if (o.cd <= 0) {
        o.cd = 0.75
        a.hit(e, 2, undefined, false)
        a.effect(o, 'arc', '#e2d5c8', 16, 0.2, dir(o, e))
      }
    }
  }
}
