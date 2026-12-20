import { newDesigns } from '../data/heirlooms'
import { arms, charge, type Gear } from '../data/weapons'
import type { Arena } from './arena'

// Local joint coordinates in the 80px character cell. Angles in degrees.
export type Stance = {
  lean: number
  rise: number
  stride: number
  arm: number
  mantle: number
  nod: number
  twist: number
  reach: number
}
export const rest = (): Stance => ({
  lean: 0,
  rise: 0,
  stride: 0,
  arm: 0,
  mantle: 0,
  nod: 0,
  twist: 0,
  reach: 0,
})
// weight transfer, elevation, leading foot, trailing cloth, elbow path
const styles: Record<string, number[]> = {
  knight: [1, 1, 8, 16, 1],
  elf: [0.72, 1.65, 12, 22, -1],
  sage: [0.48, 1.2, 3, 24, -0.7],
  angel: [0.52, 2, 2, 32, 0.5],
  demon: [1.24, 1.26, 9, 24, -1.2],
  hunter: [0.93, 0.58, 13, 19, 0.75],
  berserker: [1.48, 0.84, 16, 26, 1.4],
  guard: [0.66, 0.42, 5, 10, 1.28],
  werewolf: [1.5, 1.3, 18, 23, -1.35],
  vampire: [0.73, 1.55, 6, 29, -0.5],
  weapon_master: [1.08, 1.12, 11, 28, 0.4],
}
// Individual weapon direction, weight and recovery accent. Secondary actions have separate scores.
const scores: Record<string, number[]> = {}
function score(ids: string, weights: number[], accents: number[]) {
  ids.split(' ').forEach((id, i) => (scores[id] = [weights[i], accents[i]]))
}
score(
  'knight_sword katana divine_blade moon_sword bone_blade dragon_blade red_blade dragon_slayer reed_sabre ore_sword coral_blade',
  [1, -1.3, 1.08, 1.9, -1.18, 1.36, -0.9, 1.5, -0.76, 1.21, -1.06],
  [0.8, 1.2, -0.45, 1.5, 0.35, -0.8, 1.3, 0.6, -1, 1.18, -0.7],
)
score(
  'black_pistol meteor_gun sniper gatling laser_gun planet_gun bone_gun rocket_launcher dark_gun blue_gun stellar_cannon pin_gun ash_gun rail_gun nova_rifle',
  [0.8, 1.14, 1.58, 0.55, 0.42, 1.25, 1.35, 1.75, 0.92, 0.74, 1.66, 0.6, 1.31, 1.5, 1.05],
  [0.6, -0.7, 0.22, 0.35, -0.4, 1, -0.5, 0.13, 1.2, -1, 1.4, -0.22, 0.9, -0.25, 0.44],
)
score(
  'wooden_bow crossbow rapid_bow fire_bow ice_bow sun_bow bone_bow dragon_bow green_bow law_bow cinder_bow kite_bow aurora_bow',
  [1, 1.16, 0.73, 1.05, 0.94, 1.33, 1.2, 1.42, 0.87, 1.29, 1.13, 0.92, 1.31],
  [0.6, -0.1, 1.2, 0.34, -0.48, 1, -0.9, 0.3, -1.3, 0.78, -0.7, 1.4, -1.05],
)
score(
  'wooden_staff holy_staff blood_goblet meteor_staff fire_staff ice_staff reaper_staff life_staff grand_sage_staff dragon_staff yellow_staff authority_staff tide_rod mint_rod moth_staff eclipse_rod syzygy',
  [1, -0.96, -1.1, 1.48, 1.3, -0.85, 1.24, -1.2, 1.39, 1.55, 0.9, -1.44, 1.04, -0.74, -1.05, 1.26, -1.6],
  [1, 0.82, -1.2, 1.4, 0.44, -0.87, -0.32, 0.6, -0.92, 0.77, -0.5, 1.05, -1.26, 1.33, -0.46, 0.21, 0.92],
)
score(
  'iron_hammer masonry_hammer throw_hammer thunder_hammer burst_hammer earth_hammer purple_hammer bone_god_hammer bell_maul quartz_maul',
  [1, 1.22, 0.84, 1.34, 1.27, 1.46, 1.13, 1.64, 1.23, 1.41],
  [0.4, -0.8, 1.2, -0.5, 0.9, -0.1, -1.1, 0.65, 1.4, -1.33],
)
score(
  'gauntlets claws steel_claw phantom_fist mighty_gauntlet white_gauntlet briar_wrap lynx_wrap radio',
  [1, -1.22, 1.3, -1.12, 1.45, 0.94, -0.85, 1.11, 1.32],
  [0.3, 0.85, -1.3, 0.44, 0.12, -0.55, 1, -0.72, 1.4],
)
// Secondary moves each have their own apex, return speed, footwork and flourish.
const beats: Record<string, number[]> = {
  katana: [0.12, 14, 4, -1],
  throw_hammer: [0.28, 13, -2, 1],
  dragon_blade: [0.46, -6, 6, 0.7],
  divine_blade: [0.36, 4, 4, -0.6],
  steel_claw: [0.18, 16, 2, -1.2],
  burst_hammer: [0.12, 16, -5, 1],
  earth_hammer: [0.55, -5, -3, -0.7],
  bone_god_hammer: [0.28, -9, 4, 0.6],
  thunder_hammer: [0.19, 14, 2, -1],
  mighty_gauntlet: [0.36, 6, -2, 1.2],
  syzygy: [0.38, -4, 7, 1.3],
  nova_rifle: [0.25, 8, 2, 0.6],
  eclipse_rod: [0.52, -7, 5, -1],
  stellar_cannon: [0.24, -9, 3, -0.8],
  planet_gun: [0.47, 3, 4, 0.5],
  authority_staff: [0.32, 4, 5, -1.2],
  reaper_staff: [0.22, 8, -2, 1.1],
  life_staff: [0.58, -7, 6, 0.4],
  dragon_staff: [0.34, 9, 3, 0.78],
  grand_sage_staff: [0.45, -5, 4, -0.6],
  law_bow: [0.19, 6, 1, 0.85],
  meteor_gun: [0.3, -6, -2, 0.62],
  laser_gun: [0.2, -4, 3, -0.52],
  bone_blade: [0.41, 2, -4, 1.2],
  bone_gun: [0.33, -6, 3, -1.1],
  dragon_slayer: [0.26, 12, -3, 0.71],
  white_gauntlet: [0.54, -5, 2, -0.73],
}
score('sunforge comet typhoon crown', [1.5, -1.2, 1.35, -1.25], [0.9, -0.71, 0.5, -0.55])
Object.assign(beats, {
  sunforge: [0.33, 10, 5, 1],
  comet: [0.24, -10, 4, -1],
  typhoon: [0.43, 5, 7, 1],
  crown: [0.38, 6, 5, 1.1],
})
const skills: Record<string, string> = {}
for (const [action, list] of Object.entries({
  vault: 'sunforge katana throw_hammer dragon_blade divine_blade steel_claw',
  slam: 'burst_hammer earth_hammer bone_god_hammer thunder_hammer mighty_gauntlet',
  eclipse: 'typhoon comet crown syzygy nova_rifle eclipse_rod stellar_cannon planet_gun',
  invoke: 'authority_staff reaper_staff life_staff dragon_staff grand_sage_staff law_bow',
  guard: 'meteor_gun laser_gun bone_blade bone_gun dragon_slayer white_gauntlet',
}))
  for (const id of list.split(' ')) skills[id] = action
for (const { id, index, kind } of newDesigns) {
  scores[id] = [0.85 + (index % 8) * 0.09, ((index % 7) - 3) * 0.26]
  skills[id] =
    kind === 'hammer'
      ? 'slam'
      : kind === 'sword' || kind === 'fist'
        ? 'vault'
        : kind === 'staff'
          ? 'invoke'
          : 'eclipse'
  beats[id] = [0.28 + (index % 6) * 0.03, kind === 'gun' ? -9 : 8, 4 + (index % 6), index % 2 ? 1 : -1]
}
export function startStroke(w: Gear, skill = false) {
  const d = arms[w.id]
  w.stroke = skill ? 0.5 : Math.min(0.39, Math.max(0.1, w.cd || d.cd) * 0.93)
  w.span = w.stroke
  w.casting = skill
}
export function playerFrame(hero: string, w: Gear): Stance | undefined {
  const d = arms[w.id],
    alt = !!w.alt && ['katana', 'burst_hammer'].includes(w.id)
  const pull = alt ? w.alt / charge(w, hero, true) : w.held / charge(w, hero)
  if (!pull && !w.stroke) return
  const [weight, height, step, cloth, elbow] = styles[hero]
  const [power, accent] = scores[w.id]
  const special = alt || (!pull && w.casting)
  const action = special ? skills[w.id] : d.kind
  const frames = Math.max(6, Math.round(w.span * 48))
  const sample = pull ? 0 : Math.min(1, Math.floor((1 - w.stroke / w.span) * frames + 1e-5) / frames)
  const [peak, drive, liftOff, flourish] = special ? beats[w.id] : [0.33 + accent * 0.084, 0, 0, 0]
  const t = sample < peak ? (0.32 * sample) / peak : 0.32 + (0.68 * (sample - peak)) / (1 - peak)
  const force = Math.abs(power),
    sign = Math.sign(power)
  const wind = Math.round(24 * Math.min(1, pull)) / 24,
    out = 1 - t,
    kick = Math.sin(Math.PI * Math.pow(t, 0.62)) * out,
    curl = Math.sin(2 * Math.PI * t) * out
  const flow = pull ? 0 : out * out,
    swell = Math.sin(Math.PI * t),
    trail = pull ? 0 : Math.sin(Math.PI * (0.22 + t)) * out
  let lean = 0,
    lift = 0,
    twist = 0,
    reach = 0,
    arm = 0
  switch (action) {
    case 'sword':
      lean = 11 * flow + 8 * kick
      lift = -2 * curl
      twist =
        w.id === 'moon_sword'
          ? Math.PI * 2 * t
          : sign * (2.1 * Math.sin(Math.PI * Math.min(1, t * 1.52)) - 0.92 * flow)
      reach = 4 * flow
      arm = 40 * trail
      break
    case 'hammer':
      lean = 13 * flow + 10 * kick
      lift = -5 * flow + 2 * curl
      twist = 0.63 * kick - 0.15 * flow - 0.24 * curl
      reach = 2 * flow
      arm = 52 * flow
      break
    case 'gun':
      lean = -13 * kick
      lift = 2 * kick
      twist = -0.18 * kick
      reach = -4 * kick
      arm = 24 * curl
      break
    case 'beam':
      lean = 5 * flow - 7 * kick
      lift = -2 * swell
      reach = -2 * kick
      arm = -18 * trail
      break
    case 'bow':
      lean = -7 * wind + 5 * flow - 6 * curl
      lift = wind + 1.8 * trail
      twist = 0.18 * curl
      reach = -1.5 * curl
      arm = -54 * wind - 45 * flow + 29 * kick
      break
    case 'fist':
      lean = 15 * flow - 7 * curl
      lift = 3 * trail
      twist = sign * 0.6 * curl
      reach = 6 * flow - 3 * kick
      arm = -35 * trail
      break
    case 'global':
    case 'meteor':
      lean = -7 * wind + 7 * curl
      lift = 5 * wind + 5 * swell
      twist = -1.3 * kick - 1.2 * wind
      arm = 60 * (wind + trail)
      break
    case 'wave':
      lean = -9 * flow
      lift = 4 * curl
      twist = 3 * curl
      reach = -2 * kick
      arm = 68 * kick
      break
    case 'vault':
      lean = 16 * flow - 10 * wind
      lift = 6 * swell - 3 * wind
      twist = sign * (5.8 * t * out + 1.2 * curl - 1.3 * wind)
      reach = 5 * trail
      arm = 68 * trail
      break
    case 'slam':
      lean = 15 * flow - 12 * wind
      lift = 5 * wind - 6 * trail
      twist = 0.82 * kick - 1.66 * wind
      reach = 2 * curl
      arm = 65 * (wind + flow)
      break
    case 'eclipse':
      lean = -8 * curl
      lift = 7 * swell
      twist = -1.6 * swell + accent * curl
      reach = 3 * curl
      arm = -63 * swell
      break
    case 'invoke':
      lean = -9 * trail
      lift = 4 * trail
      twist = -1.4 * trail
      reach = 2 * kick
      arm = 69 * trail
      break
    case 'guard':
      lean = 7 * curl
      lift = -3 * kick
      twist = sign * 1.15 * swell
      reach = -5 * swell
      arm = 60 * curl
      break
    default:
      lean = 10 * flow - 5 * wind
      lift = 3 * kick + 2 * wind
      twist = sign * (0.78 * curl - 0.9 * wind)
      reach = 2 * curl
      arm = 32 * (wind + trail)
  }
  if (special) {
    lean += drive * (flow * 0.48 + curl * 0.39)
    arm += flourish * (31 * flow + 19 * curl)
    twist += flourish * 0.45 * curl
    lift += liftOff * (0.5 * flow + 0.22 * swell)
  }
  if (!special && action === 'bow') arm -= wind * accent * 12
  const load = wind + trail
  // Keep magic projectiles aligned with the muzzle on the release frame.
  if (
    t === 0 &&
    !pull &&
    (w.id === 'divine_blade' || ['bow', 'gun', 'staff', 'global', 'meteor', 'beam'].includes(d.kind))
  ) {
    twist = 0
    reach = 0
  }
  if (d.kind === 'beam') {
    reach = 0
    twist = 0
  }
  return {
    lean: lean * weight * force + elbow * curl,
    rise: lift * height + accent * load,
    stride: step * (load + 0.26 * accent * curl),
    arm: arm * elbow + accent * 14 * load,
    mantle: cloth * (load * 0.6 + kick + accent * curl * 0.22),
    nod: -lean * 0.48 + accent * 5 * load,
    twist:
      d.kind === 'beam'
        ? 0
        : !special && w.id === 'moon_sword'
          ? twist
          : twist * (1 + 0.1 * accent) + 0.12 * elbow * curl,
    reach: reach * force,
  }
}
export function leading(a: Arena) {
  const w = a.slots[a.active]
  if (a.p.hero === 'weapon_master' && (!w || (!w.held && !w.stroke)))
    return a.equipped.find((v) => v.stroke || v.held) ?? w
  return w
}
