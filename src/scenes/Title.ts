import { advance } from '../art/progress'
import { store } from '../systems/save'
import { drawUI } from '../ui/menu'
import { PixelScene } from './PixelScene'
import { configure } from '../ui/settings'
import { music } from '../systems/audio'
import { night, skyMotion } from '../art/sky'
import { button, help, modal, close } from '../ui/menu'
export class Title extends PixelScene {
  constructor() {
    super('Title')
  }
  bg!: HTMLCanvasElement
  enter() {
    this.bg = night()
    advance()
    requestAnimationFrame(() => window.dispatchEvent(new Event('rift-ready')))
    drawUI(
      `<section class="title"><strong>裂隙旅团</strong><h1>星火回廊</h1><nav>${button('start', '开始旅程', true)}${button('help', '按键说明')}${button('options', '游戏设置')}</nav><small>点击开始，唤醒星港的声音</small></section><span class="version">v0.15.0</span>`,
    )
    window.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Escape') close()
      },
      { signal: this.abort.signal },
    )
  }
  click(id: string) {
    void music('harbor')
    if (configure(id)) return
    if (id === 'start') this.scene.start('Hub')
    if (id === 'help') modal('按键说明', help + button('close', '返回'))

    if (id === 'close') close()
  }
  update(t: number) {
    this.pen.g.drawImage(this.bg, 0, 0)
    if (!store.data.settings.reduce) skyMotion(this.pen, t / 1000)
  }
}
