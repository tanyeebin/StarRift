import { biomes } from './biomes'
export const rivals = [
  ['荆棘女爵', '苍木羽蛇', 'blades roots sprouts', 'fan claws spikes'],
  ['沉潮枪骑', '月鳍海龙', 'tide blades ripple', 'burrow cyclone claws'],
  ['日轮刀王', '流金沙蛇', 'blades scan quake', 'burrow rubble spikes'],
  ['紫晶修女', '晶翼矿龙', 'scan ray crystal', 'spikes rotate rubble'],
  ['蚀月巫后', '腐沼飞螭', 'plague roots ray', 'tongue wind spores'],
  ['零号剑圣', '巡弋天机', 'scan blades rotate', 'bots thunder ray'],
  ['熔炉战神', '烬翼龙皇', 'quake blades pillars', 'flames burrow wind'],
  ['霜月剑姬', '极夜冰龙', 'icicle blades crack', 'snow cyclone pillars'],
  ['驭雷巡狩', '岚翼雷蛇', 'thunder scan rotate', 'wind ripple cyclone'],
  ['曙光行刑者', '白昼圣龙', 'ray roots scan', 'wind snow tide'],
  ['狱门典狱长', '永劫魔龙', 'quake scan blades', 'burrow flames plague'],
]
export const bossName = (k: number, v: number) => (v ? rivals[k][v - 1] : biomes[k].boss)
export const moveSet = (k: number, v: number) => (v ? rivals[k][v + 1].split(' ') : biomes[k].moves)
export const roaming = [
  '飞叶哨灵',
  '海雾飞鱼',
  '砂翼隼',
  '棱光魔眼',
  '瘴气魔眼',
  '猎杀机',
  '赤羽灵',
  '雪鸮',
  '雷云灵',
]
export const flying = ['绿翼', '水镜', '日蚀', '棱晶', '毒雾', '钢翅', '烈焰', '霜翎', '惊雷']

export const sentries = [
  '伞火菇童',
  '螺潮咒师',
  '曜日圣甲虫',
  '紫晶织蛛',
  '瘴沼蛞蝓',
  '发条猎犬',
  '焰尾蜥',
  '冰镜狐',
  '雷角羊',
  '圣环瞳',
  '狱叉小鬼',
]
export const tactics = [
  'bloom',
  'fork',
  'pounce',
  'snare',
  'bloom',
  'pounce',
  'fork',
  'snare',
  'pounce',
  'bloom',
  'fork',
]

export const roamingModes = ['triple', 'bubble', 'seek', 'orb', 'mist', 'turret', 'fire', 'arrows', 'bolt']
