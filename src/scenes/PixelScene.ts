import Phaser from 'phaser'
import { Pen } from '../art/pixel'
import { actions, ui, overlay, close } from '../ui/menu'
export abstract class PixelScene extends Phaser.Scene {
  pen!: Pen
  abort!: AbortController
  create() {
    this.abort = new AbortController()
    const key = this.sys.settings.key + '-screen'
    const texture = this.textures.createCanvas(key, 480, 270)!
    this.pen = new Pen(texture.getContext())
    this.pen.g.imageSmoothingEnabled = false
    this.add.image(0, 0, key).setOrigin(0)
    ui.replaceChildren()
    close()
    actions(ui, (id) => this.click(id))
    actions(overlay, (id) => this.click(id))
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.abort.abort()
      this.textures.remove(key)
      ui.onclick = overlay.onclick = null
    })
    this.enter()
  }
  abstract click(id: string): void
  abstract enter(): void
}
