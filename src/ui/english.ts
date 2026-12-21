import { effects, designs } from '../data/heirlooms'
import { styles } from '../data/finery'
import { biomes } from '../data/biomes'
import { flying, sentries, roaming } from '../data/rivals'
import { menu, zoo } from '../data/inn'
import { rivals } from '../data/rivals'
import { arms } from '../data/weapons'
import { items } from '../data/items'
import { heroes } from '../data/heroes'
const dict: Record<string, string> = {}
for (const table of [arms, items, heroes])
  for (const [id, d] of Object.entries(table))
    dict[d.name] = id
      .split('_')
      .map((part) => part[0].toUpperCase() + part.slice(1))
      .join(' ')
const phrases = `每战斗房格挡一次不超过 4 点的敌伤=Block one enemy hit up to 4 per fight
移速 +15%，蓄力减 0.5 秒，闪避无敌 0.32 秒=Speed +15%, charge −0.5s, dodge immunity 0.32s
每 10 秒补充一次魔法盾=Restore a spell shield every 10s
减伤 1（上限80%），半血受击清除近弹，冷却 16 秒=Damage −1 (80% cap). Clear nearby shots at half HP, 16s CD
主伤 +1，每三杀补 0.75 盾至多 3 盾=Damage +1. Gain 0.75 shield per 3 kills, cap 3
闪避冷却减半至 0.8 秒=Dodge cooldown halved to 0.8s
敌伤 +1，每战斗房复活一次，生命 ≤3 时主伤 +2、受击无敌 0.85 秒=Take +1 damage. Revive per fight. At ≤3 HP gain +2 damage and 0.85s hit immunity
起始 7 盾，每杀补 0.15 盾至多 7 盾=Start with 7 shield. Restore 0.15 per kill up to 7
25% 流血，攻击流血目标主伤 +1 并回 0.4 生命，冷却 1.5 秒=25% bleed. Vs bleeding foes +1 damage and heal 0.4 every 1.5s
主命中 25% 回复 0.3 生命=25% chance to heal 0.3 on basic hits
随机双持半伤，1 / 2 选技能，施放无敌 0.65 秒，冷却 4 秒=Dual wield at half damage. 1/2 select skill. Cast immunity 0.65s, 4s CD
确认领养=Confirm adoption
永久领养并出战=Adopt and equip
归航之门=Homeward gate
仍有蓝图未拾取，离开后将失去它。=A blueprint is still on the ground. Leaving forfeits it.
跨越裂隙，挑战第四层？=Challenge the hidden fourth floor?
结束本次旅程并返回星港？=Finish this run and return to Starport?
继续整理=Stay here
左 · 归航=Left · Return
右 · 第四层=Right · Floor 4
万金之主 · 米达斯=Midas, Lord of Gold
米达斯=Midas
金权=Gold Scepter
主伤翻倍=Double basic damage
蓝图=Blueprint
蓝图在房心=Blueprint at room center
普通道具=Common item
珍贵道具=Rare item
献祭失败=Offering failed
贪婪之神=God of Greed
最多扣 24 金 · 每 4 金增加 1 攻击和护盾，向上取整，最多 6 点=Pay up to 24 gold · +1 attack and shield per 4 gold, rounded up (max 6)
道具 · 3 金=Item · 3 G
珍贵或传说武器 · 10 金=Rare or legendary weapon · 10 G
全部献上=Offer all
偷取 8 金 · 挑战米达斯=Steal 8 G · Fight Midas
离开=Leave
秒内击败首领，隐藏通道已开启。=s clear. Hidden passage open.
房心 · 结算前拾取蓝图 / 离开=Center · Take blueprint or leave
护晶=Ward crystal
鹿角猎卫=Antler Hunter
潮汐祭司=Tide Priest
金砂刀客=Dune Duelist
辉晶术士=Prism Mage
雾蛾女爵=Moth Duchess
巡轨督军=Rail Marshal
烬炉骑士=Ash Knight
霜羽弓手=Frost Archer
雷冠裁决者=Thunder Judge
神像震怒 · 夺得 8 金=Statue enraged · Stole 8 G
金铸神恩 · 攻击与护盾 +=Gilded boon · Attack and shield +
恩赐已落在房间中央=Gift at room center
攻速下降=Slower attacks
移速下降=Slower movement
神恩 · 五次免伤=Grace · Block 5 hits
神恩=Grace
弓类击败 30 敌=Defeat 30 foes with bows
击败森林首领=Defeat a forest boss
完成三次融合=Fuse weapons 3 times
闪避 20 次来袭=Dodge 20 shots
击败熔炉战神=Defeat the Forge Warlord
30 秒内击败首领=Defeat a boss in 30s
单层不用消耗品=Clear a floor without items
普通武器终结第三层首领=Finish floor 3 boss with a common weapon
全程无伤通关=Win without losing HP
单武器通关=Win with one weapon
不购买商品通关=Win without shopping
11 位角色各通关一次=Win with all 11 heroes
击败全部 33 名首领=Beat all 33 bosses
通关难度 Lv.10=Win at Lv.10
通关第四层=Clear floor 4
领主= Lord
米达斯陨落 · 12 金 · 王冠遗物（清房 +1 金） · 金权已落在神像前=Midas fell · 12 G · Crown (+1 G per clear) · Scepter at statue
房间中央掉落蓝图 · 靠近按 E 拾取=Blueprint at room center · E to collect
攻击=Attack
技能=Skill
互动=Interact
蓝图锻造 · 融合级=Blueprints · Fusion tier
首领战后拾取并带回 · 锻造永久解锁，每局可携带一件=Collect after battle. Research permanently. Bring one per run.
已装备 · 卸下=Unequip
携带=Equip
研究=Research
未收集=Missing
替换=Replace
雪靴猫 · 休息=Rest Snowshoe
雪靴猫 · 出战=Take Snowshoe
星港=Starport
进入=Enter
星港战绩 · 最快通关=Fastest victories
本期三份=Available
已接取=Active
本期尚无进行中的委托=No active quests
悬赏=Bounty
传奇=Legend
已领取=Claimed
领取奖励=Claim
进行中=Active
接取=Accept
潮核讨伐令 · 独立演练，不计任务与排名=Tidecore practice · No quests or ranking
灵狐分身=Fox clone
月兔加速=Rabbit haste
融合级武器蓝图=Fusion blueprint
结算时带回铁匠铺。丢弃后不会解锁。=Return it to the forge at settlement. Dropped plans are lost.
穿戴中 · 换回原装=Restore default
穿戴=Wear
解锁=Unlock
敌人=Enemies
金币增益=Gold perks
所有增益=All perks
全部=All
出发整备=Preparation
关卡奖励=Stage rewards
特殊天赋=Talents
酒馆饮品=Drinks
神恩与遗物=Blessings
出发时生效，每次整备限购一项。=Active at departure. Buy one per visit.
攻击间隔最低为初始值的 75%。=Attack interval cannot drop below 75% of base.
移速加成上限 15%。=Movement bonus capped at 15%.
需要背包或武器栏有空位。=Requires space in the bag or weapon slots.
同时回复等量生命或法术。=Also restores the same amount of HP or MP.
选择后立即生效。=Takes effect immediately.
神恩 · 攻击 +2=Grace · +2 attack
神恩 · 生命 +4=Grace · +4 max HP
抵挡五次伤害。=Blocks five hits.
王冠遗物=Crown relic
金铸神恩=Gilded boon
每献上 4 金，攻击与护盾各加 1，向上取整，最多加 6。=Gain 1 attack and 1 shield per 4 gold offered. Round up, maximum 6.
献祭至多 24 金=Offer up to 24 gold
有图纸？让我瞧瞧！=A blueprint? Let me see!
好钢还得配好石！=Fine steel deserves a fine gem!
炉火正旺，来一锤？=The forge is hot. Ready?
握稳了，试试手感！=Give it a swing!
火星烫，往后站点！=Mind the sparks!
你的那杯备好啦。=Your drink is ready.
坐吧，喝点什么？=Have a seat. What’ll it be?
果酒里有森林的香气。=A sip of wine, a hint of forest.
路上小心，等你回来。=Safe travels. See you soon!
击败米达斯，拾取专属武器=Defeat Midas and collect his scepter
拾取首领蓝图后，在铁匠铺锻造=Collect blueprint and research at forge
基础生命=Base HP
特殊守卫=Sentinel
游荡者=Roamer
精英统领=Captain
飞行统领=Wing captain
第 2 小关雕像房 · 偷取金币召唤=Stage 2 shrine · Steal gold to summon
仅本局金币=Run gold only
出发与整备。前三层第二小关有黑市，第三小关有复活祭坛。=Floors 1–3 have a black market in stage 2 and a revival altar in stage 3.
消灭全部波次后开门=Defeat all waves to open doors
击败统领与随从=Defeat the captain and minions
宝箱分五档，靠近按 E 开启=Five chest tiers. Press E to open.
可用本局金币购买或刷新=Spend run gold to buy or reroll
靠近雕像按 E 互动=Press E near the statue
击败守关者，挑战下一层=Defeat the guardian to advance
每层前两关通过传送进入下一关=Teleport from stages 1 and 2 to advance
成员=Hero
主题=Theme
房间=Room
金币=Gold
设置=Settings
日冕斩 · 近身爆发 44 伤害并灼烧，获得 2 盾=Solar blast deals 44 and burns. Gain 2 shield
双轨速射 · 瞄准点连续三次陨击，各 32 伤害=Twin shots. Triple meteor impact for 32 each
三重风刃 · 全场冰封，造成 63 伤害并消除敌弹=Triple blades. Freeze all for 63 and clear shots
米达斯专属 · 金潮造成 57 伤害，每 5 金追加 3，至多追加 15=Midas wave deals 57 plus 3 per 5 gold up to 15 bonus
黄金之躯 · 每 5 金 +1 盾，上限 4=Gold body · 1 shield per 5 gold up to 4
富可敌国 · 每金增伤 1%，上限 20%=Fortune · 1% damage per gold up to 20%
一掷千金 · 有余金时伤害技能耗 1 金翻倍=High stakes · Spend 1 gold to double offensive skills
穷途末路 · 余额为零增伤 25%=Broke · 25% damage at zero gold
守财奴 · 连清三房不消费 +2 金=Miser · Clear three rooms without spending for 2 gold
金钱至上 · 缺蓝时按 1 金抵 1 蓝=Credit · Pay gold for missing MP
赏金猎人 · 击败精英 +3 金=Bounty · Elites grant 3 gold
奢侈主义 · 消费后 8 秒攻速 +25%=Luxury · Spending gives 25% haste for 8s
角色衣橱=Wardrobe
公会委托=Guild quests
蓝图锻造=Blueprints
地图主题=Biomes
房间类型=Rooms
铁匠铺=Forge
酒馆=Tavern
永久强化武器、镶嵌附魔，满级可切换外观。=Temper and enchant weapons permanently. Switch styles at +5.
出发前调配一瓶药剂，自动放入背包。=Prepare a potion for your bag before departure.
领养旅伴，每次可带一只出战。=Adopt companions and take one along per run.
出发前选择一杯特饮，效果持续整局。=Pick one drink for the duration of your run.
一次建造，永久开放=Build once for permanent access
还差=Short by
公会建设=Guild works
烬花铁匠铺=Ember forge
月桂酒馆=Laurel tavern
炼金工坊=Alchemy lab
宠物小屋=Pet lodge
赤莓蜜露 · 生命上限 +2=Berry nectar · +2 max HP
青柠气泡 · 移速 +12%=Lime soda · +12% speed
月光花茶 · 法术上限 +3=Moon tea · +3 max MP
岩盐奶盖 · 开局护盾 +4=Salt foam · +4 shield
焰尾狐 · 每 12 杀回 1 生命=Ember fox · 1 HP / 12 kills
星羽鸮 · 每 8 杀回 1 法术=Star owl · 1 MP / 8 kills
雪靴猫 · 每 10 杀加 1 盾=Snow cat · 1 shield / 10 kills
巨人 · 对首领 +12%=Titan · +12% vs bosses
晨曦 · 满血时伤害 +10%=Dawn · +10% at full HP
暮色 · 敌血低于三成时 +18%=Dusk · +18% vs foes below 30% HP
狩猎 · 对小怪 +9%=Hunt · +9% vs non-bosses
汲魂 · 击杀回 0.1 法术=Soul · +0.1 MP per kill
星霜礼装=Frost regalia
换回原装=Original outfit
穿上星霜礼装=Wear frost regalia
返回大厅=Back to guild
武器目录=Weapons
武器强化=Upgrade weapons
武器蓝图=Blueprints
金 · 解锁=G · Unlock
击败全部=Defeat all
携带一件=Bring one
换上强化外观=Enhanced look
恢复原本外观=Original look
附魔=Enchant
空槽=Empty
镶嵌=Socket
强化=Temper
建造=Build
出发前限饮一杯 · 本局生效=One drink for the next run
出发前限调一瓶 · 自动装入背包=One flask for the next run
永久领养 · 同时出战一只=Adopt forever · One active companion
已备好=Ready
休息=Rest
命运怀表=Fate watch
起点发现隐藏宝库=Secret vault revealed at the entrance
神秘黑市=Night market
复活祭坛=Rebirth altar
复活契约已生效=Rebirth pact active
本局抵御一次致命伤，回满生命。优先消耗自身复活能力。=Revive once at full HP after innate revivals.
已成交=Sold
契约生效中=Pact active
金币不足或背包已满=Not enough gold or bag full
割伤 2 秒=Bleed for 2 s
推开目标 8 像素=Push 8 px
蓄力至 7，灼烧 1 秒=Charge to 7, burn 1 s
减速 0.4 秒=Slow for 0.4 s
20% 麻痹 1 秒=20% stun for 1 s
30% 定身 0.5 秒=30% root for 0.5 s
双发散射，技能点燃周围敌人=Twin shot. Ignite nearby foes
双发散射=Twin shot
命中回复 0.1 生命=Heal 0.1 on hit
双箭蓄力至每箭 4=Twin arrows, up to 4 each
推开目标 16 像素=Push 16 px
命中回复 0.15 生命=Heal 0.15 on hit
三枚蝶弹=Three butterfly bolts
蓄力至 12，25% 冰冻 1 秒=Charge to 12, 25% freeze 1 s
20% 麻痹 0.8 秒=20% stun for 0.8 s
减速 2 秒，技能冰冻周围敌人=Slow 2 s. Freeze nearby foes
减速 2 秒=Slow for 2 s
割伤 4 秒=Bleed for 4 s
三重星弹，技能日月双环爆发=Triple stars. Twin nova
获得 2 护盾=Gain 2 shield
恢复 1 法术并获得 1 护盾=Gain 1 MP and 1 shield
重置闪避，获得 1 护盾=Reset dodge and gain 1 shield
重置双武器技能冷却=Reset both weapon skills
支付 1 生命，获得 5 护盾=Trade 1 HP for 5 shield
获得 1 次魔法盾并恢复 1 法术=Gain 1 ward and 1 MP
恢复 3 生命并获得 3 护盾=Gain 3 HP and 3 shield
获得 3 次魔法盾=Gain 3 wards
重置技能和闪避，恢复 3 法术=Reset skills and dodge, gain 3 MP
火誓 · 每 5 杀回复 1 生命=Ember: +1 HP per 5 kills
月井 · 每 4 杀回复 1 法术=Well: +1 MP per 4 kills
轻羽 · 闪避冷却缩短 20%=Feather: dodge CD -20%
堡垒 · 每次清房获得 1 护盾=Bastion: +1 shield per clear
镀金 · 每次清房多得 1 金=Gild: +1 G per clear
脉冲 · 闪避时对周围造成 4 伤害=Pulse: 4 area damage on dodge
琉璃 · 满血时主伤 +2=Glass: +2 at full HP
反攻 · 半血以下主伤 +3=Revenge: +3 below half HP
海潮 · 每次清房技能冷却减少 3 秒=Tide: CD -3 s per clear
先知 · 每 8 杀获得一次魔法盾=Oracle: +1 ward per 8 kills
裂隙旅团=Rift Company
星火回廊=Ember Halls
开始旅程=Start journey
按键说明=Controls
游戏设置=Settings
点击开始，唤醒星港的声音=Press Start to wake the harbor
音乐=Music
音效=Sound
开启声音=Unmute
静音=Mute
弱化闪屏与震动=Reduce flashes & shake
伤害数字=Damage numbers
画面=Display
倍=×
适应窗口=Fit window
导出存档=Export save
导入存档=Import save
重置存档=Reset save
替换本地存档=Replace local save
导入档有=Imported balance
原记录将被替换=This replaces your progress
确认导入=Import
存档无效、版本不兼容或有未结束的旅程=Invalid, incompatible or unfinished save
确认清除本地进度=Erase local progress
角色、余额、设置与战绩将重置=Resets heroes, gold, settings and records
确认重置=Confirm reset
已保存=Saved
方向键=Arrows
移动=Move
鼠标=Mouse
瞄准=Aim
左键=LMB
攻击或蓄力=Attack or charge
右键=RMB
空格=Space
武器技能=Skill
闪避=Dodge
切换=Swap
交互=Interact
背包=Bag
地图=Map
暂停=Pause
返回标题=Title
返回=Back
从发光的门进入下一间房。击败首领后，在房心按 E 前往下一层。=Use glowing doors. After a boss, press E in the center to descend.
星港据点=Guild Hall
余款=Balance
金购入=G · Buy
金武器=G weapon
金=G
进入裂隙=Enter rift
工匠商店=Guild shop
角色台=Crew
入座=Sit
起身=Stand
战绩布告栏=Guild board
星港图鉴=Codex
指定种子=Set seed
本次随机种子=Next random seed
上局种子=Last seed
种子是地图编号。相同版本和规则下可以重走同一地图，不会恢复上一局的装备或进度。暂停或结算时可查看编号。=Replay a map with the same version and rules. Gear and progress reset. Find the seed on pause or results.
公会委托=Guild quests
潮核讨伐令=Tideclaw bounty
挑战潮核巨蟹=Defeat Tideclaw
接受并出发=Accept & depart
最快通关=Fastest clears
终局=Loadout
还没有通关记录=No clears yet
伤害=Damage
间隔=Interval
秒=s
蓄力=Charge
冷却=Cooldown
蓝=MP
仅下一局生效=Next run only
本类已购买=Already bought
不足=Short
购入=Buy
星港工匠=Guild outfitter
武器=Weapons
增益=Buffs
付费刷新=Reroll
传送=Portal
从 1-3 挑战潮核巨蟹（不计排名）=Start at 1-3 · Tide Crab (unranked)
天堂=Empyrean
地狱=Inferno
堕落天使=Fallen Angel
原始恶魔=Primal Demon
第四层裂隙=Fourth Rift
90 秒内击败首领，隐藏通道已开启。=Boss defeated within 90 seconds. Hidden rift open.
150 秒内击败首领，隐藏通道已开启。=Boss defeated within 150 seconds. Hidden rift open.
进入第四层=Enter floor 4
胜利结算=Claim victory
共享刷新=Rerolls left
欢迎光临=Welcome
请尽情购买=Shop away
祝你一路顺风=Safe travels
想看看我的珍藏吗=See my treasures
旅团成员=Crew
生命上限=Max HP
法术上限=Max MP
主伤害=Base damage
初始护盾=Starting shield
局内金币=Run gold
主伤=Base damage
常驻上限80%=80% passive cap
命印=Lives
复苏中=Rising
再临=Reborn
敌伤=Damage taken
移动速度=Speed
攻击间隔=Attack interval
随机普通道具=Random common item
随机珍贵道具=Random rare item
随机=Random 
生命=HP
法术=MP
随机两把=Two random weapons
已出战=Selected
解锁并出战=Unlock & select
出战=Select
空位=Empty
空=Empty
使用记录=Weapons used
使用=Use
丢弃=Drop
融合专属=Fusion only
最终装备=Final loadout
装备=Equip
继续战斗=Resume
继续=Continue
旅者背包=Traveler’s bag
消耗=Consumes
和=and
操作不可逆=permanent
确认融合=Fuse
暂不融合=Cancel
普通武器=Common
珍贵武器=Rare
传说武器=Legendary
融合配方=Recipes
消耗品=Items
从下列材料中任选两种不同的武器，在安全房间或清场后融合。=Fuse two different weapons below in a safe or cleared room.
每格最多 6 件=6 per slot
护盾=Shield
盾=Shield
次=charges
隐身=Hidden
就绪=Ready
小鸡加速=Chick speed
小鸡增伤=Chick power
小鸡减伤=Chick guard
状态=Effect
融合成功=Fused
融合=Fusion
普通=Common
珍贵=Rare
传说=Legendary
银色=Silver
金色=Gold
钻石=Diamond
离手=Thrown
热=Heat
魂=Soul
第=Floor
层=
选择星火=Choose a spark
选择一项带入裂隙，效果保留到本局结束=Pick one bonus for the rest of this run
选择=Pick
种子=Seed
刷新页面将放弃本局=Reloading forfeits this run
地下商店=Rift market
宝箱=Chest
拾取=Take
试炼=Trial
复活=Revives
击败=Kills
清房=Clears
无=None
获得=Earned
消费=Spent
带回=Kept
分层战报=Floor report
生命统计含献祭和成长，不含护盾与复活。武器占比按主攻击次数计算。=HP includes sacrifices and growth, excluding shields and revivals. Weapon share uses primary attack counts.
收入=Income
支出=Spent
失血=HP lost
治疗=Healed
耗蓝=MP spent
森林=Forest
海洋=Ocean
沙漠=Desert
地底=Caverns
沼泽=Marsh
机械=Factory
火山=Volcano
冰山=Glacier
风暴=Storm
古树守卫=Elder Warden
潮核巨蟹=Tideclaw
赤沙守门者=Red Dune Sentinel
深晶之心=Crystal Heart
腐雾领主=Lord of Blight
钟塔机芯=Clockwork Core
熔炉巨像=Forge Colossus
极霜王冠=Frost Crown
天穹裁决者=Sky Arbiter
起点=Start
战斗=Fight
精英=Elite
商店=Shop
雕像=Shrine
首领=Boss
放弃本局并返回标题=Forfeit and return to title
放弃本局=Forfeit run
结算未写入=Save failed
记录不一致=Record mismatch
重试=Retry
星核复燃=Core rekindled
胜利=Victory
旅程结束=Journey over
复制种子=Copy seed
回到星港=Guild hall
已复制=Copied
确认离开=Leave
取消=Cancel
确认放弃=Forfeit
按失败结算，仅带回一半余额。其他本局物品将消失。=Keep half your gold. All run items will be lost.
背包已满=Bag full
请选择其他星火=Choose another spark
无法支付代价=Cannot pay
当前无法使用或效果仍在持续=Unavailable or already active
已收入行囊=Added to bag
行囊已满=Bag full
离开落点后，返回按 E 拾取=Step away and return to pick up with E
选择要留在脚下的装备，或取消=Choose an item to leave here or cancel
无法交易=Trade failed
女神雕像=Goddess shrine
邪神雕像=Dark shrine
英雄雕像=Hero shrine
祈祷获得一项随机星火=Pray for a random spark
支付=Pay
点=
至少保留=Keep at least
换取一件随机物品=for a random item
进入五房试炼，依次击败三组精英和首领。死亡将结束本局。胜利额外获得武器和传说道具。=Face three elite squads and a boss in five rooms. Death ends your run. Win a weapon and a legendary item.
祈祷=Pray
确认献祭=Sacrifice
接受试炼=Start trial
拒绝=Decline
地面物品=Loot
操作房间设施=Interact
名敌人=enemies
前往=To 
警告=Warning
未知房间=Unknown
房心物品=Loot
走向发光的门=Use a glowing door
层间裂隙=Descend
可融合=Fusion ready
清场后确认=Clear room first
阶段=Phase
林地肃清=Forest clear
从北门返回星港=Return through the north gate
已清=Clear
走近目标按 E，或直接点击标签=Approach and press E or click a label
存档异常=Save error
导出原数据=Export original
清除并重建=Reset
选择副武器=Secondary weapon
骑士剑已装备=Sword equipped
起始法术=Starting MP
金币不足=Not enough gold
交易未生效=Trade failed
挑战种子=Challenge seed
输入 0 至 4294967295 的整数=Enter an integer from 0 to 4294967295
种子无效=Invalid seed
出发=Depart
请重新载入=Reload the page
北门已开启=North gate open
弹幕已达上限=Shot limit reached
过热=Overheated
重生=Reborn
生命回满=Full HP
肃清=Cleared
试炼胜利=Trial complete
两件奖励已落在房心=Two rewards at center
女神祝福=Blessing
献祭完成=Offering accepted
奖励已落在房心=Reward at center
存档无法读取或版本不兼容=Unreadable or incompatible save
原数据已保留=Original preserved
存档已在其他窗口改变=Save changed in another window
存档写入失败=Write failed
请检查浏览器存储空间或权限=Check browser storage and permissions
设置无法保存=Could not save settings
法术不足或技能未就绪=Skill not ready or low MP
需要=Requires
灵魂=Souls
效果已达上限=Effect capped
这颗糖没有生效=Candy failed
小鸡=Chick
攻守均衡=Balanced offense and defense
移速 +15%，蓄力缩短 0.5 秒=Speed +15%, charge 0.5 s faster
每 15 秒补充一次魔法盾=Gain a spell shield every 15 s
闪避冷却减半至 1.1 秒=Dodge cooldown halved to 1.1 seconds
敌伤 +1，每战斗房复活一次，生命 ≤3 时主伤 +2=Take +1 damage. Revive once per combat room. +2 damage at 3 HP or less
起始 7 盾，每击败一敌 +0.2 盾=Start with 7 shield. Gain 0.2 per kill
15% 命中流血，对流血敌人主伤 +1=15% bleed chance. +1 damage vs bleeding enemies
每次主命中 15% 回复 0.2 生命=15% chance to heal 0.2 HP on primary hit
随机双持，同时出击，伤害减半。1 / 2 指定技能槽=Two random weapons strike together at half damage. Choose a skill with 1 / 2
回复=Restore
生命和=HP and
移速 +15%，40% 闪避敌伤=Speed +15%, dodge 40% of enemy hits
40% 主伤翻倍，失败仍消耗=40% chance to double damage. Consumed on failure
回满法术=Restore all MP
每 2 秒回复 1 生命，共 6 次=Heal 1 HP every 2 s, six times
回满生命=Restore all HP
可叠加数值=stacks
可延时=extendable
召唤小鸡，每 25 秒触发随机效果=Summon a chick with a random effect every 25 s
免疫敌伤与地形伤害=Immune to enemies and terrain
移速=Speed
加=Gain`

const attacks: Record<string, string> = {
  knight_sword: 'Slash toward the cursor',
  black_pistol: 'Rapid fire, 15% spread chance',
  wooden_bow: 'Hold to charge, release to fire',
  wooden_staff: 'Fire a magic bolt',
  meteor_gun: 'Star shield blocks enemy damage and grants +5 damage for 5 s',
  iron_hammer: 'Small impact area',
  holy_staff: 'Light knockback',
  crossbow: 'Single bolt',
  gauntlets: 'Short punch',
  claws: '15% bleed',
  blood_goblet: 'Bounces to another target within 64 px for 0.5 damage',
  katana: 'Wide slash. Charge skill for 1.5 s to dash 64 px and deal 3 damage',
  sniper: 'Pierces all enemies',
  meteor_staff: 'Meteor hits a large area after 0.4 s',
  fire_staff: 'Three fireballs',
  ice_staff: 'Slow for 2 s',
  rapid_bow: 'Requires full charge',
  fire_bow: '15% burn',
  ice_bow: 'Slow for 2 s',
  gatling: 'Overheats after 5 s',
  masonry_hammer: 'Knockback and 1 extra damage',
  throw_hammer: 'Single target. Throw for 3 damage and retrieve on foot',
  thunder_hammer: '15% stun in a wide area. Throw hits for 8, returns for 5',
  steel_claw: 'Wide swipe. Skill deals 3 damage to all',
  reaper_staff: 'Hits all. Spend full souls to deal 1 damage and root all foes for 3 s',
  life_staff: 'Heal 0.1 on hit. Skill fully heals',
  divine_blade: 'Piercing wave deals 5. Skill adds 5 damage for 20 s, stacks',
  laser_gun: 'Piercing beam. Widen to 14 px for 10 s',
  sun_bow: 'Auto-targets nearest visible foe, always burns',
  moon_sword: 'Auto spin blocks basic shots',
  planet_gun: 'Repel nearby foes and clear shots for 10 s',
  phantom_fist: '5% execute on non-bosses',
  mighty_gauntlet: 'Skill reduces interval to 0.6 s for 15 s',
  bone_blade: 'Gain half max HP as shield',
  bone_bow: '15% double damage',
  bone_gun: 'Summon a skeleton with 2 attack and half max HP',
  radio: '70 px sound cone, falls to 2 damage. Recoil 6 px',
  grand_sage_staff: '15% elemental or healing effect. Skill boosts to 70% for 15 s',
  burst_hammer: 'Charge skill for 1.5 s with half damage taken. Release for +2 damage',
  rocket_launcher: 'Explodes on impact. Recoil 8 px',
  dragon_blade: 'Skill gives +50% max HP and 70% burn for 30 s, stacks',
  dragon_bow: 'Half damage taken while charging. 70% burn',
  dragon_staff: '70% burn. Invulnerable and reflect half damage for 10 s',
  dark_gun: '15% spread, 15% root',
  earth_hammer: 'Wide knockback, +2 damage, 15% slow. Earth shield halves damage',
  red_blade: 'Crimson slash',
  yellow_staff: 'Golden magic bolt',
  blue_gun: 'Azure round',
  purple_hammer: 'Violet smash',
  green_bow: 'Charge a green arrow',
  authority_staff:
    'Hits all, drains and executes. Damage falls to 8 after one revive. Full souls deal 5, root for 5 s and drain for 10 s',
  law_bow: 'Auto double burn. Clear shots and hit all twice for 15',
  stellar_cannon: 'Large blast. Two 20 s black holes max, +5 damage',
  bone_god_hammer: 'Launch and deal +5. Pull three foes, next strike 40 and gain full shield',
  dragon_slayer: 'Always burns. Three scales every 15 s. Skill grants immunity and double speed for 5 s',
  white_gauntlet: '70% chance of two effects. All five for 10 s on skill',
}
for (const [id, info] of Object.entries(attacks)) dict[arms[id].info] = info
for (const line of phrases.split('\n')) {
  const [key, value] = line.split('=')
  if (key && value !== undefined) dict[key] = value
}
if (import.meta.env.DEV)
  Object.assign(dict, {
    隔离演练台: 'Practice lab',
    '仅本次演练生效。创建场景会重建本局并清空行囊。':
      'Practice only. Creating a scene resets your run and bag.',
    创建场景: 'Create scene',
    '承受 1 点攻击': 'Take 1 damage',
    森林演练: 'Practice',
    演练失败: 'Practice over',
    演练提供: 'Practice grants',
    结束演练: 'End practice',
    演练: 'Practice',
  })
const names = [
  'Thorn Duchess',
  'Verdant Quetzal',
  'Abyss Lancer',
  'Moonfin Drake',
  'Solar Duelist',
  'Gilded Wyrm',
  'Amethyst Sister',
  'Crystal Drake',
  'Eclipse Witch',
  'Mire Wyrm',
  'Swordmaster Zero',
  'Orbital Serpent',
  'Forge Warlord',
  'Cinder Drake',
  'Frost Duelist',
  'Polar Wyrm',
  'Storm Huntress',
  'Tempest Drake',
  'Dawn Executioner',
  'Daylight Drake',
  'Hellkeeper',
  'Doom Wyrm',
]
rivals.forEach(([a, b], i) => {
  dict[a] = names[2 * i]
  dict[b] = names[2 * i + 1]
})
function namesFor(entries: string[], names: string) {
  const labels = names.split('|')
  if (entries.length !== labels.length) throw Error('Missing translations')
  entries.forEach((name, i) => (dict[name] = labels[i]))
}
namesFor(
  designs.map((d) => d.name),
  'World Tree Staff|Rose Lash|Jade Dragon Bow|Tidecore Maul|Depth Lance|Moonfin|Dune Fist|Sun Verdict|Golden Fang|Crystal Heart|Violet Scythe|Prism Cannon|Mire Maul|Witchfire|Venom Bow|Clockwork Fists|Rift Slash|Comet Railgun|Magma Cannon|Infernal Axe|Ember Bow|Polar Storm|Frostmoon|Permafrost|Judgment|Stormchaser|Tempest Fang|Fallen Blade|Dawn Verdict|Daystar|Abyss Claw|Prison Maul|Doom Breath|Gold Scepter',
)
for (const [cn, en] of Object.values(effects)) dict[cn] = en
namesFor(
  styles,
  'Obsidian Knight|Royal Paladin|Sunset General|Cherry Maiden|Forest Queen|Moon Ranger|Fallen Angel|Seraph|Star Saint|Succubus Queen|Abyss Princess|Blood Moon|Astral Witch|Silver Sage|Valedictorian|Blood Duke|Gothic Rose|Scarlet Bride|Cowboy|Night Stalker|Steam Gunner|Northern Titan|Lava Axe|Wild King|Royal Guard|Iron Wall|Drake Guard|Snow Wolf|Darkmoon Wolf|Flame Wolf|Sword Saint|Ronin|Blade General',
)
namesFor(
  biomes.flatMap((b) => b.cast.map((c) => c[0])),
  'Mossling|Briar Imp|Vineback|Bubble Crab|Coral Guard|Whirl Eel|Sand Grub|Cactus Archer|Dune Scorpion|Stone Bat|Gem Idol|Mine Worm|Mud Hopper|Spore Priest|Bog Archer|Cog Bee|Turret|Rail Guard|Lava Spawn|Core Mage|Basalt Giant|Frost Fang|Ice Archer|Snow Guard|Wind Sprite|Volt Finch|Cyclone Beast|Star Apostle|Light Judge|Gate Guard|Flaming Skull|Blood Mage|Abyss Reaper',
)
namesFor(
  roaming,
  'Leaf Wisp|Mist Ray|Dune Falcon|Prism Eye|Blight Eye|Hunter Drone|Ember Spirit|Snow Owl|Cloud Wisp',
)
namesFor(flying, 'Greenwing|Mirror|Eclipse|Prism|Blight|Steelwing|Flame|Icewing|Thunder')
namesFor(
  sentries,
  'Cap Imp|Tide Mage|Sun Scarab|Gem Spider|Bog Slug|Cog Hound|Blaze Newt|Frost Fox|Volt Ram|Halo Eye|Pit Imp',
)
namesFor(
  Object.values(menu).map((v) => v[0]),
  'Malt Ale|Elven Wine|Blue Moon|Dragon Blood|Lucky Gin|Vampire Wine|Giant Vodka|Mad Shroom Soup|Lethe Water|Divine Brew',
)
namesFor(
  Object.values(menu).map((v) => v[2]),
  'Max HP +1|Speed +12%|Max MP +2|Damage +20%, max HP −1|40% chest upgrade|Heal 1 every 3 clears|Reach +25%, speed −10%|2 buffs and 1 curse|Reroll starting weapon|Random blessing',
)
namesFor(
  Object.values(zoo).map((v) => v[0]),
  'Ginger Cat|Shiba|Night Owl|Fire Drake|Nine Tails|Blood Bat|Ghost|Moon Rabbit|Gargoyle|Frost Drake|Abyss Eye|Phoenix',
)
namesFor(
  Object.values(zoo).map((v) => v[2]),
  'Fetches nearby coins|Pounce every 4s|Scout, MP per 8 kills|Fireball every 3s|Clone, heal per 12 kills|Drain every 8s|Phase through walls|Haste after dodge|Block a shot every 7s|May freeze mobs|Mark for +25% damage|Fatal shield per floor',
)
for (const [k, v] of Object.entries(dict)) {
  const [a, b] = k.split(' · '),
    [x, y] = v.split(/ · |: /)
  if (
    b &&
    y &&
    [
      '火誓',
      '月井',
      '轻羽',
      '堡垒',
      '镀金',
      '脉冲',
      '琉璃',
      '反攻',
      '海潮',
      '先知',
      '黄金之躯',
      '富可敌国',
      '一掷千金',
      '穷途末路',
      '守财奴',
      '金钱至上',
      '赏金猎人',
      '奢侈主义',
    ].includes(a)
  ) {
    dict[a] = x
    dict[b] = y
  }
}
const matcher = new RegExp(
  Object.keys(dict)
    .sort((a, b) => b.length - a.length)
    .map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|'),
  'g',
)
export function english(s: string) {
  return s
    .replace(/随机2 金武器/g, 'Random 2 G weapon')
    .replace(/回复 (\d+) 生命和 (\d+) 法术/g, 'Restore $1 HP and $2 MP')
    .replace(/第 (\d+) 名/g, '#$1')
    .replace(/第 (\d+) 层/g, 'Floor $1')
    .replace(matcher, (k) => dict[k])
    .replaceAll('　', ' ')
    .replaceAll('，', ', ')
    .replaceAll('。', '. ')
    .replaceAll('（', ' (')
    .replaceAll('）', ')')
    .replaceAll('？', '?')
    .replaceAll('！', '!')
}
