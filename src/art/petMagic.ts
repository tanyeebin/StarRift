import type { Arena } from '../systems/arena'
import { petFrame } from '../systems/companions'
import { companion } from './guild'
import type { Pen } from './pixel'
import { store } from '../systems/save'

const { sin, cos, PI } = Math
const tau = 2 * PI
function arc(
  p: Pen,
  x: number,
  y: number,
  r: number,
  h: number,
  from: number,
  length: number,
  color: string,
) {
  const steps = Math.ceil(Math.abs(length) * r)
  for (let j = 0; j <= steps; j++) {
    const a = from + (length * j) / (steps || 1)
    p.r(x + r * cos(a), y + h * sin(a), 1, 1, color)
  }
}
function spark(p: Pen, x: number, y: number, c: string) {
  p.star(x, y, 2, c)
  p.r(x, y, 1, 1, '#fffef4')
}
export function petActor(p: Pen, a: Arena) {
  const f = a.friend,
    frame = petFrame(a),
    t = a.time
  // A phasing ghost can occupy the exact same tile as its target.
  const orbit = a.companion === 'ghost' && a.enemies.some((e) => Math.hypot(e.x - f.x, e.y - f.y) < e.r + 8)
  companion(
    p,
    a.companion,
    f.x + (orbit ? 17 * cos(t * 5) : 0),
    f.y + (orbit ? 15 + 6 * sin(t * 5) : 0),
    frame,
    a.petFacing,
  )
  if (frame >= 36) {
    const y = f.y - 26 - 5 * sin((t - a.petJoy) * PI)
    p.stamp(f.x - 3, y, ['.rr.rr.', 'rwwrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'], {
      r: '#ff5178',
      w: '#fff9cc',
    })
  } else if (frame >= 28) {
    for (let i = 0; i < 2; i++) {
      const d = (a.petRest * 0.7 + i * 0.5) % 1
      p.stamp(f.x + 5 + d * 6, f.y - 16 - d * 12, ['xxx', '..x', '.x.', 'x..', 'xxx'], {
        x: d > 0.7 ? '#99bbd5' : '#fffcea',
      })
    }
  }
}
export function petMagic(p: Pen, a: Arena) {
  const id = a.companion,
    t = a.time,
    f = a.friend,
    q = a.p
  if (!id) return
  const u = (t - a.petAction) / 0.8,
    reduced = store.data.settings.reduce
  if (id === 'eye' && a.mark && a.mark.hp > 0) {
    const x = a.mark.x,
      y = a.mark.y - a.mark.r - 11
    arc(p, x, y, 6, 3, 0, tau, '#ff8cf4')
    p.oval(x, y, 1, 2, '#ffe6ac')
    for (const d of [-1, 1]) p.r(x + d * (8 + sin(t * 6)), y - 1, 1, 3, '#fabfff')
  }
  if (u < 0 || u >= 1) return
  const x = f.x,
    y = f.y - 10,
    X = a.petTarget.x,
    Y = a.petTarget.y - 6,
    ox = a.petOrigin.x,
    oy = a.petOrigin.y - 7
  const k = sin(PI * u),
    ang = tau * u
  const tone: Record<string, string> = {
    ginger: '#ffcd4c',
    shiba: '#ff9c36',
    owl: '#98beff',
    fire: '#ff7122',
    fox: '#fa93ff',
    bat: '#ff316b',
    ghost: '#73ebff',
    rabbit: '#ffacd7',
    rock: '#ffcd79',
    ice: '#96f9ff',
    eye: '#e979ff',
    phoenix: '#ffb721',
  }
  const color = tone[id] || '#ffcd4c'
  p.g.save()
  p.g.globalAlpha = Math.min(1, (1 - u) * 4) * (reduced ? 0.53 : 1)
  if (!reduced) p.glow(x, y, 12 + 10 * k, color + '61')
  const glints = (cx: number, cy: number, r: number, n: number) => {
    for (let i = 0; i < n; i++) {
      const a = ang * 0.32 + (i * tau) / n
      const v = r * (0.65 + 0.35 * sin(i * 7 + ang))
      spark(p, cx + cos(a) * v, cy + sin(a) * v, color)
    }
  }
  const beam = (v: number, dx: number, dy: number, h: number) => {
    let l = ox,
      m = oy
    for (let i = 1; i <= 32; i++) {
      const j = i / 32
      const b = ox + (dx - ox) * j,
        c = oy + (dy - oy) * j + sin(PI * j) * h * sin(v + j * 7)
      p.line(l, m, b, c, color + '77', 3)
      p.line(l + 1, m + 1, b + 1, c + 1, '#fff8e5')
      l = b
      m = c
    }
  }
  switch (id) {
    case 'ginger': {
      const top = Y - 23 * k
      const w = Math.abs(Math.round(4 * cos(ang * 2)))
      p.oval(X, top, w + 1, 6, '#ae5227')
      p.oval(X, top, w, 5, color)
      p.line(X, top - 3, X, top + 3, '#fffad6')
      arc(p, X, Y, 5 + 12 * u, 3 + 4 * u, 0, tau, color)
      glints(X, top, 15, 5)
      break
    }
    case 'shiba':
      for (let j = -1; j <= 1; j++) {
        const xx = X + j * 6
        for (let i = 0; i < 16; i++) {
          const b = i / 16
          const dx = xx + 14 * k - 23 * b,
            dy = Y - 15 + 25 * b + 3 * j
          p.r(dx, dy, 1 + 3 * sin(PI * b), 2, '#ff6c18')
          p.r(dx, dy, 1 + sin(PI * b), 1, '#fff6ae')
        }
      }
      glints(X, Y, 25 * u, 6)
      break
    case 'owl':
      for (let j = 0; j < 3; j++) {
        const v = Math.min(1, Math.max(0, u * 1.6 - 0.22 * j))
        const xx = x + (q.x - x) * v,
          yy = y + (q.y - y - 9) * v - 23 * sin(PI * v)
        arc(p, xx, yy, 5, 5, 0.3 * PI, 1.45 * PI, '#ffe68c')
        spark(p, xx + 3, yy - 2, '#88e4ff')
      }
      glints(q.x, q.y - 9, 16 * k, 5)
      break
    case 'fire':
      for (let j = -2; j <= 2; j++) {
        const b = ang + j * 1.7
        const dx = ox + 9 * a.petFacing + cos(b) * k * 12,
          dy = oy - 5 - 16 * u + 4 * sin(b)
        p.oval(dx, dy, 2, 3, '#ff5314')
        p.line(dx, dy, dx - 1, dy - 3, '#ffed81')
      }
      break
    case 'fox':
      for (let i = 0; i < 5; i++) {
        const b = (i * tau) / 5 + ang
        const xx = x + cos(b) * 21 * k,
          yy = y + sin(b) * 13 * k
        p.oval(xx, yy, 3, 4, '#ad38e3')
        p.oval(xx, yy, 2, 2, '#fff1ff')
        p.line(xx, yy - 2, xx + sin(b) * 4, yy - 7, '#ff83dc')
      }
      arc(p, x, y + 6, 21, 7, ang, PI * 1.7, color)
      break
    case 'bat':
      if (u < 0.68) beam(ang, X, Y, 6)
      for (let i = 0; i < 4; i++) {
        const v = (u + i * 0.25) % 1
        const xx = X + (q.x - X) * v,
          yy = Y + (q.y - Y - 8) * v - 14 * sin(v * PI)
        p.oval(xx, yy, 2, 3, '#b20f45')
        p.oval(xx, yy, 1, 2, '#ff516c')
        p.r(xx, yy - 1, 1, 1, '#fff')
      }
      if (u > 0.45) p.star(q.x, q.y - 12 - 16 * u, 3, '#77ffb7')
      break
    case 'ghost':
      for (let i = 0; i < 3; i++) {
        const b = (i * tau) / 3 + ang
        arc(p, X, Y, 6 + 16 * u, 5 + 9 * u, b, 1.6, color)
        const xx = X + cos(b) * (6 + 16 * u),
          yy = Y + sin(b) * (5 + 9 * u)
        p.oval(xx, yy, 3, 3, '#68d7ff')
        p.oval(xx, yy, 2, 2, '#edffff')
        p.r(xx - 1, yy, 1, 1, '#18406e')
        p.r(xx + 1, yy, 1, 1, '#18406e')
      }
      break
    case 'rabbit':
      for (let i = 0; i < 5; i++) {
        const v = (u + i * 0.2) % 1
        const xx = X + (q.x - X) * v,
          yy = Y + (q.y - Y) * v - 5 + sin(v * 8) * 5
        arc(p, xx, yy, 3 + 6 * v, 6 + 6 * v, PI * 0.5, PI, color)
        p.oval(xx, yy - 7, 1, 2, '#ffdbfa')
      }
      break
    case 'rock':
      for (let j = 0; j < 6; j++) {
        const b = (j * PI) / 3 + PI / 6
        const r = 10 + 8 * k
        const xx = q.x + cos(b) * r,
          yy = q.y - 8 + sin(b) * r
        p.line(xx, yy, q.x + cos(b + PI / 3) * r, q.y - 8 + sin(b + PI / 3) * r, color, 2)
        p.oval(xx, yy, 3, 3, '#69405a')
        p.oval(xx, yy, 2, 2, '#ecb95e')
        p.r(xx - 1, yy - 1, 2, 2, '#d3fff9')
      }
      glints(X, Y, 18 * u, 5)
      break
    case 'ice':
      if (u < 0.38) beam(ang, X, Y, 3)
      for (let j = -2; j <= 2; j++) {
        const xx = X + j * 7,
          yy = Y + 9,
          top = yy - (26 - Math.abs(j) * 4) * k
        p.line(xx - 2, yy, xx + j * 2, top, '#387bde', 3)
        p.line(xx, yy, xx + j * 2, top, '#99f9ff', 2)
        p.line(xx + 2, yy, xx + j * 2, top, '#f5ffff')
      }
      glints(X, Y, 24 * k, 7)
      break
    case 'eye':
      for (let i = 0; i < 4; i++) {
        const b = (i * PI) / 2 + ang,
          r = 27 - 14 * u
        arc(p, X, Y, r, r, b, 1, color)
        spark(p, X + r * cos(b), Y + r * sin(b), color)
      }
      if (u < 0.42) beam(ang, X, Y, 2)
      break
    case 'phoenix':
      for (const side of [-1, 1])
        for (let j = 0; j < 7; j++) {
          const xx = q.x + side * (9 + (20 - j * 2) * k),
            yy = q.y - 7 + (j * 4 - 25) * k
          p.line(q.x + side * 7, q.y - 6, xx, yy, '#ee5716', 3)
          p.line(q.x + side * 8, q.y - 7, xx, yy, '#ffda55', 2)
          p.line(xx, yy, xx + side * 3, yy - 5, '#fff7c5')
        }
      arc(p, q.x, q.y - 26, 10, 3, 0, tau, '#fff099')
      glints(q.x, q.y - 9, 29, 8)
  }
  p.g.restore()
}
