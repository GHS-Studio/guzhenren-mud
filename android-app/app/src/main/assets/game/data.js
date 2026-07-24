// ====== 蛊真人 MUD 修仙模拟器 - 游戏数据 ======

// 修为境界（1-9转）
const REALMS = [
  { rank: 1, name: '初境', cap: 100,    baseHp: 100,  baseMp: 50,   desc: '初窥蛊道，开辟空窍' },
  { rank: 2, name: '中境', cap: 500,    baseHp: 300,  baseMp: 150,  desc: '蛊力渐丰，可御蛊虫' },
  { rank: 3, name: '上境', cap: 2000,   baseHp: 800,  baseMp: 400,  desc: '一方之雄，可入江湖' },
  { rank: 4, name: '极境', cap: 8000,   baseHp: 2500, baseMp: 1200, desc: '宗门长老之资' },
  { rank: 5, name: '蛮荒', cap: 30000,  baseHp: 8000, baseMp: 4000, desc: '蛮荒称王，威震一方' },
  { rank: 6, name: '尊者', cap: 120000, baseHp: 25000,baseMp: 12000,desc: '尊者之名，天下传扬' },
  { rank: 7, name: '圣人', cap: 500000, baseHp: 80000,baseMp: 40000,desc: '圣人出世，乱世将定' },
  { rank: 8, name: '大圣', cap: 2000000,baseHp: 250000,baseMp:120000,desc:'大圣临凡，天地变色' },
  { rank: 9, name: '天尊', cap: 9999999,baseHp: 999999,baseMp: 999999,desc:'九转天尊，蛊道之巅' }
];

// 空窍等级（决定蛊虫容量与可装品级）
// 空窍等级 1-9 级，每级增加蛊槽与可装备蛊虫上限品级
const APERTURE_LEVELS = [
  { lv: 1, slots: 3,  maxGuGrade: 2, name: '凡窍' },
  { lv: 2, slots: 4,  maxGuGrade: 3, name: '灵窍' },
  { lv: 3, slots: 5,  maxGuGrade: 4, name: '玄窍' },
  { lv: 4, slots: 6,  maxGuGrade: 5, name: '地窍' },
  { lv: 5, slots: 8,  maxGuGrade: 6, name: '天窍' },
  { lv: 6, slots: 10, maxGuGrade: 7, name: '仙窍' },
  { lv: 7, slots: 12, maxGuGrade: 8, name: '圣窍' },
  { lv: 8, slots: 15, maxGuGrade: 9, name: '神窍' },
  { lv: 9, slots: 20, maxGuGrade: 9, name: '混沌窍' }
];

// 蛊虫数据库
// type: 月/酒/兽/毒/木/金/土/水/火/风/雷/暗/光/蛊道/血 等
// grade: 1-9 转
// effects: 加成属性
const GU_DATABASE = [
  // === 1转蛊虫 ===
  { id:'moonlight',   name:'月光蛊',   grade:1, type:'月', desc:'入门级蛊虫，凝聚月光为刃',
    effects:{ atk:8,  mpRegen:2 } },
  { id:'winebug',     name:'酒虫',     grade:1, type:'酒', desc:'吞噬酒水，可回复真元',
    effects:{ mpRegen:5, hpRegen:2 } },
  { id:'jade_skin',   name:'玉皮蛊',   grade:1, type:'木', desc:'使皮肤如玉，增强防御',
    effects:{ def:6 } },
  { id:'iron_bone',   name:'铁骨蛊',   grade:1, type:'金', desc:'骨骼如铁，提升气血',
    effects:{ hp:30 } },
  { id:'little_snake',name:'小蛇蛊',   grade:1, type:'兽', desc:'召唤小蛇协助攻击',
    effects:{ atk:5, spd:3 } },
  // === 2转蛊虫 ===
  { id:'moon_blade',  name:'月刃蛊',   grade:2, type:'月', desc:'月光凝刃，锋利无匹',
    effects:{ atk:20, crit:5 } },
  { id:'poison_fog',  name:'毒雾蛊',   grade:2, type:'毒', desc:'吐出毒雾侵蚀敌人',
    effects:{ atk:12, poison:8 } },
  { id:'wind_walk',   name:'风行蛊',   grade:2, type:'风', desc:'脚踏清风，身法大增',
    effects:{ spd:15, dodge:8 } },
  { id:'iron_skin',   name:'铁皮蛊',   grade:2, type:'土', desc:'钢铁之皮，刀枪难入',
    effects:{ def:25 } },
  // === 3转蛊虫 ===
  { id:'moonlight_armor',name:'月光铠蛊',grade:3, type:'月', desc:'月光成铠，护体神效',
    effects:{ def:60, mpRegen:8 } },
  { id:'fireball',    name:'火球蛊',   grade:3, type:'火', desc:'喷吐烈焰火球',
    effects:{ atk:55, burn:10 } },
  { id:'thunder_wing',name:'雷翼蛊',   grade:3, type:'雷', desc:'雷电之翼，速度暴增',
    effects:{ spd:40, atk:20 } },
  { id:'beast_king',  name:'兽王蛊',   grade:3, type:'兽', desc:'号令群兽，攻击大增',
    effects:{ atk:70, hp:200 } },
  // === 4转蛊虫 ===
  { id:'blood_sword', name:'血剑蛊',   grade:4, type:'血', desc:'以血为剑，伤敌愈己',
    effects:{ atk:160, lifesteal:10 } },
  { id:'jade_lotus',  name:'玉莲蛊',   grade:4, type:'木', desc:'玉莲绽放，回血回元',
    effects:{ hpRegen:30, mpRegen:30 } },
  { id:'shadow_step', name:'暗影蛊',   grade:4, type:'暗', desc:'隐入暗影，避无可避',
    effects:{ dodge:30, atk:80, crit:15 } },
  // === 5转蛊虫 ===
  { id:'moon_pupil',  name:'月瞳蛊',   grade:5, type:'月', desc:'月之瞳术，洞察万物',
    effects:{ atk:350, crit:25, dodge:15 } },
  { id:'dragon_blood',name:'龙血蛊',   grade:5, type:'血', desc:'真龙之血，气血磅礴',
    effects:{ hp:3000, atk:250, def:150 } },
  { id:'storm_gale',  name:'狂风蛊',   grade:5, type:'风', desc:'召唤狂风暴雨',
    effects:{ atk:400, spd:100 } },
  // === 6转蛊虫（仙蛊）===
  { id:'immortal_moon',name:'太阴仙蛊',grade:6, type:'月', desc:'太阴之力，仙道之始',
    effects:{ atk:1200, def:600, mpRegen:100 }, immortal:true },
  { id:'spring_autumn',name:'春秋仙蛊',grade:6, type:'蛊道', desc:'春秋蝉之蜕变，逆天改命',
    effects:{ atk:1000, hp:20000, crit:40 }, immortal:true },
  // === 7转仙蛊 ===
  { id:'fixed_immortal',name:'定仙游蛊',grade:7, type:'蛊道', desc:'定仙之游，移山填海',
    effects:{ atk:3500, def:2000, hp:80000 }, immortal:true },
  // === 8转仙蛊 ===
  { id:'wisdom_domain',name:'智慧仙蛊',grade:8, type:'光', desc:'智慧之域，无所不知',
    effects:{ atk:10000, crit:60, dodge:40 }, immortal:true },
  // === 9转仙蛊 ===
  { id:'destiny_star', name:'命运仙蛊',grade:9, type:'蛊道', desc:'掌控命运，万物归一',
    effects:{ atk:50000, def:30000, hp:500000 }, immortal:true },
  // ====== 扩展蛊虫 ======
  // === 1转补充 ===
  { id:'torch',       name:'火把蛊',   grade:1, type:'火', desc:'掌心凝火，照明兼攻',
    effects:{ atk:6, burn:3 } },
  { id:'water_shield',name:'水盾蛊',   grade:1, type:'水', desc:'水幕护体',
    effects:{ def:5, hp:20 } },
  // === 2转补充 ===
  { id:'thorn_grass', name:'荆棘蛊',   grade:2, type:'木', desc:'荆棘缠绕反伤',
    effects:{ def:15, reflect:5 } },
  { id:'sand_armor',  name:'沙甲蛊',   grade:2, type:'土', desc:'流沙附体成甲',
    effects:{ def:22, hp:60 } },
  { id:'eagle_eye',   name:'鹰眼蛊',   grade:2, type:'光', desc:'目力大增，命中率提升',
    effects:{ crit:8, dodge:3 } },
  // === 3转补充 ===
  { id:'ice_blade',   name:'冰刃蛊',   grade:3, type:'水', desc:'寒冰凝刃，附带冰冻',
    effects:{ atk:60, freeze:8 } },
  { id:'lightning_bolt',name:'闪电蛊', grade:3, type:'雷', desc:'掌心雷，连击概率',
    effects:{ atk:50, combo:10 } },
  { id:'iron_fist',   name:'铁拳蛊',   grade:3, type:'金', desc:'双拳如铁，破防',
    effects:{ atk:65, ignoreDef:10 } },
  // === 4转补充 ===
  { id:'flame_king',  name:'炎王蛊',   grade:4, type:'火', desc:'统御烈焰，灼烧万物',
    effects:{ atk:170, burn:25 } },
  { id:'mirror_image',name:'镜影蛊',   grade:4, type:'光', desc:'镜中分身，闪避大增',
    effects:{ dodge:35, atk:60 } },
  { id:'poison_king', name:'毒王蛊',   grade:4, type:'毒', desc:'万毒之主，剧毒侵蚀',
    effects:{ atk:90, poison:30 } },
  // === 5转补充 ===
  { id:'wind_god',    name:'风神蛊',   grade:5, type:'风', desc:'身化清风，先发制人',
    effects:{ spd:200, atk:300, dodge:20 } },
  { id:'earth_dragon',name:'地龙蛊',   grade:5, type:'土', desc:'大地之龙，坚不可摧',
    effects:{ def:800, hp:5000 } },
  // === 6转仙蛊补充 ===
  { id:'immortal_fire',name:'太阳仙蛊',grade:6, type:'火', desc:'太阳真火，焚尽仙凡',
    effects:{ atk:1500, burn:200 }, immortal:true },
  { id:'immortal_ice', name:'太阴玄冰',grade:6, type:'水', desc:'太阴玄冰，冻结时空',
    effects:{ atk:1100, def:800, freeze:50 }, immortal:true },
  // === 7转仙蛊补充 ===
  { id:'soul_chain',  name:'锁魂仙蛊',grade:7, type:'暗', desc:'锁魂夺魄，攻心为主',
    effects:{ atk:4000, crit:50, lifesteal:20 }, immortal:true },
  { id:'five_element',name:'五行仙蛊',grade:7, type:'蛊道', desc:'五行相生，圆转如意',
    effects:{ atk:3000, def:3000, hp:60000, mpRegen:200 }, immortal:true },
  // === 8转仙蛊补充 ===
  { id:'sword_intent',name:'剑意仙蛊',grade:8, type:'金', desc:'万剑归宗，剑道通神',
    effects:{ atk:12000, crit:70, ignoreDef:30 }, immortal:true }
];

// 装备数据库
// slot: weapon / armor / accessory
const EQUIP_DATABASE = [
  { id:'wood_sword',  name:'木剑',     slot:'weapon',    grade:1, desc:'寻常木剑',
    effects:{ atk:5 } },
  { id:'iron_sword',  name:'铁剑',     slot:'weapon',    grade:2, desc:'精铁所铸',
    effects:{ atk:25 } },
  { id:'moon_blade_w',name:'寒月刀',   slot:'weapon',    grade:3, desc:'寒月之刀，锋利异常',
    effects:{ atk:90, crit:8 } },
  { id:'blood_relic', name:'血舍利',   slot:'weapon',    grade:4, desc:'血道至宝',
    effects:{ atk:280, lifesteal:8 } },
  { id:'dragon_sword',name:'龙吟剑',   slot:'weapon',    grade:5, desc:'龙吟虎啸',
    effects:{ atk:700, crit:20 } },
  { id:'cloth_armor', name:'布衣',     slot:'armor',     grade:1, desc:'普通布衣',
    effects:{ def:3 } },
  { id:'leather',     name:'皮甲',     slot:'armor',     grade:2, desc:'兽皮所制',
    effects:{ def:20, hp:50 } },
  { id:'jade_robe',   name:'玉锦袍',   slot:'armor',     grade:3, desc:'玉蚕丝织',
    effects:{ def:90, mp:100 } },
  { id:'dragon_scale',name:'龙鳞甲',   slot:'armor',     grade:5, desc:'真龙之鳞',
    effects:{ def:500, hp:2000 } },
  { id:'wood_pendant',name:'木佩',     slot:'accessory', grade:1, desc:'辟邪木佩',
    effects:{ mp:20 } },
  { id:'moon_stone',  name:'月华石',   slot:'accessory', grade:3, desc:'凝聚月华',
    effects:{ mp:150, mpRegen:10 } },
  { id:'wisdom_ring', name:'智慧戒',   slot:'accessory', grade:5, desc:'启智开慧',
    effects:{ atk:200, mp:500, crit:15 } },
  { id:'destiny_seal',name:'天命印',   slot:'accessory', grade:7, desc:'天命所归',
    effects:{ atk:2000, def:1500, hp:10000, crit:30 } },
  // ====== 扩展装备 ======
  { id:'fire_staff',  name:'炎杖',     slot:'weapon',    grade:2, desc:'聚火之杖',
    effects:{ atk:35, burn:5 } },
  { id:'ice_sword',   name:'寒霜剑',   slot:'weapon',    grade:3, desc:'寒霜附体',
    effects:{ atk:100, freeze:5 } },
  { id:'thunder_hammer',name:'雷神锤', slot:'weapon',    grade:4, desc:'雷霆万钧',
    effects:{ atk:300, crit:12, combo:8 } },
  { id:'sword_qingfeng',name:'青锋剑', slot:'weapon',    grade:4, desc:'名匠所铸，剑走轻灵',
    effects:{ atk:240, spd:30, crit:10 } },
  { id:'sword_immortal',name:'诛仙剑', slot:'weapon',    grade:6, desc:'诛仙四剑之一',
    effects:{ atk:1500, crit:30, ignoreDef:15 } },
  { id:'iron_plate',  name:'铁板甲',   slot:'armor',     grade:2, desc:'厚重金属甲',
    effects:{ def:35, hp:80 } },
  { id:'wind_robe',   name:'风行袍',   slot:'armor',     grade:3, desc:'轻若无物，身法大增',
    effects:{ def:60, spd:25 } },
  { id:'phoenix_robe',name:'凤翎袍',   slot:'armor',     grade:4, desc:'凤翎所织，避火避毒',
    effects:{ def:200, hp:600, mpRegen:15 } },
  { id:'xuanwu_shell',name:'玄武甲',   slot:'armor',     grade:6, desc:'玄武遗甲，固若金汤',
    effects:{ def:1500, hp:8000 } },
  { id:'poison_ring', name:'毒蛊戒',   slot:'accessory', grade:2, desc:'养毒之戒',
    effects:{ atk:30, poison:10 } },
  { id:'wind_boots',  name:'追风靴',   slot:'accessory', grade:3, desc:'疾如追风',
    effects:{ spd:60, dodge:10 } },
  { id:'soul_jade',   name:'镇魂玉',   slot:'accessory', grade:4, desc:'镇魂宁神',
    effects:{ mp:400, mpRegen:30, def:80 } },
  { id:'immortal_pendant',name:'仙源佩',slot:'accessory',grade:6, desc:'仙源所凝',
    effects:{ atk:800, def:600, hp:5000, mp:1000 } }
];

// 仙道杀招（组合蛊虫释放）
// requires: 需要的蛊虫 id 列表
const KILLING_MOVES = [
  { id:'moon_flower',    name:'月华绽放', requires:['moonlight','moon_blade'],
    cost:30, power:120, desc:'月光与月刃交融，绽放杀敌' },
  { id:'iron_jade_body', name:'铁骨玉肌', requires:['iron_bone','jade_skin'],
    cost:20, power:0,  desc:'铁骨玉肌，防御大增（防御+200）', buff:{def:200,rounds:3} },
  { id:'fire_storm',     name:'烈焰风暴', requires:['fireball','storm_gale'],
    cost:80, power:600, desc:'狂风裹挟烈焰，焚尽万物' },
  { id:'moon_domain',    name:'月之领域', requires:['moon_pupil','immortal_moon','moonlight_armor'],
    cost:200, power:2500, desc:'太阴领域，月光如海', immortal:true },
  { id:'spring_rebirth', name:'春秋重生', requires:['spring_autumn','jade_lotus','blood_sword'],
    cost:500, power:3000, desc:'春秋蝉蜕变，浴血重生（回复全部气血）', heal:true, immortal:true },
  { id:'destiny_strike', name:'命运一击', requires:['destiny_star','wisdom_domain','fixed_immortal'],
    cost:2000, power:50000, desc:'命运降世，一击灭世', immortal:true },
  // ====== 扩展杀招 ======
  { id:'flame_storm',   name:'炎帝焚天', requires:['flame_king','immortal_fire','fireball'],
    cost:300, power:3000, desc:'太阳真火与炎王交融，焚尽一切', immortal:true, burn:300 },
  { id:'frozen_domain', name:'极寒领域', requires:['immortal_ice','ice_blade','water_shield'],
    cost:250, power:2200, desc:'太阴玄冰成域，冻结敌人（敌人无法行动1回合）',
    immortal:true, freeze:true },
  { id:'thunder_strike',name:'万雷天罚', requires:['lightning_bolt','thunder_wing','storm_gale'],
    cost:180, power:1800, desc:'雷霆交加，三连轰击', combo:3 },
  { id:'poison_domain', name:'万毒蚀骨', requires:['poison_king','poison_fog','little_snake'],
    cost:150, power:1200, desc:'万毒成域，持续剧毒', poison:80 },
  { id:'sword_rain',    name:'万剑归宗', requires:['sword_intent','iron_fist','moon_blade'],
    cost:800, power:15000, desc:'剑意仙蛊驱动万剑，斩尽虚空', immortal:true },
  { id:'five_element_domain', name:'五行领域', requires:['five_element','earth_dragon','wind_god','immortal_fire','immortal_ice'],
    cost:1500, power:35000, desc:'五行相生相克，化作至高领域', immortal:true,
    buff:{def:5000, atk:5000, rounds:5} }
];

// 蛊虫融合配方（输入 → 输出）
const FUSION_RECIPES = [
  { inputs:['moonlight','moonlight'],  output:'moon_blade',   cost:100,
    desc:'两道月光凝聚成刃' },
  { inputs:['moonlight','jade_skin'],  output:'moonlight_armor',cost:300,
    desc:'月光与玉皮融合成铠' },
  { inputs:['iron_bone','jade_skin'],  output:'iron_skin',    cost:200,
    desc:'铁骨玉皮化铁皮蛊' },
  { inputs:['moon_blade','poison_fog'],output:'fireball',     cost:500,
    desc:'月刃毒雾激荡生火' },
  { inputs:['fireball','wind_walk'],   output:'storm_gale',   cost:1500,
    desc:'烈火疾风合为狂风' },
  { inputs:['beast_king','iron_skin'], output:'dragon_blood', cost:5000,
    desc:'兽王铁皮蜕化龙血' },
  { inputs:['moon_pupil','moonlight_armor'], output:'immortal_moon', cost:20000,
    desc:'月之精粹凝为仙蛊' },
  { inputs:['dragon_blood','blood_sword'], output:'spring_autumn', cost:50000,
    desc:'龙血血剑蜕变春秋' },
  // ====== 扩展融合配方 ======
  { inputs:['torch','water_shield'],    output:'ice_blade',     cost:400,
    desc:'水火相济凝寒冰' },
  { inputs:['torch','torch'],           output:'fireball',      cost:600,
    desc:'双火相合烈焰生' },
  { inputs:['thorn_grass','sand_armor'],output:'iron_skin',     cost:300,
    desc:'荆棘沙甲化为铁皮' },
  { inputs:['eagle_eye','wind_walk'],   output:'mirror_image',  cost:2000,
    desc:'鹰眼风行化镜影' },
  { inputs:['fireball','fireball'],     output:'flame_king',    cost:3000,
    desc:'烈焰交融生炎王' },
  { inputs:['ice_blade','water_shield'],output:'immortal_ice',  cost:15000,
    desc:'玄冰水盾凝太阴' },
  { inputs:['fireball','torch'],        output:'immortal_fire', cost:15000,
    desc:'真火太阳凝仙蛊' },
  { inputs:['storm_gale','thunder_wing'],output:'wind_god',     cost:8000,
    desc:'狂风雷翼化风神' },
  { inputs:['iron_skin','jade_lotus'],  output:'earth_dragon',  cost:8000,
    desc:'铁皮玉莲唤地龙' },
  { inputs:['immortal_moon','immortal_ice'],output:'five_element',cost:60000,
    desc:'太阴玄冰合五行' },
  { inputs:['shadow_step','poison_king'],output:'soul_chain',   cost:40000,
    desc:'暗影毒王凝锁魂' },
  { inputs:['moon_pupil','iron_fist'],  output:'sword_intent',  cost:40000,
    desc:'月瞳铁拳铸剑意' }
];

// 副本
const DUNGEONS = [
  { id:'qingti_mountain', name:'青提山', minRank:1,
    desc:'古月山寨后山，蛊兽出没之地',
    rewards:{ exp:50,  primeval:30 },  encounters:3 },
  { id:'beast_valley',    name:'兽谷',   minRank:2,
    desc:'群兽汇聚的深谷，危机四伏',
    rewards:{ exp:200, primeval:120 }, encounters:4 },
  { id:'wolf_thief',      name:'狐狼窝', minRank:2,
    desc:'狐狼蛊师盘踞之地',
    rewards:{ exp:300, primeval:200, itemChance:0.3 }, encounters:4 },
  { id:'blood_plain',     name:'血色平原',minRank:3,
    desc:'上古战场，煞气弥漫',
    rewards:{ exp:800, primeval:500, itemChance:0.4 }, encounters:5 },
  { id:'demon_seal',      name:'魔冢',   minRank:4,
    desc:'封魔之地，邪蛊肆虐',
    rewards:{ exp:3000, primeval:2000, itemChance:0.5 }, encounters:6 },
  { id:'immortal_relic',  name:'仙人遗迹',minRank:5,
    desc:'上古仙蛊师遗迹，机缘与凶险并存',
    rewards:{ exp:15000, primeval:10000, itemChance:0.7 }, encounters:7 },
  // ====== 扩展副本（含 BOSS 关）======
  { id:'thousand_eye_cave', name:'千眼魔窟', minRank:6,
    desc:'千眼魔君盘踞之地，南疆第一魔窟，BOSS：千眼魔君',
    rewards:{ exp:50000, primeval:30000, itemChance:0.9 }, encounters:5,
    boss:'boss_thousand_eye' },
  { id:'blood_sea',        name:'血海深渊', minRank:7,
    desc:'血海魔尊以血成海，屠戮百万生灵，BOSS：血海魔尊',
    rewards:{ exp:200000, primeval:150000, itemChance:1.0 }, encounters:6,
    boss:'boss_blood_demon' },
  { id:'heaven_trial',     name:'天道试炼', minRank:9,
    desc:'九转天尊必经的天道考验，BOSS：天道意志',
    rewards:{ exp:500000, primeval:300000, itemChance:1.0 }, encounters:3,
    boss:'boss_heaven' }
];

// 福地（产出资源/蛊虫）
const BLESSING_LANDS = [
  { id:'moon_spring',  name:'月华泉',   minRank:1, cost:50,
    desc:'月华汇聚之泉，可获月属性蛊虫',
    drops:['moonlight','moon_blade','moon_stone'] },
  { id:'wine_cave',    name:'酒窖秘洞', minRank:1, cost:50,
    desc:'藏酒秘洞，可获酒虫与资源',
    drops:['winebug','winebug','wood_pendant'] },
  { id:'beast_forest', name:'万兽林',   minRank:2, cost:200,
    desc:'蛊兽栖息之林',
    drops:['little_snake','beast_king','iron_bone'] },
  { id:'poison_marsh', name:'毒瘴沼泽', minRank:3, cost:600,
    desc:'毒气弥漫的沼泽',
    drops:['poison_fog','shadow_step','jade_lotus'] },
  { id:'thunder_peak', name:'雷霆峰',   minRank:4, cost:2000,
    desc:'雷电交加之峰',
    drops:['thunder_wing','storm_gale','wisdom_ring'] },
  { id:'dragon_pool',  name:'化龙池',   minRank:5, cost:8000,
    desc:'传说化龙之地',
    drops:['dragon_blood','dragon_scale','dragon_sword','spring_autumn'] },
  { id:'immortal_garden',name:'仙缘谷', minRank:6, cost:30000,
    desc:'仙缘汇聚之地',
    drops:['immortal_moon','spring_autumn','fixed_immortal','wisdom_domain','destiny_star'] },
  // ====== 扩展福地 ======
  { id:'fire_mine',     name:'熔岩矿脉', minRank:3, cost:800,
    desc:'地火涌动的矿脉，盛产火属性蛊虫与矿石装备',
    drops:['torch','fireball','flame_king','fire_staff','thunder_hammer'] },
  { id:'ice_lake',      name:'寒冰灵湖', minRank:4, cost:1500,
    desc:'万年寒冰凝成的灵湖',
    drops:['ice_blade','immortal_ice','water_shield','ice_sword','wind_boots'] },
  { id:'sword_tomb',    name:'万剑冢',   minRank:5, cost:5000,
    desc:'上古剑修埋剑之地，剑意盎然',
    drops:['sword_qingfeng','sword_immortal','sword_intent','iron_fist','moon_blade'] },
  { id:'chaos_void',    name:'混沌虚空', minRank:7, cost:50000,
    desc:'混沌之力交汇的虚空，仙蛊频出',
    drops:['five_element','soul_chain','sword_intent','immortal_fire','immortal_ice','destiny_star'] }
];

// 商店出售物
const SHOP_ITEMS = [
  { id:'moonlight',   type:'gu',    price:50 },
  { id:'winebug',     type:'gu',    price:50 },
  { id:'jade_skin',   type:'gu',    price:60 },
  { id:'iron_bone',   type:'gu',    price:60 },
  { id:'wood_sword',  type:'equip', price:80 },
  { id:'cloth_armor', type:'equip', price:60 },
  { id:'wood_pendant',type:'equip', price:50 },
  { id:'iron_sword',  type:'equip', price:300 },
  { id:'leather',     type:'equip', price:250 },
  { id:'moon_stone',  type:'equip', price:800 },
  // ====== 扩展商店 ======
  { id:'torch',       type:'gu',    price:40 },
  { id:'water_shield',type:'gu',    price:45 },
  { id:'thorn_grass', type:'gu',    price:120 },
  { id:'eagle_eye',   type:'gu',    price:150 },
  { id:'fire_staff',  type:'equip', price:200 },
  { id:'iron_plate',  type:'equip', price:220 },
  { id:'poison_ring', type:'equip', price:180 },
  { id:'wind_boots',  type:'equip', price:500 },
  { id:'ice_sword',   type:'equip', price:600 },
  { id:'hp_potion',   type:'item',  price:30, name:'回血丹',  desc:'回复300气血' },
  { id:'mp_potion',   type:'item',  price:40, name:'回元丹',  desc:'回复200真元' },
  { id:'exp_pill',    type:'item',  price:200,name:'培元丹',  desc:'获得200修为' },
  { id:'big_hp_potion',type:'item', price:150,name:'大还丹',  desc:'回复2000气血' },
  { id:'big_mp_potion',type:'item', price:180,name:'凝元丹',  desc:'回复1500真元' },
  { id:'aperture_pill',type:'item', price:2000,name:'升窍丹', desc:'尝试提升空窍1级（成功率50%）' }
];

// 成就
const ACHIEVEMENTS = [
  { id:'first_gu',      name:'初窥蛊道',  desc:'获得第一只蛊虫' },
  { id:'first_kill',    name:'初战告捷',  desc:'赢得第一场战斗' },
  { id:'rank2',         name:'中境之始',  desc:'突破至2转中境' },
  { id:'rank4',         name:'极境宗师',  desc:'突破至4转极境' },
  { id:'rank6',         name:'仙蛊初成',  desc:'突破至6转尊者，踏入仙道' },
  { id:'rank9',         name:'天尊临世',  desc:'突破至9转天尊' },
  { id:'first_fusion',  name:'炼蛊初成',  desc:'完成第一次蛊虫融合' },
  { id:'first_killmove',name:'杀招初现',  desc:'释放第一个仙道杀招' },
  { id:'immortal_gu',   name:'仙蛊在手',  desc:'获得第一只仙蛊' },
  { id:'aperture_5',    name:'天窍之主',  desc:'空窍提升至5级天窍' },
  { id:'dungeon_master',name:'副本达人',  desc:'通关任意副本5次' },
  { id:'blessing_lucky',name:'福缘深厚',  desc:'探索福地10次' },
  { id:'rich_man',      name:'富甲一方',  desc:'拥有10000以上元石' },
  { id:'killed_by_beast',name:'蛊兽之口', desc:'被蛊兽击败（隐藏）' },
  { id:'kill_thousand', name:'千人斩',    desc:'累计击败100敌人' },
  // ====== 扩展成就 ======
  { id:'boss_slayer',   name:'弑魔者',    desc:'击败任意BOSS' },
  { id:'thousand_eye_kill',name:'千眼克星',desc:'击败千眼魔君' },
  { id:'blood_demon_kill',name:'血海屠魔',desc:'击败血海魔尊' },
  { id:'heaven_defy',   name:'逆天而行',  desc:'击败天道意志' },
  { id:'all_immortals', name:'仙蛊齐备',  desc:'集齐所有仙蛊' },
  { id:'rich_man_2',    name:'富可敌国',  desc:'拥有100000以上元石' },
  { id:'kill_500',      name:'蛊道杀神',  desc:'累计击败500敌人' },
  { id:'fusion_master', name:'炼蛊宗师',  desc:'完成20次蛊虫融合' },
  { id:'killmove_master',name:'杀招通神', desc:'释放30次仙道杀招' },
  { id:'all_endings',   name:'万道归一',  desc:'达成全部4种结局' }
];

// 敌人模板
const ENEMIES = [
  { id:'wild_boar',  name:'野猪蛊兽',  rank:1, hp:80,   atk:12,  def:5,  exp:30,  primeval:15 },
  { id:'wolf',       name:'独狼蛊兽',  rank:1, hp:120,  atk:20,  def:8,  exp:50,  primeval:25 },
  { id:'fox_thief',  name:'狐狼蛊师',  rank:2, hp:300,  atk:50,  def:25, exp:150, primeval:100 },
  { id:'poison_snake',name:'毒蛇蛊兽', rank:2, hp:260,  atk:70,  def:15, exp:140, primeval:90 },
  { id:'blood_ape',  name:'血猿蛊兽',  rank:3, hp:900,  atk:160, def:60, exp:500, primeval:300 },
  { id:'iron_lizard',name:'铁甲蜥蜴',  rank:3, hp:1200, atk:120, def:150,exp:600, primeval:350 },
  { id:'demon_cult', name:'魔道蛊师',  rank:4, hp:3500, atk:450, def:200,exp:2000,primeval:1500 },
  { id:'ancient_beast',name:'上古蛊兽',rank:5, hp:12000,atk:1500,def:600,exp:8000,primeval:5000 },
  { id:'immortal_guard',name:'仙傀儡', rank:6, hp:50000,atk:5000,def:2500,exp:40000,primeval:20000 },
  // ====== 扩展敌人 ======
  { id:'bandit_chief',  name:'山贼头领',  rank:2, hp:450, atk:80,  def:30, exp:200, primeval:150 },
  { id:'desert_scorpion',name:'沙漠蝎王', rank:3, hp:1500,atk:180, def:120,exp:700, primeval:400 },
  { id:'ghost_general', name:'幽魂将军', rank:4, hp:4200,atk:520, def:240,exp:2500,primeval:1800 },
  { id:'flame_lord',    name:'炎魔领主',  rank:5, hp:14000,atk:1700,def:700,exp:9000,primeval:6000 },
  // === BOSS（带 boss 标记，掉落更佳）===
  { id:'boss_thousand_eye',name:'千眼魔君',rank:6, hp:80000, atk:8000, def:4000, exp:80000, primeval:50000, boss:true,
    desc:'千眼魔君，南疆大患，眼眼皆能发邪光' },
  { id:'boss_blood_demon',name:'血海魔尊',rank:7, hp:200000,atk:18000,def:10000,exp:200000,primeval:120000, boss:true,
    desc:'血海魔尊，以血成海，屠戮百万' },
  { id:'boss_heaven',    name:'天道意志',rank:9, hp:999999,atk:99999,def:50000,exp:999999,primeval:999999, boss:true,
    desc:'天道降世，九转之巅的最终考验' }
];
