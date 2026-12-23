import { decode } from './progress'
import { designs } from '../data/heirlooms'
import { king } from './guild'
import { costume, suit } from '../data/finery'
import { loadGuild } from './guild'
import type { Gear } from '../data/weapons'
import { actor, opponent } from './actors'
import { court, loadCourt } from './court'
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
const relics = [...designs.map((d) => d.id), 'plan']
let tools: HTMLImageElement
const rowOf = (id: string) => relics.indexOf(id.startsWith('plan_') ? 'plan' : id)
const keys = [
  Object.keys(heroes),
  [],
  [],
  Object.keys(arms).filter((id) => !relics.includes(id)),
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
const url = (i: number) => import.meta.env.BASE_URL + 'assets/sprites/' + refs[i] + '.png?v=0.11.0'
const sprites: HTMLImageElement[] = []
export async function atlases() {
  tools = new Image()
  tools.src = import.meta.env.BASE_URL + 'assets/forge18.png'
  await Promise.all([decode(tools), loadCourt(), loadGuild()])
  await Promise.all(
    refs.map(async (_, i) => {
      const img = new Image()
      img.src = url(i)
      await decode(img)
      sprites[i] = img
    }),
  )
}
export function icon(id: string, size = 3) {
  if (rowOf(id) >= 0)
    return `<i class="sprite" style="width:${size}cqw;height:${size}cqw;background:url('${import.meta.env.BASE_URL}assets/forge18.png') 0 ${(rowOf(id) * 100) / (relics.length - 1)}% / 100% auto"></i>`
  const i = heroes[id] ? 0 : arms[id] ? 3 : items[id] ? 4 : 5
  const alias: Record<string, string> = {
    midas: 'coins',
    goldbody: 'armor',
    wealth: 'coins',
    stake: 'attack',
    poor: 'bleed',
    miser: 'coins',
    credit: 'mana',
    huntergold: 'gift',
    luxury: 'rapid',
    ember_oath: 'life',
    moon_well: 'mana',
    feather: 'speed',
    bastion: 'armor',
    gilded: 'coins',
    pulse: 'numb',
    glass: 'attack',
    vengeance: 'bleed',
    tide: 'rapid',
    oracle: 'def',
    hp: 'life',
    mp: 'mana',
    shield: 'armor',
    atk: 'attack',
  }
  const base = id.replace(/[0-9]+$/, '')
  if (i === 0) {
    const row = keys[0].indexOf(id)
    const style = costume(store.data.guild.worn, id)
    if (style !== undefined) return suit(style, size)
    return `<i aria-hidden="true" class="sprite" style="width:${size}cqw;height:${size}cqw;background-image:url('${import.meta.env.BASE_URL}assets/chibi.png');background-size:${2 * size}cqw auto;background-position:-${store.data.guild.worn.includes(id) ? size : 0}cqw -${row * size}cqw"></i>`
  }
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
  weapon?: Gear | null,
  hurt = 0,
  dying = 0,
) {
  p.oval(x, y + 3, 9, 3, '#0b142688')
  p.g.save()
  p.g.translate(Math.round(x), Math.round(y))
  if (Math.cos(angle) < 0) p.g.scale(-1, 1)
  actor(p, id, t, walk, weapon, hurt, dying)
  p.g.restore()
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
  if (e.hp > 0) p.oval(x, y + 5, e.boss ? 20 : 8, e.boss ? 7 : 3, '#09142699')
  if (e.name === '万金之主 · 米达斯') {
    const move = e.pattern % 5
    // Channel with the raised scepter for lanes, then slam for the closing ring.
    if ((move === 3 || move === 4) && (e.warn > 0 || e.release > 0) && e.hp > 0) {
      const q = e.warn > 0 ? 1 - e.warn / 0.75 : 1
      for (let j = 0; j < 8; j++) {
        const angle = (j * Math.PI) / 4 + a.time * 2
        const dx = move === 3 ? (j % 2 ? 1 : -1) * (32 - q * 9) : Math.cos(angle) * (38 - q * 16)
        const dy = move === 3 ? -(j >> 1) * 10 + q * 6 : Math.sin(angle) * 12 - 24
        p.star(x + dx, y + dy, 1 + q, '#ffdb62')
      }
    }
    const k = move === 3 ? 1 : move === 4 ? 0 : move,
      f =
        e.hp <= 0
          ? 12 + Math.min(3, Math.floor((e.death * 4) / defeatDuration(true)))
          : e.flash > 0.09
            ? 12
            : e.phase === 2 && a.time - e.awakened < 0.6
              ? 10
              : e.warn > 0
                ? k === 0
                  ? 4 + Math.min(2, Math.floor((0.75 - e.warn) * 4))
                  : k === 1
                    ? 8
                    : 9
                : e.release > 0
                  ? [7, 8, 11][k]
                  : Math.floor(e.walk * 7) % 4
    p.g.save()
    p.g.translate(x, y + 12)
    if (Math.cos(e.angle) < 0) p.g.scale(-1, 1)
    if (e.appear > 0) p.g.globalAlpha = 1 - e.appear / 1.2
    p.g.drawImage(king, (f % 4) * 96, Math.floor(f / 4) * 96, 96, 96, -31, -62, 62, 62)
    p.g.restore()
    return
  }
  if (e.boss) bossAura(p, a, e)
  else if (e.hp <= 0) fragments(p, a.theme, e)
  if (e.elite) {
    p.glow(x, y - 4, 23, '#ff9d2d99')
    p.star(x, y - 23, 2, '#ffd452')
  }
  if (e.boss && court(p, a, e)) {
    if (e.flash > 0 && e.hp > 0) wound(p, e, a.theme)
    return
  }
  if (e.appear > 0 && !store.data.settings.reduce) {
    const t = e.appear / 0.38
    p.oval(x, y, Math.ceil(14 * t), 3, '#86faff88')
    for (let i = 0; i < 6; i++)
      p.star(x + Math.cos(i * 1.047) * 12 * t, y - 25 * (1 - t) + Math.sin(i) * 5, 1, '#adffff')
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
  p.g.save()
  if (e.appear > 0 && !store.data.settings.reduce) {
    p.g.globalAlpha *= 1 - (0.8 * e.appear) / 0.38
    p.g.translate(0, -Math.round(13 * (e.appear / 0.38) ** 2))
  }
  p.g.translate(0, u)
  opponent(p, a, e)
  p.g.restore()
  if (e.flash > 0 && e.hp > 0) wound(p, e, a.theme)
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
    const top = Math.max(33, y - (e.elite ? 34 : 19))
    if (e.warn > 0) {
      const sign = top < 44 ? x + 12 : x
      const sy = top < 44 ? top - 4 : top - 12
      p.r(sign - 2, sy, 5, 10, '#241029')
      p.r(sign - 1, sy + 1, 3, 5, '#ffda63')
      p.r(sign - 1, sy + 7, 3, 2, '#ffda63')
    }
    p.r(x - 9, top - 1, 18, 4, '#23162a')
    p.r(x - 8, top, Math.max(1, (16 * e.hp) / e.max), 2, e.elite ? '#ffba44' : '#ed4853')
  }
}
export function lootSprite(p: Pen, id: string, x: number, y: number) {
  if (rowOf(id) >= 0) {
    p.g.drawImage(tools, 0, rowOf(id) * 48, 48, 48, x - 10, y - 10, 20, 20)
    return
  }
  const i = arms[id] ? 3 : 4,
    n = keys[i].indexOf(id)
  if (n >= 0) {
    const size = sprites[i].height / keys[i].length
    p.g.drawImage(sprites[i], 0, n * size, size, size, x - 8, y - 8, 16, 16)
  }
}
export function held(p: Pen, id: string) {
  if (rowOf(id) >= 0) {
    p.g.drawImage(tools, 0, rowOf(id) * 48, 48, 48, -10, -10, 20, 20)
    return
  }
  p.g.drawImage(sprites[3], 0, keys[3].indexOf(id) * 24, 24, 24, -10, -10, 20, 20)
}
