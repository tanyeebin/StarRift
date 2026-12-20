export const heroes: Record<
  string,
  { name: string; hp: number; mp: number; start: string; passive: string }
> = {}
function hero(id: string, name: string, hp: number, mp: number, start: string, passive: string) {
  heroes[id] = { name, hp, mp, start, passive }
}
hero('knight', '骑士', 5, 5, 'knight_sword', '每战斗房格挡一次不超过 4 点的敌伤')
hero('elf', '精灵', 4, 3, 'wooden_bow', '移速 +15%，蓄力减 0.5 秒，闪避无敌 0.32 秒')
hero('sage', '贤者', 3, 7, 'wooden_staff', '每 10 秒补充一次魔法盾')
hero('angel', '天使', 4, 4, 'holy_staff', '减伤 1（上限80%），半血受击清除近弹，冷却 16 秒')
hero('demon', '恶魔', 4, 4, 'black_pistol', '主伤 +1，每三杀补 0.75 盾至多 3 盾')
hero('hunter', '猎人', 4, 3, 'crossbow', '闪避冷却减半至 0.8 秒')
hero(
  'berserker',
  '狂战士',
  7,
  1,
  'gauntlets',
  '敌伤 +1，每战斗房复活一次，生命 ≤3 时主伤 +2、受击无敌 0.85 秒',
)
hero('guard', '盾兵', 1, 4, 'iron_hammer', '起始 7 盾，每杀补 0.15 盾至多 7 盾')
hero('werewolf', '狼人', 5, 3, 'claws', '25% 流血，攻击流血目标主伤 +1 并回 0.4 生命，冷却 1.5 秒')
hero('vampire', '吸血鬼', 4, 5, 'blood_goblet', '主命中 25% 回复 0.3 生命')
hero('weapon_master', '武器大师', 5, 5, '', '随机双持半伤，1 / 2 选技能，施放无敌 0.65 秒，冷却 4 秒')
export const starters = Object.values(heroes)
  .map((d) => d.start)
  .filter(Boolean)
