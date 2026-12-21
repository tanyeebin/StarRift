import { gear, recipes, type Gear } from '../data/weapons'
export type Stack = { item: string; count: number }
export type Entry = Gear | Stack | null
export class Inventory {
  slots: (Gear | null)[] = [gear('knight_sword'), null]
  bag: Entry[] = Array(6).fill(null)
  active = 0
  get all(): Entry[] {
    return [...this.slots, ...this.bag]
  }
  get equipped() {
    return this.slots.filter((w): w is Gear => !!w)
  }
  owns(id: string) {
    return this.all.some((w) => w && 'id' in w && w.id === id)
  }
  cancel() {
    for (const w of this.equipped) w.held = w.alt = 0
  }
  select(i: number) {
    if (this.slots[i]) {
      this.cancel()
      this.active = i
    }
  }
  put(i: number, e: Entry) {
    if (!Number.isInteger(i) || i < 0 || i >= this.bag.length + 2 || (i < 2 && e && 'item' in e))
      return false
    if (i < 2) this.slots[i] = e as Gear | null
    else this.bag[i - 2] = e
    if (!this.slots[this.active]) this.active = this.slots[0] ? 0 : 1
    return true
  }
  space(e: NonNullable<Entry>) {
    if ('item' in e && e.item.startsWith('plan_')) return this.all.indexOf(null, 2)
    if ('id' in e) return this.all.indexOf(null)
    const i = this.all.findIndex((x) => x && 'item' in x && x.item === e.item && x.count + e.count <= 6)
    return i < 0 ? this.all.indexOf(null, 2) : i
  }
  insert(e: NonNullable<Entry>) {
    const i = this.space(e)
    if (i < 0) return false
    const old = this.all[i]
    if (old && 'item' in old && 'item' in e) {
      old.count += e.count
      return true
    }
    return this.put(i, e)
  }
  equip(from: number, to: number) {
    const w = this.all[from],
      other = this.all[to]
    if (![0, 1].includes(to) || !w || !('id' in w) || w.away || (other && 'id' in other && other.away))
      return false
    this.cancel()
    this.put(from, other)
    this.put(to, w)
    this.active = to
    return true
  }
  pairs() {
    const list = this.all,
      found: { i: number; j: number; id: string; a: Gear; b: Gear }[] = []
    list.forEach((a, i) => {
      if (!a || !('id' in a) || a.away) return
      list.forEach((b, j) => {
        if (i >= j || !b || !('id' in b) || b.id === a.id || b.away) return
        for (const [id, ids] of Object.entries(recipes))
          if (ids.includes(a.id) && ids.includes(b.id)) found.push({ i, j, id, a, b })
      })
    })
    return found
  }
  fuse(i: number, j: number, id: string) {
    if (!this.pairs().some((v) => v.i === i && v.j === j && v.id === id)) return false
    this.cancel()
    this.put(i, gear(id))
    this.put(j, null)
    return true
  }
}
