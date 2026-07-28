// ====== 蛊真人 MUD 修仙模拟器 - 游戏数据 ======

// 修为境界（1-9转）
const REALMS = [
  { rank: 1, name: '初境', cap: 200,    baseHp: 100,  baseMp: 50,   desc: '初窥蛊道，开辟空窍' },
  { rank: 2, name: '中境', cap: 1200,    baseHp: 300,  baseMp: 150,  desc: '蛊力渐丰，可御蛊虫' },
  { rank: 3, name: '上境', cap: 6000,   baseHp: 800,  baseMp: 400,  desc: '一方之雄，可入江湖' },
  { rank: 4, name: '极境', cap: 25000,   baseHp: 2500, baseMp: 1200, desc: '宗门长老之资' },
  { rank: 5, name: '蛮荒', cap: 100000,  baseHp: 8000, baseMp: 4000, desc: '蛮荒称王，威震一方' },
  { rank: 6, name: '尊者', cap: 400000, baseHp: 25000,baseMp: 12000,desc: '尊者之名，天下传扬' },
  { rank: 7, name: '圣人', cap: 1500000, baseHp: 80000,baseMp: 40000,desc: '圣人出世，乱世将定' },
  { rank: 8, name: '大圣', cap: 6000000,baseHp: 250000,baseMp:120000,desc:'大圣临凡，天地变色' },
  { rank: 9, name: '天尊', cap: 20000000,baseHp: 999999,baseMp: 999999,desc:'九转天尊，蛊道之巅' }
];

// 健康状态
const HEALTH_STATES = [
  { level: 0, name: '康健', atkMod: 1.0, defMod: 1.0, spdMod: 1.0, desc: '身体康健，状态极佳' },
  { level: 1, name: '轻伤', atkMod: 0.95, defMod: 0.95, spdMod: 0.98, desc: '轻微伤势，影响不大' },
  { level: 2, name: '负伤', atkMod: 0.85, defMod: 0.85, spdMod: 0.92, desc: '身负伤势，战力下降' },
  { level: 3, name: '重伤', atkMod: 0.65, defMod: 0.65, spdMod: 0.8, desc: '伤势沉重，战力大减' },
  { level: 4, name: '濒危', atkMod: 0.4, defMod: 0.4, spdMod: 0.6, desc: '命悬一线，随时可能陨落' }
];

// 世界频道消息类型
const WORLD_CHANNEL_TYPES = {
  EVENT: { color: 'var(--cyan)', icon: '◆' },
  FALL: { color: 'var(--blood)', icon: '☠' },
  GU_REFRESH: { color: 'var(--gold)', icon: '★' },
  CHARACTER: { color: 'var(--purple)', icon: '✦' },
  BLESSING: { color: 'var(--jade)', icon: '❖' },
  REGION: { color: 'var(--orange)', icon: '◈' }
};

// 世界频道消息模板
const WORLD_CHANNEL_MESSAGES = [
  { type: 'EVENT', text: '传闻南疆十万大山深处，出现了上古蛊师遗迹...' },
  { type: 'EVENT', text: '北原草原上，一群马匪洗劫了商队，手段残忍。' },
  { type: 'EVENT', text: '东海深处传来阵阵雷鸣，似有异人渡劫。' },
  { type: 'EVENT', text: '中州蛊师大会即将召开，各方势力蠢蠢欲动。' },
  { type: 'EVENT', text: '西漠黄沙之下，似乎埋藏着某个古老的传承。' },
  { type: 'FALL', text: '【惊闻】{name}在{place}遭遇强敌，不幸陨落！' },
  { type: 'FALL', text: '【噩耗】一代蛊师{name}走火入魔，蛊力反噬而亡。' },
  { type: 'FALL', text: '【讣告】{name}在探索秘境时身死道消，令人唏嘘。' },
  { type: 'GU_REFRESH', text: '【仙蛊出世】天地异象！{gu}蛊于{place}现世，引各方争夺！' },
  { type: 'GU_REFRESH', text: '【异蛊出世】蛮荒深处发现罕见{gu}蛊，价值连城。' },
  { type: 'CHARACTER', text: '【天骄崛起】{name}横空出世，短短数载便已{rank}转修为！' },
  { type: 'CHARACTER', text: '【隐士高人】传闻{place}隐居着一位{rank}转老怪。' },
  { type: 'CHARACTER', text: '【魔道巨擘】魔道巨枭{name}重出江湖，血雨腥风将至。' },
  { type: 'BLESSING', text: '【福地异动】{place}福地即将开启，有缘者可入内探寻。' },
  { type: 'BLESSING', text: '【秘境开启】上古{gu}蛊仙洞府重现人间，机缘与凶险并存。' },
  { type: 'REGION', text: '【区域事件】{place}爆发兽潮，众多蛊师前往猎杀。' },
  { type: 'REGION', text: '【区域事件】{place}出现天地灵气潮汐，修炼效率大增。' },
  { type: 'REGION', text: '【区域事件】{place}商路开通，来往商队带来稀有物资。' }
];

// 随机名字池（世界频道NPC）
const WORLD_NAMES = [
  '方源','凤九歌','红莲魔尊','盗天魔尊','巨阳仙尊','星宿仙尊',
  '幽魂魔尊','无极魔尊','乐土仙尊','元莲仙尊','狂蛮魔尊','冥皇',
  '雪胡老祖','冰塞川','常山阴','洪易','厉煌','秦百胜',
  '凤金煌','白凝冰','商心慈','陈衣','影无邪','黑楼兰',
  '太白云生','仙鹤门','万龙坞','灵缘斋','血道宗','毒鼎门'
];

// 随机地名池
const WORLD_PLACES = [
  '青茅山','古月山寨','商家城','三北草原','王庭福地',
  '南疆十万大山','北原','中州','东海','西漠',
  '琅琊福地','落魄谷','生死门','光阴长河','气海',
  '血海天','白骨山','毒鳄潭','火云山','风雷峡',
  '冰魄窟','金乌崖','木魅林','土皇殿','水龙宫'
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
    effects:{ atk:12000, crit:70, ignoreDef:30 }, immortal:true },
  // ====== 第二批蛊虫扩充 ======
  // === 1转新增 ===
  { id:'stone_skin',   name:'石皮蛊',   grade:1, type:'土', desc:'皮肤粗糙如石，微增防御',
    effects:{ def:4 } },
  { id:'swift_rabbit', name:'兔跃蛊',   grade:1, type:'兽', desc:'身轻如兔，身法微增',
    effects:{ spd:5, dodge:3 } },
  { id:'vital_sap',    name:'生机蛊',   grade:1, type:'木', desc:'生命精气，微增气血',
    effects:{ hp:40, hpRegen:1 } },
  { id:'shadow_moth',  name:'影蛾蛊',   grade:1, type:'暗', desc:'融入阴影，难被察觉',
    effects:{ dodge:5 } },
  { id:'gold_powder',  name:'金粉蛊',   grade:1, type:'金', desc:'金粉护体，略增锐气',
    effects:{ atk:3, def:3 } },
  // === 2转新增 ===
  { id:'blood_leech',  name:'血蛭蛊',   grade:2, type:'血', desc:'吸血蛭虫，伤敌补己',
    effects:{ atk:10, lifesteal:5 } },
  { id:'frost_spider', name:'冰蛛蛊',   grade:2, type:'水', desc:'寒冰蛛丝，缓敌行动',
    effects:{ atk:8, freeze:5 } },
  { id:'wood_vine',    name:'青藤蛊',   grade:2, type:'木', desc:'青藤缠绕，束缚敌人',
    effects:{ def:18, hp:40 } },
  { id:'flame_moth',   name:'火蛾蛊',   grade:2, type:'火', desc:'烈焰飞蛾，灼烧敌人',
    effects:{ atk:15, burn:5 } },
  { id:'thunder_fish', name:'雷鱼蛊',   grade:2, type:'雷', desc:'电浆游鱼，麻痹之效',
    effects:{ atk:12, spd:8 } },
  { id:'wind_feather', name:'风羽蛊',   grade:2, type:'风', desc:'风之羽，身轻如燕',
    effects:{ spd:12, dodge:6 } },
  // === 3转新增 ===
  { id:'three_poison', name:'三毒蛊',   grade:3, type:'毒', desc:'三合一剧毒，侵蚀力强',
    effects:{ atk:45, poison:15 } },
  { id:'golden_silkworm',name:'金蚕蛊', grade:3, type:'金', desc:'金蚕脱壳，攻防兼备',
    effects:{ atk:50, def:50 } },
  { id:'jade_beetle',  name:'玉甲虫',   grade:3, type:'木', desc:'玉甲护身，防御惊人',
    effects:{ def:65, hp:300 } },
  { id:'water_spirit', name:'水灵蛊',   grade:3, type:'水', desc:'水之精灵，回复真元',
    effects:{ mpRegen:20, hpRegen:15 } },
  { id:'moon_wolf',    name:'月狼蛊',   grade:3, type:'兽', desc:'月下苍狼，暴击凶猛',
    effects:{ atk:60, crit:12 } },
  { id:'earth_bear',   name:'土熊蛊',   grade:3, type:'土', desc:'厚土巨熊，气血磅礴',
    effects:{ hp:500, def:45 } },
  { id:'flame_tiger',  name:'火虎蛊',   grade:3, type:'火', desc:'烈焰猛虎，焚灭一切',
    effects:{ atk:75, burn:12 } },
  // === 4转新增 ===
  { id:'void_shadow',  name:'虚空影蛊', grade:4, type:'暗', desc:'虚空之影，神出鬼没',
    effects:{ dodge:45, crit:25, atk:100 } },
  { id:'nine_ghost',   name:'九鬼蛊',   grade:4, type:'暗', desc:'九鬼噬魂，攻击凌厉',
    effects:{ atk:200, lifesteal:8 } },
  { id:'phoenix_feather',name:'凤翎蛊', grade:4, type:'火', desc:'凤凰遗翎，浴火重生',
    effects:{ atk:150, hpRegen:25, burn:20 } },
  { id:'black_tortoise',name:'玄龟蛊', grade:4, type:'水', desc:'玄龟镇海，防御无双',
    effects:{ def:250, hp:2000 } },
  { id:'green_dragon', name:'青龙蛊',   grade:4, type:'木', desc:'东方青龙，生机盎然',
    effects:{ atk:140, hpRegen:35, def:100 } },
  { id:'white_tiger',  name:'白虎蛊',   grade:4, type:'金', desc:'西方白虎，杀伐果断',
    effects:{ atk:220, crit:20 } },
  { id:'vermilion_bird',name:'朱雀蛊',  grade:4, type:'火', desc:'南方朱雀，烈焰焚天',
    effects:{ atk:180, burn:30, spd:50 } },
  // === 5转新增 ===
  { id:'white_bone',   name:'白骨蛊',   grade:5, type:'暗', desc:'白骨森森，死气冲天',
    effects:{ atk:380, poison:40 } },
  { id:'blood_demon',  name:'血魔蛊',   grade:5, type:'血', desc:'血之魔道，以战养战',
    effects:{ atk:450, lifesteal:25, hp:2000 } },
  { id:'thunder_god',  name:'雷神蛊',   grade:5, type:'雷', desc:'雷神之怒，万雷齐发',
    effects:{ atk:500, combo:25, spd:80 } },
  { id:'ice_soul',     name:'冰魂蛊',   grade:5, type:'水', desc:'冰魄寒魂，冻结灵魂',
    effects:{ atk:380, freeze:35, def:500 } },
  { id:'golden_crow',  name:'金乌蛊',   grade:5, type:'火', desc:'金乌展翅，十日横空',
    effects:{ atk:550, burn:40 } },
  { id:'star_cloud',   name:'星云蛊',   grade:5, type:'光', desc:'星辰之力，洞察本源',
    effects:{ atk:400, crit:35, dodge:25 } },
  // === 6转仙蛊新增 ===
  { id:'thunder_immortal',name:'雷仙蛊',grade:6, type:'雷', desc:'九天雷仙，天劫之力',
    effects:{ atk:1800, spd:300, combo:40 }, immortal:true },
  { id:'wood_immortal',name:'木仙蛊',   grade:6, type:'木', desc:'长生木仙，不死之身',
    effects:{ atk:800, hp:30000, hpRegen:200 }, immortal:true },
  { id:'blood_immortal',name:'血仙蛊', grade:6, type:'血', desc:'血道仙尊，血海无涯',
    effects:{ atk:1600, lifesteal:40, hp:20000 }, immortal:true },
  // === 7转仙蛊新增 ===
  { id:'void_immortal',name:'虚空仙蛊',grade:7, type:'暗', desc:'虚空大道，隐匿无形',
    effects:{ atk:3800, dodge:50, crit:55 }, immortal:true },
  { id:'time_puppet',  name:'时傀仙蛊',grade:7, type:'蛊道', desc:'时间傀儡，操控光阴',
    effects:{ atk:3200, spd:500, hp:70000 }, immortal:true },
  // === 8转仙蛊新增 ===
  { id:'reincarnation',name:'轮回仙蛊',grade:8, type:'暗', desc:'六道轮回，生死轮转',
    effects:{ atk:9000, lifesteal:50, hp:200000 }, immortal:true },
  { id:'dao_mark',     name:'道痕仙蛊',grade:8, type:'蛊道', desc:'万道归痕，大道至简',
    effects:{ atk:8000, def:5000, crit:65 }, immortal:true },
  // === 9转仙蛊新增 ===
  { id:'primal_chaos', name:'混沌仙蛊',grade:9, type:'蛊道', desc:'混沌初开，万物之始',
    effects:{ atk:40000, def:25000, hp:400000 }, immortal:true },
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
    buff:{def:5000, atk:5000, rounds:5} },
  // ====== 第二批杀招 ======
  { id:'four_symbols',  name:'四象齐聚', requires:['white_tiger','green_dragon','vermilion_bird','black_tortoise'],
    cost:400, power:2000, desc:'四象齐聚，四方圣兽之力', buff:{atk:500, def:500, rounds:5} },
  { id:'blood_sea',    name:'血海无涯', requires:['blood_demon','blood_sword','blood_immortal'],
    cost:600, power:8000, desc:'血海翻腾，血道至高杀招', immortal:true, lifesteal:true },
  { id:'thunder_hell', name:'雷神降世', requires:['thunder_god','thunder_immortal','lightning_bolt'],
    cost:500, power:6000, desc:'九天雷仙降世，万雷齐发', immortal:true, combo:5 },
  { id:'void_assassin',name:'虚空刺杀', requires:['void_shadow','void_immortal','shadow_step'],
    cost:450, power:7000, desc:'虚空潜行，一击必杀', immortal:true, crit:true },
  { id:'reincarnation_fist',name:'轮回之拳',requires:['reincarnation','blood_immortal','dao_mark'],
    cost:2000, power:25000, desc:'轮回之力，生死一瞬', immortal:true },
  { id:'chaos_open',   name:'混沌初开', requires:['primal_chaos','destiny_star','dao_mark'],
    cost:3000, power:60000, desc:'混沌开天辟地，万物归一', immortal:true }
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
    desc:'月瞳铁拳铸剑意' },
  // ====== 第二批融合配方 ======
  // 1转互融
  { inputs:['stone_skin','jade_skin'],   output:'iron_skin',     cost:250,
    desc:'石皮玉皮凝铁皮' },
  { inputs:['swift_rabbit','wind_walk'], output:'wind_feather',  cost:200,
    desc:'兔跃风行化风羽' },
  { inputs:['vital_sap','jade_skin'],    output:'thorn_grass',   cost:180,
    desc:'生机玉皮生荆棘' },
  { inputs:['shadow_moth','moonlight'],  output:'shadow_step',   cost:2000,
    desc:'影蛾月光化暗影' },
  { inputs:['gold_powder','iron_bone'],  output:'golden_silkworm',cost:800,
    desc:'金粉铁骨化金蚕' },
  // 2→3转
  { inputs:['blood_leech','poison_fog'], output:'three_poison',  cost:600,
    desc:'血蛭毒雾融三毒' },
  { inputs:['frost_spider','ice_blade'], output:'ice_soul',      cost:10000,
    desc:'冰蛛冰刃凝冰魂' },
  { inputs:['wood_vine','jade_skin'],    output:'jade_beetle',   cost:700,
    desc:'青藤玉皮化玉甲' },
  { inputs:['flame_moth','torch'],       output:'flame_tiger',   cost:800,
    desc:'火蛾火把化火虎' },
  { inputs:['thunder_fish','thunder_wing'],output:'lightning_bolt',cost:600,
    desc:'雷鱼雷翼化闪电' },
  { inputs:['wind_feather','wind_walk'], output:'thunder_wing',  cost:700,
    desc:'风羽风行凝雷翼' },
  // 3→4转
  { inputs:['moon_wolf','beast_king'],   output:'white_tiger',   cost:5000,
    desc:'月狼兽王化白虎' },
  { inputs:['earth_bear','sand_armor'],  output:'black_tortoise',cost:4500,
    desc:'土熊沙甲化玄龟' },
  { inputs:['flame_tiger','fireball'],   output:'phoenix_feather',cost:5500,
    desc:'火虎烈焰凝凤翎' },
  { inputs:['water_spirit','jade_lotus'],output:'green_dragon',  cost:4000,
    desc:'水灵玉莲化青龙' },
  { inputs:['flame_tiger','phoenix_feather'],output:'vermilion_bird',cost:6000,
    desc:'火虎凤翎化朱雀' },
  { inputs:['shadow_step','shadow_moth'],output:'void_shadow',   cost:3500,
    desc:'暗影影蛾化虚空' },
  { inputs:['poison_king','shadow_step'],output:'nine_ghost',    cost:4500,
    desc:'毒王暗影化九鬼' },
  { inputs:['golden_silkworm','iron_fist'],output:'iron_skin',    cost:500,
    desc:'金蚕铁拳化铁皮' },
  // 4→5转
  { inputs:['nine_ghost','shadow_step'], output:'white_bone',    cost:12000,
    desc:'九鬼暗影化白骨' },
  { inputs:['blood_sword','dragon_blood'],output:'blood_demon',  cost:15000,
    desc:'血剑龙血化血魔' },
  { inputs:['thunder_wing','lightning_bolt'],output:'thunder_god',cost:12000,
    desc:'雷翼闪电化雷神' },
  { inputs:['ice_soul','ice_blade'],     output:'immortal_ice',  cost:18000,
    desc:'冰魂冰刃凝玄冰' },
  { inputs:['flame_king','vermilion_bird'],output:'golden_crow', cost:13000,
    desc:'炎王朱雀化金乌' },
  { inputs:['eagle_eye','star_cloud'],   output:'moon_pupil',    cost:8000,
    desc:'鹰眼神星化月瞳' },
  { inputs:['mirror_image','eagle_eye'], output:'star_cloud',    cost:9000,
    desc:'镜影鹰眼化星云' },
  { inputs:['black_tortoise','earth_dragon'],output:'ice_soul',  cost:10000,
    desc:'玄龟地液化冰魂' },
  // 5→6转仙蛊
  { inputs:['thunder_god','storm_gale'], output:'thunder_immortal',cost:30000,
    desc:'雷神狂风化雷仙' },
  { inputs:['green_dragon','jade_lotus'],output:'wood_immortal', cost:25000,
    desc:'青龙玉莲化木仙' },
  { inputs:['blood_demon','dragon_blood'],output:'blood_immortal',cost:35000,
    desc:'血魔龙血凝血仙' },
  // 6→7转仙蛊
  { inputs:['void_shadow','soul_chain'], output:'void_immortal', cost:80000,
    desc:'虚空锁魂化虚仙' },
  { inputs:['spring_autumn','five_element'],output:'time_puppet',cost:90000,
    desc:'春秋五行化时傀' },
  // 7→8转仙蛊
  { inputs:['soul_chain','blood_immortal'],output:'reincarnation',cost:150000,
    desc:'锁魂血仙化轮回' },
  { inputs:['five_element','wisdom_domain'],output:'dao_mark',   cost:160000,
    desc:'五行智慧化道痕' },
  // 8→9转仙蛊
  { inputs:['dao_mark','reincarnation'], output:'primal_chaos',  cost:500000,
    desc:'道痕轮回化混沌' },
  { inputs:['destiny_star','sword_intent'],output:'primal_chaos', cost:500000,
    desc:'命运剑意归混沌' }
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
  { id:'healing_pill', type:'item', price:200,name:'疗伤丹',  desc:'减轻30点伤势' },
  { id:'aperture_pill',type:'item', price:2000,name:'升窍丹', desc:'尝试提升空窍1级（成功率50%）' },
  // ====== 第二批商店蛊虫 ======
  { id:'stone_skin',   type:'gu',    price:35 },
  { id:'swift_rabbit', type:'gu',    price:40 },
  { id:'vital_sap',    type:'gu',    price:45 },
  { id:'shadow_moth',  type:'gu',    price:55 },
  { id:'gold_powder',  type:'gu',    price:65 },
  { id:'blood_leech',  type:'gu',    price:100 },
  { id:'frost_spider', type:'gu',    price:100 },
  { id:'wood_vine',    type:'gu',    price:90 },
  { id:'flame_moth',   type:'gu',    price:110 },
  { id:'thunder_fish', type:'gu',    price:130 },
  { id:'wind_feather', type:'gu',    price:120 }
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

// 随机事件（在江湖闯荡时触发）
// type: combat / treasure / encounter / cultivation / merchant / mystery
const RANDOM_EVENTS = [
  // === 战斗类 ===
  { id:'ambush_bandit', type:'combat', minRank:1, maxRank:3, weight:10,
    title:'遭遇山贼', scene:'林间小道',
    text:['你行至林间，忽然数名山贼窜出拦路！', '"此山是我开，此树是我栽！"'],
    enemy:'fox_thief', reward:{exp:100, primeval:80} },
  { id:'wild_beast', type:'combat', minRank:1, maxRank:4, weight:12,
    title:'蛊兽袭击', scene:'荒野',
    text:['一只蛊兽从草丛中扑出，张牙舞爪！'],
    enemy:'wolf', reward:{exp:60, primeval:40} },
  { id:'poison_snake_encounter', type:'combat', minRank:2, maxRank:5, weight:8,
    title:'毒蛇突袭', scene:'沼泽边',
    text:['你路过一片沼泽，一条毒蛇蛊兽突然窜出！'],
    enemy:'poison_snake', reward:{exp:120, primeval:70} },
  { id:'rogue_cultivator', type:'combat', minRank:3, maxRank:6, weight:6,
    title:'邪修挑衅', scene:'山道',
    text:['一名邪气凛然的蛊师拦住去路，"小子，把身上的元石交出来！"'],
    enemy:'demon_cult', reward:{exp:500, primeval:400} },
  { id:'blood_ap_beast', type:'combat', minRank:4, maxRank:7, weight:5,
    title:'血猿出没', scene:'深山老林',
    text:['密林深处，一只血猿蛊兽咆哮着冲了过来！'],
    enemy:'blood_ape', reward:{exp:600, primeval:350} },
  { id:'ghost_encounter', type:'combat', minRank:4, maxRank:7, weight:4,
    title:'幽魂挡路', scene:'乱葬岗',
    text:['阴风阵阵，一只幽魂蛊师飘然而出，"生人勿近……"'],
    enemy:'ghost_general', reward:{exp:800, primeval:600} },
  { id:'flame_demon', type:'combat', minRank:5, maxRank:8, weight:3,
    title:'炎魔现身', scene:'火山口',
    text:['地火喷涌，一只炎魔从岩浆中走出！'],
    enemy:'flame_lord', reward:{exp:3000, primeval:2000} },
  { id:'ancient_guardian', type:'combat', minRank:6, maxRank:9, weight:2,
    title:'仙傀儡', scene:'古迹深处',
    text:['一只上古仙傀儡苏醒，向你发动攻击！'],
    enemy:'immortal_guard', reward:{exp:15000, primeval:10000} },

  // === 奇遇/宝物类 ===
  { id:'find_primeval', type:'treasure', minRank:1, maxRank:9, weight:10,
    title:'意外收获', scene:'山林',
    text:['你在一棵老树下发现一个包裹，里面装着一些元石！'],
    reward:{primeval:200} },
  { id:'hermit_herb', type:'treasure', minRank:2, maxRank:9, weight:6,
    title:'灵药出世', scene:'幽谷',
    text:['你闻到一股异香，寻去发现一株千年灵药！服下后修为大涨。'],
    reward:{exp:500} },
  { id:'lost_gu', type:'treasure', minRank:2, maxRank:6, weight:4,
    title:'捡到蛊虫', scene:'山洞',
    text:['你在洞中发现一只无主蛊虫，似乎能为你所用。'],
    reward:{gu:'random_low'} },
  { id:'ancient_chest', type:'treasure', minRank:3, maxRank:9, weight:3,
    title:'古宝箱', scene:'废墟',
    text:['你在废墟中发现一个古旧宝箱，打开后里面竟有一件上古装备！'],
    reward:{equip:'random_mid'} },
  { id:'spirit_spring', type:'treasure', minRank:2, maxRank:9, weight:5,
    title:'灵泉', scene:'山谷',
    text:['你发现一处灵泉，泉水清澈，饮用后气血真元充盈。'],
    reward:{hpFull:true, mpFull:true, exp:200} },
  { id:'celestial_fate', type:'treasure', minRank:5, maxRank:9, weight:1,
    title:'仙缘降临', scene:'云端',
    text:['一道仙光降下，你获得了天大机缘！'],
    reward:{exp:5000, primeval:3000, gu:'random_high'} },

  // === 人物遭遇类 ===
  { id:'wandering_healer', type:'encounter', minRank:1, maxRank:9, weight:5,
    title:'游方医者', scene:'小镇',
    text:['一位游方医者见你气色不佳，赠你几枚丹药。'],
    reward:{items:{hp_potion:3, mp_potion:2}} },
  { id:'merchant_caravan', type:'encounter', minRank:2, maxRank:9, weight:4,
    title:'商队', scene:'官道',
    text:['你遇到一支商队，商人低价处理一批货物，你买到了便宜货。'],
    reward:{primeval:100, items:{exp_pill:1}} },
  { id:'old_swordsman', type:'encounter', minRank:3, maxRank:7, weight:3,
    title:'老剑修指点', scene:'茶摊',
    text:['一位落魄老剑修见你根骨不错，指点了你几招。'],
    reward:{atkBuff:10, rounds:5, exp:300} },
  { id:'dao_companion', type:'encounter', minRank:4, maxRank:8, weight:2,
    title:'同道论道', scene:'山巅',
    text:['你遇到一位同修，两人彻夜论道，各有所得。'],
    reward:{exp:2000, mpFull:true} },
  { id:'mysterious_expert', type:'encounter', minRank:5, maxRank:9, weight:1,
    title:'神秘高人', scene:'古庙',
    text:['一位神秘老者在古庙中等你，言你命格不凡，赠你一件信物后飘然而去。'],
    reward:{equip:'random_high', exp:3000} },

  // === 修炼类 ===
  { id:'enlightenment', type:'cultivation', minRank:1, maxRank:9, weight:6,
    title:'顿悟', scene:'静思',
    text:['你静坐冥想，忽有所悟，修为精进。'],
    reward:{exp:300} },
  { id:'aperture_vision', type:'cultivation', minRank:3, maxRank:9, weight:3,
    title:'空异象', scene:'入定',
    text:['入定时，你看到空窍深处浮现异象，空窍似有松动。'],
    reward:{apertureChance:0.3, exp:500} },
  { id:'bottle_neck', type:'cultivation', minRank:2, maxRank:8, weight:4,
    title:'瓶颈松动', scene:'修炼',
    text:['你感到修为瓶颈有所松动，离突破更近一步。'],
    reward:{exp:800} },

  // === 神秘类 ===
  { id:'fortune_teller', type:'mystery', minRank:2, maxRank:9, weight:3,
    title:'算命先生', scene:'街头',
    text:['一位盲眼算命先生拉住你，"公子，你命格奇特，让老夫为你卜一卦……"', '他喃喃自语，忽而脸色大变，转身离去，只留下一句："逆天改命，好自为之。"'],
    reward:{exp:100, flag:'mysterious_fortune'} },
  { id:'ancient_stele', type:'mystery', minRank:4, maxRank:9, weight:2,
    title:'古碑悟道', scene:'荒山',
    text:['你发现一座上古石碑，其上刻满诡异符文。凝视良久，似有所得。'],
    reward:{exp:1500, atkBuff:20, rounds:3} },
  { id:'demon_whisper', type:'mystery', minRank:3, maxRank:9, weight:2,
    title:'心魔低语', scene:'夜梦',
    text:['深夜，你梦中似有魔鬼低语，诱惑你投身魔道。你凝神抗拒，心境更为坚定。'],
    reward:{exp:800, flag:'resisted_demon'} },
];

// 结局数据
const ENDINGS = [
  { id:'domination', name:'霸道天尊', desc:'以力证道，扫平天下，成就万世霸业' },
  { id:'ascension',  name:'飞升仙界', desc:'春秋仙蛊助你逆天改命，九转圆满，飞升仙界' },
  { id:'sage',       name:'万世圣师', desc:'开创蛊道新学，惠泽万民' },
  { id:'hermit',     name:'归隐山林', desc:'九转之巅，功成身退，归于平淡' },
  { id:'dead',       name:'蛊道陨落', desc:'尸骨长眠于荒野，出师未捷身先死' }
];

// ====== 寿元系统 ======
const LIFESPAN_CONFIG = {
  base: 100,           // 1转基础寿元
  perRank: 200,        // 每转增加寿元
  immortalCost: {      // 仙蛊每转消耗寿元/回合
    6: 2, 7: 5, 8: 15, 9: 50
  },
  pillRestore: 500,    // 培元丹回复寿元
  lowThreshold: 0.2    // 寿元低于20%触发警告
};

// ====== 道痕系统（解决战力同质化）======
const DAO_MARKS = [
  { id:'force',   name:'力道', desc:'以力证道，强化攻击与破防', icon:'力' },
  { id:'qi',      name:'气道', desc:'内息深厚，强化真元与回复', icon:'气' },
  { id:'blood',   name:'血道', desc:'气血磅礴，强化生命与吸血', icon:'血' },
  { id:'soul',    name:'魂道', desc:'神魂凝练，强化暴击与闪避', icon:'魂' },
  { id:'poison',  name:'毒道', desc:'以毒攻毒，强化持续伤害', icon:'毒' },
  { id:'illusion',name:'幻道', desc:'虚幻迷离，强化控制与闪避', icon:'幻' },
  { id:'time',    name:'时道', desc:'掌控光阴，强化速度与连击', icon:'时' },
  { id:'space',   name:'空道', desc:'虚空之力，强化防御与反伤', icon:'空' }
];

// ====== 蛊虫流派分类（图鉴筛选用）======
const GU_SCHOOLS = [
  { id:'all',     name:'全部' },
  { id:'月',      name:'月道' },
  { id:'火',      name:'火道' },
  { id:'水',      name:'水道' },
  { id:'雷',      name:'雷道' },
  { id:'风',      name:'风道' },
  { id:'木',      name:'木道' },
  { id:'金',      name:'金道' },
  { id:'土',      name:'土道' },
  { id:'毒',      name:'毒道' },
  { id:'血',      name:'血道' },
  { id:'暗',      name:'暗道' },
  { id:'光',      name:'光道' },
  { id:'兽',      name:'兽道' },
  { id:'酒',      name:'酒道' },
  { id:'蛊道',    name:'蛊道' }
];

// ====== 蛊虫原著背景介绍 ======
const GU_BACKGROUNDS = {
  moonlight: '月光蛊是蛊师入门第一蛊，以月华为食，凝聚月光为刃。方源初入蛊道时，便是以月光蛊起步。',
  moon_blade: '月刃蛊由月光蛊进阶而来，月光凝刃，锋利无匹。古月一族先祖曾以月刃蛊横行南疆。',
  moon_pupil: '月瞳蛊蕴含月之瞳术，能洞察万物本质。传闻曾有一位月道蛊仙以月瞳看破天道运转。',
  immortal_moon: '太阴仙蛊乃月道至高仙蛊，蕴含太阴本源之力。曾为太白云生所有，后几经辗转。',
  spring_autumn: '春秋蝉仙蛊，能逆天改命，逆转时光。方源凭借此蛊重生归来，改写了一切因果。',
  fixed_immortal: '定仙游蛊可移山填海，定仙游走。曾为星宿仙尊的成名仙蛊之一。',
  wisdom_domain: '智慧仙蛊开智慧之域，无所不知。传说此蛊需以万卷道书为养料方能成型。',
  destiny_star: '命运仙蛊掌控命运，万物归一。此蛊传闻与天道意志有千丝万缕的联系。',
  dragon_blood: '龙血蛊蕴含真龙血脉，服之气血磅礴。传说源于上古龙族遗骸。',
  blood_sword: '血剑蛊以血为剑，伤敌愈己。血道蛊师人人梦寐以求的杀伐之蛊。',
  poison_fog: '毒雾蛊吐出毒雾侵蚀敌人，南疆毒道蛊师的常用蛊虫。',
  wind_walk: '风行蛊令身法大增，北原游牧蛊师人手一只的辅助蛊。',
  thunder_wing: '雷翼蛊以雷电为翼，速度暴增。传闻为雷道大能所创。',
  fireball: '火球蛊喷吐烈焰，火道入门杀伐之蛊。西漠佛门蛊师亦常用此蛊。',
  iron_skin: '铁皮蛊使皮肤如铁，刀枪难入。金道蛊师的基础防御蛊。',
  moonlight_armor: '月光铠蛊以月光成铠，是月道防御的巅峰之作。',
  jade_skin: '玉皮蛊使皮肤如玉，增强防御。木道蛊师的辅助防御蛊。',
  iron_bone: '铁骨蛊使骨骼如铁，提升气血。金道蛊师的基础体质蛊。',
  winebug: '酒虫吞噬酒水回复真元，是酒道蛊师的标志性蛊虫。古月山寨曾以酒虫闻名。',
  little_snake: '小蛇蛊召唤小蛇协助攻击，兽道蛊师的入门战斗蛊。',
  beast_king: '兽王蛊号令群兽，攻击大增。兽道蛊师梦寐以求的中阶蛊。',
  golden_silkworm: '金蚕蛊金蚕脱壳，攻防兼备。传说源于上古金蚕一族。',
  ice_blade: '冰刃蛊寒冰凝刃，附带冰冻。水道蛊师的杀伐利器。',
  shadow_step: '暗影蛊隐入暗影，避无可避。暗道蛊师的身法至宝。',
  five_element: '五行仙蛊五行相生，圆转如意。传说为上古五行道场所遗留。',
  sword_intent: '剑意仙蛊万剑归宗，剑道通神。传闻此蛊以万剑之意为养料。',
  reincarnation: '轮回仙蛊六道轮回，生死轮转。暗道至高仙蛊，掌控生死。',
  dao_mark: '道痕仙蛊万道归痕，大道至简。此蛊蕴含天地大道的痕迹。',
  primal_chaos: '混沌仙蛊混沌初开，万物之始。传闻此蛊诞生于天地开辟之前。',
  thunder_immortal: '雷仙蛊蕴含九天雷仙之力，天劫之力化为己用。',
  wood_immortal: '木仙蛊长生木仙，不死之身。木道至高仙蛊。',
  blood_immortal: '血仙蛊血道仙尊，血海无涯。血道至高仙蛊。',
  void_immortal: '虚空仙蛊虚空大道，隐匿无形。暗道至高仙蛊。',
  time_puppet: '时傀仙蛊时间傀儡，操控光阴。时道至高仙蛊。',
  flame_king: '炎王蛊统御烈焰，灼烧万物。火道中阶杀伐蛊。',
  golden_crow: '金乌蛊金乌展翅，十日横空。传说源于上古金乌遗族。',
  phoenix_feather: '凤翎蛊凤凰遗翎，浴火重生。火道罕见的恢复型蛊。',
  blood_demon: '血魔蛊血之魔道，以战养战。血道高阶杀伐蛊。',
  thunder_god: '雷神蛊雷神之怒，万雷齐发。雷道高阶杀伐蛊。',
  ice_soul: '冰魂蛊冰魄寒魂，冻结灵魂。水道高阶杀伐蛊。',
  white_bone: '白骨蛊白骨森森，死气冲天。暗道高阶杀伐蛊。',
  star_cloud: '星云蛊星辰之力，洞察本源。光道高阶辅助蛊。',
  wind_god: '风神蛊身化清风，先发制人。风道高阶身法蛊。',
  earth_dragon: '地龙蛊大地之龙，坚不可摧。土道高阶防御蛊。',
  immortal_fire: '太阳仙蛊太阳真火，焚尽仙凡。火道至高仙蛊。',
  immortal_ice: '太阴玄冰太阴玄冰，冻结时空。水道至高仙蛊。',
  soul_chain: '锁魂仙蛊锁魂夺魄，攻心为主。暗道高阶仙蛊。',
  wisdom_ring: '智慧戒启智开慧，光道蛊师的至宝饰品。',
  destiny_seal: '天命印天命所归，传闻为天庭赐予天选之人的信物。',
  dragon_sword: '龙吟剑龙吟虎啸，龙道与剑道的结合。',
  dragon_scale: '龙鳞甲真龙之鳞制成的至高防御装备。',
  sword_immortal: '诛仙剑诛仙四剑之一，上古杀伐至宝。',
  xuanwu_shell: '玄武甲玄武遗甲，固若金汤。水道至高防御装备。',
  immortal_pendant: '仙源佩仙源所凝，攻防兼备的仙级饰品。'
};

// ====== 炼蛊材料 ======
const MATERIALS = [
  { id:'moon_dew',     name:'月华露',   grade:1, type:'liquid',  desc:'月光凝聚的露水，炼蛊基础材料', price:30 },
  { id:'spirit_grass', name:'灵草',     grade:1, type:'herb',    desc:'常见灵草，炼蛊基础材料', price:20 },
  { id:'beast_blood',  name:'蛊兽血',   grade:1, type:'blood',   desc:'蛊兽精血，炼蛊辅材', price:25 },
  { id:'poison_sac',   name:'毒囊',     grade:2, type:'poison',  desc:'毒蛊的毒囊，炼制毒蛊必备', price:80 },
  { id:'fire_crystal', name:'火晶石',   grade:2, type:'crystal', desc:'蕴含火力的晶石', price:100 },
  { id:'ice_shard',    name:'寒冰碎片', grade:2, type:'crystal', desc:'万年寒冰的碎片', price:100 },
  { id:'thunder_core', name:'雷核',     grade:3, type:'core',    desc:'雷电凝聚的晶核', price:300 },
  { id:'dragon_scale_m',name:'龙鳞片',  grade:3, type:'scale',   desc:'真龙蜕下的鳞片', price:500 },
  { id:'soul_fragment',name:'魂魄碎片', grade:3, type:'soul',    desc:'散落的魂魄碎片', price:400 },
  { id:'immortal_essence',name:'仙元精华',grade:5, type:'essence',desc:'仙级炼蛊材料，极为稀有', price:5000 },
  { id:'chaos_shard',  name:'混沌碎片', grade:7, type:'essence', desc:'混沌之力的碎片，炼制至高仙蛊的材料', price:50000 }
];

// ====== 炼蛊配方（材料 → 蛊虫）======
const REFINE_RECIPES = [
  { inputs:{moon_dew:2, spirit_grass:1}, output:'moonlight',   cost:30,  desc:'月华露与灵草凝成月光蛊' },
  { inputs:{beast_blood:2, spirit_grass:1}, output:'little_snake', cost:30, desc:'蛊兽血与灵草凝成小蛇蛊' },
  { inputs:{moon_dew:3, beast_blood:1}, output:'moon_blade',  cost:100, desc:'月华与精血凝成月刃蛊' },
  { inputs:{poison_sac:2, beast_blood:1}, output:'poison_fog', cost:120, desc:'毒囊与精血凝成毒雾蛊' },
  { inputs:{fire_crystal:2, spirit_grass:1}, output:'fireball', cost:200, desc:'火晶与灵草凝成火球蛊' },
  { inputs:{ice_shard:2, moon_dew:1}, output:'ice_blade',   cost:200, desc:'寒冰与月华凝成冰刃蛊' },
  { inputs:{thunder_core:1, fire_crystal:1}, output:'lightning_bolt', cost:400, desc:'雷核与火晶凝成闪电蛊' },
  { inputs:{dragon_scale_m:1, beast_blood:2}, output:'dragon_blood', cost:2000, desc:'龙鳞与精血凝成龙血蛊' },
  { inputs:{soul_fragment:1, poison_sac:2}, output:'shadow_step', cost:1500, desc:'魂魄与毒囊凝成暗影蛊' },
  { inputs:{immortal_essence:1, moon_dew:5}, output:'immortal_moon', cost:10000, desc:'仙元精华凝成太阴仙蛊' },
  { inputs:{immortal_essence:1, fire_crystal:5}, output:'immortal_fire', cost:10000, desc:'仙元精华凝成太阳仙蛊' },
  { inputs:{chaos_shard:1, immortal_essence:2}, output:'primal_chaos', cost:100000, desc:'混沌碎片凝成混沌仙蛊' }
];

// ====== 洞府系统 ======
const CAVE_LEVELS = [
  { lv:0, name:'无洞府',   fieldSlots:0, mineSlots:0, servantSlots:0, cost:0 },
  { lv:1, name:'简陋洞穴', fieldSlots:2, mineSlots:1, servantSlots:1, cost:500 },
  { lv:2, name:'普通洞府', fieldSlots:3, mineSlots:2, servantSlots:2, cost:3000 },
  { lv:3, name:'灵脉洞府', fieldSlots:4, mineSlots:3, servantSlots:3, cost:15000 },
  { lv:4, name:'仙家洞府', fieldSlots:5, mineSlots:4, servantSlots:5, cost:80000 },
  { lv:5, name:'福地洞天', fieldSlots:8, mineSlots:6, servantSlots:8, cost:500000 }
];

// 灵田产出配置
const SPIRIT_FIELD_TYPES = [
  { id:'herb_field',  name:'灵草田',   produce:'spirit_grass',  amount:2, time:300,  desc:'种植灵草，300秒产出2株' },
  { id:'moon_field',  name:'月华田',   produce:'moon_dew',      amount:1, time:600,  desc:'凝聚月华，600秒产出1滴' },
  { id:'blood_field', name:'血兽田',   produce:'beast_blood',   amount:2, time:300,  desc:'养殖蛊兽，300秒产出2份精血' },
  { id:'poison_field',name:'毒圃',     produce:'poison_sac',    amount:1, time:900,  desc:'培育毒蛊，900秒产出1个毒囊' },
  { id:'fire_field',  name:'火晶矿',   produce:'fire_crystal',  amount:1, time:1200, desc:'开采火晶，1200秒产出1块' },
  { id:'ice_field',   name:'寒冰窟',   produce:'ice_shard',     amount:1, time:1200, desc:'采集寒冰，1200秒产出1块' },
  { id:'thunder_field',name:'雷池',    produce:'thunder_core',  amount:1, time:3600, desc:'汇聚雷霆，3600秒产出1颗雷核' },
  { id:'soul_field',  name:'魂魄冢',   produce:'soul_fragment', amount:1, time:3600, desc:'聚魂之冢，3600秒产出1片魂魄' }
];

// 矿脉产出配置
const MINE_TYPES = [
  { id:'primeval_mine', name:'元石矿脉', produce:{primeval:50},  time:600,  desc:'元石矿脉，600秒产出50元石' },
  { id:'spirit_mine',   name:'灵石矿脉', produce:{primeval:200}, time:1800, desc:'灵石矿脉，1800秒产出200元石' },
  { id:'immortal_mine', name:'仙元矿脉', produce:{primeval:1000},time:7200, desc:'仙元矿脉，7200秒产出1000元石' }
];

// 仆从类型
const SERVANT_TYPES = [
  { id:'herb_gatherer', name:'采药仆从', cost:200,   ability:'auto_herb',   desc:'自动采集灵草田，提升50%产量', slot:1 },
  { id:'miner',         name:'矿工仆从', cost:500,   ability:'auto_mine',   desc:'自动采集矿脉，提升50%产量', slot:1 },
  { id:'refine_assist', name:'炼蛊助手', cost:2000,  ability:'refine_boost',desc:'炼蛊时提升15%成功率', slot:1 },
  { id:'spirit_beast',  name:'灵兽护卫', cost:5000,  ability:'auto_defend', desc:'洞府自动防御，减少被掠夺损失', slot:1 }
];

// ====== 蛊虫耐久度配置 ======
const GU_DURABILITY_CONFIG = {
  base: 100,           // 基础耐久度
  perBattleLoss: 1,    // 每场战斗消耗
  repairCost: 10,      // 每点耐久修复费用
  lowThreshold: 20,    // 低耐久阈值
  brokenEffect: 0.5    // 耐久为0时效果减半
};
