import { store } from '../systems/save'
import { party, foe, held, lifeBar } from './atlas'
import { decorate, hazards } from './biome'
import { Pen, layer } from './pixel'
import { Random } from '../core/random'
import { type Box, type Point, at } from '../core/math'
import type { Arena } from '../systems/arena'
import { arms, charge } from '../data/weapons'
export { exits } from '../world/map'
import { exits } from '../world/map'
export function woodland(boxes: Box[], seed = 3, theme = 0) {
  const p = new Pen(layer()),
    rng = new Random(seed),
    n = (v: number) => rng.int(v)
  p.r(0, 0, 480, 270, '#0c1727')
  for (let i = 0; i < 900; i++) {
    const x = n(480),
      y = n(270),
      w = 3 + n(14)
    p.oval(x, y, w, w, '#081925')
    p.oval(x, y - 3, w, w - 1, rng.pick(['#16303a', '#11363a', '#18423f']))
    p.oval(x - 3, y - w, w - 3, 3, '#23554b')
  }
  p.r(64, 23, 352, 217, '#081a26')
  for (let y = 48; y < 224; y += 16)
    for (let x = 80; x < 400; x += 16) {
      p.r(x, y, 16, 16, '#25453f')
      p.r(x, y, 15, 15, rng.pick(['#365a4e', '#315748', '#345c4e', '#375c50']))
      p.r(x + 2, y, 12, 1, '#416a56')
      p.r(x + n(12), y + 2 + n(12), 3, 1, '#284d43')
      if (n(3) === 0)
        for (let i = 0; i < 4; i++) {
          const u = x + n(12),
            v = y + n(12)
          p.r(u, v, 2, 3, '#245040')
          p.r(u + 1, v, 1, 2, '#72a34e')
        }
    }
  for (let i = 0; i < 22; i++)
    for (let j = 0; j < 13; j++)
      if (!i || !j || i === 21 || j === 12) {
        const x = 64 + 16 * i,
          y = 32 + j * 16
        rock(p, x, y, 16, 16)
        if (!j || j === 12) for (let k = 0; k < 6; k++) p.r(x + n(15), y - 5, 2, 3 + n(10), '#609448')
      }
  for (const b of boxes) rock(p, b.x, b.y, b.w, b.h)
  for (let i = 0; i < 140; i++) {
    const x = n(2) ? n(64) : 416 + n(64),
      y = n(270)
    p.oval(x, y, 6, 5, '#0e282e')
    p.oval(x, y - 2, 5, 4, '#226051')
    p.oval(x, y - 5, 3, 1, '#469365')
    if (n(7) === 0) {
      p.star(x, y, 1, '#a8ef79')
      p.glow(x, y, 10, '#bfff5355')
    }
  }
  for (const x of [95, 383])
    for (const y of [52, 211]) {
      p.r(x - 3, y - 8, 7, 12, '#291f31')
      p.r(x - 4, y - 8, 9, 3, '#bb6843')
      p.oval(x, y - 12, 3, 6, '#fd8843')
      p.oval(x, y - 11, 2, 4, '#ffef82')
      p.glow(x, y - 10, 27, '#ffac3988')
    }
  decorate(p, theme, boxes, seed)
  return p.g.canvas
}
function rock(p: Pen, x: number, y: number, w: number, h: number) {
  p.r(x, y, w, h, '#152834')
  p.r(x + 1, y - 5, w - 2, h + 1, '#435368')
  p.r(x + 1, y - 6, w - 2, h - 5, '#6a807a')
  for (let j = 0; j < h - 6; j += 10) p.r(x + 1, y + j - 6, w - 2, 1, '#92a680')
  p.r(x, y - 7, w, 4, '#4b803e')
  p.r(x + 3, y - 8, w - 6, 2, '#9bbf54')
  p.r(x + 2, y - 6, 3, h * 0.46, '#73a347')
}
export function door(p: Pen, i: number, locked: boolean, danger = false) {
  const { x, y } = exits[i],
    g = p.g
  g.save()
  g.translate(x, y)
  g.rotate((i * Math.PI) / 2)
  p.r(-17, -21, 34, 21, '#0b1924')
  for (const s of [-18, 13]) {
    p.r(s, -21, 5, 22, '#957155')
    p.r(s, -20, 5, 4, '#e9b557')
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
      if (z.kind === 'hole') p.oval(z.x, z.y, 48, 48, '#1b1138ac')
      for (let j = 0; j < 48; j++) {
        const v = at(z, t + j * 0.131, z.r)
        p.r(v.x, v.y, 2, 2, z.kind === 'hole' ? '#aa8fff' : '#ffca66')
      }
    }
  for (const h of a.hammers) {
    p.r(h.x, h.y - 8, 2, 11, '#a76548')
    p.r(h.x - 5, h.y - 10, 12, 6, '#eee4ba')
    p.glow(h.x, h.y, 14, '#87efff99')
  }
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
  for (const e of [...a.enemies, q].sort((l, r) => l.y - r.y)) {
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
      if (e.boss) p.glow(e.x, e.y, 35, '#ff593a99')
      else if (e.type === 0) p.oval(e.x, e.y, 20, 20, '#fb4f4144')
      else p.line(e.x, e.y, end.x, end.y, '#ff755699', 2)
      p.r(e.x - 1, e.y - 25, 3, 5, '#ffcb52')
      p.r(e.x - 1, e.y - 19, 3, 2, '#ffcb52')
      p.g.restore()
    }
    foe(p, a, e)
  }
  drawShots(p, a)
}
function drawPlayer(p: Pen, a: Arena) {
  const q = a.p,
    t = a.time
  if (q.iframe > 0 || q.shield || a.buffs.meteor_gun) {
    p.glow(q.x, q.y - 6, 22, '#66e9ffcb')
    for (let i = 0; i < 22; i++) {
      const b = at(q, t + i * 0.286, 15)
      p.r(b.x, b.y - 6, 1, 2, '#b1fffe')
    }
  }
  if (a.hidden) p.g.globalAlpha = 0.45
  party(
    p,
    q.hero,
    q.x,
    q.y,
    q.angle,
    t,
    q.walk,
    q.swing,
    store.data.settings.reduce ? 0 : q.iframe,
    a.death,
  )
  p.g.globalAlpha = 1
  const w = a.slots[a.active]
  if (q.hp && w && !w.away) {
    const d = arms[w.id],
      g = p.g
    g.save()
    g.translate(Math.round(q.x), Math.round(q.y - 5))
    g.rotate(q.angle + (q.swing && d.kind === 'sword' ? q.swing * 10 - 0.7 : 0))
    g.translate(12, 0)
    if (['sword', 'hammer', 'staff', 'global', 'meteor'].includes(d.kind)) g.rotate(0.785)
    held(p, w.id)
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
    const color = b.source
        ? '#ff4e36'
        : b.gun?.id === 'yellow_staff'
          ? '#ffdc4a'
          : b.gun?.id === 'blue_gun'
            ? '#74b9ff'
            : b.gun?.id === 'green_bow'
              ? '#78ff88'
              : '#43fffb',
      tail = at(b, b.dir, -6)
    p.line(tail.x, tail.y, b.x, b.y, color + '90', 2)
    p.glow(b.x, b.y, 8, color + '88')
    p.oval(b.x, b.y, 3, 3, color)
    p.oval(b.x, b.y, 1, 1, '#fffee4')
  }
  for (const f of a.effects) {
    let u = 1 - f.t / f.life
    if (f.kind === 'beam') {
      p.oval(f.x, f.y, f.r, f.r, f.color)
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
    for (let i = 0; i < 20; i++) {
      const pt = at(f, f.kind === 'arc' ? f.angle - 1 + i * 0.1 : i * 0.314, f.r * (0.55 + u * 0.45))
      p.r(pt.x, pt.y, 2, 1, f.color)
    }
  }
}
