// Each mask is a hand-pixelled head. A shared rig animates boots, hands and accessories.
const faces = {
  knight: [
    '......HH..H....',
    '...H.HHHHHH.H..',
    '..HHHHHHHHHHH..',
    '.HHHWWWHHHHHHH.',
    '..HWHHHHHWWWHH.',
    '.HHHHHHHhHHHHH.',
    '.HHhhHHhfHhhHH.',
    '.HHhffHfffffhh.',
    '..hhfssfffssfh.',
    '..hhfeefffeefh.',
    '...hffffffffh..',
    '....hffffffh...',
    '.....hrrrrh....',
  ],
  elf: [
    '.........g..H..',
    '.......gG..HH..',
    '....HHHHHHHH...',
    '...HWWWHHHhh...',
    '..HHHHHHhhhhh..',
    '..HWHHhGGHHHh..',
    'H.hhHGGffGHHh.H',
    'HH.HGffffffGH.H',
    'hfhHf.ff.ffHfh.',
    '.hhHfef.fefHh..',
    '..hHfffffffHh..',
    '..hgHffrfHgh...',
    '..hHH.hhh.HHh..',
  ],
  sage: [
    '..hHHHH........',
    '..g..HHHH......',
    '.G...hWHHH.....',
    '.....HWHHhh....',
    '....HHHHGhhh...',
    '...HHHhGWGhh...',
    '...gggggGgggg..',
    '.hhHHHHHHHHHHh.',
    'HHHhhssssssshHH',
    '..h..ee..ee.h..',
    '..h..ee..ee.h..',
    '...h.WWWWWW.h..',
    '....WhWWHWh....',
  ],
  angel: [
    '....GGGGGGG....',
    '..GG.......GG..',
    '....ggggggg....',
    '.....WWWWW.....',
    '...WWWHWWWHH...',
    '..WWWHHHWWHHH..',
    '.WWWGggGgggGHH.',
    'WHHWHWfffWWHWHW',
    'W.HWHff.fffHWHW',
    '..HWHef.fefHWH.',
    '..HWHffffffHWH.',
    '.HHWHHfffHHHWH.',
    '.HWWH.HHH.HHWH.',
  ],
  demon: [
    '.G...........G.',
    'rG...........Gr',
    'rrg...HHH...grr',
    '.rrgHHWHHHHgrr.',
    '.hrgHHHHHHHgrh.',
    '..hHHHHhHHHHh..',
    '..HHWhhGhhHHH..',
    '..Hhh.GWG.hhh..',
    '..hh.r.G.r.hh..',
    '..h..eee.ee.h..',
    '.hh...e..e..hh.',
    '.hsh..W..W.hsh.',
    '..shhhhhhhhhs..',
  ],
  hunter: [
    '...........GG..',
    '.........gGG...',
    '....HHHHgG.....',
    '...HWHHhgHH....',
    '..HWHHHHhhhh...',
    '.HWHhhGGGhhhh..',
    '.HHhhs...shhhh.',
    '.Hhh.......hsh.',
    '.Hh..ee..ee.hh.',
    '.hh..ee..ee.sh.',
    '.hs..rrrrrr.sh.',
    '..shhRRRRRhhs..',
    '...shhrrrhh....',
  ],
  berserker: [
    '..W....G....W..',
    '.WH...GrG...HW.',
    '.WH..GrrrG..HW.',
    '.HhHHHHGHHHHhH.',
    '..hhHWHGHHHhh..',
    '...HHHHGHHHH...',
    '..ggGGGWGGGgg..',
    '..hfffffffffh..',
    '..hfssfffssfh..',
    '..hfee.f.eefh..',
    '..hrrrfffrrrh..',
    '...rRr...rRr...',
    '....rrrrrrr....',
  ],
  guard: [
    '.....GGGGG.....',
    '...GgGWWWGgG...',
    '..GhhHGGGHHhG..',
    '..gHHWWHHWHHg..',
    '.gHHWHHGHHHHhg.',
    '.gHHHhGWGhHHhg.',
    '.GGGGGGWGGGGGG.',
    '.hs...GGG...sh.',
    '.Hsee.GWG.eesH.',
    '.Hhss.GGG.sshH.',
    '.gHHsGhHhGsHHg.',
    '..ghGhHHHhGhg..',
    '...gghhhhhgg...',
  ],
  werewolf: [
    '.H...........H.',
    '.WHH.......HHW.',
    '.HrWH.HHH.HWrH.',
    '.HrrHHWWHHHrrH.',
    '..hHHHHHHHHhh..',
    'HHHHWWHHHHWHHHH',
    '.HHhhhHHHhhhHH.',
    'hhH...hHh...Hhh',
    '.hH.ee.h.ee.Hh.',
    'hHHH.hWWWh.HHHh',
    '.hHHWWWsWWWHHh.',
    '..hhHWsssWHhh..',
    '....hHWWWHh....',
  ],
  vampire: [
    '...HHH...HHH...',
    '..HWHHHHHHWHH..',
    '.HHHHHRRRHHHHH.',
    '.HHhhHHHHHhhHH.',
    '.HhhffhHhffhhH.',
    '.HhffffhffffhH.',
    'fhHfffffffffHhf',
    'hfHf..fff..Hfh.',
    '.hHfee.f.eefHh.',
    '..HfffffffffH..',
    'r.hhffWrWffhh.r',
    'rr.hhfffffhh.rr',
    '.RrrrhhhhhrrrR.',
  ],
  weapon_master: [
    '.....g...g.....',
    '..G..GHHHG..G..',
    '..gGGGWHHGGGg..',
    '..hhGHHGHHGhh..',
    '...HHWHGHHHH...',
    '.gGggghhhgggGg.',
    'gGHWHHhhhHHWHGg',
    'gGHhs.GGG.shHGg',
    '.ggHee.G.eeHgg.',
    '..hHee.G.eeHh..',
    '..hHhhGGGhhHh..',
    '...ghGhHhGhg...',
    '....hgGGGgh....',
  ],
}
const colors = [
  '2a407e 172149 e22d4f 3abcff',
  'ffdf87 995638 32985e 156842',
  'af82ee 513998 593c93 de75ff',
  'fff0bc cc904f 72cffa 348bcc',
  'a2253d 561836 c52338 ff7044',
  '398e87 254059 c35544 77ffca',
  'd34323 79212c b83d29 a42125',
  '627eab 36446b 239eac 75edff',
  '8f9fbd 414569 bc3b4b ffea4f',
  'e4dfea 887696 b91a4b d7154d',
  '3f596f 273248 16b09e fff499',
]
export function partyArt({ id, row, f, rect: r, line: l, dot }, tone) {
  const face = Math.floor(f / 18),
    k = f % 18,
    walk = k >= 4 && k < 8,
    attack = k >= 8 && k < 12
  const [H, h, cloth, e] = colors[row].split(' ')
  const dark = '14122b',
    gold = 'ffcf67',
    white = 'fff8db'
  const pal = {
    H,
    h,
    W: tone(H, 56),
    G: gold,
    g: 'ab5f38',
    f: row === 9 ? 'e5d9ed' : 'ffca94',
    s: '30243f',
    e,
    r: cloth,
    R: tone(cloth, 55),
  }
  const lean = attack ? [0, 1, 2, 0][k - 8] : k === 12 ? -1 : 0
  const x = 11 + lean,
    y = 2 + (walk ? k % 2 : 0) + (k === 2 || k === 12 ? 1 : 0) + (k >= 14 ? (k - 13) * 2 : 0)
  const stride = walk ? [0, 2, 0, -2][k - 4] : 0,
    wave = [0, 1, 2, 1][k % 4]
  if (k === 17) {
    r(2, 18, 19, 4, dark)
    r(3, 18, 9, 2, cloth)
    r(12, 16, 8, 5, h)
    r(12, 16, 6, 2, H)
    r(13, 19, 5, 1, gold)
    return
  }
  for (const s of [-1, 1]) {
    const u = 11 + s * 3 + (face === 0 ? s * stride : 0),
      v = 17 + (face !== 0 ? s * stride : 0)
    r(u - 2, v, 5, 5, dark)
    r(u - 1, v, 3, 3, h)
    r(u - 1, v + 2, 3, 1, H)
    r(u, v + 3, 2, 1, '593753')
    if (row === 3)
      for (let j = 0; j < 3; j++)
        l(x + s * 3, y + 14 + j, x + s * (10 - j), y + 7 + 3 * j + wave, 'fff8ee', 2)
    if ([0, 2, 5, 9].includes(row)) {
      l(x + 3 * s, y + 11, x + 7 * s, y + 17 + (wave % 2), dark, 2)
      l(x + 3 * s, y + 11, x + 6 * s, y + 16, cloth, 2)
    }
  }
  if (row === 10)
    for (const s of [-1, 1]) {
      l(x + 3 * s, y + 14, x + 9 * s, y + 6, dark, 2)
      dot(x + 9 * s, y + 6, gold)
    }
  const coat = [1, 2, 3, 5, 9].includes(row) ? cloth : H
  r(x - 5, y + 10, 11, 8, dark)
  r(x - 4, y + 11, 9, 6, tone(coat, -51))
  r(x - 3, y + 11, 6, 4, coat)
  r(x - 4, y + 15, 9, 1, '4d2d38')
  r(x - 1, y + 15, 3, 1, gold)
  if ([2, 3, 9].includes(row)) {
    r(x - 5, y + 16, 11, 3, h)
    r(x - 5, y + 18, 11, 1, gold)
    r(x, y + 15, 1, 4, white)
  }
  for (const s of [-1, 1]) {
    const u = x + s * (5 + (attack && s === 1 ? 2 : 0)),
      v = y + 11 + (s * stride) / 2
    r(u - 2, v, 5, 6, dark)
    r(u - 1, v + 1, 3, 2, coat)
    r(u - 1, v, 3, 1, pal.W)
    r(u - 1, v + 4, 3, 1, face === 1 ? h : gold)
  }
  if ([0, 1, 5, 6].includes(row)) {
    l(x - 3, y + 11, x - 10, y + 13 + wave, cloth, 2)
    l(x - 6, y + 12, x - 10, y + 10 + wave, pal.R)
  }
  if (row === 8) l(x - 4, y + 15, x - 10, y + 12 - wave, H, 3)
  const mask = faces[id],
    pixels = []
  mask.forEach((line, j) =>
    [...line].forEach((key, i) => {
      if (key === '.' && !(j > 4 && i > 2 && i < 12 && j < 12)) return
      const back = face === 1 && j >= 6 && j <= 11 && i > 2 && i < 12
      const color = back ? (j === 10 ? h : j === 11 ? cloth : H) : (pal[key] ?? dark)
      pixels.push([x + i - 7 + (face === 0 && j >= 7 ? 1 : 0), y + j - 1, color])
    }),
  )
  for (const [u, v] of pixels) {
    r(u - 1, v, 3, 1, dark)
    r(u, v - 1, 1, 3, dark)
  }
  for (const [u, v, c] of pixels) dot(u, v, k === 12 ? tone(c, 45) : c)
  if (face === 1) {
    l(x - 2, y + 4, x - 3, y + 8, h)
    l(x + 2, y + 5, x + 3, y + 9, h)
  }
  r(x - 4, y + 11, 9, 2, cloth)
  r(x - 3, y + 11, 6, 1, pal.R)
  dot(x, y + 12, gold)
  if (row === 9) {
    r(x - 6, y + 3, 4, 3, '8f153f')
    dot(x - 5, y + 3, 'ff5776')
  }
  if (row === 0 || row === 10) {
    r(x - 4, y + 13, 8, 2, '38568c')
    dot(x, y + 13, gold)
  }
  if (row === 7) {
    r(1, y + 10, 8, 9, dark)
    r(2, y + 10, 6, 8, gold)
    r(3, y + 11, 4, 6, h)
    r(4, y + 12, 2, 4, white)
    r(3, y + 13, 4, 1, gold)
  }
}
