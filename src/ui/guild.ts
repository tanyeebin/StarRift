import { heroes } from '../data/heroes'
import { arms } from '../data/weapons'
import { items } from '../data/items'
import {
  counters,
  sites,
  mod,
  cost,
  stones,
  slots,
  drinks,
  elixirs,
  pets,
  transact,
} from '../systems/guild'
import { store } from '../systems/save'
import { button, modal, toast } from './menu'
import { icon } from '../art/atlas'
import { home } from './hub'
const btn = (id: string, label: string, hot = false, off = false) => button('guild:' + id, label, hot, off)
export function hall(action: string, seated: boolean) {
  let [, op = '', id = '', k = '', value = ''] = action.split(':')
  if (['skin', 'build', 'up', 'look', 'set', 'bar', 'den', 'lab'].includes(op)) {
    const ok = store.change((s) => transact(s, op, id, k, value))
    if (!ok) toast(store.error || '交易未生效')
    else home(seated)
    if (op === 'skin') op = ''
    else if (op === 'build') op = ok ? (id === 'forge' ? id : 'visit' + id) : ''
    else if (['up', 'look', 'set'].includes(op)) op = 'detail'
    else op = 'visit' + op
  }
  const s = store.data,
    g = s.guild,
    ids = Object.keys(arms),
    gold = s.metaGold
  const done = btn('', '公会建设') + button('close', '返回大厅')
  const show = (name: string, body: string, npc = -1) => {
    const art =
      npc < 0
        ? ''
        : '<div class="artisan" style="background-image:url(' +
          import.meta.env.BASE_URL +
          'assets/guild.png);background-position:' +
          npc * 50 +
          '% 0%"></div>'
    modal(
      name + '　✦　' + gold + ' 金',
      '<div class="hall">' + art + '<div style="flex:1">' + body + '</div></div>',
      84,
    )
  }
  if (op === 'site') {
    const site = counters.find((c) => c.key === id)
    if (!site) return
    if (!g.sites.includes(id)) {
      const [name, fee] = sites[id]
      return show(
        name,
        '<h3>' +
          site.description +
          '</h3><p>一次建造，永久开放</p>' +
          (gold < fee ? '<p>还差 ' + (fee - gold) + ' 金</p>' : '') +
          '<div class="services">' +
          btn('build:' + id, '建造 · ' + fee + ' 金', true, gold < fee) +
          '</div>' +
          done,
        id === 'forge' ? 0 : id === 'bar' ? 1 : -1,
      )
    }
    op = id === 'forge' ? 'forge' : 'visit' + id
  }
  if (op === 'forge' || op === 'list') {
    const page = op === 'list' ? Number(id) : 0
    show(
      sites.forge[0],
      '<div class="catalogue">' +
        ids
          .slice(page * 12, page * 12 + 12)
          .map((i) => btn('detail:' + i, icon(i, 2.6) + arms[i].name + ' +' + (g.forge[i]?.level ?? 0)))
          .join('') +
        '</div><p>' +
        btn('list:' + (page - 1), '◀', false, page === 0) +
        '　' +
        (page + 1) +
        ' / ' +
        Math.ceil(ids.length / 12) +
        '　' +
        btn('list:' + (page + 1), '▶', false, (page + 1) * 12 >= ids.length) +
        '</p>' +
        done,
      0,
    )
  } else if (op === 'detail' || op === 'socket') {
    const m = g.forge[id] ?? mod(),
      fee = cost(id, m.level),
      title = icon(id, 5) + arms[id].name + ' +' + m.level + '　伤害 +' + 5 * m.level + '%'
    if (op === 'socket') {
      const price = m.stones[+k] ? 10 : 5
      show(
        title,
        '<p>附魔 ' +
          (+k + 1) +
          '　' +
          (price === 10 ? '替换' : '镶嵌') +
          ' · ' +
          price +
          ' 金</p><div class="services">' +
          Object.entries(stones)
            .map(([key, v]) =>
              btn('set:' + id + ':' + k + ':' + key, v, false, m.stones.includes(key) || gold < price),
            )
            .join('') +
          '</div>' +
          btn('detail:' + id, '返回'),
        0,
      )
    } else
      show(
        title,
        '<div class="services">' +
          (m.level === 5
            ? btn('look:' + id, m.base ? '换上强化外观' : '恢复原本外观', true)
            : btn('up:' + id, '强化 +5% · ' + fee + ' 金', true, gold < fee)) +
          Array.from({ length: slots(id) }, (_, j) =>
            btn(
              'socket:' + id + ':' + j,
              '附魔 ' + (j + 1) + '　' + (stones[m.stones[j]] || '空槽'),
              false,
              j > m.stones.length,
            ),
          ).join('') +
          '</div>' +
          btn('list:' + Math.floor(ids.indexOf(id) / 12), '武器目录') +
          button('close', '返回大厅'),
        0,
      )
  } else if (op.startsWith('visit')) {
    const key = op.slice(5),
      bar = key === 'bar',
      lab = key === 'lab'
    const list = bar
      ? drinks
      : lab
        ? Object.fromEntries(elixirs.map((i) => [i, icon(i, 2.6) + items[i].name + ' · ' + items[i].info]))
        : pets
    show(
      sites[key][0],
      '<p>' +
        (bar
          ? '出发前限饮一杯 · 本局生效'
          : lab
            ? '出发前限调一瓶 · 自动装入背包'
            : '永久领养 · 同时出战一只') +
        '</p><div class="services">' +
        Object.entries(list)
          .map(([i, label]) => {
            const picked = bar ? s.drink === i : lab ? s.flask === i : g.pet === i,
              fee = bar ? 3 : lab ? 2 : g.pets.includes(i) ? 0 : 8
            return btn(
              key + ':' + i,
              label + '　' + (picked ? (bar || lab ? '已备好' : '休息') : fee ? fee + ' 金' : '出战'),
              picked,
              !!(bar ? s.drink : lab ? s.flask : false) || gold < fee,
            )
          })
          .join('') +
        '</div>' +
        done,
      bar ? 1 : -1,
    )
  } else
    show(
      '星港 · 公会建设',
      '<div class="services">' +
        Object.entries(sites)
          .map(([i, [name, n]]) =>
            g.sites.includes(i)
              ? btn(i === 'forge' ? i : 'visit' + i, name + '　进入', true)
              : btn('build:' + i, name + '　建造 · ' + n + ' 金', false, gold < n),
          )
          .join('') +
        btn(
          'skin:' + s.selectedCharacterId,
          heroes[s.selectedCharacterId].name +
            ' · ' +
            (g.worn.includes(s.selectedCharacterId)
              ? '换回原装'
              : g.skins.includes(s.selectedCharacterId)
                ? '穿上星霜礼装'
                : '星霜礼装 · 12 金'),
          false,
          !g.skins.includes(s.selectedCharacterId) && gold < 12,
        ) +
        '</div>' +
        button('close', '返回大厅'),
      2,
    )
}
