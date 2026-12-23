import { idol } from '../art/guild'
import { drawVenue } from '../art/venues'
import { lootSprite, icon } from '../art/atlas'
import { heroes } from '../data/heroes'
import type { Run } from '../systems/run'
import { labels, dirs } from '../world/map'
import { button, modal, localize } from './menu'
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
    html += `<span style="left:${x}cqw;top:${y}cqw;${r === a.room ? 'background:#ecb651;color:#1c1832' : r.cleared && r.visited ? 'color:#89ffe0' : ''}">${r.visited || a.companion === 'owl' ? (mini ? localize(labels[r.kind])[0] : labels[r.kind]) : '?'}</span>`
  }
  return `<div class="map ${mini ? 'mini' : ''}" style="width:${w * u}cqw;height:${h * u}cqw;font-size:${u * 0.26}cqw">${html}</div>`
}
export function options(a: Run) {
  modal(
    a.challenge
      ? '◆ ' + a.depth + ' · 选择星火'
      : a.stageChoice
        ? a.floor + '-' + a.stage + ' · 选择星火'
        : '第 ' + (a.floor + 1) + ' 层　·　选择星火',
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
      '</div>' +
      (a.watches ? button('rewind', '命运怀表 ×' + a.watches) : '') +
      '<p>种子 ' +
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
            icon(k, shop ? 3.1 : 6) +
            catalog[k].name +
            '</h3>' +
            (arms[k] ? desc(k) : describeItem(k)) +
            '<div class="row">' +
            button(
              'take:' + k,
              shop ? (catalog[k].price || 3) + ' 金购入' : '拾取',
              true,
              shop && a.gold < (catalog[k].price || 3),
            ) +
            '</div></article>',
        )
        .join('') +
      '</div>' +
      (shop ? button('restock', '付费刷新 · 1 金', false, a.gold < 1) : '') +
      button('close', '返回'),
    shop ? 78 : 52,
    shop ? 8 : a.room.tier,
  )
}
export function prop(p: Pen, a: Run, reveal = 0) {
  const r = a.room

  if (a.finalLoot) {
    portal(p, 159, 133, a.time)
    if (a.fastExit) {
      const x = 321,
        y = 132,
        t = a.time
      p.glow(x, y, 53, '#bf41ff88')
      ;['#230f3d', '#f2a857', '#542d76', '#ff9efa', '#481081', '#190b39'].forEach((c, i) =>
        p.oval(x, y, 25 - i * 2, 33 - i * 2, c),
      )
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 25; i++) {
          const theta = t * 2 + i * 0.15 + (j * Math.PI * 2) / 3
          p.r(
            x + Math.cos(theta) * i * 0.56,
            y + Math.sin(theta) * i * 0.87,
            2,
            2,
            i < 13 ? '#fff1cb' : '#c868ff',
          )
        }
      for (const d of [-1, 1])
        for (let j = 0; j < 3; j++) {
          const u = x + d * (23 + j * 4),
            v = y + 6 - j * 8 + Math.sin(t * 3 + j) * 2
          p.line(u, v, u + d * 6, v - 10, '#f2aa58', 3)
          p.star(u + d * 6, v - 10, 2, '#fff4c0')
        }
      p.star(x, y - 33, 6, '#ffdb75')
      p.star(x, y - 33, 3, '#ffffff')
    }
  } else if ((r.kind === 'portal' || r.kind === 'boss') && r.cleared) portal(p, 240, 133, a.time)
  drawVenue(p, r, a.time, reveal)
  if (a.shrineGold) {
    p.oval(322, 136, 31, 9, '#532f22')
    p.oval(322, 134, 30, 8, '#ffc544')
    p.oval(322, 133, 28, 7, '#892f28')
    for (const side of [-1, 1])
      for (let j = 0; j < 5; j++) {
        const x = 322 + side * (19 + 4 * j)
        for (let l = 0; l < ((j * 5) % 7) + 2; l++) {
          p.oval(x, 137 - l * 2, 4, 2, '#a74611')
          p.oval(x, 136 - l * 2, 3, 1, '#ffdd59')
        }
        p.star(x, 126 - j, 2, j % 2 ? '#fe648b' : '#41eaff')
      }
  }
  if (a.shrineGold || (a.usurper && a.enemies[0]?.appear > 0)) {
    p.glow(322, 119, 42, '#ffad3377')
    const f = a.usurper ? a.enemies[0].appear / 1.2 : 1
    for (let i = 0; i < 49; i++) {
      const x = 322 + Math.cos(i * 3.73) * f * 32,
        y = 139 - Math.abs(Math.sin(i * 5.22)) * 8
      p.oval(x, y, 3, 2, '#ac5418')
      p.r(x - 2, y - 1, 4, 1, '#ffe959')
    }
    p.g.drawImage(idol, 144, 240, 48, 48, 293, 78, 58, 58)
    if (a.usurper) p.r(320, 95, 7, 2, 'red')
    else p.star(323 + Math.cos(a.time) * 27, 104 + Math.sin(a.time * 2) * 12, 3, '#fff2ac')
  }
}
export function result(a: Run) {
  const name = (id: string) => arms[id].name
  return `<p>${heroes[a.p.hero].name}　·　${a.themes.length > 6 ? '… → ' + a.themes.slice(-6).join(' → ') : a.themes.join(' → ')}　·　${clock(a.time)}</p><p>试炼 ${a.trials}　　复活 ${a.revives}　　击败 ${a.kills}　　清房 ${a.clearedCount}　　种子 ${a.seed}</p><p>最终装备　${a.score().weaponsAtEnd.map(name).join(' / ')}</p><p>使用记录　${[...a.used].map(name).join('、') || '无'}</p><p class="money">获得 ${a.gold + a.spent}　消费 ${a.spent}　带回 ${a.fullPayout ? a.gold : Math.floor(a.gold / 2)} 金</p>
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

export function floorLoot(p: Pen, a: Run) {
  const counts = new Map<string, number>()
  for (const v of a.room.ground) {
    const { x, y } = a.spot(v),
      key = x + ',' + y,
      n = counts.get(key) ?? 0
    counts.set(key, n + 1)
    const foot = Math.round(x),
      u = foot + (Math.hypot(a.p.x - x, a.p.y - y) < 16 ? (x > 355 ? -20 : 20) : 0),
      b = Math.round(y),
      h = b - 15 - Math.round(Math.sin(a.time * 4) * 2)
    p.oval(foot, b, 8, 3, '#ffca48')
    p.oval(foot, b, 6, 2, '#381933')
    p.line(foot, b - 1, u, h, '#ffdf88')
    p.glow(u, h, 14, '#ffae3699')
    lootSprite(p, 'id' in v ? v.id : v.item, u, h)
    p.star(u + 7, h - 6, 1)
    if (n) {
      p.g.fillStyle = '#fff'
      p.g.font = 'bold 8px monospace'
      p.g.fillText('×' + (n + 1), u + 7, h + 5)
    }
  }
}
