import { layer, type Ctx } from './pixel'
import type { Stance } from '../systems/performance'

// Neck, front shoulder and rear attachment. Coordinates refer to the costume master,
// including the long weapons and appendages that extend beyond the torso.
const pins = [
  [48, 21, 53, 29, 36, 29],
  [48, 21, 54, 29, 33, 31],
  [41, 24, 49, 33, 32, 32],
  [45, 24, 51, 32, 31, 30],
  [45, 20, 54, 27, 34, 29],
  [49, 23, 55, 32, 34, 35],
  [47, 22, 55, 29, 30, 35],
  [47, 23, 55, 30, 31, 31],
  [43, 26, 54, 32, 30, 34],
  [44, 26, 50, 32, 30, 38],
  [43, 22, 51, 30, 31, 31],
  [],
  [47, 33, 52, 39, 29, 42],
  [43, 34, 48, 40, 31, 42],
  [50, 42, 51, 51, 34, 48],
  [40, 61, 50, 58, 29, 60],
  [40, 36, 47, 44, 29, 45],
  [50, 48, 48, 54, 31, 51],
  [43, 34, 50, 40, 30, 42],
  [42, 35, 50, 42, 30, 42],
  [42, 44, 48, 54, 32, 54],
  [40, 48, 49, 54, 31, 54],
  [37, 40, 43, 45, 29, 45],
  [50, 51, 50, 56, 32, 53],
  [44, 43, 53, 49, 30, 47],
  [40, 38, 46, 44, 31, 47],
  [51, 53, 50, 59, 33, 52],
  [42, 34, 51, 39, 29, 40],
  [41, 36, 47, 42, 32, 45],
  [41, 46, 51, 47, 32, 48],
  [40, 40, 51, 46, 29, 44],
  [42, 39, 50, 45, 31, 44],
  [48, 49, 50, 53, 34, 52],
  [39, 50, 48, 54, 32, 55],
  [40, 45, 47, 51, 31, 53],
  [48, 42, 50, 51, 30, 48],
  [41, 33, 49, 37, 31, 37],
  [40, 35, 48, 42, 31, 42],
  [49, 50, 49, 56, 33, 51],
  [41, 43, 48, 47, 32, 47],
  [38, 40, 47, 43, 31, 43],
  [48, 47, 49, 54, 31, 50],
  [41, 40, 49, 46, 30, 44],
  [42, 43, 49, 47, 31, 47],
  [44, 45, 51, 51, 30, 49],
  [40, 40, 49, 46, 30, 46],
  [39, 46, 47, 51, 31, 51],
  [43, 41, 51, 48, 32, 50],
  [45, 36, 51, 43, 32, 43],
  [41, 35, 49, 41, 32, 42],
  [40, 41, 49, 49, 30, 50],
  [43, 43, 49, 48, 32, 50],
]
type Part = { image: HTMLCanvasElement; x: number; y: number }
type Rig = { parts: Part[]; hip: number }
const rigs = new Map<number, Rig>()
const flyers = new Set([14, 17, 20, 23, 26, 29, 32, 35, 38, 41, 44])
// One rigid cut per joint. Keep an underlap around the sockets to hide seams.
// Extract in local coordinates. Mirroring happens after rasterization.
function build(page: HTMLImageElement, id: number): Rig {
  const src = layer(80, 80)
  src.drawImage(page, (id % 4) * 320, Math.floor(id / 4) * 80, 80, 80, 0, 0, 80, 80)
  const pixels = src.getImageData(0, 0, 80, 80)
  // Mask isolated edge noise and group nearby tones before separating animation layers.
  const raw = pixels.data.slice()
  for (let i = 0; i < 6400; i++) {
    const at = i * 4,
      alpha = raw[at + 3]
    if (alpha < 100) {
      pixels.data.fill(0, at, at + 4)
      continue
    }
    const near = [at - 320, at + 320, at - 4, at + 4].filter((k) => raw[k + 3] >= 100)
    if (near.length < 4) {
      pixels.data.set([32, 17, 45, 255], at)
      continue
    }
    const intensity = (n: number) => (raw[n] + raw[n + 1] * 2 + raw[n + 2]) / 4
    const l = intensity(at)
    const group = near.filter((k) => Math.abs(intensity(k) - l) < 42)
    for (let ch = 0; ch < 3; ch++) {
      const v = (raw[at + ch] * 2 + group.reduce((sum, k) => sum + raw[k + ch], 0)) / (2 + group.length)
      pixels.data[at + ch] = Math.round((v + (v - 110) * 0.12) / 20) * 20
    }
    pixels.data[at + 3] = 255
  }
  let top = 0
  while (top < 6400 && !pixels.data[top * 4 + 3]) top++
  const y = Math.floor(top / 80),
    neck = y + Math.round((78 - y) * 0.31)
  const [nx, ny, fx, fy, bx, by] = pins[id] ?? [42, neck, 50, neck + 6, 30, neck + 5]
  const hip = Math.floor((ny + 78) * 0.5) + 2
  const face = flyers.has(id)
  const joints = [
    [40, hip],
    [bx, by],
    [nx, ny],
    [fx, fy],
    [37, hip],
    [44, hip],
  ]
  const parts = joints.map(([x, y]) => ({ image: layer(80, 80).canvas, x, y }))
  const maps = parts.map(() => new ImageData(80, 80))
  const data = new Uint32Array(pixels.data.buffer),
    out = maps.map((m) => new Uint32Array(m.data.buffer))
  for (let i = 0; i < 6400; i++) {
    if (!data[i]) continue
    const x = i % 80,
      y = Math.floor(i / 80)
    const head = face ? Math.max(nx - x, y - ny - 2) : Math.max(Math.abs(x - nx) - 11, y - ny)
    const rear = x - bx + Math.max(0, y - by - 5) * 0.12
    const cutoff = hip + (id === 12 || id === 15 || id === 30 ? 8 : 0)
    const leading = Math.max(fx - x, face ? fy - y : Math.min(fy - 6 - y, fx + 6 - x), y - cutoff)
    if (head <= 1) out[2][i] = data[i]
    if (rear <= 1 && head > 0) out[1][i] = data[i]
    if (leading <= 1 && head > 0) out[3][i] = data[i]
    if (head < -3 || rear < -4 || leading < -4) continue
    if (y < hip + 4) out[0][i] = data[i]
    if (y >= hip - 1) out[x < 41 ? 4 : 5][i] = data[i]
  }
  parts.forEach((part, i) => part.image.getContext('2d')!.putImageData(maps[i], 0, 0))
  return { parts, hip }
}
const rad = Math.PI / 180
function bone(g: Ctx, part: Part, angle: number, dx = 0, dy = 0) {
  g.save()
  g.translate(part.x + dx, part.y + dy)
  g.rotate(angle * rad)
  g.drawImage(part.image, -part.x, -part.y)
  g.restore()
}
// Rasterize each discrete pose once at native pixel resolution. 384 frames
// cap canvas memory even on long sessions with frequent weapon swaps.
const cels = new Map<string, HTMLCanvasElement>()
export function body(g: Ctx, page: HTMLImageElement, id: number, size: number, s: Stance) {
  const key = [id, s.lean, s.rise, s.stride, s.arm, s.mantle, s.nod]
    .map((v) => Math.round(v * 10))
    .join('/')
  const side = size + 32
  let frame = cels.get(key)
  if (!frame) {
    if (cels.size >= 384) {
      const oldest = cels.keys().next().value!
      frame = cels.get(oldest)!
      cels.delete(oldest)
      if (frame.width !== side) frame.width = frame.height = side
    } else frame = layer(side, side).canvas
    const buffer = frame.getContext('2d')!
    buffer.imageSmoothingEnabled = false
    buffer.clearRect(0, 0, side, side)
    buffer.save()
    buffer.translate(side / 2, side / 2)
    paint(buffer, page, id, size, s)
    buffer.restore()
    cels.set(key, frame)
  }
  g.drawImage(frame, -side / 2, -side / 2)
}
function paint(g: Ctx, page: HTMLImageElement, id: number, size: number, s: Stance) {
  const rig = rigs.get(id) ?? build(page, id)
  rigs.set(id, rig)
  const { parts, hip } = rig
  const wing = flyers.has(id)
  const small = id >= 52 && id < 156
  const bend = Math.min(17, Math.max(-17, s.lean))
  g.save()
  g.scale(size / 80, size / 80)
  g.translate(-40, -40)
  const lift = Math.min(9, Math.max(-7, s.rise))
  g.translate(0, -lift)
  bone(g, parts[4], s.stride * 0.61)
  bone(g, parts[5], -s.stride * 0.7)
  g.translate(40, hip)
  g.rotate(rad * bend)
  g.translate(-40, -hip)
  bone(g, parts[1], s.mantle * (wing ? 1 : 0.57))
  bone(g, parts[0], 0)
  bone(g, parts[2], s.nod * (wing ? 1.32 : 0.82))
  bone(g, parts[3], s.arm * (wing ? 0.48 : small ? 0.61 : 0.7))
  g.restore()
}
