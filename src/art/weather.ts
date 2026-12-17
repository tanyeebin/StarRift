import type { Pen } from './pixel'
// World-space scenery only. No combat random draws or screen-wide flashes.
export function weather(p: Pen, k: number, t: number) {
  const { sin, cos } = Math
  const g = p.g
  g.save()
  g.beginPath()
  g.rect(54, 29, 372, 211)
  g.clip()
  for (let i = 0; i < 54; i++) {
    const u = t * (0.55 + (i % 6) * 0.13),
      a = i * 71 + u,
      f = (i * 113 + u * (k === 8 ? 100 : 17)) % 216,
      x = 60 + ((i * 137 + u * (k === 2 ? 52 : 3)) % 358) + 7 * sin(a),
      y = 28 + f,
      h = 244 - f
    g.globalAlpha = x < 92 || x > 388 || f < 28 || f > 181 ? 0.79 : 0.39
    switch (k) {
      case 9:
        if (i % 3 === 0) p.star(x, h, 1, '#ffef93')
        else p.line(x, y, x + 3 * cos(a), y + 3, '#fffbd6', 2)
        break
      case 10:
        p.r(x, h, 2, 3, '#ff6546')
        p.r(x, h, 1, 1, '#ffdf66')
        if (i % 5 === 0) p.glow(x, h, 9, '#ff4d46aa')
        break
      case 0:
        if (i % 3 === 0) {
          p.line(x, y, x + 3 * cos(a), y + 2, '#d0bc4f', 2)
          p.r(x, y, 2, 1, '#eaff8a')
        } else if (sin(a) > 0) {
          p.glow(x, h, 6, '#cfff4499')
          p.r(x, h, 1, 1, '#f6ffa7')
        }
        break
      case 1:
        if (i % 2) {
          p.oval(x, h, 2, 2, '#70eeff66')
          p.r(x - 1, h - 1, 1, 1, '#eeffff')
          p.r(x, h + 2, 2, 1, '#89efff')
        } else for (let j = 0; j < 23; j++) p.r(x + j, y + 2 * sin(a + j * 0.22), 1, 1, '#99faff66')
        break
      case 2:
        p.r(x, y, 1 + (i % 6), 1, '#ffda86')
        if (i % 8 === 0) p.line(x - 14, y - 2, x - 2, y, '#fff5be70')
        break
      case 3:
        if (i % 4 === 0) {
          p.r(x, y, 1, 4, '#75cbff')
          p.oval(x, 218, Math.floor(f % 7) + 1, 1, '#98ecff55')
        } else if (sin(a * 2) > 0.85) p.star(x, h, 1, '#c8a3ff')
        break
      case 4:
        p.oval(x, y, 9 + (i % 16), 2, '#b2ff8c10')
        if (i % 3 === 0) {
          p.r(x, h, 2, 2, '#aef187')
          p.r(x, h + 2, 1, 3, '#82f09a55')
        }
        break
      case 5:
        if (i % 3 === 0) {
          const X = i % 2 ? 72 : 406,
            Y = 35 + ((i * 41) % 194)
          p.r(X, Y, 3, 1, sin(a) > 0 ? '#ffba4e' : '#69ffff')
          p.r(X + (i % 2 ? 1 : -1) * ((u * 32) % 22), Y, 2, 1, '#ffda6f')
        } else p.oval(x, h, 4, 2, '#c6ecff15')
        break
      case 6:
        p.r(x, h, 1, 3, '#ff6025')
        p.r(x, h, 1, 1, '#ffef84')
        if (i % 4 === 0) p.glow(x, h, 6, '#ff681f99')
        break
      case 7:
        if (i % 6 === 0) p.star(x, y, 1, '#eaffff')
        else p.r(x, y, 1 + (i % 2), 1, '#cbf5ff')
        break
      case 8:
        p.line(x, y, x - 2, y + 4, '#afc8ff99')
        break
    }
  }
  if (k === 8 && t % 6 < 0.32) {
    const x = Math.floor(t / 6) % 2 ? 66 : 412
    g.globalAlpha = 0.68 * (1 - (t % 6) / 0.32)
    for (let j = 0; j < 11; j++) {
      const X = (l: number) => x + 9 * sin(l * 14 + Math.floor(t * 10))
      p.line(X(j), 32 + j * 17, X(j + 1), 49 + j * 17, '#b3aaff', 2)
      p.line(X(j), 32 + j * 17, X(j + 1), 49 + j * 17, '#ffffff')
    }
  }
  g.restore()
}
export function tile(p: Pen, k: number, t: number, x: number, y: number, w: number, h: number) {
  const phase = t % 3.5,
    storm = k === 8,
    ice = k === 7
  const edge = ice
    ? '#abfaff'
    : !storm
      ? '#ffa54a'
      : phase < 0.5
        ? '#ffc353'
        : phase < 2.4
          ? '#edeaff'
          : '#736aa1'
  p.r(x, y, w, h, edge)
  p.r(
    x + 1,
    y + 1,
    w - 2,
    h - 2,
    ice ? '#4286af' : storm ? (phase >= 2.4 ? '#282448' : '#553892') : '#922634',
  )
  const g = p.g
  g.save()
  g.beginPath()
  g.rect(x + 1, y + 1, w - 2, h - 2)
  g.clip()
  if (!storm && !ice) {
    for (let j = 1; j < h; j += 2)
      for (let i = 1; i < w; i += 2) {
        const v = Math.sin(i * 0.41 + t * 2) + Math.cos(j * 0.48 + t) + Math.sin((i + j) * 0.27 - t * 2)
        p.r(
          x + i,
          y + j,
          2,
          2,
          v > 1.6 ? '#4f2435' : v > 1 ? '#98273a' : v > 0 ? '#df4324' : v > -0.85 ? '#ff8223' : '#ffda60',
        )
      }
    for (let i = 0; i < 5; i++) {
      const u = x + 5 + ((i * 17) % 23),
        v = y + 4 + ((i * 11) % 21)
      p.oval(u, v, 3, 2, '#612438')
      p.r(u - 2, v - 2, 4, 1, '#ec6134')
      p.r(u, v - 4 - ((t * 13 + i) % 7), 1, 2, '#ffeb7c')
    }
  } else if (ice) {
    for (let i = -h; i < w; i++) {
      const v = (i + Math.floor(t * 4) + 64) % 19
      p.line(x + i, y, x + i + h, y + h, v < 2 ? '#d0fcff' : v < 6 ? '#80d6ed' : '#569cd4')
    }
    for (let i = 0; i < 7; i++) {
      const u = x + ((i * 13) % w),
        v = y + ((i * 17) % h)
      p.line(u, v, u + 4, v - 6, '#e2ffff')
      p.line(u + 4, v - 6, u + 9, v - 7, '#aaf6ff')
      if (Math.sin(t * 3 + i) > 0.84) p.star(u, v, 2)
    }
  } else {
    for (let s = 0; s < 4; s++) {
      g.save()
      g.translate(x + w / 2, y + h / 2)
      g.rotate((s * Math.PI) / 2)
      p.line(0, -13, 13, 0, edge)
      p.r(-1, -14, 3, 3, edge)
      if (phase < 2.4) {
        const d = phase < 0.5 ? 13 - 22 * phase : 6 + 3 * Math.sin(t * 27 + s)
        p.line(0, -13, d, -7, edge)
        p.line(d, -7, 0, 0, edge)
      }
      g.restore()
    }
    if (phase < 2.4) p.star(x + w / 2, y + h / 2, 3, edge)
  }
  g.restore()
}
