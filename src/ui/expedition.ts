import { icon } from '../art/atlas'
import { heroes } from '../data/heroes'
import type { Run } from '../systems/run'
import { labels, dirs } from '../world/map'
import { button, modal } from './menu'
import { arms } from '../data/weapons'
import { catalog, chestNames } from '../data/loot'
import { describeItem } from '../data/items'
import { upgrades } from '../data/rewards'
import { clock, num } from './hud'
import { desc } from './hub'
import { Pen } from '../art/pixel'
import { portal } from '../art/port'
export function mapView(a: Run, mini = false) {
  const visible = a.rooms.filter((r) => r.visited || r.edges.some((i) => a.rooms[i]?.visited)),
    xs = visible.map((r) => r.x),
    ys = visible.map((r) => r.y)
  const w = Math.max(...xs) - Math.min(...xs) + 1,
    h = Math.max(...ys) - Math.min(...ys) + 1
  const u = Math.min((mini ? 10 : 56) / w, (mini ? 12 : 34) / h, mini ? 2 : 7)
  let html = ''
  for (const r of visible) {
    const x = (r.x - Math.min(...xs) + 0.5) * u,
      y = (r.y - Math.min(...ys) + 0.5) * u
    if (r.visited)
      r.edges.forEach((edge, i) => {
        if (edge >= 0)
          html += `<i style="left:${x}cqw;top:${y}cqw;width:${u}cqw;transform:rotate(${(i - 1) * 90}deg)"></i>`
      })
    html += `<span style="left:${x}cqw;top:${y}cqw;${r === a.room ? 'background:#ecb651;color:#1c1832' : r.cleared && r.visited ? 'color:#89ffe0' : ''}">${r.visited ? (mini ? labels[r.kind][0] : labels[r.kind]) : '?'}</span>`
  }
  return `<div class="map ${mini ? 'mini' : ''}" style="width:${w * u}cqw;height:${h * u}cqw;font-size:${u * 0.26}cqw">${html}</div>`
}
export function options(a: Run) {
  modal(
    '第 ' + (a.floor + 1) + ' 层　·　选择星火',
    '<p>选择一项带入裂隙，效果保留到本局结束</p><div class="cards">' +
      a.offers
        .map(
          (id, i) =>
            '<article><strong class="star star-' +
            i +
            '">' +
            icon(id, 6) +
            '</strong><h3>' +
            upgrades[id].name +
            '</h3>' +
            button('choose:' + id, '选择 ' + (i + 1), true) +
            '</article>',
        )
        .join('') +
      '</div><p>种子 ' +
      a.seed +
      '　·　刷新页面将放弃本局</p>',
    74,
  )
}
export function reward(a: Run) {
  const shop = a.room.kind === 'shop',
    list = shop ? a.room.stock : a.room.loot
  modal(
    (shop ? '地下商店' : chestNames[a.room.tier] + '宝箱') + '　·　' + a.gold + ' 金',
    '<div class="cards">' +
      list
        .map(
          (k) =>
            '<article><h3>' +
            icon(k, 2.5) +
            catalog[k].name +
            '</h3>' +
            (arms[k] ? desc(k) : describeItem(k)) +
            '<div class="row">' +
            button(
              'take:' + k,
              shop ? catalog[k].price + ' 金购入' : '拾取',
              true,
              shop && a.gold < catalog[k].price,
            ) +
            '</div></article>',
        )
        .join('') +
      '</div>' +
      button('close', '返回'),
    76,
  )
}
export function prop(p: Pen, a: Run) {
  const r = a.room
  if (r.ground.length) {
    p.star(257, 133, 4)
    p.glow(257, 133, 17, '#ffd672a0')
  }
  if (r.kind === 'boss' && r.cleared) portal(p, 240, 133, a.time)
  if (r.kind === 'chest') {
    p.r(224, 117, 32, 23, '#1a192b')
    p.r(225, 118, 30, 20, '#9a4b33')
    p.r(225, 123, 30, 3, ['#b18a60', '#c0d8df', '#f6b547', '#6ceeff', '#fc81ce'][r.tier])
    p.r(237, 122, 6, 7, '#ffdf7a')
    if (r.opened) p.r(226, 117, 28, 7, '#121426')
    if (r.loot.length) p.glow(240, 118, 25, '#fff583aa')
  }
  if (r.kind === 'shop') {
    for (let j = 0; j < 6; j++) p.r(216 + 8 * j, 110, 8, 15, j % 2 ? '#d55042' : '#fff4bf')
    p.r(216, 126, 48, 14, '#844937')
    p.r(217, 127, 46, 3, '#f0b964')
  }
  if (r.kind === 'event') {
    for (const s of [-1, 1]) {
      p.line(240 + s * 5, 129, 240 + s * 13, 110, ['#fff7c6', '#e87d4f', '#f1b948'][r.statue], 3)
      if (!r.statue) p.oval(240 + s * 11, 118, 5, 9, '#badad9')
    }
    p.oval(240, 137, 15, 5, '#253340')
    p.r(230, 126, 20, 11, '#a1a0a0')
    p.oval(240, 116, 8, 11, ['#b6cdc9', '#e56965', '#ecc052'][r.statue])
    p.r(236, 115, 9, 3, '#28334a')
    p.r(238, 116, 2, 1, '#fff89c')
    p.r(242, 116, 2, 1, '#fff89c')
    if (!r.opened) {
      p.glow(240, 115, 29, '#69ffe4bf')
      p.star(240, 101, 3)
    }
  }
}
export function result(a: Run) {
  const name = (id: string) => arms[id].name
  return `<p>${heroes[a.p.hero].name}　·　${a.themes.join(' → ')}　·　${clock(a.time)}</p><p>试炼 ${a.trials}　　复活 ${a.revives}　　击败 ${a.kills}　　清房 ${a.clearedCount}　　种子 ${a.seed}</p><p>最终装备　${a.score().weaponsAtEnd.map(name).join(' / ')}</p><p>使用记录　${[...a.used].map(name).join('、') || '无'}</p><p class="money">获得 ${a.gold + a.spent}　消费 ${a.spent}　带回 ${a.victory ? a.gold : Math.floor(a.gold / 2)} 金</p>
 <details class="breakdown"><summary>分层战报</summary>
 <p>生命统计含献祭和成长，不含护盾与复活。武器占比按主攻击次数计算。</p>
 ${a
   .report()
   .map(
     (v, i) =>
       `<p><b>${a.themes[i]}　${clock(v.seconds)}　击败 ${v.kills}</b>　收入 ${v.earned}　支出 ${v.spent}<br>失血 ${num(v.lost)}　治疗 ${num(v.healed)}　耗蓝 ${num(v.mana)}　${v.weapons.map((o) => name(o.id) + ' ' + o.percent + '%').join('、')}</p>`,
   )
   .join('')}
 </details>`
}
