import { Pen } from './pixel'
export const figure = (id: string) => import.meta.env.BASE_URL + 'assets/portraits/' + id + '.png?v=7'
// Eye anchors, glint, and secondary motion for each portrait, in sheet pixels.
const details: Record<string, [number, number[], number[], number[], string]> = {
  knight: [192, [210, 133, 241, 141], [189, 236], [137, 181], '#d73c4a'],
  elf: [560, [560, 157, 591, 166], [584, 240], [492, 218], '#f8c968'],
  sage: [928, [947, 174, 976, 187], [1097, 208], [841, 281], '#d2acff'],
  angel: [1328, [1359, 158, 1386, 166], [1381, 242], [1265, 252], '#fff4c2'],
  demon: [184, [203, 186, 231, 196], [232, 265], [89, 317], '#bf2747'],
  hunter: [552, [579, 160, 601, 170], [477, 526], [418, 330], '#5ba58c'],
  berserker: [936, [965, 134], [975, 482], [842, 151], '#e95034'],
  guard: [1336, [], [1351, 157], [1257, 111], '#27d3df'],
  werewolf: [200, [237, 113], [170, 359], [115, 158], '#c6c9ee'],
  vampire: [560, [605, 137, 630, 145], [701, 182], [466, 251], '#e8d4ff'],
  weapon_master: [960, [1006, 148, 1028, 157], [977, 259], [809, 257], '#20cdd9'],
}
export function animateFigure(canvas: HTMLCanvasElement, id: string, skin = false) {
  const [cx, eyes, star, strand, color] = details[id],
    p = new Pen(canvas.getContext('2d')!)
  const x = (v: number) => Math.round((v - cx) * 0.375 + 84),
    y = (v: number) => Math.round(v * 0.375)
  const start = performance.now()
  function frame() {
    const t = (performance.now() - start) / 1000
    p.g.clearRect(0, 0, 168, 384)
    if (!skin) {
      if (t % 3.9 > 3.72)
        for (let j = 0; j < eyes.length; j += 2) {
          const X = x(eyes[j]),
            Y = y(eyes[j + 1]),
            w = j ? 2 : 3
          p.oval(X, Y, w, 2, id === 'werewolf' ? '#b9a5b1' : '#f4b599')
          p.line(X - w, Y, X, Y + 1, '#451d32')
          p.line(X, Y + 1, X + w, Y, '#451d32')
        }
      const sx = x(star[0]),
        sy = y(star[1])
      const pulse = Math.max(0, Math.cos(t * 3.2))
      p.glow(sx, sy, 6 + pulse * 9, color + '70')
      if (pulse > 0.42) p.star(sx, sy, Math.round(pulse * 3), '#fffbd3')
      // Draw independent flowing strands with fixed roots and delayed tips.
      for (let j = 0; j < 3; j++) {
        const X = x(strand[0]) + j * 2,
          Y = y(strand[1])
        const long = id === 'knight' || id === 'weapon_master'
        const len = long ? 34 : 22 + j * 6
        for (let l = 0; l < len; l++) {
          const u = l / len,
            sway = Math.sin(t * 2.5 - u * 4 + j * 0.8) * u * 5
          const ax = long ? X - l : X - 8 * Math.sin(u * 2.5) + sway,
            ay = long ? Y + j * 2 + sway + u * 6 : Y + l
          p.r(ax, ay, 1, long && u < 0.72 ? 2 : 1, color + (j ? 'a0' : 'dc'))
        }
      }
    }
    for (let i = 0; i < 10; i++) {
      const X = 10 + ((i * 57) % 144) + Math.sin(t + i) * 6,
        Y = 364 - ((t * 18 + i * 77) % 300)
      if (Math.sin(t * 3 + i) > 0.65) p.star(X, Y, 1, color)
    }
  }
  frame()
  return window.setInterval(frame, 80)
}
