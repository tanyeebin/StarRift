// Image decodes, the game module and the first title frame.
let completed = 0
export function advance() {
  const box = document.getElementById('voyage')
  if (!box) return
  const value = Math.min(100, Math.floor((++completed * 100) / 25))
  box.querySelector('i')!.style.width = value + '%'
  box.querySelector('aside')!.setAttribute('aria-valuenow', String(value))
  box.querySelector('#percent')!.textContent = value + '%'
}
export async function decode(img: HTMLImageElement) {
  await img.decode()
  advance()
}
