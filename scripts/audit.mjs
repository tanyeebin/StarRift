import { readFileSync, readdirSync, statSync } from 'node:fs'
import assert from 'node:assert/strict'
import { PNG } from 'pngjs'
const root = 'dist/assets/'
for (const n of [192, 52, 36, 24]) {
  const sheet = PNG.sync.read(readFileSync(root + 'court' + n + '.png'))
  assert.equal(sheet.width, n * 6)
  assert.equal(sheet.height, n * 9)
  const silhouettes = new Set()
  for (let id = 0; id < 53; id++) {
    const rows = []
    for (let j = 0; j < n; j++) {
      const start = ((Math.floor(id / 6) * n + j) * sheet.width + (id % 6) * n) * 4
      rows.push(sheet.data.subarray(start, start + n * 4))
    }
    const mask = Buffer.concat(rows).filter((_, i) => i % 4 === 3)
    assert(mask.filter((x) => x).length > n * n * 0.12, 'empty sprite ' + id)
    silhouettes.add(mask.toString('base64'))
  }
  assert.equal(silhouettes.size, 53)
}
console.log('33 名首领、9 名统领和 11 种普通敌人四档轮廓验证通过')
const figures = readdirSync(root + 'portraits/')
assert.equal(figures.length, 56)
const silhouettes = new Set()
for (const file of figures) {
  const image = PNG.sync.read(readFileSync(root + 'portraits/' + file))
  assert.equal(image.width, 168)
  assert.equal(image.height, 384)
  const mask = image.data.filter((_, i) => i % 4 === 3)
  assert(mask.includes(0) && mask.includes(255), file)
  silhouettes.add(mask.toString('base64'))
}
assert.equal(silhouettes.size, 56)
console.log('检查通过 56 幅独立透明立绘')
const manifest = JSON.parse(readFileSync(root + 'manifest.json', 'utf8'))
for (const [name, v] of Object.entries(manifest)) {
  if (name === 'audio') {
    assert.equal(v.length, 27)
    for (const sound of v) assert(statSync(root + 'audio/' + sound + '.wav').size > 400)
    continue
  }
  const png = PNG.sync.read(readFileSync(root + 'sprites/' + name + '.png'))
  assert.equal(png.width, v.cols * v.size)
  assert.equal(png.height, v.keys.length * v.size)
  assert.equal(new Set(v.keys).size, v.keys.length)
  const size = v.size * png.width * 4
  assert.equal(
    new Set(v.keys.map((k, j) => png.data.subarray(j * size, (j + 1) * size).toString('base64'))).size,
    v.keys.length,
    name + ' 包含重复图像',
  )
  for (let j = 0; j < v.keys.length; j++)
    for (let i = 0; i < v.cols; i++) {
      let paint = 0
      for (let y = 0; y < v.size; y++)
        for (let x = 0; x < v.size; x++)
          if (png.data[((j * v.size + y) * png.width + i * v.size + x) * 4 + 3]) {
            paint++
            assert(x > 0 && x < v.size - 1 && y > 0 && y < v.size - 1)
          }
      assert(paint > 0, name + ' ' + v.keys[j] + ' ' + i)
    }
}
for (const file of readdirSync(root).filter((s) => s.endsWith('.js'))) {
  const text = readFileSync(root + file, 'utf8')
  for (const token of [
    '隔离演练台',
    'lab-create',
    'riftLab',
    'star-rift.training.v1',
    '森林演练',
    'localhost',
    '127.0.0.1',
    '演练失败',
    'startTraining',
    '演练提供',
    '结束演练',
  ])
    assert(!text.includes(token), '生产包存在 ' + token)
}
console.log('已逐帧检查精灵透明边距、非空帧和图集尺寸。27 个音频齐全，未检出已知测试标记。')

const poses = new Set()
for (let sheet = 0; sheet < 3; sheet++) {
  const image = PNG.sync.read(readFileSync(root + 'motion' + sheet + '.png'))
  assert.equal(image.width, 1536)
  assert.equal(image.height, 2112)
  for (let id = 0; id < 11; id++) {
    const rig = []
    for (let clip = 0; clip < 9; clip++) {
      const frames = new Set()
      for (let j = 0; j < 8; j++) {
        const bytes = Buffer.alloc(64 * 64 * 4)
        PNG.bitblt(
          image,
          { data: bytes, width: 64, height: 64 },
          ((clip % 3) * 8 + j) * 64,
          (id * 3 + Math.floor(clip / 3)) * 64,
          64,
          64,
          0,
          0,
        )
        assert(
          bytes.some((n, i) => i % 4 === 3 && n),
          'empty motion frame',
        )
        frames.add(bytes.toString('base64'))
      }
      assert(frames.size >= 3, 'static animation ' + [sheet, id, clip])
      rig.push([...frames][0])
    }
    poses.add(rig.join(''))
  }
}
assert.equal(poses.size, 33)
console.log('33 位首领 × 9 组动作 × 8 帧检查通过')

const actors = PNG.sync.read(readFileSync(root + 'actors.png'))
assert.equal(actors.width, 1280)
assert.equal(actors.height, 3200)
const allCels = new Set()
for (let y = 0; y < 40; y++)
  for (let x = 0; x < 16; x++) {
    const data = Buffer.alloc(80 * 80 * 4)
    PNG.bitblt(actors, { data, width: 80, height: 80 }, x * 80, y * 80, 80, 80, 0, 0)
    const pixels = data.filter((v, i) => i % 4 === 3 && v)
    assert(pixels.length > 140, 'empty cel ' + [x, y])
    allCels.add(data.toString('base64'))
  }
assert.equal(allCels.size, 640)
console.log('640 个独立关键帧已检查')

const chibi = PNG.sync.read(readFileSync(root + 'chibi.png'))
assert.equal(chibi.width, 96)
assert.equal(chibi.height, 528)
const silhouettes13 = new Set()
for (let i = 0; i < 22; i++) {
  const cell = new PNG({ width: 48, height: 48 })
  PNG.bitblt(chibi, cell, (i % 2) * 48, Math.floor(i / 2) * 48, 48, 48, 0, 0)
  const alpha = cell.data.filter((_, k) => k % 4 === 3)
  assert(alpha.every((a) => a === 0 || a === 255))
  assert(alpha.filter((a) => a).length > 350)
  silhouettes13.add(alpha.toString('base64'))
}
assert.equal(silhouettes13.size, 22)
console.log('11 名角色及 11 套星霜礼装像素轮廓检查通过')
