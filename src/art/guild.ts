import type { Pen } from './pixel'
let guild: HTMLImageElement
export async function loadGuild() {
  guild = new Image()
  guild.src = import.meta.env.BASE_URL + 'assets/guild.png'
  await guild.decode()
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
export function workshops(p: Pen, sites: string[], t: number) {
  const wood = '#592638',
    gold = '#ffbb66'
  if (sites.includes('forge')) {
    tile(p, 2, 114, 69, 54)
    tile(p, 0, 147, 70, 33)
    p.glow(114, 48, 17, '#ff601a88')
    for (let i = 0; i < 10; i++) {
      const f = (t * 0.84 + i * 0.31) % 1
      p.r(114 + Math.sin(i * 28 + t * 3) * 12, 51 - f * 26, 1, 2, f > 0.65 ? gold : '#fff8ab')
    }
  }
  if (sites.includes('bar')) {
    p.glow(349, 47, 45, '#ffda7844')
    for (const x of [316, 363]) {
      p.r(x, 33, 19, 23, wood)
      for (let j = 0; j < 2; j++) {
        p.r(x, 42 + j * 11, 19, 2, gold)
        for (let i = 0; i < 4; i++) bottle(p, x + 2 + i * 4, 42 + j * 11, i + j)
      }
    }
    tile(p, 1, 350, 65, 40)
    p.r(309, 56, 80, 12, '#28142b')
    p.r(310, 57, 78, 10, wood)
    for (let i = 0; i < 7; i++) p.r(312 + i * 11, 59, 9, 7, '#944137')
    p.r(309, 55, 80, 3, '#bd6446')
    p.r(309, 55, 80, 1, gold)
    for (const x of [318, 326, 374, 381]) bottle(p, x, 55, x % 5)
    p.star(349, 62, 3, gold)
  }
  if (sites.includes('lab')) {
    p.r(170, 56, 25, 11, wood)
    p.r(169, 56, 27, 2, gold)
    for (let i = 0; i < 4; i++) bottle(p, 173 + i * 6, 56, i)
    p.oval(181, 53, 5, 4, '#48254f')
    p.oval(181, 51, 4, 2, '#94ffb0')
    for (let j = 0; j < 4; j++) p.r(180 + Math.sin(t + j) * 4, 50 - ((j * 5 + t * 9) % 19), 2, 2, '#81ffd5')
  }
  if (sites.includes('den')) {
    p.r(282, 51, 20, 16, wood)
    p.oval(292, 61, 5, 6, '#200f26')
    for (let i = 0; i < 11; i++) p.r(292 - i, 42 + i, i * 2 + 1, 2, i % 3 ? '#cd6141' : gold)
    companion(p, 'cat', 292, 66, t)
  }
}
function bottle(p: Pen, x: number, y: number, i: number) {
  p.r(x - 1, y - 5, 3, 5, '#301d38')
  p.r(x, y - 7, 1, 6, ['#fc626a', '#45ddac', '#ffb042', '#71cffb', '#d386ff'][i])
  p.r(x, y - 7, 1, 1, '#fff')
}
export function companion(p: Pen, id: string, x: number, y: number, t: number) {
  const fox = id === 'fox',
    owl = id === 'owl',
    ink = '#1a1531',
    fur = fox ? '#ee652a' : owl ? '#7556b3' : '#adcbe4',
    cream = '#fff3cb'
  x = Math.round(x)
  y = Math.round(y)
  p.oval(x, y, 6, 2, '#100f2588')
  y -= owl ? 6 + Math.round(Math.sin(t * 5) * 2) : Math.round(Math.abs(Math.sin(t * 5)) * 2)
  if (!owl) {
    p.oval(x - 6, y - 4, fox ? 4 : 2, 3, ink)
    p.oval(x - 6, y - 4, fox ? 3 : 1, 2, fur)
    p.r(x - 8, y - 6, 2, 2, cream)
  }
  p.oval(x, y - 4, 5, 5, ink)
  p.oval(x, y - 4, 4, 4, fur)
  for (const a of [-1, 1]) {
    const u = x + a * 3
    if (owl) p.line(u, y - 5, x + 7 * a, y - 5 + Math.sin(t * 12) * 4, fur, 2)
    else {
      p.r(u - 1, y - 10, 3, 4, ink)
      p.r(u, y - 9, 1, 3, '#ffa977')
    }
    p.oval(x + 2 * a, y - 5, 2, 2, cream)
    p.r(x + 2 * a, y - 6, 1, 2, ink)
    p.r(x + 2 * a, y - 1, 2, 1, cream)
  }
  p.r(x, y - 4, 1, 1, owl ? '#ffbe34' : ink)
  p.r(x - 2, y - 2, 5, 1, '#c32245')
  p.r(x, y - 2, 1, 2, '#ffe053')
}

export function wayside(p: Pen, night: boolean, t: number, used: boolean) {
  const x = 180,
    y = 135,
    c = night ? '#ff65cb' : '#61ffed',
    gold = '#ffcf76'
  p.oval(x, y + 3, 22, 6, '#160f2ec4')
  p.oval(x, y + 2, 18, 5, used ? '#6b5976' : c)
  p.oval(x, y + 2, 16, 4, '#211331')
  if (night) {
    p.r(x - 14, y - 18, 29, 21, '#1c1228')
    for (const i of [-1, 1]) {
      p.r(x + i * 12 - 1, y - 20, 3, 23, '#99543c')
      p.r(x + i * 15 - 1, y - 16, 3, 6, gold)
      p.r(x + i * 15, y - 15, 1, 4, '#fff6cd')
    }
    for (let j = 0; j < 6; j++) {
      p.r(x - 18 + j * 6, y - 25, 6, 10, j % 2 ? '#82356c' : '#552954')
      p.r(x - 18 + j * 6, y - 16, 6, 1, gold)
    }
    p.oval(x, y - 10, 6, 6, '#773c9a')
    p.oval(x, y - 9, 5, 4, '#1b0e2a')
    for (const i of [-2, 2]) p.r(x + i, y - 10, 1, 2, gold)
    p.r(x - 14, y - 5, 29, 7, '#603245')
    p.r(x - 14, y - 5, 29, 2, gold)
    bottle(p, 171, 130, 4)
    bottle(p, 189, 130, 1)
  } else {
    for (let j = 0; j < 3; j++) {
      const u = 14 - j * 3
      p.r(x - u, y - 3 - j * 4, 2 * u + 1, 4, '#474766')
      p.r(x - u, y - 3 - j * 4, 2 * u + 1, 1, gold)
    }
    for (const d of [-1, 1])
      for (let i = 0; i < 4; i++)
        p.line(x + d * 4, y - 14 - i * 2, x + d * (10 + i * 2), y - 14 - i * 4, '#f2feff', 2)
  }
  if (!used) {
    const u = y - (night ? 31 : 20) + Math.sin(t * 3) * 2
    p.glow(x, u, 20, c + '88')
    p.star(x, u, 5, c)
    p.star(x, u, 2, '#fff')
    for (let i = 0; i < 8; i++) p.r(x + Math.sin(i + t) * 18, y - ((i * 7 + t * 10) % 29), 1, 1, c)
  }
}
