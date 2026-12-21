import { lower, depthPanel, sites } from '../ui/depths'
import { modes, price } from '../data/fate'
import { stair, vault } from '../art/guild'
import { task } from '../systems/quests'
import { hall } from '../ui/guild'
import { prepare, counters, transact } from '../systems/guild'
import { inn, workshops } from '../art/guild'
import { music, play } from '../systems/audio'
import { PixelScene } from './PixelScene'

import { drawArena } from '../art/room'
import { Arena } from '../systems/arena'
import { initialize } from '../systems/passives'
import { buffs } from '../data/rewards'
import { arms } from '../data/weapons'
import { ui, button, modal, close, toast, overlay, localize } from '../ui/menu'
import { jobs, board, market, home, backup } from '../ui/hub'
import { journal } from '../ui/journal'
import { dress, roster } from '../ui/inventory'
import { store, buy, reroll, randomSeed, training, fresh, recruit } from '../systems/save'
import { input } from '../systems/input'
import { dist } from '../core/math'
export class Hub extends PixelScene {
  constructor() {
    super('Hub')
  }
  bg!: HTMLImageElement
  io!: ReturnType<typeof input>
  pos = { x: 240, y: 202 }
  practice!: Arena
  practiceSeed = 0
  loadout = ''
  seated = false
  busy = false
  below = false
  enter() {
    this.below = false
    void music('harbor')
    this.practiceSeed = randomSeed()
    this.loadout = ''
    this.bg = inn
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
          const target = (
            this.below
              ? sites
              : [
                  { x: 131, y: 199, id: 'below' },
                  { x: 240, y: 126, id: 'guild' },
                  ...counters.map((v) => ({ x: v.x, y: 84, id: 'guild:site:' + v.key })),
                  { x: 89, y: 201, id: 'seat' },
                  { x: 240, y: 84, id: 'go' },
                  { x: 92, y: 136, id: 'weapon' },
                  { x: 387, y: 135, id: 'roster' },
                  { x: 388, y: 196, id: 'board' },
                ]
          )
            .sort((a, b) => dist(this.pos, a) - dist(this.pos, b))
            .find((v) => dist(this.pos, v) < 43)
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
    if (this.below && id === 'close' && !overlay.childElementCount) id = 'up'
    if (id === 'below' || id === 'up') {
      this.below = id === 'below'
      this.seated = false
      this.loadout = ''
      this.pos = this.below ? { x: 108, y: 184 } : { x: 162, y: 194 }
      close()
      return this.below ? lower() : home()
    }
    if (this.below && (['stars', 'infinite', 'arena'].includes(id) || id.startsWith('rite:')))
      return depthPanel(id)
    if (this.below && id === 'close') {
      close()
      return lower()
    }
    const rule = this.below && id.startsWith('depart:') ? id.slice(7) : ''
    if (rule) {
      if (!price(rule)) return
      id = 'go'
    }
    if (id === 'seat') {
      this.seated = !this.seated
      this.pos = this.seated ? { x: 63, y: 213 } : { x: 110, y: 204 }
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
    if (id.startsWith('dress:')) return dress(id.split(':')[1])
    if (id.startsWith('wear:')) {
      const [, hero, key] = id.split(':')
      if (store.change((s) => transact(s, 'skin', key))) home(this.seated)
      return dress(hero)
    }
    if (id === 'jobs' || id === 'active') return jobs(id === 'active')
    if (id.startsWith('task:')) {
      if (store.change((s) => task(s, +id.split(':')[1]))) home(this.seated)
      return jobs(true)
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
        '<p>种子是地图编号。相同版本和规则下可以重走同一地图，不会恢复上一局的装备或进度。暂停或结算时可查看编号。</p><p>本次随机种子 ' +
          this.practiceSeed +
          '</p>' +
          (store.data.lastSeed === null ? '' : '<p>上局种子 ' + store.data.lastSeed + '</p>') +
          '<p>输入 0 至 4294967295 的整数</p><input value="' +
          (store.data.lastSeed ?? this.practiceSeed) +
          '" aria-label="种子" type="number" min="0" max="4294967295"><div class="row">' +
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
          if (rule) {
            if ((modes.includes(rule) && !s.difficulty) || s.metaGold < price(rule)) return false
            s.metaGold -= price(rule)
          }
          s.lastSeed = seed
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
        rule,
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
        s.order,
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
      a.boxes = this.below
        ? [
            { x: 0, y: 0, w: 480, h: 100 },
            { x: 0, y: 176, w: 75, h: 60 },
            { x: 0, y: 238, w: 480, h: 32 },
          ]
        : [
            { x: 113, y: 187, w: 32, h: 18 },
            { x: 0, y: 0, w: 480, h: 79 },
            { x: 0, y: 94, w: 98, h: 62 },
            { x: 0, y: 178, w: 90, h: 40 },
            { x: 382, y: 95, w: 98, h: 61 },
            { x: 382, y: 171, w: 98, h: 55 },
            { x: 0, y: 235, w: 480, h: 35 },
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
    const g = this.pen.g
    g.imageSmoothingEnabled = true
    g.drawImage(this.below ? vault : this.bg, 0, 0, 480, 270)
    g.imageSmoothingEnabled = false
    if (this.seated) {
      a.p.angle = -1.57
      a.p.walk = 0
    }
    if (!this.below) {
      workshops(this.pen, t / 1000)
      g.drawImage(stair, 105, 167, 52, 52)
    } else for (const { x, y } of sites) this.pen.glow(x, y, 19 + Math.sin(t / 330 + x) * 4, '#ffc46a44')
    drawArena(this.pen, a)
  }
}
