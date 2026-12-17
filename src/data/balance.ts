export const combat = {
  hiddenSeconds: 20,
  manaOnKill: 0.12,
  bossHealth: [1.08, 1.12, 1.16, 1.2],
  bossRecovery: [2.1, 2, 1.9, 1.65],
}

export const defeatDuration = (boss: boolean) => (boss ? 0.76 : 0.27)
