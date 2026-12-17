import { Pen, layer } from './pixel'
import { Random } from '../core/random'
import type { Box } from '../core/math'

// Sky, near landscape, mortar, flooring, masonry, stone rim, inlay, light, secondary.
const palettes = [
  '0a182c 143738 254449 365959 294651 647883 79d88b ffe18a 419074',
  '081b38 10416a 1d435f 2a607c 314868 5991ad 65e7e5 b8fffa f07990',
  '2b1731 603044 79433e a36248 773938 cb8051 ffd579 52f3f8 d75f49',
  '0c112b 271d49 372f56 514171 352950 715b91 c583fa 69f4ff 8555dd',
  '121432 203448 253c46 3d5357 31404a 687166 b9dc59 feeb99 e67cb4',
  '0c1227 21263d 263449 364961 34435c 66778d d69051 72fbff b06443',
  '230f26 582137 442437 653744 42263a 825060 ff774a ffd15c bf313a',
  '101d40 213866 33577b 4c789b 376092 8ac1d3 b5fcff ffdb96 60b4ee',
  '181833 393463 353961 524e7a 403866 786a9c d5acfc fff6a7 8093ff',
  '5f78ab b7daef 395682 577aa1 728bc0 a4e1fa ffd78b fffff0 e8ba56',
  '200e26 581130 41162e 58243b 301330 9b3841 ff7543 ffee9b cb1634',
].map((t) => t.split(' ').map((s) => '#' + s))
const ink = '#121328',
  ivory = '#fff7ce'
export function sanctuary(boxes: Box[], seed = 3, k = 0) {
  const p = new Pen(layer()),
    rng = new Random(seed).fork('scenery' + k)
  const n = (limit: number) => rng.int(limit)
  const [sky, near, joint, floor, wall, edge, accent, light, other] = palettes[k]
  const R = p.r.bind(p),
    O = p.oval.bind(p),
    L = p.line.bind(p)
  function jewel(x: number, y: number, r: number, c: string) {
    for (let i = -r; i <= r; i++) {
      const a = r - Math.abs(i)
      R(x - a, y + i, 2 * a + 1, 1, c)
      R(x, y + i, a + 1, 1, ink + '55')
    }
    R(x - 1, y - 1, 1, 2, ivory)
  }
  function ring(x: number, y: number, r: number, ratio: number, c: string, gaps = 0) {
    for (let i = 0; i < r * 9; i++) {
      if (gaps && Math.floor(i / gaps) % 2) continue
      const a = (i * Math.PI * 2) / (r * 9)
      R(x + Math.cos(a) * r, y + Math.sin(a) * r * ratio, 1, 1, c)
    }
  }
  function foliage(x: number, y: number, w: number) {
    const colors =
      k === 4 ? ['#1c2439', '#253f42', '#456051', '#889452'] : ['#0b1a2e', '#133843', '#1e6255', '#529550']
    O(x, y + 1, w, Math.ceil(w * 0.73), colors[0])
    for (let i = 0; i < 13; i++) {
      const u = x + n(w * 2) - w,
        v = y + n(w) - w,
        r = 2 + n(5)
      O(u, v, r, r - 1, colors[1])
      O(u - 1, v - 2, r - 1, r - 1, colors[2])
      R(u - 2, v - r - 1, 3, 1, colors[3])
      if (n(4) === 0) R(u + 1, v - r, 2, 1, accent)
    }
  }
  function crystal(x: number, y: number, w: number, h: number, lean: number) {
    for (let j = 0; j < h; j++) {
      const m = Math.round(x + lean * (1 - j / h)),
        a = Math.max(0, Math.min(w, Math.floor((j * w * 3) / h), Math.floor((h - j) * 0.8 + w / 2)))
      R(m - a - 1, y - h + j, a * 2 + 3, 1, ink)
      R(m - a, y - h + j, a * 2 + 1, 1, other)
      R(m - a, y - h + j, a + 1, 1, accent)
      R(m + 1, y - h + j, a, 1, wall + '92')
      R(m - a, y - h + j, 1, 1, ivory)
      if (j > h * 0.28 && j < h * 0.6) R(m + 1, y - h + j, 1, 1, light)
    }
    p.glow(x + lean, y - h + 3, w * 3, accent + '47')
  }
  function gear(x: number, y: number, s: number) {
    for (let j = 0; j < 12; j++) {
      const a = (j * Math.PI) / 6,
        r = s * 0.9
      R(x + Math.cos(a) * r - s * 0.13, y + Math.sin(a) * r - s * 0.13, s * 0.3, s * 0.3, other)
    }
    O(x, y, s - 1, s - 1, other)
    O(x, y - 1, s - 2, s - 2, accent)
    O(x, y, s - 4, s - 4, near)
    for (let j = 0; j < 6; j++)
      L(x, y, x + Math.cos(j * 1.047) * (s - 3), y + Math.sin(j * 1.047) * (s - 3), other, 2)
    O(x, y, 4, 4, ink)
    O(x, y, 3, 3, edge)
    R(x - 1, y - 2, 2, 1, light)
  }
  function fungus(x: number, y: number, s: number) {
    R(x - 2, y - s, 5, s, '#826b71')
    R(x - 1, y - s, 2, s, '#ffdd9c')
    O(x, y - s + 2, s, 3, '#7c385b')
    O(x, y - s, s, Math.ceil(s * 0.62), other)
    R(x - s + 1, y - s, s * 2 - 1, 2, '#ffbbab')
    for (let i = 0; i < 5; i++) R(x - s / 2 + n(s), y - s - 1 - n(3), 2, 1, ivory)
    p.glow(x, y - s, s * 2, other + '60')
  }
  function coral(x: number, y: number, h: number) {
    for (const side of [-1, 1]) {
      const u = x + side * 6,
        v = y - h / 2
      L(x, y, x - side, y - h, other, 3)
      L(x, v + 3, u, v, other, 2)
      L(u, v, u + side, v - 6, other, 2)
      R(u + side, v - 6, 2, 2, '#ffcc9e')
    }
    L(x, y, x - 1, y - h, light + '77')
    ring(x + 4, y - h - 6, 2, 1, accent)
  }
  function obelisk(x: number, y: number, h: number) {
    for (let i = 0; i < h; i++) {
      const w = Math.min(5 + Math.floor(i / 11), Math.floor(i * 0.8))
      R(x - w, y - h + i, 2 * w + 1, 1, wall)
      R(x - w, y - h + i, w + 1, 1, edge)
      if (i === 7 || i === h - 4) R(x - w - 1, y - h + i, 2 * w + 3, 2, accent)
    }
    jewel(x, y - h + 12, 3, light)
    R(x, y - h + 15, 1, h - 17, ink)
  }
  function flame(x: number, y: number, s: number) {
    for (let j = 0; j < s; j++) {
      const u = x + Math.sin(j * 0.5) * j * 0.23,
        w = Math.floor((s - j) * 0.38)
      R(u - w, y - j, 2 * w + 1, 1, other)
      R(u - w / 2, y - j, w + 1, 1, accent)
      if (j < s * 0.6) R(u, y - j, 2, 1, light)
    }
    p.glow(x, y - 5, s * 2, accent + '77')
  }
  // Backdrop in the two visible chasms.
  R(0, 0, 480, 270, sky)
  for (const side of [0, 416]) {
    for (let i = 0; i < 120; i++) {
      const x = side + n(64),
        y = 24 + n(218)
      if (k === 1 || k === 4) {
        R(x, y, 4 + n(19), 1, edge + '4b')
        if (i % 4 === 0) R(x - 3, y + 2, 5, 1, accent + '59')
      } else R(x, y, 1 + n(2), 1, accent + '70')
    }
    if (k === 2 || k === 8 || k === 7) {
      for (let i = 0; i < 3; i++)
        for (let x = side; x < side + 64; x++) {
          const y = 66 + 47 * i + Math.sin(x * 0.076 + i) * 15 + Math.cos(x * 0.13 + i) * 6
          R(x, y, 1, 230 - y, i === 1 ? wall : near)
          R(x, y, 1, 1, edge)
        }
    }
    if (k === 5) {
      for (let i = 0; i < 4; i++) {
        const x = side + 6 + i * 17
        R(x, 22, 8, 220, wall)
        R(x + 1, 22, 3, 220, edge)
        R(x + 2, 22, 1, 220, other)
        for (let j = 30; j < 240; j += 36) R(x - 2, j, 12, 4, ink)
      }
    }
    if (k === 6) {
      for (let j = 25; j < 243; j++) {
        const x = side + 28 + 12 * Math.sin(j * 0.054) + 5 * Math.cos(j * 0.13)
        R(x - 10, j, 21 + n(6), 1, other)
        R(x - 7, j, 15, 1, accent)
        R(x, j, 2 + n(4), 1, light)
      }
    }
    for (let j = 0; j < 10; j++) {
      const x = side + 8 + n(45),
        y = 40 + j * 22 + n(12)
      if (k === 0) foliage(x, y, 12 + n(13))
      if (k === 1) {
        O(x, y, 15, 6, near)
        coral(x, y, 16 + n(14))
      }
      if (k === 2) {
        if (j % 3 === 1) obelisk(x, y, 40)
        else {
          O(x, y, 11, 4, wall)
          R(x - 6, y - 15, 5, 14, '#287367')
          R(x - 10, y - 12, 2, 6, '#71bc83')
          R(x - 10, y - 7, 12, 2, '#53ad72')
          R(x - 6, y - 16, 3, 2, '#f57558')
        }
      }
      if (k === 3 || k === 7) {
        O(x, y, 15, 5, near)
        crystal(x, y, 4 + n(4), 18 + n(31), n(20) - 10)
      }
      if (k === 4) {
        if (j % 3 === 0) foliage(x, y, 13)
        else fungus(x, y, 6 + n(6))
      }
      if (k === 5 && j % 2 === 0) gear(x, y, 11 + n(10))
      if (k === 6) {
        O(x, y, 12, 6, wall)
        flame(x, y - 2, 7 + n(8))
      }
      if (k === 8) {
        for (let m = 0; m < 8; m++) {
          const u = x + n(42) - 21,
            v = y + n(10)
          O(u, v, 14, 9, edge)
          O(u, v + 2, 15, 9, wall)
        }
        if (j % 4 === 0) {
          L(x, y - 5, x - 6, y + 10, light, 2)
          L(x - 6, y + 10, x + 3, y + 9, light)
          L(x + 3, y + 9, x - 1, y + 19, light)
        }
      }
    }
    R(side, 24, 64, 218, '#080e2955')
  }
  // Staggered flagstones and vein clusters. Keep contrast low inside the projectile field.
  R(61, 26, 358, 216, ink)
  R(80, 48, 320, 176, joint)
  for (let j = 0; j < 11; j++) {
    let x = 80
    while (x < 400) {
      const y = 48 + j * 16,
        w = Math.min(400 - x, k === 5 ? 16 : 8 * (2 + n(4)))
      R(x, y, w - 1, 15, floor)
      R(x, y, w - 1, 15, n(3) ? '#09132b0b' : '#ffe3a509')
      R(x + 1, y, w - 3, 1, edge + '8a')
      R(x, y + 1, 1, 12, edge + '5b')
      R(x + 1, y + 14, w - 3, 1, sky + '44')
      for (let m = 0; m < 4; m++)
        R(x + n(w - 4), y + n(12) + 2, n(3) + 1, 1, m % 2 ? sky + '30' : accent + '22')
      if (n(4) === 0) {
        const u = x + 3 + n(w - 7)
        L(u, y, u - 3, y + 5, joint)
        L(u - 3, y + 5, u + 1, y + 9, joint)
        R(u - 2, y + 5, 2, 1, edge)
      }
      if (k === 5) {
        R(x + 2, y + 2, 2, 2, sky)
        R(x + 2, y + 2, 1, 1, accent)
      }
      if (k === 1 || k === 7) {
        L(x + 3, y + 10, x + w - 3, y + 6, light + '18')
        L(x + 4, y + 9, x + w - 2, y + 5, light + '18')
      }
      x += w
    }
  }
  for (let i = 0; i < 150; i++) {
    const x = 82 + n(316),
      y = 51 + n(170)
    if (x > 99 && x < 382 && y > 64 && y < 207 && n(6)) continue
    for (let j = 0; j < 7; j++) {
      const u = x + n(10) - 5,
        v = y + n(8) - 4
      if (k === 0 || k === 4) {
        R(u, v, 2, 3, near)
        R(u, v, 1, 2, n(3) ? other : accent + '99')
      } else if (k === 2 || k === 6) R(u, v, 3 + n(5), 1, n(2) ? edge + 'ab' : joint)
      else R(u, v, n(4) + 1, 1, other + '74')
    }
  }
  for (let i = 0; i < 13; i++) {
    R(80 + i, 48, 1, 176, '#080e2911')
    R(399 - i, 48, 1, 176, '#080e2911')
    R(80, 48 + i, 320, 1, '#060921' + (105 - i * 8).toString(16).padStart(2, '0'))
  }
  for (const x of [89, 390]) R(x, 57, 1, 158, accent + '50')
  for (const y of [57, 214]) R(89, y, 302, 1, accent + '50')
  const boss = boxes.length === 0
  p.g.save()
  p.g.globalAlpha = boss ? 0.33 : 0.21
  const scale = boss ? 1.48 : 1
  for (const r of [20, 32, 36, 37]) ring(240, 136, r * scale, 0.78, accent, r === 32 ? 5 : 0)
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    const pt = (t: number, r: number) =>
      [240 + Math.cos(t) * r * scale, 136 + Math.sin(t) * r * 0.78 * scale] as const
    const [x, y] = pt(a, i % 2 ? 27 : 44)
    for (const side of [-1, 1]) {
      const [u, v] = pt(a + side * 0.39, 12)
      L(x, y, u, v, accent)
      L(u, v, 240, 136, accent)
    }
    const [u, v] = pt(a, 34)
    jewel(u, v, 2, light)
  }
  p.g.restore()
  // Recessed walls and stone coping.
  for (let j = 0; j < 13; j++)
    for (let i = 0; i < 22; i++) {
      if (j > 0 && j < 12 && i > 0 && i < 21) continue
      const x = 64 + i * 16,
        y = 32 + j * 16
      R(x, y - 4, 16, 20, ink)
      R(x, y + 1, 15, 13, wall)
      R(x, y + 3, 15, 2, sky + '8a')
      R(x + 2, y + 6, 11, 6, joint)
      R(x, y - 4, 15, 6, edge)
      R(x + 1, y - 4, 13, 1, accent + 'a0')
      R(x + 2, y - 2, 6, 1, ivory + '42')
      if ((i + j) % 3 === 1) {
        R(x + 3, y + 4, 9, 9, sky)
        jewel(x + 7, y + 8, 3, accent)
      } else {
        R(x + 2, y + 5, 1, 6, edge)
        R(x + 11, y + 6, 1, 5, edge)
      }
      if (k === 0 || k === 4)
        for (let u = 0; u < 4; u++) {
          const X = x + n(14)
          R(X, y - 4, 2, n(10) + 3, other)
          R(X, y - 5, 2, 3, accent)
        }
      if (k === 7) {
        R(x, y - 4, 15, 3, ivory)
        R(x + 3, y - 3, 2, 3 + n(6), accent)
      }
    }
  for (const x of [71, 408])
    for (const y of [42, 92, 182, 227]) {
      R(x - 9, y - 10, 19, 19, ink)
      R(x - 7, y - 9, 15, 16, wall)
      R(x - 7, y - 10, 15, 3, edge)
      R(x - 6, y - 9, 13, 1, accent)
      R(x - 6, y + 4, 13, 2, edge)
      R(x - 4, y - 6, 9, 9, sky)
      jewel(x, y - 2, 4, light)
      p.glow(x, y - 2, 22, light + '74')
    }
  let variant = n(2)
  for (const b of boxes) {
    const x = b.x,
      y = b.y,
      w = b.w,
      h = b.h,
      u = x + w / 2,
      v = y + h / 2
    R(x + 2, y + 4, w + 3, h, sky + '60')
    R(x, y - 4, w, h + 4, ink)
    R(x + 1, y - 4, w - 2, h + 2, wall)
    R(x + 2, y + h - 5, w - 4, 2, edge)
    for (let i = 3; i < w; i += 8) R(x + i, y + h - 9, 2, 7, ink + '75')
    R(x, y - 6, w, h - 2, ink)
    R(x + 1, y - 5, w - 2, h - 4, edge)
    R(x + 2, y - 5, w - 4, 1, accent)
    R(x + 3, y - 3, w - 6, h - 8, wall)
    R(x + 4, y - 2, w - 8, h - 10, near)
    if (w < 22) {
      jewel(u, v - 5, 3, accent)
      continue
    }
    if (variant++ % 2 && h >= 28 && w >= 28) {
      O(u, v + 3, 12, 4, ink)
      if (k === 0 || k === 4) {
        for (const s of [-1, 1]) L(u, v - 3, u + s * 9, v + 4, '#70393b', 3)
        R(u - 3, v - 12, 7, 15, '#88483d')
        R(u - 2, v - 11, 2, 12, '#cc8050')
        foliage(u - 5, v - 7, 8)
        foliage(u + 6, v - 8, 7)
        foliage(u, v - 14, 8)
        if (k === 4) fungus(u - 7, v + 5, 6)
        else for (const dx of [-9, 1, 7]) jewel(u + dx, v - 10 + n(5), 2, '#ff7860')
      } else if (k === 1) {
        for (let j = -3; j <= 3; j++) {
          L(u, v + 2, u + j * 4, v - 16 + Math.abs(j) * 2, other, 4)
          L(u, v + 2, u + j * 4, v - 16 + Math.abs(j) * 2, '#ffbf9c', 2)
        }
        O(u, v + 1, 10, 4, edge)
        O(u, v - 4, 5, 5, accent)
        O(u - 1, v - 5, 4, 4, ivory)
        p.star(u - 3, v - 7, 2)
      } else if (k === 2 || k === 8) {
        for (let j = 0; j < 4; j++) {
          R(u - 12 + 2 * j, v - 4 * j, 25 - 4 * j, 4, wall)
          R(u - 12 + 2 * j, v - 4 * j, 25 - 4 * j, 1, accent)
          R(u - 2, v - 4 * j, 5, 4, ink)
        }
        ring(u, v - 14, 9, 1, accent, 3)
        jewel(u, v - 14, 6, light)
      } else if (k === 5) {
        for (const s of [-1, 1]) {
          R(u + s * 10 - 2, v - 16, 5, 20, other)
          R(u + s * 10 - 1, v - 16, 1, 19, accent)
          for (const dy of [-13, -3]) R(u + s * 10 - 3, v + dy, 7, 3, edge)
        }
        gear(u - 2, v - 10, 8)
        gear(u + 4, v, 6)
      } else {
        for (const s of [-1, 1]) crystal(u + 8 * s, v + 5, 4, 19 + n(5), -2 * s)
        if (k === 6) flame(u, v, 13)
        else {
          ring(u, v - 6, 8, 1, accent)
          p.star(u, v - 6, 5, light)
          p.glow(u, v - 6, 17, accent + '77')
        }
      }
      continue
    }
    if (k === 0) {
      foliage(u - 6, v - 4, 7)
      foliage(u + 6, v - 7, 7)
      O(u, v - 1, 9, 6, '#6f3b39')
      O(u, v - 4, 9, 6, '#bd7751')
      ring(u, v - 4, 6, 0.65, '#894539')
      ring(u, v - 4, 3, 0.65, '#894539')
      for (const s of [-1, 1]) {
        O(u + 10 * s, v, 3, 2, '#ee6645')
        R(u + 10 * s, v - 1, 1, 1, ivory)
      }
    }
    if (k === 1) {
      coral(u - 6, v + 4, 15)
      coral(u + 6, v + 2, 20)
      O(u, v + 3, 6, 4, accent)
      O(u, v, 4, 4, ivory)
    }
    if (k === 2) {
      obelisk(u, v + 8, 29)
      for (const s of [-1, 1]) R(u + s * 11, v - 8, 1, 12, accent)
    }
    if (k === 3 || k === 7) {
      for (const s of [-1, 1]) crystal(u + s * 7, v + 5, 3, 16, s * 5)
      crystal(u, v + 5, 6, 26, 1)
    }
    if (k === 4) {
      fungus(u - 3, v + 4, 10)
      fungus(u + 8, v + 6, 5)
    }
    if (k === 5) gear(u, v - 5, 11)
    if (k === 6) {
      O(u, v + 2, 11, 5, ink)
      O(u, v, 10, 4, other)
      flame(u, v, 19)
    }
    if (k === 8) {
      ring(u, v - 6, 12, 1, edge)
      ring(u, v - 6, 10, 1, accent, 4)
      jewel(u, v - 7, 7, light)
    }
    p.glow(u, v - 6, 21, accent + '30')
  }
  for (const x of [95, 384])
    for (const y of [54, 212]) {
      O(x, y, 7, 3, ink)
      R(x - 3, y - 10, 7, 10, wall)
      R(x - 2, y - 9, 2, 9, edge)
      R(x - 5, y - 11, 11, 3, accent)
      R(x - 4, y - 12, 9, 2, ink)
      jewel(x, y - 15, 4, light)
      p.glow(x, y - 14, 33, light + '99')
    }
  if (k >= 9) {
    for (const x of [24, 455]) {
      for (let j = 0; j < 5; j++) {
        const y = j * 46 + 38
        if (k === 9) {
          for (let i = 0; i < 8; i++)
            O(x + n(58) - 29, y + n(9), 8 + n(22), 4 + n(5), i % 2 ? '#fff5ddbb' : '#fbeafeaa')
        } else {
          flame(x + n(30) - 15, y, 18)
          L(x - 14, y, x + 13, y - 49, accent, 2)
        }
      }
      R(x - 10, 34, 21, 196, ink)
      for (let i = 0; i < 5; i++) R(x - 9 + i * 4, 36, 4, 190, [edge, wall, near, wall, edge][i])
      for (const y of [36, 60, 196, 220]) {
        R(x - 14, y, 29, 6, joint)
        R(x - 14, y, 29, 2, accent)
        jewel(x, y, 6, light)
      }
      if (k === 10) {
        for (let j = 0; j < 6; j++) {
          const h = 51 + j * 27
          L(x - 13, h, x + 13, h + 14, ink, 4)
          L(x - 13, h, x + 13, h + 14, accent)
          flame(x, h, 10)
        }
      } else
        for (let i = 0; i < 10; i++)
          L(x, 106, x + (x < 200 ? 1 : -1) * (38 - i * 2), 65 + i * 5, k === 9 ? ivory : accent, 3)
      ring(x, 108, 15, 1, accent)
      jewel(x, 108, 10, light)
    }
    for (const b of boxes) {
      const u = b.x + b.w / 2,
        v = b.y + b.h / 2
      if (k === 9) {
        ring(u, v - 7, 7, 0.5, accent)
        p.star(u, v - 4, 3, light)
      } else flame(u, v, 10)
    }
  }
  return p.g.canvas
}
