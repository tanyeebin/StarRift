import { icon } from '../art/atlas'
import { items } from '../data/items'
import { heroes } from '../data/heroes'
import { arms } from '../data/weapons'
import type { Arena } from '../systems/arena'
export const num = (n: number) => String(Math.round(n * 10) / 10)
export const clock = (t: number) =>
  [Math.floor(t / 60), Math.floor(t % 60)].map((v) => String(v).padStart(2, '0')).join(':')
function bar(value: number, max: number, co: string) {
  return `<span class="meter"><i style="background-color:${co};--unit:${100 / (value || 1)}%;width:${(100 * value) / max}%"></i><b>${num(value)} / ${num(max)}</b></span>`
}
export function hud(a: Arena, room = import.meta.env.DEV ? '森林 · 演练' : '') {
  const p = a.p
  return `<div class="hud">${icon(p.hero, 4)}${heroes[p.hero].name}<div class="vitals">生命 ${bar(p.hp, p.max, '#ce4055')}法术 ${bar(p.mp, p.cap, '#3b80db')}</div><span class="aqua">盾 ${num(p.shield + a.earth)}${a.magic + a.scales ? ' · ' + (a.magic + a.scales) + ' 次' : ''}</span><span class="region">${a.difficulty ? 'Lv.' + a.difficulty + ' · ' : ''}${room}</span><span class="money">${a.gold} 金</span> ${clock(a.time)}</div>
 <div class="hud bottom"><span>闪避　${p.dodge ? num(p.dodge) + ' 秒' : '就绪'}</span><span class="region"></span><div class="effects">${[...a.talents].map((k) => icon(k, 2.2)).join('')}${a.talents.size ? '<br>' : ''}${Object.entries(
   a.buffs,
 )
   .map(
     ([id, v]) =>
       icon(id, 1.8) +
       (arms[id]?.name ||
         items[id]?.name ||
         (
           {
             luxury: '奢侈主义',
             double: '灵狐分身',
             petSpeed: a.companion === 'rabbit' ? '月兔加速' : '小鸡加速',
             petPower: '小鸡增伤',
             petGuard: '小鸡减伤',
           } as Record<string, string>
         )[id] ||
         '状态') +
       ' ' +
       Math.ceil(v),
   )
   .join('<br>')}</div>
 ${a.slots.map((w, i) => `<div data-grade="${w ? arms[w.id].price : -1}" class="equip ${i === a.active ? 'chosen' : ''}">${i + 1}　${w ? icon(w.id, 2.5) + `<small>${['融合', '普通', '珍贵', '传说'][arms[w.id].price]}</small>` + arms[w.id].name + (w.away ? ' · 离手' : w.held ? ' · 蓄力' : w.skill > 0.3 ? ' · ' + num(w.skill) + ' 秒' : w.heat ? ' · 热 ' + Math.floor(w.heat * 20) + '%' : w.soul ? ' · 魂 ' + w.soul : '') + (arms[w.id].mana ? ' · ' + arms[w.id].mana + ' 蓝' : '') : '空位'}</div>`).join('')}</div>`
}
