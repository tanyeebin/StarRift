export const styles =
  '黑曜骑士 皇家圣骑士 落日将军 樱花巫女 森林女王 月影游侠 堕落天使 六翼炽天使 星辉圣女 魅魔女王 深渊公主 血月魔姬 星空魔女 白银贤者 学院首席 血族公爵 哥特蔷薇 猩红新娘 西部牛仔 暗夜追猎者 蒸汽神枪手 北境战神 熔岩巨斧 荒野之王 皇家禁卫 钢铁壁垒 龙鳞守卫 白银雪狼 暗月狼王 赤焰魔狼 东方剑圣 浪人 千刃将军'.split(
    ' ',
  )
export const models =
  'knight elf angel demon sage vampire hunter berserker guard werewolf weapon_master'.split(' ')
export const wardrobe = Object.fromEntries(
  styles.map((name, i) => [
    'look' + i,
    { name, i, id: models[Math.floor(i / 3)], price: [20, 40, 80][i % 3] },
  ]),
)
export const costume = (worn: string[], id: string) =>
  wardrobe[worn.find((k) => wardrobe[k]?.id === id) ?? '']?.i
export const suit = (i: number, size: number) =>
  `<i class="sprite" style="width:${size}cqw;height:${size}cqw;background-image:url('${import.meta.env.BASE_URL}assets/finery13.png');background-size:600%;background-position:${(i % 6) * 20}% ${Math.floor(i / 6) * 20}%"></i>`
