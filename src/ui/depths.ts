import { wardrobe } from '../data/finery'
import { store } from '../systems/save'
import { rites, modes, price, milestones } from '../data/fate'
import { bossName } from '../data/rivals'
import { tag, button, drawUI, modal } from './menu'
const tr = (cn: string, en: string) => (store.data.settings.language === 'en' ? en : cn)
export const sites = [
  { x: 112, y: 90, id: 'stars' },
  { x: 240, y: 90, id: 'infinite' },
  { x: 367, y: 90, id: 'arena' },
  { x: 54, y: 199, id: 'up' },
]
export function lower() {
  drawUI(
    tag(62, 14, tr('星港地下 · B1', 'Starport · B1')) +
      tag(420, 14, store.data.metaGold + ' 金') +
      sites
        .map(({ x, y, id }, i) =>
          tag(
            x,
            y + (i === 3 ? 35 : 27),
            button(
              id,
              tr(
                ['命运星象仪', '无尽回廊', '挑战竞技场', '返回公会'][i],
                ['Astrolabe', 'Endless', 'Arena', 'Upstairs'][i],
              ),
              i === 1,
            ),
          ),
        )
        .join(''),
  )
}
export function depthPanel(id: string) {
  const s = store.data,
    back = button('close', tr('返回', 'Back'))
  const card = (k: string) => {
    const [fee, n, desc, en, info] = rites[k],
      arc = modes.includes(k)
    return (
      '<div>' +
      button(
        'rite:' + k,
        tr(n, en) + ' · ' + fee + ' 金',
        false,
        (arc && !s.difficulty) || s.metaGold < fee,
      ) +
      '<p>' +
      tr(desc, info) +
      '</p>' +
      (arc && id !== 'stars'
        ? '<p>★ ' +
          tr(milestones[k][2], milestones[k][3]) +
          ' · ' +
          wardrobe[milestones[k][1]].name +
          (s.guild.skins.includes(milestones[k][1]) ? ' ✓' : '') +
          '</p><small>TOP 3　' +
          (s.records[k]?.join(' / ') || '—') +
          '</small>'
        : '') +
      '</div>'
    )
  }
  if (id.startsWith('rite:')) {
    const k = id.slice(5)
    if (k === 'mark')
      return modal(
        tr('指定首领', 'Marked foe'),
        '<div class="rites targets">' +
          Array.from({ length: 33 }, (_, i) =>
            button(
              'rite:mark:' + i,
              'L' + (1 + Math.floor(i / 9)) + ' · ' + bossName(Math.floor(i / 3), i % 3),
            ),
          ).join('') +
          '</div>' +
          back,
        88,
      )
    if (!price(k)) return
    const [, n, d, en, info] = rites[k.split(':')[0]],
      v = Number(k.split(':')[1])
    return modal(
      tr(n, en) + (Number.isInteger(v) ? ' · ' + bossName(Math.floor(v / 3), v % 3) : ''),
      '<p>' +
        tr(d, info) +
        '</p><p>' +
        tr('仅本次出发，无法叠加。余款 ', 'One rule per departure. Balance ') +
        s.metaGold +
        ' 金</p>' +
        button('depart:' + k, price(k) + ' 金 · ' + tr('确认出发', 'Depart'), true, s.metaGold < price(k)) +
        back,
      55,
    )
  }
  modal(
    id === 'stars'
      ? tr('命运星象仪', 'Astrolabe')
      : id === 'arena'
        ? tr('挑战竞技场', 'Arena')
        : tr('无尽回廊', 'Endless'),
    '<div class="rites">' +
      (id === 'stars' ? Object.keys(rites).slice(0, 10) : id === 'arena' ? modes.slice(1) : ['endless'])
        .map(card)
        .join('') +
      '</div><p>' +
      tr(
        '通关一次后解锁无尽与竞技场 · 独立战绩',
        'Clear the story to unlock endless and arenas · Separate records',
      ) +
      '</p>' +
      back,
    86,
  )
}
