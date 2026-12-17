export class Random {
  constructor(public seed: number) {}
  next() {
    let x = (this.seed = (this.seed + 0x6d2b79f5) | 0)
    x = Math.imul(x ^ (x >>> 15), x | 1)
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61)
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296
  }
  int(n: number) {
    return Math.floor(this.next() * n)
  }
  pick<T>(list: readonly T[]) {
    if (!list.length) throw Error('空候选池')
    return list[this.int(list.length)]
  }
  shuffle<T>(list: readonly T[]) {
    const a = [...list]
    for (let i = a.length - 1; i > 0; i--) {
      const j = this.int(i + 1)
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }
  fork(key: string) {
    let x = this.seed
    for (const c of key) x = Math.imul(x ^ c.charCodeAt(0), 16777619)
    return new Random(x)
  }
}
