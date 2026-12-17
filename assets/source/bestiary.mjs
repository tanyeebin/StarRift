import { sovereign } from './sovereigns.mjs'
// Local pixel coordinates, centered on the collision anchor. Paint from back to front.
const colors = [
  '245448 5ba341 b0e967 ffd761 844337',
  '24477a 218ab0 6ef6ec ff8861 f74a67',
  '8a3542 d37930 ffcd63 5cf2c3 e55129',
  '47316c 8c53cb e498ff 6afffa ae58ff',
  '405034 809638 d4ec65 ff86bf b63c83',
  '323752 69708b bdc8df ffbb44 50fff0',
  '412234 753346 b85944 ffa62c ff4529',
  '314c91 489fda 92fcff fbfaff 9b86ff',
  '3c3170 7661b6 c4aeff ffe977 67d2ff',
]
export function monster(a, boss) {
  const { row, f, dot } = a,
    n = boss ? 32 : 12,
    theme = boss ? row : Math.floor(row / 3)
  const [low, mid, hi, hot, alt] = colors[theme].split(' '),
    ink = '100f24',
    ivory = 'fff8d3'
  const k = f % (boss ? 26 : 18),
    hard = f >= 26,
    death = k >= 14 && k <= 17 ? k - 13 : 0
  const cast = k >= 18 ? 1 + Math.floor((k - 18) / 4) : k >= 8 && k <= 11 ? 0 : -1
  const phase = cast < 0 ? 0 : k >= 18 ? (k - 18) % 4 : k - 8,
    power = cast < 0 ? 0 : [1, 3, 5, 2][phase]
  const bob = [0, 1, 0, -1][k % 4],
    step = k >= 4 && k < 8 ? [1, 0, -1, 0][k - 4] : 0
  const grid = new Map()
  function pixel(x, y, c) {
    grid.set(Math.round(y) * 128 + Math.round(x) + 64, c)
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) pixel(x + i, y + j, c)
  }
  function line(x, y, u, v, c, w = 1) {
    const steps = Math.ceil(Math.max(1, Math.abs(x - u), Math.abs(y - v))),
      d = Math.floor(w / 2)
    for (let i = 0; i <= steps; i++)
      rect(x - d + ((u - x) * i) / steps, y - d + ((v - y) * i) / steps, w, w, c)
  }
  function oval(x, y, w, h, c) {
    for (let j = -h; j <= h; j++) {
      const z = Math.round(w * Math.sqrt(1 - (j / h) ** 2))
      rect(x - z, y + j, 2 * z + 1, 1, c)
    }
  }
  function poly(c, ...pts) {
    const ys = pts.filter((_, i) => i % 2)
    for (let j = Math.min(...ys); j <= Math.max(...ys); j++) {
      const xs = []
      for (let i = 0; i < pts.length; i += 2) {
        const q = (i + 2) % pts.length,
          x = pts[i],
          y = pts[i + 1],
          u = pts[q],
          v = pts[q + 1]
        if (j >= y !== j >= v) xs.push(x + ((j - y) * (u - x)) / (v - y))
      }
      xs.sort((a, b) => a - b)
      for (let i = 0; i < xs.length; i += 2) line(xs[i], j, xs[i + 1], j, c)
    }
    for (let i = 0; i < pts.length; i += 2)
      line(pts[i], pts[i + 1], pts[(i + 2) % pts.length], pts[(i + 3) % pts.length], c)
  }
  function jewel(x, y, w, h, c, shadow = mid) {
    poly(shadow, x, y - h, x + w, y, x, y + h, x - w, y)
    poly(c, x, y - h, x, y + h, x - w, y)
    line(x - w, y, x, y - h, ivory)
  }
  function eye(x, y, w, c = hot) {
    oval(x, y, w + 1, w + 1, ink)
    oval(x, y, w, w, c)
    rect(x, y - w + 1, 1, 2 * w - 1, ink)
    pixel(x - 1, y - 1, ivory)
  }
  function shell(x, y, w, h, c = mid, shade = low, glint = hi) {
    oval(x, y, w, h, ink)
    oval(x, y, w - 1, h - 1, shade)
    oval(x, y - Math.ceil(h * 0.25), w - 1, Math.max(1, Math.floor(h * 0.7)), c)
    rect(x - Math.floor(w / 2), y - h + 1, Math.max(2, Math.floor(w * 0.7)), 1, glint)
  }
  const both = (fn) => {
    fn(-1)
    fn(1)
  }
  const kit = {
    row,
    low,
    mid,
    hi,
    hot,
    alt,
    ink,
    ivory,
    k,
    hard,
    cast,
    phase,
    power,
    bob,
    step,
    pixel,
    rect,
    line,
    oval,
    poly,
    jewel,
    eye,
    shell,
    both,
  }
  if (boss) sovereign(kit)
  else creature(kit)
  const shades = new Map()
  function light(c, d) {
    const key = c + d
    if (!shades.has(key))
      shades.set(
        key,
        c
          .match(/../g)
          .map((part) =>
            Math.max(0, Math.min(255, parseInt(part, 16) + d))
              .toString(16)
              .padStart(2, '0'),
          )
          .join(''),
      )
    return shades.get(key)
  }
  const flash = k === 12,
    shift = k === 13 ? -1 : 0
  for (const [key, c] of grid) {
    const y = Math.floor(key / 128),
      x = key - y * 128 - 64
    const noise = Math.abs((Math.floor(x / 3) * 73 + Math.floor(y / 3) * 41 + row * 19) % 23)
    if (death && (death === 4 || noise < death * 6 - 4)) continue
    const xx = n + x + shift + (death ? Math.round(Math.sign(x) * death * (noise % 3)) : 0)
    const yy = n + y + bob + (death ? Math.round(((noise % 7) - 2) * death * 0.8) : 0)
    const bevel =
      c === ink || c === ivory
        ? 0
        : grid.get(key - 128) !== c
          ? 31
          : grid.get(key + 128) !== c
            ? -25
            : grid.get(key - 1) !== c
              ? 15
              : grid.get(key + 1) !== c
                ? -16
                : 0
    const col =
      death && noise % 3 === 0
        ? hot
        : flash && c !== ink
          ? c === low
            ? hi
            : ivory
          : bevel
            ? light(c, bevel)
            : c
    for (const delta of [1, -1, 128, -128])
      if (!grid.has(key + delta)) dot(xx + (delta % 128), yy + Math.trunc(delta / 128), ink)
    dot(xx, yy, col)
  }
  if (death)
    for (let i = 0; i < (boss ? 24 : 10); i++) {
      const angle = i * 2.4 + row,
        dist = (boss ? 5 : 2) * death * (0.5 + (i % 5) * 0.18)
      const x = n + Math.cos(angle) * dist,
        y = n + Math.sin(angle) * dist * 0.72 - death
      a.rect(x, y, i % 3 ? 2 : 1, 2, i % 2 ? hi : hot)
    }
}
function creature(o) {
  const {
    row,
    low: l,
    mid: m,
    hi: h,
    hot: g,
    alt: z,
    ink: b,
    ivory: w,
    step: t,
    power,
    bob,
    pixel: q,
    rect: r,
    line: L,
    oval: D,
    poly: P,
    jewel: J,
    eye: E,
    shell: S,
    both: B,
  } = o
  const a = Math.round(power / 2)
  const feet = (width = 4) =>
    B((s) => {
      r(s * width - 1, 4 + s * t, 4, 4, l)
      r(s * width - 1, 6 + s * t, 3, 1, h)
    })
  const glare = (y = 0, c = g) =>
    B((s) => {
      L(2 * s, y, 5 * s, y - 1, b, 3)
      L(2 * s, y, 4 * s, y - 1, c)
      q(2 * s, y, w)
    })
  const wings = (v, c = h) =>
    B((s) => {
      P(l, 2 * s, 0, 10 * s, v, 9 * s, 3, 6 * s, 1, 5 * s, 4)
      P(c, 2 * s, 0, 10 * s, v, 7 * s, v + 4)
      L(5 * s, -1, 8 * s, 1, m)
    })
  switch (row) {
    case 0:
      S(0, 2, 8, 5)
      D(-4, 0, 3, 2, h)
      D(2, -2, 4, 2, m)
      L(0, -3, 1, -7, l, 2)
      P(h, 1, -6, 4, -9, 6, -8, 4, -6)
      D(-2, -6, 2, 1, m)
      D(0, 2, 5, 2, l)
      B((s) => r(s * 2, 1, 1, 2, w))
      break
    case 1:
      feet(3)
      S(0, 1, 6, 6)
      B((s) => {
        P(l, s * 4, 3, s * 9, -2 - a, s * 8, 4)
        L(s * 4, 2, s * 9, -2 - a, h)
        D(s * 3, -5, 3, 2, 'ed6049')
      })
      J(0, -6, 2, 4, g)
      E(0, 0, 2)
      D(0, 4, 2, 1, b)
      break
    case 2:
      feet(6)
      S(0, 1, 9, 6, '926442', '4a2d35', 'ffbd64')
      B((s) => {
        P(h, s * 3, 0, s * 9, -7 - a, s * 8, 0)
        L(s * 5, 1, s * 7, 5, m, 3)
        L(s * 6, 2, s * 8, 4, h)
      })
      D(0, -3, 5, 3, m)
      glare(0)
      r(-3, 3, 7, 2, l)
      break
    case 3:
      B((s) => {
        for (let i = 0; i < 3; i++) L(s * 3, 2, s * 9, i * 2 + 1 + t * s, g)
        D(s * 8, -1 - a, 2, 3, z)
        r(s * 8, -3 - a, 1, 2, b)
      })
      S(0, 2, 6, 4, g, z, w)
      B((s) => {
        L(s * 3, 0, s * 4, -4, l, 2)
        D(4 * s, -4, 1, 2, b)
        q(4 * s, -5, w)
      })
      break
    case 4:
      B((s) => {
        L(3 * s, 4, 7 * s, -5, g, 3)
        L(7 * s, -2, 9 * s, -4, z, 2)
        L(5 * s, -1, 3 * s, -8, g, 2)
        q(s * 3, -9, w)
      })
      S(0, 1, 6, 6)
      J(0, -4, 2, 3, h)
      E(0, 2, 2, w)
      B((s) => r(s * 3, 6, 2, 2, m))
      break
    case 5:
      for (let i = 0; i < 12; i++) D(8 - i, Math.round(4 * Math.sin(i * 0.5 + bob)), 2, 2, i % 3 ? m : h)
      P(g, -9, -4, -1, -8, 0, -2)
      S(-3, -1, 6, 4)
      E(-5, -2, 1)
      L(-8, 1, -3, 2, b)
      q(-6, 2, w)
      break
    case 6:
      for (let i = 2; i >= 0; i--) S(i * 3 - 1, 5 - i * 3, 4, 3, m, l, h)
      S(-3, -2, 5, 5)
      D(-4, -2, 3, 3, b)
      B((s) => {
        L(-4 + s * 4, -1, -4 + s * 3, -5, w)
        q(-4 + s, -2, g)
      })
      break
    case 7:
      feet(2)
      B((s) => {
        L(3 * s, 2, 8 * s, 1, '428564', 3)
        L(8 * s, 1, 8 * s, -3 - a, '79c572', 3)
        q(8 * s, -4 - a, w)
      })
      S(0, 0, 5, 8, '68bb6a', '31634d', 'bcec83')
      r(-5, -4, 11, 2, z)
      glare()
      L(-6, 4, 6, 4, h, 2)
      L(0, 6, 0, 2, w)
      break
    case 8:
      for (let i = 0; i < 6; i++) S(7 - i, 2 - i * 2, 2, 2)
      J(-1, -7, 3, 2, z)
      B((s) => {
        for (let i = 0; i < 3; i++) L(s * 4, 2, s * 9, 1 + i * 2, l)
        D(s * 7, 5 - a, 3, 2, m)
        q(s * 7, 4 - a, h)
      })
      S(0, 2, 6, 5)
      glare(2)
      break
    case 9:
      wings(-6 + bob * 3)
      S(0, 0, 4, 5)
      B((s) => {
        P(m, 1 * s, -3, 4 * s, -8, 4 * s, -2)
        q(s, 2, w)
      })
      glare(-1)
      break
    case 10:
      J(0, 0, 6, 9, h, l)
      B((s) => J(8 * s, 1 - a, 2, 4, g))
      E(0, -1, 2)
      break
    case 11:
      for (let i = 2; i >= 0; i--) S(2 * i, 5 - 4 * i, 6, 4, l, b, h)
      D(-1, 0, 6, 5, b)
      for (let i = 0; i < 8; i++)
        L(
          -1 + 5 * Math.cos(i * 0.785),
          4 * Math.sin(i * 0.785),
          -1 + 3 * Math.cos(i * 0.785),
          2 * Math.sin(i * 0.785),
          w,
        )
      D(-1, 0, 2, 2, z)
      q(-1, 0, g)
      break
    case 12:
      feet(6)
      S(0, 2, 7, 5)
      B((s) => E(s * 4, -2, 2))
      L(-4, 2, 4, 2, b)
      L(0, 3, 2 + a, 5, g, 2)
      break
    case 13:
      P(l, -3, -2, 3, -2, 7, 7, -6, 7)
      D(0, 0, 4, 4, b)
      D(0, -4, 7, 4, z)
      D(0, -5, 6, 2, g)
      r(-7, -3, 15, 1, w)
      B((s) => {
        q(s * 2, 1, w)
        r(s * 3, -6, 2, 2, w)
      })
      L(8, 6, 8, -3 - a, h)
      J(8, -3 - a, 2, 2, g)
      break
    case 14:
      feet(4)
      B((s) => {
        L(s * 3, -2, s * 5, -9, g, 2)
        L(s * 5, -5, s * 8, -7, h)
        D(s * 5, 1, 3, 3, l)
      })
      S(0, 0, 6, 6)
      glare()
      L(6, -5, 9, 0, w)
      L(9, 0, 6, 6, w)
      L(5, 1, 10, 1, g)
      break
    case 15:
      B((s) => D(6 * s, -4 + bob * 2, 4, 2, '86ebff'))
      J(0, 5, 2, 4, g)
      S(0, 0, 5, 5, g, l, w)
      r(-5, -2, 11, 3, b)
      r(-3, -1, 7, 1, z)
      break
    case 16:
      r(-7, 3, 15, 5, b)
      r(-6, 4, 13, 2, m)
      r(-5, -6, 11, 9, l)
      r(-5, -6, 11, 2, g)
      D(0, 0, 5, 4, m)
      D(0, 1 + a, 3, 3, b)
      r(-1, 1 + a, 3, 1, z)
      break
    case 17:
      feet(5)
      r(-7, -4, 15, 10, l)
      B((s) => {
        r(s * 7 - 2, -3 - a, 5, 8, m)
        r(s * 7 - 2, -4 - a, 5, 2, g)
      })
      S(0, -3, 5, 5)
      r(-4, -3, 9, 2, b)
      r(-2, -3, 5, 1, z)
      J(0, 3, 3, 2, g)
      break
    case 18:
      S(0, 2, 6, 6)
      P(z, -4, 0, -5, -6, -1, -4, 2, -9, 3, -4, 6, -5, 4, 1)
      J(0, -2, 2, 4, g)
      glare(2)
      break
    case 19:
      P(l, -6, 7, 0, -7, 6, 7)
      S(0, -1, 5, 5)
      glare(-1)
      B((s) => {
        L(3 * s, 3, 7 * s, 2, l, 3)
        J(8 * s, -1 - a, 2, 4, z)
        q(8 * s, -1 - a, g)
      })
      J(0, -6, 2, 3, g)
      break
    case 20:
      feet(5)
      S(0, 0, 8, 7)
      B((s) => {
        P(m, 3 * s, -3, 8 * s, -9, 7 * s, 0)
        r(7 * s - 2, 0 - a, 5, 7, l)
        L(6 * s, 0 - a, 8 * s, 2 - a, z, 2)
      })
      glare()
      J(0, 4, 3, 2, g, z)
      break
    case 21:
      P(h, -5, 0, 2, -9, 2, -4, 6, -4, 4, 4, -4, 8)
      D(0, 0, 5, 4, l)
      glare(-1, w)
      B((s) => L(2 * s, 2, 2 * s, 5, w))
      break
    case 22:
      wings(-7 + 2 * bob, w)
      S(0, 0, 4, 6)
      J(0, -6, 2, 3, z)
      glare()
      L(-6, 4, 6, 4, h, 2)
      J(0, 4, 2, 3, w)
      break
    case 23:
      feet(5)
      S(0, 1, 8, 7)
      B((s) => {
        J(6 * s, -3, 3, 5, h)
        J(7 * s, 3 - a, 3, 5, w)
      })
      J(0, -5, 3, 5, h)
      glare(0)
      L(-2, 2, 0, 5, w)
      L(2, 2, 0, 5, w)
      break
    case 24:
      for (let i = 0; i < 4; i++) {
        const x = Math.round(Math.sin(i + bob) * 2)
        D(x, 6 - i * 3, 2 + i, 1, m)
        L(x - i, 5 - i * 3, x + i, 5 - i * 3, h)
      }
      D(0, -2, 5, 3, l)
      glare(-2, g)
      L(-7, -5, 8, -7, h)
      break
    case 25:
      wings(-6 + 3 * bob, g)
      J(0, 3, 3, 6, m)
      S(0, -2, 4, 4)
      J(0, 0, 2, 2, g)
      B((s) => q(2 * s, -2, w))
      P(g, -1, -5, 4, -9, 2, -5)
      break
    case 26:
      feet(5)
      B((s) => {
        D(7 * s, 1, 3, 5, l)
        P(h, 2 * s, -3, 9 * s, -8, 6 * s, -2)
        L(s * 7, 2, s * 9, 0, z)
      })
      S(0, 0, 6, 6)
      glare()
      J(0, -5, 2, 4, g)
      L(-2, 3, 2, 3, z)
      break
  }
  if (a)
    B((s) => {
      q(s * (6 + a), -6, g)
      q(s * 5, 6 - a, w)
    })
}
