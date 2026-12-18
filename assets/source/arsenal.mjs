// Hand-authored silhouettes in 24 x 24. The outermost pixel stays transparent.
const swatches = {
  reed_sabre: '80ce79',
  tide_rod: '39cdd2',
  cinder_bow: 'f48440',
  pin_gun: '98bafa',
  bell_maul: 'e49448',
  briar_wrap: 'ba5388',
  ash_gun: 'eb7782',
  mint_rod: '59eaa9',
  kite_bow: 'ffcb88',
  ore_sword: '61bea8',
  coral_blade: 'ff525a',
  moth_staff: 'cc86ff',
  aurora_bow: '5adffc',
  rail_gun: 'ed78ca',
  quartz_maul: '9787fe',
  lynx_wrap: 'd47afe',
  nova_rifle: 'ffc933',
  eclipse_rod: '8183ff',
  syzygy: 'f87cde',

  knight_sword: '8fbee6',
  black_pistol: '657596',
  wooden_bow: 'cb7947',
  wooden_staff: '79c55a',
  meteor_gun: 'e95853',
  iron_hammer: '8da1bc',
  holy_staff: 'ffd664',
  crossbow: 'a56845',
  gauntlets: 'd98347',
  claws: 'c0d2db',
  blood_goblet: 'db265b',
  katana: 'b7e3f0',
  sniper: '76b998',
  meteor_staff: 'ef6446',
  fire_staff: 'ff5b32',
  ice_staff: '6eefff',
  rapid_bow: '41dac2',
  fire_bow: 'fc5e30',
  ice_bow: '80dafa',
  gatling: 'a4b5c6',
  masonry_hammer: 'c66b58',
  throw_hammer: '55caca',
  thunder_hammer: '6d78f3',
  steel_claw: '85c1dc',
  reaper_staff: 'b073e7',
  life_staff: '63e495',
  divine_blade: 'fff091',
  laser_gun: 'f04874',
  sun_bow: 'ffb632',
  moon_sword: '82bffa',
  planet_gun: '8186fb',
  phantom_fist: 'a06aff',
  mighty_gauntlet: 'fc7c41',
  bone_blade: 'e7d0ae',
  bone_bow: 'e7d0ae',
  bone_gun: 'e7d0ae',
  radio: 'fa6961',
  grand_sage_staff: '9881ed',
  burst_hammer: 'f36053',
  rocket_launcher: '92ba5a',
  dragon_blade: 'f44559',
  dragon_bow: 'da4062',
  dragon_staff: 'fc7d3d',
  dark_gun: '945ec9',
  earth_hammer: 'bc874c',
  red_blade: 'ff294a',
  yellow_staff: 'ffc535',
  blue_gun: '3a9bfd',
  purple_hammer: 'bf61ef',
  green_bow: '5ce36a',
  authority_staff: '59efd4',
  law_bow: '77f1ff',
  stellar_cannon: 'd170ff',
  bone_god_hammer: 'fff1bf',
  dragon_slayer: 'ff5344',
  white_gauntlet: 'eefafa',
}
export function weaponArt({ id, rect: r, line: l, disc: d, dot }, tone, w) {
  const c = swatches[id],
    hi = tone(c, 63),
    lo = tone(c, -72),
    ink = '131426',
    steel = '516086',
    silver = 'b2caeb',
    snow = 'fffcdc',
    gold = 'ffbc49',
    brass = 'a35b36',
    mint = '52f5e1',
    red = 'fa3955'
  const is = (...a) => a.includes(id)
  const gem = (x, y, n, v = c) => {
    for (let j = -n; j <= n; j++) {
      let a = n - Math.abs(j)
      r(x - a, y + j, 1 + 2 * a, 1, j > 0 ? tone(v, -56) : v)
    }
    dot(x - 1, y, snow)
    dot(x, y - 1, snow)
  }
  const spark = (x, y, v) => {
    r(x - 1, y, 3, 1, v)
    r(x, y - 2, 1, 5, v)
    dot(x, y, snow)
  }
  const halo = (x, y, n, v) => {
    for (let i = 0; i < 50; i++) dot(x + n * Math.cos(i * 0.126), y + n * Math.sin(i * 0.126), v)
  }
  const shaft = () => {
    l(3, 19, 15, 7, brass, 3)
    l(3, 19, 14, 8, gold)
    l(4, 20, 9, 15, '73304a', 2)
    for (let n = 0; n < 3; n++) l(4 + 2 * n, 18 - 2 * n, 6 + 2 * n, 20 - 2 * n, silver)
    gem(3, 20, 1, c)
  }
  const skull = (x, y) => {
    d(x, y, 4, 3, 'e3c497')
    r(x - 2, y, 5, 5, 'f9e5b9')
    r(x - 2, y - 2, 5, 1, snow)
    for (const s of [-1, 1]) {
      r(x + 2 * s - 1, y, 2, 2, ink)
      dot(x + s, y + 3, brass)
    }
  }
  const mark = Object.keys(swatches).indexOf(id)
  if (mark >= 0 && mark < 19) {
    const x = w.kind === 'gun' ? 12 : 14,
      y = w.kind === 'gun' ? 8 : 9
    for (let i = 0; i <= mark % 3; i++) l(x - i * 2, y + i * 2, x - 4 - i * 2, y - 2 - (i % 2), hi, 2)
    if (mark >= 10) halo(x, y, mark >= 16 ? 6 : 4, c)
    if (mark >= 16) spark(x + 4, y - 3, gold)
  }
  if (w.kind === 'sword') {
    shaft()
    if (id === 'moon_sword') {
      for (let i = 0; i < 11; i++) {
        const x = 9 + i,
          y = 15 - Math.round(Math.sqrt(i) * 4)
        r(x, y, 2, Math.max(1, 6 - Math.floor(i / 2)), lo)
        r(x, y - 1, 2, 3, c)
        dot(x, y - 1, snow)
      }
      spark(18, 11, snow)
    } else {
      const broad = is('dragon_slayer', 'divine_blade', 'dragon_blade'),
        thin = id === 'katana'
      for (let j = 0; j <= 12; j++) {
        const x = 8 + j,
          y = 14 - j + (thin && j > 7 ? -1 : 0),
          a = thin ? 1 : Math.min(12 - j, broad ? 4 : 2)
        l(x - a, y - a, x + a, y + a, lo, 2)
        l(x - a, y - a, x, y, c, 2)
        dot(x - a, y - a, hi)
        dot(x, y, snow)
        if (broad && j % 3 === 1) gem(x + 1, y + 1, 1, gold)
      }
      if (is('dragon_slayer', 'dragon_blade'))
        for (let j = 0; j < 3; j++) {
          l(11 + j * 3, 13 - j * 3, 16 + j * 3, 13 - j * 3, brass, 2)
          l(10 + j * 3, 11 - j * 3, 9 + j * 3, 7 - j * 3, gold)
        }
      if (is('red_blade', 'katana')) l(3, 18, 2, 12, red, 2)
      if (id === 'divine_blade') {
        spark(8, 6, mint)
        spark(17, 14, snow)
      }
    }
    l(4, 10, 12, 18, brass, 2)
    l(4, 10, 12, 18, gold)
    if (!is('knight_sword', 'katana')) {
      l(4, 10, 7, 9, hi, 2)
      l(12, 18, 14, 15, c, 2)
    }
    gem(8, 14, 2, id === 'divine_blade' ? mint : lo)
    if (id === 'bone_blade') skull(8, 14)
  } else if (w.kind === 'hammer') {
    shaft()
    if (id === 'masonry_hammer') {
      for (let j = 0; j < 3; j++) {
        r(7, 4 + j * 3, 14, 3, lo)
        r(7, 4 + j * 3, 14, 2, c)
        r(11 + (j % 2) * 4, 4 + j * 3, 1, 2, brass)
        r(8, 4 + j * 3, 3, 1, hi)
      }
    } else {
      const size = is('earth_hammer', 'bone_god_hammer', 'thunder_hammer')
        ? 7
        : id === 'throw_hammer'
          ? 4
          : 5
      for (let i = -size; i <= size; i++) {
        const x = 14 + i,
          y = 8 + i,
          n = Math.abs(i) > size - 2 ? 4 : 3
        l(x - n, y + n, x + n, y - n, Math.abs(i) === size ? gold : c, 2)
        l(x - n, y + n, x - 1, y + 1, Math.abs(i) === size ? brass : lo, 2)
        l(x + n - 1, y - n + 1, x + n, y - n, hi)
        if (Math.abs(i) === size - 2) l(x - n, y + n, x + n, y - n, steel)
      }
      gem(14, 8, 3, id === 'purple_hammer' ? mint : gold)
      if (id === 'bone_god_hammer') skull(14, 8)
      if (id === 'earth_hammer') {
        for (let j = 0; j < 3; j++) l(13 + j * 3, 5 + j * 2, 14 + j * 3, 2 + j * 2, '87e575', 2)
      }
      if (id === 'thunder_hammer') {
        for (const x of [3, 18]) {
          l(x + 2, 13, x - 1, 17, mint)
          l(x - 1, 17, x + 2, 17, snow)
          l(x + 2, 17, x - 1, 21, mint)
        }
      }
      if (id === 'throw_hammer') {
        l(12, 3, 19, 3, snow)
        l(19, 3, 21, 8, mint)
        l(21, 8, 18, 7, mint)
      }
      if (id === 'burst_hammer') {
        l(15, 5, 16, 2, red)
        spark(17, 3, gold)
        r(13, 7, 3, 3, ink)
      }
    }
  } else if (w.kind === 'bow') {
    const cross = id === 'crossbow'
    if (cross) {
      r(2, 10, 18, 4, brass)
      r(2, 10, 18, 1, gold)
      r(4, 13, 3, 5, steel)
    }
    for (const s of [-1, 1]) {
      const y = 11 + s * 9,
        tip = is('rapid_bow', 'sun_bow', 'law_bow') ? 10 : 6
      l(3, 11, tip, y, silver)
      l(tip, y, 13, 11 + s * 6, lo, 2)
      l(13, 11 + s * 6, 16, 11, c, 2)
      l(tip, y, 13, 11 + s * 5, hi)
      l(13, 11 + s * 5, 16, 11, hi)
      if (id === 'rapid_bow') l(8, y, 3, y - s * 3, mint, 2)
      if (id === 'green_bow') {
        d(12, y - s * 2, 4, 2, c)
        l(9, y, 15, y - s * 3, snow)
      }
      if (id === 'fire_bow') {
        for (let j = 0; j < 3; j++) l(13 + j, 11 + s * (4 - j), 7 + j * 3, y, j === 1 ? gold : red, 2)
      }
      if (id === 'ice_bow')
        for (let j = 0; j < 3; j++) gem(10 + j * 3, y - s * j * 2, 2, j === 1 ? snow : c)
      if (id === 'bone_bow') {
        d(7, y, 2, 2, hi)
        d(9, y - s, 2, 2, c)
      }
      if (id === 'dragon_bow') {
        l(8, y, 17, y + s, red, 2)
        l(17, y + s, 15, y - s * 4, gold)
        l(6, y, 13, 11 + s * 3, brass, 2)
      }
      if (id === 'sun_bow' || id === 'law_bow')
        for (let j = 0; j < 3; j++) l(12 + j * 2, 11 + s * (4 - j), 16 + j * 2, y + s - j * s * 2, gold, 2)
      if (id === 'law_bow') l(3, 11 + 3 * s, 18, 11 + 3 * s, mint)
    }
    r(3, 11, 18, 1, snow)
    l(18, 9, 21, 11, gold)
    l(18, 13, 21, 11, gold)
    gem(15, 11, 2, c)
    if (id === 'sun_bow') {
      halo(11, 11, 4, gold)
      spark(11, 11, snow)
    }
    if (id === 'bone_bow') skull(15, 10)
  } else if (w.kind === 'gun' || w.kind === 'beam') {
    const long = is('sniper', 'rocket_launcher', 'gatling', 'stellar_cannon', 'laser_gun')
    l(6, 12, 4, 18, lo, 4)
    l(6, 13, 4, 18, c)
    l(7, 16, 10, 16, gold)
    r(10, 13, 1, 3, gold)
    r(3, 8, 13, 6, lo)
    r(3, 8, 12, 4, c)
    r(3, 8, 11, 1, hi)
    r(14, 9, long ? 8 : 5, 4, steel)
    r(15, 9, long ? 7 : 4, 1, silver)
    r(5, 7, 3, 1, gold)
    if (!long) r(18, 8, 2, 6, c)
    for (let i = 0; i < 3; i++) r(5 + 2 * i, 10, 1, 2, ink)
    if (id === 'sniper') {
      r(1, 10, 5, 5, lo)
      r(7, 5, 8, 2, silver)
      r(13, 4, 3, 4, c)
      r(15, 5, 1, 2, mint)
      r(12, 14, 2, 4, steel)
    }
    if (id === 'gatling') {
      d(10, 15, 4, 4, steel)
      d(10, 15, 2, 2, gold)
      for (let j = 0; j < 3; j++) {
        r(12, 7 + j * 3, 10, 2, silver)
        r(12, 8 + j * 3, 10, 1, steel)
      }
      r(18, 6, 2, 10, brass)
    }
    if (id === 'rocket_launcher') {
      r(3, 7, 15, 8, lo)
      r(3, 8, 13, 4, c)
      r(2, 6, 3, 10, steel)
      r(14, 7, 2, 7, gold)
      l(16, 8, 21, 10, red, 2)
      l(16, 12, 21, 10, red, 2)
      r(11, 15, 2, 3, c)
    }
    if (id === 'laser_gun') {
      for (const y of [6, 13]) {
        r(12, y, 9, 3, c)
        r(13, y, 6, 1, hi)
      }
      r(11, 10, 11, 1, snow)
      gem(10, 10, 3, red)
    }
    if (id === 'meteor_gun') {
      l(12, 9, 4, 4, red, 2)
      l(12, 10, 2, 6, gold)
      gem(13, 10, 3, gold)
    }
    if (id === 'blue_gun') {
      r(9, 5, 4, 11, lo)
      r(10, 6, 2, 9, mint)
      r(15, 7, 2, 8, hi)
    }
    if (id === 'dark_gun') {
      l(8, 8, 5, 4, c, 2)
      l(11, 8, 15, 4, c, 2)
      gem(10, 9, 2, red)
    }
    if (id === 'bone_gun') skull(10, 10)
    if (is('stellar_cannon', 'planet_gun')) {
      d(11, 10, 6, 6, c)
      d(11, 10, 5, 5, lo)
      halo(11, 10, 4, hi)
      gem(11, 10, 2, mint)
      l(2, 14, 20, 6, gold)
      spark(17, 5, snow)
      if (id === 'stellar_cannon')
        for (const y of [5, 13]) {
          r(15, y, 7, 3, brass)
          r(16, y, 6, 1, gold)
        }
    }
  } else if (w.kind === 'fist') {
    r(6, 10, 12, 9, lo)
    r(6, 10, 11, 6, c)
    r(6, 17, 12, 3, brass)
    r(6, 17, 12, 1, gold)
    l(6, 15, 3, 11, c, 3)
    for (let j = 0; j < 4; j++) {
      const x = 6 + 3 * j,
        y = 6 + (j === 0 || j === 3 ? 2 : 0)
      r(x, y, 3, 6, lo)
      r(x, y, 2, 5, c)
      r(x, y, 2, 1, hi)
      if (is('claws', 'steel_claw')) {
        l(x, y, x + (id === 'claws' ? 3 : 1), y - 5, hi)
        l(x + 1, y, x + 2, y - 4, c)
      }
      if (id === 'mighty_gauntlet') r(x, y - 1, 3, 3, gold)
      if (id === 'white_gauntlet') gem(x, y, 1, [red, gold, mint, '8671ff'][j])
    }
    if (id === 'phantom_fist') {
      halo(12, 11, 9, hi)
      spark(5, 5, mint)
    }
    gem(11, 14, 2, id === 'white_gauntlet' ? red : gold)
  } else if (id === 'radio') {
    l(4, 8, 5, 4, silver)
    l(5, 4, 15, 4, silver)
    l(15, 4, 16, 8, silver)
    l(14, 7, 20, 2, silver)
    r(2, 8, 19, 12, lo)
    r(2, 8, 19, 9, c)
    r(3, 9, 17, 1, hi)
    d(8, 14, 4, 4, ink)
    d(8, 14, 2, 2, steel)
    r(14, 11, 5, 2, gold)
    r(14, 15, 4, 1, ink)
  } else {
    shaft()
    if (id === 'blood_goblet') {
      r(10, 4, 11, 4, brass)
      d(15, 8, 5, 4, gold)
      r(10, 5, 11, 2, red)
      gem(15, 9, 2, c)
      l(6, 15, 10, 19, gold, 2)
    } else {
      if (id === 'reaper_staff') {
        l(7, 9, 12, 3, silver, 2)
        l(12, 3, 19, 4, hi, 2)
        l(19, 4, 21, 10, c)
        skull(15, 8)
      }
      if (id === 'life_staff') {
        d(11, 6, 4, 3, lo)
        d(18, 9, 4, 3, c)
        l(11, 7, 9, 3, hi)
        l(14, 11, 21, 6, hi)
      }
      if (id === 'holy_staff') {
        halo(15, 8, 6, gold)
        r(14, 2, 3, 12, gold)
        r(10, 6, 11, 3, gold)
      }
      if (id === 'fire_staff') for (let i = 0; i < 3; i++) l(13 + i, 10, 10 + i * 5, 3 - i, red, 3)
      if (id === 'ice_staff') for (let i = 0; i < 3; i++) gem(10 + i * 5, 6 + Math.abs(i - 1) * 3, 3, c)
      if (id === 'meteor_staff')
        for (let i = 0; i < 3; i++) l(12 + i * 2, 8, 15 + i * 3, 2, i % 2 ? gold : lo, 2)
      if (id === 'grand_sage_staff') {
        halo(15, 8, 6, c)
        for (let i = 0; i < 4; i++)
          gem(15 + 6 * Math.cos(i * 1.57), 8 + 6 * Math.sin(i * 1.57), 1, [gold, red, mint, silver][i])
      }
      if (id === 'authority_staff') {
        halo(15, 8, 6, gold)
        for (let j = 0; j < 3; j++) l(8 + j * 5, 8, 9 + j * 5, 2, snow, 2)
        spark(6, 9, mint)
      }
      if (id === 'yellow_staff')
        for (let i = 0; i < 8; i++)
          l(15, 8, 15 + 6 * Math.sin(i * 0.785), 8 + 6 * Math.cos(i * 0.785), gold)
      if (id === 'dragon_staff') {
        l(10, 10, 9, 3, red, 2)
        l(10, 7, 16, 3, gold, 2)
        l(17, 9, 21, 2, red, 2)
        l(12, 12, 20, 11, gold, 2)
      }
      if (id === 'wooden_staff') {
        l(12, 11, 9, 6, brass, 2)
        d(10, 5, 3, 2, c)
        l(15, 10, 19, 7, brass, 2)
      }
      if (id !== 'reaper_staff') {
        gem(15, 8, 4, lo)
        gem(15, 8, 3, c)
        spark(15, 8, hi)
      }
    }
  }
  if (!w.price) {
    spark(4, 5, mint)
    spark(20, 18, gold)
  }
}
