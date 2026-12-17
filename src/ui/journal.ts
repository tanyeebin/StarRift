import { icon } from '../art/atlas'
import { arms, recipes } from '../data/weapons'
import { items, describeItem } from '../data/items'
import { button, modal } from './menu'
import { desc } from './hub'

const sections = ['普通武器', '珍贵武器', '传说武器', '融合配方', '消耗品']
export function journal(section = 0, selected = '') {
  const list =
    section === 4
      ? Object.keys(items)
      : Object.keys(arms).filter((k) => arms[k].price === (section + 1) % 4)
  const id = list.includes(selected) ? selected : list[0]
  const def = items[id] ?? arms[id]
  const tabs = sections.map((name, i) => button('book:' + i, name, i === section)).join('')
  const pool = recipes[id]
  const detail = items[id] ? describeItem(id) : desc(id)
  const source = pool
    ? '从下列材料中任选两种不同的武器，在安全房间或清场后融合。'
    : def.price +
      ' 金　·　' +
      (items[id] ? ['普通', '珍贵', '传说'][def.price - 2] + '，每格最多 6 件' : sections[section])
  const materials = pool?.map((k) => '<span>' + icon(k, 2) + arms[k].name + '</span>').join('') || ''
  const entries = list
    .map((k) =>
      button(
        'book:' + section + ':' + k,
        icon(k, 3.6) + '<span>' + (items[k] ?? arms[k]).name + '</span>',
        k === id,
      ),
    )
    .join('')
  modal(
    '星港图鉴',
    '<div class="row">' +
      tabs +
      '</div><div class="journal"><div class="shelf">' +
      entries +
      '</div><div class="reading">' +
      icon(id, 6) +
      '<h3>' +
      def.name +
      '</h3><p>' +
      detail +
      '</p><p class="money">' +
      source +
      '</p><div class="row">' +
      materials +
      '</div></div></div>' +
      button('close', '返回'),
    84,
  )
}
