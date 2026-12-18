export const heroes: Record<
  string,
  { name: string; hp: number; mp: number; start: string; passive: string }
> = {}
function hero(id: string, name: string, hp: number, mp: number, start: string, passive: string) {
  heroes[id] = { name, hp, mp, start, passive }
}
hero('knight', '骑士', 5, 5, 'knight_sword', '攻守均衡')
hero('elf', '精灵', 4, 3, 'wooden_bow', '移速 +15%，蓄力缩短 0.5 秒')
hero('sage', '贤者', 3, 7, 'wooden_staff', '每 15 秒补充一次魔法盾')
hero('angel', '天使', 4, 4, 'holy_staff', '敌伤 -1（常驻上限80%）')
hero('demon', '恶魔', 4, 4, 'black_pistol', '主伤 +1')
hero('hunter', '猎人', 4, 3, 'crossbow', '静止停火 2.5 秒隐身，破隐主伤 +1')
hero('berserker', '狂战士', 7, 1, 'gauntlets', '敌伤 +1，每战斗房复活一次，生命 ≤3 时主伤 +2')
hero('guard', '盾兵', 1, 4, 'iron_hammer', '起始 7 盾，每击败一敌 +0.2 盾')
hero('werewolf', '狼人', 5, 3, 'claws', '15% 命中流血，对流血敌人主伤 +1')
hero('vampire', '吸血鬼', 4, 5, 'blood_goblet', '每次主命中 15% 回复 0.2 生命')
hero('weapon_master', '武器大师', 5, 5, '', '随机双持，同时出击，伤害减半。1 / 2 指定技能槽')
export const starters = Object.values(heroes)
  .map((d) => d.start)
  .filter(Boolean)
