// Cumulative run counters. Each floor report is the difference between two snapshots.
export class CombatLog {
  lost = 0
  healed = 0
  mana = 0
  strikes: Record<string, number> = {}
  attack(id: string) {
    this.strikes[id] = (this.strikes[id] ?? 0) + 1
  }
}

export type Snapshot = {
  seconds: number
  kills: number
  earned: number
  spent: number
  lost: number
  healed: number
  mana: number
  strikes: Record<string, number>
}
export function difference(start: Snapshot, end: Snapshot) {
  const strikes = Object.entries(end.strikes)
    .map(([id, n]) => ({ id, n: n - (start.strikes[id] ?? 0) }))
    .filter((o) => o.n > 0)
  const attacks = strikes.reduce((n, o) => n + o.n, 0)
  return {
    seconds: end.seconds - start.seconds,
    kills: end.kills - start.kills,
    earned: end.earned - start.earned,
    spent: end.spent - start.spent,
    lost: end.lost - start.lost,
    healed: end.healed - start.healed,
    mana: end.mana - start.mana,
    weapons: strikes.map(({ id, n }) => ({ id, n, percent: Math.round((100 * n) / attacks) })),
  }
}
