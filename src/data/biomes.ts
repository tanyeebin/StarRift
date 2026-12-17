import { Random } from '../core/random'
export type Biome = {
  name: string
  cast: [string, number, string][]
  boss: string
  hp: number
  moves: string[]
  colors: string[]
}
function theme(
  name: string,
  cast: Biome['cast'],
  boss: string,
  hp: number,
  moves: string,
  colors: string,
): Biome {
  return { name, cast, boss, hp, moves: moves.split(' '), colors: colors.split(' ').map((s) => '#' + s) }
}
export const biomes = [
  theme(
    '森林',
    [
      ['苔团', 6, 'touch'],
      ['芽刺怪', 10, 'thorn'],
      ['藤甲兽', 20, 'charge'],
    ],
    '古树守卫',
    75,
    'roots fan sprouts',
    '153336 365c49 81ba52 f7c56f 214739',
  ),
  theme(
    '海洋',
    [
      ['砂泡蟹', 8, 'crab'],
      ['珊瑚哨兵', 12, 'bubble'],
      ['涡尾鳗', 18, 'eel'],
    ],
    '潮核巨蟹',
    85,
    'claws ripple tide',
    '0e2548 246581 61dcca ff876e 144863',
  ),
  theme(
    '沙漠',
    [
      ['沙团虫', 7, 'dig'],
      ['仙掌弩手', 12, 'triple'],
      ['甲砂蝎', 22, 'tail'],
    ],
    '赤沙守门者',
    90,
    'blades rubble burrow',
    '4f283f a56949 ffc95f 79dda7 73433d',
  ),
  theme(
    '地底',
    [
      ['岩甲蝠', 14, 'bat'],
      ['晶石法像', 24, 'orb'],
      ['矿穴巨虫', 36, 'worm'],
    ],
    '深晶之心',
    150,
    'ray spikes crystal',
    '211b3f 4a476a c188fc 7cecef 393051',
  ),
  theme(
    '沼泽',
    [
      ['泥蹼怪', 18, 'jump'],
      ['孢子祭司', 24, 'mist'],
      ['沼泽弓兽', 32, 'seek'],
    ],
    '腐雾领主',
    160,
    'plague tongue spores',
    '182634 4f5d3d bfd458 f17cad 2e4335',
  ),
  theme(
    '机械',
    [
      ['齿轮蜂', 15, 'bee'],
      ['炮台单元', 28, 'turret'],
      ['铁轨卫士', 40, 'rail'],
    ],
    '钟塔机芯',
    170,
    'rotate scan bots',
    '171d36 384e65 f7ac44 64f0dc 2c3e52',
  ),
  theme(
    '火山',
    [
      ['熔石怪', 30, 'hot'],
      ['火核术士', 45, 'fire'],
      ['玄武岩巨兽', 65, 'smash'],
    ],
    '熔炉巨像',
    260,
    'pillars flames quake',
    '2e1a2c 643e43 ff763d ffda66 482836',
  ),
  theme(
    '冰山',
    [
      ['冰牙灵', 28, 'leap'],
      ['霜羽弩手', 44, 'arrows'],
      ['雪甲守卫', 70, 'crush'],
    ],
    '极霜王冠',
    270,
    'icicle snow crack',
    '1c3157 3c6987 b4faff 999aff 2a4e73',
  ),
  theme(
    '风暴',
    [
      ['风剪灵', 30, 'orbit'],
      ['电鸣雀', 48, 'bolt'],
      ['气旋铠兽', 68, 'push'],
    ],
    '天穹裁决者',
    280,
    'thunder wind cyclone',
    '1c2045 484573 b899ff ffea85 2e3262',
  ),
  theme(
    '天堂',
    [
      ['星冠使徒', 44, 'seek'],
      ['圣光裁决者', 58, 'bolt'],
      ['天门守卫', 80, 'leap'],
    ],
    '堕落天使',
    325,
    'ray snow thunder',
    '272954 8361ad ffe597 7ffffb 343351',
  ),
  theme(
    '地狱',
    [
      ['狱火飞颅', 45, 'fire'],
      ['血契术士', 60, 'triple'],
      ['深渊斩首者', 84, 'charge'],
    ],
    '原始恶魔',
    345,
    'pillars rubble quake',
    '341127 962d46 ff6640 ffd36d 48162f',
  ),
]
export const biomeFor = (seed: number, floor: number) =>
  3 * (floor - 1) + new Random(seed).fork('theme' + floor).int(floor === 4 ? 2 : 3)
