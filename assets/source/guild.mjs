import { PNG } from 'pngjs'
import fs from 'node:fs'
const src = PNG.sync.read(fs.readFileSync('assets/source/guild.png'))
const dest = new PNG({ width: 768, height: 512 })
for (let i = 0; i < dest.height; i++)
  for (let j = 0; j < dest.width; j++) {
    const a = (i * 768 + j) * 4,
      b = (i * 2 * 1536 + j * 2) * 4
    for (let k = 0; k < 4; k++)
      dest.data[a + k] = Math.round(
        (src.data[b + k] + src.data[b + k + 4] + src.data[b + k + 6144] + src.data[b + k + 6148]) / 4,
      )
  }
fs.writeFileSync('public/assets/guild.png', PNG.sync.write(dest))
