import { advance } from './art/progress'
import Phaser from 'phaser'
import './styles/game.css'
import { Title } from './scenes/Title'
import { Dungeon } from './scenes/Dungeon'
import { Hub } from './scenes/Hub'
import { store } from './systems/save'
import { resize } from './ui/settings'
store.load()
resize()
window.addEventListener('resize', resize)
import { atlases } from './art/atlas'
advance()
let ready = false
try {
  await atlases()
  ready = true
} catch (err) {
  window.dispatchEvent(new Event('rift-failed'))
  console.warn(err)
}
if (ready) {
  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    width: 480,
    height: 270,
    parent: 'game',
    pixelArt: true,
    disableContextMenu: true,
    audio: { noAudio: true },
    banner: false,
    scene: [Title, Hub, Dungeon],
  })
  if (import.meta.hot) import.meta.hot.dispose(() => game.destroy(true))
}
