// Ordered by biome then native boss variant. IDs remain stable in old saves.
const rows = `world_tree 世界树法杖 25 staff 75ec84 root
rose_lash 蔷薇血刃 25 sword ff548e bleed
jade_dragon 翡翠龙弓 30 bow 3fffaa storm
tide_maul 潮核巨锤 25 hammer ff7854 slow
abyss_lance 沉潮长枪 25 sword 46dad4 tide
moon_fin 月鳍流光 30 staff 939fff freeze
dune_fist 赤沙铁拳 25 fist d7945a quake
sunforge 日冕裁决 28 sword ff922c legacy
gold_fang 流金沙牙 30 bow eeca4a bleed
crystal_heart 晶心棱镜 30 staff d562fc storm
violet_scythe 紫晶镰 35 sword 966bff root
prism_cannon 碎晶炮 35 gun c394ee quake
swamp_moon 腐月重锤 30 hammer 98c433 root
witchfire 蚀月灯 35 staff 81fd64 bleed
toxic_wing 瘴翼弩 35 bow b9eb51 slow
clockwork 时序双拳 30 fist edb64a slow
rift_cut 次元斩 35 sword 4acbff rift
comet 彗星轨炮 28 gun ec75ff legacy
magma 核熔巨炮 35 gun ff6823 burn
infernal_axe 炼狱战斧 35 hammer ff431c burn
ember_wing 烬翼长弓 40 bow ef7140 burn
typhoon 极夜风暴 28 staff 6dffff legacy
frostmoon 霜月太刀 40 sword 8fafff freeze
permafrost 永冻之枪 40 gun 47faff freeze
judgment 天罚权杖 40 staff a75aff storm
storm_chaser 逐雷弓 40 bow c363ff rift
tempest 风暴之牙 45 fist 805cff storm
fallen_sword 堕天圣剑 60 sword feabde tide
dawn 晨曦裁定 65 hammer ffe295 quake
daystar 昼星之矢 70 bow fff39b tide
abyss_claw 深渊之爪 60 fist ff2554 bleed
prison 狱锁刑锤 65 hammer ff904e rift
doomsday 末日龙息 80 staff ff3631 burn
crown 金权 70 staff ffcc41 legacy`
export const designs = rows.split('\n').map((row, index) => {
  const [id, name, fee, kind, tint, power] = row.split(' ')
  const floor = index === 33 ? 3 : 1 + Math.floor(index / 9)
  return {
    floor,
    scale: [1.2, 1.65, 2.25, 4][floor - 1],
    id,
    name,
    fee: Number(fee),
    kind,
    tint,
    power,
    index,
  }
})
export const design = Object.fromEntries(designs.map((d) => [d.id, d]))
export const newDesigns = designs.filter((d) => d.power !== 'legacy')
export const effects: Record<string, [string, string]> = {
  root: ['荆棘束缚 · 定身并回复生命', 'Briar cage · Bind and heal'],
  bleed: ['血月裂痕 · 割伤并吸血', 'Blood moon · Bleed and drain'],
  storm: ['连锁雷击 · 麻痹全场', 'Chain lightning · Stun all'],
  slow: ['时间囚牢 · 减速并清弹', 'Time prison · Slow and clear shots'],
  tide: ['圣潮 · 全场冲击并获得护盾', 'Holy tide · Blast all and shield'],
  freeze: ['永冬 · 冻结并清弹', 'Winter · Freeze and clear shots'],
  quake: ['震地 · 大范围震爆并获得护盾', 'Quake · Area blast and shield'],
  burn: ['炼狱 · 连续三次火陨并引燃', 'Inferno · Three meteors and burn'],
  rift: ['裂界 · 贯穿斩击并清弹', 'Rift · Piercing slash and clear shots'],
}
