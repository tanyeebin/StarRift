import { design, newDesigns } from '../data/heirlooms'
import { startStroke } from './performance'
import { weaponPose } from './pose'
import { at, dir, dist, move, solid, clamp, type Point } from '../core/math'
import { arms, charge, type Gear } from '../data/weapons'
import type { Arena, Controls, Enemy } from './arena'
import { push, status } from './passives'
export type Zone = Point & { life: number; kind: string; r: number; damage: number; gun?: Gear }
export type Hammer = Point & {
  angle: number
  left: number
  back: boolean
  gun: Gear
  bonus?: number
  hits: Set<Enemy>
}
export function special(a: Arena, w: Gear, c: Controls, dt: number) {
  const p = a.p,
    b = a.buffs,
    id = w.id,
    d = arms[id]
  if (!d.wait || w.away) return
  const charging = id === 'katana' || id === 'burst_hammer'
  if (charging && c.alt && !w.skill) {
    w.alt = Math.min(charge(w, p.hero, true), w.alt + dt)
    return
  }
  const ready = charging ? !c.alt && w.alt + 1e-7 >= charge(w, p.hero, true) : c.alt && !w.alt
  w.alt = charging ? 0 : Number(c.alt)
  if (!ready) return
  const fee = Math.ceil(Math.max(0, d.mana - p.mp))
  if (
    w.skill > 1e-7 ||
    (fee > 0 && (!a.talents.has('credit') || fee > a.gold)) ||
    (b[id] && !['divine_blade', 'dragon_blade', 'stellar_cannon'].includes(id))
  ) {
    a.message = '法术不足或技能未就绪'
    return
  }
  if ((id === 'authority_staff' || id === 'reaper_staff') && w.soul < 1) {
    a.message = '需要 1 灵魂'
    return
  }
  if (
    (id === 'earth_hammer' && a.earth) ||
    (id === 'stellar_cannon' && a.zones.filter((z) => z.kind === 'hole').length >= 2)
  ) {
    a.message = '效果已达上限'
    return
  }
  p.swing = 0.15
  startStroke(w, true)
  if (p.hero === 'weapon_master' && a.time >= a.defenseReady) {
    p.iframe = Math.max(p.iframe, 0.65)
    a.defenseReady = a.time + 4
    a.effect(p, 'burst', '#91eaff', 24, 0.4)
  }
  a.cues.add('skill:' + id)
  if (fee) a.pay(fee)
  a.heal(0, -(d.mana - fee))
  const double =
    a.talents.has('stake') &&
    [
      'throw_hammer',
      'thunder_hammer',
      'katana',
      'burst_hammer',
      'syzygy',
      'eclipse_rod',
      'nova_rifle',
      'authority_staff',
      'reaper_staff',
      'law_bow',
      'stellar_cannon',
      'steel_claw',
      ...newDesigns.map((d) => d.id),
      'sunforge',
      'comet',
      'crown',
      'typhoon',
    ].includes(id) &&
    a.pay(1)
      ? 2
      : 1
  w.skill = d.wait
  a.used.add(id)
  if (d.duration && !b[id]) b[id] = d.duration
  a.effect(p, 'cast', '#72fcff', 28, 0.55, p.angle, '', id)
  const spec = design[id]
  if (spec && spec.power !== 'legacy') {
    const { power, index, tint } = spec,
      color = '#' + tint,
      damage = Math.ceil((32 + (index % 5) * 2) * spec.scale) * double
    if (['rift', 'slow', 'freeze'].includes(power)) a.bullets = a.bullets.filter((v) => !v.source)
    if (power === 'tide' || power === 'quake') a.shield(2)
    if (power === 'root') a.heal(1)
    if (power === 'burn')
      for (let i = -1; i <= 1; i++)
        a.zones.push({
          x: clamp(c.aim.x + i * 20, 70, 410),
          y: clamp(c.aim.y, 52, 218),
          kind: 'meteor',
          life: 0.5 + i * 0.19,
          r: 47,
          damage: damage * 0.55,
          gun: w,
        })
    for (const e of a.enemies) {
      if (e.hp <= 0 || e.appear > 0) continue
      if (power === 'quake' && dist(p, e) > 114) continue
      if (power === 'rift' && Math.cos(dir(p, e) - p.angle) < 0.72) continue
      const tag = power === 'storm' ? 'numb' : power
      if (['burn', 'bleed', 'freeze', 'numb', 'root', 'slow'].includes(tag))
        status(e, tag, ['freeze', 'numb'].includes(tag) ? 1.5 : 4)
      if (power === 'bleed') a.heal(0.25)
      a.effect(e, 'burst', color, 27, 0.4)
      if (power !== 'burn') a.hit(e, damage * (power === 'rift' || power === 'quake' ? 1.5 : 1), w, false)
    }
    if (power === 'rift') a.effect(p, 'arc', color, 116, 0.32, p.angle, '', id)
    return
  }
  switch (id) {
    case 'sunforge':
      a.blast(p, 78, 44 * double, w)
      for (const e of a.enemies) if (dist(p, e) < 78) status(e, 'burn', 4)
      a.shield(2)
      break
    case 'comet':
      for (let j = 0; j < 3; j++)
        a.zones.push({
          x: clamp(c.aim.x + (j - 1) * 17, 70, 410),
          y: clamp(c.aim.y, 52, 218),
          kind: 'meteor',
          life: 0.26 + j * 0.23,
          r: 46,
          damage: 32 * double,
          gun: w,
        })
      break
    case 'typhoon':
    case 'crown': {
      const ice = id === 'typhoon'
      if (ice) a.bullets = a.bullets.filter((v) => !v.source)
      for (const e of a.enemies) {
        a.effect(e, 'burst', ice ? '#95edff' : '#ffcd43', 22, 0.44)
        if (ice) status(e, 'freeze', 2)
        a.hit(e, (ice ? 63 : 57 + 3 * Math.min(5, Math.floor(a.gold / 5))) * double, w, false)
      }
      break
    }
    case 'syzygy':
    case 'nova_rifle':
    case 'eclipse_rod': {
      const twin = id === 'syzygy',
        radius = twin ? 96 : 68
      for (const color of twin ? ['#ffce55', '#89a7ff'] : [id === 'nova_rifle' ? '#ffad35' : '#88beff']) {
        a.effect(p, 'burst', color, radius, color === '#ffce55' ? 0.35 : 0.62, p.angle, '', id)
        for (let j = 0; j < 12; j++)
          a.effect(
            at(p, (j * Math.PI) / 6, radius * 0.72),
            'arc',
            color,
            16,
            0.32 + j * 0.02,
            (j * Math.PI) / 6,
            '',
            id,
          )
      }
      for (const e of a.enemies)
        if (dist(e, p) < radius + e.r) {
          a.hit(e, double * (twin ? 22 : 10), w, false)
          if (id !== 'nova_rifle') status(e, 'freeze', 1.4)
          if (id !== 'eclipse_rod') status(e, 'burn', 4)
        }
      break
    }
    case 'katana': {
      const seen = new Set<Enemy>()
      for (let j = 0; j < 32; j++) {
        move(p, p.angle, 2, a.walls)
        for (const e of a.enemies)
          if (dist(p, e) < e.r + 9 && !seen.has(e)) {
            a.hit(e, double * 3, undefined, false)
            seen.add(e)
          }
      }
      break
    }
    case 'burst_hammer':
      a.blast(at(p, p.angle, 14), 29, double * a.power(8), w)
      w.cd = d.cd
      break
    case 'throw_hammer':
    case 'thunder_hammer':
      w.away = true
      const { center } = weaponPose(a, w)
      a.hammers.push({
        x: center.x,
        y: center.y,
        gun: w,
        bonus: double,
        angle: p.angle,
        left: Math.max(0, Math.min(150, dist(p, c.aim)) - 12),
        back: false,
        hits: new Set(),
      })
      break
    case 'reaper_staff':
    case 'authority_staff':
      w.soul = 0
      for (const e of a.enemies) {
        a.hit(e, double * (id === 'authority_staff' ? 5 : 1), undefined, false)
        status(e, 'root', id === 'authority_staff' ? 5 : 3)
      }
      break
    case 'life_staff':
      a.heal(p.max)
      break
    case 'steel_claw':
      for (const e of a.enemies) a.hit(e, double * 3, undefined, false)
      break
    case 'divine_blade':
      a.divine += 5
      break
    case 'bone_blade':
      a.shield(p.max / 2, id)
      break
    case 'earth_hammer':
      a.earth = p.max / 2
      a.shield(0)
      break
    case 'bone_gun':
      a.ally = { x: p.x, y: p.y, hp: p.max / 2, cd: 0 }
      break
    case 'dragon_blade': {
      const add = (p.max - a.extraHp) * 0.5
      p.max += add
      a.extraHp += add
      a.heal(add)
      break
    }
    case 'law_bow':
      for (const e of a.enemies) a.hit(e, double * 15, undefined, false)
      a.bullets = a.bullets.filter((v) => !v.source)
      a.zones.push({ ...p, kind: 'law', life: 0.25, r: 0, damage: double * 15 })
      break
    case 'stellar_cannon':
      a.zones.push({
        x: clamp(c.aim.x, 80, 400),
        y: clamp(c.aim.y, 48, 224),
        kind: 'hole',
        life: 20,
        r: 54,
        damage: double * 4,
      })
      break
    case 'bone_god_hammer':
      for (const e of a.rng.shuffle(a.enemies.filter((o) => !o.boss && o.hp > 0)).slice(0, 3))
        push(a, e, -Math.max(0, dist(e, p) - 16))
      a.bone = true
      a.shield(p.max, id)
      break
  }
}
export function events(a: Arena, dt: number) {
  const p = a.p
  a.hammers = a.hammers.filter((h) => {
    const thunder = h.gun.id === 'thunder_hammer'
    if (!h.back) {
      const next = at(h, h.angle, Math.min(h.left, 240 * dt))
      if (solid(next, a.walls, 6) || h.left <= 0) {
        h.back = true
        h.hits.clear()
      } else {
        Object.assign(h, next)
        h.left -= 240 * dt
      }
    } else if (thunder) Object.assign(h, at(h, dir(h, p), 280 * dt))
    if (!h.back || thunder)
      for (const e of a.enemies)
        if (!h.hits.has(e) && dist(h, e) < e.r + 6) {
          a.hit(e, (h.bonus ?? 1) * (thunder ? (h.back ? 5 : 8) : 3), undefined, false)
          h.hits.add(e)
          if (!thunder) {
            h.back = true
            break
          }
        }
    if (h.back && dist(h, p) < 13) {
      h.gun.away = false
      return false
    }
    return true
  })
  const holes = a.zones.filter((z) => z.kind === 'hole')
  if ((a.ringTick -= dt) <= 1e-7) {
    if (holes.length || a.buffs.planet_gun) a.ringTick = 0.5
    for (const e of a.enemies) {
      if (a.buffs.planet_gun && dist(e, p) <= 36) push(a, e, 18)
      const z = holes.sort((x, y) => dist(x, e) - dist(y, e))[0]
      if (z && dist(e, z) <= z.r) {
        a.hit(e, z.damage, undefined, false)
        if (!e.boss) move(e, dir(e, z), Math.min(6, dist(e, z)), a.boxes, e.r)
      }
    }
  }
  a.zones = a.zones.filter((z) => {
    if ((z.life -= dt) > 1e-7) return true
    if (z.kind === 'meteor') a.blast(z, z.r, z.damage, z.gun)
    if (z.kind === 'law') for (const e of a.enemies) a.hit(e, z.damage, undefined, false)
    return false
  })
  if (!a.zones.some((z) => z.kind === 'hole')) delete a.buffs.stellar_cannon
  else a.buffs.stellar_cannon = Math.max(...a.zones.filter((z) => z.kind === 'hole').map((z) => z.life))
}
