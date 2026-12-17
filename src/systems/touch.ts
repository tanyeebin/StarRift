import type { Controls } from './arena'
import type { Point } from '../core/math'
export function touch(
  signal: AbortSignal,
  c: Controls,
  key: (k: string) => void,
  enabled: () => boolean,
  origin: () => Point,
  hub: boolean,
) {
  if (!navigator.maxTouchPoints) return () => {}
  const host = document.createElement('div')
  host.className = 'pads'
  const active = new Map<number, string>()
  const en = document.documentElement.lang === 'en'
  for (const [id, zh, label] of [
    ['walk', '移动', 'Walk'],
    ['fire', '攻击', 'Fire'],
    ['skill', '技能', 'Skill'],
    ['KeyQ', '切换', 'Swap'],
    ['KeyE', '互动', 'Use'],
    ['Shift', '闪避', 'Dash'],
    ['KeyB', '背包', 'Bag'],
    ['KeyM', '地图', 'Map'],
    ['Escape', '暂停', 'Pause'],
  ]) {
    if (hub && ['KeyB', 'KeyM', 'Escape'].includes(id)) continue
    const b = document.createElement('button')
    b.className = 'pad ' + id
    b.textContent = en ? label : zh
    host.append(b)
    const steer = (e: PointerEvent) => {
      if (!enabled() || active.get(e.pointerId) !== id || !['walk', 'fire'].includes(id)) return
      const r = b.getBoundingClientRect(),
        dx = e.clientX - r.left - r.width / 2,
        dy = e.clientY - r.top - r.height / 2,
        d = Math.hypot(dx, dy)
      const scale = Math.min(1, (r.width * 0.35) / (d || 1))
      b.style.setProperty('--x', dx * scale + 'px')
      b.style.setProperty('--y', dy * scale + 'px')
      if (id === 'walk') {
        c.x = d > 5 ? dx / d : 0
        c.y = d > 5 ? dy / d : 0
      } else if (d > 4) {
        const p = origin(),
          range = Math.min(230, (d / r.width) * 280)
        c.aim = { x: p.x + (dx / d) * range, y: p.y + (dy / d) * range }
      }
    }
    b.onpointerdown = (e) => {
      e.preventDefault()
      if (!enabled() || [...active.values()].includes(id)) return
      b.setPointerCapture(e.pointerId)
      active.set(e.pointerId, id)
      if (id === 'fire') c.fire = c.tap = true
      else if (id === 'skill') c.alt = c.pulse = true
      else if (id === 'Shift') c.dash = true
      else if (id !== 'walk') key(id)
      steer(e)
    }
    b.onpointermove = steer
    b.onlostpointercapture =
      b.onpointerup =
      b.onpointercancel =
        (e) => {
          if (!active.delete(e.pointerId)) return
          b.removeAttribute('style')
          if (id === 'walk') c.x = c.y = 0
          if (id === 'fire') c.fire = false
          if (id === 'skill') c.alt = false
        }
  }
  const watcher = new MutationObserver(() => {
    if (!enabled()) {
      active.clear()
      c.x = c.y = 0
      c.fire = c.alt = c.tap = c.pulse = c.dash = false
      host.querySelectorAll('button').forEach((b) => b.removeAttribute('style'))
    }
  })
  watcher.observe(document.querySelector('#overlay')!, { childList: true })
  signal.addEventListener('abort', () => watcher.disconnect())
  document.body.append(host)
  signal.addEventListener('abort', () => host.remove())
  return () => {
    active.clear()
    host.querySelectorAll('button').forEach((b) => b.removeAttribute('style'))
  }
}
