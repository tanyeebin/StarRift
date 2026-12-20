import { hall } from '../ui/guild'
import { prepare } from '../systems/guild'
import { workshops } from '../art/guild'
import { music, play } from '../systems/audio'
import { PixelScene } from './PixelScene'
import { harbor, portal, core, capsule } from '../art/port'
import { drawArena } from '../art/room'
import { Arena } from '../systems/arena'
import { initialize } from '../systems/passives'
import { buffs } from '../data/rewards'
import { arms } from '../data/weapons'
import { ui, button, modal, close, toast, overlay, localize } from '../ui/menu'
import { board, market, home, backup } from '../ui/hub'
import { journal } from '../ui/journal'
import { roster } from '../ui/inventory'
import { store, buy, reroll, randomSeed, training, fresh, recruit } from '../systems/save'
import { input } from '../systems/input'
import { dist } from '../core/math'
export class Hub extends PixelScene {
  constructor() {
    super('Hub')
  }
  bg!: HTMLCanvasElement
  io!: ReturnType<typeof input>
  pos = { x: 240, y: 202 }
  practice!: Arena
  practiceSeed = 0
  loadout = ''
  seated = false
  busy = false
  enter() {
    void music('harbor')
    this.practiceSeed = randomSeed()
    this.loadout = ''
    this.bg = harbor()
    this.seated = false
    this.busy = false
    this.pos = { x: 240, y: 202 }
    home(this.seated)
    this.io = input(
      this.abort.signal,
      () => !overlay.childElementCount,
      (k) => {
        if (!overlay.childElementCount && this.practice && ['KeyQ', 'Digit1', 'Digit2'].includes(k))
          this.practice.select(k === 'KeyQ' ? 1 - this.practice.active : k === 'Digit1' ? 0 : 1)
        if (k === 'Escape' && !store.error) this.click('close')
        if (k === 'KeyE' && !overlay.childElementCount) {
          const target = [
            { x: 240, y: 126, id: 'guild' },
            { x: 120, y: 65, id: store.data.guild.sites.includes('forge') ? 'guild:forge' : 'guild' },
            { x: 350, y: 65, id: store.data.guild.sites.includes('bar') ? 'guild:visitbar' : 'guild' },
            { x: 125, y: 196, id: 'seat' },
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
      () => this.pos,
      true,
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
    if (id === 'seat') {
      this.seated = !this.seated
      this.pos = this.seated ? { x: 125, y: 199 } : { x: 162, y: 203 }
      document.querySelector('[data-action="seat"]')!.textContent = localize(this.seated ? '起身' : '入座')
    }
    if (id === 'backup') backup()
    if (id === 'reset') modal('确认重置？', button('resetYes', '清除并重建') + button('back', '取消'))
    if (id === 'resetYes') {
      if (store.replace(fresh())) {
        close()
        home(this.seated)
      } else toast(store.error)
    }
    if (id === 'back') this.scene.start('Title')
    if (store.error) return
    if (id.startsWith('guild')) return hall(id, this.seated)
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
      home(this.seated)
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
        home(this.seated)
        close()
      } else toast(store.error || '金币不足')
    }
    if (id === 'weapon' || id === 'buff') market(id)
    if (id.startsWith('buy:') || id.startsWith('roll:')) {
      const [action, t, k] = id.split(':'),
        tab = t === 'weapon' ? 'weapon' : 'buff'
      if (!store.change((s) => (action === 'buy' ? buy(s, tab, k) : reroll(s, tab))))
        toast(store.error || '交易未生效')
      home(this.seated)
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
    if (id === 'go' || id === 'launch' || id === 'contract') {
      const seed =
        id === 'contract'
          ? 92
          : id === 'go'
            ? this.practiceSeed
            : document.querySelector('input')!.valueAsNumber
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
      this.scene.start('Dungeon', {
        runId,
        seed,
        active: this.practice?.active,
        contract: id === 'contract',
      })
    }
  }
  update(t: number, dt: number) {
    const c = this.io.c
    if (this.seated && !overlay.childElementCount && (c.x || c.y)) this.click('seat')
    const s = store.data,
      signature = [
        s.selectedCharacterId,
        s.prepWeaponId,
        s.prepBuffId,
        s.drink,
        s.flask,
        JSON.stringify(s.guild),
      ].join('/')
    if (signature !== this.loadout) {
      this.loadout = signature
      const a = (this.practice = new Arena(this.practiceSeed))
      initialize(a, s.selectedCharacterId, s.prepWeaponId)
      if (s.prepBuffId) buffs[s.prepBuffId].apply(a)
      prepare(a, s)
      a.boxes = [
        ...(s.guild.sites.includes('forge') ? [{ x: 82, y: 38, w: 77, h: 27 }] : []),
        ...(s.guild.sites.includes('bar') ? [{ x: 311, y: 38, w: 77, h: 27 }] : []),
        { x: 220, y: 113, w: 40, h: 21 },
        { x: 85, y: 97, w: 78, h: 42 },
        { x: 89, y: 168, w: 72, h: 22 },
        { x: 321, y: 83, w: 58, h: 53 },
        { x: 318, y: 163, w: 65, h: 34 },
      ]
      if (s.prepWeaponId && a.p.hero !== 'weapon_master') a.select(1)
    }
    const a = this.practice
    Object.assign(a.p, this.pos)
    if (!overlay.childElementCount && !this.seated) {
      a.p.mp = a.p.cap
      a.step(c, Math.min(0.05, dt / 1000))
      Object.assign(this.pos, { x: a.p.x, y: a.p.y })
      for (const cue of a.cues) void play(cue)
      a.cues.clear()
      if (a.message) {
        toast(a.message)
        a.message = ''
      }
    } else {
      a.cancel()
      a.p.dash = 0
    }
    const label = ui.querySelector('.practice')
    if (label) {
      const text = localize(
        a.equipped.map((w, i) => (a.active === i ? '◆ ' : '◇ ') + arms[w.id].name).join('　'),
      )
      if (label.textContent !== text) label.textContent = text
    }
    this.pen.g.drawImage(this.bg, 0, 0)
    portal(this.pen, 240, 46, t / 1000)
    core(this.pen, t / 1000)
    capsule(this.pen, store.data.selectedCharacterId, t / 1000)
    if (this.seated) {
      a.p.angle = -1.57
      a.p.walk = 0
    }
    workshops(this.pen, s.guild.sites, t / 1000)
    drawArena(this.pen, a)
    if (this.seated) {
      this.pen.r(115, 197, 21, 6, '#5a2c34')
      this.pen.r(115, 197, 21, 2, '#ebaa5c')
    }
  }
}
