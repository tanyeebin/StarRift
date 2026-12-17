import { Random } from '../core/random'
import { Pen, layer } from './pixel'
export function night() {
  const p = new Pen(layer()),
    rng = new Random(970),
    n = (s: number) => rng.int(s)
  const gradient = p.g.createLinearGradient(0, 0, 0, 230)
  ;['#0a102b', '#212459', '#50438b', '#bc79a0', '#ffba83', '#18345f'].forEach((c, i) =>
    gradient.addColorStop(i / 5, c),
  )
  p.g.fillStyle = gradient
  p.g.fillRect(0, 0, 480, 270)
  for (let i = 0; i < 1100; i++) {
    let x = n(480),
      y = 120 - x * 0.29 + n(24) - n(23) + n(22)
    p.oval(x, y, n(8) + 1, n(3) + 1, '#62d4ff09')
  }
  for (let i = 0; i < 540; i++) {
    const x = n(480),
      y = n(136)
    p.r(x, y, 1, 1, rng.pick(['#c6ebff99', '#fff4cbaa', '#77dffe55']))
    if (n(18) == 2) p.star(x, y, 1)
  }
  // Broken celestial dial above the citadel
  for (const radius of [53, 56, 71, 72, 78]) {
    for (let i = 0; i < 720; i++) {
      const a = (i * Math.PI) / 360
      if (Math.cos(8 * a) < -0.91 || Math.sin(a) > 0.46) continue
      const x = 344 + radius * Math.cos(a),
        y = 81 + radius * Math.sin(a)
      p.r(x, y, 1, 1, radius === 71 ? '#ffd095' : '#f6d7ac80')
      if (radius === 56 && i % 10 === 0) p.line(x, y, x + Math.cos(a) * 4, y + Math.sin(a) * 4, '#ffd89299')
    }
  }
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI + (i * Math.PI) / 8,
      x = 344 + 71 * Math.cos(a),
      y = 81 + 71 * Math.sin(a)
    p.glow(x, y, 12, '#5eeafa77')
    for (let j = -7; j <= 7; j++) {
      const w = 3 - Math.floor(Math.abs(j) / 2)
      p.r(x - w, y + j, w * 2 + 1, 1, '#ffd698')
      if (w) p.r(x - w + 1, y + j, w * 2 - 1, 1, '#32769d')
    }
    p.star(x, y, 1, '#dcffff')
  }
  p.glow(344, 81, 90, '#7defff80')
  p.oval(344, 81, 44, 44, '#89e6ef')
  p.oval(344, 80, 43, 43, '#fff8cc')
  for (let i = 0; i < 100; i++) {
    let x = n(76) - 38,
      y = n(76) - 38
    if (x * x + y * y < 1240) p.oval(344 + x, 81 + y, n(5) + 1, 1 + n(4), '#f4bd9366')
  }
  for (let j = -37; j <= 33; j++) {
    const w = 2 + Math.floor(12 * Math.pow(1 - Math.abs(j) / 38, 3))
    p.r(344 - w, 78 + j, 2 * w + 1, 1, '#f8aa70')
    p.r(345 - w, 78 + j, 2 * w - 1, 1, '#9e4b79')
    if (w > 3) p.r(347 - w, 78 + j, 2 * w - 5, 1, '#422752')
  }
  p.star(344, 78, 5, '#fcffff')
  for (let i = 0; i < 26; i++) {
    let x = n(520) - 20,
      y = n(80) + 72
    for (let j = 0; j < 16; j++)
      p.oval(x + n(42) - 20, y + n(7), n(32) + 2, n(3) + 1, j % 5 ? '#65579b77' : '#ffdfbb99')
  }
  for (let k = 0; k < 3; k++) {
    const color = ['#776098', '#504680', '#2f3462'][k]
    for (let x = 0; x < 480; x++) {
      let y = 147 + k * 16 + 11 * Math.cos(x * 0.041 + k) + 9 * Math.sin(x * 0.07 + k * 2) + n(4)
      p.r(x, y, 1, 200 - y, color)
      if (n(10) == 0) p.line(x, y, x, y - n(9), color)
    }
  }
  for (const [x, y, w] of [
    [296, 138, 10],
    [315, 122, 13],
    [331, 104, 11],
    [344, 126, 13],
    [358, 148, 9],
    [272, 159, 8],
    [237, 150, 9],
    [206, 146, 14],
  ]) {
    p.r(x, y, w, 190 - y, '#262557')
    p.r(x, y, 2, 180 - y, '#605490')
    for (let a = 0; a < w * 2; a++) {
      let t = Math.floor(a * 0.34)
      p.r(x + w / 2 - t, y - w * 2 + a, 1 + 2 * t, 1, '#24224e')
    }
    p.r(x + w / 2, y - w * 2 - 8, 1, 12, '#272556')
    p.r(x + w / 2 + 1, y - w * 2 - 8, 7, 3, '#b94555')
    for (let j = y + 2; j < 169; j += 7)
      for (let l = x + 2; l < x + w - 1; l += 4) if (n(3)) p.r(l, j, 1, 3, '#ffc575')
  }
  p.r(0, 188, 480, 82, '#263361')
  for (let i = 0; i < 720; i++) {
    const x = n(480),
      y = n(65) + 188
    p.r(x, y, 1 + n(12), 1, Math.abs(x - 320) < n(44) ? '#ffbe8d99' : '#7795c644')
  }
  for (let i = 0; i < 92; i++) {
    let x = 385 + n(140),
      h = 50 + n(99) + Math.max(0, x - 430)
    pine(p, x, 246, h, '#141b3b')
  }
  for (let i = 0; i < 96; i++) {
    const x = n(300)
    pine(p, x, 286, 32 + n(63) + Math.max(0, 200 - x) * 0.48, '#10162e')
  }
  for (let x = 270; x < 480; x++) {
    let y = Math.round(215 + 4 * Math.sin(x * 0.05) + n(3))
    if (x < 303) y += (303 - x) * 1.3
    p.r(x, y, 1, 72, '#0b1226')
    p.r(x, y - n(4), 1, 5, '#315577')
    p.r(x, y - 2 - n(4), 1, n(3) + 1, '#f5a666')
    if (n(5) == 0) p.r(x, y + 4, 2, n(22), '#171e39')
    if (n(9) == 0) {
      p.r(x, y - 9, 1, 7, '#57a28b')
      p.star(x, y - 9, 1, '#ffb652')
    }
  }
  //旅者，披风被星港的风吹起
  const ink = '#0d1124'
  p.stamp(
    333,
    164,
    [
      '.......ggg......',
      '.....ggoooog....',
      '....gooooooog...',
      '...gooooooooog..',
      '..goooiiiiiioog.',
      '..gooiiaaaaiiog.',
      '..goiiaaaaaiiog.',
      '.ggoiiaaaiiiioog',
      '.gooiiiiiiiiooog',
      '..goooorrrroog..',
      '...rrrttttrrr...',
      '...giioooooiig..',
      '..giiobbbboiig..',
      '..giibobbbboiig.',
      '.giioobbbbooiig.',
      '.giiobbbbbooiig.',
      '..goiiiiiiiioog.',
      '...gooiiiiooog..',
      '...giii..iiio...',
      '...giii..iiii...',
      '..ggiii..iiiii..',
    ],
    { g: '#ffd592', o: '#324367', a: '#5886aa', b: '#1c2347', i: ink, r: '#cb344a', t: '#ff7847' },
    2.5,
  )
  for (let i = 0; i < 52; i++) {
    let y = 188 + Math.sin(i * 0.12) * 4 - i * 0.3
    p.r(358 + i, y, 1, 7 - i / 9, '#c1264c')
    p.r(358 + i, y, 1, 2, '#ff7847')
  }
  p.line(340, 195, 321, 214, '#8197af', 3)
  p.line(339, 194, 320, 213, '#fff2bf')
  p.line(331, 194, 339, 202, '#eca952', 2)
  const shade = p.g.createLinearGradient(0, 0, 300, 0)
  shade.addColorStop(0, '#080f26eb')
  shade.addColorStop(0.56, '#0e1435b0')
  shade.addColorStop(1, '#151b3900')
  p.g.fillStyle = shade
  p.g.fillRect(0, 0, 310, 270)
  return p.g.canvas
}
function pine(p: Pen, x: number, y: number, h: number, c: string) {
  p.r(x, y - h, 2, h, c)
  for (let i = 0; i < h; i += 2) {
    let w = Math.floor((i / h) * h * 0.19 * (0.5 + (i % 14) / 22))
    p.r(x - w, y - h + i, w * 2, 2, c)
  }
}
export function skyMotion(p: Pen, t: number) {
  const pulse = Math.sin(t * 2)
  p.glow(344, 78, 16 + pulse * 5, '#ffdda599')
  p.star(344, 78, Math.round(4 + pulse), '#fffcea')
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + ((t * 0.16 + i * 0.46) % Math.PI)
    p.star(344 + 64 * Math.cos(a), 81 + 64 * Math.sin(a), 1, '#fff3b7')
  }
  for (let i = 0; i < 23; i++)
    p.r(285 + ((i * 13) % 62) + Math.sin(t + i) * 4, 189 + ((i * 11) % 21), 4, 1, '#ffd99f99')
  for (let i = 0; i < 54; i++) {
    const x = (i * 211 + t * 6) % 480,
      y = 267 - ((i * 173 + t * (5 + (i % 8))) % 270)
    p.r(x, y, i % 4 ? 1 : 2, 1, i % 2 ? '#ffda91' : '#ecfdff')
    if (i % 5 == 0) p.glow(x, y, 6, '#ffd06188')
  }
  for (let i = 0; i < 3; i++) {
    let x = 430 - ((t * 44 + 90 * i) % 280),
      y = 5 + (430 - x) * 0.28 + i * 10
    p.line(x, y, x + 26, y - 7, '#9adeff77')
    p.line(x, y, x + 8, y - 2, '#defaff')
    p.star(x, y, 1)
  }
}
