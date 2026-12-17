import { music, play } from '../systems/audio'
import { PixelScene } from './PixelScene'
import { harbor, portal, core } from '../art/port'
import { party } from '../art/atlas'
import { arms } from '../data/weapons'
import { ui, button, modal, close, toast, overlay } from '../ui/menu'
import { board, market, home, backup } from '../ui/hub'
import { journal } from '../ui/journal'
import { roster } from '../ui/inventory'
import { store, buy, reroll, randomSeed, training, fresh, recruit } from '../systems/save'
import { input } from '../systems/input'
import { move, dist } from '../core/math'
export class Hub extends PixelScene {
  constructor() {
    super('Hub')
  }
  bg!: HTMLCanvasElement
  io!: ReturnType<typeof input>
  pos = { x: 240, y: 181 }
  busy = false
  enter() {
    void music('harbor')
    this.bg = harbor()
    this.busy = false
    this.pos = { x: 240, y: 181 }
    home()
    this.io = input(
      this.abort.signal,
      () => !overlay.childElementCount,
      (k) => {
        if (k === 'Escape' && !store.error) this.click('close')
        if (k === 'KeyE' && !overlay.childElementCount) {
          const target = [
            { x: 240, y: 65, id: 'go' },
            { x: 125, y: 126, id: 'weapon' },
            { x: 348, y: 121, id: 'roster' },
            { x: 348, y: 182, id: 'board' },
          ].find((v) => dist(this.pos, v) < 43)
          if (target) this.click(target.id)
          else toast('走近目标按 E，或直接点击标签')
        }
      },
      () => {},
    )
    if (store.error)
      modal(
        '存档异常',
        store.error +
          '<div class="row">' +
          button('backup', '导出原数据') +
          button('reset', '重置存档') +
          button('back', '返回标题') +
          '</div>',
      )
  }
  click(id: string) {
    if (this.busy) return
    this.io.clear()
    if (id === 'backup') backup()
    if (id === 'reset') modal('确认重置？', button('resetYes', '清除并重建') + button('back', '取消'))
    if (id === 'resetYes') {
      if (store.replace(fresh())) {
        close()
        home()
      } else toast(store.error)
    }
    if (id === 'back') this.scene.start('Title')
    if (store.error) return
    if (id === 'train' && training)
      modal(
        '选择副武器',
        '<p>骑士剑已装备　·　演练提供 2 点护盾，起始法术 4</p><div class="row">' +
          ['black_pistol', 'wooden_bow', 'wooden_staff', 'meteor_gun']
            .map((k) => button('train:' + k, arms[k].name))
            .join('') +
          button('close', '返回') +
          '</div>',
      )
    if (id.startsWith('train:') && training) this.scene.start('Dungeon', { weapon: id.split(':')[1] })
    if (id === 'close') {
      close()
      home()
    }
    if (id === 'board') board()
    if (id.startsWith('book:')) {
      const [, section, key] = id.split(':')
      journal(Number(section), key)
    }
    if (id === 'roster' || id.startsWith('view:'))
      roster(id.split(':')[1] || store.data.selectedCharacterId)
    if (id.startsWith('join:')) {
      if (store.change((s) => recruit(s, id.split(':')[1]))) {
        home()
        close()
      } else toast(store.error || '金币不足')
    }
    if (id === 'weapon' || id === 'buff') market(id)
    if (id.startsWith('buy:') || id.startsWith('roll:')) {
      const [action, t, k] = id.split(':'),
        tab = t === 'weapon' ? 'weapon' : 'buff'
      if (!store.change((s) => (action === 'buy' ? buy(s, tab, k) : reroll(s, tab))))
        toast(store.error || '交易未生效')
      home()
      market(tab)
    }
    if (id === 'seed')
      modal(
        '挑战种子',
        '<p>输入 0 至 4294967295 的整数</p><input aria-label="种子" type="number" min="0" max="4294967295"><div class="row">' +
          button('launch', '出发', true) +
          button('close', '取消') +
          '</div>',
        47,
      )
    if (id === 'go' || id === 'launch') {
      const seed = id === 'go' ? randomSeed() : document.querySelector('input')!.valueAsNumber
      if (!Number.isInteger(seed) || seed < 0 || seed > 4294967295) {
        toast('种子无效')
        return
      }
      const runId = crypto.randomUUID()
      if (
        !store.change((s) => {
          if (s.runInProgress) return false
          s.runInProgress = runId
          return true
        })
      ) {
        toast(store.error || '请重新载入')
        return
      }
      void play('door')
      this.busy = true
      this.scene.start('Dungeon', { runId, seed })
    }
  }
  update(t: number, dt: number) {
    const c = this.io.c
    if (!overlay.childElementCount && (c.x || c.y))
      move(this.pos, Math.atan2(c.y, c.x), Math.min(dt * 0.1, 6), [
        { x: 220, y: 113, w: 40, h: 21 },
        { x: 95, y: 99, w: 55, h: 30 },
        { x: 325, y: 99, w: 55, h: 30 },
        { x: 325, y: 176, w: 50, h: 21 },
      ])
    this.pen.g.drawImage(this.bg, 0, 0)
    portal(this.pen, 240, 46, t / 1000)
    core(this.pen, t / 1000)
    party(
      this.pen,
      store.data.selectedCharacterId,
      this.pos.x,
      this.pos.y,
      c.x || c.y ? Math.atan2(c.y, c.x) : 0,
      t / 1000,
      c.x || c.y ? t / 1000 : 0,
    )
  }
}
