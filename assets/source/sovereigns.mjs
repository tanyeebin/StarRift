// Front-facing pixel rigs. Each cast animates different parts of the creature.
export function sovereign(o) {
  const {
    row,
    low: l,
    mid: m,
    hi: h,
    hot: g,
    alt: z,
    ink: b,
    ivory: w,
    hard: H,
    cast: c,
    phase,
    power: p,
    bob,
    step: t,
    pixel: q,
    rect: r,
    line: L,
    oval: D,
    poly: P,
    jewel: J,
    eye: E,
    shell: S,
    both: B,
  } = o
  const burn = 'ff5030',
    gold = 'ffb946',
    bronze = 'a94e32',
    a = c === 0 ? p : 0,
    u = c === 1 ? p : 0,
    v = c === 2 ? p : 0
  const glow = H ? w : g
  const gaze = (y, color = glow, span = 6) =>
    B((s) => {
      L(2 * s, y + 1, s * span, y - 1, b, 5)
      L(2 * s, y + 1, s * span, y - 1, color, 2)
      r(2 * s - 1, y, 2, 2, w)
    })
  function wheel(x, y, radius, color, n = 12, offset = 0) {
    for (let i = 0; i < n; i++) {
      const angle = (i * Math.PI * 2) / n + offset
      const X = x + Math.cos(angle) * radius,
        Y = y + Math.sin(angle) * radius
      r(X - 1, Y - 1, 3, 3, color)
      L(X, Y, x + Math.cos(angle) * (radius - 4), y + Math.sin(angle) * (radius - 4), color)
    }
  }
  function plume(x, y, size, col = burn) {
    for (let i = -size; i <= size; i += 3) {
      const dy = Math.abs((i * 7 + row * 5 + bob * 3) % 9)
      P(col, x + i - 2, y, x + i + 1, y - size - dy, x + i + 3, y)
      P(gold, x + i - 1, y, x + i, y - size - dy + 5, x + i + 2, y)
      q(x + i, y - size - dy - 2, w)
    }
  }
  switch (row) {
    case 0: {
      // Crown of intertwined roots, broken antlers and amber sap
      const leaf = H ? 'ed6631' : m,
        tip = H ? 'ffce47' : h,
        shade = H ? '933438' : l
      B((s) => {
        for (let i = 0; i < 3; i++) {
          const x = s * (6 + i * 4)
          L(x, 6, x + 5 * s, 16 + t * s, bronze, 6)
          L(x + 5 * s, 16 + t * s, x + 10 * s, 18 + i, b, 4)
          L(x, 5, x + 5 * s, 15 + t * s, 'd9964e', 2)
          L(x + 5 * s, 15 + t * s, x + 10 * s, 17 + i, 'a76435', 2)
        }
        const x = s * (21 + u),
          y = 7 - a * 2 + s * t
        L(s * 11, -3, x, y, '52293a', 9)
        L(s * 11, -4, x, y, 'ac6540', 5)
        for (let i = -1; i <= 1; i++) {
          const j = x + 4 * i
          L(j, y, j + s * 2, y + 10 + 3 * (i === 0), '63383b', 4)
          L(j - 1, y, j + s * 2 - 1, y + 9, 'de9952')
        }
        S(x, y, 7, 6, leaf, shade, tip)
        L(s * 6, -7, s * 16, -17, '6c3833', 6)
        L(s * 15, -15, s * 23, -23, 'ad6839', 3)
        for (let j = 0; j < 3; j++) {
          const xx = s * (10 + 6 * j),
            yy = -14 - j - v
          S(xx, yy, 7, 6, leaf, shade, tip)
          r(xx - 3, yy - 3, 5, 1, tip)
        }
        L(s * 10, -9, s * 14, -25, bronze, 4)
        L(s * 14, -18, s * 20, -26, gold, 2)
        if (H) J(s * 14, -24, 3, 5, tip, burn)
      })
      P('65323a', -12, -12, 12, -12, 10, 7, 15, 16, 0, 11, -15, 16, -10, 7)
      for (let j = -2; j <= 2; j++) {
        L(j * 4, -12, j * 3, 11 - (j % 2) * 3, '995136', 3)
        L(j * 4, -12, j * 3, 9, 'd58a4d')
      }
      S(0, -18 - v, 11, 6, leaf, shade, tip)
      B((s) => {
        P('ecad57', s * 2, -7, s * 10, -11, s * 8, -5, s * 3, -3)
        L(4 * s, 2, 8 * s, 8, '592a30', 2)
      })
      gaze(-4, H ? 'ffcd34' : '7effd4', 7)
      J(0, 6, 4, 7, H ? 'ffda48' : '74ffaf', shade)
      if (H) E(0, -13, 3, gold)
      break
    }
    case 1: {
      // Coral armored tidal crab
      B((s) => {
        for (let j = 0; j < 4; j++) {
          const x = (19 + j * 2) * s,
            y = 17 - j * 4 + t * s
          L(8 * s, 5, x, y - 4, l, 4)
          L(x, y - 4, x + s * 2, y + 2, m, 3)
          L(x, y - 4, x + s * 2, y + 1, h)
        }
        for (let i = 0; i < (H ? 4 : 2); i++) {
          const x = (5 + i * 4) * s,
            y = -16 - (i % 2) * 4 - v
          L(5 * s, -4, x, y, g, 3)
          L(x, y + 4, x + s * 4, y + 1, z, 2)
          q(x, y - 2, w)
        }
      })
      S(0, 1, 18, 13, m, l, h)
      P(H ? 'd7494e' : '23749c', -17, -3, -9, -12, 0, -9, 9, -12, 17, -3, 13, 4, 0, 10, -13, 4)
      B((s) => {
        L(2 * s, -6, 11 * s, -10, h, 2)
        L(5 * s, 7, 14 * s, 2, h, 2)
        const x = s * (21 + (phase === 2 ? 1 : 0)),
          y = -3 - 2 * a + u
        S(x, y + 4, 7, 9, H ? z : g, '9d3146', 'ffd08a')
        P(
          H ? burn : g,
          x - 6 * s,
          y + 3,
          x - 8 * s,
          y - 7,
          x - 4 * s,
          y - 11,
          x - 3 * s,
          y - 4,
          x + 1 * s,
          y + 3,
        )
        P(H ? burn : g, x + 2 * s, y + 1, x + 5 * s, y - 10, x + 8 * s, y - 5, x + 6 * s, y + 3)
        L(x - 6 * s, y - 5, x - 4 * s, y - 9, 'ffdaa4', 2)
        L(x + 6 * s, y - 4, x + 5 * s, y - 8, w)
        L(5 * s, -1, 7 * s, -6, b, 4)
        E(7 * s, -6, 2, gold)
        if (H) J(15 * s, 4, 3, 6, w, z)
      })
      D(0, 4 + u, 9, 5, l)
      J(0, 4 + u, 5 + Math.floor(u / 2), 6, H ? gold : h, H ? burn : m)
      if (H) J(0, -15, 5, 9, w, g)
      break
    }
    case 2: {
      // Jackal mask, striped headdress, twin khopesh
      B((s) => {
        P(l, 0, 0, 14 * s, -10, 21 * s, 18, 4 * s, 13)
        L(s * 8, 6, s * 11, 19 + s * t, bronze, 6)
        L(s * 9, 17, s * 15, 18 + s * t, h, 3)
        L(10 * s, 1, s * 20, 8, m, 5)
        const x = s * (21 - a),
          y = 6 - a * 2
        L(x, y + 9, x, y - 17, '712834', 4)
        P(
          H ? '62ffdf' : h,
          x - 2 * s,
          y - 6,
          x + 4 * s,
          y - 10,
          x + 6 * s,
          y - 19,
          x + 8 * s,
          y - 10,
          x + 5 * s,
          y - 5,
          x,
          y - 2,
        )
        L(x - 5, y - 3, x + 5, y - 3, gold, 2)
        J(x, y + 3, 4, 4, g)
        P('233148', s * 3, -9, 14 * s, -25, 12 * s, -4)
        L(s * 7, -10, s * 12, -20, h, 2)
        for (let i = 0; i < 8; i++)
          L(9 * s, -10 + i * 2, (13 + i * 0.5) * s, -12 + i * 2, i % 2 ? '204965' : gold, 2)
      })
      S(0, 4, 11, 10, m, l, h)
      for (let j = 0; j < 4; j++) B((s) => L(0, 9 + j * 2, 9 * s, 3 + j * 2, j % 2 ? h : l, 2))
      P('1f253c', -10, -12, 0, -17, 10, -12, 7, -3, 0, 4, -7, -3)
      B((s) => L(1 * s, -4, 4 * s, 2, h, 2))
      gaze(-6, g, 7)
      J(0, -14, 4, 6, g, l)
      J(0, 8, 3, 5, g, l)
      if (H) {
        D(0, -21, 6, 6, bronze)
        D(0, -22, 5, 5, gold)
        E(0, -22, 2, g)
        B((s) => J(s * 17, -15 - u, 3, 6, g, m))
      }
      break
    }
    case 3: {
      // Geode suspended in a rotating shattered cage
      wheel(0, 0, 17 + u, h, 16, o.k * 0.08)
      B((s) => {
        for (let j = 0; j < 3; j++) {
          const x = s * (17 + j * 4),
            y = (j - 1) * 8 + s * bob + v
          J(x, y, 4, 10 - j, h, l)
        }
        P(l, 2 * s, 17, 13 * s, 9, 16 * s, 0, 15 * s, 15, 6 * s, 22)
        L(5 * s, 19, 14 * s, 10, m, 3)
        if (H) {
          J(11 * s, -18, 4, 9, g, m)
          J(16 * s, 17, 3, 7, g, b)
        }
      })
      J(0, 0, 14, 23, H ? 'ff84da' : h, l)
      J(0, 0, 11, 17, m, b)
      D(0, 0, 10, 9, b)
      wheel(0, 0, 9, H ? gold : g, 8, -o.k * 0.13)
      E(0, 0, 5 + Math.floor(a / 2), H ? 'ff558c' : g)
      if (H) B((s) => E(s * 19, 1, 3, g))
      break
    }
    case 4: {
      // Crown of poisonous fungi over a lantern maw
      B((s) => {
        for (let i = 0; i < 3; i++) {
          const x = s * (7 + 6 * i),
            y = 18 - i * 3 + bob * s
          L(s * 6, 0, x, y, l, 6)
          L(x, y, x + 4 * s, y - 4 - u, h, 3)
          L(s * 7, 2, x, y, m, 2)
          D(x, y, 2, 2, g)
        }
        S(s * 14, 2, 7, 8, m, l, h)
        if (H)
          for (let i = 0; i < 2; i++) {
            L(s * 15, 2, s * (21 + 5 * i), -10 + 9 * i, h, 2)
            S(s * (21 + 5 * i), -10 + 9 * i, 4, 4, z, l, g)
          }
      })
      S(0, 1, 15, 14, m, l, h)
      D(0, 5, 11, 4 + u, b)
      for (let x = -8; x <= 8; x += 4) {
        L(x, 2 - u, x, 4 - u, w, 2)
        L(x, 8 + u, x, 7 + u, g, 2)
      }
      B((s) => E(8 * s, -3, 3, H ? g : h))
      const y = -10 - a
      D(0, y, 22, 6, l)
      D(0, y - 3, 20, 8, z)
      D(-3, y - 6, 15, 6, H ? 'dd4d42' : g)
      for (let i = -3; i <= 3; i++) D(i * 5, y - 6 + i * i * 0.4, (Math.abs(i) % 2) + 1, 1, w)
      L(-19, y, 19, y, h, 2)
      if (H) E(0, y - 3, 5, h)
      if (v) B((s) => D(s * 23, -v * 3, 2, 2, g))
      break
    }
    case 5: {
      // Clockwork escapement, segmented hands and side turrets
      const spin = o.k * 0.16 + a * 0.28
      wheel(0, -2, 19, g, 16, spin)
      S(0, -2, 18, 18, 'b56133', l, g)
      B((s) => {
        const x = s * (22 + v),
          y = 2 - u
        r(x - 4, y - 10, 9, 21, b)
        r(x - 3, y - 9, 7, 19, m)
        r(x - 4, y - 6, 9, 3, g)
        for (let j = 0; j < (H ? 3 : 2); j++) r(x - 3, y + j * 3 - 1, 7, 2, H ? burn : z)
        L(6 * s, 10, 9 * s, 18 + t * s, m, 5)
        L(7 * s, 19 + t * s, 14 * s, 19 + t * s, g, 3)
        if (H) {
          L(12 * s, -13, 19 * s, -22, g, 3)
          J(21 * s, -23, 4, 5, z, b)
        }
      })
      D(0, -2, 14, 14, b)
      wheel(0, -2, 12, H ? burn : h, 12)
      for (const j of [spin, spin * 2 + 1]) L(0, -2, 11 * Math.cos(j), -2 + 11 * Math.sin(j), g, 2)
      E(0, -2, 5, H ? burn : z)
      J(0, 14, 3, 5, z, l)
      break
    }
    case 6: {
      // Split basalt gauntlets, pressure vents, molten furnace
      B((s) => {
        const x = s * (20 + u),
          y = 4 - a * 2
        L(s * 9, 9, s * 12, 18 + t * s, l, 8)
        L(8 * s, 18 + s * t, 15 * s, 18 + s * t, m, 4)
        P(l, 8 * s, -6, 13 * s, -22, 22 * s, -19, 17 * s, -4)
        L(13 * s, -21, 22 * s, -18, z, 3)
        if (H) plume(16 * s, -18, 4)
        S(x, y, 8, 10, m, l, h)
        for (let i = 0; i < 3; i++) {
          r(x - 6 + i * 4, y, 3, 9, l)
          r(x - 6 + i * 4, y + 1, 3, 2, H ? g : z)
        }
        P(m, 9 * s, -2, 12 * s, -13, 24 * s, -10, 26 * s, -4, 16 * s, 0)
        L(s * 12, -12, s * 23, -9, h, 2)
      })
      S(0, 1, 14, 15, l, b, m)
      for (let j = 0; j < 4; j++) B((s) => L(12 * s, -3 + j * 4, 3 * s, 1 + j * 4, H ? g : z, 2))
      D(0, 5, 7 + v, 7 + v, z)
      J(0, 5, 5, 7, g, burn)
      J(0, 5, 2, 4, w, g)
      plume(0, -13, H ? 8 : 5)
      S(0, -10, 9, 8, m, l, h)
      gaze(-11, g, 6)
      r(-4, -6, 9, 2, b)
      if (H) B((s) => L(6 * s, -13, 12 * s, -23, g, 3))
      break
    }
    case 7: {
      // A faceted mantle with ice lances and a floating crown
      B((s) => {
        for (let i = 0; i < (H ? 4 : 3); i++) {
          const x = (12 + i * 5) * s,
            y = 6 - i * 4 - a
          P(l, x - 3 * s, y, x + 2 * s, y - 14, x + 4 * s, y, x, y + 8)
          L(x - 3 * s, y, x + 2 * s, y - 14, h, 2)
          L(x, y + 6, x + 2 * s, y - 12, w)
        }
        P(m, 3 * s, -3, 10 * s, 1, 17 * s, 17, 8 * s, 13, 5 * s, 21)
        L(9 * s, 1, 15 * s, 15, h, 2)
        J(16 * s, 7 - u, 4, 7, H ? z : h, l)
      })
      J(0, 3, 11, 20, h, l)
      J(0, 5, 6, 14, m, b)
      S(0, -6, 10, 9, m, l, h)
      gaze(-6, w, 6)
      for (let j = -2; j <= 2; j++) J(j * 5, -14 - v, 3, j % 2 ? 6 : 10, H ? gold : h, m)
      r(-11, -13 - v, 23, 3, H ? gold : w)
      J(0, -12 - v, 3, 5, z, l)
      if (H) {
        E(0, 6, 4, z)
        B((s) => J(21 * s, 15, 3, 6, w, m))
      }
      break
    }
    case 8: {
      // Storm seraph with a segmented halo and lightning pinions
      wheel(0, -6, 19, H ? g : h, 16, o.k * 0.05)
      B((s) => {
        for (let j = 0; j < (H ? 5 : 4); j++) {
          const x = (27 - j) * s,
            y = -20 + j * 8 + u + bob * s
          P(l, s * 6, 2, x, y, x - s * 3, y + 8, s * 11, 9)
          P(j % 2 ? h : m, s * 8, 2, x, y, x - s * 6, y + 6)
          L(s * 12, 0, x, y, H ? g : w)
        }
        L(s * 10, 0, s * 15, 10 - a, m, 4)
        J(16 * s, 10 - a, 4, 6, g, z)
        if (H) E(22 * s, -6, 3, g)
      })
      P(l, -9, -7, 9, -7, 10, 8, 0, 22, -10, 8)
      for (let j = 0; j < 3; j++) B((s) => L(s * 9, 1 + j * 4, 0, 6 + j * 4, h, 2))
      S(0, -8, 9, 10, m, l, h)
      B((s) => P(g, 2 * s, -12, 12 * s, -21, 8 * s, -10, 3 * s, -6))
      gaze(-7, w)
      J(0, -16, 3, 6, z, m)
      J(0, 6, 4, 8, g, l)
      if (v || H)
        B((s) => {
          L(13 * s, 10, 20 * s, 15, g, 2)
          L(20 * s, 15, 16 * s, 20 + v, w, 2)
        })
      break
    }
  }
  // Phase two crests break the outline of the dormant forms.
  if (H)
    B((s) => {
      switch (row) {
        case 0:
          for (let i = 0; i < 4; i++) {
            const x = (6 + i * 5) * s
            P(burn, x - 2, -16, x + s * 4, -26 + (i % 2) * 4, x + 2, -16)
            L(x, -17, x + s * 3, -23, gold)
          }
          break
        case 1:
          for (let j = 0; j < 3; j++) J(s * (19 + j * 3), 1 + j * 3 - a * 2, 2, 4, gold, burn)
          break
        case 2:
          L(8 * s, 6, 16 * s, 19, gold, 2)
          J(17 * s, 20, 3, 5, g, l)
          break
        case 3:
          L(4 * s, 12, 8 * s, 20, z, 2)
          J(8 * s, 21, 3, 6, h, b)
          break
        case 4:
          L(6 * s, -16, 12 * s, -25, h, 3)
          E(13 * s, -24, 3, g)
          break
        case 5:
          L(14 * s, 11, 20 * s, 18, bronze, 4)
          J(21 * s, 19, 3, 6, burn, g)
          break
        case 6:
          P(z, 11 * s, -3, 15 * s, -9, 26 * s, -5, 20 * s, -2)
          L(s * 14, -5, s * 24, -5, g, 2)
          break
        case 7:
          L(15 * s, -10, 20 * s, -22, w, 2)
          J(20 * s, -22, 3, 6, gold, z)
          break
        case 8:
          P(h, 4 * s, 12, 18 * s, 21, 8 * s, 19, 2 * s, 16)
          L(6 * s, 12, 17 * s, 20, g, 2)
          break
      }
    })
  if (p)
    B((s) => {
      const x = (c + 1) * 4 * s
      J(x, -16 - p, 2, 3, glow, h)
      q(x, -22 - p, w)
    })
}
