import { dir, move, dist, at } from '../core/math'
import { Random } from '../core/random'
import { draw, instance } from '../data/loot'
import { grant, useful, upgrades } from '../data/rewards'
import { mob, type Arena, type Enemy } from './arena'
import type { Run } from './run'
import { goldKing } from '../data/balance'
import { mark } from './hazards'
import { shoot } from './attack'
export const ruler = '万金之主 · 米达斯'
export const tributeCost = (gold: number) => Math.min(24, gold)
export function offer(a: Run, k: string) {
  if (!a.atGreed || !a.p.hp || a.choice) return false
  const r = new Random(a.room.seed).fork('greed')
  if (k === 'steal') {
    a.gold += 8
    const e = mob(2, 322, 132, goldKing.hp, ruler)
    Object.assign(e, {
      mode: 'boss',
      boss: true,
      r: 18,
      speed: goldKing.speed,
      damage: goldKing.damage,
      cd: 1.1,
      appear: 1.2,
      pattern: -1,
    })
    a.enemies = [e]
    a.locked = true
    a.waves = 0
    a.room.cleared = false
    a.usurper = true
    a.message = '神像震怒 · 夺得 8 金'
  } else {
    const fee = k === 'all' ? tributeCost(a.gold) : Number(k)
    if (!['3', '6', '10', 'all'].includes(k) || !fee || a.gold < fee) return false
    if (k === 'all') {
      const bonus = Math.min(6, Math.ceil(fee / 4))
      a.p.atk += bonus
      a.shield(bonus)
      a.message = '金铸神恩 · 攻击与护盾 +' + bonus
    } else if (fee === 6) {
      const id = r.shuffle(Object.keys(upgrades)).find((id) => useful(a, id) && grant(a, a.room.seed, id))
      if (!id) return false
      a.message = upgrades[id].name
    } else {
      a.room.ground.push(instance(draw(r, fee === 3 ? 3 + r.int(3) : 1 + r.int(2))))
      a.message = '恩赐已落在房间中央'
    }
    a.pay(fee)
  }
  a.boxes = a.boxes.filter((v) => v.x !== 306 || v.y !== 124)
  a.offerFloor = a.floor
  return true
}
export function reign(a: Arena, e: Enemy, dt: number) {
  if (e.appear > 0 || e.rebirth > 0) return
  e.release = Math.max(0, e.release - dt)
  if (e.phase === 1 && e.hp < e.max / 2) {
    e.phase = 2
    e.awakened = a.time
    e.cd = 1
    e.warn = 0
    e.release = 0.6
    a.effect(e, 'burst', '#fb6020', 53, 0.6)
    return
  }
  const hard = e.phase === 2,
    k = e.pattern % 5
  if (e.warn > 0) {
    e.warn -= dt
    if (e.warn > 0) return
    e.release = 0.36
    e.cd = hard ? 0.54 : 0.89
    a.cues.add('hammer:1')
    if (k === 0) a.effect(e.target, 'burst', '#ffcf42', 38, 0.4)
    if (k === 1)
      for (let i = 0, n = hard ? 24 : 16; i < n; i++)
        shoot(a, e, e.angle + (i * Math.PI * 2) / n, 138, e.damage, undefined, e)
    if (k === 3 || k === 4) a.effect(e, 'burst', '#ffd25f', 52, 0.5)
    if (k === 2) {
      move(e, e.angle, 96, a.walls, e.r)
      a.effect(e, 'burst', '#ffe680', 28, 0.32)
    }
    return
  }
  if (e.cd > 0) {
    if (!e.release) {
      e.angle = dir(e, a.p)
      if (dist(e, a.p) > 52) move(e, e.angle, e.speed * dt, a.walls, e.r)
    }
    return
  }
  e.pattern++
  e.warn = 0.75
  e.angle = dir(e, a.p)
  e.target = { x: a.p.x, y: a.p.y }
  switch (e.pattern % 5) {
    case 0:
      mark(a, e, e.target, 32, 0.75)
      if (hard) for (let j = 0; j < 4; j++) mark(a, e, at(e.target, (j * Math.PI) / 2, 63), 21, 1.15)
      break
    case 1:
      a.effect(e, 'cast', '#ffb332', 34, 0.75)
      break
    case 3:
      // Sweep successive lanes from the side, always leaving an escape lane.
      for (let j = 0; j < 7; j++) {
        if (j === (e.pattern * 3) % 7) continue
        const west = (j + e.pattern) % 2 === 0
        mark(
          a,
          e,
          { x: west ? 82 : 398, y: 58 + 26 * j },
          hard ? 9 : 7,
          0.8 + j * 0.075,
          '',
          0.19,
          west ? 0 : Math.PI,
          316,
        )
      }
      break
    case 4:
      for (let j = 0; j < 8; j++) mark(a, e, at(e.target, (j * Math.PI) / 4, 59), 19, 0.78 + j * 0.065)
      mark(a, e, e.target, 29, 1.32)
      if (hard)
        for (let j = 0; j < 12; j++) shoot(a, e, e.angle + (j * Math.PI) / 6, 85, e.damage, undefined, e)
      break
    case 2:
      mark(a, e, e, 12, 0.75, '', 0.2, e.angle, 100)
      break
  }
}
