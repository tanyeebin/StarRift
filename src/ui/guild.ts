import { planChance, goldKing } from '../data/balance'
import { design } from '../data/heirlooms'
import { bossName } from '../data/rivals'
import { menu, zoo } from '../data/inn'
import { heroes } from '../data/heroes'
import { plans, arms } from '../data/weapons'
import { items } from '../data/items'
import { counters, sites, mod, cost, stones, slots, elixirs, transact } from '../systems/guild'
import { store } from '../systems/save'
import { button, modal, toast } from './menu'
import { icon } from '../art/atlas'
import { home } from './hub'
const btn = (id: string, label: string, hot = false, off = false) => button('guild:' + id, label, hot, off)
export function hall(action: string, seated: boolean) {
  let [, op = '', id = '', k = '', value = ''] = action.split(':')
  if (op === 'den' && zoo[id] && !store.data.guild.pets.includes(id)) {
    const [name, fee, desc] = zoo[id],
      n = 3 + Object.keys(zoo).indexOf(id)
    return modal(
      '确认领养 · ' + name,
      '<div class="adopt" style="background-position:' +
        (n % 5) * 25 +
        '% ' +
        Math.floor(n / 5) * 25 +
        '%"></div><p>' +
        desc +
        '</p><p>永久领养并出战　' +
        store.data.metaGold +
        ' → ' +
        (store.data.metaGold - fee) +
        ' 金</p>' +
        btn('adopt:' + id, '确认领养 · ' + fee + ' 金', true, store.data.metaGold < fee) +
        btn('visitden', '取消'),
    )
  }
  if (op === 'adopt') {
    if (!zoo[id] || store.data.guild.pets.includes(id)) return
    op = 'den'
  }
  if (['craft', 'order', 'skin', 'build', 'up', 'look', 'set', 'bar', 'den', 'lab'].includes(op)) {
    const ok = store.change((s) => transact(s, op, id, k, value))
    if (!ok) toast(store.error || '交易未生效')
    else home(seated)
    if (op === 'craft' || op === 'order') op = 'plans'
    else if (op === 'skin') op = ''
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
    modal(
      name + '　✦　' + gold + ' 金',
      '<div class="hall"><div style="flex:1;min-width:0">' + body + '</div></div>',
      npc < 0 ? 84 : 68,
      npc < 0 ? -1 : 9 + npc,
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
  if (op === 'plans') {
    const order = [...plans].sort((a, b) => Number(g.plans.includes(b)) - Number(g.plans.includes(a)))
    const pages = Math.ceil(order.length / 3)
    const page = Number.isInteger(+id) ? +id : Math.floor(order.indexOf(id) / 3)
    return show(
      '蓝图锻造 · 融合级',
      '<p>首领战后拾取并带回 · 锻造永久解锁，每局可携带一件</p><div class="services">' +
        order
          .slice(page * 3, page * 3 + 3)
          .map((k) => {
            const made = g.built.includes(k),
              found = g.plans.includes(k),
              { index, fee } = design[k]
            return btn(
              (made ? 'order:' : 'craft:') + k,
              icon(k) +
                arms[k].name +
                ' · ' +
                (k === 'crown' ? '米达斯' : bossName(Math.floor(index / 3), index % 3)) +
                ' · ' +
                Math.round(
                  100 * (k === 'crown' ? goldKing.planChance : planChance[Math.floor(index / 9) + 1]),
                ) +
                '%' +
                ' · ' +
                (made
                  ? s.order === k
                    ? '已装备 · 卸下'
                    : '携带'
                  : (found ? '研究 ' : '未收集 · ') + fee + ' 金') +
                '<br><small>' +
                arms[k].info +
                '</small>',
              s.order === k,
              !found || (!made && gold < fee),
            )
          })
          .join('') +
        '</div>' +
        btn('plans:' + ((page + pages - 1) % pages), '◀') +
        ' ' +
        (page + 1) +
        ' / ' +
        pages +
        ' ' +
        btn('plans:' + ((page + 1) % pages), '▶') +
        btn('forge', '武器强化') +
        button('close', '返回大厅'),
      0,
    )
  }
  if (op === 'forge' || op === 'list') {
    const page = op === 'list' ? Number(id) : 0
    show(
      sites.forge[0],
      btn('plans', '蓝图锻造') +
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
    if (!lab) {
      const catalog = bar ? menu : zoo
      return show(
        sites[key][0],
        '<div class="shelves ' +
          key +
          '">' +
          Object.entries(catalog)
            .map(([i, [name, price, info]], j) => {
              const active = bar ? s.drink === i : g.pet === i,
                fee = !bar && g.pets.includes(i) ? 0 : price,
                n = j + (bar ? 15 : 3)
              return btn(
                key + ':' + i,
                '<i style="background-position:' +
                  (n % 5) * 25 +
                  '% ' +
                  Math.floor(n / 5) * 25 +
                  '%"></i><b>' +
                  name +
                  '</b><small>' +
                  info +
                  '</small><strong>' +
                  (active ? (bar ? '已备好' : '休息') : fee ? fee + ' 金' : '出战') +
                  '</strong>',
                active,
                !!(bar && s.drink) || gold < fee,
              )
            })
            .join('') +
          '</div>' +
          (!bar && g.pets.includes('cat')
            ? btn('den:cat', g.pet === 'cat' ? '雪靴猫 · 休息' : '雪靴猫 · 出战')
            : '') +
          done,
        bar ? 1 : -1,
      )
    }
    return show(
      sites.lab[0],
      '<p>出发前限调一瓶 · 自动装入背包</p><div class="services">' +
        elixirs
          .map((i) =>
            btn(
              'lab:' + i,
              icon(i, 2.6) +
                items[i].name +
                ' · ' +
                items[i].info +
                (s.flask === i ? ' 已备好' : ' · 2 金'),
              s.flask === i,
              !!s.flask || gold < 2,
            ),
          )
          .join('') +
        '</div>' +
        done,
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
