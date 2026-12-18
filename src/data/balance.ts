export const combat = {
  hiddenSeconds: 20,
  manaOnKill: 0.12,
  bossHealth: [1.4, 1.5, 1.6, 1.7],
  bossRecovery: [1.84, 1.72, 1.56, 1.42],
  reinforcements: [2, 2, 3, 3],
}

export const defeatDuration = (boss: boolean) => (boss ? 0.76 : 0.27)
