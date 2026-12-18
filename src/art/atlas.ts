import { court, loadCourt } from './court'
import { outsider } from './outsider'
import { regalia } from './regalia'
import { defeatDuration } from '../data/balance'
import { store } from '../systems/save'
import { bossAura, fragments, wound } from './omen'
import { heroes } from '../data/heroes'
import { arms } from '../data/weapons'
import { items } from '../data/items'
import { Pen } from './pixel'
import type { Arena, Enemy } from '../systems/arena'
const refs = [
  'characters/party',
  'enemies/foes',
  'bosses/lords',
  'weapons/gear',
  'items/supplies',
  'ui/symbols',
]
const keys = [
  Object.keys(heroes),
  [],
  [],
  Object.keys(arms),
  Object.keys(items),
  [
    'life',
    'mana',
    'armor',
    'attack',
    'def',
    'coins',
    'speed',
    'rapid',
    'recover',
    'gift',
    'burn',
    'freeze',
    'numb',
    'root',
    'bleed',
    'slow',
    'hide',
  ],
]
const url = (i: number) => import.meta.env.BASE_URL + 'assets/sprites/' + refs[i] + '.png?v=0.7.0'
const sprites: HTMLImageElement[] = []
export async function atlases() {
  await loadCourt()
  await Promise.all(
    refs.map(async (_, i) => {
      const img = new Image()
      img.src = url(i)
      await img.decode()
      sprites[i] = img
    }),
  )
}
export function icon(id: string, size = 3) {
  const i = heroes[id] ? 0 : arms[id] ? 3 : items[id] ? 4 : 5
  const alias: Record<string, string> = { hp: 'life', mp: 'mana', shield: 'armor', atk: 'attack' }
  const base = id.replace(/[0-9]+$/, '')
  const n = keys[i].indexOf(i === 5 ? alias[base] || base : id)
  if (n < 0) return ''
  return `<i aria-hidden="true" class="sprite" style="width:${size}cqw;height:${size}cqw;background-image:url('${url(i)}');background-size:auto ${size * keys[i].length}cqw;background-position:0 -${size * n}cqw"></i>`
}
export function party(
  p: Pen,
  id: string,
  x: number,
  y: number,
  angle: number,
  t: number,
  walk: number,
  swing = 0,
  hurt = 0,
  dying = 0,
) {
  const face = Math.abs(Math.cos(angle)) > 0.68 ? 0 : Math.sin(angle) < 0 ? 1 : 2
  const frame =
    face * 18 +
    (dying
      ? 14 + Math.min(3, Math.floor(dying * 12))
      : hurt > 0.26
        ? 12 + (Math.floor(t * 15) % 2)
        : swing
          ? 8 + Math.min(3, Math.floor((0.15 - swing) * 26))
          : walk
            ? 4 + (Math.floor(walk * 12) % 4)
            : Math.floor(t * 5) % 4)
  p.oval(x, y + 3, 9, 3, '#0b142688')
  const g = p.g
  g.save()
  g.translate(Math.round(x), Math.round(y))
  if (Math.cos(angle) < 0) g.scale(-1, 1)
  if (!dying) {
    const colors: Record<string, string> = {
      knight: '#da4555',
      elf: '#9dea71',
      angel: '#fff4ba',
      demon: '#ff5d49',
      sage: '#dfa4fa',
      berserker: '#f78847',
      hunter: '#69d0ae',
      guard: '#a2dfff',
      werewolf: '#b2b5df',
      vampire: '#bd365b',
      weapon_master: '#61fff4',
    }
    const c = colors[id],
      lift = Math.sin(t * 6) * 2
    if (['angel', 'demon'].includes(id)) {
      for (const side of [-1, 1])
        for (let j = 0; j < 3; j++) p.line(4 * side, -8, (12 - j) * side, -13 + j * 4 + lift, c, 2)
    } else if (id === 'werewolf') {
      p.line(-4, 0, -11, -3, c, 2)
      p.r(-11, -5, 2, 3, '#fff1dc')
    } else
      for (let i = 0; i < 11; i++)
        p.r(-4 - i, -8 + i * 0.38 + Math.sin(i * 0.4 + t * 5) * 1.5, 1, 3 - i * 0.15, c)
  }
  g.drawImage(sprites[0], frame * 24, keys[0].indexOf(id) * 24, 24, 24, -12, -18, 24, 24)
  g.restore()
}
export function enemyFrame(e: Enemy, t: number) {
  const base = e.boss && e.phase === 2 ? 26 : 0
  if (e.hp <= 0) return base + 14 + Math.min(3, Math.floor((e.death * 4) / defeatDuration(e.boss)))
  if (e.boss && (e.warn > 0 || e.sequence > 0.85)) {
    const move = Math.max(0, e.pattern) % 3
    return base + [8, 18, 22][move] + (e.warn > 0 ? Math.min(2, Math.floor((0.701 - e.warn) * 4.28)) : 3)
  }
  if (e.flash > 0) return base + (e.flash > 0.055 && !store.data.settings.reduce ? 12 : 13)
  if (e.warn > 0 || e.rush > 0 || e.burst > 0) return base + 8 + (Math.floor(t * 12) % 4)
  return base + (e.speed && e.cd > 0 ? 4 + (Math.floor(t * 9) % 4) : Math.floor(t * 4) % 4)
}
export function foe(p: Pen, a: Arena, e: Enemy) {
  const x = Math.round(e.x),
    y = Math.round(e.y)
  const n = e.boss ? 64 : 24,
    r = e.boss ? a.theme : a.theme * 3 + e.type
  const f = enemyFrame(e, a.time)
  if (e.hp > 0) p.oval(x, y + 5, e.boss ? 20 : 8, e.boss ? 7 : 3, '#09142699')
  if (e.boss) bossAura(p, a, e)
  else if (e.hp <= 0) fragments(p, a.theme, e)
  if (e.elite) {
    p.glow(x, y - 4, 23, '#ff9d2d99')
    p.star(x, y - 23, 2, '#ffd452')
  }
  if (court(p, a, e)) {
    if (e.flash > 0 && e.hp > 0) wound(p, e, a.theme)
    return
  }
  if (a.theme >= 9 || e.variant > 0) {
    outsider(p, a.theme, e, a.time)
    if (e.flash > 0 && e.hp > 0) wound(p, e, a.theme)
    return
  }
  if (e.mode === 'captain' && e.hp > 0) {
    regalia(p, a.theme, e)
    return
  }
  const jump = (e.mode === 'jump' || e.mode === 'leap') && e.rush > 0
  const u = jump ? -Math.round(Math.sin((e.rush / 0.38) * Math.PI) * 13) : 0
  if (
    e.hp > 0 &&
    ((e.mode === 'dig' && e.walk % 3 < 0.75 && e.warn <= 0) ||
      (e.boss && a.theme === 2 && e.pattern % 3 === 2 && e.warn > 0))
  ) {
    const r = e.boss ? 14 : 7
    p.oval(x, y, r, 3, '#5b3034')
    for (let j = 0; j < 9; j++)
      p.r(
        x + Math.sin(e.walk * 7 + j * 1.4) * r,
        y + Math.cos(e.walk * 7 + j * 1.4) * 3 - 1,
        3,
        2,
        j % 2 ? '#ffc46d' : '#d97a42',
      )
    return
  }
  const recoil = !store.data.settings.reduce && e.flash > 0 && e.hp > 0 ? Math.round(e.flash * 20) : 0
  p.g.drawImage(
    sprites[e.boss ? 2 : 1],
    n * f,
    r * n,
    n,
    n,
    x - n / 2 + recoil,
    y - n / 2 - (e.boss ? 9 : 4) + u,
    n,
    n,
  )
  if (e.boss && e.hp > 0 && e.flash > 0) wound(p, e, a.theme)
  if (e.mode === 'crystal') {
    p.star(x, y - 4, 6, '#beffff')
    p.glow(x, y - 4, 22, '#8beaffaa')
  }
  if (e.effects.burn) p.star(x - 8, y - 6, 2, '#ff892b')
  if (e.effects.freeze || e.effects.slow || e.effects.frost) p.glow(x, y, 18, '#81faffbd')
  if (e.effects.root) p.r(x - 7, y + 1, 14, 3, '#ba86ff')
  if (e.effects.bleed) p.r(x + 6, y - 11, 2, 4, '#ff3251')
}
export function lifeBar(p: Pen, e: Enemy) {
  const x = Math.round(e.x),
    y = Math.round(e.y)
  if (!e.boss && e.hp > 0) {
    p.r(x - 8, y - 18, 16, 2, '#23162a')
    p.r(x - 8, y - 18, Math.max(1, (16 * e.hp) / e.max), 2, e.elite ? '#ffba44' : '#ed4853')
  }
}
export function held(p: Pen, id: string) {
  p.g.drawImage(sprites[3], 0, keys[3].indexOf(id) * 24, 24, 24, -10, -10, 20, 20)
}
