// Native pixel rasterizer. Every cel starts clear, with no source image or transforms.
export type Dye = number[]
export const black = 0x19132a,
  white = 0xfff9db
export const gold = [0x51253a, 0xa45333, 0xec953c, 0xffd668, 0xfff6b4]
export const steel = [0x282145, 0x4b4a7b, 0x7b87b3, 0xbacfe3, 0xf5ffff]
export const skin = [0x6c2a38, 0xbc5141, 0xeb8c60, 0xffc58c, 0xffe0b2]
export function dye(c: number) {
  const channel = (v: number, n: number) => Math.round(v * (1 - n) + n * 255)
  const tint = (n: number) =>
    channel(c >> 16, n) * 65536 + channel((c >> 8) & 255, n) * 256 + channel(c & 255, n)
  const shade = (v: number) =>
    (((c >> 16) * v + 24) | 0) * 65536 +
    ((((c >> 8) & 255) * v + 13) | 0) * 256 +
    (((c & 255) * v + 32) | 0)
  return [shade(0.25), shade(0.55), c, tint(0.42), tint(0.82)]
}
export const { sin, cos, round, PI } = Math
export class Ink {
  data: Uint32Array
  constructor(
    readonly size: number,
    public scale = 1,
  ) {
    this.data = new Uint32Array(size * size)
  }
  dot(x: number, y: number, c: number) {
    const n = this.size
    x = round(x * this.scale) + n / 2
    y = round(y * this.scale) + n / 2
    if (x >= 0 && x < n && y >= 0 && y < n)
      this.data[x + y * n] = 0xff000000 | ((c & 255) << 16) | (c & 65280) | (c >> 16)
  }
  line(x: number, y: number, X: number, Y: number, c: number) {
    const n = Math.max(1, Math.ceil(this.scale * Math.max(Math.abs(x - X), Math.abs(y - Y))))
    for (let i = 0; i <= n; i++) this.dot(x + ((X - x) * i) / n, y + ((Y - y) * i) / n, c)
  }
  // Scan each contour once with hard edges, including narrow triangular tips.
  poly(c: number, ...v: number[]) {
    let lo = 100,
      hi = -100
    for (let i = 1; i < v.length; i += 2) {
      lo = Math.min(lo, v[i])
      hi = Math.max(hi, v[i])
    }
    for (let row = Math.ceil(lo * this.scale); row <= hi * this.scale; row++) {
      const y = row / this.scale
      const xs: number[] = []
      for (let i = 0, j = v.length - 2; i < v.length; j = i, i += 2) {
        const a = v[i + 1],
          b = v[j + 1]
        if (a > y !== b > y) xs.push(v[i] + ((y - a) * (v[j] - v[i])) / (b - a))
      }
      xs.sort((a, b) => a - b)
      for (let i = 0; i < xs.length; i += 2)
        for (let x = round(xs[i] * this.scale); x <= round(xs[i + 1] * this.scale); x++)
          this.dot(x / this.scale, y, c)
    }
  }
  oval(x: number, y: number, w: number, h: number, c: number) {
    for (let j = -Math.floor(h * this.scale); j <= h * this.scale; j++) {
      const dx = round(w * this.scale * Math.sqrt(1 - (j * j) / (h * h * this.scale * this.scale || 1)))
      for (let i = -dx; i <= dx; i++) this.dot(x + i / this.scale, y + j / this.scale, c)
    }
  }
  jewel(x: number, y: number, r: number, p: Dye) {
    this.poly(black, x - r - 1, y, x, y - r - 2, x + r + 1, y, x, y + r + 2)
    this.poly(p[1], x - r, y, x, y - r - 1, x + r, y, x, y + r + 1)
    this.poly(p[3], x - r, y, x, y - r - 1, x + r, y, x, y + 1)
    this.dot(x, y - 1, p[4])
  }
  // A line of changing thickness with a specular edge and a darker underside.
  stroke(x: number, y: number, X: number, Y: number, r: number, end: number, p: Dye) {
    const dx = X - x,
      dy = Y - y,
      n = Math.max(1, Math.hypot(dx, dy)),
      a = -dy / n,
      b = dx / n
    this.poly(
      p[1],
      x + a * r,
      y + b * r,
      X + a * end,
      Y + b * end,
      X - a * end,
      Y - b * end,
      x - a * r,
      y - b * r,
    )
    this.poly(
      p[2],
      x + a * r * 0.42,
      y + b * r * 0.42,
      X + a * end * 0.42,
      Y + b * end * 0.42,
      X - a * end,
      Y - b * end,
      x - a * r,
      y - b * r,
    )
    const sign = b > 0 ? -1 : 1
    this.line(
      x + a * r * sign * 0.64,
      y + b * r * sign * 0.64,
      X + a * end * sign * 0.64,
      Y + b * end * sign * 0.64,
      p[3],
    )
    this.line(x - a * r * sign, y - b * r * sign, X - a * end * sign, Y - b * end * sign, p[0])
  }
  // Quadratic taper, for individual locks of hair, feathers, ribbons and horns.
  tuft(x: number, y: number, mx: number, my: number, X: number, Y: number, r: number, p: Dye) {
    let px = x,
      py = y
    for (let i = 1; i <= 6; i++) {
      const t = i / 6,
        v = 1 - t,
        u = v * v * x + 2 * v * t * mx + t * t * X,
        w = v * v * y + 2 * v * t * my + t * t * Y
      this.stroke(px, py, u, w, (v + 1 / 6) * r, v * r, p)
      px = u
      py = w
    }
  }
  finish() {
    const n = this.size,
      d = this.data
    for (let i = n + 1; i < d.length - n - 1; i++)
      if (!d[i] && (d[i - n] | d[i + n] | d[i - 1] | d[i + 1]) >>> 24 === 255) d[i] = 0xfe2a1319
    return d
  }
}
