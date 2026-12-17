import { store, fresh, valid, type Save } from '../systems/save'
import { levels, play } from '../systems/audio'
import { modal, button, help, toast, drawUI } from './menu'
import { backup } from './hub'
export function resize() {
  const stage = document.querySelector<HTMLElement>('#stage')!
  const fit = Math.min(innerWidth / 480, innerHeight / 270),
    z = store.data.settings.zoom
  stage.style.width = 480 * (z ? Math.min(fit, z) : fit) + 'px'
}
function update(patch: Partial<Save['settings']>) {
  if (
    !store.change((s) => {
      Object.assign(s.settings, patch)
      return true
    })
  ) {
    toast(store.error || '设置无法保存')
    return
  }
  levels()
  resize()
}
export function settings(inGame = false) {
  const s = store.data.settings
  drawUI()
  modal(
    '游戏设置',
    `<div class="row">${button('language', s.language === 'en' ? '简体中文' : 'English')}</div><div class="row"><label>音乐　<input type="range" min="0" max="100" id="music" value="${s.music}"></label>
 <label>音效　<input type="range" min="0" max="100" id="sound" value="${s.sound}"></label></div>
 <div class="row">${button('opt-muted', s.muted ? '开启声音' : '静音', s.muted)}${button('opt-reduce', '弱化闪屏与震动', s.reduce)}${button('opt-numbers', '伤害数字', s.numbers)}</div>
 <div class="row">画面　${[0, 2, 3, 4].map((i) => button('scale-' + i, i ? i + ' 倍' : '适应窗口', s.zoom === i)).join('')}</div>
 ${help}
 ${inGame ? '' : '<div class="row">' + button('export', '导出存档') + button('import', '导入存档') + button('erase', '重置存档') + '</div>'}
 <div class="row">${button(inGame ? 'pause' : 'close', '返回', true)}</div>`,
    74,
  )
  for (const key of ['music', 'sound'] as const) {
    const el = document.getElementById(key) as HTMLInputElement
    el.oninput = () => {
      update({ [key]: el.valueAsNumber })
      if (key === 'sound') void play('select')
    }
  }
}
let imported: Save | undefined
export function configure(id: string, inGame = false) {
  if (id === 'language') {
    update({ language: store.data.settings.language === 'en' ? 'zh' : 'en' })
    settings(inGame)
    return true
  }
  if (id === 'options') {
    settings(inGame)
    return true
  }
  if (id.startsWith('opt-') || id.startsWith('scale-')) {
    const [, key] = id.split('-')
    if (id.startsWith('scale')) update({ zoom: +key })
    else update({ [key]: !store.data.settings[key as 'muted' | 'reduce' | 'numbers'] })
    settings(inGame)
    return true
  }
  if (inGame) return false
  if (id === 'export') {
    backup()
    return true
  }
  if (id === 'import') {
    const el = document.createElement('input')
    el.type = 'file'
    el.accept = '.json'
    el.onchange = async () => {
      try {
        const file = el.files?.[0]
        if (!file || file.size > 200000) throw Error()
        const value = JSON.parse(await file.text())
        if (!valid(value) || value.runInProgress) throw Error()
        imported = value
        modal(
          '替换本地存档？',
          '<p>导入档有 ' +
            value.metaGold +
            ' 金，原记录将被替换。</p>' +
            button('load', '确认导入') +
            button('options', '取消'),
        )
      } catch {
        toast('存档无效、版本不兼容或有未结束的旅程')
      }
    }
    el.click()
    return true
  }
  if (id === 'erase') {
    modal(
      '确认清除本地进度？',
      '<p>角色、余额、设置与战绩将重置。</p>' + button('wipe', '确认重置') + button('options', '取消'),
    )
    return true
  }
  if (id === 'wipe' || (id === 'load' && imported)) {
    const next = id === 'wipe' ? fresh() : imported!
    if (store.replace(next)) {
      imported = undefined
      levels()
      resize()
      settings()
      toast('已保存')
    } else toast(store.error)
    return true
  }
  return false
}
