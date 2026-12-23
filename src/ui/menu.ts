import { costume } from '../data/finery'
import { figure, animateFigure } from '../art/figure'
import { store } from '../systems/save'
import { english } from './english'
import { portrait } from '../art/venues'
import { play, unlock } from '../systems/audio'
export const ui = document.querySelector<HTMLElement>('#ui')!,
  overlay = document.querySelector<HTMLElement>('#overlay')!
let original = ''
export const localize = (s: string) => (store.data.settings.language === 'en' ? english(s) : s)
export function drawUI(s = original) {
  original = s
  const en = store.data.settings.language === 'en'
  document.documentElement.lang = en ? 'en' : 'zh-CN'
  if (document.documentElement.dataset.locale !== document.documentElement.lang) {
    document.documentElement.dataset.locale = document.documentElement.lang
    document.title = en ? 'Rift Company · Ember Halls' : '裂隙旅团 · 星火回廊'
  }
  ui.innerHTML = localize(s)
}
export function button(id: string, label: string, gold = false, disabled = false) {
  return `<button data-action="${id}" class="${gold ? 'gold' : ''}" ${disabled ? 'disabled' : ''}>${label}</button>`
}
export function tag(x: number, y: number, s: string) {
  return `<div class="tag" style="left:${x / 4.8}%;top:${y / 2.7}%">${s}</div>`
}
let painting = 0
let chatter = 0
function silence() {
  window.clearInterval(painting)
  window.clearInterval(chatter)
}
export function modal(
  title: string,
  content: string,
  width = 60,
  venue = -1,
  subject = store.data.selectedCharacterId,
) {
  silence()
  const shop = venue === 8
  const host = venue === 9 || venue === 10
  const theme = host
    ? venue === 9
      ? 'smithy'
      : 'tavern'
    : shop
      ? 'market'
      : venue >= 5
        ? 'oracle'
        : venue >= 0
          ? 'vault'
          : title.includes('选择星火')
            ? 'spark'
            : title.includes('设置')
              ? 'settings'
              : content.includes('pockets')
                ? 'bag'
                : title.includes('最快通关')
                  ? 'board'
                  : title.includes('旅团成员')
                    ? 'tank'
                    : 'default'
  const badge = venue < 0 || shop || host ? '' : '<img class="relic" src="' + portrait(venue) + '" alt="">'
  const worn = store.data.guild.worn,
    skin = costume(worn, subject)
  const look = skin !== undefined ? 'look' + skin : worn.includes(subject) ? 'frost_' + subject : ''
  const art =
    '<img src="' +
    figure(look || subject) +
    '" alt=""><canvas class="detail" width="168" height="384" aria-hidden="true"></canvas>'
  const lines =
    venue === 9
      ? [
          title.includes('蓝图')
            ? '有图纸？让我瞧瞧！'
            : content.includes('socket:')
              ? '好钢还得配好石！'
              : '炉火正旺，来一锤？',
          '握稳了，试试手感！',
          '火星烫，往后站点！',
        ]
      : venue === 10
        ? [
            store.data.drink ? '你的那杯备好啦。' : '坐吧，喝点什么？',
            '果酒里有森林的香气。',
            '路上小心，等你回来。',
          ]
        : ['欢迎光临！', '请尽情购买！', '祝你一路顺风。', '想看看我的珍藏吗？']
  const guide = host
    ? '<aside class="keeper"><span>' + lines[0] + '</span><div class="artisan"></div></aside>'
    : shop
      ? '<aside class="dealer"><span>欢迎光临！</span><img class="veil" alt="" src="' +
        import.meta.env.BASE_URL +
        'assets/veil16.png"></aside>'
      : ['spark', 'oracle', 'vault', 'tank'].includes(theme)
        ? '<div class="adventurer">' + art + '</div>'
        : ''
  ui.inert = true
  overlay.innerHTML = localize(
    `<div class="shade ${theme} v${venue}">${guide}<section role="dialog" aria-modal="true" class="panel" style="width:${width}cqw"><h2>${title}</h2>${badge}${content}</section></div>`,
  )
  const detail = overlay.querySelector<HTMLCanvasElement>('.detail')
  if (detail && !store.data.settings.reduce) painting = animateFigure(detail, subject, !!look)
  if (shop || host) {
    const guide = overlay.querySelector<HTMLElement>('.dealer,.keeper')!,
      bubble = guide.querySelector('span')!
    let index = 0
    chatter = window.setInterval(() => {
      if (!guide.isConnected) {
        silence()
        return
      }
      bubble.textContent = localize(lines[++index % lines.length])
    }, 4200)
  }
}
export function close() {
  silence()
  ui.inert = false
  overlay.replaceChildren()
}
export const help =
  '<p>WASD / 方向键　移动　 ·　 鼠标　瞄准　 ·　 左键　攻击或蓄力</p><p>右键 / 空格　武器技能　 ·　 Shift　闪避　 ·　 Q / 1 / 2　切换</p><p>E　交互　 ·　 B / Tab　背包　 ·　 M　地图　 ·　 Esc　暂停 / 返回</p><p class="aqua">从发光的门进入下一间房。击败首领后，在房心按 E 前往下一层。</p>'
let timer = 0
export function toast(msg: string) {
  const e = document.getElementById('toast')!
  e.textContent = localize(msg)
  clearTimeout(timer)
  timer = window.setTimeout(() => (e.textContent = ''), 1900)
}
export function actions(element: HTMLElement, act: (action: string) => void) {
  element.onclick = (e) => {
    const id = (e.target as Element).closest('button')?.dataset.action
    if (id) {
      unlock()
      void play('click')
      act(id)
    }
  }
}
