import { startStroke } from './performance'
import { omens } from '../data/weapons'
import { weaponHand, weaponPose } from './pose'
import { type Point, at, dir, dist, visible, solid, move, clamp } from '../core/math'
import { arms, auto, charge, type Gear } from '../data/weapons'
import type { Arena, Controls, Enemy } from './arena'
import { special } from './skills'
export function shoot(
  a: Arena,
  from: Point,
  angle: number,
  speed: number,
  damage: number,
  gun?: Gear,
  source?: Enemy,
  aux = false,
  proc = { heal: 0 },
  breech?: Point,
) {
  if (a.bullets.length >= 300) {
    const pending = a.bullets.findIndex((b) => b.life < 0.1 || (!b.source && !b.aux))
    if (pending < 0) a.message = '弹幕已达上限'
    else a.releaseShot(a.bullets.splice(pending, 1)[0])
    if (a.bullets.length >= 300) return
  }
  const shot = a.spareShots.pop() ?? { hits: new Set<Enemy>() }
  a.bullets.push(
    Object.assign(shot, {
      petShot: from === a.friend ? a.companion : undefined,
      breech,
      x: from.x,
      y: from.y,
      dir: angle,
      speed,
      damage,
      gun,
      source,
      life: 4,
      aux,
      proc,
    }),
  )
}
export function attack(a: Arena, c: Controls, dt: number) {
  a.aim = { ...c.aim }
  const active = a.slots[a.active]
  if (active) special(a, active, c, dt)
  for (const w of a.equipped) {
    if (a.p.hero !== 'weapon_master' && w !== active) continue
    primary(a, w, c, dt)
  }
}
function primary(a: Arena, w: Gear, c: Controls, dt: number) {
  const p = a.p,
    id = w.id,
    d = arms[id],
    automatic = auto(id)
  if (w.away || (w.alt && id === 'burst_hammer')) return
  if (id === 'gatling') {
    w.heat = clamp(w.heat + dt * (c.fire && w.cd <= d.cd ? 1 : -1), 0, 5)
    if (w.heat >= 5 - 1e-7) {
      w.cd = 1.5
      w.heat = 0
      a.message = '过热　·　冷却 1.5 秒'
      return
    }
  }
  if (id === 'laser_gun' && c.fire) laser(a, w, w.cd <= 1e-7)
  if (w.cd > 1e-7) return
  w.target = undefined
  if (automatic) {
    const hand = weaponHand(a, w)
    const e = a.enemies
      .filter((o) => o.hp > 0 && visible(hand, o, a.walls, 2))
      .sort((x, y) => dist(p, x) - dist(p, y))[0]
    if (!e && !c.fire) return
    if (e) w.target = { x: e.x, y: e.y }
  } else if (d.charge) {
    const limit = charge(w, p.hero)
    if (c.fire) {
      w.held = Math.min(limit, w.held + dt)
      return
    }
    if (w.held + 1e-7 < (d.dmg === d.max ? limit : 0.1)) {
      w.held = 0
      return
    }
  } else if (!c.fire) return
  const simultaneous = w.casting && w.stroke > w.span - 0.01
  const pose = weaponPose(a, w, true)
  let angle = pose.angle
  let base = d.dmg + ((d.max - d.dmg) * w.held) / charge(w, p.hero)
  if (id === 'authority_staff' && a.authorityUsed) base = 8
  if (id === 'bone_god_hammer' && a.bone) {
    base = 40
    a.bone = false
  }
  const damage = a.power(base),
    proc = { heal: 0 }
  w.held = 0
  w.cd =
    (id === 'mighty_gauntlet' && a.buffs[id] ? 0.6 : d.cd) *
    p.rate *
    (a.buffs.luxury ? 0.8 : 1) *
    (a.buffs.dragon_slayer ? 0.5 : 1)
  a.cues.add(
    (['gun', 'sword', 'hammer', 'bow'].includes(d.kind) ? d.kind : d.kind === 'fist' ? 'hit' : 'magic') +
      ':' +
      id,
  )
  p.swing = 0.15
  startStroke(w, simultaneous)
  a.used.add(w.id)
  a.stats.attack(id)
  const origin = { x: p.x, y: p.y }
  const hit = (e: Enemy, v = damage) => a.hit(e, v, w, true, proc)
  switch (d.kind) {
    case 'beam':
      return
    case 'global':
      a.effect(pose.muzzle, 'burst', '#d79cff', 8)
      for (const e of a.enemies)
        if (e.hp > 0) {
          a.effect(e, 'burst', '#d29cff', 14)
          hit(e)
        }
      return
    case 'meteor':
      a.effect(pose.muzzle, 'burst', '#ff9d39', 9)
      a.zones.push({
        x: clamp(c.aim.x, 80, 400),
        y: clamp(c.aim.y, 48, 224),
        kind: 'meteor',
        life: 0.4,
        r: 54,
        damage,
        gun: w,
      })
      return
    case 'hammer': {
      const radius =
        (a.drink === 'giant' ? 1.25 : 1) *
        (['earth_hammer', 'thunder_hammer'].includes(id) ? 59 : id === 'bone_god_hammer' ? 43 : 29)
      const pt = at(p, angle, 14)
      if (id === 'throw_hammer') {
        a.effect(p, 'arc', '#e5c190', 32, 0.16, angle, '', id)
        const target = a.enemies
          .filter((e) => e.hp > 0 && dist(pt, e) < 23 && visible(p, e, a.walls))
          .sort((x, y) => dist(x, pt) - dist(y, pt))[0]
        if (target) hit(target)
      } else if (!solid(pt, a.boxes, 0)) a.blast(pt, radius, damage, w, proc)
      else a.blast(origin, radius, damage, w, proc)
      return
    }
    case 'sword':
    case 'fist':
    case 'wave': {
      const wave = id === 'radio',
        moon = id === 'moon_sword'
      const radius = wave
        ? 70
        : (a.drink === 'giant' ? 1.25 : 1) * (id === 'steel_claw' ? 59 : d.kind === 'fist' ? 23 : 32)
      const half = moon ? Math.PI : ((id === 'katana' ? 75 : d.kind === 'fist' ? 45 : 55) * Math.PI) / 180
      a.effect(
        p,
        moon ? 'burst' : 'arc',
        id === 'red_blade' ? '#ff5766' : '#fff2af',
        radius,
        0.16,
        angle,
        '',
        id,
      )
      if (moon) a.buffs.moon_sword = 0.16
      for (const e of a.enemies)
        if (
          dist(p, e) <= radius + (wave ? 0 : e.r) &&
          Math.cos(dir(p, e) - angle) >= Math.cos(half) &&
          visible(p, e, a.walls)
        )
          hit(e, wave ? damage - (3 * dist(p, e)) / 70 : damage)
      if (id === 'divine_blade') shoot(a, pose.muzzle, angle, 320, 5, w, undefined, true, proc, origin)
      if (wave) move(p, angle, -6, a.walls)
      return
    }
    default: {
      if (['black_pistol', 'dark_gun'].includes(id) && a.rng.next() < 0.15)
        angle += ((a.rng.int(2) ? 1 : -1) * (8 + a.rng.next() * 10) * Math.PI) / 180
      a.effect(pose.muzzle, 'muzzle', '#fff3ce', 9, 0.13, angle, '', id)
      const offsets =
        id === 'comet'
          ? [-2, 2]
          : id === 'typhoon'
            ? [-11, 0, 11]
            : omens[id]?.effect === 'pair'
              ? [-4, 4]
              : omens[id]?.effect === 'fan'
                ? [-10, 0, 10]
                : id === 'fire_staff'
                  ? [-12, 0, 12]
                  : id === 'law_bow'
                    ? [0, 0]
                    : [0]
      offsets.forEach((v, i) => {
        const start = id === 'law_bow' ? at(pose.muzzle, angle + Math.PI / 2, i ? 2 : -2) : pose.muzzle
        shoot(a, start, angle + (v * Math.PI) / 180, d.speed, damage, w, undefined, false, proc, origin)
      })
      if (id === 'rocket_launcher') move(p, angle, -8, a.walls)
    }
  }
}
function laser(a: Arena, w: Gear, deal: boolean) {
  const p = a.p,
    r = a.buffs.laser_gun ? 7 : 3,
    proc = { heal: 0 },
    seen = new Set<Enemy>()
  const { muzzle, angle } = weaponPose(a, w),
    reach = dist(p, muzzle)
  let length = 0
  for (let l = -Math.ceil(reach); l < 380; l++) {
    const pt = l < 0 ? at(p, dir(p, muzzle), Math.max(0, reach + l)) : at(muzzle, angle, l)
    if (solid(pt, a.walls, 0)) break
    if (deal)
      for (const e of a.enemies)
        if (!seen.has(e) && dist(pt, e) <= e.r + r) {
          a.hit(e, a.power(arms[w.id].dmg), w, true, proc)
          seen.add(e)
        }
    length = Math.max(0, l)
  }
  a.effect(muzzle, 'beam', r === 7 ? '#c887ff' : '#5afdf0', length, 0.017, angle, '', w.id)
}
export function tickBullets(a: Arena, dt: number) {
  const live = a.bullets,
    revives = a.revives
  const advance = (b: (typeof live)[number]) => {
    if ((b.life -= dt) <= 0) return false
    const n = Math.ceil((b.speed * dt) / 2),
      id = b.gun?.id,
      boom = id === 'rocket_launcher' || id === 'stellar_cannon'
    // Resolve point-blank hits and obstructions between the hand and tip once.
    const start = b.breech,
      end = { x: b.x, y: b.y },
      steps = start ? Math.ceil(dist(start, end) / 1.5) : 0
    b.breech = undefined
    for (let i = -steps; i < n; i++) {
      if (i < 0 && start) {
        const t = (steps + i + 1) / steps
        b.x = start.x + (end.x - start.x) * t
        b.y = start.y + (end.y - start.y) * t
      } else Object.assign(b, at(b, b.dir, (b.speed * dt) / n))
      const wall =
        solid(b, a.boxes, 2) ||
        a.ice.some((v) => b.x >= v.x && b.x <= v.x + v.w && b.y >= v.y && b.y <= v.y + v.h)
      if (boom && (wall || a.enemies.some((e) => e.hp > 0 && dist(e, b) <= e.r + 2))) {
        a.blast(b, id === 'stellar_cannon' ? 54 : 24, b.damage, b.gun, b.proc)
        return false
      }
      if (wall) return false
      if (b.source) {
        if (dist(a.p, b) <= (a.buffs.planet_gun ? 36 : a.buffs.moon_sword ? 26 : 0)) return false
        if (a.ally && dist(a.ally, b) < 8) {
          if ((a.ally.hp -= b.damage) <= 0) a.ally = undefined
          return false
        }
        if (dist(a.p, b) <= 8) {
          if (a.p.dash > 0) a.feats.dodged++
          if (b.source.mode === 'arrows' && !a.p.iframe && !a.buffs.rainbow_star) a.chill = 2
          if (a.companion === 'rock' && a.time >= a.petReady) {
            a.animatePet(b.x, b.y)
            a.petReady = a.time + 7
            a.effect(a.p, 'burst', '#b7ac99', 14, 0.25)
          } else a.hurt(b.damage, b.source)
          return false
        }
      } else
        for (const e of a.enemies)
          if (e.hp > 0 && dist(e, b) <= e.r + 2 && !b.hits.has(e)) {
            b.hits.add(e)
            a.hit(e, b.damage, b.gun, !b.aux, b.proc)
            if (id !== 'sniper' && id !== 'divine_blade') return false
          }
    }
    return true
  }
  let kept = 0
  // A lethal hit may cancel hostile shots while we are iterating this very list.
  let rising = false
  for (const b of live) {
    if (!(rising && b.source) && advance(b)) live[kept++] = b
    else a.releaseShot(b)
    if (!rising && live !== a.bullets && a.enemies.some((e) => e.rebirth > 0)) rising = true
  }
  live.length = kept
  a.bullets = rising
    ? live.filter((b) => !b.source)
    : revives === a.revives
      ? live
      : live.filter((b) => !b.source || dist(a.p, b) > 42)
}
