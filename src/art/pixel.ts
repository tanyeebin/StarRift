export type Ctx = CanvasRenderingContext2D
export function layer(w = 480, h = 270) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')!
  g.imageSmoothingEnabled = false
  return g
}
export class Pen {
  constructor(public g: Ctx) {}
  r(x: number, y: number, w: number, h: number, c: string) {
    this.g.fillStyle = c
    this.g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
  }
  oval(x: number, y: number, a: number, b: number, c: string) {
    for (let j = -b; j <= b; j++) {
      const l = Math.floor(a * Math.sqrt(1 - (j / b) ** 2))
      this.r(x - l, y + j, 2 * l + 1, 1, c)
    }
  }
  glow(x: number, y: number, s: number, c: string) {
    const f = this.g.createRadialGradient(x, y, 0, x, y, s)
    f.addColorStop(0, c)
    f.addColorStop(1, c.slice(0, 7) + '00')
    this.g.fillStyle = f
    this.g.fillRect(x - s, y - s, s * 2, s * 2)
  }
  line(x: number, y: number, u: number, v: number, c: string, w = 1) {
    const l = Math.max(1, Math.ceil(Math.hypot(u - x, v - y)))
    for (let i = 0; i <= l; i++) this.r(x + ((u - x) * i) / l, y + ((v - y) * i) / l, w, w, c)
  }
  star(x: number, y: number, s: number, c = '#fffac0') {
    this.r(x - s, y, 2 * s + 1, 1, c)
    this.r(x, y - s - 1, 1, s * 2 + 3, c)
    if (s > 2) this.r(x - 1, y - 1, 3, 3, c)
  }
  stamp(x: number, y: number, rows: string[], colors: Record<string, string>, scale = 1) {
    rows.forEach((row, j) =>
      [...row].forEach((ch, i) => {
        if (colors[ch]) this.r(x + i * scale, y + j * scale, scale, scale, colors[ch])
      }),
    )
  }
}
