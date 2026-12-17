import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
const root = 'public/assets/audio/',
  rate = 22050,
  turn = Math.PI * 2
mkdirSync(root, { recursive: true })
const list = []
function wav(name, seconds, sample) {
  const n = Math.round(seconds * rate),
    b = Buffer.alloc(44 + n * 2)
  b.write('RIFF')
  b.writeUInt32LE(36 + n * 2, 4)
  b.write('WAVEfmt ', 8)
  b.writeUInt32LE(16, 16)
  b.writeUInt16LE(1, 20)
  b.writeUInt16LE(1, 22)
  b.writeUInt32LE(rate, 24)
  b.writeUInt32LE(rate * 2, 28)
  b.writeUInt16LE(2, 32)
  b.writeUInt16LE(16, 34)
  b.write('data', 36)
  b.writeUInt32LE(n * 2, 40)
  for (let i = 0; i < n; i++)
    b.writeInt16LE(Math.round(30000 * Math.max(-1, Math.min(1, sample(i / rate)))), 44 + 2 * i)
  writeFileSync(root + name + '.wav', b)
  list.push(name)
}
function pluck(m, t, beat, power = 3) {
  const a = turn * 440 * 2 ** ((m - 69) / 12) * t
  return (
    Math.min(t * 120, 1) *
    Math.max(0, 1 - t / beat) ** power *
    (Math.sin(a) + 0.27 * Math.sin(2 * a) + 0.12 * Math.sin(3 * a))
  )
}
for (const [name, key, beat, bass, melody] of [
  ['harbor', 60, 0.32, [0, -3, 5, -5], [7, 12, 16, 19, 14, 12, 9, 7, 5, 9, 12, 14, 16, 14, 7, 2]],
  ['layer1', 62, 0.24, [0, -2, -4, 3], [0, 7, 12, 7, 10, 15, 14, 7, 5, 7, 12, 15, 17, 15, 7, 3]],
  ['layer2', 58, 0.215, [0, 3, 5, -2], [12, 5, 7, 3, 10, 7, 15, 12, 14, 10, 7, 5, 7, 3, 5, 10]],
  ['layer3', 61, 0.185, [0, 5, -4, -2], [7, 7, 12, 15, 17, 7, 19, 17, 15, 12, 7, 10, 5, 10, 7, 3]],

  ['win', 64, 0.28, [0, 5, 7, 0], [0, 4, 7, 12, 11, 9, 7, 4, 5, 9, 14, 17, 16, 11, 12, 19]],
  ['loss', 58, 0.45, [0, -4, -2, -5], [15, 14, 12, 7, 8, 5, 3, 0, 7, 3, 2, -2, 3, 2, 0, -5]],
]) {
  wav(name, beat * 32, (t) => {
    const i = Math.floor(t / beat),
      u = t % beat,
      root = key + bass[Math.floor(i / 8) % 4]
    return (
      0.32 * pluck(key + melody[i % 16] + (i >= 16 ? 5 : 0), u, beat, 1.6) +
      0.27 * pluck(root - 12, t % (beat * 2), beat * 2, 1.4) +
      0.15 * pluck(root + 7, t % (beat * 4), beat * 4, 1) +
      0.11 * pluck(key + melody[(i + 13) % 16], u, beat, 2.5) +
      (name === 'harbor' || name === 'loss'
        ? 0
        : 0.19 * Math.sin(turn * (110 - 220 * u) * u) * Math.exp(-30 * u) * (i % 2 ? 0.3 : 1))
    )
  })
}
// Sixteenth-note pulse and a separate half-time drum kit.
for (const [name, key, bpm, bass, phrase] of [
  ['combat', 52, 144, [0, -4, -2, 3], [0, 7, 12, 15, 14, 12, 7, 10, 12, 15, 19, 17, 15, 10, 7, 3]],
  ['elite', 50, 160, [0, 3, 1, -2], [12, 19, 15, 14, 12, 10, 7, 6, 7, 10, 14, 13, 12, 7, 6, 3]],
  ['boss', 46, 174, [0, 1, -2, -5], [12, 13, 12, 7, 6, 7, 10, 13, 15, 18, 19, 15, 13, 12, 7, 6]],
]) {
  const step = 15 / bpm
  wav(name, step * 128, (t) => {
    const i = Math.floor(t / step),
      u = t % step,
      bar = Math.floor(i / 16),
      root = key + bass[bar % 4],
      b = i % 16
    const lead = key + phrase[(i >> 1) % 16] + (bar >= 4 ? 12 : 0)
    const phase = turn * 440 * 2 ** ((root - 12 - 69) / 12) * t
    const roll = i % 32 >= 28
    const noise = Math.sin((Math.floor(t * rate) + 1) ** 2 * 0.317)
    const beat = b === 0 || b === 6 || b === 8 || b === 11 || roll
    const kick = beat ? Math.sin(turn * (52 * u + 0.7 * (1 - Math.exp(-140 * u)))) * Math.exp(-27 * u) : 0
    const snare =
      b === 4 || b === 12 || roll ? (noise * 0.6 + 0.4 * Math.sin(turn * 184 * u)) * Math.exp(-34 * u) : 0
    const hats = noise * Math.exp(-105 * u) * (i % 2 ? 0.03 : 0.09)
    const pad = Math.sin(phase * 2) + Math.sin(phase * 3) + Math.sin(phase * 4.76)
    return Math.tanh(
      0.53 * kick +
        0.38 * snare +
        hats +
        0.31 * Math.tanh(2 * Math.sin(phase)) * (1 - u / step) ** 0.6 +
        0.15 * pad * Math.min(1, t * 12) * Math.min(1, (128 * step - t) * 10) +
        0.32 * pluck(lead, t % (step * 2), 2 * step, 0.84) +
        0.14 * pluck(root + [12, 19, 24, 27][i % 4], u, step, 1.1),
    )
  })
}
for (const [name, f, to, d] of [
  ['click', 650, 960, 0.09],
  ['sword', 370, 66, 0.14],
  ['gun', 220, 52, 0.09],
  ['bow', 780, 162, 0.15],
  ['magic', 450, 920, 0.19],
  ['hammer', 94, 32, 0.26],
  ['hit', 270, 95, 0.085],
  ['hurt', 220, 48, 0.28],
  ['coin', 980, 1280, 0.16],
  ['chest', 520, 1340, 0.36],
  ['door', 126, 380, 0.32],
  ['skill', 330, 990, 0.35],
  ['fuse', 380, 1520, 0.66],
  ['dash', 570, 76, 0.12],
  ['warn', 186, 355, 0.32],
  ['drink', 300, 800, 0.24],
  ['fall', 174, 50, 0.56],
  ['select', 440, 880, 0.27],
]) {
  wav(name, d, (t) => {
    const x = t / d,
      p = turn * t * (f + 0.5 * (to - f) * x)
    const heavy = ['gun', 'hammer', 'hit', 'sword', 'hurt'].includes(name)
    const crack = Math.sin(Math.floor(rate * t) ** 2 * 0.471) * Math.exp(-t * 85)
    return (
      (heavy ? 0.34 * crack + 0.35 * Math.sin(turn * (93 - 170 * t) * t) * (1 - x) ** 3 : 0) +
      Math.min(1, t * 500) *
        Math.pow(1 - x, 1.5) *
        (0.5 * Math.sin(p) + 0.16 * Math.sign(Math.sin(p * 2)) + 0.1 * Math.sin(3 * p))
    )
  })
}
const manifest = JSON.parse(readFileSync('public/assets/manifest.json', 'utf8'))
manifest.audio = list
writeFileSync('public/assets/manifest.json', JSON.stringify(manifest, null, 2))
console.log('生成音乐与短音效', list.length)
