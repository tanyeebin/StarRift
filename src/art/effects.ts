import { flare } from './burst'
import { cast, detonate } from './surge'
import { at } from '../core/math'
import type { Pen } from './pixel'
import type { Arena, Bullet, Fx } from '../systems/arena'
import { arms } from '../data/weapons'
const colors: Record<string, string> = {
  wooden_bow: 'e6ab69',
  crossbow: 'e6eeff',
  rapid_bow: '45ffc6',
  fire_bow: 'ff7a37',
  ice_bow: '83dbff',
  sun_bow: 'ffcc32',
  law_bow: '77ffef',
  green_bow: '8aec54',
  bone_bow: 'ffe0af',
  dragon_bow: 'fe5277',
  black_pistol: 'e5ebff',
  blue_gun: '498fff',
  gatling: 'ffa737',
  sniper: '51ffb1',
  rocket_launcher: 'ff9735',
  meteor_gun: 'ff6886',
  dark_gun: 'bd6bff',
  planet_gun: '9d85ff',
  bone_gun: 'ffe9ae',
  stellar_cannon: 'ffae52',
  blood_goblet: 'ed5489',
  holy_staff: 'ffe55a',
  yellow_staff: 'ffff65',
  ice_staff: '5feaff',
  fire_staff: 'ff6c39',
  life_staff: '71fa93',
  dragon_staff: 'ff7652',
  grand_sage_staff: 'bc89ff',
  wooden_staff: '8feb92',
  knight_sword: 'aee5ff',
  iron_hammer: 'd5dcef',
  gauntlets: 'ffbb66',
  claws: 'fc8383',
  steel_claw: 'bdecff',
  radio: '70fdda',
  moon_sword: 'a7b4ff',
  katana: 'ff99c5',
  divine_blade: 'ffe580',
  dragon_blade: 'ff8356',
  dragon_slayer: 'ff5043',
  bone_blade: 'ffe0ab',
  red_blade: 'ff3754',
  phantom_fist: 'bd82ff',
  mighty_gauntlet: 'ff9730',
  white_gauntlet: 'fff3bb',
  earth_hammer: 'deaa58',
  bone_god_hammer: 'ffebac',
  thunder_hammer: '56eaff',
  masonry_hammer: 'ec7751',
  burst_hammer: 'ffa131',
  purple_hammer: 'c177ff',
  throw_hammer: 'ffbd5a',
}
const hue = (id: string) => '#' + (colors[id] || 'a7edff')
const white = '#fff8dc'
export function missile(p: Pen, b: Bullet, id: string, t: number) {
  const c = hue(id),
    g = p.g,
    k = arms[id].kind
  g.save()
  g.translate(Math.round(b.x), Math.round(b.y))
  g.rotate(b.dir)
  const line = (x: number, y: number, u: number, v: number, col = c, w = 1) => p.line(x, y, u, v, col, w)
  p.glow(0, 0, 9, c + '90')
  if (k === 'staff' || k === 'bow' || id === 'stellar_cannon') {
    for (const side of [-1, 1])
      for (let i = 1; i <= 15; i++) {
        const w = side * Math.sin(t * 23 - i * 0.36) * (k === 'bow' ? 1.6 : 3.2)
        p.r(-i, w, 2, 1, i < 5 ? white : c + (i < 9 ? 'cf' : '72'))
      }
  }
  if (k === 'bow') {
    const len = id === 'crossbow' ? 7 : id === 'rapid_bow' ? 16 : 11
    line(-len, 0, 2, 0, '#181631', 2)
    line(-len, 0, 2, 0, c)
    for (const s of [-1, 1]) {
      line(-2, s * 2, 2, 0, c)
      line(-len - 2, s * 2, -len + 2, 0, id === 'wooden_bow' ? '#eb6560' : c)
      if (id === 'crossbow') line(-4, 2 * s, 0, 2 * s, white)
      if (id === 'rapid_bow') line(-14, 3 * s, -5, 3 * s, c + 'aa')
      if (id === 'ice_bow') line(-6, s * 4, -2, 0, white)
      if (id === 'green_bow') p.oval(-6, 2 * s, 3, 1, c)
      if (id === 'bone_bow') for (let j = 0; j < 3; j++) line(-4 - j * 2, 0, -5 - j * 2, 2 * s)
      if (id === 'dragon_bow')
        for (let j = 0; j < 3; j++) line(-3 * j, 0, -4 - 3 * j, s * (4 - j), '#ffac42', 2)
      if (id === 'law_bow') line(-13, 4 * s, 0, 2 * s, s === 1 ? '#ffbe32' : c, 2)
    }
    if (id === 'sun_bow' || id === 'law_bow') {
      p.oval(0, 0, 4, 4, id === 'sun_bow' ? c : '#ffb124')
      p.star(0, 0, 5, white)
    }
    if (id === 'fire_bow')
      for (let j = 0; j < 10; j++) p.r(-j * 2, Math.sin(t * 30 + j) * 2, 3, 2, j % 2 ? c : '#ffd25c')
    line(-3, 0, 2, 0, white)
  } else if (id === 'divine_blade') {
    for (let j = -9; j <= 9; j++) {
      const x = (-j * j) / 13
      p.r(x - 3, j, 4, 1, c)
      p.r(x, j, 2, 1, white)
    }
  } else if (k === 'gun') {
    switch (id) {
      case 'rocket_launcher':
        p.r(-13, -1, 7, 3, '#ffb54d')
        p.r(-8, -2, 8, 5, '#73b753')
        p.oval(0, 0, 2, 2, '#ff7350')
        break
      case 'sniper':
      case 'gatling':
        line(id === 'sniper' ? -34 : -9, 0, 0, 0, c, 2)
        line(-6, 0, 0, 0, white)
        break
      case 'planet_gun':
      case 'stellar_cannon':
        p.oval(0, 0, 4, 4, c)
        line(-6, 3, 6, -3, white)
        if (id === 'stellar_cannon') p.star(0, 0, 6)
        break
      case 'bone_gun':
        p.oval(0, 0, 3, 3, c)
        p.r(-1, -2, 2, 1, '#311831')
        p.r(-1, 1, 2, 1, '#311831')
        p.r(2, -1, 3, 3, c)
        break
      case 'meteor_gun':
        line(-13, 3, 0, 0, c, 2)
        line(-10, -3, 0, 0, '#ffc95a')
        p.star(0, 0, 3)
        break
      case 'dark_gun':
        p.oval(0, 0, 4, 4, c)
        p.oval(0, 0, 3, 3, '#241344')
        break
      case 'blue_gun':
        line(-10, -2, 0, 0, c, 2)
        line(-10, 2, 0, 0, c, 2)
        p.star(0, 0, 2)
        break
      default:
        p.r(-5, -1, 7, 3, c)
        p.r(-3, 0, 4, 1, white)
    }
  } else {
    p.oval(0, 0, 3, 3, c)
    g.rotate(t * 7)
    p.star(0, 0, id === 'holy_staff' ? 5 : 2)
    for (let j = 0; j < 3; j++) {
      g.rotate(2.094)
      p.r(5, 0, 2, 1, c)
    }
  }
  g.restore()
}
export function impact(p: Pen, f: Fx, id: string, u: number) {
  const c = hue(id),
    kind = arms[id].kind,
    r = f.r * (0.5 + 0.5 * u),
    hammer = kind === 'hammer'
  if (f.kind === 'muzzle' || f.kind === 'hit') {
    flare(p, f, u, c, id)
    return f.kind === 'muzzle'
  }
  if (f.kind !== 'beam') flare(p, f, u, c, id)
  if (f.kind === 'cast') {
    cast(p, f, id, u, c)
    return true
  }
  if (['meteor_staff', 'stellar_cannon', 'rocket_launcher'].includes(id)) {
    detonate(p, f, f.r, u, id === 'stellar_cannon' ? '#be83ff' : '#ff983e')
    return true
  }
  if (!hammer && !['sword', 'wave', 'fist'].includes(kind)) return false
  const full = id === 'moon_sword' || (hammer && f.kind !== 'arc'),
    width = full ? Math.PI : id === 'katana' ? 1.31 : kind === 'fist' ? 0.78 : 0.96
  p.g.save()
  p.g.globalAlpha = 1 - u * u
  for (let i = 0; i <= 60; i++) {
    const angle = f.angle + width * (i / 30 - 1),
      v = at(f, angle, r),
      d = at(f, angle, r - (full ? 2 : 6 * Math.sin((i * Math.PI) / 60)))
    p.line(d.x, d.y, v.x, v.y, c, 2)
    p.r(v.x, v.y, 1, 1, white)
    if (hammer && i % 6 === 0) {
      const a = at(f, angle, r * 0.55),
        b = at(f, angle + 0.13, r * 0.76)
      if (id === 'thunder_hammer' || id === 'earth_hammer') {
        p.line(a.x, a.y, b.x, b.y, c)
        p.line(b.x, b.y, v.x, v.y, c)
      } else if (id === 'masonry_hammer') {
        p.r(v.x - 2, v.y, 5, 3, c)
        p.r(v.x - 2, v.y, 4, 1, white)
      } else if (id === 'bone_god_hammer') {
        p.oval(v.x, v.y, 3, 3, c)
        p.r(v.x - 2, v.y - 1, 2, 2, '#30162b')
        p.r(v.x + 1, v.y - 1, 2, 2, '#30162b')
      } else if (id === 'purple_hammer') p.line(a.x, a.y, v.x, v.y, c, 2)
      else p.star(v.x, v.y, id === 'burst_hammer' ? 3 : 1, c)
    }
    if (
      kind === 'wave' ||
      id === 'steel_claw' ||
      id === 'claws' ||
      id.startsWith('dragon') ||
      id === 'moon_sword'
    ) {
      for (const m of [0.6, 0.8]) {
        const a = at(f, angle, r * m)
        p.r(a.x, a.y, 2, 1, c)
      }
    }
  }
  p.g.restore()
  return true
}
export function wards(p: Pen, a: Arena) {
  const q = a.p,
    t = a.time,
    star = a.buffs.meteor_gun || a.buffs.stellar_cannon,
    dragon = a.buffs.dragon_slayer || a.scales
  if (a.magic) {
    for (let i = 0; i < 3; i++) {
      const v = at(q, t + i * 2.094, 17)
      p.star(v.x, v.y - 7, 2, '#c990ff')
    }
  }
  if (!q.iframe && !q.shield && !a.earth && !star && !dragon && !a.buffs.rainbow_star) return
  const bone = q.shield && a.ward.startsWith('bone')
  const col = dragon
    ? '#ff7049'
    : star
      ? '#ffdb56'
      : a.earth
        ? '#efae56'
        : bone
          ? '#ffefbf'
          : q.shield
            ? '#66ecff'
            : '#eefaff'
  p.glow(q.x, q.y - 6, 21, col + '54')
  if (a.buffs.rainbow_star)
    for (let i = 0; i < 7; i++) {
      const v = at(q, -t + i * 0.8976, 19)
      p.star(
        v.x,
        v.y - 6,
        2,
        ['#ff8277', '#ffbd53', '#fdf581', '#89f484', '#67fdff', '#8f97ff', '#efa0ff'][i],
      )
    }
  const sides = star ? 8 : a.earth ? 6 : 24
  for (let j = 0; j < sides; j++) {
    const v = at(q, t + (j * 6.283) / sides, 16),
      next = at(q, t + ((j + 1) * 6.283) / sides, 16)
    p.line(v.x, v.y - 6, next.x, next.y - 6, col + '9f')
    if (star && j % 2 === 0) p.star(v.x, v.y - 6, 2, col)
    else if (a.earth) p.r(v.x - 2, v.y - 7, 4, 3, col)
    else if (bone && j % 4 === 0) p.oval(v.x, v.y - 6, 2, 2, col)
  }
  for (let j = 0; j < a.scales; j++) {
    const v = at(q, -t + j * 2.094, 19)
    p.star(v.x, v.y - 6, 2, '#ff774a')
  }
}
