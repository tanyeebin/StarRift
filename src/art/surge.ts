import type { Pen } from './pixel'
import type { Fx } from '../systems/arena'
import { at, type Point } from '../core/math'
import { arms, recipes } from '../data/weapons'
const light = '#fffde5'
export function comet(p: Pen, v: Point, life: number) {
  const h = life * life * 630,
    x = v.x + h * 0.49,
    y = v.y - h
  p.glow(x, y, 29, '#ff7725cc')
  for (let j = 0; j < 17; j++) {
    const l = 16 + ((j * 43 + Math.floor(life * 160)) % 29) - Math.abs(j - 8) * 1.6
    p.line(x + j - 9, y, x + j - 9 + l * 0.46, y - l, j % 3 ? '#ff6327' : '#ffae28', 2)
  }
  p.oval(x, y, 11, 11, '#ffcc55')
  p.oval(x, y - 2, 9, 10, '#ab3827')
  for (let j = 0; j < 8; j++) {
    const q = at({ x, y }, j * 2.4 + life * 9, j)
    p.oval(q.x, q.y, 3, 3, '#46213a')
    p.r(q.x - 1, q.y + 3, 3, 1, '#ff8630')
  }
  p.line(x - 7, y + 7, x - 2, y + 10, light, 2)
}
export function detonate(p: Pen, v: Point, r: number, u: number, c: string) {
  const g = p.g
  g.save()
  g.globalAlpha *= 1 - u * u
  const size = r * Math.sqrt(u)
  p.glow(v.x, v.y, Math.max(1, r * (1 - u)), c + 'aa')
  for (let i = 0; i < 36; i++) {
    const a = i * 2.4,
      q = at(v, a, size),
      end = at(v, a + 0.1, size)
    p.line(q.x, q.y, end.x, end.y, c)
    const rock = at(v, a, size * (0.4 + (i % 7) * 0.1))
    rock.y -= Math.sin(u * Math.PI) * (6 + (i % 13))
    if (i % 4 === 0) {
      p.oval(rock.x, rock.y, 3 + Math.floor(5 * u), 4, '#47384b99')
      p.r(rock.x - 2, rock.y + 2, 5, 1, c)
    } else p.r(rock.x, rock.y, 2, 2, i % 3 ? c : light)
  }
  g.restore()
}
export function beam(p: Pen, f: Fx, t: number) {
  const g = p.g,
    r = f.color === '#c887ff' ? 7 : 3
  g.save()
  g.translate(f.x, f.y)
  g.rotate(f.angle)
  p.r(0, -r, f.r, r * 2, f.color + '66')
  p.r(0, -1, f.r, 2, light)
  for (let i = 0; i < f.r; i += 2) {
    const y = Math.sin(i * 0.19 - t * 29) * r
    p.r(i, y, 2, 1, f.color)
    p.r(i, -y, 2, 1, '#d9ffff')
  }
  for (let j = 0; j < 5; j++) {
    const x = (j * 50 + t * 220) % Math.max(f.r, 1)
    p.r(x, -r, 1, r * 2, light)
  }
  p.glow(f.r, 0, 14, f.color + 'bb')
  p.star(f.r, 0, 4, light)
  g.restore()
}
export function cast(p: Pen, f: Fx, id: string, u: number, c: string) {
  const g = p.g,
    rare = !!recipes[id],
    r = (rare ? 39 : 25) * (0.55 + 0.45 * Math.sin(u * 2.6)),
    n = rare ? 12 : 7
  g.save()
  g.globalAlpha = 1 - u * u
  p.glow(f.x, f.y, r, c + '66')
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI * 2) / n + u * 1.8,
      q = at(f, a, r),
      v = at(f, a + (Math.PI * 2) / n, r)
    p.line(q.x, q.y, v.x, v.y, c)
    p.star(q.x, q.y, rare ? 2 : 1, light)
    const b = at(f, a, r * 0.71)
    if (id === 'syzygy' || id === 'eclipse_rod' || id === 'nova_rifle') {
      const v = at(f, -a + u * 6, r * (1.15 + 0.18 * Math.cos(a * 3)))
      const tone =
        id === 'nova_rifle' ? '#ffae41' : id === 'eclipse_rod' ? '#9676ff' : i % 2 ? '#ffc345' : '#7ddfff'
      p.line(q.x, q.y, v.x, v.y, tone)
      if (i % 3 === 0) {
        p.oval(v.x, v.y, 5, 5, tone)
        if (i % 2) p.oval(v.x - 2, v.y - 1, 4, 4, '#281d53')
        else p.star(v.x, v.y, 5, light)
      }
    } else if (id === 'law_bow' || id === 'divine_blade') {
      p.line(q.x, q.y, q.x + Math.cos(a) * 13, q.y + Math.sin(a) * 13, light, 2)
      p.line(q.x, q.y, b.x, b.y, '#ffdb65')
    } else if (id === 'stellar_cannon') {
      const s = at(f, a + 0.6, r * 0.44)
      p.line(b.x, b.y, s.x, s.y, '#a48aff', 2)
      p.oval(b.x, b.y, 2, 2, light)
    } else if (id === 'bone_god_hammer') {
      p.oval(b.x, b.y, 3, 3, light)
      p.r(b.x - 2, b.y, 4, 1, '#23142e')
      p.r(b.x - 1, b.y + 3, 3, 2, light)
    } else if (id === 'white_gauntlet') {
      p.oval(b.x, b.y, 3, 3, ['#ff6767', '#59d4ff', '#ffda51', '#8cff76', '#c087ff'][i % 5])
      p.star(b.x, b.y, 1)
    } else if (id === 'dragon_slayer' || id === 'dragon_blade') {
      p.line(q.x, q.y, b.x, b.y - 12, '#ff4829', 3)
      p.line(q.x, q.y, b.x, b.y - 5, '#ffce42', 2)
    } else if (id === 'authority_staff' || id === 'life_staff') {
      p.r(b.x - 1, b.y - 12 * u, 3, 10, light)
      p.r(b.x - 4, b.y + 3 - 12 * u, 9, 2, light)
    } else if (arms[id].kind === 'hammer' || arms[id].kind === 'fist') p.line(b.x, b.y, q.x, q.y, light, 2)
    else p.line(b.x, b.y, b.x, b.y - 10 * u, c, 2)
  }
  if (id === 'katana') {
    const end = at(f, f.angle, 64)
    p.line(f.x, f.y, end.x, end.y, c, 4)
    p.line(f.x, f.y, end.x, end.y, light)
  }
  g.restore()
}
