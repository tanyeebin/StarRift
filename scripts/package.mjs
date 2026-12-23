// UTF-8 ZIP32, for the two small local release bundles. Only explicitly listed files are eligible.
import { mkdirSync, readdirSync, readFileSync, writeFileSync, lstatSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { crc32, deflateRawSync } from 'node:zlib'
import { resolve } from 'node:path'
// Keep timestamps and file order stable so identical inputs produce identical archives.
function archive(root, paths) {
  const local = [],
    index = []
  let offset = 0
  for (const p of paths) {
    const data = readFileSync(resolve(root, p)),
      packed = deflateRawSync(data),
      file = Buffer.from(p)
    const header = Buffer.alloc(30)
    header.writeUInt32LE(0x04034b50)
    header.writeUInt16LE(20, 4)
    header.writeUInt16LE(0x800, 6)
    header.writeUInt16LE(8, 8)
    header.writeUInt16LE(33, 12)
    header.writeUInt32LE(crc32(data), 14)
    header.writeUInt32LE(packed.length, 18)
    header.writeUInt32LE(data.length, 22)
    header.writeUInt16LE(file.length, 26)
    local.push(header, file, packed)
    const record = Buffer.alloc(46)
    record.writeUInt32LE(0x02014b50)
    record.writeUInt16LE(20, 4)
    header.copy(record, 6, 4)
    record.writeUInt32LE(offset, 42)
    index.push(record, file)
    offset += header.length + file.length + packed.length
  }
  const dir = Buffer.concat(index),
    end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50)
  for (const i of [8, 10]) end.writeUInt16LE(paths.length, i)
  end.writeUInt32LE(dir.length, 12)
  end.writeUInt32LE(offset, 16)
  return Buffer.concat([...local, dir, end])
}
const folder = 'release'
const name = 'StarRift-' + JSON.parse(readFileSync('package.json', 'utf8')).version
mkdirSync(folder, { recursive: true })
function collect(dir, filter, prefix = '') {
  return readdirSync(dir, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name, 'en'))
    .flatMap((entry) => {
      const relative = prefix + entry.name
      if (
        entry.name.startsWith('.') ||
        entry.isSymbolicLink() ||
        ['tmp', 'node_modules'].includes(entry.name)
      )
        return []
      if (entry.isDirectory()) return collect(dir + '/' + entry.name, filter, relative + '/')
      return filter(relative) ? [relative] : []
    })
}
const files = [
  '.gitignore',
  '.prettierrc.json',
  'README.md',
  'package.json',
  'package-lock.json',
  'index.html',
  'tsconfig.json',
  'playwright.config.ts',
  'vite.config.ts',
]
const take = (dir, pattern) => files.push(...collect(dir, (p) => pattern.test(p)).map((p) => dir + '/' + p))
for (const dir of ['src', 'scripts', 'assets/source', 'tests']) take(dir, /\.(ts|mjs|css)$/)
take('assets/source', /^skin[0124]\.png$/)
take('assets/source', /^act\d+\.png$/)
take('assets/source', /^chibi-(base|frost)\.png$/)
take('public', /^assets\/(forge18|vault18|stair18|gates17|lands16|pets16|veil16|interiors16)\.png$/)
take('public', /^assets\/chibi\.png$/)
take('assets/source', /^(loading|pets)15\.png$/)
take('public', /^assets\/(loading|pets)15\.png$/)
take('assets/source', /^(forge18|vault18|stair18|gate17|rooms16|props16|veil16|chests16)\.png$/)
take('assets/source', /^lands[0-4]\.png$/)
take('assets/source', /^wayside\.png$/)
take('public', /^assets\/(wayside|heirlooms)\.png$/)
take('assets/source', /^(hall|friends|finery|midas)13\.png$/)
take('public', /^assets\/(hall|friends|finery|midas|relics)13\.png$/)
take('assets/source', /^guild\.png$/)
take('public', /^assets\/guild\.png$/)
take('public', /^assets\/actors\.png$/)
take('assets/source', /^court[0-4]\.png$/)
take('public', /^assets\/motion[012]\.png$/)
take('public', /^assets\/court(192|52|36|24)\.png$/)
take('assets/source', /^journey[123]\.png$/)
take('public', /^assets\/portraits\/[a-z0-9_]+\.png$/)
take('public', /^(THIRD_PARTY\.txt|assets\/(manifest\.json|sprites\/.+\.png|audio\/.+\.wav))$/)
const hashes = []
function pack(kind, root, paths) {
  if (!paths.includes('index.html') || paths.some((p) => !lstatSync(resolve(root, p)).isFile()))
    throw Error('缺少必要文件')
  const path = resolve(folder, name + '-' + kind + '.zip')
  const data = archive(root, paths)
  writeFileSync(path, data)
  hashes.push(createHash('sha256').update(data).digest('hex') + '  ' + name + '-' + kind + '.zip')
  console.log(kind, paths.length, 'files', data.length, 'bytes')
}
pack('source', '.', files)
pack(
  'dist',
  'dist',
  collect('dist', (p) => /^(index\.html|THIRD_PARTY\.txt|assets\/.+\.(js|css|png|json|wav))$/.test(p)),
)
writeFileSync(folder + '/SHA256SUMS.txt', hashes.join('\n') + '\n')
