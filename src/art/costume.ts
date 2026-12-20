import { Ink, black, steel, gold, skin, white, dye, sin, cos, PI, type Dye } from './ink'
import type { Stance } from '../systems/performance'

// hair, tunic, lining, eye, headpiece. Wardrobe is constant throughout a clip.
const roster: [number, number, number, number, string][] = [
  [0x914327, 0x7785a2, 0xcf1938, 0x76e9ff, 'knight'],
  [0xf0ac42, 0x298956, 0x84ba3b, 0x51ffc2, 'elf'],
  [0xc1a2f7, 0x5a399f, 0x9623ae, 0x78faff, 'hat'],
  [0xffefce, 0xdbedff, 0xffc054, 0x75ceff, 'angel'],
  [0xc2233e, 0x491d48, 0xbc163d, 0xffc158, 'devil'],
  [0x47312c, 0x365c4b, 0x258379, 0xafff72, 'hood'],
  [0xe14427, 0x9a4f35, 0xefaa70, 0xffde64, 'fur'],
  [0x596fa0, 0x7a98ba, 0x224d9b, 0x6efbff, 'visor'],
  [0xb3bace, 0x485174, 0xb42043, 0xffce68, 'wolf'],
  [0xeae6f9, 0x422344, 0xb41747, 0xff2a57, 'rose'],
  [0x243057, 0x298893, 0x3ccfc2, 0xffdd66, 'tail'],
  // baroness, tide lancer, sun king, nun, witch, blademaster, warlord, frost princess, huntress, executioner, gaoler
  [0xe0b9f1, 0x356440, 0xd51742, 0xff3866, 'rose'],
  [0x409f9b, 0x264660, 0x237d91, 0x7affea, 'crown'],
  [0xeaa53c, 0xaf3631, 0xf29224, 0xffed7f, 'sun'],
  [0xebd7ff, 0x542798, 0x9e45e3, 0xeb79ff, 'veil'],
  [0x66b161, 0x315033, 0x93bf39, 0xe1ff66, 'hat'],
  [0xdaebff, 0x344464, 0x158da5, 0x82ffff, 'tail'],
  [0xff6721, 0x98331c, 0xf44218, 0xffff76, 'crest'],
  [0x8cc8ff, 0x335abb, 0x9bdfff, 0xc0ffff, 'moon'],
  [0xccc1fa, 0x59429c, 0x8b4ffe, 0xffdb69, 'crest'],
  [0xe4c369, 0xdad6a9, 0xffffff, 0xffb532, 'halo'],
  [0x4c374d, 0x523649, 0xc11b21, 0xff650e, 'prison'],
  [0xd4ddff, 0x56749f, 0xb9fbff, 0x54fcff, 'crown'],
  [0x8c66df, 0x482177, 0x9e53eb, 0xf9bfff, 'halo'],
  [0xd3d2ee, 0x633f50, 0xffe09e, 0xff4147, 'fallen'],
  [0xf96030, 0x952334, 0xcb2516, 0xffb628, 'archfiend'],
  [0x564131, 0x584a78, 0xc99b44, 0x62ffff, 'jackal'],
]
export const costumes = roster.map(([hair, coat, lining, eye, hat]) => ({
  hair: dye(hair),
  coat: dye(coat),
  lining: dye(lining),
  eye,
  hat,
}))

export function feathers(
  p: Ink,
  x: number,
  y: number,
  side: number,
  lift: number,
  width: number,
  c: Dye,
  bat = false,
) {
  const tip = x + side * width,
    top = y - lift
  for (let n = 7; n >= 0; n--) {
    const a = n / 7,
      px = tip - side * a * width * 0.66,
      py = top + 10 * a + 7 * a * a
    if (bat) {
      p.poly(c[1], x, y, x + side * width * 0.5, top - 4, px, py + 5, x + side * 2, y + 5)
      p.line(x + side * width * 0.5, top - 4, px, py + 5, c[3])
    } else {
      p.tuft(x + side * 2, y + 2, x + side * (width * 0.6 - a * 4), top - 3 + 9 * a, px, py, 3 - a, c)
      p.line(px - side * 2, py - 1, px, py, c[4])
    }
  }
  p.tuft(x, y, x + side * width * 0.36, top - 7, tip, top, 2.4, bat ? gold : c)
}

export function person(
  p: Ink,
  id: number,
  s: Stance,
  t: number,
  energy: number,
  walk = 0,
  style = 0,
  frost = false,
) {
  const { hair: h, coat, lining, hat, eye } = costumes[id]
  const c = frost ? dye(0x3355af) : coat,
    f = frost ? dye(0x36dadc) : lining
  const dress = [2, 3, 4, 9, 11, 14, 15, 18, 22, 23].includes(id)
  const heavy = [6, 7, 17, 20, 21, 24, 25].includes(id)
  const size = heavy ? 1 : 0
  const skinTone = id === 6 ? dye(0xe69c69) : skin
  const wave = t * PI * 2,
    drive = energy
  const low = ([1, 5, 8, 16, 19].includes(id) ? 1.6 : heavy ? 1 : 0) + energy * (0.6 + 0.6 * cos(style))
  const float = [2, 3, 4, 9, 14, 15, 18, 23].includes(id) ? 1.4 + 1.2 * sin(wave) : 0
  const stride = s.stride * 0.48 + walk * 4 + low * 0.8 + size
  const hip = Math.min(3, Math.max(-3, s.lean * 0.15)),
    waist = 3 - s.rise * 0.59 + Math.abs(stride) * 0.21 + low - float
  const cx = hip + s.lean * 0.38 + low,
    cy = waist - 7 + Math.abs(s.lean) * 0.11
  const x = cx + 1 + s.lean * 0.09,
    y = cy - 5.7 + s.nod * 0.1
  const wind = Math.min(12, Math.abs(s.mantle) * 0.22 + drive * 4)
  const drift = 2 + wind,
    flutter = sin(wave - 0.9) * (0.65 + wind * 0.35)
  const left = hip - 4 - stride + walk * 2,
    right = hip + 4 + stride - walk * 2
  // Cloth follows the shoulders at the clasp. Its bunched folds and hem lag behind.
  const long = id === 2 || dress || id === 7 || id >= 11
  const hem = waist + (long ? 11 : 6) - wind * 0.72
  const trail = cx - (long ? 12 : 10) - drift
  if (hat === 'angel' || hat === 'fallen' || hat === 'devil' || hat === 'archfiend') {
    for (const side of [1, -1])
      feathers(
        p,
        cx + side * 2,
        cy,
        side,
        6 + wind * 0.58 + 3 * sin(wave),
        side < 0 ? 17 : 12,
        hat === 'fallen' && side < 0 ? steel : hat === 'angel' ? dye(0xe2f6ff) : f,
        hat === 'devil' || hat === 'archfiend',
      )
  }
  for (let i = 0; i < 4; i++) {
    const b = i / 3,
      X = trail + drift * b + 5 * b,
      Y = hem + flutter * sin(2 + i) + i * 0.28
    const mx = cx - 6 - wind * 0.8 + 3 * b,
      my = cy + 3 + sin(wave - b) * 2 + 3 * b
    p.poly(f[0], cx - 2, cy, mx - 1, my - 2, X - 1, Y, X + 5, Y - 1, hip + 2, waist + 3)
    p.poly(f[1 + (i % 2)], cx - 1, cy, mx, my - 1, X, Y - 1, X + 3, Y - 2, hip, waist + 2)
    p.tuft(cx, cy, mx, my - 2, X, Y - 1, 1.25, f)
    p.line(X, Y - 1, X + 2, Y - 2, i % 2 ? gold[3] : f[3])
  }
  if (hat === 'wolf') p.tuft(hip, waist, -15, waist + 14, -16 - wind * 0.6, waist - 1 + flutter, 4, h)
  if (hat === 'tail' || hat === 'elf' || id === 16 || id === 18) {
    p.tuft(x - 3, y - 3, x - 11, y - 9 - flutter, x - 12 - wind, y + 7 - wind * 0.5 + flutter, 3.6, h)
    p.tuft(x - 4, y - 3, x - 11, y - 5 - flutter, x - 16 - wind * 0.7, y + 5 + flutter * 0.5, 2, h)
    p.jewel(x - 4, y - 3, 1, gold)
  }
  // far hand
  const reach = 5 + Math.min(5, s.reach)
  const ex = cx + 4 + drive * 2,
    ey = cy + 3 - s.arm * 0.082
  const hx = ex + reach * 0.65,
    hy = ey + 2 - s.arm * 0.095
  p.stroke(cx, cy, ex, ey, 2 + size, 1.7, c)
  p.stroke(ex, ey, hx, hy, 2, 1.5, steel)
  p.oval(hx, hy, 1, 1, skinTone[2])
  for (const side of [1, -1]) {
    const foot = side < 0 ? left : right
    const sole = 14 - float - Math.max(0, walk * side) * 4 - Math.max(0, s.rise - 3) * 0.5
    const kx = (foot + hip) * 0.5 + 2 + Math.abs(stride) * 0.28,
      ky = waist + (sole - waist) * 0.48
    p.stroke(hip + side, waist, kx, ky, 2.2 + size, 1.8 + size, dress ? skinTone : c)
    p.stroke(kx, ky, foot, sole - 1, 2.1 + size, 1.5 + size, id === 0 || heavy ? steel : c)
    p.poly(
      black,
      foot - 2 - size,
      sole - 3,
      foot + 1,
      sole - 2,
      foot + 4,
      sole + 1,
      foot - 2 - size,
      sole + 1,
    )
    p.line(foot - 1, sole - 1, foot + 2, sole, c[3])
    p.line(kx - 1, ky, kx + 1, ky - 1, gold[3])
  }
  const half = 4 + size + Math.abs(s.lean) * 0.04
  p.poly(
    c[0],
    cx - half,
    cy - 1,
    cx + half,
    cy - 1,
    hip + 3,
    waist,
    hip + 6,
    waist + 4,
    hip - 5,
    waist + 4,
    hip - 3,
    waist,
  )
  p.poly(c[2], cx - half + 1, cy, cx + half, cy - 1, cx + 3, cy + 4, hip, waist, hip - 2, waist - 1)
  p.poly(c[3], cx, cy, cx + half, cy - 1, cx + 3, cy + 2, cx + 1, cy + 3)
  p.line(cx + half - 1, cy, cx + 2, cy + 3, c[4])
  if (dress || long) {
    for (let i = -2; i <= 2; i++) {
      const X = hip + i * 3 - wind * (2 - i) * 0.15,
        Y = waist + (dress ? 8 : 4) + sin(wave + i) * 1.6
      p.poly(i % 2 ? c[1] : c[2], hip + i, waist - 1, X - 3, Y, X + 2, Y - 1, hip + i + 1, waist)
      p.line(X - 2, Y - 1, X + 1, Y - 2, gold[3])
      p.line(hip + i, waist, X - 2, Y - 2, c[3])
    }
  }
  p.line(hip - 3, waist, hip + 3, waist, black)
  p.jewel(hip + 1, waist, 1, gold)
  // Trailing scarf with an independent second point of inflection.
  if (!dress || id === 11) {
    const y1 = cy - 2 - 2 * cos(wave) - drift * 0.29
    p.tuft(cx - 1, cy - 1, cx - 8, y1 + flutter, trail - 2, y1 + sin(wave - 2) * 3, 2.2, f)
    p.tuft(cx, cy - 1, cx - 10, cy + 1, trail + 1, y1 + 5, 1.5, f)
  }
  const armX = cx - 3 - size,
    armY = cy + 1
  const elbow = armX - 1 + drive * 2 - s.arm * 0.055,
    ey2 = armY + 4 - drive * 2
  const fist = hip + 1 + s.reach * 0.61 + s.arm * 0.04,
    fy = waist - 1 - s.arm * 0.1
  p.stroke(armX, armY, elbow, ey2, 2 + size, 1.6 + size, c)
  p.stroke(elbow, ey2, fist, fy, 1.9 + size, 1.3 + size, steel)
  p.oval(armX, armY, 2.5 + size, 2.2 + size, c[0])
  p.oval(armX, armY - 1, 2 + size, 1 + size, c[3])
  p.line(armX - 2, armY + 1, armX + 1, armY + 1, gold[2])
  p.dot(armX - 1, armY - 2, white)
  p.oval(fist, fy, 1, 1, skinTone[3])
  if (heavy) {
    for (let i = 0; i < 3; i++) {
      p.poly(
        c[i + 1],
        armX - 5 + i,
        armY + i,
        armX - 1,
        armY - 3 + i,
        armX + 3,
        armY + i,
        armX + 1,
        armY + i + 1,
      )
      p.line(armX - 4 + i, armY + i, armX + 1, armY + i + 1, gold[2 + (i % 2)])
    }
    p.jewel(armX, armY, 1, gold)
  }
  if (id === 7) {
    const bx = fist - 3,
      by = fy - 2
    p.poly(gold[2], bx - 5, by - 4, bx, by - 6, bx + 5, by - 4, bx + 4, by + 4, bx, by + 7, bx - 4, by + 4)
    p.poly(f[1], bx - 4, by - 3, bx, by - 5, bx + 4, by - 3, bx + 3, by + 3, bx, by + 6, bx - 3, by + 3)
    p.line(bx, by - 5, bx, by + 5, gold[4])
    p.jewel(bx, by, 2, gold)
  }
  p.line(cx - 3, cy - 1, cx + 2, cy, f[2])
  p.jewel(cx + 1, cy, 1, gold)
  // Head, chin, eyes and locks drawn into this very frame.
  if (dress || id === 12 || id === 23) {
    for (let i = 3; i >= 0; i--) {
      const fall = sin(wave - i * 0.48) * (0.8 + wind * 0.25)
      p.tuft(
        x - 2,
        y - 1,
        x - 6 - i - wind * 0.5,
        y + 3 + fall,
        x - 5 - i * 2 - wind,
        y + 10 - 1.9 * i + fall,
        2.2,
        h,
      )
    }
  }
  p.oval(x, y, 4.5, 4.8, h[0])
  p.oval(x + 1, y + 0.3, 3.7, 3.9, skinTone[2])
  p.oval(x + 2, y + 1, 3.1, 3.1, skinTone[4])
  p.line(x + 1, y, x + 4, y - 0.5, black)
  p.line(x + 2, y + 1, x + 3, y + 1, black)
  p.line(x + 3, y + 1, x + 3, y + 2, eye)
  p.dot(x + 2, y + 1, white)
  p.dot(x + 3, y, black)
  p.line(x + 4, y, x + 4, y + 2, black)
  p.line(x + 1, y, x + 1, y + 2, black)
  p.dot(x + 2, y + 2, eye)
  p.dot(x + 1, y + 2, skinTone[2])
  if (hat === 'elf') p.tuft(x - 1, y + 2, x - 5, y + 1, x - 8, y - 2, 1.6, skinTone)
  for (let i = 0; i < 5; i++) {
    const X = x + 4 - i * 1.7,
      Y = y - 3 + Math.abs(2 - i) * 0.39
    p.tuft(
      X,
      Y,
      X - 1 - i * 0.5,
      Y - 4 + (i % 2),
      X - 2 - i * 0.86 - wind * 0.3,
      Y - 0.3 + i * 0.53 + sin(wave - 0.33 * i),
      2.5,
      h,
    )
  }
  p.tuft(x + 1, y - 4, x + 2, y - 2, x, y + 1, 1.6, h)
  p.tuft(x + 3, y - 3, x + 5, y - 3, x + 5, y, 1.3, h)
  p.line(x - 3, y - 3, x - 1, y - 4, h[3])
  if (hat === 'knight' || hat === 'fur' || hat === 'tail') {
    for (let k = 0; k < 4; k++)
      p.tuft(x - 3 + k, y - 3, x - 4 + k, y - 6, x - 7 + k * 2, y - 6 - (k % 2) * 2, 1.7, h)
  }
  if (hat === 'rose' || hat === 'moon' || hat === 'elf' || hat === 'angel') {
    p.tuft(x - 2, y - 3, x - 5, y + 1, x - 2 - wind * 0.3, y + 6 + sin(wave), 1.8, h)
    p.line(x + 1, y - 4, x + 3, y - 3, h[4])
  }
  if (hat === 'angel') p.tuft(x, y - 4, x + 1, y - 7, x + 4, y - 5, 1, h)
  p.dot(x - 1, y - 4, h[4])
  if (hat === 'wolf' || hat === 'jackal') {
    for (const side of [-1, 1]) p.tuft(x + side * 2, y - 3, x + side * 4, y - 5, x + side * 4, y - 9, 2, h)
    p.stroke(x + 1, y + 2, x + 6, y + 1, 2, 1, h)
    p.dot(x + 6, y + 1, black)
  }
  if (hat === 'hat') {
    p.poly(c[1], x - 7, y - 4, x - 2, y - 11, x - 6 + flutter * 0.6, y - 11, x + 1, y - 10, x + 5, y - 4)
    p.tuft(x + 6, y - 3, x - 1, y - 6, x - 11, y - 2, 2, c)
    p.jewel(x + 2, y - 5, 1, gold)
  }
  if (hat === 'hood' || hat === 'veil') {
    p.poly(c[1], x - 6, y + 2, x - 6, y - 2, x - 2, y - 7, x + 2, y - 6, x + 5, y - 3, x - 1, y - 2)
    p.line(x - 4, y - 4, x + 1, y - 6, c[3])
    p.line(x + 1, y - 6, x + 5, y - 3, gold[2])
    p.line(x, y + 2, x + 4, y + 2, c[0])
  }
  if (['visor', 'prison', 'crest', 'jackal'].includes(hat)) {
    p.oval(x, y, 4.7, 5, c[1])
    p.poly(c[3], x - 4, y - 1, x, y - 6, x + 4, y - 3, x + 5, y, x, y + 2)
    p.line(x, y, x + 4, y - 1, black)
    p.dot(x + 3, y, eye)
    for (let i = 0; i < 3; i++) p.line(x + i * 2, y + 2, x + i * 2, y + 4, gold[2])
    if (hat === 'crest')
      p.tuft(x, y - 5, x - 5, y - 13, x - 10 - wind * 0.45, y - 6 + flutter, f === c ? 2 : 3, f)
  }
  if (hat === 'devil' || hat === 'archfiend' || hat === 'prison') {
    for (const side of [-1, 1])
      p.tuft(
        x + side * 3,
        y - 3,
        x + side * 7,
        y - 3,
        x + side * 5,
        y - 9,
        1.95,
        hat === 'archfiend' ? gold : steel,
      )
  }
  if (hat === 'rose' || hat === 'elf' || hat === 'fur') {
    for (let j = 0; j < 3; j++) p.jewel(x - 4 + j * 2, y - 2 - j, 1, hat === 'rose' ? f : gold)
  }
  if (['angel', 'sun', 'halo', 'fallen', 'moon', 'crown'].includes(hat)) {
    for (let i = 0; i < 21; i++) {
      const a = (i * PI) / 10
      p.dot(x + cos(a) * 6, y - 7 + sin(a) * 1.7, gold[3])
    }
    for (let i = -1; i <= 1; i++) p.jewel(x + i * 3, y - 6 - Math.abs(i), 1, gold)
  }
  if (hat === 'fur')
    for (let i = 0; i < 7; i++)
      p.tuft(cx - 5 + i, cy, cx - 7 + i, cy - 2, cx - 8 + i, cy - 3 + sin(i) * 2, 1.6, f)
  if (hat === 'devil') {
    p.oval(x + 1, y + 1, 4, 3.4, skinTone[4])
    p.line(x - 2, y - 1, x, y, black)
    p.line(x + 2, y, x + 4, y - 1, black)
    for (const i of [-1, 3]) {
      p.line(x + i, y, x + i, y + 2, black)
      p.line(x + i + 1, y, x + i + 1, y + 2, black)
      p.dot(x + i + 1, y + 2, 0xff7e24)
      p.dot(x + i, y, white)
    }
    p.dot(x + 1, y + 3, skinTone[1])
    p.tuft(x - 2, y - 5, x, y - 5, x + 1, y, 1.4, h)
    p.line(x - 4, y - 3, x - 3, y + 2, h[2])
    p.dot(x - 3, y + 3, gold[3])
  }
  if (frost) {
    p.tuft(cx - 2, cy, cx - 6, cy + 3, trail - 2, waist + 8 + flutter, 3, f)
    for (const i of [-1, 0, 1]) p.line(x - 4, y - 3, x - 6 + i * 2, y - 7 - Math.abs(i), white)
    p.jewel(x - 4, y - 3, 2, f)
    for (let i = 0; i < 6; i++) p.dot(cx + i - 4, cy + Math.round(sin(i * 0.68)), white)
  }
  return { hx, hy }
}
