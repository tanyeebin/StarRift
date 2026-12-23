export const combat = {
  dodgeSeconds: 1.6,
  dashGuard: 0.18,
  sageInterval: 10,
  guardKill: 0.15,
  guardLimit: 7,
  leechCooldown: 1.5,
  defenseCap: 0.8,
  rebirthTime: 1.35,
  rebirthHealth: 0.45,
  rebirthRate: 0.82,
  hiddenSeconds: (level: number) => (level < 5 ? 90 : 150),
  manaOnKill: 0.12,
  bossHealth: [1.4, 1.5, 1.6, 1.7],
  bossRecovery: [1.84, 1.72, 1.56, 1.42],
  reinforcements: [2, 2, 3, 3],
}

export const defeatDuration = (boss: boolean) => (boss ? 0.76 : 0.27)

export const secondLife = (theme: number, variant: number, level = 0) =>
  level >= 2 || [9, 15, 27, 32].includes(theme * 3 + variant)

export const planChance = [0, 0.12, 0.08, 0.05, 0.03] as const
export const goldKing = { hp: 880, speed: 54, damage: 3, planChance: 0.06 }
