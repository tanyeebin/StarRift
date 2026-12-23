import { Arena, controls, mob } from './arena'
import type { Run } from './run'
import { room, dirs, opposite } from '../world/map'
import { Random } from '../core/random'
import { biomes } from '../data/biomes'
import { dist } from '../core/math'
import { arms } from '../data/weapons'
export function annex(a: Pick<Run, 'rooms'>, kind: 'elite' | 'chest' | 'shop') {
  for (const r of a.rooms)
    for (const [d, [dx, dy]] of dirs.entries()) {
      const x = r.x + dx,
        y = r.y + dy
      if (r.kind === 'boss' || r.edges[d] >= 0 || a.rooms.some((c) => c.x === x && c.y === y)) continue
      const cell = room(a.rooms.length, x, y, kind, new Random(r.seed).fork(kind).seed)
      cell.edges[opposite(d)] = r.id
      r.edges[d] = cell.id
      a.rooms.push(cell)
      return cell
    }
}
export function round(a: Run) {
  const rng = new Random(a.seed).fork('round' + a.depth)
  a.target =
    a.rule === 'rush'
      ? new Random(a.seed).fork('rush').shuffle(Array.from({ length: 33 }, (_, i) => i))[a.depth - 1]
      : -1
  a.theme = a.target >= 0 ? Math.floor(a.target / 3) : rng.int(11)
  a.floor = Math.floor(a.theme / 3) + 1
  a.themes.push(biomes[a.theme].name)
  if (a.rule === 'endless') {
    a.beginStage(3)
    return
  }
  a.rooms = [room(0, 0, 0, a.rule === 'rush' ? 'boss' : 'fight', rng.seed)]
  a.arrival = a.time
  a.enter(0, -1)
}
export function swarm(a: Run) {
  const wave = ++a.waveIndex,
    r = new Random(a.seed).fork('swarm' + wave)
  for (let i = 0; i < Math.min(8, 3 + Math.floor(wave / 4)) && a.enemies.length < 38; i++) {
    const edge = (i + wave) % 4,
      x = edge % 2 ? (edge === 1 ? 388 : 92) : 96 + r.int(280),
      y = edge % 2 ? 60 + r.int(150) : edge === 0 ? 60 : 212
    if (dist(a.p, { x, y }) < 46) continue
    const t = r.int(3),
      [n, h, m] = biomes[a.theme].cast[t],
      e = mob(t, x, y, h + wave, n)
    e.mode = m
    e.appear = 0.55
    e.speed += Math.min(45, wave)
    e.damage = 1 + Math.floor(wave / 10) * 0.5
    a.enemies.push(e)
  }
  a.nextWave = a.time + Math.max(1.6, 4 - wave * 0.09)
}
export function reflection(a: Run) {
  const b = (a.reflection = new Arena(a.seed))
  Object.assign(b, {
    p: structuredClone(a.p),
    slots: structuredClone(a.slots),
    active: a.active,
    buffs: { ...a.buffs },
    talents: new Set(a.talents),
    theme: a.theme,
    boxes: [],
    gold: a.gold,
    haste: a.haste,
    forge: structuredClone(a.forge),
    drink: a.drink,
    firstBlock: a.firstBlock,
    earth: a.earth,
    magic: a.magic,
    scales: a.scales,
    goldBand: a.goldBand,
  })
  b.p.max = b.p.hp = Math.max(
    36,
    Math.ceil(a.p.max * 6),
    ...a.equipped.map((w) => Math.ceil(arms[w.id].max * 4)),
  )
  b.p.shield += 5
  b.p.speed *= 1.18
  b.p.rate *= 0.78
  b.p.atk += 1
  b.p.y = 82
  const body = mob(0, 240, 82, b.p.hp + b.p.shield + b.earth, '镜像')
  body.mode = 'mirror'
  a.enemies = [body]
  const target = mob(0, a.p.x, a.p.y, 100000)
  b.enemies = [target]
  b.locked = false
  const hit = b.hit.bind(b)
  b.hit = (enemy, ...params) => {
    const hp = enemy.hp
    hit(enemy, ...params)
    if (enemy.hp < hp) a.hurt(hp - enemy.hp, body)
    enemy.hp = hp
  }
}
export function duel(a: Run, dt: number) {
  const b = a.reflection!,
    body = a.enemies[0]
  if (!body?.hp) return
  Object.assign(b.enemies[0], { x: a.p.x, y: a.p.y })
  const c = controls(),
    d = dist(a.p, b.p),
    gun = b.slots[b.active],
    near = gun && ['sword', 'hammer', 'fist'].includes(arms[gun.id].kind)
  c.aim = { x: a.p.x, y: a.p.y }
  if (d > (near ? 21 : 100)) {
    c.x = (a.p.x - b.p.x) / d
    c.y = (a.p.y - b.p.y) / d
  }
  const cycle = b.time % 3.5
  c.fire = b.time > 0.7 && cycle < 1.76
  c.alt = cycle > 1.8 && cycle < 3.4
  b.step(c, dt)
  b.cues.clear()
  body.hp = b.p.hp + b.p.shield + b.earth
  body.max = Math.max(body.max, body.hp)
  body.x = b.p.x
  body.y = b.p.y
}
