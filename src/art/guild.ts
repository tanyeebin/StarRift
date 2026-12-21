export let vault: HTMLImageElement, stair: HTMLImageElement
import { decode } from './progress'
import type { Pen } from './pixel'
export let king: HTMLImageElement, idol: HTMLImageElement, inn: HTMLImageElement, friends: HTMLImageElement
export let gates: HTMLImageElement
export let landscapes: HTMLImageElement
export let interiors: HTMLImageElement
export let pets: HTMLImageElement
let site: HTMLImageElement, guild: HTMLImageElement
export async function loadGuild() {
  gates = new Image()
  gates.src = import.meta.env.BASE_URL + 'assets/gates17.png'
  landscapes = new Image()
  landscapes.src = import.meta.env.BASE_URL + 'assets/lands16.png'
  interiors = new Image()
  interiors.src = import.meta.env.BASE_URL + 'assets/interiors16.png'
  site = new Image()
  site.src = import.meta.env.BASE_URL + 'assets/wayside.png'
  pets = new Image()
  pets.src = import.meta.env.BASE_URL + 'assets/pets16.png'
  king = new Image()
  idol = new Image()
  king.src = import.meta.env.BASE_URL + 'assets/midas13.png'
  idol.src = import.meta.env.BASE_URL + 'assets/finery13.png'

  vault = new Image()
  stair = new Image()
  vault.src = import.meta.env.BASE_URL + 'assets/vault18.png'
  stair.src = import.meta.env.BASE_URL + 'assets/stair18.png'
  inn = new Image()
  friends = new Image()
  guild = new Image()
  guild.src = import.meta.env.BASE_URL + 'assets/guild.png'
  inn.src = import.meta.env.BASE_URL + 'assets/hall13.png'
  friends.src = import.meta.env.BASE_URL + 'assets/friends13.png'
  await Promise.all([
    decode(gates),
    decode(landscapes),
    decode(interiors),
    decode(site),
    decode(pets),
    decode(king),
    decode(idol),
    decode(vault),
    decode(stair),
    decode(inn),
    decode(friends),
    decode(guild),
  ])
}
export function tile(p: Pen, id: number, x: number, y: number, size: number) {
  p.g.drawImage(
    guild,
    (id % 3) * 256,
    Math.floor(id / 3) * 256,
    256,
    256,
    x - size / 2,
    y - size,
    size,
    size,
  )
}
export function shrine(p: Pen, k: number, t: number, lit: boolean) {
  const color = ['#fff6b3', '#ff3745', '#69defe'][k]
  for (const x of [131, 349]) {
    for (let i = 0; i < 3; i++) {
      const y = 92 + i * 48
      p.oval(x, y, 14, 4, '#140e2899')
      p.r(x - 6, y - 12, 12, 12, '#382b47')
      p.r(x - 7, y - 12, 14, 2, '#eaa860')
      p.glow(x, y - 15, 18, color + '88')
      if (k === 0)
        for (let j = -2; j <= 2; j++) {
          const u = x + j * 4,
            v = y - 14 - ((j * j) % 3) * 4
          p.line(u, v, x, y - 10, '#4d924d')
          p.star(u, v, 2, '#fffcec')
          p.r(u, v, 1, 1, '#eeaf51')
        }
      else if (k === 1)
        for (let j = -1; j <= 1; j++) {
          p.r(x + j * 4 - 1, y - 19, 3, 7, '#9a1e35')
          p.star(x + j * 4, y - 21 + Math.sin(t * 5 + i + j), 1, color)
        }
      else {
        p.line(x, y - 10, x, y - 29, '#b4eeff', 3)
        p.line(x - 5, y - 16, x + 5, y - 16, '#f5bd68', 2)
        p.star(x, y - 27, 2, color)
      }
    }
  }
  if (lit) p.glow(240, 102, 58, color + '55')
  for (let i = 0; i < 20; i++) {
    const a = (i * Math.PI) / 10 + t * 0.25
    p.star(240 + Math.cos(a) * 42, 136 + Math.sin(a) * 10, 1, color)
  }
  tile(p, k + 3, 240, 143, 72)
}
export function sprite(p: Pen, i: number, x: number, y: number, size: number) {
  p.g.drawImage(
    friends,
    (i % 5) * 64,
    Math.floor(i / 5) * 64,
    64,
    64,
    Math.round(x - size / 2),
    Math.round(y - size),
    size,
    size,
  )
}
export function workshops(p: Pen, t: number) {
  for (const [i, x, y] of [
    [0, 115, 82],
    [1, 68, 151],
    [2, 400, 75],
  ])
    sprite(p, i, x, y + Math.sin(t * 3 + i), 32)
  companion(p, 'ginger', 327, 79, 20 + (Math.floor(t * 6) % 8))
  for (let i = 0; i < 20; i++) {
    const f = (t * 0.55 + i * 0.317) % 1
    p.r(83 + Math.sin(i * 37 + t) * 12, 63 - f * 29, 1, 1, '#ffda72')
    p.r(240 + Math.sin(t + i) * 24, 47 + Math.cos(t + i) * 24, 1, 1, '#a0ecff')
  }
}
export function companion(p: Pen, id: string, x: number, y: number, frame: number, facing = 1) {
  const row = [
    'ginger',
    'shiba',
    'owl',
    'fire',
    'fox',
    'bat',
    'ghost',
    'rabbit',
    'rock',
    'ice',
    'eye',
    'phoenix',
  ].indexOf(id === 'cat' ? 'ginger' : id)
  if (row < 0) return
  p.g.save()
  p.g.translate(Math.round(x), Math.round(y))
  p.g.scale(facing, 1)
  p.oval(0, 0, 8, 2, '#100d2d66')
  p.g.drawImage(pets, frame * 40, row * 40, 40, 40, -15, -27, 30, 30)
  p.g.restore()
}
export function wayside(p: Pen, night: boolean, t: number, used: boolean) {
  const x = 169,
    y = 143,
    c = night ? '#e987ff' : '#69fff7'
  p.oval(x, y - 4, 36, 8, '#130d27a6')
  p.g.save()
  if (used) p.g.filter = 'saturate(0.48) brightness(0.74)'
  p.g.drawImage(site, night ? 0 : 80, 0, 80, 88, x - 35, y - 77, 70, 77)
  p.g.restore()
  if (used) return
  const pulse = Math.sin(t * 4)
  for (const d of night ? [-20, 20] : [0]) {
    const u = y - (night ? 42 : 37)
    p.glow(x + d, u, 16 + pulse * 3, c + '85')
    p.star(x + d, u, 2 + pulse, '#fffadc')
  }
  for (let j = 0; j < 9; j++) {
    const f = (j * 0.39 + t * 0.24) % 1,
      a = x + (j % 2 ? 1 : -1) * (24 + Math.sin(j * 7 + t * 2) * 10),
      b = y - 5 - 62 * (night ? f : 1 - f)
    if (night) p.star(a, b, 1 + Math.sin(t * 4 + j), j % 2 ? c : '#ffe195')
    else {
      p.line(a - 2, b + 2, a + 2, b - 2, '#94dcff', 1)
      p.line(a - 1, b, a + 1, b - 2, '#fffde8', 2)
    }
  }
}
