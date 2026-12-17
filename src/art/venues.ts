import { Pen, layer } from './pixel'
import { Random } from '../core/random'
import type { Room } from '../world/map'
import type { Run } from '../systems/run'
const dark = '#171428',
  gold = '#f2b657',
  cream = '#fff4cc'
const dyes = [
  '#ce8653',
  '#d4e9ff',
  '#ffbf43',
  '#5df4ff',
  '#ff90db',
  '#c9ffe3',
  '#ff654b',
  '#ffd362',
  '#c998ff',
]
const tones = [
  '382639 543740 774d41 976044',
  '121929 22324a 384664 51647e',
  '351b29 522334 8a3c37 b06146',
  '0d1837 153764 1d547d 367799',
  '211233 431d55 673273 874786',
  '173033 27534b 387367 629771',
  '210e24 42182a 562032 8e3539',
  '161b36 253359 384979 58669c',
  '211535 381d46 5e3058 924359',
].map((row) => row.split(' ').map((v) => '#' + v))
export function venue(r: Room) {
  return r.kind === 'chest' ? r.tier : r.kind === 'event' ? 5 + r.statue : r.kind === 'shop' ? 8 : -1
}
export function merchant(p: Pen, x: number, y: number, look = 0) {
  p.stamp(
    x - 12,
    y - 24,
    [
      '..........kkkkkkk.......',
      '........kkhhhhhvvk......',
      '.......khhhpppvkk.......',
      '......khhppppppvk.......',
      '.....khhpaapppppvk......',
      '....khpaaaaaappppvk.....',
      '....khagggaaaagppvk.....',
      '...khagkkkkkkkagpvvk....',
      '...kpgkdddddddkagpvk....',
      '...kpgkdddddddkagpvk....',
      '...kvgkdddddddkagpvk....',
      '...kvpgkdddddkagpvvk....',
      '....kvpggkkkggaavvk.....',
      '...kkvvaaggggaavvvkk....',
      '..khppvvaaWaaavppppvk...',
      '.khpppvvgWCWgvvpppppvk..',
      '.khppvvgvaWavgvvppppvk..',
      'khppvvgvppgppvgvvppppvk.',
      'kppvvggpppgpppggvvvppvk.',
      'kpvvggppppgppppggvvvpvk.',
      'kvgggpppppgpppppggggvvk.',
      'kkvvvvvvvvvvvvvvvvvvvkk.',
      '..kkkkkkkkkkkkkkkkkkk...',
    ],
    {
      k: dark,
      h: '#c18aff',
      v: '#462470',
      p: '#7841b2',
      a: '#9a59da',
      d: '#0f1026',
      g: gold,
      W: cream,
      C: '#48ffe4',
    },
  )
  for (const d of [-3, 2]) {
    p.r(x + d + look, y - 15, 2, 2, gold)
    p.r(x + d + look, y - 15, 1, 1, cream)
  }
}
export function barrel(p: Pen, x: number, y: number) {
  p.oval(x, y + 1, 10, 4, dark)
  p.r(x - 8, y - 14, 17, 15, dark)
  for (let j = 0; j < 5; j++)
    p.r(x - 7 + 3 * j, y - 14, 3, 14, ['#66343b', '#bb6940', '#e49956', '#a55939', '#713836'][j])
  for (const i of [-11, -4]) {
    p.r(x - 9, y + i, 19, 3, dark)
    p.r(x - 8, y + i, 17, 2, '#778093')
    p.r(x - 4, y + i, 6, 1, '#d3c8ad')
  }
  p.oval(x, y - 14, 9, 4, dark)
  p.oval(x, y - 14, 8, 3, '#edac66')
  p.oval(x, y - 14, 6, 2, '#904834')
}
function gem(p: Pen, x: number, y: number, s: number, c: string) {
  for (let i = -s; i <= s; i++) {
    const w = s - Math.abs(i)
    p.r(x - w, y + i, w * 2 + 1, 1, c)
    p.r(x, y + i, w + 1, 1, '#28184553')
  }
  p.r(x - 1, y - 1, 1, 2, cream)
}
function flower(p: Pen, x: number, y: number) {
  p.r(x - 2, y + 1, 5, 2, '#1a543c')
  p.r(x + 1, y, 3, 1, '#9bc861')
  p.r(x - 2, y - 1, 5, 2, '#ffe6d2')
  p.r(x - 1, y - 3, 2, 5, '#ffffeb')
  p.r(x - 1, y - 1, 2, 1, '#ffb932')
}
export function venueMap(a: Run) {
  const r = a.room,
    k = venue(r),
    p = new Pen(layer()),
    rng = new Random(r.seed).fork('venue'),
    n = (v: number) => rng.int(v)
  const [sky, low, mid, high] = tones[k],
    c = dyes[k],
    wood = k === 0 || k === 8
  p.r(0, 0, 480, 270, sky)
  for (let i = 0; i < 600; i++) {
    const x = n(480),
      y = n(270)
    p.oval(x, y, 3 + n(12), 3 + n(6), low)
    if (k === 5) flower(p, x, y)
    else if (k === 1) p.r(x, y, 16, 2, mid)
    else if (i % 4 === 0) p.star(x, y, 1, c + 'ab')
  }
  for (const x of [22, 455]) {
    if (k === 1 || k === 6)
      for (let j = 0; j < 37; j++) {
        p.oval(x, j * 8, 4, 6, dark)
        p.oval(x, j * 8, 3, 5, high)
        p.oval(x, j * 8, 2, 4, sky)
        p.r(x, j * 8 + 2, 1, 5, '#9997a6')
      }
    if (k === 8)
      for (let j = 0; j < 5; j++) {
        const y = j * 52 + 12
        p.r(x - 1, y - 30, 2, 31, '#b88152')
        p.r(x - 7, y, 15, 22, dark)
        for (let i = -2; i <= 2; i++) {
          p.r(x + i * 3 - 1, y + 1, 3, 20, i % 2 ? '#c34c61' : '#f78467')
        }
        for (const v of [y, y + 19]) p.r(x - 9, v, 19, 3, gold)
        p.star(x, y + 10, 4)
        p.glow(x, y + 10, 29, '#ff995e91')
      }
    if (k === 0) for (let j = 0; j < 9; j++) barrel(p, x + n(19) - 8, j * 26 + 24)
    if (k === 3 || k === 4 || k === 7)
      for (let j = 0; j < 5; j++) {
        gem(p, x, j * 53 + 27, 11, c)
        p.glow(x, j * 53 + 27, 30, c + '66')
      }
  }
  p.r(60, 24, 360, 218, dark)
  for (let j = 0; j < 14; j++)
    for (let i = 0; i < 22; i++) {
      const x = 64 + i * 16,
        y = 27 + j * 15
      p.r(x, y, 15, 14, low)
      p.r(x, y, 15, 2, high)
      p.r(x + 2, y + 3, 11, 8, mid)
      if ((i + j) % 3 === 0) gem(p, x + 7, y + 7, 3, c)
    }
  p.r(80, 48, 320, 176, low)
  for (let j = 0; j < (wood ? 16 : 11); j++) {
    const h = wood ? 11 : 16
    for (let x = 80; x < 400;) {
      const w = Math.min(400 - x, wood ? 52 + n(31) : 24 + n(12)),
        y = 48 + j * h
      p.r(x, y, w - 1, h - 1, mid)
      p.r(x, y, w - 1, 1, high)
      p.r(x + 1, y + 2, w - 3, h - 4, rng.pick([sky + '29', low + '37', high + '28']))
      for (let i = 0; i < 3; i++)
        p.r(x + n(Math.max(1, w - 9)), y + 2 + n(h - 4), Math.min(wood ? 9 : 3, w), 1, low + '80')
      x += w
    }
  }
  if ([2, 4, 7, 8].includes(k)) {
    p.r(202, 48, 76, 176, dark)
    p.r(204, 48, 72, 176, c)
    p.r(206, 48, 68, 176, low)
    for (let y = 52; y < 224; y += 8) for (const x of [210, 269]) gem(p, x, y, 2, c)
  }
  for (const [size, col] of [
    [59, sky],
    [56, c],
    [55, low],
    [50, mid],
    [48, sky],
    [45, low],
  ] as const)
    p.oval(240, 136, size, Math.round(size * 0.65), col)
  for (let i = 0; i < 16; i++) gem(p, 240 + 52 * Math.cos(i * 0.393), 136 + 34 * Math.sin(i * 0.393), 1, c)
  for (const x of [90, 390])
    for (const y of [55, 215]) {
      p.r(x - 5, y - 15, 11, 19, dark)
      p.r(x - 3, y - 13, 7, 15, high)
      p.r(x - 7, y - 17, 15, 4, c)
      p.oval(x, y - 20, 4, 5, cream)
      p.glow(x, y - 18, 35, c + 'cc')
    }
  if (k === 5)
    for (let i = 0; i < 300; i++) {
      const x = 84 + n(312),
        y = 52 + n(168)
      if (Math.abs(x - 240) > 36 && Math.abs(y - 136) > 26) {
        p.oval(x, y, 6, 3, low)
        if (i % 2) flower(p, x, y)
      }
    }
  for (const x of [122, 358]) {
    if (k === 0 || k === 8) {
      for (let i = -2; i <= 2; i++) {
        const h = 10 + n(16),
          u = x + i * 9
        p.r(u, 32, 1, h, gold)
        p.r(u - 2, 32 + h, 5, 4, k === 8 ? '#ffb147' : '#cd9970')
        p.r(u - 1, 33 + h, 2, 2, cream)
        p.glow(u, 33 + h, 14, '#ffa440aa')
      }
    }
    if (k === 2)
      for (let i = 0; i < 115; i++) {
        const dx = n(65) - 32
        p.oval(
          x + dx,
          217 - n(4 + Math.floor((32 - Math.abs(dx)) * 0.35)),
          3,
          1,
          rng.pick([gold, cream, '#ce7516']),
        )
      }
    if (k === 3)
      for (let i = 0; i < 6; i++) {
        const u = x + i * 9 - 25,
          h = 9 + n(17)
        p.line(u, 220, u + 2, 220 - h, '#5087c7', 4)
        p.line(u, 220, u + 2, 220 - h, c, 2)
        p.star(u + 2, 220 - h, 2)
      }
    if (k === 4)
      for (let i = 0; i < 3; i++) {
        const u = x + (i - 1) * 20
        p.r(u - 6, 38, 13, 29, dark)
        p.r(u - 5, 39, 11, 26, '#992f64')
        p.r(u - 1, 39, 2, 26, gold)
        gem(p, u, 57, 5, c)
      }
    if (k === 5)
      for (let i = 0; i < 54; i++) {
        const u = x - 32 + n(65),
          v = 35 + n(13)
        p.oval(u, v, 4, 3, rng.pick(['#397759', '#598b50', '#7eb359']))
        if (i % 3 === 0) flower(p, u, v + 2)
      }
  }
  for (const b of a.boxes.slice(0, -1)) {
    const x = b.x + b.w / 2,
      y = b.y + b.h
    p.oval(x, y - 2, b.w / 2 + 1, 5, dark + '96')
    if (b.w < 22) {
      gem(p, x, y - 8, 7, c)
      continue
    }
    if (wood) {
      p.r(x - 16, y - 35, 32, 35, dark)
      for (let j = 0; j < 3; j++) {
        p.r(x - 15, y - 33 + j * 11, 30, 9, '#442536')
        for (let i = 0; i < 6; i++) {
          const h = 4 + n(5),
            u = x - 13 + i * 5,
            v = y - 25 + j * 11
          p.r(u, v - h, 3, h, k === 8 ? rng.pick(['#fb9783', '#92eac2', '#aa91ff', gold]) : '#b56846')
          p.r(u, v - h, 2, 1, cream)
        }
        p.r(x - 15, y - 24 + j * 11, 30, 1, gold)
      }
      barrel(p, x + 10, y + 2)
    } else if (k === 5) {
      for (let i = 0; i < 34; i++) {
        const u = x + n(29) - 14,
          v = y - n(26) - 3
        p.oval(u, v, 5, 4, rng.pick(['#2e5742', '#317553', '#73a959']))
        if (i % 2) flower(p, u, v)
      }
    } else {
      p.r(x - 14, y - 30, 28, 30, dark)
      p.r(x - 11, y - 30, 22, 27, high)
      p.r(x - 8, y - 29, 16, 26, low)
      for (const j of [0, 23]) {
        p.r(x - 16, y - 32 + j, 32, 6, dark)
        p.r(x - 15, y - 32 + j, 30, 2, c)
      }
      if (k === 1) for (let j = -9; j <= 10; j += 4) p.r(x + j, y - 28, 2, 25, high)
      else if (k === 7) {
        p.r(x - 9, y - 26, 18, 28, '#922f49')
        p.star(x, y - 13, 5, gold)
      } else {
        gem(p, x, y - 16, 8, c)
        p.glow(x, y - 16, 22, c + '77')
      }
      if (k === 2)
        for (let j = 0; j < 23; j++)
          p.oval(x - 13 + n(27), y - n(6), 2, 1, rng.pick([gold, cream, '#bf722c']))
      if (k === 6) for (const i of [-1, 1]) p.line(x + i * 9, y - 31, x + i * 14, y - 43, c, 3)
    }
  }
  return p.g.canvas
}
function statue(p: Pen, k: number, lit: boolean) {
  const c = dyes[k],
    shade = k === 5 ? '#88b0ac' : k === 6 ? '#622636' : '#986039',
    main = k === 5 ? '#e4eed7' : k === 6 ? '#af3d39' : '#e4aa52'
  for (let j = 0; j < 3; j++) {
    p.oval(240, 137 - j * 3, 18 - j * 2, 6, dark)
    p.oval(240, 136 - j * 3, 17 - j * 2, 5, j === 1 ? shade : main)
  }
  for (const s of [-1, 1]) {
    if (k === 5)
      for (let j = 0; j < 7; j++) {
        const x = 240 + s * (10 + j * 3),
          y = 107 - j * 2
        p.line(x, y, 240 + s * (7 + j), 125 - j, shade, 4)
        p.line(x, y - 2, 240 + s * (7 + j), 122 - j, cream, 3)
      }
    if (k === 6) {
      p.line(240 + s * 6, 108, 240 + s * 17, 99, dark, 5)
      p.line(240 + s * 17, 99, 240 + s * 19, 88, main, 3)
      p.line(240 + s * 17, 100, 240 + s * 8, 106, c, 2)
    }
    p.line(240 + s * 5, 113, 240 + s * 14, 121, shade, 4)
    p.line(240 + s * 5, 113, 240 + s * 14, 119, main, 3)
  }
  for (let j = 0; j < 20; j++) {
    const w = 5 + Math.floor(j / 3)
    p.r(240 - w, 113 + j, w * 2 + 1, 1, shade)
    p.r(240 - w, 113 + j, w + 2, 1, main)
    for (let i = -1; i <= 1; i++) p.r(240 + i * w * 0.7, 113 + j, 1, 1, c)
  }
  p.oval(240, 105, 9, 10, shade)
  p.oval(240, 103, 8, 9, main)
  p.oval(240, 106, 6, 6, k === 5 ? '#d8bf91' : dark)
  for (const s of [-1, 1]) p.r(239 + s * 3, 106, 2, 1, k === 5 ? shade : c)
  if (k === 5) {
    p.oval(240, 92, 11, 3, gold)
    p.oval(240, 92, 9, 2, '#395645')
    p.star(240, 95, 2)
    flower(p, 232, 104)
    flower(p, 248, 104)
  }
  if (k === 7) {
    p.r(230, 101, 21, 4, cream)
    p.r(238, 103, 4, 8, main)
    p.r(254, 95, 3, 38, cream)
    p.r(249, 118, 13, 3, gold)
    gem(p, 255, 95, 3, c)
    p.oval(227, 121, 8, 11, dark)
    p.oval(227, 121, 7, 10, main)
    p.oval(227, 121, 6, 9, '#813049')
    p.star(227, 121, 4)
  }
  if (k === 6) gem(p, 240, 100, 3, c)
  gem(p, 240, 118, 4, lit ? c : shade)
  if (lit) p.glow(240, 115, 31, c + '65')
}
export function chest(p: Pen, k: number, open: boolean) {
  const c = dyes[k]
  p.oval(240, 141, 21, 5, dark + 'aa')
  p.r(222, 123, 36, 20, dark)
  p.r(223, 123, 34, 17, k < 3 ? '#8e4230' : '#472866')
  for (let j = 0; j < 3; j++) p.r(223, 126 + j * 5, 34, 1, '#27152f')
  p.r(222, open ? 104 : 114, 36, 13, dark)
  p.r(223, open ? 105 : 115, 34, 10, open ? '#4b2533' : '#bf6641')
  if (open) p.r(224, 118, 32, 8, '#120f24')
  for (const x of [224, 230, 248, 254]) {
    p.r(x, open ? 105 : 115, 2, 25, c)
    p.r(x, open ? 106 : 116, 1, 4, cream)
    p.r(x, 134, 2, 6, c)
  }
  for (const y of [open ? 104 : 114, 125, 139]) {
    p.r(222, y, 36, 2, c)
    p.r(224, y, 29, 1, cream)
  }
  gem(p, 240, 127, 6, dark)
  gem(p, 240, 127, 5, c)
  p.r(239, 126, 2, 4, dark)
  if (k >= 2)
    for (const s of [-1, 1]) {
      gem(p, 240 + s * 13, 132, k + 1, c)
      if (k >= 3)
        for (let j = 0; j < 3; j++) p.line(240 + s * 17, 124 + j * 3, 240 + s * (25 - j), 112 + j * 6, c, 2)
    }
  if (k === 1)
    for (const x of [225, 252])
      for (const y of [119, 135]) {
        p.r(x, y, 3, 3, dark)
        p.r(x, y, 2, 2, cream)
      }
  if (k === 2)
    for (let i = -1; i <= 1; i++) gem(p, 240 + i * 8, (open ? 100 : 110) + Math.abs(i) * 2, 4, gold)
  if (k === 4) {
    for (const s of [-1, 1]) {
      p.line(240 + 7 * s, open ? 104 : 114, 240 + 13 * s, open ? 94 : 104, gold, 3)
      gem(p, 240 + 13 * s, open ? 94 : 104, 3, c)
    }
    p.star(240, open ? 99 : 109, 4)
  }
}
export function counter(p: Pen, t: number) {
  merchant(p, 240, 128, Math.round(Math.sin(t)))
  p.r(215, 124, 50, 18, dark)
  p.r(217, 126, 46, 14, '#854336')
  for (let i = 0; i < 6; i++) p.r(217 + i * 8, 127, 6, 12, i % 2 ? '#a45439' : '#be6d42')
  p.r(214, 124, 52, 3, gold)
  p.r(230, 126, 20, 14, '#462461')
  for (const x of [231, 248]) p.r(x, 126, 1, 14, gold)
  gem(p, 240, 132, 4, gold)
  for (const x of [220, 226, 256, 261]) {
    p.r(x - 1, 117, 2, 5, gold)
    p.oval(x, 121, 2, 3, x % 4 ? '#84f9c3' : '#ff7d93')
    p.r(x - 1, 120, 1, 2, cream)
  }
}
export function drawVenue(p: Pen, r: Room, t: number, reveal = 0) {
  const k = venue(r)
  if (k < 0) return
  const c = dyes[k]
  if (k === 8) counter(p, t)
  else if (k >= 5) {
    if (r.opened) {
      if (k === 5) {
        for (let j = 0; j < 15; j++) p.r(222 + j, 48, 36 - j * 2, 93, '#fff3ab0c')
        for (const sign of [-1, 1])
          for (let j = 0; j < 8; j++) {
            const x = 240 + sign * (49 - j * 3),
              y = 71 + j * 7 + Math.sin(t * 3) * 3
            p.line(240 + sign * 10, 110 + j * 2, x, y, '#ddb775', 5)
            p.line(241 + sign * 10, 110 + j * 2, x, y, '#fffad4', 3)
          }
      } else {
        const col = k === 6 ? '#ff4055' : '#75faff'
        for (let i = 0; i < 96; i++) {
          const a = (i * Math.PI) / 48 + t
          p.r(240 + 42 * Math.cos(a), 136 + 15 * Math.sin(a), 2, 1, col)
          if (i % 16 === 0)
            p.line(
              240 + 42 * Math.cos(a),
              136 + 15 * Math.sin(a),
              240 + 42 * Math.cos(a + 2.094),
              136 + 15 * Math.sin(a + 2.094),
              col,
            )
        }
      }
    }
    statue(p, k, !r.opened)
  } else {
    chest(p, k, r.opened && reveal < 0.46)
    if (reveal > 0) {
      const u = 1 - reveal / 0.58
      p.glow(240, 119, 16 + u * 34, '#ffda6bb0')
      for (let j = 0; j < 18; j++)
        p.star(240 + Math.sin(j * 2.4) * u * 33, 120 - u * (10 + ((j * 7) % 40)), j % 3, cream)
    }
  }
  for (let i = 0; i < (k === 5 ? 56 : 20); i++) {
    const x = 88 + ((i * 83) % 302) + Math.sin(t + i) * 4,
      y = 215 - ((i * 37 + t * (4 + (i % 6))) % 157)
    if (Math.sin(t * 2 + i * 11) > 0.25) p.star(x, y, Math.sin(t * 2 + i * 11) > 0.9 ? 1 : 0, c)
  }
  if (!r.opened) {
    p.glow(240, 112, 25, c + '64')
    if (k < 5) p.star(245, 111, 2, c)
  }
}
export function portrait(k: number) {
  const p = new Pen(layer(72, 64))
  p.g.translate(-204, -83)
  if (k === 8) {
    p.g.translate(240, 140)
    p.g.scale(2, 2)
    merchant(p, 0, 0)
  } else if (k >= 5) statue(p, k, true)
  else chest(p, k, true)
  return p.g.canvas.toDataURL()
}
