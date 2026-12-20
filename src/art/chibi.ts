import { decode } from './progress'
import { Ink, dye, steel, gold, skin, black } from './ink'
import { layer } from './pixel'
import type { Stance } from '../systems/performance'
const fabric = [
  0xc12337, 0x518333, 0x9957cb, 0xc3dbff, 0xb32047, 0x3a6840, 0xca3532, 0x199398, 0x555293, 0x9b164e,
  0x179db9, 0x425dc4, 0x285e3b, 0xef6695, 0x4468de, 0xcb1338, 0xe7ddbf, 0xe36d1a, 0x4673bf, 0xb21d2d,
  0x67389d, 0xdf3520,
].map(dye)
const cels: Uint32Array[] = []
export async function loadChibi() {
  const img = new Image()
  img.src = import.meta.env.BASE_URL + 'assets/chibi.png'
  await decode(img)
  const other = new Image()
  other.src = import.meta.env.BASE_URL + 'assets/finery13.png'
  await decode(other)
  const extra = layer(288, 288)
  extra.drawImage(other, 0, 0)
  for (let i = 0; i < 33; i++)
    cels[22 + i] = new Uint32Array(
      extra.getImageData((i % 6) * 48, Math.floor(i / 6) * 48, 48, 48).data.buffer,
    )
  const g = layer(96, 528)
  g.drawImage(img, 0, 0)
  for (let i = 0; i < 22; i++)
    cels[i] = new Uint32Array(g.getImageData(i >= 11 ? 48 : 0, (i % 11) * 48, 48, 48).data.buffer)
}
// The head and embroidered coat keep their native pixel clusters. Repaint strides,
// moving sleeves, trim and trailing cloth from the combat pose at each tick.
export function chibi(
  ink: Ink,
  id: number,
  frost: boolean,
  s: Stance,
  walk: number,
  t: number,
  acting: boolean,
  style?: number,
) {
  const index = id + (frost ? 11 : 0),
    pixels = cels[style === undefined ? index : 22 + style],
    cloth =
      style === undefined
        ? fabric[index]
        : dye(
            [
              0x663d9e, 0xc8dcff, 0xda3527, 0xf07095, 0x369344, 0x32408b, 0x351b55, 0xffb436, 0x859aea,
              0x842981, 0x303092, 0xc32c37, 0x5533ae, 0x8b9ac8, 0x994432, 0xb52f42, 0x513549, 0xda3053,
              0x9d4325, 0x1d2f58, 0xb07835, 0x3b577e, 0xda4221, 0x537539, 0x3146b3, 0x948da6, 0x297eac,
              0x8f84ad, 0x4c3068, 0xd02712, 0x4b54b5, 0xab2828, 0xc43c29,
            ][style],
          )
  const run = Math.sin(walk * 14),
    lift = Math.round(Math.min(6, s.rise * 0.64) + Math.abs(run) * 1.5)
  const lean = Math.round(Math.max(-7, Math.min(7, s.lean * 0.38)))
  const y = -lift,
    hip = Math.round(lean * 0.4),
    shoulder = hip + Math.round(s.nod * 0.11)
  const boots = walk !== 0 || acting,
    wing = id === 3 || id === 4
  const wind = Math.min(11, Math.abs(s.mantle) * 0.28 + Math.abs(run) * 3)
  const wave = Math.sin(t * 4 + id)
  if (boots) {
    for (const side of [-1, 1]) {
      const step = side * (s.stride * 0.26 + run * 3)
      const knee = hip + side * 4 + step * 0.56 + 1,
        heel = side * 5 + step
      const floor = 21 - Math.max(0, side * run) * 5 - Math.max(0, lift - 3)
      ink.stroke(hip + side * 3, 10 + y, knee, 15 + y, 3.6, 2.8, cloth)
      ink.stroke(knee, 15 + y, heel, floor, 3, 2.6, id === 0 || id === 7 ? steel : cloth)
      ink.poly(
        black,
        heel - 3,
        floor - 2,
        heel + 1,
        floor - 2,
        heel + 5,
        floor,
        heel + 5,
        floor + 1,
        heel - 3,
        floor + 1,
      )
      ink.line(heel - 2, floor - 1, heel + 2, floor, cloth[3])
      ink.line(knee - 2, 15 + y, knee + 2, 15 + y, gold[2])
    }
  }
  if (wind > 1 || id === 0 || id === 10) {
    const tip = -13 - wind + wave
    ink.tuft(shoulder - 5, y - 2, -12 - wind * 0.45, y + 3 + wave, tip, y + 12 - wind + wave * 2, 3, cloth)
    ink.line(tip, y + 12 - wind + wave * 2, tip + 3, y + 10 - wind + wave * 2, cloth[3])
  }
  if (wing && boots)
    for (const d of [-1, 1]) {
      const feathers = style !== undefined ? cloth : id === 3 ? (frost ? fabric[14] : fabric[3]) : cloth
      for (let j = 0; j < 3; j++) {
        const high = y + wave * 2 + 5 * j - wind - 3
        ink.tuft(
          hip + d * 7,
          y + 4,
          hip + d * 15,
          high - 5,
          hip + d * (20 - j + wind * 0.45),
          high,
          3 - j * 0.35,
          feathers,
        )
      }
    }
  // Stagger at the collar and belt, without stretching face or outfit pixels.
  for (let v = 0; v < 48; v++) {
    const dx = v < 22 ? lean : v < 31 ? shoulder : hip
    for (let u = 0; u < 48; u++) {
      const color = pixels[v * 48 + u]
      if (!color) continue
      const x = u - 24
      if (boots && v >= 39 && x >= -9 && x <= 13 && ((id !== 2 && id !== 3 && id !== 9) || v >= 42))
        continue
      const dy = y
      ink.data[(v + 8 + dy) * 64 + 32 + dx + x] = color
    }
  }
  if (acting || walk) {
    const arm = Math.min(7, Math.max(-7, s.arm * 0.066 + run * 2))
    const elbow = shoulder - 6 - arm * 0.38
    const x = hip - 2 + s.reach * 0.36,
      y2 = y + 6 - arm
    ink.stroke(shoulder - 4, y - 1, elbow, y + 4, 2.8, 2.4, cloth)
    ink.stroke(elbow, y + 4, x, y2, 2.5, 2, id === 0 || id === 7 ? steel : cloth)
    ink.oval(x, y2, 2, 2, black)
    ink.oval(x + 0.5, y2 - 0.5, 1.6, 1.5, [0, 6, 7, 8].includes(id) ? steel[3] : skin[3])
    ink.dot(x, y2 - 1, 0xfff7e3)
  }
}
