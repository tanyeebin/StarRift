import { touch } from './touch'
import { controls } from './arena'
export function input(
  signal: AbortSignal,
  enabled: () => boolean,
  key: (k: string) => void,
  blur: () => void,
  origin: () => { x: number; y: number },
  hub = false,
) {
  const c = controls(),
    keys = new Set<string>(),
    el = document.querySelector<HTMLCanvasElement>('#game canvas')!
  const resetPads = touch(signal, c, key, enabled, origin, hub)
  const clear = () => {
    keys.clear()
    resetPads()
    c.x = c.y = 0
    c.fire = c.alt = c.tap = c.pulse = c.dash = false
  }
  function walk() {
    const down = (k: string, l: string) => Number(keys.has(k) || keys.has(l))
    c.x = down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft')
    c.y = down('KeyS', 'ArrowDown') - down('KeyW', 'ArrowUp')
  }
  function point(e: PointerEvent) {
    const r = el.getBoundingClientRect()
    c.aim = { x: ((e.clientX - r.left) * 480) / r.width, y: ((e.clientY - r.top) * 270) / r.height }
  }
  window.addEventListener(
    'keydown',
    (e) => {
      if (
        (e.target instanceof HTMLInputElement && e.code !== 'Escape') ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey
      )
        return
      const k = e.code
      if (enabled() && ['Space', 'Tab', 'ArrowDown', 'ArrowUp'].includes(k)) e.preventDefault()
      if (e.repeat) return
      if (enabled()) {
        keys.add(k)
        walk()
        if (k.startsWith('Shift')) c.dash = true
        if (k === 'Space') c.alt = c.pulse = true
      }
      key(k)
    },
    { signal },
  )
  window.addEventListener(
    'keyup',
    (e) => {
      keys.delete(e.code)
      walk()
      if (e.code === 'Space') c.alt = false
    },
    { signal },
  )
  el.addEventListener(
    'pointerdown',
    (e) => {
      if (!enabled()) return
      point(e)
      if (e.button === 0) c.fire = c.tap = true
      if (e.button === 2) c.alt = c.pulse = true
    },
    { signal },
  )
  window.addEventListener(
    'pointermove',
    (e) => {
      if (enabled() && e.pointerType !== 'touch') point(e)
    },
    { signal },
  )
  window.addEventListener(
    'pointerup',
    (e) => {
      if (e.pointerType === 'touch' && e.target !== el) return
      if (e.button === 0) c.fire = false
      if (e.button === 2) c.alt = false
    },
    { signal },
  )
  el.addEventListener(
    'wheel',
    (e) => {
      if (enabled()) key('KeyQ')
    },
    { signal },
  )
  function pause() {
    clear()
    if (enabled()) blur()
  }
  window.addEventListener('blur', pause, { signal })
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) pause()
    },
    { signal },
  )
  const release = () => {
    c.fire = c.alt = c.tap = c.pulse = false
  }
  el.addEventListener('pointercancel', release, { signal })
  return { c, clear, release }
}
