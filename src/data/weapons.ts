import { designs, newDesigns, effects } from './heirlooms'
export type WeaponDef = {
  id: string
  name: string
  price: number
  kind: string
  dmg: number
  cd: number
  speed: number
  charge: number
  max: number
  info: string
  mana: number
  wait: number
  duration: number
}
export const arms: Record<string, WeaponDef> = {}
export function weapon(
  id: string,
  name: string,
  price: number,
  kind: string,
  dmg: number,
  cd: number,
  speed = 0,
  charge = 0,
  max = dmg,
  info = '',
  mana = 0,
  wait = 0,
  duration = 0,
) {
  arms[id] = { id, name, price, kind, dmg, cd, speed, charge, max, info, mana, wait, duration }
}
weapon('knight_sword', '骑士剑', 1, 'sword', 2, 0.6, 0, 0, 2, '朝瞄准方向挥斩')
weapon('black_pistol', '黑手枪', 1, 'gun', 0.5, 0.28, 320, 0, 0.5, '连射，15% 概率偏移')
weapon('wooden_bow', '普通弓箭', 1, 'bow', 1, 0.6, 190, 1, 3, '按住蓄力，松开发射')
weapon('wooden_staff', '木制法杖', 1, 'staff', 3, 0.6, 145, 0, 3, '发射单枚魔弹')
weapon('meteor_gun', '流星枪', 3, 'gun', 5, 0.43, 460, 0, 5, '星盾免疫敌伤，主伤 +5，持续 5 秒', 2, 0.3, 5)
export function gear(id: string) {
  return {
    id,
    target: undefined as { x: number; y: number } | undefined,
    stroke: 0,
    span: 0,
    casting: false,
    cd: 0,
    skill: 0,
    held: 0,
    alt: 0,
    soul: 0,
    heat: 0,
    away: false,
  }
}
export type Gear = ReturnType<typeof gear>
weapon('iron_hammer', '铁锤', 1, 'hammer', 5, 1.1, 0, 0, 5, '小范围砸击')
weapon('holy_staff', '圣杖', 1, 'staff', 1, 0.6, 190, 0, 1, '小击退')
weapon('crossbow', '木质弩', 1, 'bow', 3, 1.1, 190, 0, 3, '单发弩箭')
weapon('gauntlets', '拳套', 1, 'fist', 1, 0.43, 0, 0, 1, '短距拳击')
weapon('claws', '利爪', 1, 'fist', 2, 1.1, 0, 0, 2, '15% 流血')
weapon('blood_goblet', '血高脚杯', 1, 'staff', 1, 0.6, 100, 0, 1, '弹向 64 像素内另一目标，造成 0.5 伤害')
weapon(
  'katana',
  '太刀',
  2,
  'sword',
  5,
  1.1,
  0,
  0,
  5,
  '大扇形。技能蓄力 1.5 秒，突进 64 像素，沿途造成 3 伤害',
  0,
  3,
)
weapon('sniper', '狙击枪', 2, 'gun', 8, 1.6, 320, 0, 8, '无限穿敌')
weapon('meteor_staff', '陨石杖', 2, 'meteor', 15, 1.1, 0, 3.5, 15, '目标处 0.4 秒后大范围落陨石')
weapon('fire_staff', '火焰杖', 2, 'staff', 2, 0.6, 245, 0, 2, '三枚火球')
weapon('ice_staff', '冰晶杖', 2, 'staff', 2, 0.28, 190, 0, 2, '减速 2 秒')
weapon('rapid_bow', '急速弓', 2, 'bow', 3, 0.28, 320, 0.5, 3, '须完整蓄力')
weapon('fire_bow', '火焰弓', 2, 'bow', 3, 0.28, 320, 1.5, 5, '15% 灼烧')
weapon('ice_bow', '冰晶弓', 2, 'bow', 2, 0.28, 320, 1.5, 4, '减速 2 秒')
weapon('gatling', '加特林', 2, 'gun', 1, 0.12, 460, 0, 1, '连射 5 秒后过热 1.5 秒')
weapon('masonry_hammer', '砖石锤', 2, 'hammer', 5, 1.1, 0, 0, 5, '小范围击退并附加 1 伤害')
weapon(
  'throw_hammer',
  '飞铸锤',
  2,
  'hammer',
  7,
  1.1,
  0,
  0,
  7,
  '单目标。技能投掷造成 3 伤害，需走近拾回',
  0,
  0.3,
)
weapon(
  'thunder_hammer',
  '雷鸣锤',
  3,
  'hammer',
  10,
  0.6,
  0,
  0,
  10,
  '大范围 15% 麻木。技能飞出 8 伤、返回 5 伤',
  3,
  0.3,
)
weapon('steel_claw', '金刚爪', 3, 'fist', 8, 0.43, 0, 0, 8, '大范围爪击。技能全敌 3 伤', 3, 5)
weapon(
  'reaper_staff',
  '死神杖',
  3,
  'global',
  2,
  0.43,
  0,
  0,
  2,
  '全敌直伤。满灵魂消耗施放全敌 1 伤并定身 3 秒',
  2,
  0.3,
)
weapon('life_staff', '生命之杖', 3, 'staff', 4, 0.28, 190, 0, 4, '命中回复 0.1。技能回满生命', 5, 3)
weapon(
  'divine_blade',
  '神刀',
  3,
  'sword',
  10,
  0.43,
  320,
  0,
  10,
  '另发穿透剑气 5 伤。技能主伤 +5 可叠，20 秒',
  5,
  0.3,
  20,
)
weapon(
  'laser_gun',
  '激光枪',
  3,
  'beam',
  2,
  0.25,
  0,
  0,
  2,
  '持续穿透。技能加宽至 14 像素，10 秒',
  1,
  0.3,
  10,
)
weapon('sun_bow', '太阳弓', 3, 'bow', 10, 0.43, 320, 0, 10, '自动追踪最近可见敌，必灼烧')
weapon('moon_sword', '月亮剑', 3, 'sword', 12, 0.43, 0, 0, 12, '自动环斩并抵消普通弹')
weapon('planet_gun', '行星枪', 3, 'gun', 10, 0.75, 460, 0, 10, '星环击退近敌并消弹 10 秒', 4, 0.3, 10)
weapon('phantom_fist', '幻影拳', 2, 'fist', 5, 0.43, 0, 0, 5, '5% 秒杀非首领')
weapon(
  'mighty_gauntlet',
  '重击拳套',
  3,
  'fist',
  20,
  1.1,
  0,
  0,
  20,
  '技能将间隔降至 0.6 秒，15 秒',
  3,
  0.3,
  15,
)
weapon('bone_blade', '骨刀', 2, 'sword', 4, 0.43, 0, 0, 4, '技能获得生命上限一半的盾', 0, 30)
weapon('bone_bow', '骨弓', 2, 'bow', 2, 0.43, 245, 1, 4, '15% 双倍主伤')
weapon('bone_gun', '骨枪', 2, 'gun', 3, 0.43, 320, 0, 3, '召唤骷髅，攻击 2，半生命上限', 0, 20)
weapon('radio', '收音机', 2, 'wave', 5, 0.6, 320, 0, 5, '70 像素扇形声波，远端降至 2，后移 6')
weapon(
  'grand_sage_staff',
  '大贤者之杖',
  3,
  'staff',
  10,
  0.43,
  145,
  0,
  10,
  '15% 元素或治疗。技能将概率提升至 70%，15 秒',
  2,
  0.3,
  15,
)
weapon(
  'burst_hammer',
  '爆裂锤',
  2,
  'hammer',
  6,
  0.85,
  0,
  0,
  6,
  '技能蓄力 1.5 秒，期间减伤一半，释放增伤 2',
  0,
  0.3,
)
weapon('rocket_launcher', '火箭筒', 2, 'gun', 5, 0.85, 145, 0, 5, '撞击爆炸，后移 8')
weapon(
  'dragon_blade',
  '猎龙之刃',
  3,
  'sword',
  15,
  0.6,
  0,
  0,
  15,
  '技能生命上限 +50%，70% 灼烧，可叠，30 秒',
  5,
  0.3,
  30,
)
weapon('dragon_bow', '猎龙之弓', 3, 'bow', 10, 0.6, 320, 1, 12, '蓄力期间减伤一半，70% 灼烧')
weapon(
  'dragon_staff',
  '猎龙之杖',
  3,
  'staff',
  10,
  0.43,
  320,
  0,
  10,
  '70% 灼烧。技能无敌并反伤一半，10 秒',
  3,
  0.3,
  10,
)
weapon('dark_gun', '暗黑枪', 2, 'gun', 2, 0.28, 320, 0, 2, '15% 偏移，15% 定身')
weapon(
  'earth_hammer',
  '大地之锤',
  3,
  'hammer',
  15,
  0.85,
  0,
  0,
  15,
  '大范围击退附伤 2，15% 减速。技能大地盾减伤一半',
  2,
  0.3,
)
weapon('red_blade', '红光之刃', 2, 'sword', 7, 0.6, 0, 0, 7, '红色斩击')
weapon('yellow_staff', '黄光之杖', 2, 'staff', 5, 0.6, 245, 0, 5, '黄色法术弹')
weapon('blue_gun', '蓝光之枪', 2, 'gun', 4, 0.28, 245, 0, 4, '蓝色射弹')
weapon('purple_hammer', '紫光之锤', 2, 'hammer', 8, 1.1, 0, 0, 8, '紫色小范围重砸')
weapon('green_bow', '绿光之弓', 2, 'bow', 4, 0.6, 320, 1, 6, '蓄力发射绿箭')
weapon(
  'authority_staff',
  '权能之杖',
  0,
  'global',
  15,
  0.28,
  0,
  0,
  15,
  '全敌直伤、吸血和秒杀。一局复活一次后降至 8 伤。满灵魂全敌 5 伤、定身 5 秒，10 秒必吸血',
  3,
  0.3,
  10,
)
weapon(
  'law_bow',
  '法则之弓',
  0,
  'bow',
  18,
  0.28,
  320,
  0,
  18,
  '自动双箭灼烧。技能清弹并全敌两次 15 伤',
  3,
  5,
)
weapon(
  'stellar_cannon',
  '恒星炮',
  0,
  'gun',
  20,
  0.85,
  245,
  0,
  20,
  '大范围爆炸。技能黑洞 20 秒，主伤 +5，最多两洞',
  3,
  0.3,
  20,
)
weapon(
  'bone_god_hammer',
  '骨神锤',
  0,
  'hammer',
  30,
  1.1,
  0,
  0,
  30,
  '中范围击飞附伤 5。技能拉近三敌、下击 40、加满额盾',
  3,
  8,
)
weapon(
  'dragon_slayer',
  '灭龙刃',
  0,
  'sword',
  25,
  0.6,
  0,
  0,
  25,
  '必灼烧，15 秒补充三次龙鳞盾。技能无敌与双倍攻速 5 秒',
  3,
  10,
  5,
)
weapon(
  'white_gauntlet',
  '白光手套',
  0,
  'fist',
  15,
  0.43,
  0,
  0,
  15,
  '70% 两种不同效果。技能全部五种效果，10 秒',
  4,
  0.3,
  10,
)
weapon('reed_sabre', '苇叶刀', 1, 'sword', 3, 0.39, 0, 0, 3, '割伤 2 秒')
weapon('tide_rod', '潮汐杖', 1, 'staff', 3, 0.54, 185, 0, 3, '推开目标 8 像素')
weapon('cinder_bow', '余烬弓', 1, 'bow', 2, 0.38, 240, 0.72, 7, '蓄力至 7，灼烧 1 秒')
weapon('pin_gun', '银针铳', 1, 'gun', 2, 0.28, 350, 0, 2, '减速 0.4 秒')
weapon('bell_maul', '铜钟槌', 1, 'hammer', 5, 0.94, 0, 0, 5, '20% 麻痹 1 秒')
weapon('briar_wrap', '刺藤拳套', 1, 'fist', 2, 0.22, 0, 0, 2, '30% 定身 0.5 秒')
weapon('ash_gun', '灰雀双铳', 1, 'gun', 2, 0.56, 295, 0, 2, '双发散射')
weapon('mint_rod', '薄荷枝', 1, 'staff', 2, 0.46, 155, 0, 2, '命中回复 0.1 生命')
weapon('kite_bow', '纸鸢弓', 1, 'bow', 2, 0.45, 235, 0.72, 4, '双箭蓄力至每箭 4')
weapon('ore_sword', '青铜巨剑', 1, 'sword', 5, 0.61, 0, 0, 5, '推开目标 16 像素')
weapon('coral_blade', '血珊瑚', 2, 'sword', 5, 0.46, 0, 0, 5, '命中回复 0.15 生命')
weapon('moth_staff', '蝶梦法杖', 2, 'staff', 2, 0.55, 190, 0, 2, '三枚蝶弹')
weapon('aurora_bow', '极光长弓', 2, 'bow', 3, 0.35, 340, 0.72, 12, '蓄力至 12，25% 冰冻 1 秒')
weapon('rail_gun', '磁轨铳', 2, 'gun', 4, 0.38, 420, 0, 4, '20% 麻痹 0.8 秒')
weapon('quartz_maul', '晶簇锤', 2, 'hammer', 8, 0.92, 0, 0, 8, '减速 2 秒')
weapon('lynx_wrap', '夜猫爪', 2, 'fist', 3, 0.2, 0, 0, 3, '割伤 4 秒')
weapon('nova_rifle', '日冕步枪', 3, 'gun', 3, 0.37, 360, 0, 3, '双发散射，技能点燃周围敌人', 2, 6)
weapon('eclipse_rod', '月蚀权杖', 3, 'staff', 6, 0.44, 245, 0, 6, '减速 2 秒，技能冰冻周围敌人', 2, 6)
weapon('syzygy', '日月同辉', 0, 'staff', 5, 0.4, 315, 0, 5, '三重星弹，技能日月双环爆发', 2, 6)
export const omens: Record<string, { effect: string; n: number; chance: number }> = {
  reed_sabre: { effect: 'bleed', n: 2, chance: 1 },
  tide_rod: { effect: 'push', n: 8, chance: 1 },
  cinder_bow: { effect: 'burn', n: 1, chance: 1 },
  pin_gun: { effect: 'slow', n: 0.4, chance: 1 },
  bell_maul: { effect: 'numb', n: 1, chance: 0.2 },
  briar_wrap: { effect: 'root', n: 0.5, chance: 0.3 },
  ash_gun: { effect: 'pair', n: 0, chance: 1 },
  mint_rod: { effect: 'heal', n: 0.1, chance: 1 },
  kite_bow: { effect: 'pair', n: 0, chance: 1 },
  ore_sword: { effect: 'push', n: 16, chance: 1 },
  coral_blade: { effect: 'heal', n: 0.15, chance: 1 },
  moth_staff: { effect: 'fan', n: 0, chance: 1 },
  aurora_bow: { effect: 'freeze', n: 1, chance: 0.25 },
  rail_gun: { effect: 'numb', n: 0.8, chance: 0.2 },
  quartz_maul: { effect: 'slow', n: 2, chance: 1 },
  lynx_wrap: { effect: 'bleed', n: 4, chance: 1 },
  nova_rifle: { effect: 'pair', n: 0, chance: 1 },
  eclipse_rod: { effect: 'slow', n: 2, chance: 1 },
  syzygy: { effect: 'fan', n: 0, chance: 1 },
}
export const recipes: Record<string, string[]> = {
  syzygy: ['nova_rifle', 'eclipse_rod'],
  authority_staff: ['reaper_staff', 'life_staff'],
  law_bow: ['sun_bow', 'moon_sword'],
  stellar_cannon: ['meteor_gun', 'planet_gun'],
  bone_god_hammer: ['bone_blade', 'bone_bow', 'bone_gun'],
  dragon_slayer: ['dragon_blade', 'dragon_bow', 'dragon_staff'],
  white_gauntlet: ['red_blade', 'yellow_staff', 'blue_gun', 'purple_hammer', 'green_bow'],
}
export const auto = (id: string) => ['sun_bow', 'law_bow', 'moon_sword'].includes(id)
export const charge = (w: Gear, hero: string, alt = false) =>
  Math.max(0.15, (alt ? 1.5 : arms[w.id].charge) - (hero === 'elf' ? 0.5 : 0))

export const plans = designs.map((d) => d.id)
weapon(
  'sunforge',
  '日冕裁决',
  0,
  'sword',
  14,
  0.39,
  0,
  0,
  14,
  '日冕斩 · 近身爆发 44 伤害并灼烧，获得 2 盾',
  2,
  5,
)
weapon('comet', '彗星轨炮', 0, 'gun', 7, 0.21, 490, 0, 7, '双轨速射 · 瞄准点连续三次陨击，各 32 伤害', 2, 6)
weapon(
  'typhoon',
  '极夜风暴',
  0,
  'staff',
  7,
  0.38,
  310,
  0,
  7,
  '三重风刃 · 全场冰封，造成 63 伤害并消除敌弹',
  3,
  7,
)
weapon(
  'crown',
  '金权',
  0,
  'staff',
  8,
  0.35,
  288,
  0,
  8,
  '米达斯专属 · 金潮造成 57 伤害，每 5 金追加 3，至多追加 15',
  2,
  6,
)

for (const { id, name, kind, power, index } of newDesigns) {
  const [damage, cd, speed] = (
    {
      sword: [14, 0.4, 0],
      hammer: [24, 0.69, 0],
      fist: [7, 0.2, 0],
      staff: [10, 0.32, 318],
      gun: [6, 0.19, 440],
      bow: [13, 0.39, 380],
    } as Record<string, number[]>
  )[kind]
  const dmg = damage + Math.floor(index / 12)
  weapon(
    id,
    name,
    0,
    kind,
    dmg,
    cd,
    speed,
    kind === 'bow' ? 0.65 : 0,
    kind === 'bow' ? dmg * 2 : dmg,
    effects[power][0],
    2,
    5 + (index % 3),
  )
}

for (const { id, scale, floor } of designs) {
  const d = arms[id]
  // Minimum sustained base damage, including a full draw for bows.
  const target = [40, 58, 90, 170][floor - 1]
  d.max = Math.max(Math.ceil(d.max * scale), Math.ceil(target * (d.cd + d.charge)))
  d.dmg = d.charge ? Math.ceil(d.max / 2) : d.max
  d.wait = Math.max(3, d.wait - (floor - 1) * 0.5)
}
