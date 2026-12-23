export const rites: Record<string, [number, string, string, string, string]> = {
  forest: [3, '森林的呼唤', '首层锁定森林', 'Forest call', 'Start in the forest'],
  sea: [3, '海洋的呼唤', '首层锁定海洋', 'Ocean call', 'Start by the sea'],
  mark: [
    5,
    '指定首领',
    '锁定对应楼层主题与首领，第四层仍需限时开启',
    'Marked foe',
    'Set the native floor and boss. Floor IV still requires a fast kill.',
  ],
  luck: [5, '幸运星辰', '宝箱品质提升一档', 'Lucky stars', 'Upgrade every chest one tier'],
  secret: [
    5,
    '神秘召唤',
    '首层额外隐藏宝库，清理一间战斗房后显现',
    'Veiled vault',
    'Reveal a bonus vault after your first battle',
  ],
  shops: [6, '商人的祝福', '每层额外一间商店', 'Trade winds', 'An extra shop on every floor'],
  elite: [
    3,
    '精英猎杀',
    '每层增加精英房，精英房奖励 +2 金',
    'Hunter',
    'Extra elite room per floor, +2 gold per elite room',
  ],
  dual: [
    5,
    '双重首领',
    '主线首领成双，清房金币翻倍，分别判定蓝图',
    'Twin rulers',
    'Two bosses, double clear gold and two blueprint rolls',
  ],
  chaos: [10, '混沌模式', '混合各主题普通敌人', 'Chaos', 'Enemies from all realms'],
  endless: [
    10,
    '无尽回廊',
    '随机主题，每三层双首领，按抵达层数排名',
    'Endless',
    'Random realms, twin bosses every third floor. Reach the deepest floor.',
  ],
  rush: [
    5,
    '首领车轮战',
    '随机挑战全部 33 位首领，每三战补给',
    'Boss rush',
    'Face all 33 bosses. Recover every three wins.',
  ],
  horde: [
    5,
    '百鬼夜行',
    '四面来袭，每 15 秒奖励 2 金，阵亡全额带回',
    'Night parade',
    'Survive the swarm. +2 gold per 15 seconds. Keep all gold on death.',
  ],
  mirror: [
    3,
    '镜像挑战',
    '强化镜像 · 至少 6 倍生命与额外 5 盾，用时越短越好（毫秒）',
    'Mirror',
    'Empowered copy: at least 6× HP, +5 shield. Fastest win in milliseconds.',
  ],
}
export const modes = ['endless', 'rush', 'horde', 'mirror']
export function price(id: string) {
  const key = id.split(':')[0]
  if (key === 'mark' ? !/^mark:(?:[0-9]|[12][0-9]|3[0-2])$/.test(id) : id !== key) return 0
  return Object.hasOwn(rites, key) ? rites[key][0] : 0
}
export const milestones: Record<string, [number, string, string, string]> = {
  endless: [6, 'look2', '抵达第六层', 'Reach floor 6'],
  rush: [9, 'look24', '击败九名首领', 'Beat 9 bosses'],
  horde: [90, 'look19', '生存 90 秒', 'Survive 90 seconds'],
  mirror: [1, 'look30', '击败镜像', 'Win the duel'],
}
