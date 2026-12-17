import { arms, gear } from '../data/weapons'
import { heroes } from '../data/heroes'
import { biomes } from '../data/biomes'
import { chestNames, draw, chestWeights, weighted, stockRoom } from '../data/loot'
import { Random } from '../core/random'
import { labels, graph } from '../world/map'
import { Run } from '../systems/run'
import { fresh } from '../systems/save'
import { button, modal, close } from './menu'

// F2 creates an isolated scenario. No direct writes to either persistent wallet.
export function laboratory(a: Run) {
  const options = (names: string[], keys: string[], current: string) =>
    names
      .map(
        (n, i) =>
          '<option value="' +
          keys[i] +
          '" ' +
          (keys[i] === current ? 'selected' : '') +
          '>' +
          n +
          '</option>',
      )
      .join('')
  const pick = (
    title: string,
    id: string,
    values: string[],
    selected: string,
    keys = values.map((_, i) => String(i)),
  ) =>
    '<label>' +
    title +
    '　<select id="lab-' +
    id +
    '">' +
    options(values, keys, selected) +
    '</select></label>'
  const group = (data: Record<string, { name: string }>, title: string, k: string, current = '') =>
    pick(
      title,
      k,
      Object.values(data).map((o) => o.name),
      current,
      Object.keys(data),
    )
  const number = (name: string, key: string, v: number, max: number) =>
    '<label>' +
    name +
    '　<input id="lab-' +
    key +
    '" type="number" min="0" max="' +
    max +
    '" value="' +
    Math.floor(v) +
    '"></label>'
  modal(
    '隔离演练台',
    '<p>仅本次演练生效。创建场景会重建本局并清空行囊。</p><div class="row">' +
      group(heroes, '成员', 'hero', a.p.hero) +
      pick(
        '主题',
        'theme',
        biomes.map((o) => o.name),
        String(a.theme),
      ) +
      pick('房间', 'room', Object.values(labels), a.room.kind, Object.keys(labels)) +
      '</div><div class="row">' +
      group(arms, '武器 A', 'a', a.slots[0]?.id) +
      group(arms, '武器 B', 'b', a.slots[1]?.id || 'sun_bow') +
      pick('宝箱', 'tier', chestNames, String(a.room.tier)) +
      '</div><div class="row">' +
      number('种子', 'seed', a.seed, 4294967295) +
      number('金币', 'gold', a.gold, 999) +
      number('法术', 'mana', a.p.mp, 99) +
      '</div><div class="row">' +
      button('lab-create', '创建场景', true) +
      button('lab-hit', '承受 1 点攻击') +
      button('close', '返回') +
      '</div>',
    76,
  )
}
export function command(a: Run, id: string) {
  if (id === 'lab-hit') {
    a.hurt(1)
    close()
    return a
  }
  const read = (key: string) => document.querySelector<HTMLInputElement>('#lab-' + key)!.value
  const integer = (key: string, max: number) =>
    Math.min(max, Math.max(0, Math.floor(Number(read(key)) || 0)))
  const save = fresh()
  save.selectedCharacterId = read('hero')
  const b = new Run(integer('seed', 4294967295), a.id, save)
  b.theme = integer('theme', 8)
  b.floor = 1 + Math.floor(b.theme / 3)
  b.choice = false
  b.checkpoints.push(b.snapshot())
  b.rooms = graph(b.seed, b.floor)
  for (const room of b.rooms) stockRoom(room, b.floor)
  b.themes = [0, 3, 6].slice(0, b.floor).map((i) => biomes[i].name)
  b.themes[b.floor - 1] = biomes[b.theme].name
  b.slots = [gear(read('a')), gear(read('b'))]
  b.gold = integer('gold', 999)
  b.p.mp = integer('mana', 99)
  b.p.cap = Math.max(b.p.cap, b.p.mp)
  const r = b.rooms.find((r) => r.kind === read('room'))!
  if (r.kind === 'chest') {
    r.tier = integer('tier', 4)
    const rng = new Random(r.seed)
    r.loot = [draw(rng, weighted(rng, chestWeights[r.tier]))]
  }
  b.enter(r.id, r.kind === 'boss' ? 2 : -1)
  close()
  return b
}
