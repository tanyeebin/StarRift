import { Pen, layer } from './pixel'
const suits: Record<string, string> = {
  knight: '235291 78c6ff 363965 d32d40',
  elf: '176352 7ee264 edb14f 79df9b',
  sage: '492d83 b68cff db9eca 6edaff',
  angel: '96afdd fff6dc f4c671 77eeff',
  demon: '751734 e03549 432339 ff763e',
  hunter: '31514a 76a283 74383c ffad52',
  berserker: '8c3132 ff8847 bf3822 ffd74a',
  guard: '324469 7ea3b7 424360 5fead7',
  werewolf: '424264 aca9d8 63668f 91edff',
  vampire: '401945 b31e4a e2d8f9 ff354f',
  weapon_master: '24618a 55ded5 2b3e6c ef7250',
  dealer: '45226c 9555ca 27183e 7ffff4',
}
const cache = new Map<string, string>()
export function figure(id: string) {
  if (cache.has(id)) return cache.get(id)!
  const p = new Pen(layer(112, 196))
  const [coat, trim, hair, gem] = suits[id].split(' ').map((v) => '#' + v),
    ink = '#100e25',
    shade = '#221a37',
    gold = '#eba557',
    bright = '#fff4be',
    skin = '#ffc796',
    rose = '#a65656'
  const lady = ['sage', 'angel', 'vampire', 'elf', 'demon'].includes(id),
    hood = id === 'dealer' || id === 'hunter',
    wide = lady ? 17 : id === 'guard' ? 28 : 23
  // scanline fill preserves crisp stair steps on the hem and lapels
  function poly(c: string, ...v: number[]) {
    const h = v.filter((_, i) => i % 2)
    for (let y = Math.min(...h); y < Math.max(...h); y++) {
      const xs: number[] = []
      for (let i = 0; i < v.length; i += 2) {
        const j = (i + 2) % v.length
        if (v[i + 1] > y !== v[j + 1] > y)
          xs.push(Math.round(v[i] + ((y - v[i + 1]) * (v[j] - v[i])) / (v[j + 1] - v[i + 1])))
      }
      xs.sort((a, b) => a - b)
      for (let i = 0; i < xs.length; i += 2) p.r(xs[i], y, xs[i + 1] - xs[i] + 1, 1, c)
    }
  }
  const mark = (x: number, y: number, c = gem) => {
    poly(ink, x, y - 7, x + 5, y, x, y + 7, x - 5, y)
    poly(c, x, y - 5, x + 3, y, x, y + 5, x - 3, y)
    p.r(x - 1, y - 2, 2, 2, bright)
  }
  p.oval(56, 186, 42, 6, '#06081ba1')
  for (const s of [-1, 1]) {
    const X = (v: number) => 56 + s * v
    if (id === 'angel' || id === 'demon')
      for (let j = 0; j < 7; j++) {
        const y = 6 + j * 14
        poly(id === 'angel' ? '#95bbd6' : '#631734', X(12), 71, X(54), y, X(48), y + 25, X(13), 105)
        poly(trim, X(18), 76, X(53), y, X(45), y + 19)
      }
    const tail = s < 0 ? 151 : 174
    poly(ink, X(16), 51, X(35), 85, X(54), tail, X(31), tail - 9, X(4), 169, 56, 52)
    poly(coat, X(20), 63, X(31), 89, X(51), tail - 4, X(5), 142)
    poly(shade, X(16), 62, X(44), tail - 10, X(20), 146)
    p.line(X(30), 92, X(49), tail - 6, gold)
    if (lady) {
      for (let j = 0; j < 4; j++) {
        const stop = (id === 'elf' ? 86 : 120) - j * 11
        poly(hair, X(8), 23, X(16), 29, X(24 + j * 3), stop - 10, X(35), stop, X(13), stop - 8)
        p.line(X(10 + j), 34, X(17 + j * 3), stop - 12, '#592f5444', 2)
      }
    }
    const ankle = X(s < 0 ? 19 : 12),
      knee = X(s < 0 ? 15 : 10)
    p.line(X(10) - 8, 99, knee - 8, 141, ink, 17)
    p.line(X(10) - 6, 101, knee - 6, 138, lady ? '#6a4160' : shade, 13)
    p.line(knee - 7, 136, ankle - 7, 174, ink, 15)
    p.line(knee - 5, 137, ankle - 5, 173, coat, 9)
    p.line(knee - 4, 143, ankle - 4, 168, trim, 2)
    p.r(ankle - 7, 171, 15, 14, ink)
    p.r(ankle - 7 + (s < 0 ? -6 : 0), 179, 21, 7, ink)
    p.r(ankle - 6 + (s < 0 ? -6 : 0), 180, 18, 2, coat)
    p.r(ankle - 6, 170, 12, 2, gold)
    mark(knee, 138, trim)
    const shoulder = X(wide),
      hand = X(s < 0 ? 32 : 36),
      hy = s < 0 ? 105 : 91
    p.line(shoulder - 7, 57, hand - 7, hy, ink, 15)
    p.line(shoulder - 5, 58, hand - 5, hy, coat, 11)
    p.line(shoulder - 4, 66, hand - 4, hy - 4, trim, 3)
    for (let j = 0; j < 3; j++)
      p.line(hand - 6, hy - 7 + j * 5, hand + 6, hy - 10 + j * 5, j === 1 ? trim : gold, 2)
    p.oval(hand, hy + 8, 6, 7, ink)
    p.oval(hand, hy + 7, 4, 5, rose)
    for (let j = 0; j < 3; j++) p.r(hand - 3, hy + 4 + j * 3, 6 - j, 2, skin)
  }
  poly(ink, 53, 42, 56 + wide, 54, 70, 89, 82, 119, 57, 111, 30, 127, 41, 88, 56 - wide, 54)
  poly(coat, 53, 44, 54 + wide, 55, 68, 89, 79, 115, 57, 108, 33, 122, 43, 88, 58 - wide, 55)
  poly(shade, 56, 52, 69, 72, 66, 91, 74, 110, 56, 105, 41, 114, 46, 81)
  for (const s of [-1, 1]) {
    const X = (v: number) => 56 + s * v
    poly(trim, X(15), 48, X(21), 55, X(10), 74, 56, 83, X(8), 64)
    p.line(X(18), 54, X(2), 82, gold, 2)
    p.line(X(5), 97, X(20), 113, gold)
    const x = X(wide)
    p.oval(x, 56, 10, 8, ink)
    p.oval(x, 54, 9, 7, coat)
    p.oval(x - 1, 52, 7, 4, trim)
    p.r(x - 5, 49, 7, 2, bright)
    p.line(x - 9, 59, x + 9, 59, gold, 2)
  }
  for (let j = 0; j < 4; j++) p.r(54, 69 + j * 5, 3, 2, gold)
  p.line(40, 92, 69, 86, ink, 6)
  p.line(41, 92, 69, 86, gold, 2)
  mark(59, 91)
  poly(rose, 48, 36, 63, 37, 63, 48, 56, 60, 48, 46)
  poly(skin, 48, 39, 61, 42, 60, 50, 56, 57, 50, 48)
  poly(coat, 30, 37, 57, 51, 81, 37, 72, 54, 53, 64, 38, 54)
  p.line(35, 41, 54, 57, trim, 2)
  p.line(54, 57, 77, 42, gold, 2)
  mark(54, 58)
  p.oval(56, 28, 16, 18, ink)
  poly(rose, 43, 21, 69, 19, 69, 39, 59, 47, 46, 40)
  poly(skin, 48, 20, 70, 22, 68, 39, 59, 46, 49, 39)
  if (hood) {
    poly(ink, 32, 51, 35, 23, 50, 6, 68, 10, 81, 35, 75, 50, 54, 44)
    poly(coat, 32, 49, 35, 23, 50, 6, 68, 10, 81, 35, 60, 22)
    poly(trim, 36, 34, 38, 22, 51, 8, 64, 11, 50, 13)
    p.line(33, 47, 59, 21, gold, 2)
    p.line(59, 21, 79, 34, gold, 2)
    mark(57, 16)
  } else {
    p.oval(55, 21, 16, 12, hair)
    for (let i = 0; i < 6; i++) {
      const x = 40 + i * 5,
        drop = 24 + ((i * 7 + id.length) % 10)
      poly(hair, x, 17, x + 7, 14, x + 4, drop - 2, x - 2, drop + 2)
      p.r(x, 18 + (i % 3), 4, 2, '#fffacb70')
    }
    poly(hair, 39, 23, 48, 19, 43, 42, 39, 36)
    if (!lady)
      for (let i = 0; i < 5; i++) poly(hair, 38 + i * 5, 20, 34 + i * 6, 5 + (i % 3) * 3, 51 + i * 4, 16)
    if (id === 'elf') poly(skin, 35, 28, 45, 32, 46, 39)
    if (id === 'werewolf' || id === 'demon')
      for (const x of [40, 69]) poly(ink, x, 22, x + (x < 50 ? -7 : 7), 3, x + 6, 19)
    if (id === 'angel') {
      p.oval(56, 6, 20, 4, gold)
      p.oval(56, 6, 17, 2, shade)
    }
    if (id === 'sage') {
      poly(coat, 23, 23, 41, 14, 54, 0, 79, 4, 66, 7, 74, 17, 92, 24)
      p.r(28, 21, 58, 2, gold)
      mark(63, 17)
    }
    if (id === 'vampire') mark(42, 20)
    if (id === 'guard' || id === 'knight' || id === 'weapon_master') {
      p.r(40, 22, 30, 4, coat)
      p.r(40, 22, 30, 1, gold)
      mark(56, 23)
    }
    p.r(56, 40, 5, 1, lady ? '#b54951' : rose)
  }
  if (id !== 'dealer')
    for (const x of [50, 63]) {
      p.line(x - 2, 29, x + 5, 30, ink, lady ? 1 : 2)
      p.r(x, 32, 5, lady ? 5 : 3, ink)
      p.r(x + 1, 33, 3, lady ? 4 : 2, gem)
      p.r(x + 1, 32, 1, 1, bright)
    }
  if (['sage', 'angel', 'vampire', 'dealer'].includes(id)) {
    p.line(91, 48, 99, 182, ink, 5)
    p.line(92, 48, 100, 181, gold, 2)
    p.oval(93, 46, 10, 12, gold)
    p.oval(93, 44, 9, 11, ink)
    mark(93, 44)
    p.star(93, 43, 2)
  } else if (id === 'elf' || id === 'hunter') {
    p.line(89, 58, 93, 154, bright)
    for (let i = 0; i < 96; i++) p.r(89 + Math.sin(i / 30) * 16 + i / 24, i + 58, 3, 2, gold)
  } else if (id === 'guard') {
    poly(ink, 3, 86, 44, 82, 42, 126, 24, 151, 4, 123)
    poly(coat, 6, 89, 41, 85, 39, 125, 24, 147, 7, 122)
    p.line(23, 87, 23, 144, trim, 3)
    mark(23, 111)
  } else {
    poly(ink, 85, 104, 99, 101, 106, 165, 102, 176)
    poly(trim, 88, 106, 97, 103, 104, 165, 102, 172)
    p.line(92, 108, 103, 167, bright, 2)
    p.line(80, 107, 103, 101, gold, 3)
    mark(92, 105)
  }
  // Individual regalia and silhouettes
  if (lady) {
    for (const sign of [-1, 1]) {
      const x = sign === 1 ? 70 : 43
      const tip = id === 'elf' ? 66 : id === 'vampire' ? 114 : 94
      poly(
        hair,
        x,
        25,
        x + sign * 6,
        35,
        x + sign * 4,
        56,
        x + sign * 13,
        tip - 8,
        x + sign * 4,
        tip,
        x + sign * 9,
        tip - 9,
        x - sign * 2,
        49,
      )
      p.line(x + sign * 2, 29, x + sign * 2, 47, '#fff6bf99')
      p.line(x + sign * 3, 54, x + sign * 9, tip - 10, '#ffedb055')
      p.r(x, 38, 2, 6, gold)
      p.r(x - 1, 42, 4, 3, gem)
    }
    p.r(51, 37, 4, 1, '#ec8b76')
    p.r(63, 37, 4, 1, '#ec8b76')
    if (id === 'angel' || id === 'sage' || id === 'vampire') {
      const h = id === 'sage' ? 168 : id === 'angel' ? 146 : 134
      for (let j = -3; j <= 3; j++) {
        const x = 55 + j * 4,
          tip = 55 + j * 11
        poly(j % 2 ? coat : trim, x, 97, x + 4, 96, tip + 9, h - 6, tip, h + 3 - Math.abs(j) * 3)
        p.line(tip, h + 2 - Math.abs(j) * 3, tip + 8, h - 6, gold)
        p.line(x + 2, 102, tip + 2, h - 8, '#26133977')
      }
      mark(56, 108)
    }
    if (id === 'elf') {
      poly(coat, 27, 36, 39, 14, 65, 8, 83, 3, 72, 21, 53, 19)
      p.line(28, 34, 54, 17, gold, 2)
      poly(trim, 40, 23, 28, 2, 35, 6, 43, 17)
      poly(skin, 25, 29, 44, 32, 44, 39)
      p.line(31, 32, 41, 35, rose)
      for (let j = 0; j < 7; j++) p.line(40 + j * 4, 79, 46 + j * 3, 85, gold)
    }
    if (id === 'demon') {
      for (const side of [-1, 1]) {
        const X = (n: number) => 56 + side * n
        poly(ink, X(10), 21, X(25), 16, X(19), 0, X(19), 12, X(12), 14)
        p.line(X(15), 17, X(22), 14, trim)
        p.line(X(22), 14, X(20), 6, gem)
      }
      poly(ink, 41, 62, 55, 74, 72, 60, 67, 86, 45, 90)
      for (let j = 0; j < 4; j++) p.line(48, 72 + j * 4, 65, 76 + j * 3, trim)
      mark(57, 81)
    }
    if (id === 'vampire')
      for (let j = 0; j < 6; j++) {
        p.oval(40 + Math.sin(j) * 5, 21 + Math.cos(j) * 4, 3, 4, trim)
        p.star(40, 21, 1, gold)
      }
  } else if (id === 'knight' || id === 'guard') {
    for (let j = 0; j < 3; j++) {
      const y = 59 + j * 8
      poly(ink, 37 + j * 2, y, 57, y + 6, 74 - j * 2, y, 70 - j, y + 9, 56, y + 15, 41 + j, y + 10)
      poly(trim, 38 + j * 2, y, 57, y + 6, 72 - j * 2, y, 69 - j, y + 6, 56, y + 11, 42 + j, y + 7)
      p.line(42 + j, y + 6, 55, y + 10, bright)
    }
    if (id === 'knight') {
      poly(gem, 42, 47, 10, 37, 4, 30, 29, 33, 54, 42, 74, 42, 55, 55)
      p.line(15, 36, 55, 50, '#ff7856', 2)
      mark(55, 64)
    } else {
      p.oval(56, 26, 17, 19, coat)
      p.oval(56, 22, 15, 14, trim)
      p.r(40, 26, 32, 9, ink)
      p.r(46, 30, 22, 2, gem)
      for (let j = 0; j < 5; j++) p.r(46 + j * 5, 29, 2, 14, coat)
      p.r(54, 9, 4, 28, gold)
      for (let i = 0; i < 3; i++) p.line(57, 9, 34, 2 + i * 3, gem, 3)
    }
  } else if (id === 'werewolf' || id === 'berserker') {
    for (let j = 0; j < 16; j++) {
      const x = 22 + j * 4,
        y = 41 + 12 * Math.sin(j * 0.21)
      poly(j % 2 ? shade : hair, x, y, x + 9, y + 4, x + 2, y + 13 + (j % 4) * 3)
      p.line(x + 2, y + 1, x + 4, y + 8, trim)
    }
    if (id === 'werewolf') {
      for (const x of [42, 69]) poly(hair, x - 8, 19, x - 6, 1, x + 6, 16)
      poly(hair, 43, 32, 55, 38, 68, 34, 65, 44, 55, 48, 45, 42)
      p.oval(57, 38, 4, 3, ink)
      for (let i = 0; i < 3; i++) p.line(21 + i * 4, 113, 10 + i * 4, 133, bright, 2)
    } else {
      p.line(45, 44, 55, 49, ink, 3)
      p.line(67, 40, 55, 49, ink, 3)
      p.line(61, 24, 65, 40, rose)
    }
  } else if (id === 'weapon_master') {
    for (let j = 0; j < 3; j++) {
      p.line(18 + j * 7, 109, 23 + j * 8, 143, ink, 4)
      p.line(19 + j * 7, 109, 24 + j * 8, 143, trim, 2)
    }
    p.line(26, 55, 69, 86, ink, 5)
    p.line(26, 55, 69, 86, gold)
    for (let j = 0; j < 5; j++) p.r(34 + j * 5, 60 + j * 4, 3, 6, trim)
  } else if (id === 'dealer' || id === 'hunter') {
    for (let j = 0; j < 17; j++) p.r(32 + j * 2, 54 + Math.sin(j * 0.18) * 12, 2, 2, gold)
    for (let j = 0; j < 4; j++) {
      p.r(34 + j * 7, 92 - j, 6, 10, ink)
      p.r(35 + j * 7, 93 - j, 4, 4, gold)
    }
  }
  const url = p.g.canvas.toDataURL()
  cache.set(id, url)
  return url
}
