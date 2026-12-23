import { planChance, goldKing } from '../data/balance'
import { design, designs } from '../data/heirlooms'
import { menu } from '../data/inn'
import { buffs, upgrades, talents, wealth } from '../data/rewards'
import { biomes } from '../data/biomes'
import { bossName, sentries, roaming, flying } from '../data/rivals'
import { captains } from '../systems/captains'
import { labels } from '../world/map'
import { sanctuary } from '../art/sanctuary'
import { icon } from '../art/atlas'
import { arms, recipes } from '../data/weapons'
import { items, describeItem } from '../data/items'
import { button, modal } from './menu'
import { desc } from './hub'

const sections = [
  '普通武器',
  '珍贵武器',
  '传说武器',
  '融合配方',
  '消耗品',
  '敌人',
  '首领',
  '地图主题',
  '房间类型',
  '所有增益',
  '武器蓝图',
]
export function journal(section = 0, selected = '') {
  const tabs = sections.map((name, i) => button('book:' + i, name, i === section)).join('')
  if (section === 9) return perkBook(selected, tabs)
  if (section >= 5 && section < 9) return bestiary(section, Number(selected) || 0, tabs)
  const list =
    section === 10
      ? designs.map((d) => d.id)
      : section === 4
        ? Object.keys(items)
        : Object.keys(arms).filter((k) => arms[k].price === (section + 1) % 4 && !design[k])
  const id = list.includes(selected) ? selected : list[0]
  const def = items[id] ?? arms[id]

  const pool = recipes[id]
  const detail = items[id] ? describeItem(id) : desc(id)
  const source =
    (section === 3 || section === 10) && !pool
      ? id === 'crown'
        ? '米达斯 · ' + Math.round(goldKing.planChance * 100) + '% · 蓝图在房心 · ' + design[id].fee + ' 金'
        : bossName(Math.floor(design[id].index / 3), design[id].index % 3) +
          ' · ' +
          Math.round(planChance[design[id].floor] * 100) +
          '% · 拾取首领蓝图后，在铁匠铺锻造 · ' +
          design[id].fee +
          ' 金'
      : pool
        ? '从下列材料中任选两种不同的武器，在安全房间或清场后融合。'
        : def.price +
          ' 金　·　' +
          (items[id] ? ['普通', '珍贵', '传说'][def.price - 2] + '，每格最多 6 件' : sections[section])
  const materials = pool?.map((k) => '<span>' + icon(k, 2) + arms[k].name + '</span>').join('') || ''
  const entries = list
    .map((k) =>
      button(
        'book:' + section + ':' + k,
        icon(k, section === 10 ? 2.45 : 3) + '<span>' + (items[k] ?? arms[k]).name + '</span>',
        k === id,
      ),
    )
    .join('')
  modal(
    '星港图鉴',
    '<div class="row folio">' +
      tabs +
      '</div><div class="journal"><div class="shelf' +
      (section === 10 ? ' planShelf' : '') +
      '">' +
      entries +
      '</div><div class="reading">' +
      icon(id, 8) +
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

function bestiary(section: number, index: number, tabs: string) {
  const cards: { name: string; info: string; art: (size: number) => string }[] = []
  function plate(n: number, actor = false) {
    return (s: number) =>
      `<i style="display:block;margin:auto;width:${s}cqw;height:${s}cqw;background:url('${import.meta.env.BASE_URL}assets/${actor ? 'actors' : 'court192'}.png') -${(actor ? (n % 4) * 4 : n % 6) * s}cqw -${Math.floor(n / (actor ? 4 : 6)) * s}cqw / ${actor ? 1600 : 600}% auto no-repeat;image-rendering:pixelated"></i>`
  }
  biomes.forEach((b, k) => {
    if (section === 5) {
      b.cast.forEach(([name, hp], j) =>
        cards.push({ name, info: b.name + ' · 基础生命 ' + hp, art: plate(52 + 4 * k + j, true) }),
      )
      cards.push({ name: sentries[k], info: b.name + ' · 特殊守卫', art: plate(42 + k) })
      if (k < 9)
        cards.push(
          { name: roaming[k], info: b.name + ' · 游荡者', art: plate(96 + k, true) },
          { name: captains[k], info: b.name + ' · 精英统领', art: plate(33 + k) },
          {
            name: flying[k] + '领主',
            info: b.name + ' · 飞行统领',
            art: plate(k >= 7 ? 156 + k - 7 : 45 + k, true),
          },
        )
    }
    if (section === 6)
      for (let j = 0; j < 3; j++)
        cards.push({
          name: bossName(k, j),
          info: b.name + ' · 基础生命 ' + b.hp + ' · 蓝图 · ' + designs[3 * k + j].name,
          art: plate(3 * k + j),
        })
    if (section === 7) {
      const url = sanctuary([], k, 'boss').toDataURL()
      cards.push({
        name: b.name,
        info: '第 ' + (1 + Math.floor(k / 3)) + ' 层 · ' + [0, 1, 2].map((j) => bossName(k, j)).join(' / '),
        art: (s) => '<img style="width:' + s + 'cqw" src="' + url + '">',
      })
    }
  })
  if (section === 6)
    cards.push({
      name: '万金之主 · 米达斯',
      info: '第 2 小关雕像房 · 偷取金币召唤 · 蓝图 · 金权',
      art: (s) =>
        '<div style="margin:auto;width:' +
        s +
        'cqw;height:' +
        s +
        'cqw;background:url(' +
        import.meta.env.BASE_URL +
        'assets/midas13.png) 0 0/400%"></div>',
    })
  if (section === 8)
    Object.values(labels).forEach((name, i) =>
      cards.push({
        name,
        info: [
          '出发与整备。前三层第二小关有黑市，第三小关有复活祭坛。',
          '消灭全部波次后开门',
          '击败统领与随从',
          '宝箱分五档，靠近按 E 开启',
          '可用本局金币购买或刷新',
          '靠近雕像按 E 互动',
          '击败守关者，挑战下一层',
          '每层前两关通过传送进入下一关',
        ][i],
        art: (s) =>
          '<span style="font-size:' +
          s * 0.75 +
          'cqw;color:#f1ca72">' +
          ['⌂', '⚔', '♞', '▣', '⚖', '♜', '♛', '◎'][i] +
          '</span>',
      }),
    )
  const c = cards[index] || cards[0]
  modal(
    '星港图鉴',
    '<div class="row folio">' +
      tabs +
      '</div><div class="journal"><div class="shelf">' +
      cards.map((v, i) => button('book:' + section + ':' + i, v.art(3.7) + v.name, i === index)).join('') +
      '</div><div class="reading">' +
      c.art(17) +
      '<h3>' +
      c.name +
      '</h3><p>' +
      c.info +
      '</p></div></div>' +
      button('close', '返回'),
    88,
  )
}

function perkBook(selected: string, tabs: string) {
  const groups = ['全部', '出发整备', '关卡奖励', '特殊天赋', '金币增益', '酒馆饮品', '神恩与遗物']
  const cards: {
    group: number
    name: string
    effect: string
    source: string
    art: (size: number) => string
  }[] = []
  function add(
    group: number,
    id: string,
    name: string,
    effect: string,
    source: string,
    art = (size: number) => icon(id, size),
  ) {
    cards.push({ group, name, effect, source, art })
  }
  for (const [id, entry] of Object.entries(buffs))
    add(1, id, entry.name, '出发时生效，每次整备限购一项。', '工匠商店 · ' + entry.price + ' 金')
  for (const [id, entry] of Object.entries(upgrades)) {
    const [name, info] = entry.name.split(' · ')
    const note =
      id === 'rapid'
        ? '攻击间隔最低为初始值的 75%。'
        : id === 'speed'
          ? '移速加成上限 15%。'
          : id.startsWith('gift')
            ? '需要背包或武器栏有空位。'
            : id.startsWith('life') || id.startsWith('mana')
              ? '同时回复等量生命或法术。'
              : '选择后立即生效。'
    add(
      id in wealth ? 4 : id in talents ? 3 : 2,
      id,
      name,
      (info || note) + (id in wealth ? '（仅本局金币）' : ''),
      '选择星火 · 女神祝福 · 贪婪之神',
    )
  }
  Object.entries(menu).forEach(([id, [name, price, info]], j) => {
    const n = j + 15
    add(
      5,
      id,
      name,
      info,
      '月桂酒馆 · ' + price + ' 金',
      (size) =>
        '<i class="brew" style="width:' +
        size +
        'cqw;height:' +
        size +
        'cqw;background-position:' +
        (n % 5) * 25 +
        '% ' +
        Math.floor(n / 5) * 25 +
        '%"></i>',
    )
  })
  add(6, 'def', '神恩 · 五次免伤', '抵挡五次伤害。', '神明之酿')
  add(6, 'attack', '神恩 · 攻击 +2', '主伤害 +2', '神明之酿')
  add(6, 'life', '神恩 · 生命 +4', '生命上限 +4', '神明之酿')
  add(6, 'midas', '王冠遗物', '每次清房多得 1 金', '万金之主 · 米达斯')
  add(
    6,
    'coins',
    '金铸神恩',
    '每献上 4 金，攻击与护盾各加 1，向上取整，最多加 6。',
    '贪婪之神 · 献祭至多 24 金',
  )
  const scroll = selected.endsWith('-card') ? (document.querySelector('.perks .shelf')?.scrollTop ?? 0) : 0
  const [g, k] = selected.split('-').map(Number),
    group = groups[g] ? g : 0
  const list = cards.filter((v) => !group || v.group === group)
  const active = list[k] ? k : 0,
    c = list[active]
  modal(
    '星港图鉴',
    '<div class="row folio">' +
      tabs +
      '</div><div class="row perkTabs">' +
      groups.map((v, i) => button('book:9:' + i + '-0', v, i === group)).join('') +
      '</div><div class="journal perks"><div class="shelf">' +
      list
        .map((v, i) =>
          button(
            'book:9:' + group + '-' + i + '-card',
            v.art(2.5) + '<span>' + v.name + '</span>',
            i === active,
          ),
        )
        .join('') +
      '</div><div class="reading"><div class="money">' +
      groups[c.group] +
      '　·　' +
      (active + 1) +
      ' / ' +
      list.length +
      '</div>' +
      c.art(7) +
      '<h3>' +
      c.name +
      '</h3><p>' +
      c.effect +
      '</p><small>' +
      c.source +
      '</small></div></div>' +
      button('close', '返回'),
    88,
  )
  const shelf = document.querySelector<HTMLElement>('.perks .shelf')!
  const current = shelf.querySelector<HTMLElement>('.gold')!
  shelf.scrollTop = scroll
  if (current.offsetTop < scroll || current.offsetTop + current.offsetHeight > scroll + shelf.clientHeight)
    shelf.scrollTop = current.offsetTop - shelf.clientHeight / 2
}
