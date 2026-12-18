// Offline pixel animator. All poses are drawn directly on a 64px grid.
// Local coordinates are relative to the pelvis, positive x faces the target.
import { PNG } from 'pngjs'
import { writeFileSync } from 'node:fs'
const models = [
  'oak 473027 895535 c29a53 79cf49 ffe795',
  'rose 421939 8f1838 e73b58 ff6992 f9ce80',
  'quetzal 103037 00795d 32d585 f7a02f ffee84',
  'crab 52182e a63030 f55735 5eecff ffc078',
  'trident 17243d 225475 4594a5 81fdeb f5cc84',
  'tide 222154 4555be 759bff 85ffff e4caff',
  'jackal 342540 8d4c24 dba044 218eff ffe991',
  'sun 712934 b45a22 f7b649 fff680 fff9c6',
  'cobra 582334 b75b29 ffad30 ff3152 fff37b',
  'heart 291148 5a289c b154ee ef84ff ffcff9',
  'nun 201737 522879 ac66e5 e585ff f0ccff',
  'geode 321550 7132ad c479ff ffe476 efcaff',
  'toad 203226 526929 95ad36 ff8955 ebff71',
  'witch 142f35 176552 39b582 bcff62 ffe384',
  'marsh 1f362b 518032 a4cb36 ff73ce eeff8f',
  'clock 30213a 794526 c98738 ffcb4f ffe9a6',
  'katana 0b1936 183668 346394 00eee8 95fffd',
  'orbit 20233a 415276 9cb5c9 43eeff fffaf5',
  'forge 36192a 703034 9a5652 ff5725 ffdb53',
  'axe 391329 98242b e35321 ff9b1c ffe174',
  'ember 211a32 473144 815057 ff6024 ffe15b',
  'king 17204b 275393 629cda 78edff f7fffd',
  'frost 2e266b 5363b5 8fbfff 7aeaff ffeaff',
  'polar 292354 455abd 90d6ff b4faff ffffff',
  'libra 30154c 7733b4 b87dee ffd259 fff6ae',
  'hawk 271941 5d3680 8757bc e686ff ffce75',
  'storm 241347 6633b3 a453f5 ff91fc fdedff',
  'fallen 231a34 533354 9d628c ff5368 ffe298',
  'executioner 473041 966337 e2ac4e fff494 fffff2',
  'holy 625377 ac99ba fff5d5 ffc339 ffffff',
  'devil 351127 8c162f df3044 ff8a29 ffe491',
  'gaoler 231b32 503345 86516e ff5129 ffcc6a',
  'hydra 270f25 54162d 932237 ff572a ffff62',
].map((row) => row.split(' '))
const ink = 0x100e23ff,
  white = 0xfffbe8ff,
  skin = 0xffc499ff,
  gold = 0xffbe53ff,
  red = 0xcf2443ff
const { round: R, cos: C, sin: S, abs: A, PI } = Math
let data
function dot(x, y, c) {
  x = R(x) + 32
  y = R(y) + 34
  if (x >= 0 && x < 64 && y >= 0 && y < 64) data.writeUInt32BE(c, (x + y * 64) * 4)
}
function oval(x, y, w, h, c) {
  for (let j = -R(h); j <= R(h); j++) {
    const r = R(w * Math.sqrt(Math.max(0, 1 - (j / (h || 1)) ** 2)))
    for (let i = -r; i <= r; i++) dot(x + i, y + j, c)
  }
}
function line(x, y, u, v, c, w = 0) {
  const n = Math.ceil(Math.max(A(x - u), A(y - v))) || 1
  for (let i = 0; i <= n; i++) {
    const a = x + ((u - x) * i) / n,
      b = y + ((v - y) * i) / n
    if (w) oval(a, b, w, w, c)
    else dot(a, b, c)
  }
}
function tri(x, y, u, v, a, b, c) {
  const n = Math.ceil(Math.hypot(x - u, y - v) * 1.4) || 1
  for (let i = 0; i <= n; i++) line(x + ((u - x) * i) / n, y + ((v - y) * i) / n, a, b, c)
}
// Axis of the three releases, stride height, recoil, fall direction.
// Positive release drops into a strike. Negative release rises into a cast.
const tracks = {
  oak: [5, -2, 3, 2, 3, 1],
  rose: [1, 4, -4, 1, 5, -1],
  quetzal: [0, 2, 5, 3, 4, 1],
  crab: [3, -3, 0, 1, 2, -1],
  trident: [0, 2, -3, 2, 4, 1],
  tide: [7, 0, 2, 4, 3, -1],
  jackal: [0, -3, 7, 2, 3, -1],
  sun: [3, -4, 6, 3, 4, 1],
  cobra: [8, -2, 4, 1, 5, 1],
  heart: [0, -5, 4, 4, 6, -1],
  nun: [-4, 0, 3, 1, 4, 1],
  geode: [0, -3, 5, 2, 2, -1],
  toad: [-3, 1, 5, 5, 5, 1],
  witch: [-3, 4, 0, 2, 6, -1],
  marsh: [0, -4, 3, 2, 5, -1],
  clock: [0, -3, 2, 1, 2, 1],
  katana: [-3, 1, 4, 3, 6, -1],
  orbit: [3, -5, 0, 4, 4, 1],
  forge: [-2, 0, 7, 2, 2, -1],
  axe: [6, 2, -3, 3, 3, 1],
  ember: [0, 8, -3, 2, 3, 1],
  king: [2, -4, 5, 1, 3, 1],
  frost: [0, -3, 5, 3, 5, -1],
  polar: [0, -4, 4, 3, 2, 1],
  libra: [-4, 0, 3, 1, 3, -1],
  hawk: [2, -3, 0, 4, 5, 1],
  storm: [0, 3, -4, 3, 4, -1],
  fallen: [0, -4, 3, 4, 5, -1],
  executioner: [1, 5, -2, 2, 3, 1],
  holy: [0, -3, 2, 4, 4, 1],
  devil: [-3, 4, 7, 3, 3, -1],
  gaoler: [6, -4, 1, 2, 4, 1],
  hydra: [7, 0, -2, 2, 2, -1],
}
function frame(id, action, i) {
  data = Buffer.alloc(64 * 64 * 4)
  const [type, ...cols] = models[id],
    [d, m, l, f, h] = cols.map((v) => parseInt(v + 'ff', 16))
  const is = (...names) => names.includes(type)
  const step = (i * PI) / 4,
    q = i / 7,
    cycle = step + id * 0.77
  const travel = action === 1,
    strike = [3, 7, 8].includes(action)
  const track = tracks[type],
    [, , , height, recoil, fall] = track
  const drop = track[action === 7 ? 1 : action === 8 ? 2 : 0]
  const gait = travel ? S(step) : 0,
    lift = travel ? (height >= 4 ? S(step) : A(gait)) * height : 0
  const wind = action === 2 ? q : strike ? Math.max(0, 1 - i * 0.67) : 0
  const hit = action === 4 ? S((PI * (i + 1)) / 9) : 0
  const wake = action === 5 ? S(PI * q) : 0
  const dead = action === 6 ? q : 0
  const exhale =
    strike &&
    is('quetzal', 'tide', 'geode', 'marsh', 'ember', 'polar', 'storm', 'holy', 'hydra') &&
    action === (is('hydra', 'tide') ? 7 : 3)
  const thrust =
    exhale && i >= 2 && i <= 6 ? 1 : strike ? [0.25, 0.74, 1, 0.92, 0.72, 0.49, 0.22, 0.07][i] : 0
  const bend = exhale ? 1 : Math.max(-1, Math.min(1, drop / 3))
  const breath = action === 0 ? S(step) * (1 + height * 0.31) : 0
  const x = R(-wind * 3 + thrust * 4 - hit * recoil + dead * 4 * fall)
  const y = R(
    breath -
      lift +
      wind * 3 -
      wake * (height + 1) +
      dead * 15 +
      hit * fall * 2 +
      thrust * (exhale ? -3 : drop),
  )
  const t = cycle + id * 0.05,
    flutter = S(t) * 2 + thrust * 4
  function plate(a, b, w, r, col = l, low = m, shine = h) {
    oval(a, b, w + 1, r + 1, ink)
    oval(a, b, w, r, low)
    oval(a, b - 1, w * 0.91, r * 0.72, col)
    line(a - w * 0.48, b - r + 1, a + w * 0.28, b - r, shine)
    dot(a - w + 1, b - 1, shine)
  }
  function bone(a, b, u, v, w, col = m) {
    line(a, b, u, v, ink, w + 1)
    line(a, b, u, v, d, w)
    line(a, b - 1, u, v - 1, col, Math.max(0, w - 1))
    line(a, b - w, u, v - w, l)
  }
  function spike(a, b, u, v, w, col = l, edge = h) {
    const z = Math.atan2(v - b, u - a),
      dx = -S(z) * w,
      dy = C(z) * w
    tri(a - dx, b - dy, a + dx, b + dy, u, v, ink)
    tri(a - dx * 0.72, b - dy * 0.72, a + dx * 0.72, b + dy * 0.72, u, v, col)
    line(a - dx * 0.46, b - dy * 0.46, u, v, edge)
  }
  function gem(a, b, r, col = f) {
    for (let j = -r; j <= r; j++) line(a - r + A(j), b + j, a + r - A(j), b + j, ink)
    for (let j = 1 - r; j < r; j++) line(a - r + A(j) + 1, b + j, a + r - A(j) - 1, b + j, j < 0 ? h : col)
    dot(a, b - 1, white)
  }
  function halo(a, b, r, n) {
    for (let k = 0; k < 75; k++) {
      const z = (k * PI * 2) / 75
      dot(a + C(z) * r, b + S(z) * r, k % 4 ? f : h)
    }
    for (let j = 0; j < n; j++) {
      const z = (j * PI * 2) / n + step / n
      spike(a + C(z) * r, b + S(z) * r, a + C(z) * (r + 4), b + S(z) * (r + 4), 2, f)
    }
  }
  function wing(a, b, s, feather = false) {
    const tx = s * (26 - A(gait) * 3),
      ty = -24 + S(t) * 5 + wind * 10 + dead * 39 - wake * 4
    const elbow = s * (14 + thrust * 3 - wind * 4),
      ey = ty + 2
    for (let j = 0; j < 5; j++) {
      const u = tx - s * j * 3,
        v = ty + 10 + j * 4 + S(t + j) * 2
      if (feather) {
        spike(a, b + 5, tx - s * j * 1.5, ty + j * 5, 5, type === 'fallen' && s === 1 ? white : l, h)
      } else {
        tri(a, b + 6, elbow, ey, u, v, j % 2 ? m : d)
        tri(a, b + 4, elbow, ey, u - s, v - 3, j % 2 ? f : l)
        line(elbow, ey, u, v, ink, 1)
        line(elbow, ey, u - s, v - 2, l)
      }
    }
    bone(a, b + 2, elbow, ey, 2)
    spike(elbow, ey, tx, ty - 3, 3)
    spike(elbow, ey, elbow + s * 2, ey - 5, 2, h)
  }
  function leg(s, a = x, b = y + 4, w = 3) {
    const stride = s * gait * (height >= 4 ? 2 : 4 + height),
      foot = R(a + s * (7 + thrust * 4 + dead * 3) + stride)
    const footY = 19 - (travel ? Math.max(0, s * C(step)) * 5 : 0)
    const knee = a + s * (6 + dead * 6) + stride * 0.48 + 2
    const z = (b + footY) * 0.5 - 2
    bone(a + s * 3, b, knee, z, w)
    bone(knee, z, foot, footY, w)
    plate(knee, z, w + 1, 3)
    plate(foot + 2, footY, w + 1, 2, m, d, l)
    line(foot - 2, footY + 2, foot + 6, footY + 2, ink)
  }
  function cape(a, b, len) {
    for (let j = 0; j < 6; j++) {
      const u = a - 19 + j * 4 - flutter,
        v = b + len + S(t + j * 0.6) * 3 - dead * 13
      tri(a - 4, b, a + 5, b + 4, u, v, j % 2 ? d : m)
      tri(a - 3, b + 4, u, v, u + 5, v - 3, j % 2 ? m : d)
      line(u, v, u + 4, v - 2, j % 2 ? f : l)
    }
  }
  function jaw(a, b, s, small = false) {
    const gap = R(1 + wind * 2 + thrust * 6 + wake * 3 + hit * 2)
    const reach = small ? 6 : 9
    spike(a - s, b - 3, a - s * 9, b - 8 + wind * 4, 3, m)
    spike(a - 2 * s, b, a - 9 * s, b - 2, 3, f)
    plate(a, b, small ? 4 : 6, 4)
    line(a, b + 2, a + reach * s, b + gap + 2, ink, 2)
    line(a, b + 2, a + reach * s, b + gap + 2, m, 1)
    tri(a, b + 1, a + reach * s, b + 1, a + reach * s, b + gap + 1, ink)
    if (gap >= 3) line(a + s, b + 2, a + s * (reach - 2), b + gap, f, 1)
    bone(a + 2 * s, b + 1, a + reach * s, b + 1, 1, l)
    for (let j = 0; j < 3; j++) line(a + (reach - 2 * j) * s, b + 2, a + (reach - 2 * j) * s, b + 3, white)
    line(a - s * 2, b - 2, a + s * 3, b - 1, ink, 1)
    line(a, b - 1, a + s * 3, b - 1, f)
    dot(a + s * 2, b - 1, white)
    if (wind > 0.5 || thrust > 0.4) gem(a + reach * s, b + R(gap * 0.5) + 2, 2)
  }
  if (is('quetzal', 'cobra', 'storm', 'polar', 'holy', 'geode', 'marsh', 'hydra', 'ember', 'tide')) {
    const snake = is('quetzal', 'cobra', 'marsh', 'storm', 'tide')
    const a = x + 3,
      b = y - 3,
      fly = is('holy', 'tide', 'storm', 'geode')
    if (!is('cobra', 'marsh')) wing(a - 6, b, -1, is('holy', 'quetzal'))
    if (fly) wing(a, b, 1, is('holy'))
    for (let j = 0; j < 20; j++) {
      const u = j / 19,
        theta = u * 5.7 + t * 0.14,
        tx = snake ? C(theta) * 18 : x - 24 + u * 23
      const ty = snake ? 14 + S(theta) * 5 : 13 - 10 * C(u * 4.4) + S(t + u * 5) * 4
      const w = 1 + u * 4
      oval(tx, ty, w + 1, w + 1, ink)
      oval(tx, ty, w, w, m)
      line(tx - w * 0.6, ty - w + 1, tx + w * 0.3, ty - w, j % 3 ? l : f)
      if (j % 3 === 0) spike(tx, ty - w + 1, tx - 3, ty - w - 3, 2, f)
    }
    if (!snake) {
      leg(1, a, b + 6)
      leg(-1, a - 3, b + 6, 4)
    }
    plate(a - 4, b + 4, 10, 9, m, d, l)
    for (let i = 0; i < 5; i++) line(a - 2, b + i * 2, a + 4 - i * 0.5, b + 1 + i * 2, i % 2 ? h : l)
    if (!snake)
      for (const s of [-1, 1]) {
        const hand = a + 6 + s * 6 + thrust * 4
        bone(a + s * 5, b, hand, b + 10 + gait * s * 3, 2)
        for (let j = 0; j < 3; j++)
          spike(hand + j - 1, b + 9 + gait * s * 3, hand + j + 2, b + 13 + gait * s * 3, 1, h)
      }
    if (is('cobra'))
      for (let s of [-1, 1]) {
        plate(a + s * 9, b - 7, 8 - wind * 2, 11, l, m, h)
        gem(a + s * 12, b - 9, 4, red)
      }
    if (is('ember'))
      for (let j = 0; j < 7; j++) {
        const u = a - 12 + j * 2
        spike(u, b, u - 4, b - 10 + S(t + j) * 4 - wind * 6, 4, red, f)
        spike(u, b, u - 3, b - 6 + S(t + j) * 3, 2, h)
      }
    if (is('polar')) for (let j = 0; j < 3; j++) spike(a - 5, b, a - 19 + j * 3, b - 4 - j * 7, 5, l, h)
    if (is('geode'))
      for (let j = 0; j < 5; j++) spike(a - 8 + j * 3, b, a - 18 + j * 4, b - 14 - S(j) * 4, 4, f)
    if (is('holy')) halo(a, b - 9, 12, 7)
    for (const side of is('hydra') ? [-1, 1, 0] : [0]) {
      const hx = side ? side * 19 : a + 5 + thrust * 4 - wind * 4
      const hy = side ? b - 8 + S(t + side) * 3 : b - 9 - wind * 5 + thrust * (6 - bend * 3) + dead * 9
      for (let j = 0; j <= 8; j++) {
        const u = j / 8,
          tx = (1 - u) * (a - 3) + hx * u - 4 * S(u * PI),
          ty = b + (hy - b) * u
        oval(tx, ty, side ? 3 : 5, side ? 3 : 5, ink)
        oval(tx, ty, side ? 2 : 4, side ? 2 : 4, m)
        if (j % 2 === 0) line(tx, ty, tx + 3, ty + 1, l)
      }
      if (is('marsh')) for (const s of [-1, 1]) spike(hx, hy - 1, hx + s * 8, hy - 12, 4, f)
      jaw(hx, hy, side || 1, !!side)
      if (is('tide'))
        for (let j = 0; j < 4; j++) spike(hx - 4, hy, hx - 12, hy - 6 + j * 4 + S(t) * 3, 3, l, f)
      if (is('holy')) gem(hx, hy - 6, 3, gold)
      if (is('storm')) line(hx, hy - 3, hx + 6, hy - 10, h, 1)
    }
  } else if (is('heart', 'orbit')) {
    const a = x,
      b = y - 3 + S(t) * 2
    for (let s of [-1, 1]) {
      if (type === 'orbit') {
        bone(a, b, a + s * 17, b - 6, 3)
        for (let j = 0; j < 3; j++)
          spike(a + s * 12, b - 4 + j * 3, a + s * (25 - j * 2), b - 17 + j * 12 + flutter, 5, j ? l : h)
      } else {
        tri(a + s * 15, b - 6, a, b + 16, a, b - 12, m)
        plate(a + s * 6, b - 5, 8, 7, m, d, l)
        spike(a + s * 11, b - 4, a, b + 16, 5, l)
      }
    }
    for (let j = 0; j < 7; j++) {
      const r = 20 - wind * 6 + thrust * 4,
        z = step * (travel ? 2 : 1) + (j * PI * 2) / 7
      const u = a + C(z) * r,
        v = b + S(z) * r * 0.72
      gem(u, v, is('heart') ? 4 : 3, j % 2 ? l : f)
      if (is('orbit')) line(u, v, u + C(z) * 4, v + S(z) * 4, h)
    }
    plate(a, b, 9, 9, d, m, l)
    gem(a, b, 7 - R(wind * 2) + R(thrust * 2))
    if (is('orbit'))
      for (let s of [-1, 1]) {
        const tx = a + 12 + thrust * 6
        bone(a + s * 6, b + 3, tx, b + s * 6, 2, l)
        gem(tx, b + s * 6, 3)
      }
  } else if (is('oak', 'crab', 'toad', 'forge', 'clock', 'jackal')) {
    const a = x,
      b = y + (is('crab', 'toad') ? 3 : -2)
    if (is('oak')) {
      for (let j = 0; j < 13; j++) {
        const u = a + C(j * 2.4) * 18,
          v = b - 13 + S(j * 2.4) * 5 + S(t + j)
        bone(a, b, u, v, 1)
        plate(u, v, 5, 4, f, 0x346335ff, 0xc5ee62ff)
      }
    }
    if (is('jackal')) {
      for (let s of [-1, 1]) {
        bone(a + s * 10, b + 5, a + s * 13, b - 15, 4)
        spike(a + s * 13, b - 15, a + s * 14, b - 23, 5)
      }
    }
    if (is('crab')) {
      for (let s of [-1, 1])
        for (let j = 0; j < 4; j++) {
          const tx = s * (10 + j * 4),
            ty = 8 + S(step + j) * 2
          bone(a + s * 6, b, tx, ty, 2)
          spike(tx, ty, tx + s * 4, 18 + gait * s * 3, 3)
        }
    } else {
      leg(1, x, y + 6, 4)
      leg(-1, x, y + 6, 4)
    }
    plate(a, b + 2, 14, 11)
    if (is('forge', 'clock')) {
      for (let j = 0; j < 10; j++) {
        const z = j * 0.628 + t / 10
        bone(a + C(z) * 9, b + S(z) * 9, a + C(z) * 12, b + S(z) * 12, 2)
      }
      plate(a, b + 2, 9, 9, d, m, h)
      if (type === 'forge') for (let j = -2; j <= 2; j++) line(a + j * 3, b - 3, a + j * 3, b + 7, f, 1)
      else for (let j = 1; j <= 2; j++) line(a, b + 2, a + C(t * j) * 7, b + 2 + S(t * j) * 7, h, 1)
      gem(a, b + 2, 3)
    } else if (type === 'toad') {
      oval(a, b + 5, 12, 2 + thrust * 5, ink)
      line(a - 7, b + 6, a + 7, b + 6, red, 1)
      if (thrust) line(a + 2, b + 6, a + thrust * 22, b + 6 + 5 * bend, 0xff6395ff, 2)
    } else for (let j = -2; j <= 2; j++) spike(a + j * 4, b, a + j * 5, b + 14 - A(j), 3)
    for (const s of [-1, 1]) {
      const extend = s * bend >= 0 || drop >= 4 || action === 8 ? thrust : 0
      const tx = a + s * (17 + extend * 4 - wind * 4),
        ty = b + 3 + gait * s * 4 - wind * 13 - extend * (drop < 0 ? 12 : 3 - drop * 0.9) + dead * 4
      bone(a + s * 9, b - 5, tx, ty, 4)
      plate(a + s * 10, b - 4, 5, 5)
      plate(tx, ty, 6, 6)
      if (is('crab')) {
        spike(tx - s * 4, ty, tx + s, ty - 10 - wind * 2, 4)
        spike(tx + s * 4, ty, tx + s * (4 + wind * 3 - extend * 3), ty - 9, 4)
      } else {
        for (let j = 0; j < 3; j++) line(tx - 3 + j * 3, ty, tx - 3 + j * 3, ty + 4, d)
        if (type === 'forge' || type === 'jackal') gem(tx, ty, 3)
      }
      if (is('crab', 'toad')) {
        plate(a + s * 8, b - 6, 4, 4)
        gem(a + s * 8, b - 6, 3)
      }
    }
    if (type === 'crab') gem(a, b - 8, 5)
    else if (type !== 'toad') {
      plate(a, b - 9, 7, 6, m, d, h)
      for (const s of [-1, 1]) {
        spike(a + s * 4, b - 9, a + s * (type === 'jackal' ? 7 : 12), b - 19 + hit * 4, 3)
        line(a + s, b - 8, a + s * 5, b - 10, ink, 1)
        line(a + s, b - 8, a + s * 4, b - 9, f)
      }
      if (type === 'clock') {
        halo(a, b - 9, 10, 8)
        plate(a, b - 9, 5, 5, d, m)
        line(a, b - 9, a + 4 * C(step), b - 9 + 4 * S(step), h)
        line(a, b - 9, a - 2, b - 12, f)
      }
      if (type === 'forge')
        for (let j = -1; j <= 1; j++) spike(a + j * 4, b - 12, a + j * 6, b - 21 + S(t + j) * 4, 3, f, h)
      if (type === 'jackal') spike(a, b - 6, a + 9, b - 3, 4, d)
      if (type === 'oak')
        for (let i = -2; i <= 2; i++) spike(a + i * 2, b - 5, a + i * 3, b + 5 + S(t + i) * 2, 2)
    }
  } else {
    const sorcerer = is('witch', 'nun', 'rose', 'king', 'libra')
    const masked = is('katana', 'axe', 'executioner', 'gaoler', 'king')
    const a = x + R(2 * thrust),
      b = y - 3
    if (is('fallen', 'devil', 'executioner', 'hawk')) for (let s of [-1, 1]) wing(a, b, s, !is('devil'))
    if (is('sun', 'executioner', 'libra', 'fallen', 'king')) halo(a, b - 6, 14, type === 'sun' ? 14 : 7)
    cape(a, b - 5, 22)
    leg(1, x, y + 3)
    leg(-1, x, y + 3)
    if (sorcerer || type === 'frost')
      for (let j = -3; j <= 3; j++) {
        const u = j * (sorcerer ? 5 : 3) + x - flutter,
          v = 18 + S(j + t) * 2
        tri(x - 5, y, x + 6, y, u, v, j % 2 ? d : m)
        line(x + j, y + 3, u, v, j % 2 ? l : d)
        line(u, v, u + 3, v - 2, h)
        if (type === 'rose') gem(u, v - 2, 2, red)
      }
    bone(x, y + 4, a, b - 5, 5)
    plate(a, b, 7, 6)
    for (let j = 0; j < 3; j++) line(x - 5, y + j * 2, x + 4, y + 1 + j * 2, j === 1 ? gold : d, 1)
    gem(x + 1, y + 2, 3)
    const headX = a + 2,
      headY = b - 13 + hit * fall * 3 + dead * 7
    if (!masked)
      for (let j = 0; j < 5; j++) {
        const u = headX - 8 - j * 2 - flutter
        spike(headX - 1, headY - 2, u, headY + 10 + j * 2 + S(t + j) * 3, 5, j % 2 ? l : m)
      }
    plate(headX, headY, 6, 6, masked ? m : skin, masked ? d : 0xbe674cff, h)
    line(a - 1, headY, a + 6, headY, d, 1)
    for (let j of [0, 5]) line(a + j, headY, a + j + 1, headY, masked ? f : white)
    if (is('nun')) {
      for (const s of [-1, 1]) spike(a + s * 4, headY - 6, a + s * 12, headY + 13 + flutter, 5, m, l)
      halo(a, headY, 10, 4)
      line(a + 2, headY - 10, a + 2, headY - 3, h)
    }
    if (is('witch')) {
      tri(a - 9, headY - 3, a + 7, headY - 3, a - 4, headY - 13, d)
      line(a - 12, headY - 3, a + 10, headY - 3, l, 1)
    }
    if (is('rose', 'frost', 'hawk'))
      for (let j = -3; j <= 2; j++)
        spike(a + j * 2, headY - 5, a + j * 2 - 2, headY + 1 + ((j + 4) % 3) - 2, 2, l)
    if (masked || is('devil', 'sun', 'trident', 'libra'))
      for (let s of [-1, 1])
        spike(
          a + s * 3,
          headY - 2,
          a + s * (is('katana') ? 8 : 11),
          headY - 10 + wind * 2,
          3,
          type === 'katana' ? f : l,
        )
    gem(a + 2, headY - 5, 2)
    const sword = is('katana', 'frost', 'sun')
    const right = Math.min(sword ? 14 : 11, a + 9 + thrust * 5 - wind * 10),
      handY = b + 4 - wind * 12 + thrust * (drop < 0 ? -8 : bend * 4) + dead * 6
    if (sword) bone(x - 3, y + 3, x - 20, y + 13, 1, d)
    for (let s of [-1, 1]) {
      const u = s === 1 ? right : a - 11 - gait * 4,
        v = s === 1 ? handY : b + 4 + gait * 3 - wake * 9
      bone(a + s * 6, b - 4, u, v, 2)
      plate(a + s * 8, b - 4, 4, 3)
      plate(u, v, 2, 2)
      if (s < 0 && !is('sun', 'libra', 'devil', 'gaoler')) continue
      const z =
        s === -1
          ? -2.7 + thrust * 1.7
          : sword
            ? -1.18 - wind * 1.2 + thrust * (1.24 + drop * 0.16) + (strike ? S(q * PI) * 0.45 : 0)
            : -1.52 - wind * 0.6 + thrust * (drop < 0 ? 0.28 : 1.42 + drop * 0.08)
      const len = is('axe', 'executioner') ? 12 : 15
      const tx = u + C(z) * len,
        ty = v + S(z) * len
      if (sword) {
        const draw = type === 'katana' && !strike ? wind : 0.99
        const L = 4 + draw * 11
        spike(u, v, u + C(z) * L, v + S(z) * L, 3, f, white)
        line(u - S(z) * 3, v + C(z) * 3, u + S(z) * 3, v - C(z) * 3, gold, 1)
      } else if (is('rose', 'gaoler')) {
        for (let j = 0; j < 15; j++) {
          const xx = u + s * (j * 0.83),
            yy = v + S(t + j * 0.35) * 5 + j * 0.52 - thrust * 12
          oval(xx, yy, 1, 1, j % 2 ? h : d)
          if (j % 4 === 0) spike(xx, yy, xx - s * 2, yy - 4, 2, f)
          if (j === 14) gem(xx, yy, 4)
        }
      } else if (is('libra', 'devil')) {
        gem(u, v - 6, 4)
        for (let j = 0; j < 2; j++) line(u + j * 4 - 2, v - 6, u + j * 7 - 4, v - 14 + S(t + j) * 2, f)
      } else {
        bone(u, v, tx, ty, 1)
        if (is('axe', 'executioner', 'nun')) {
          for (let side of [-1, 1]) spike(tx, ty, tx + side * 5 - C(z) * 6, ty + side * 6, 6, l)
          gem(tx, ty, 3)
        } else if (is('trident', 'hawk')) {
          for (let j = -1; j <= 1; j++)
            spike(tx, ty, tx + 4 * C(z) - j * 4 * S(z), ty + 4 * S(z) + j * 4 * C(z), 2, h)
        } else {
          gem(tx, ty, 5)
          halo(tx, ty, 6, 4)
        }
      }
    }
    if (type === 'katana')
      for (let z = 0; z < 3; z++) spike(a - 3, headY + 2, a - 22, headY + 4 + flutter + z * 3, 3, l, f)
    if (is('frost', 'rose', 'nun', 'witch', 'libra', 'fallen', 'hawk'))
      for (let s of [-1, 1]) {
        dot(headX + 2 + s * 2, headY, f)
        line(headX + s * 5, headY - 3, headX + s * 6, headY + 6 + S(t) * 2, l, 1)
      }
    if (type === 'libra')
      for (let s of [-1, 1]) {
        bone(a + s * 5, b - 6, a + 16 * s, b - 7 + S(t) * 3, 2)
        line(a + 16 * s, b - 7 + S(t) * 3, a + 16 * s, b + 7, f)
        plate(a + 16 * s, b + 8, 5, 2)
      }
  }

  if (action === 5) {
    for (let s of [-1, 1])
      for (let v = 0; v < 4; v++) {
        if (is('heart', 'clock', 'orbit', 'libra', 'sun', 'holy')) {
          halo(x, y - 4, 8 + q * 16, 5 + v)
          break
        }
        const u = x + s * (7 + v * 4)
        if (is('ember', 'hydra', 'devil', 'forge', 'axe', 'gaoler'))
          spike(u, 15, u + s * S(t + v) * 6, 13 - q * (39 - v * 4), 4, red, gold)
        else if (is('rose', 'oak', 'witch', 'toad', 'marsh', 'quetzal'))
          gem(u, 10 - q * (22 + S(t + v) * 11), 3)
        else spike(u, 9, u + s * (3 + v), 8 - q * (36 - v * 5), 3, f, h)
      }
    gem(x, y, 2 + R(4 * wake))
  }
  if (action === 5 || action === 6) {
    const n = action === 5 ? 12 : 22
    for (let j = 0; j < n; j++) {
      const a = j * 2.4 + id,
        r = action === 5 ? 29 - 17 * q : 10 + q * 17
      const u = C(a) * r,
        v = S(a) * r - 4
      if (action === 5 || q > 0.3) line(u, v, u + C(a) * 3, v + S(a) * 3, j % 2 ? h : f)
    }
  }
  if (dead > 0.5) {
    for (let v = 0; v < 64; v++)
      for (let u = 0; u < 64; u++) {
        const off = (u + v * 64) * 4
        if (data[off + 3] && (u * 7 + v * 13 + id * 3) % 19 < (dead - 0.5) * 34) data.writeUInt32BE(0, off)
      }
  }
  if (hit > 0.2)
    for (let n = 0; n < data.length; n += 4)
      if (data[n + 3] && data[n] > 45) {
        data[n] = Math.min(255, data[n] + 112 * hit)
        data[n + 1] += hit * (210 - data[n + 1])
        data[n + 2] += hit * (204 - data[n + 2])
      }
  return data
}
for (let sheet = 0; sheet < 3; sheet++) {
  const out = new PNG({ width: 24 * 64, height: 33 * 64 })
  for (let n = 0; n < 11; n++)
    for (let a = 0; a < 9; a++)
      for (let i = 0; i < 8; i++) {
        const image = frame(sheet * 11 + n, a, i)
        for (let j = 0; j < 64; j++)
          image.copy(
            out.data,
            4 * ((n * 192 + Math.floor(a / 3) * 64 + j) * out.width + ((a % 3) * 8 + i) * 64),
            j * 256,
            (j + 1) * 256,
          )
      }
  writeFileSync('public/assets/motion' + sheet + '.png', PNG.sync.write(out))
}
