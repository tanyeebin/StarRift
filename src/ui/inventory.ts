import { wardrobe, suit } from '../data/finery'
import { icon } from '../art/atlas'
import type { Run } from '../systems/run'
import { items, describeItem } from '../data/items'
import { itemName } from '../data/loot'
import { heroes } from '../data/heroes'
import { arms } from '../data/weapons'
import { button, modal } from './menu'
import { store } from '../systems/save'
import { desc } from './hub'
export const grade = (id: string) => ['融合', '普通', '珍贵', '传说'][arms[id].price]
export function roster(id: string) {
  const s = store.data,
    h = heroes[id],
    unlocked = s.unlockedCharacterIds.includes(id)
  modal(
    '旅团成员　·　' + s.metaGold + ' 金',
    '<div class="crew">' +
      Object.entries(heroes)
        .map(([k, v]) =>
          button(
            'view:' + k,
            icon(k, 5) + v.name + (s.unlockedCharacterIds.includes(k) ? '' : ' · 2 金'),
            k === id,
          ),
        )
        .join('') +
      '</div><h3>' +
      (arms[h.start] ? icon(h.start, 4) : '') +
      h.name +
      '　生命 ' +
      h.hp +
      '　法术 ' +
      h.mp +
      '　' +
      (arms[h.start]?.name || '随机两把') +
      '</h3><p>' +
      h.passive +
      '</p><div class="row">' +
      button('dress:' + id, '角色衣橱', false, !unlocked) +
      button(
        'join:' + id,
        s.selectedCharacterId === id ? '已出战' : unlocked ? '出战' : '解锁并出战',
        true,
        s.selectedCharacterId === id || (!unlocked && s.metaGold < 2),
      ) +
      button('close', '返回') +
      '</div>',
    75,
    -1,
    id,
  )
}
export function pack(a: Run, i = a.active) {
  const entries = a.all,
    w = entries[i]
  const cells = entries.map((v, j) =>
    button(
      'cell:' + j,
      (j === 0 ? 'A' : j === 1 ? 'B' : j - 1) +
        '　' +
        (v ? icon('id' in v ? v.id : v.item, 2.4) + itemName(v) : '空'),
      i === j,
    ),
  )
  let html =
    '<div class="row">' +
    cells.slice(0, 2).join('') +
    '</div><div class="pockets">' +
    cells.slice(2).join('') +
    '</div>'
  if (w && 'item' in w && w.item.startsWith('plan_'))
    html +=
      '<p>融合级武器蓝图 · ' +
      arms[w.item.slice(5)].name +
      '<br>结算时带回铁匠铺。丢弃后不会解锁。</p>' +
      button('drop:' + i, '丢弃', false, a.locked)
  else if (w && 'item' in w) {
    const item = items[w.item]
    html +=
      '<p class="money">' +
      ['普通', '珍贵', '传说'][item.price - 2] +
      ' · ' +
      item.name +
      '　' +
      item.price +
      ' 金</p>' +
      describeItem(w.item) +
      '<div class="row">' +
      button('use:' + i, '使用', true) +
      button('drop:' + i, '丢弃', false, a.locked) +
      '</div>'
  }
  if (w && 'id' in w)
    html +=
      '<p class="money">' +
      grade(w.id) +
      ' · ' +
      arms[w.id].name +
      '　' +
      (arms[w.id].price ? arms[w.id].price + ' 金' : '融合专属') +
      '</p>' +
      desc(w.id) +
      '<div class="row">' +
      button('equip:' + i + ':0', '装备 A') +
      button('equip:' + i + ':1', '装备 B') +
      button('drop:' + i, '丢弃', false, a.locked || w.away || (i < 2 && a.equipped.length === 1)) +
      '</div>'
  html +=
    '<div class="row">' +
    a
      .pairs()
      .map((v) =>
        button('ask:' + v.i + ':' + v.j + ':' + v.id, '融合 · ' + arms[v.id].name, true, a.locked),
      )
      .join('') +
    button('close', '继续') +
    '</div>'
  modal('旅者背包', html, 70)
}
export function confirmFusion(a: Run, i: number, j: number, id: string) {
  const v = a.pairs().find((v) => v.id === id && v.i === i && v.j === j)
  if (!v || a.locked) return
  modal(
    '融合 · ' + arms[id].name,
    '<p>消耗 ' +
      arms[v.a.id].name +
      ' 和 ' +
      arms[v.b.id].name +
      '，操作不可逆</p>' +
      desc(id) +
      '<div class="row">' +
      button('fuse:' + i + ':' + j + ':' + id, '确认融合', true) +
      button('close', '暂不融合') +
      '</div>',
  )
}

export function dress(id: string) {
  const s = store.data,
    g = s.guild
  modal(
    heroes[id].name + ' · 角色衣橱　' + s.metaGold + ' 金',
    '<div class="looks">' +
      [id, ...Object.keys(wardrobe).filter((k) => wardrobe[k].id === id)]
        .map((k) => {
          const style = wardrobe[k],
            price = style?.price ?? 12,
            on = g.worn.includes(k),
            own = g.skins.includes(k)
          return button(
            'wear:' + id + ':' + k,
            (style
              ? suit(style.i, 12)
              : '<i class="sprite" style="width:12cqw;height:12cqw;background-image:url(' +
                import.meta.env.BASE_URL +
                'assets/chibi.png);background-size:200%;background-position:100% ' +
                Object.keys(heroes).indexOf(id) * 10 +
                '%"></i>') +
              '<b>' +
              (style?.name ?? '星霜礼装') +
              '</b><small>' +
              (on ? '穿戴中 · 换回原装' : own ? '穿戴' : price + ' 金 · 解锁') +
              '</small>',
            on,
            !own && s.metaGold < price,
          )
        })
        .join('') +
      '</div>' +
      button('view:' + id, '返回角色台') +
      button('close', '返回大厅'),
    82,
  )
}
