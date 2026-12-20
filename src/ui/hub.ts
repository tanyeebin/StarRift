import { counters } from '../systems/guild'
import { icon } from '../art/atlas'
import { heroes } from '../data/heroes'
import { arms } from '../data/weapons'
import { buffs } from '../data/rewards'
import { store, training } from '../systems/save'
import { button, modal, tag, drawUI, localize } from './menu'
import { clock } from './hud'
export function home(seated = false) {
  const s = store.data
  drawUI(
    '<div class="practice"></div>' +
      tag(56, 14, '星港据点 Lv.' + s.difficulty) +
      tag(426, 14, '余款　' + s.metaGold + ' 金') +
      counters
        .map(({ x, key, label }) =>
          tag(x, 77, button('guild:site:' + key, label, s.guild.sites.includes(key))),
        )
        .join('') +
      tag(240, 86, button('go', '进入裂隙', true)) +
      tag(240, 151, button('guild', '公会建设')) +
      tag(124, 151, button('weapon', '工匠商店')) +
      tag(350, 151, button('roster', heroes[s.selectedCharacterId].name + ' · 角色台')) +
      tag(125, 216, button('seat', seated ? '起身' : '入座')) +
      tag(350, 210, button('board', '战绩布告栏')) +
      '<div class="prep">' +
      [s.prepWeaponId ? arms[s.prepWeaponId].name : '', s.prepBuffId ? buffs[s.prepBuffId].name : '']
        .filter(Boolean)
        .join('　·　') +
      '</div><div class="hubnav">' +
      button('back', '返回标题') +
      button('book:0', '星港图鉴') +
      button('seed', '指定种子') +
      (training ? button('train', '森林演练') : '') +
      '</div>',
  )
}
export function board() {
  modal(
    '公会委托　·　最快通关',
    '<div class="notice"><strong>潮核讨伐令</strong><br>种子 92　·　从 1-3 挑战潮核巨蟹（不计排名）　' +
      button('contract', '接受并出发', true) +
      '</div>' +
      (store.data.topRuns
        .map(
          (r, i) =>
            `<p>第 ${i + 1} 名　${clock(r.elapsedMs / 1000)}　${heroes[r.characterId].name}　${new Date(r.timestamp).toLocaleDateString()}　种子 ${r.seed}<br>终局　${r.weaponsAtEnd.map((k) => arms[k].name).join(' / ')}　·　使用　${r.usedWeaponIds.map((k) => arms[k].name).join('、')}</p>`,
        )
        .join('') || '<p>还没有通关记录</p>'),
    74,
  )
  document.querySelector('.panel')!.insertAdjacentHTML('beforeend', localize(button('close', '返回')))
}
export function desc(id: string) {
  const w = arms[id]
  return `伤害 ${w.dmg}${w.max !== w.dmg ? '–' + w.max : ''}　间隔 ${w.cd} 秒${w.charge ? '　蓄力 ' + w.charge + ' 秒' : ''}<br>${w.info}${w.wait ? '　冷却 ' + w.wait + ' 秒' : ''}${w.mana ? '（' + w.mana + ' 蓝）' : ''}`
}
export function market(tab: 'weapon' | 'buff') {
  const s = store.data,
    done = tab === 'weapon' ? s.weaponPurchased : s.buffPurchased
  const html = s.hubStock[tab]
    .map((id) => {
      const d = tab === 'weapon' ? arms[id] : buffs[id]
      return `<article><h3>${icon(id)}${d.name}</h3><p>${tab === 'weapon' ? desc(id) : '仅下一局生效'}</p>${button('buy:' + tab + ':' + id, done ? '本类已购买' : d.price + ' 金 · ' + (d.price > s.metaGold ? '不足' : '购入'), true, done || s.metaGold < d.price)}</article>`
    })
    .join('')
  modal(
    '星港工匠　·　' + s.metaGold + ' 金',
    '<div class="row">' +
      button('weapon', '武器', tab === 'weapon') +
      button('buff', '增益', tab === 'buff') +
      '</div><div class="cards">' +
      html +
      '</div><div class="row">' +
      button(
        'roll:' + tab,
        s.sharedRerolls ? '共享刷新　' + s.sharedRerolls + ' / 3' : '付费刷新 · 1 金',
        false,
        done || (!s.sharedRerolls && !s.metaGold),
      ) +
      button('close', '返回') +
      '</div>',
    78,
    8,
  )
}
export function backup() {
  const url = URL.createObjectURL(new Blob([store.raw], { type: 'application/json' })),
    el = document.createElement('a')
  el.href = url
  el.download = 'star-rift.json'
  el.click()
  setTimeout(() => URL.revokeObjectURL(url), 500)
}
