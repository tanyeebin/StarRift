import { costume } from '../data/finery'
import { petMagic, petActor } from './petMagic'
import { leading } from '../systems/performance'
import { weaponPose } from '../systems/pose'
import { comet, beam } from './surge'
import { hostileShot } from './omen'
import { missile, impact, wards } from './effects'
import { store } from '../systems/save'
import { party, foe, held, lifeBar } from './atlas'
import { hazards } from './biome'
import { Pen } from './pixel'

import { at } from '../core/math'
import type { Arena } from '../systems/arena'
import { arms, charge } from '../data/weapons'
export { exits } from '../world/map'
import { exits } from '../world/map'
export { sanctuary as woodland } from './sanctuary'
export function door(p: Pen, i: number, locked: boolean, danger = false) {
  const { x, y } = exits[i],
    g = p.g
  g.save()
  g.translate(x, y)
  g.rotate((i * Math.PI) / 2)
  p.r(-17, -21, 34, 21, '#0b1924')
  for (const s of [-18, 13]) {
    p.r(s, -21, 5, 22, '#957155')
    p.r(s + 3, -17, 2, 16, '#523547')
    for (const y of [-21, -6]) {
      p.r(s - 1, y, 7, 6, '#57364b')
      p.r(s - 1, y, 7, 4, '#e9b557')
      p.r(s, y, 4, 1, '#fff5bb')
    }
    p.r(s + 1, -14, 3, 6, '#392641')
    p.r(s + 2, -13, 1, 4, locked || danger ? '#ff7755' : '#88ffed')
  }
  if (locked) {
    for (let j = -12; j < 14; j += 6) p.r(j, -20, 2, 20, '#ba795a')
    p.line(-8, -16, 7, -4, '#ff6652', 2)
    p.line(7, -16, -8, -4, '#ff6652', 2)
  } else {
    const co = danger ? '#ff6246' : '#83ffe0'
    p.glow(0, -7, 23, co + '88')
    p.line(-6, -6, 0, -12, co, 2)
    p.line(0, -12, 6, -6, co, 2)
  }
  g.restore()
}
export function drawArena(p: Pen, a: Arena) {
  const q = a.p,
    t = a.time
  p.g.save()
  p.g.beginPath()
  p.g.rect(80, 48, 320, 176)
  p.g.clip()
  hazards(p, a)
  p.g.restore()
  for (const e of a.fallen) foe(p, a, e)
  for (const z of a.zones)
    if (z.r) {
      if (z.kind === 'meteor') comet(p, z, z.life)
      if (z.kind === 'hole') p.oval(z.x, z.y, 48, 48, '#1b1138ac')
      for (let j = 0; j < 48; j++) {
        const v = at(z, t + j * 0.131, z.r)
        p.r(v.x, v.y, 2, 2, z.kind === 'hole' ? '#aa8fff' : '#ffca66')
      }
    }
  for (const h of a.hammers) {
    p.g.save()
    p.g.translate(h.x, h.y)
    p.g.rotate(h.left ? a.time * 18 : 0)
    held(p, h.gun.id)
    p.g.restore()
  }
  for (const c of a.coins) {
    p.oval(c.x, c.y, 3, 4, '#ffab12')
    p.r(c.x - 1, c.y - 2, 1, 4, '#fffad1')
  }
  if (['eye', 'ice', 'bat'].includes(a.companion)) petMagic(p, a)
  if (a.buffs.double) {
    p.g.save()
    p.g.globalAlpha = 0.5
    p.g.translate(a.friend.x - q.x, a.friend.y - q.y - 15)
    drawPlayer(p, a)
    p.g.restore()
  }
  if (a.companion) petActor(p, a)
  if (a.pet) {
    const { x, y } = a.pet
    p.oval(x, y - 3, 5, 5, '#ffcc4d')
    p.r(x + 1, y - 5, 2, 2, '#321828')
    p.r(x + 4, y - 3, 3, 2, '#ff8947')
    p.r(x - 3, y - 9, 3, 2, '#f05241')
  }
  if (a.ally) {
    const o = a.ally
    p.oval(o.x, o.y - 9, 6, 5, '#e8dfc0')
    p.r(o.x - 3, o.y - 8, 2, 2, '#171a30')
    p.r(o.x + 2, o.y - 8, 2, 2, '#171a30')
    p.r(o.x - 2, o.y - 4, 5, 7, '#b9b19c')
  }
  if (a.buffs.planet_gun)
    for (let j = 0; j < 32; j++) {
      const v = at(q, t + j * 0.196, 36)
      p.r(v.x, v.y, 2, 2, '#7cf4ff')
    }
  // Draw the player above large silhouettes, even on the north side of a boss.
  for (const e of a.enemies)
    if (e.boss) {
      if (e.warn > 0) p.glow(e.x, e.y, 35, '#ff593a99')
      foe(p, a, e)
      if (e.warn > 0) {
        const y = Math.max(39, e.y - 44)
        p.r(e.x - 2, y - 1, 5, 10, '#37142a')
        p.r(e.x - 1, y, 3, 5, '#ffcb52')
        p.r(e.x - 1, y + 6, 3, 2, '#ffcb52')
      }
    }
  for (const e of [...a.enemies.filter((e) => !e.boss), q].sort((l, r) => l.y - r.y)) {
    if (!('mode' in e)) {
      drawPlayer(p, a)
      continue
    }
    if (e.warn > 0) {
      p.g.save()
      p.g.beginPath()
      p.g.rect(80, 48, 320, 176)
      p.g.clip()
      const end = at(e, e.angle, e.type === 1 ? 180 : 110)
      if (e.type === 0) p.oval(e.x, e.y, 20, 20, '#fb4f4144')
      else {
        p.line(e.x, e.y, end.x, end.y, '#2b0c26b8', 3)
        p.line(e.x, e.y, end.x, end.y, '#ff825c', 1)
      }
      p.g.restore()
    }
    foe(p, a, e)
  }
  if (!['eye', 'ice', 'bat'].includes(a.companion)) petMagic(p, a)
  drawShots(p, a)
}
export function drawPlayer(p: Pen, a: Arena) {
  const q = a.p,
    t = a.time
  wards(p, a)
  const look = costume(store.data.guild.worn, q.hero)
  if (look !== undefined && !store.data.settings.reduce) {
    const tint = [
      '#b187ff',
      '#ffa44c',
      '#8cdcff',
      '#f64474',
      '#b89aff',
      '#ff95a9',
      '#ffbd61',
      '#ff8d3a',
      '#80ecff',
      '#e56aff',
      '#ffdd68',
    ][Math.floor(look / 3)]
    if (q.dash > 0) {
      p.g.save()
      p.g.globalAlpha = 0.34
      party(
        p,
        q.hero,
        q.x - Math.cos(q.heading) * 13,
        q.y - Math.sin(q.heading) * 13,
        q.angle,
        t,
        q.walk,
        leading(a),
      )
      p.g.restore()
    }
    if (q.dash > 0 || (look % 3 === 2 && leading(a)?.stroke))
      for (let j = 0; j < 5; j++) {
        const pt = at(q, t * 5 + 1.256 * j, 15)
        p.star(pt.x, pt.y - 5, 2, tint)
      }
  }
  party(
    p,
    q.hero,
    q.x,
    q.y,
    q.angle,
    t,
    q.walk,
    leading(a),
    store.data.settings.reduce ? 0 : q.iframe,
    a.death,
  )
  p.g.globalAlpha = 1
  for (const w of a.equipped) {
    if (!q.hp || w.away || (q.hero !== 'weapon_master' && w !== a.slots[a.active])) continue
    const g = p.g,
      { center, rotation, flip, turn } = weaponPose(a, w)
    // Draw the elbow and fingers up to the moving grip in world space.
    const grip = at(center, rotation, -5)
    const elbow = at({ x: q.x, y: q.y - 7 }, rotation + 0.62 * flip, 4)
    p.line(q.x, q.y - 7, elbow.x, elbow.y, '#21162e', 3)
    p.line(elbow.x, elbow.y, grip.x, grip.y, '#21162e', 3)
    p.line(elbow.x, elbow.y, grip.x, grip.y, '#e7b37e', 1)
    p.r(grip.x - 1, grip.y - 1, 3, 3, '#6c4238')
    p.r(grip.x - 1, grip.y - 1, 2, 1, '#ffe2ae')
    g.save()
    g.translate(center.x, center.y)
    g.rotate(rotation)
    g.scale(1, flip)
    g.rotate(turn)
    held(p, w.id)
    const m = a.forge[w.id]
    if (m?.level === 5 && !m.base) {
      const color = ['#62ecff', '#8cffa8', '#ffad50', '#ff72ec'][arms[w.id].price]
      for (const side of [-1, 1]) {
        p.line(-3, 0, 1, side * 5, '#482342', 3)
        p.line(-3, 0, 1, side * 5, '#ffe78f')
        p.line(-2, side * 2, 3, side * 3, color)
      }
      const kind = arms[w.id].kind
      if (kind === 'gun') {
        p.r(0, -4, 8, 1, '#ffe78f')
        for (let j = 0; j < 3; j++) p.r(1 + j * 2, -3, 1, 2, color)
      } else if (kind === 'staff') {
        p.oval(6, 0, 4, 4, '#61385f')
        p.oval(6, 0, 3, 3, color)
        p.star(6, 0, 2, '#fff')
      } else if (kind === 'bow') {
        for (const sign of [-1, 1]) p.line(4, sign * 2, -2, sign * 9, color, 2)
      } else if (kind === 'hammer') {
        for (const sign of [-1, 1]) p.line(3, sign * 3, 9, sign * 5, color, 2)
      } else if (kind === 'sword') {
        p.line(0, -1, 9, -1, color)
        p.line(2, 1, 8, 0, '#fff')
      } else {
        for (let j = 0; j < 3; j++) p.line(1, j * 3 - 3, 7, j * 4 - 4, color)
      }
      p.star(-3, 0, 2, color)
      p.star(7, Math.sin(t * 6) * 2, 1, color)
    }
    if (arms[w.id].kind === 'bow' && w.held) {
      const pull = Math.min(1, w.held / charge(w, q.hero))
      for (const side of [-1, 1]) p.line(1, side * 8, -2 - pull * 6, 0, '#fff6c5')
      p.line(-2 - pull * 6, 0, 8, 0, '#ffdc7b')
      p.r(-3 - pull * 6, -1, 3, 3, '#7d4336')
      p.r(-3 - pull * 6, -1, 2, 1, '#ffe0ac')
    }
    g.restore()
    if (w.held || (w.alt && ['katana', 'burst_hammer'].includes(w.id))) {
      p.r(q.x - 10, q.y + 8, 20, 2, '#231b39')
      p.r(q.x - 10, q.y + 8, (20 * (w.held || w.alt)) / charge(w, q.hero, !!w.alt), 2, '#a6ffff')
    }
  }
}
function drawShots(p: Pen, a: Arena) {
  for (const e of a.enemies) lifeBar(p, e)
  for (const b of a.bullets) {
    if (b.source) continue
    if (b.gun) {
      missile(p, b, b.gun.id, a.time)
      continue
    }
    const flame = b.petShot === 'fire',
      fox = b.petShot === 'fox'
    if (flame || fox) {
      for (let i = 11; i > 0; i--) {
        const t = at(b, b.dir, -i * 1.5)
        t.y += Math.sin(i * 0.53 - a.time * 24) * i * 0.24
        p.oval(
          t.x,
          t.y,
          Math.ceil((12 - i) * 0.32),
          Math.ceil((12 - i) * 0.32),
          flame ? '#ff501b' : '#b545f7',
        )
        p.r(t.x, t.y, 2, 2, flame ? '#ffd635' : '#ffbdfc')
      }
    }
    const color = flame ? '#ffad24' : fox ? '#ff8cff' : '#43fffb',
      tail = at(b, b.dir, -6)
    p.line(tail.x, tail.y, b.x, b.y, color + '90', 2)
    p.glow(b.x, b.y, 8, color + '88')
    p.oval(b.x, b.y, 3, 3, color)
    p.oval(b.x, b.y, 1, 1, '#fffee4')
  }
  for (const f of a.effects) {
    let u = 1 - f.t / f.life
    if (f.weapon && impact(p, f, f.weapon, u)) continue
    if (f.kind === 'beam') {
      beam(p, f, a.time)
      continue
    }
    if (f.kind === 'line') {
      const v = at(f, f.angle, f.r)
      p.line(f.x, f.y, v.x, v.y, f.color, 2)
      continue
    }
    if (f.text && store.data.settings.numbers) {
      p.g.font = 'bold 8px monospace'
      p.g.fillStyle = '#1e142b'
      p.g.fillText(f.text, f.x + 1, f.y - 16 - u * 14)
      p.g.fillStyle = f.color
      p.g.fillText(f.text, f.x, f.y - 17 - u * 14)
    }
    if (f.kind === 'hit' && f.weapon) continue
    for (let i = 0; i < 20; i++) {
      const pt = at(f, f.kind === 'arc' ? f.angle - 1 + i * 0.1 : i * 0.314, f.r * (0.55 + u * 0.45))
      p.r(pt.x, pt.y, 2, 1, f.color)
    }
  }
  // Enemy projectiles must remain readable above friendly effects.
  for (const b of a.bullets)
    if (b.source) {
      if (b.source.name === '万金之主 · 米达斯') {
        const width = 2 + Math.round(Math.abs(Math.sin(a.time * 9 + b.dir)) * 2)
        p.glow(b.x, b.y, 9, '#ff452766')
        p.oval(b.x, b.y, width + 1, 5, '#bb1939')
        p.oval(b.x, b.y, width, 4, '#ffb617')
        p.r(b.x - 1, b.y - 2, 1, 4, '#fff7bc')
      } else hostileShot(p, b, a.theme, a.time)
    }
}
