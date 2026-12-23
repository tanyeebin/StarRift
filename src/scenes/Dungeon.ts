import { recordChallenge } from '../systems/save'
import { wardrobe } from '../data/finery'
import { rites } from '../data/fate'
import { goods } from '../systems/night'
import { tributeCost, offer, ruler } from '../systems/greed'
import { record } from '../systems/quests'
import { wayside } from '../art/guild'
import { medallion } from '../art/court'
import { secondLife, combat } from '../data/balance'
import { weather } from '../art/weather'
import { drawUI } from '../ui/menu'
import { venue, venueMap } from '../art/venues'
import { laboratory, command } from '../ui/lab'
import { music, play } from '../systems/audio'
import { configure } from '../ui/settings'
import { PixelScene } from './PixelScene'
import { gear } from '../data/weapons'
import { Arena, mob } from '../systems/arena'
import { Run } from '../systems/run'
import { store, training, settle } from '../systems/save'
import { input } from '../systems/input'
import { hud, num } from '../ui/hud'
import { ui, overlay, close, button, modal, help, toast } from '../ui/menu'
import { floorLoot, mapView, options, reward, prop, result } from '../ui/expedition'
import { door } from '../art/doors'
import { woodland, drawArena } from '../art/room'
import { labels, exits } from '../world/map'
import { dist } from '../core/math'
import { use } from '../data/items'
import { itemName } from '../data/loot'
import { pack, confirmFusion } from '../ui/inventory'
import { arms } from '../data/weapons'
export class Dungeon extends PixelScene {
  constructor() {
    super('Dungeon')
  }
  a!: Arena
  run?: Run
  bg!: HTMLCanvasElement
  io!: ReturnType<typeof input>
  acc = 0
  previous = ''
  version = -1
  prompted = ''
  reveal = 0
  done = false
  enter() {
    const data = this.sys.getData()
    this.acc = 0
    this.previous = ''
    this.prompted = ''
    this.reveal = 0
    this.done = false
    this.version = -1
    this.run = undefined
    if (import.meta.env.DEV && training && data.weapon) {
      const a = (this.a = new Arena(72))
      a.slots[1] = gear(data.weapon)
      a.active = 1
      a.p.shield = 2
      a.p.mp = 4
      a.p.y = 184
      a.enemies = [mob(0, 192, 88), mob(1, 248, 74), mob(2, 350, 128)]
      a.locked = true
      this.bg = woodland(this.a.boxes)
    } else {
      this.a = this.run = new Run(data.seed, data.runId, store.data)
      this.run.rule = data.rule || ''
      this.run.contract = !!data.contract
      this.run.select(data.active ?? 0)
      options(this.run)
      window.addEventListener(
        'beforeunload',
        (e) => {
          if (!this.done) {
            e.preventDefault()
            e.returnValue = true
          }
        },
        { signal: this.abort.signal },
      )
      if (import.meta.env.DEV && training) {
        Object.assign(window, { riftLab: this.run })
        this.abort.signal.addEventListener('abort', () => Reflect.deleteProperty(window, 'riftLab'))
      }
    }
    this.io = input(
      this.abort.signal,
      () => !this.done && !!this.a.p.hp && !overlay.childElementCount,
      (k) => this.key(k),
      () => this.pause(),
      () => this.a.p,
    )
  }
  stop() {
    this.io.clear()
    this.a.cancel()
  }
  pause() {
    this.stop()
    modal(
      '暂停',
      (this.run ? '<p>种子 ' + this.run.seed + '</p>' : '') +
        help +
        '<div class="row">' +
        button('continue', '继续战斗', true) +
        button('options', '游戏设置') +
        (!import.meta.env.DEV || this.run
          ? button('quit', '放弃本局') + button('return', '返回标题')
          : button('back', '结束演练')) +
        '</div>',
    )
  }
  finish() {
    const a = this.run!
    this.stop()
    if (this.done) return
    let prize = ''
    if (
      !store.change((s) => {
        if (
          !settle(
            s,
            a.score(),
            a.gold,
            a.victory,
            !training && !a.contract && !a.rule,
            a.floor,
            !a.challenge,
            a.fullPayout,
          )
        )
          return false
        if (a.challenge) {
          prize = recordChallenge(s, a.rule, a.points)
        } else record(s, a)
        s.guild.plans = [...new Set([...s.guild.plans, ...a.carried])]
        return true
      })
    ) {
      modal('结算未写入', (store.error || '记录不一致') + button('retry', '重试'))
      return
    }
    this.done = true
    toast('')
    void music(a.victory ? 'win' : 'loss')
    modal(
      a.challenge
        ? rites[a.rule][store.data.settings.language === 'en' ? 3 : 1] + ' · ' + a.points
        : a.victory
          ? '星核复燃　·　胜利　Lv.' + a.difficulty + ' → Lv.' + store.data.difficulty
          : '旅程结束',
      (prize ? '<p class="money">★ ' + wardrobe[prize].name + ' ✓</p>' : '') +
        result(a) +
        '<div class="row">' +
        button('copy', '复制种子') +
        button('back', '回到星港', true) +
        '</div>',
    )
  }
  click(id: string) {
    if (configure(id, true)) return
    if (id === 'pause') {
      this.pause()
      return
    }
    if (id === 'back' && (this.done || !this.run)) this.scene.start('Hub')
    if (id === 'continue' || id === 'close') close()
    const a = this.run
    if (!a) return
    const [cmd, k, i, product] = id.split(':')
    if (id === 'ascend' || id === 'retire') {
      if (a.resolveHidden(id === 'ascend')) {
        close()
        this.stop()
        if (a.victory) this.finish()
        else if (a.choice) options(a)
      }
      return
    }
    if (id === 'rewind' && a.rerollSpark()) return options(a)
    if (cmd === 'night') {
      const row = goods[+k],
        en = store.data.settings.language === 'en'
      if (!row || !a.atSite) return
      modal(
        en ? row[3] : row[0],
        '<p>' +
          (en ? row[4] : row[1]) +
          '</p><div class="row">' +
          button('bargain:' + k + ':gold', row[2] + ' 金', true, a.gold < row[2]) +
          button('bargain:' + k + ':hp', '−2 HP', false, a.p.hp <= 2) +
          button('bargain:' + k + ':mp', en ? '−2 max MP' : '−2 法术上限', false, a.p.cap <= 2) +
          button('close', '取消') +
          '</div>',
      )
      return
    }
    if (cmd === 'bargain') {
      if (a.bargain(k === undefined ? 0 : +k, i)) {
        close()
        void play('coin')
        toast(
          a.oath && a.sideSite === 'altar'
            ? '复活契约已生效'
            : goods[+k][store.data.settings.language === 'en' ? 3 : 0] + ' ✓',
        )
      } else
        toast(
          store.data.settings.language === 'en'
            ? 'Check the cost, free slots and equipped weapons'
            : '请检查支付条件、背包空位及装备要求',
        )
      return
    }
    if (id === 'restock') {
      if (a.refreshShop()) {
        void play('coin')
        reward(a)
      }
      return
    }
    if (id === 'retry') this.finish()
    if (id === 'copy') {
      if (navigator.clipboard)
        navigator.clipboard
          .writeText(String(a.seed))
          .then(() => toast('已复制'))
          .catch(() => toast('种子 ' + a.seed))
      else toast('种子 ' + a.seed)
    }
    if (this.done) return
    if (import.meta.env.DEV && training && id.startsWith('lab-')) {
      this.run = this.a = command(a, id)
      this.version = -1
      this.prompted = ''
      Object.assign(window, { riftLab: this.run })
      return
    }
    if (id === 'return')
      modal('放弃本局并返回标题？', button('title', '确认离开') + button('pause', '取消'))
    if (id === 'title') {
      this.finish()
      if (this.done) this.scene.start('Title')
    }
    if (id === 'quit')
      modal(
        '确认放弃？',
        '<p>按失败结算，仅带回一半余额。其他本局物品将消失。</p>' +
          button('abandon', '确认放弃') +
          button('continue', '取消'),
      )
    if (id === 'abandon') this.finish()
    if (cmd === 'choose') {
      if (a.choose(k)) close()
      else toast('背包已满，请选择其他星火')
    }
    if (cmd === 'tribute') {
      if (offer(a, k)) {
        close()
        toast(a.message)
      } else toast('献祭失败')
      return
    }
    if (cmd === 'pray') {
      const goddess = a.room.statue === 0
      if (a.pray()) {
        close()
        if (goddess) {
          modal('女神祝福', '<h3>' + a.message + '</h3>' + button('close', '继续', true), 48, 5)
          a.message = ''
        }
      } else toast('无法支付代价')
    }
    if (cmd === 'use') {
      if (!use(a, +k)) toast('当前无法使用或效果仍在持续')
      else void play('drink')
      pack(a, +k)
    }
    if (cmd === 'cell') pack(a, +k)
    if (cmd === 'equip') {
      a.equip(+k, +i)
      pack(a)
    }
    if (cmd === 'drop') {
      if (a.drop(+k)) toast('离开落点后，返回按 E 拾取')
      pack(a)
    }
    if (cmd === 'ask') confirmFusion(a, +k, +i, product)
    if (cmd === 'fuse' && a.fuse(+k, +i, product)) {
      a.effect(a.p, 'burst', '#ffd674', 32, 1)
      void play('fuse')
      this.prompted = ''
      toast('融合成功　' + arms[product].name)
      close()
    }
    if (cmd === 'take' || cmd === 'ground') {
      const target = i === undefined ? -1 : +i
      if (cmd === 'take' ? a.take(k, target) : a.pickup(+k, target)) {
        close()
        this.prompted = ''
        void play('coin')
        toast('已收入行囊')
      } else if (target < 0)
        modal(
          '行囊已满',
          '<p>选择要留在脚下的装备，或取消</p><div class="row">' +
            a.all.map((w, j) => (w ? button(cmd + ':' + k + ':' + j, itemName(w)) : '')).join('') +
            button('close', '取消') +
            '</div>',
        )
      else toast('无法交易')
    }
    if (cmd === 'object') {
      close()
      this.interact(a)
    }
  }
  interact(a: Run) {
    if (a.exitGate) {
      this.stop()
      const hidden = a.exitGate === 'ascend'
      const missing = a.room.ground.some((v) => 'item' in v && v.item.startsWith('plan_'))
      modal(
        hidden ? '第四层裂隙' : '归航之门',
        '<p>' +
          (missing
            ? '仍有蓝图未拾取，离开后将失去它。'
            : hidden
              ? '跨越裂隙，挑战第四层？'
              : '结束本次旅程并返回星港？') +
          '</p>' +
          button(a.exitGate, hidden ? '进入第四层' : '胜利结算', true) +
          button('close', '继续整理'),
      )
      return
    }
    if (a.atGreed) {
      this.stop()
      modal(
        '贪婪之神 · ' + a.gold + ' 金',
        '<div class="idol"></div><p>最多扣 24 金 · 每 4 金增加 1 攻击和护盾，向上取整，最多 6 点</p><div class="row">' +
          [
            '道具 · 3 金',
            '增益 · 6 金',
            '珍贵或传说武器 · 10 金',
            '金铸神恩 · ' + tributeCost(a.gold) + ' 金',
            '偷取 8 金 · 挑战米达斯',
          ]
            .map((v, i) =>
              button(
                'tribute:' + ['3', '6', '10', 'all', 'steal'][i],
                v,
                i === 4,
                a.gold < [3, 6, 10, 1, 0][i],
              ),
            )
            .join('') +
          '</div>' +
          button('close', '离开'),
        76,
      )
      return
    }
    if (a.atSite) {
      this.stop()
      const night = a.sideSite === 'night'
      if (night) {
        const en = store.data.settings.language === 'en'
        modal(
          '神秘黑市 · ' + a.gold + ' 金',
          '<div class="night">' +
            goods
              .map(([name, text, price, n, d], j) =>
                button(
                  'night:' + j,
                  '<b>' +
                    (en ? n : name) +
                    ' · ' +
                    price +
                    ' 金</b><br><small>' +
                    (a.bought.has(j) ? '已成交' : en ? d : text) +
                    '</small>',
                  false,
                  a.bought.has(j),
                ),
              )
              .join('') +
            '</div>' +
            button('close', '返回'),
          78,
        )
        return
      }
      modal(
        '复活祭坛' + '　·　' + a.gold + ' 金',
        '<p>' +
          '本局抵御一次致命伤，回满生命。优先消耗自身复活能力。' +
          '</p>' +
          button(
            'bargain',
            a.purchasedRelic ? '已成交' : !night && a.oath ? '契约生效中' : a.fee + ' 金购入',
            true,
            a.purchasedRelic || (!night && a.oath) || a.gold < a.fee,
          ) +
          button('close', '返回'),
        54,
      )
      return
    }
    const first = !a.room.opened
    const action = a.interact()
    if (action === 'chest') {
      void play('chest')
      if (first && !store.data.settings.reduce) {
        this.stop()
        this.reveal = 0.58
        return
      }
    }
    if (action) {
      this.stop()
      if (action === 'portal') return options(a)
      if (action === 'choice') options(a)
      else if (action === 'statue') {
        const r = a.room
        modal(
          ['女神雕像', '邪神雕像', '英雄雕像'][r.statue],
          '<p>' +
            [
              '祈祷获得一项随机星火',
              '支付 ' + r.cost + ' 点' + (r.blood ? '生命（至少保留 0.1）' : '法术') + '，换取一件随机物品',
              '进入五房试炼，依次击败三组精英和首领。死亡将结束本局。胜利额外获得武器和传说道具。',
            ][r.statue] +
            '</p><div class="row">' +
            button('pray', ['祈祷', '确认献祭', '接受试炼'][r.statue], true) +
            button('close', '拒绝') +
            '</div>',
          58,
          5 + r.statue,
        )
      } else reward(a)
    }
  }
  key(k: string) {
    const a = this.a,
      r = this.run
    if (this.reveal > 0 || this.done || !a.p.hp || r?.choice || r?.victory) return
    if (k === 'Escape') {
      if (overlay.childElementCount) close()
      else this.pause()
      return
    }
    if (overlay.childElementCount) {
      if (
        (k === 'KeyM' && overlay.querySelector('.map')) ||
        (['KeyB', 'Tab'].includes(k) && overlay.querySelector('.pockets'))
      )
        close()
      return
    }
    if (import.meta.env.DEV && training && r && k === 'F2') {
      this.stop()
      laboratory(r)
      return
    }
    if (['Digit1', 'Digit2', 'KeyQ'].includes(k)) {
      a.select(k === 'KeyQ' ? 1 - a.active : k === 'Digit1' ? 0 : 1)
      this.io.release()
    }
    if (!r) return
    if (k === 'KeyM') {
      this.stop()
      modal(
        'Lv.' +
          r.difficulty +
          '　第 ' +
          r.floor +
          ' 层　·　' +
          r.floor +
          '-' +
          r.stage +
          '　·　' +
          r.themes.at(-1),
        mapView(r) + button('close', '返回'),
      )
    }
    if (k === 'KeyB' || k === 'Tab') {
      this.stop()
      pack(r)
    }
    if (k === 'KeyE') {
      if (r.localLoot) {
        this.stop()
        modal(
          '地面物品',
          '<div class="row">' +
            r.room.ground.map((v, i) => (r.nearby(v) ? button('ground:' + i, itemName(v)) : '')).join('') +
            (r.exitGate || r.atSite || (r.near && r.facility) ? button('object', '操作房间设施') : '') +
            button('close', '返回') +
            '</div>',
        )
      } else this.interact(r)
    }
  }
  update(_: number, ms: number) {
    const a = this.a,
      g = this.pen.g,
      r = this.run
    if (this.reveal > 0 && r && !overlay.childElementCount) {
      this.reveal = Math.max(0, this.reveal - ms / 1000)
      if (!this.reveal) {
        this.stop()
        reward(r)
      }
    } else if (!overlay.childElementCount && !this.done) {
      this.acc += Math.min(0.1, ms / 1000)
      while (this.acc >= 1 / 60) {
        a.step(this.io.c, 1 / 60)
        this.acc -= 1 / 60
      }
      if (!a.p.hp) a.death = Math.min(0.33, a.death + ms / 1000)
      if (!this.done)
        void music(
          a.locked
            ? r?.room.kind === 'boss'
              ? 'boss'
              : r?.room.kind === 'elite'
                ? 'elite'
                : 'combat'
            : 'layer' + Math.min(3, r?.floor || 1),
        )
      for (const sound of a.cues) void play(sound)
      a.cues.clear()
      if (a.message) {
        toast(a.message)
        a.message = ''
      }
      if (r && (a.death >= 0.33 || (r.victory && !a.fallen.some((e) => e.boss)))) this.finish()
      else if (r && !r.victory && a.p.hp && !r.locked) {
        const v = r.pairs()[0]
        if (v && this.prompted !== v.id) {
          this.prompted = v.id
          this.stop()
          confirmFusion(r, v.i, v.j, v.id)
        }
      }
      if (import.meta.env.DEV && !r) {
        if (a.death >= 0.33) {
          this.stop()
          modal('演练失败', '<p>击败 ' + a.kills + ' 名敌人</p>' + button('back', '回到星港'))
        }
        if (!a.locked && a.p.y <= 56 && Math.abs(a.p.x - 240) < 18) this.scene.start('Hub')
      }
    }
    if (r && !r.floor) {
      this.pen.r(0, 0, 480, 270, '#192741')
      return
    }
    if (r && this.version !== r.version) {
      this.version = r.version
      void play('door')
      if (!r.trials) toast('')
      this.bg =
        venue(r.room) >= 0
          ? venueMap(r)
          : woodland(r.sideSite ? r.boxes.slice(0, -1) : r.boxes, r.theme, r.room.kind)
    }
    g.save()
    if (!store.data.settings.reduce && a.p.iframe > 0.34 && a.p.iframe <= 0.45)
      g.translate(Math.round(Math.cos(a.time * 120)), Math.round(Math.sin(a.time * 120)))
    if (!store.data.settings.reduce && a.effects.some((f) => f.weapon === 'meteor_staff' && f.t > 0.17))
      g.translate(Math.round(Math.sin(a.time * 129) * 2), Math.round(Math.cos(a.time * 102) * 2))
    g.drawImage(this.bg, 0, 0)
    if (!store.data.settings.reduce) weather(this.pen, a.theme, a.time)
    let extra = ''
    if (r) {
      const hint =
        r.room.edges[2] >= 0 && !r.finalLoot ? '<div class="hint besideGate">' : '<div class="hint">'
      r.room.edges.forEach((id, i) => {
        if (id < 0) return
        const kind = r.rooms[id].kind,
          danger = ['elite', 'boss'].includes(kind)
        if (r.finalLoot) return
        door(this.pen, i, r.locked, danger, r.theme, venue(r.room), store.data.settings.reduce ? 0 : a.time)
        if (!r.locked && dist(r.p, exits[i]) < 39)
          extra =
            hint +
            '前往　' +
            (danger ? '警告 · ' + labels[kind] : r.rooms[id].visited ? labels[kind] : '未知房间') +
            '</div>'
      })
      prop(this.pen, r, this.reveal)
      const room = r.room
      if (!extra && !r.locked) {
        const help =
          r.finalLoot && !r.localLoot
            ? r.exitGate === 'ascend'
              ? '第四层裂隙'
              : r.exitGate
                ? '归航之门'
                : r.fastExit
                  ? '左 · 归航　　右 · 第四层'
                  : '左 · 归航'
            : r.atGreed
              ? '贪婪之神'
              : r.localLoot
                ? '地面物品'
                : r.atSite
                  ? r.sideSite === 'night'
                    ? '神秘黑市'
                    : '复活祭坛'
                  : room.kind === 'start'
                    ? 'WASD 走向发光的门　·　B 背包　·　M 地图　·　Esc 暂停'
                    : room.kind === 'portal'
                      ? '传送 ' + r.floor + '-' + (r.stage + 1)
                      : room.kind === 'boss'
                        ? '层间裂隙'
                        : room.kind === 'shop'
                          ? '地下商店'
                          : room.kind === 'event' && !room.opened
                            ? ['女神雕像', '邪神雕像', '英雄雕像'][room.statue]
                            : room.kind === 'chest' && room.loot.length
                              ? '宝箱'
                              : ''
        if (help)
          extra =
            hint +
            (r.localLoot ||
            r.exitGate ||
            r.atGreed ||
            r.atSite ||
            (!r.finalLoot && r.near && room.kind !== 'start')
              ? 'E　'
              : '') +
            help +
            '</div>'
      }
      extra += mapView(r, true)
      if (r.locked && r.pairs().length) extra += hint + '可融合 · 清场后确认</div>'
      const boss = r.enemies.find((e) => e.boss)
      if (
        boss &&
        !r.challenge &&
        !r.usurper &&
        r.floor === 3 &&
        !r.trial &&
        r.time - r.bossStarted < r.limit
      )
        extra += '<div class="timerift">✦ 4　' + Math.ceil(r.limit - r.time + r.bossStarted) + ' s</div>'
      const rulers = r.enemies.filter((e) => e.boss)
      for (const [slot, boss] of rulers.entries())
        extra +=
          (boss.name === ruler ? '' : medallion(r.theme, boss.variant, boss.phase, slot)) +
          '<div class="boss" style="left:' +
          (rulers.length > 1 ? (slot ? 66 : 34) : 50) +
          '%">' +
          boss.name +
          (r.usurper || secondLife(r.theme, boss.variant, r.difficulty)
            ? boss.rebirth > 0
              ? '　复苏中'
              : boss.reborn
                ? '　再临'
                : '　命印 2'
            : '') +
          '　阶段 ' +
          boss.phase +
          '　' +
          num(boss.hp) +
          ' / ' +
          boss.max +
          '<i style="width:' +
          (100 * boss.hp) / boss.max +
          '%"></i></div>'
    } else if (import.meta.env.DEV) {
      door(this.pen, 0, a.locked)
      if (!a.locked) extra = '<div class="hint">林地肃清　·　从北门返回星港</div>'
    }
    if (r?.sideSite) wayside(this.pen, r.sideSite === 'night', r.time, r.purchasedRelic)
    drawArena(this.pen, a)
    if (r) floorLoot(this.pen, r)
    g.restore()
    if (r && r.gate > 0.25) this.pen.r(0, 0, 480, 270, 'rgba(5,12,26,' + (r.gate - 0.25) / 0.15 + ')')
    if (r && !r.trial && r.room.kind === 'start' && r.time - r.arrival < 1.6) {
      const age = r.time - r.arrival
      g.save()
      g.globalAlpha = Math.min(1, (1.6 - age) * 2.8, age * 6)
      const n = r.challenge ? '◆ ' + r.depth : r.floor + '-' + r.stage
      this.pen.r(184, 81, 112, 34, '#0e1136ca')
      for (const s of [-1, 1]) {
        const x = 240 + s * 49
        this.pen.star(x, 98, 3, '#ffc369')
        this.pen.r(189, s < 0 ? 81 : 114, 102, 1, '#f7c271')
      }
      g.font = 'bold 25px monospace'
      g.textAlign = 'center'
      g.fillStyle = '#a55447'
      g.fillText(n, 240, 109)
      g.fillStyle = '#ffefba'
      g.fillText(n, 240, 107)
      g.restore()
    }
    if (r && r.gate > 0 && !store.data.settings.reduce) {
      const k = r.gate / 0.4
      for (let i = 0; i < 28; i++) {
        const z = i * 2.4 + k * 3
        this.pen.r(r.p.x + Math.cos(z) * 34 * k, r.p.y + Math.sin(z) * 19 * k - 60 * k, 2, 3, '#9affff')
      }
    }
    const h =
      hud(
        a,
        r
          ? (r.challenge
              ? rites[r.rule][store.data.settings.language === 'en' ? 3 : 1] +
                ' ' +
                (r.rule === 'horde' ? r.waveIndex : r.depth)
              : '第 ' + r.floor + ' 层 · ' + r.floor + '-' + r.stage) +
              ' · ' +
              r.themes.at(-1) +
              (r.trial ? ' · 试炼' : '') +
              ' / ' +
              labels[r.room.kind] +
              (['fight', 'elite', 'boss'].includes(r.room.kind) && r.room.cleared ? ' · 已清' : '')
          : undefined,
      ) + extra
    if (h !== this.previous) {
      drawUI(h)
      this.previous = h
    }
  }
}
