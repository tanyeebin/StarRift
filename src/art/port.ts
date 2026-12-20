import { barrel, merchant } from './venues'
import { party } from './atlas'
import { Pen, layer } from './pixel'
import { Random } from '../core/random'
export function harbor() {
  const p = new Pen(layer()),
    r = new Random(811)
  p.r(0, 0, 480, 270, '#11122b')
  const sky = r.fork('orbits')
  for (const x of [29, 452]) {
    const y = x < 240 ? 88 : 166
    p.glow(x, y, 110, '#6750aa99')
    for (let i = 0; i < 180; i++) {
      const u = sky.int(100) - 50
      p.oval(
        x + u,
        y - u * 2 + sky.int(46) - 23,
        3 + sky.int(13),
        2 + sky.int(7),
        i % 2 ? '#4464ba21' : '#d774d416',
      )
    }
    const planet = (x: number, y: number, radius: number) => {
      p.glow(x, y, radius * 2, '#84bfff77')
      for (let j = -radius; j <= radius; j++) {
        const w = Math.floor(Math.sqrt(radius * radius - j * j))
        p.r(x - w, y + j, w * 2 + 1, 1, '#242452')
        p.r(
          x - w,
          y + j,
          Math.floor(w * (1.2 - j / radius)),
          1,
          ['#766fc9', '#6871cf', '#677fd8', '#9971be'][Math.floor((radius + j) / 3) % 4],
        )
        p.r(x - w, y + j, Math.min(w, 2), 1, '#94eaff')
      }
      for (let j = 0; j < 300; j++) {
        const a = j * 0.021,
          dx = radius * 1.75 * Math.cos(a)
        if (Math.sin(a) < 0 && Math.abs(dx) < radius) continue
        p.r(x + dx, y - dx * 0.39 + Math.sin(a) * radius * 0.35, 1, 2, '#ffcca2')
      }
    }
    planet(x, y, x < 240 ? 17 : 12)
    for (let i = 0; i < 6; i++) p.star(x + sky.int(40) - 20, sky.int(200) + 30, 1, '#bceaff')
  }
  for (let i = 0; i < 500; i++) p.r(r.int(480), r.int(270), 1, 1, '#80baf977')
  for (let j = 0; j < 12; j++)
    for (let i = 0; i < 22; i++) {
      const x = 64 + 16 * i,
        y = 40 + j * 16
      p.r(x, y, 16, 16, '#392739')
      p.r(x, y, 15, 15, r.pick(['#79504b', '#764848', '#67404a', '#76484a']))
      p.r(x, y, 15, 1, '#955d4d')
      p.r(x + 1, y + 10, r.int(10) + 2, 1, '#623e44')
    }
  for (let i = 0; i < 22; i++) {
    const x = 64 + i * 16
    p.r(x, 30, 15, 29, '#41263c')
    p.r(x, 30, 15, 4, '#c28a59')
    p.r(x, 35, 15, 4, '#815248')
    p.r(x, 54, 15, 2, '#a36247')
  }
  for (const x of [59, 404]) {
    p.r(x, 33, 16, 201, '#472b3d')
    p.r(x, 33, 4, 201, '#a16142')
    for (let y = 35; y < 235; y += 36) {
      p.r(x - 2, y, 20, 5, '#d79a4f')
      p.r(x - 2, y + 5, 20, 3, '#684043')
    }
  }
  p.r(198, 60, 84, 171, '#49283e')
  p.r(201, 60, 78, 171, '#bf664e')
  p.r(203, 60, 74, 171, '#852f43')
  p.r(207, 60, 66, 171, '#5b2542')
  for (let y = 65; y < 224; y += 8) for (const x of [205, 275]) p.star(x, y, 1, '#e2a451')
  for (let i = 0; i < 5; i++) {
    const y = 72 + i * 34
    for (const s of [-1, 1]) {
      p.line(240, y - 10, 240 + s * 23, y + 4, '#943548', 2)
      p.line(240, y + 18, 240 + s * 23, y + 4, '#943548', 2)
      p.star(240 + s * 23, y + 4, 2, '#e59c54')
    }
  }
  p.oval(240, 131, 51, 31, '#301e39')
  p.oval(240, 130, 49, 29, '#d18a55')
  p.oval(240, 130, 47, 28, '#642d46')
  p.oval(240, 130, 41, 24, '#b76d4d')
  p.oval(240, 130, 39, 23, '#542c41')
  for (const x of [98, 162, 318, 382]) {
    p.r(x - 5, 35, 11, 34, '#251932')
    p.r(x - 7, 43, 15, 12, '#db7840')
    p.r(x - 4, 43, 9, 10, '#ffda65')
    p.r(x - 2, 44, 5, 7, '#fffac1')
    p.glow(x, 48, 53, '#ff90299a')
  }
  for (let x of [93, 324]) {
    p.r(x, 96, 61, 38, '#2e1c30')
    p.r(x + 2, 99, 57, 26, '#98583e')
    for (let i = 0; i < 6; i++) {
      p.r(x + 1 + i * 10, 92, 9, 25, i % 2 ? '#ffe09c' : '#ba4945')
      p.r(x + 1 + i * 10, 111, 9, 6, i % 2 ? '#dfa15d' : '#732d41')
    }
  }
  p.r(323, 174, 55, 23, '#332136')
  p.r(325, 176, 51, 17, '#a46547')
  for (let i = 0; i < 4; i++) p.r(328 + i * 12, 179, 9, 11 - (i % 3), '#ffd990')
  // 工匠摊架、衣柜投影、星灯和登船缆索
  for (const x of [92, 323]) {
    p.r(x, 112, 63, 26, '#321d37')
    p.r(x + 3, 114, 57, 23, '#49283d')
    for (let j = 0; j < 6; j++) {
      p.r(x + 10 * j, 91, 10, 19, j % 2 ? '#face85' : '#c75045')
      p.r(x + 10 * j, 108, 10, 5, j % 2 ? '#c28a58' : '#7d3147')
      p.r(x + 10 * j + 1, 92, 7, 2, '#fff2a787')
    }
    for (const side of [x + 1, x + 57]) {
      p.r(side, 101, 4, 37, '#714037')
      p.r(side, 101, 1, 37, '#e19053')
      p.r(side - 1, 96, 6, 5, '#ffcb73')
    }
    p.r(x, 130, 62, 8, '#844130')
    p.r(x, 129, 62, 3, '#ffc174')
    p.r(x + 3, 134, 54, 2, '#562c35')
  }
  for (let i = 0; i < 4; i++) {
    const x = 100 + i * 12
    p.r(x, 120, 5, 8, ['#83c7ee', '#88f899', '#ed5774', '#ffd554'][i])
    p.r(x + 1, 117, 3, 3, '#ffd081')
    p.r(x, 122, 2, 3, '#fff3cb')
  }
  for (const x of [335, 352, 369]) {
    p.r(x - 3, 116, 9, 13, '#26213d')
    p.r(x - 5, 117, 13, 7, x === 352 ? '#fdb964' : '#74b8d7')
    p.r(x - 2, 114, 7, 5, '#2d2c47')
    p.r(x, 124, 2, 4, '#d78a43')
  }
  for (const x of [88, 391])
    for (const y of [83, 167, 208]) {
      p.r(x - 6, y - 7, 12, 15, '#5e3236')
      p.r(x - 7, y - 5, 14, 4, '#cc8c53')
      p.oval(x, y - 11, 9, 6, '#276048')
      p.oval(x - 3, y - 15, 6, 4, '#568953')
      p.star(x + 2, y - 14, 1)
    }
  for (const x of [74, 405]) {
    const s = x < 240 ? -1 : 1
    for (let i = 0; i < 68; i++) {
      const y = 55 + i * 2
      p.r(x + s * (i % 15 < 7 ? i % 15 : 14 - (i % 15)), y, 3, 2, '#976146')
    }
    for (let k = 0; k < 45; k++) {
      const u = x + s * (13 + r.int(52)),
        y = r.int(227)
      p.r(u, y, 2, 1, '#fff8b2')
      if (k % 8 === 1) p.glow(u, y, 9, '#ffac43a0')
    }
  }
  // Brass lanterns and pennants above the market aisle
  for (const x of [84, 168, 310, 389]) {
    p.line(x, 79, x, 98, '#291830', 2)
    p.r(x - 4, 91, 9, 11, '#31162e')
    p.r(x - 3, 92, 7, 8, '#da6839')
    p.r(x - 2, 93, 5, 6, '#ffdf80')
    p.r(x, 93, 1, 6, '#fffdda')
    p.r(x - 5, 90, 11, 2, '#e59f4b')
    p.glow(x, 96, 14, '#ff9c4366')
  }
  for (let j = 0; j < 7; j++) {
    const u = 93 + j * 10,
      v = 80 + Math.round(6 * Math.sin((j * Math.PI) / 6))
    p.line(u - 5, v, u + 5, v, '#e1aa65')
    for (let k = 0; k < 5; k++) p.r(u - 4 + k, v + k, 9 - k * 2, 1, j % 2 ? '#ffaf55' : '#d74363')
  }
  // Guild counter, notice wall and common table
  for (const x of [87, 161]) barrel(p, x, 133)
  merchant(p, 123, 132)
  p.r(92, 127, 63, 12, '#301c30')
  for (let i = 0; i < 8; i++) {
    p.r(94 + i * 7.5, 128, 6, 10, '#85423b')
    p.r(95 + i * 7.5, 128, 1, 10, '#cc7643')
  }
  p.r(90, 126, 67, 3, '#f6ae5a')
  for (const x of [99, 105, 141, 147]) {
    p.r(x - 1, 118, 3, 5, '#ffdf8b')
    p.oval(x, 124, 3, 3, x < 120 ? '#ee6862' : '#73edd3')
    p.r(x - 1, 122, 1, 2, '#fffdda')
  }
  p.r(317, 161, 67, 37, '#24152d')
  p.r(319, 162, 63, 33, '#a55a39')
  p.r(322, 165, 57, 27, '#562c35')
  for (const x of [321, 377]) p.r(x, 157, 4, 43, '#d49650')
  p.r(316, 159, 70, 3, '#ffcd70')
  for (let j = 0; j < 4; j++) {
    const x = 326 + j * 13,
      y = 167 + (j % 2) * 4
    p.r(x + 1, y + 2, 11, 17, '#28182a')
    p.r(x, y, 11, 17, '#ffdb98')
    for (let i = 0; i < 3; i++) p.r(x + 2, y + 4 + i * 3, 7 - i, 1, '#b17242')
    p.oval(x + 5, y, 1, 1, '#a33537')
    p.oval(x + 8, y + 13, 2, 2, '#b0363c')
  }
  for (const x of [322, 378]) {
    p.oval(x, 161, 5, 5, '#412336')
    p.oval(x, 161, 3, 3, '#ffc961')
    p.star(x, 161, 1)
    for (let j = 0; j < 4; j++) p.r(x - 1, 168 + j * 8, 3, 3, '#ffc066')
  }
  for (let j = 0; j < 4; j++) {
    const u = 327 + j * 13
    for (let i = 0; i < 3; i++) p.r(u, 173 + (j % 2) * 2 + i * 2, 5 + (i % 2) * 2, 1, '#b67243')
  }
  for (const x of [97, 153]) {
    barrel(p, x, 191)
    p.oval(x, 174, 3, 3, '#f59c35')
    p.star(x, 171, 2)
    p.glow(x, 171, 18, '#ffae4f99')
  }
  for (const y of [166, 197]) {
    p.r(115, y - 8, 21, 15, '#29172b')
    p.r(117, y - 6, 17, 11, '#d5934e')
    p.r(118, y - 5, 15, 9, '#8a3547')
    for (const x of [115, 132]) p.r(x, y - 9, 3, 19, '#643632')
  }
  p.oval(125, 185, 22, 11, '#311c2b')
  p.oval(125, 181, 22, 11, '#ac603e')
  p.oval(125, 179, 21, 10, '#e29a52')
  for (let i = -2; i <= 2; i++) p.r(109, 179 + i * 3, 32, 1, '#a55b3c')
  p.oval(125, 180, 6, 4, '#fff2c4')
  p.oval(125, 179, 4, 2, '#cc5031')
  for (const x of [113, 137]) {
    p.r(x - 2, 173, 5, 7, '#9d4831')
    p.r(x - 2, 173, 5, 2, '#fff4c9')
  }
  return p.g.canvas
}
export function portal(p: Pen, x: number, y: number, t: number) {
  for (let i = 0; i < 5; i++)
    p.oval(x, y, 24 - 2 * i, 30 - 2 * i, ['#231b38', '#a86c51', '#ffd777', '#2e4061', '#3bdacb'][i])
  p.oval(x, y, 14, 20, '#192854')
  p.glow(x, y, 45, '#50faff88')
  for (let i = 0; i < 15; i++)
    p.star(x + Math.sin(i + t) * 12, y + Math.cos(i + t) * 17, i % 4 ? 0 : 1, '#adfff1')
  p.star(x, y, 4, '#fffed3')
}
export function core(p: Pen, t: number) {
  const y = 121 + Math.round(2 * Math.sin(t * 3))
  p.oval(240, 131, 18, 8, '#30162d')
  p.oval(240, 128, 17, 7, '#ebb061')
  p.oval(240, 127, 14, 6, '#42263e')
  for (let j = -14; j <= 14; j++) {
    const w = 8 - Math.floor(Math.abs(j) * 0.56)
    p.r(240 - w, y + j, w * 2, 1, '#36cdd0')
    p.r(240 - w, y + j, w, 1, j < 0 ? '#c4fff6' : '#6efee4')
  }
  p.glow(240, y, 37, '#79fff988')
  p.star(240, y - 5, 2)
}

export function capsule(p: Pen, id: string, t: number) {
  const x = 350,
    y = 110
  p.r(314, 86, 73, 53, '#3d2739')
  for (const s of [-1, 1]) {
    p.line(x + s * 16, 79, x + s * 29, 90, '#21182e', 5)
    p.r(x + s * 29, 90, 5, 42, '#21182e')
    p.r(x + s * 29, 96, 2, 28, '#59b2b7')
  }
  p.r(327, 81, 47, 52, '#101931')
  p.r(330, 81, 41, 52, '#357493')
  p.r(332, 83, 37, 50, '#113751')
  for (let j = 0; j < 37; j++) {
    const v = 92 + Math.sin(j * 0.3 + t * 2) * 2
    p.r(332 + j, v, 1, 134 - v, '#187382')
    p.r(332 + j, v, 1, 1, '#70f9df')
  }
  p.g.globalAlpha = 0.62
  p.g.save()
  p.g.translate(x, y + 10 + Math.round(Math.sin(t * 2) * 2))
  p.g.scale(0.76, 0.76)
  party(p, id, 0, 0, 1.57, t, 0)
  p.g.restore()
  p.g.globalAlpha = 1
  p.r(332, 97, 37, 36, '#22dada44')
  for (let j = 0; j < 16; j++)
    p.r(334 + ((j * 13) % 33), 131 - ((j * 7 + t * (3 + (j % 4))) % 34), 1 + (j % 2), 2, '#ceffff')
  for (const v of [78, 128]) {
    p.r(324, v, 53, 10, '#11182d')
    p.r(326, v + 1, 49, 6, '#557298')
    p.r(328, v + 1, 45, 2, '#a2c5c4')
    for (const i of [-19, 0, 19]) p.r(x + i - 3, v + 3, 7, 3, '#89ffee')
  }
  p.r(334, 89, 2, 36, '#cdffff77')
  for (const side of [-1, 1]) {
    for (let j = 0; j < 6; j++) {
      p.r(x + side * 25, 94 + j * 5, 3, 3, j === Math.floor(t * 7) % 6 ? '#e5ffcf' : '#428daa')
      p.line(x + side * 22, 85 + j * 8, x + side * 26, 89 + j * 8, '#a3bcbf')
    }
    p.star(x + side * 22, 132, 2, '#adffdc')
  }
  p.glow(350, 110, 43, '#30ffff44')
}
