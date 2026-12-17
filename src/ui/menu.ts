import { play, unlock } from '../systems/audio'
export const ui = document.querySelector<HTMLElement>('#ui')!,
  overlay = document.querySelector<HTMLElement>('#overlay')!
export function button(id: string, label: string, gold = false, disabled = false) {
  return `<button data-action="${id}" class="${gold ? 'gold' : ''}" ${disabled ? 'disabled' : ''}>${label}</button>`
}
export function tag(x: number, y: number, s: string) {
  return `<div class="tag" style="left:${x / 4.8}%;top:${y / 2.7}%">${s}</div>`
}
export function modal(title: string, content: string, width = 60) {
  ui.inert = true
  overlay.innerHTML = `<div class="shade"><section role="dialog" aria-modal="true" class="panel" style="width:${width}cqw"><h2>${title}</h2>${content}</section></div>`
}
export function close() {
  ui.inert = false
  overlay.replaceChildren()
}
export const help =
  '<p>WASD / 方向键　移动　 ·　 鼠标　瞄准　 ·　 左键　攻击或蓄力</p><p>右键 / 空格　武器技能　 ·　 Shift　闪避　 ·　 Q / 1 / 2　切换</p><p>E　交互　 ·　 B / Tab　背包　 ·　 M　地图　 ·　 Esc　暂停 / 返回</p><p class="aqua">从发光的门进入下一间房。击败首领后，在房心按 E 前往下一层。</p>'
let timer = 0
export function toast(msg: string) {
  const e = document.getElementById('toast')!
  e.textContent = msg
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
