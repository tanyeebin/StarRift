import { read, save, blank, pack } from './sampling.mjs'
const atlas = blank(1440, 2460)
const clamp = (t) => Math.max(0, Math.min(t, 1))
// Keep the busy border outside the playable 320 x 176 rectangle.
// Soften high luminance ground details without flattening peripheral highlights.
for (let sheet = 0; sheet < 4; sheet++) {
  const page = read('assets/source/lands' + sheet + '.png')
  const rows = sheet === 3 ? 2 : 3
  for (let row = 0; row < rows; row++)
    for (let col = 0; col < 3; col++) {
      const theme = 3 * sheet + row,
        x0 = 480 * col,
        y0 = 220 * theme
      pack(
        page,
        atlas,
        col * 512 + 6,
        Math.round((row * 1024) / rows) + 5,
        500,
        Math.floor(1024 / rows) - 10,
        x0,
        y0,
        480,
        220,
      )
      const m = atlas.data
      for (let y = 0; y < 220; y++)
        for (let x = 0; x < 480; x++) {
          const i = 4 * ((y + y0) * 1440 + x + x0)
          const l = m[i] * 0.25 + m[i + 1] * 0.65 + m[i + 2] * 0.1
          const weight = clamp(Math.min(x / 64, (479 - x) / 64, y / 30, (219 - y) / 30))
          const gain = 1 - weight * (0.16 + 0.45 * clamp((l - 60) / 110))
          for (let c = 0; c < 3; c++)
            m[i + c] = Math.round((m[i + c] * gain + weight * [3, 4, 10][c]) / 4) * 4
        }
    }
}
const props = read('assets/source/lands4.png')
const xs = [0, 316, 637, 944, 1254],
  ys = [60, 409, 801, 1254]
for (let k = 0; k < 11; k++) {
  const x = k % 4,
    y = Math.floor(k / 4)
  for (const size of [36, 18])
    pack(
      props,
      atlas,
      xs[x],
      ys[y],
      xs[x + 1] - xs[x],
      ys[y + 1] - ys[y],
      k * 54 + (size === 18 ? 36 : 0),
      2420,
      size,
      size,
    )
}
save('lands16', atlas)
