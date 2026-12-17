import { arms } from '../data/weapons'
const voices = Object.keys(arms)
import { store } from './save'
const library = new Map<string, AudioBuffer>()
const playing = new Set<AudioBufferSourceNode>()
let ctx: AudioContext | undefined,
  musicBus: GainNode,
  sfxBus: GainNode,
  current: AudioBufferSourceNode | undefined,
  track = '',
  wanted = ''
const last = new Map<string, number>()
export function levels() {
  if (!ctx) return
  const s = store.data.settings
  musicBus.gain.setTargetAtTime(s.muted ? 0 : s.music * 0.006, ctx.currentTime, 0.04)
  sfxBus.gain.setTargetAtTime(s.muted ? 0 : s.sound * 0.006, ctx.currentTime, 0.04)
}
export function unlock() {
  if (!window.AudioContext) return
  if (!ctx) {
    ctx = new AudioContext()
    musicBus = ctx.createGain()
    sfxBus = ctx.createGain()
    musicBus.connect(ctx.destination)
    sfxBus.connect(ctx.destination)
    levels()
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) ctx?.suspend()
      else ctx?.resume()
    })
  }
  if (ctx.state === 'suspended') void ctx.resume()
}
const pending = new Map<string, Promise<AudioBuffer>>()
async function buffer(name: string) {
  const old = library.get(name)
  if (old) return old
  if (!pending.has(name))
    pending.set(
      name,
      fetch(import.meta.env.BASE_URL + 'assets/audio/' + name + '.wav?v=06')
        .then((res) => res.arrayBuffer())
        .then((data) => ctx!.decodeAudioData(data)),
    )
  const b = await pending.get(name)!
  library.set(name, b)
  pending.delete(name)
  return b
}
export async function music(name: string) {
  wanted = name
  if (!ctx || name === track) return
  track = name
  const b = await buffer(name)
  if (wanted !== name) return
  const old = current,
    gain = ctx.createGain(),
    s = ctx.createBufferSource()
  s.buffer = b
  s.loop = true
  s.connect(gain).connect(musicBus)
  const t = ctx.currentTime
  gain.gain.setValueAtTime(0, t)
  gain.gain.linearRampToValueAtTime(1, t + 0.5)
  s.start()
  current = s
  if (old) {
    old.stop(t + 0.5)
    old.onended = () => old.disconnect()
  }
  s.onended = () => gain.disconnect()
  // 保留每首音乐自己的增益节点，换场时交叉淡出
  if (fader) {
    fader.gain.cancelScheduledValues(t)
    fader.gain.setValueAtTime(fader.gain.value, t)
    fader.gain.linearRampToValueAtTime(0, t + 0.5)
  }
  fader = gain
}
let fader: GainNode | undefined
export async function play(name: string) {
  if (!ctx || store.data.settings.muted || playing.size >= 12) return
  if (ctx.currentTime - (last.get(name) ?? -1) < 0.075) return
  last.set(name, ctx.currentTime)
  const [base, id] = name.split(':')
  const b = await buffer(base)
  if (playing.size >= 12) return
  const s = ctx.createBufferSource()
  s.buffer = b
  if (id) {
    const idx = voices.indexOf(id)
    s.playbackRate.value = idx >= 0 ? 0.78 + ((idx * 17) % 56) * 0.009 : Math.max(0.5, Number(id))
    if (idx >= 0) {
      const filter = ctx.createBiquadFilter()
      filter.type = 'peaking'
      filter.frequency.value = 220 + ((idx * 337) % 2900)
      filter.gain.value = 5
      filter.Q.value = 1.4
      s.connect(filter).connect(sfxBus)
    } else s.connect(sfxBus)
  } else s.connect(sfxBus)
  playing.add(s)
  s.onended = () => {
    playing.delete(s)
    s.disconnect()
  }
  s.start()
}
