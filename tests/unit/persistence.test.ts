import { it, expect, vi, afterEach } from 'vitest'
import { Storage, valid, settle, fresh, buy, reroll, type Score } from '../../src/systems/save'
function fixture() {
  let raw: string | null = null
  vi.stubGlobal('localStorage', {
    getItem: () => raw,
    setItem: (_: string, s: string) => {
      raw = s
    },
  })
  const load = () => {
    const s = new Storage()
    s.load()
    return s
  }
  return { load, raw: () => raw, set: (v: string) => (raw = v) }
}
afterEach(() => vi.unstubAllGlobals())
it('损坏数据不被设置覆盖，手动重置可恢复', () => {
  const { set, raw, load } = fixture()
  set('{broken')
  const s = load()
  expect(s.error).toBeTruthy()
  expect(
    s.change((d) => {
      d.settings.muted = true
      return true
    }),
  ).toBe(false)
  expect(raw()).toBe('{broken')
  expect(s.replace(fresh())).toBe(true)
  expect(load().error).toBe('')
})
it('错误版本保留，v1 兼容增加画面设置，购买与中断清理', () => {
  const { set, load, raw } = fixture(),
    s = fresh()
  const old = JSON.stringify({ ...s, schemaVersion: 99 })
  set(old)
  expect(load().error).toBeTruthy()
  expect(raw()).toBe(old)
  set(JSON.stringify({ ...s, settings: { ...s.settings, zoom: undefined, numbers: undefined } }))
  const st = load()
  expect(st.data.settings.numbers).toBe(true)
  expect(st.change((s) => reroll(s, 'buff') && buy(s, 'weapon', s.hubStock.weapon[0]))).toBe(true)
  const again = load()
  expect(again.data).toEqual(st.data)
  expect(again.data.sharedRerolls).toBe(2)
  again.change((d) => {
    d.runInProgress = 'old'
    return true
  })
  const next = load().data
  expect(next.lastSettledRunId).toBe('old')
  expect(next.prepWeaponId).toBe('')
  expect(next.metaGold).toBe(again.data.metaGold)
  expect(st.change((s) => reroll(s, 'buff'))).toBe(false)
})
it('三甲只收胜利，同用时较早在先，一局只能结算一次', () => {
  const s = fresh()
  for (const [t, ms] of [
    [1, 700],
    [2, 400],
    [3, 100],
    [4, 400],
    [5, 800],
    [6, 200],
  ]) {
    const score: Score = {
      runId: 'r' + t,
      timestamp: t,
      elapsedMs: ms,
      characterId: 'knight',
      seed: 17,
      themeIds: ['森林', '沼泽', '风暴'],
      weaponsAtEnd: ['knight_sword'],
      usedWeaponIds: ['knight_sword'],
    }
    s.runInProgress = score.runId
    expect(settle(s, score, 5, t !== 3)).toBe(true)
    expect(settle(s, score, 5, true)).toBe(false)
  }
  expect(s.topRuns.map((v) => v.timestamp)).toEqual([6, 2, 4])
  expect(valid(s)).toBe(true)
  expect(s.metaGold).toBe(32)
})
