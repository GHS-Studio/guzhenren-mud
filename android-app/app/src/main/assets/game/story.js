// ====== 蛊真人 MUD - 剧情事件树（从古月山寨开始的多分支剧情）======
// 每个事件: { id, text, scene, choices:[{text, next, effect(player, state)}] }
// effect 返回的字符串会作为结果文本；next 为下一步事件 id；'END_xxx' 为结局

const STORY_EVENTS = {
  // ====== 序章：古月山寨 ======
  start: {
    scene: '古月山寨',
    text: [
      '青提山下，古月山寨。',
      '你是古月一族少年方源，今日正值十五岁，族中"开窍大典"在此举行。',
      '长老古月博沙立在祭台之上，目光如炬。台下数十名族人屏息凝神。',
      '一只通体银白的"月光蛊"浮于蛊盅之中——这是古月一族的传承蛊虫，可助少年开辟空窍。',
      '"方源，上前。"长老的声音沉沉传来。'
    ],
    choices: [
      { text: '镇定上前，伸手探入蛊盅', next: 'awaken_aperture',
        effect: (p) => { p.flags.calm = true; return '你面色不变，稳步上前。长老微微颔首。'; } },
      { text: '心怀忐忑，迟疑片刻', next: 'awaken_aperture',
        effect: (p) => { p.flags.calm = false; return '你心跳如鼓，迟迟未动。旁边族兄低声催促，你才走上前去。'; } },
      { text: '暗中观察周围，再行决断', next: 'observe_first',
        effect: (p) => { p.flags.observer = true; return '你目光扫过人群，注意到族中天才古月方正正盯着你，眼神中带着一丝挑衅。'; } }
    ]
  },

  observe_first: {
    scene: '古月山寨·祭台',
    text: [
      '你仔细观察：',
      '祭台上的月光蛊状态平稳；族长古月博沙虽面无表情，但袖中似藏有备用的"升窍丹"；',
      '角落里，庶出少女古月琴幽幽望着你，似有话要说。',
      '权衡之后，你还是走向了祭台。'
    ],
    choices: [
      { text: '伸手探入蛊盅开窍', next: 'awaken_aperture',
        effect: (p) => '你深吸一口气，将手探入蛊盅。' }
    ]
  },

  awaken_aperture: {
    scene: '古月山寨·开窍',
    text: [
      '月光蛊化作一道银芒，没入你的眉心。',
      '刹那间，你感到体内一处"空窍"被开辟，蛊力流转其中。',
      '空窍的品质，将决定你一生蛊道之路的根基……'
    ],
    choices: [
      { text: '全力催动蛊力，冲击上品空窍', next: 'aperture_result',
        effect: (p, st) => {
          const r = Math.random();
          if (r < 0.35) { p.apertureLv = 3; p.flags.goodAperture = true;
            return '银光大盛！你开辟出"玄窍"（3级），满座哗然，长老目露赞许。'; }
          else if (r < 0.75) { p.apertureLv = 2;
            return '蛊力平稳，你开辟出"灵窍"（2级），已是上佳。'; }
          else { p.apertureLv = 1;
            return '蛊力涩滞，你只开辟出"凡窍"（1级），众人面露惋惜。'; }
        } },
      { text: '稳扎稳打，求一个中品', next: 'aperture_result',
        effect: (p) => {
          p.apertureLv = 2;
          return '你按部就班，开辟出"灵窍"（2级），稳中求进。';
        } },
      { text: '隐隐感到异常，引导蛊力走偏', next: 'aperture_anomaly',
        effect: (p) => { p.flags.anomaly = true; return '你感到体内似有另一股力量涌动，鬼使神差地引导蛊力偏行……'; } }
    ]
  },

  aperture_anomaly: {
    scene: '古月山寨·开窍',
    text: [
      '蛊力偏行常轨，本应失败，却在你体内奇迹般开辟出一处诡异的空窍。',
      '银光与一丝血红交织——这是"春秋蝉"残魂的余韵！',
      '前世记忆碎片闪过脑海……你隐约记起：自己曾是九转蛊仙，逆天改命失败而陨落重生。',
      '长老们未察觉异样，但你心知肚明：这一世，你要走一条不同的路。'
    ],
    choices: [
      { text: '深藏不露，伪装成凡窍', next: 'aperture_result',
        effect: (p) => { p.apertureLv = 1; p.flags.reborn = true; p.flags.hiddenGenius = true;
          return '你收敛气息，对外只显凡窍（1级），实则内藏玄机。'; } },
      { text: '顺势突破，展露玄窍', next: 'aperture_result',
        effect: (p) => { p.apertureLv = 3; p.flags.reborn = true;
          return '你不再隐藏，开辟出"玄窍"（3级），惊艳全场。'; } }
    ]
  },

  aperture_result: {
    scene: '古月山寨',
    text: [
      '开窍大典结束。族长分发"启蒙蛊"给众少年。',
      '你得到一只月光蛊（1转），正式踏入蛊师之路。',
      '与此同时，族中公告：三日后将举行"青提山试炼"，胜者可获族中珍藏蛊虫。'
    ],
    onEnter: (p) => {
      if (!p.flags.gotFirstGu) {
        p.flags.gotFirstGu = true;
        addGu(p, 'moonlight');
        gainAchievement(p, 'first_gu');
      }
    },
    choices: [
      { text: '前往后山自行修炼，稳固修为', next: 'train_backyard',
        effect: (p) => { p.exp += 30; return '你在后山吐纳修炼，修为略有所进（+30修为）。'; } },
      { text: '找古月琴攀谈，探听消息', next: 'meet_qin',
        effect: (p) => { p.flags.metQin = true; return '你走向角落的古月琴。'; } },
      { text: '挑战族中天才古月方正', next: 'challenge_fangzheng',
        effect: () => '你径直走向古月方正。' },
      { text: '尝试闭关突破', next: 'meditate_breakthrough_early',
        condition: (p) => p.exp >= REALMS[p.rank - 1].cap }
    ]
  },

  // ====== 早期闭关突破（山寨阶段） ======
  meditate_breakthrough_early: {
    scene: '古月山寨·闭关',
    text: (p) => {
      const nextRank = p.rank + 1;
      const need = REALMS[p.rank - 1]?.cap || 999;
      const overflow = Math.min(0.25, Math.max(0, (p.exp - need) / need * 0.25));
      let rate = 0.45 + overflow + (p.apertureLv - nextRank) * 0.08;
      rate -= p.healthLevel * 0.08;
      rate -= (nextRank - 1) * 0.04;
      rate = Math.min(90, Math.max(15, Math.floor(rate * 100)));
      const hs = HEALTH_STATES[p.healthLevel] || HEALTH_STATES[0];
      const expProgress = Math.min(p.exp, need);
      return [
        '你寻一静室，盘膝而坐，运转蛊力。',
        `当前修为：${expProgress}/${need}（${p.exp >= need ? '✓ 已圆满，可突破' : '未圆满' }）`,
        `预计突破成功率：约 ${rate}%`,
        `健康状态：${hs.name}（${hs.desc}）`,
        '注意：突破失败可能遭到蛊虫反噬，轻则重伤，重则跌境！',
      ];
    },
    choices: [
      { text: '尝试突破当前境界', next: 'try_breakthrough_early' },
      { text: '返回山寨', next: 'aperture_result' }
    ]
  },

  try_breakthrough_early: {
    scene: '古月山寨·闭关',
    text: ['你开始冲击境界瓶颈……'],
    onEnter: (p) => {
      if (p.rank >= REALMS.length) {
        p.flags.maxRank = true; return;
      }
      const need = REALMS[p.rank - 1].cap;
      if (p.exp < need) { p.flags.breakFail = true; p.flags.failReason='修为不足'; return; }
      const nextRank = p.rank + 1;
      const overflow = Math.min(0.25, (p.exp - need) / need * 0.25);
      let rate = 0.45 + overflow + (p.apertureLv - nextRank) * 0.08;
      if (hasGu(p,'spring_autumn')) rate += 0.2;
      if (hasGu(p,'five_element'))  rate += 0.15;
      if (hasGu(p,'destiny_star'))  rate += 0.25;
      if (p.flags.reborn) rate += 0.15;
      rate -= p.healthLevel * 0.08;
      rate -= (nextRank - 1) * 0.04;
      rate = Math.min(0.9, Math.max(0.15, rate));
      p.flags.breakRate = Math.floor(rate * 100);
      if (Math.random() < rate) {
        p.rank = nextRank; p.exp -= need;
        if (nextRank === 2) { p.flags.brokeRank2 = true; gainAchievement(p,'rank2'); }
        if (nextRank === 4) gainAchievement(p,'rank4');
        if (nextRank === 6) gainAchievement(p,'rank6');
        if (nextRank === 9) gainAchievement(p,'rank9');
        if (nextRank % 2 === 0 && p.apertureLv < 9) {
          p.apertureLv++;
          if (p.apertureLv >= 5) gainAchievement(p,'aperture_5');
        }
        p.hp = p.maxHp; p.mp = p.maxMp;
        p.flags.breakSuccess = true;
        recalcStats(p);
        p.hp = p.maxHp; p.mp = p.maxMp;
        if (Math.random() < 0.15) { addInjury(p, 8); p.flags.breakMinorInjury = true; }
      } else {
        p.flags.breakFail = true;
        const backlashRate = 0.25 + (nextRank - 2) * 0.04;
        if (Math.random() < backlashRate && p.rank > 1) {
          const severe = Math.random() < 0.25;
          if (severe) {
            p.rank--;
            p.exp = Math.floor(REALMS[p.rank-1].cap * 0.3);
            addInjury(p, 35);
            p.flags.failReason = '蛊虫反噬严重，根基受损，境界跌落！';
            p.flags.backlashSevere = true;
            recalcStats(p);
            p.hp = Math.floor(p.maxHp * 0.4);
          } else {
            addInjury(p, 20);
            p.flags.failReason = '蛊虫反噬，身负重伤，修为大损！';
            p.exp = Math.floor(p.exp * 0.65);
          }
        } else {
          p.flags.failReason = '功亏一篑，修为略有损耗';
          p.exp = Math.floor(p.exp * 0.8);
        }
      }
    },
    choices: [
      { text: '查看结果', next: 'breakthrough_early_result' }
    ]
  },

  breakthrough_early_result: {
    scene: '古月山寨·闭关',
    text: ['突破结束。'],
    choices: [
      { text: '返回山寨', next: 'aperture_result',
        effect: (p) => {
          if (p.flags.breakSuccess) { p.flags.breakSuccess = false;
            return `恭喜！你突破至 ${REALMS[p.rank-1].rank}转${REALMS[p.rank-1].name}！`; }
          if (p.flags.maxRank) { return '你已至九转天尊之境，无境可破。'; }
          const reason = p.flags.failReason || '';
          p.flags.breakFail = false;
          p.flags.failReason = undefined;
          if (reason) return `突破失败：${reason}`;
          return '突破失败，修为略有损耗，再接再厉。';
        } }
    ]
  },

  train_backyard: {
    scene: '古月山寨·后山',
    text: (p) => {
      if (p.flags.boarKilled) {
        return ['后山林木葱郁，月华如水。', '你运使月光蛊，于石上吐纳修炼。', '山间寂静，再无野猪出没。'];
      }
      return [
        '后山林木葱郁，月华如水。',
        '你运使月光蛊，于石上吐纳。',
        '忽然，林中传来一阵窸窣声——一只野猪蛊兽窜出！'
      ];
    },
    choices: (p) => {
      if (p.flags.boarKilled) {
        return [
          { text: '继续吐纳修炼', next: 'aperture_result',
            effect: (p) => { p.exp += 15; return '你静心吐纳，修为略有精进（+15修为）。'; } },
          { text: '返回山寨', next: 'aperture_result' }
        ];
      }
      return [
        { text: '拔剑迎击', next: 'battle_boar',
          effect: () => '你拔出木剑，凝神应战。' },
        { text: '退回避战', next: 'aperture_result',
          effect: (p) => { p.exp += 10; return '你退回山寨，虽避战却略有感悟（+10修为）。'; } }
      ];
    }
  },

  battle_boar: {
    scene: '战斗',
    isBattle: true,
    enemy: 'wild_boar',
    onWin: 'boar_win',
    onLose: 'boar_lose'
  },

  boar_win: {
    scene: '古月山寨·后山',
    text: [
      '野猪蛊兽哀鸣倒地。',
      '你拾起它掉落的少量元石，又觉气血运转更畅。',
      '此时，古月琴不知何时出现在林边，目光复杂地看着你。'
    ],
    onEnter: (p) => { p.primeval += 15; p.exp += 30; p.flags.kills = (p.flags.kills||0)+1; p.flags.boarKilled = true; },
    choices: [
      { text: '与古月琴交谈', next: 'meet_qin' },
      { text: '不以为意，返回山寨', next: 'aperture_result' }
    ]
  },

  boar_lose: {
    scene: '战斗失败',
    text: [
      '野猪蛊兽撞飞了你，你重伤倒地。',
      '幸而族人路过相救，将你抬回山寨养伤。',
      '此战让你认识到实力之重要。'
    ],
    onEnter: (p) => { p.hp = 1; gainAchievement(p,'killed_by_beast'); },
    choices: [
      { text: '养伤后再战', next: 'aperture_result',
        effect: (p) => { p.hp = p.maxHp; return '伤愈后，你更坚定了修行之心。'; } }
    ]
  },

  meet_qin: {
    scene: '古月山寨·幽径',
    text: [
      '古月琴轻声道："方源……你可知道，族中长老暗中偏袒方正？"',
      '"青提山试炼，他必得助力。你若想胜，需另寻机缘。"',
      '她递给你一枚古朴的玉佩——"这是母亲留给我的，能感应福地所在，借你一用。"'
    ],
    choices: [
      { text: '收下玉佩，铭记此情', next: 'qin_friend',
        effect: (p) => { p.flags.qinAlly = true; addEquip(p,'wood_pendant');
          return '你收下玉佩，与古月琴结为同盟。'; } },
      { text: '婉拒，凭己之力取胜', next: 'aperture_result',
        effect: (p) => { p.flags.loneWolf = true; p.exp += 20; return '你婉拒好意，独自前行。古月琴眼中闪过一丝失落。'; } },
      { text: '假意收下，暗中提防', next: 'qin_suspicion',
        effect: (p) => { p.flags.distrust = true; addEquip(p,'wood_pendant');
          return '你表面收下，心中却对这突如其来的好意存疑。'; } }
    ]
  },

  qin_friend: {
    scene: '古月山寨',
    text: [
      '古月琴微微一笑，"三日后试炼，珍重。"',
      '她提及：山寨西去三十里，有一处"月华泉"福地，或可助你提前得蛊。'
    ],
    onEnter: (p) => { p.flags.knowMoonSpring = true; },
    choices: [
      { text: '前往月华泉福地探索', next: 'explore_moon_spring' },
      { text: '闭关修炼，备战试炼', next: 'train_backyard',
        effect: (p) => { p.exp += 50; return '你闭关两日，修为大进（+50）。'; } },
      { text: '直接参加青提山试炼', next: 'qingti_trial_start' }
    ]
  },

  qin_suspicion: {
    scene: '古月山寨',
    text: [
      '是夜，你暗中查探玉佩，并无异样。',
      '但古月琴的殷勤仍令你警觉——蛊师世界，无利不起早。',
      '你决定：试炼时多留一个心眼。'
    ],
    choices: [
      { text: '前往月华泉福地探索', next: 'explore_moon_spring' },
      { text: '闭关修炼', next: 'train_backyard',
        effect: (p) => { p.exp += 40; return '你闭关修炼，修为增长（+40）。'; } }
    ]
  },

  explore_moon_spring: {
    scene: '福地·月华泉',
    text: [
      '依玉佩指引，你寻到月华泉。',
      '泉中月华流转，隐有蛊虫栖息。',
      '一只月刃蛊（2转）正在泉边吞吐灵气！'
    ],
    onEnter: (p) => { p.flags.exploredBlessing = (p.flags.exploredBlessing||0)+1; },
    choices: [
      { text: '尝试收服月刃蛊', next: 'tame_moon_blade',
        effect: (p) => {
          if (p.apertureLv >= 2) return '你的灵窍足以容纳，尝试收服。';
          return '你的凡窍恐难容纳2转蛊虫，但你仍欲一试。';
        } },
      { text: '采集月华石后离去', next: 'aperture_result',
        effect: (p) => { addEquip(p,'moon_stone'); p.primeval += 50;
          return '你采得一枚月华石，又得元石若干。'; } }
    ]
  },

  tame_moon_blade: {
    scene: '福地·月华泉',
    text: ['你以蛊力缓缓笼向月刃蛊……'],
    choices: [
      { text: '以月光蛊共鸣收服', next: 'tame_result',
        effect: (p) => {
          if (hasGu(p,'moonlight')) { p.flags.tameBonus = true; return '你催动月光蛊共鸣，月刃蛊似有反应。'; }
          return '你以蛊力强收，月刃蛊挣扎剧烈。';
        } },
      { text: '强行压制收服', next: 'tame_result',
        effect: () => '你以蛮力压制，月刃蛊被迫就范。' }
    ]
  },

  tame_result: {
    scene: '福地·月华泉',
    text: ['一番周折，月刃蛊终于入你空窍。'],
    onEnter: (p) => {
      if (p.apertureLv < 2 && !p.flags.tameBonus) {
        p.hp = Math.max(1, p.hp - 30);
        return;
      }
      addGu(p,'moon_blade');
      if (p.flags.tameBonus) p.exp += 20;
    },
    choices: [
      { text: '返回山寨参加试炼', next: 'qingti_trial_start' }
    ]
  },

  challenge_fangzheng: {
    scene: '古月山寨·演武场',
    text: [
      '古月方正冷笑："就凭你？"',
      '他催动一只2转的"铁皮蛊"，皮肤泛起金属光泽。',
      '一场族中切磋就此展开。'
    ],
    choices: [
      { text: '正面硬撼', next: 'duel_fangzheng',
        effect: () => '你拔剑直取方正。' },
      { text: '以巧破力，游斗周旋', next: 'duel_fangzheng',
        effect: (p) => { p.flags.cleverDuel = true; return '你身形游走，寻找破绽。'; } }
    ]
  },

  duel_fangzheng: {
    scene: '战斗·切磋',
    isBattle: true,
    enemy: 'fox_thief',
    onWin: 'duel_win',
    onLose: 'duel_lose'
  },

  duel_win: {
    scene: '古月山寨·演武场',
    text: [
      '古月方正踉跄倒地，满脸不可置信。',
      '围观众人哗然，长老面色阴晴不定。',
      '"哼，侥幸罢了！"方正拂袖而去。',
      '你声名鹊起，族中资源向你倾斜。'
    ],
    onEnter: (p) => { p.flags.beatFangzheng = true; p.primeval += 100; p.exp += 80;
      p.flags.kills = (p.flags.kills||0)+1; },
    choices: [
      { text: '前往青提山试炼', next: 'qingti_trial_start' }
    ]
  },

  duel_lose: {
    scene: '古月山寨·演武场',
    text: [
      '你被方正一拳击飞，颜面尽失。',
      '但他也因此对你心生轻视——这未尝不是机会。'
    ],
    onEnter: (p) => { p.hp = 1; p.flags.underestimated = true; p.exp += 30; },
    choices: [
      { text: '养伤后参加试炼', next: 'qingti_trial_start',
        effect: (p) => { p.hp = p.maxHp; } }
    ]
  },

  // ====== 青提山试炼 ======
  qingti_trial_start: {
    scene: '青提山·试炼',
    text: [
      '三日后，青提山试炼开始。',
      '族长宣布：深入山中，猎取蛊兽，以蛊珠凭证。蛊珠多者，可得族藏"月光铠蛊"。',
      '号角一响，众少年鱼贯入山。'
    ],
    choices: [
      { text: '深入山林，专猎强兽', next: 'trial_deep',
        effect: (p) => { p.flags.boldTrial = true; return '你选择深入险地。'; } },
      { text: '外围游猎，稳扎稳打', next: 'trial_outer',
        effect: () => '你在外围寻找猎物。' },
      { text: '伏击他人，夺取蛊珠', next: 'trial_ambush',
        effect: (p) => { p.flags.ruthless = true; return '你心生一计，决意伏击。'; } }
    ]
  },

  trial_deep: {
    scene: '青提山·深处',
    text: [
      '林深之处，你遭遇一只独狼蛊兽（1转），其后又见血猿蛊兽（3转）踪迹。',
      '冒险与收益并存。'
    ],
    choices: [
      { text: '先猎独狼，再伺机而动', next: 'battle_wolf_trial' },
      { text: '直扑血猿，险中求胜', next: 'battle_blood_ape',
        effect: (p) => { p.flags.reckless = true; } }
    ]
  },

  battle_wolf_trial: {
    scene: '战斗',
    isBattle: true,
    enemy: 'wolf',
    onWin: 'trial_after_wolf',
    onLose: 'trial_lose'
  },

  trial_after_wolf: {
    scene: '青提山·深处',
    text: [
      '独狼倒地，你获得一枚蛊珠。',
      '远处血猿咆哮，似被惊动。'
    ],
    onEnter: (p) => { p.flags.trialBeads = (p.flags.trialBeads||0)+1; },
    choices: [
      { text: '趁机偷袭血猿', next: 'battle_blood_ape',
        effect: (p) => { p.flags.sneakAttack = true; } },
      { text: '见好就收，返回', next: 'trial_end' }
    ]
  },

  battle_blood_ape: {
    scene: '战斗',
    isBattle: true,
    enemy: 'blood_ape',
    onWin: 'trial_big_win',
    onLose: 'trial_lose'
  },

  trial_big_win: {
    scene: '青提山·深处',
    text: [
      '血猿陨落！你获得三枚蛊珠与一颗血猿内丹。',
      '此举震惊全族，胜局已定。'
    ],
    onEnter: (p) => { p.flags.trialBeads = (p.flags.trialBeads||0)+3; p.exp += 200;
      p.flags.kills = (p.flags.kills||0)+1; },
    choices: [
      { text: '前往试炼结算', next: 'trial_end' }
    ]
  },

  trial_outer: {
    scene: '青提山·外围',
    text: [
      '你在外围猎得数只野猪蛊兽，收获虽不丰，却安稳。',
      '忽见古月方正正与人争斗，落了下风。'
    ],
    onEnter: (p) => { p.flags.trialBeads = (p.flags.trialBeads||0)+2; p.exp += 60; },
    choices: [
      { text: '出手相助方正', next: 'help_fangzheng',
        effect: (p) => { p.flags.helpedFang = true; return '你出手相助。'; } },
      { text: '袖手旁观', next: 'watch_fangzheng',
        effect: () => '你冷眼旁观。' },
      { text: '趁火打劫', next: 'rob_fangzheng',
        effect: (p) => { p.flags.ruthless = true; } }
    ]
  },

  help_fangzheng: {
    scene: '青提山·外围',
    text: [
      '你出手击退袭击者，方正面色复杂，"……多谢。"',
      '虽是宿敌，此刻却结下一份人情。',
      '他赠你一枚蛊珠。'
    ],
    onEnter: (p) => { p.flags.fangOwe = true; p.flags.trialBeads = (p.flags.trialBeads||0)+1; p.exp += 40; },
    choices: [
      { text: '前往试炼结算', next: 'trial_end' }
    ]
  },

  watch_fangzheng: {
    scene: '青提山·外围',
    text: ['你冷眼旁观，方正苦战良久才反败为胜，对你怒目而视。'],
    onEnter: (p) => { p.flags.fangEnmity = true; },
    choices: [
      { text: '前往试炼结算', next: 'trial_end' }
    ]
  },

  rob_fangzheng: {
    scene: '青提山·外围',
    text: [
      '你趁方正力竭，突袭夺其蛊珠！',
      '"方源！你——！"方正怒极。',
      '此举虽获厚利，却埋下祸根，族中亦将非议。'
    ],
    onEnter: (p) => { p.flags.trialBeads = (p.flags.trialBeads||0)+3; p.flags.fangFeud = true;
      p.flags.evil = (p.flags.evil||0)+1; },
    choices: [
      { text: '前往试炼结算', next: 'trial_end' }
    ]
  },

  trial_ambush: {
    scene: '青提山·密林',
    text: [
      '你藏于林间，伏击落单族人。',
      '连夺数枚蛊珠，恶名渐起。',
      '然而，前方出现一只毒蛇蛊兽（2转），挡住去路。'
    ],
    onEnter: (p) => { p.flags.trialBeads = (p.flags.trialBeads||0)+2; p.flags.evil = (p.flags.evil||0)+1; },
    choices: [
      { text: '斩杀毒蛇', next: 'battle_poison_snake' },
      { text: '绕道而行', next: 'trial_end' }
    ]
  },

  battle_poison_snake: {
    scene: '战斗',
    isBattle: true,
    enemy: 'poison_snake',
    onWin: 'trial_after_snake',
    onLose: 'trial_lose'
  },

  trial_after_snake: {
    scene: '青提山·密林',
    text: ['毒蛇伏诛，你又获一枚蛊珠。'],
    onEnter: (p) => { p.flags.trialBeads = (p.flags.trialBeads||0)+1; p.exp += 100; },
    choices: [
      { text: '前往试炼结算', next: 'trial_end' }
    ]
  },

  trial_end: {
    scene: '青提山·试炼结算',
    text: [
      '试炼结束，众人齐聚。',
      '族长清点蛊珠，宣布胜者。'
    ],
    onEnter: (p) => {
      const beads = p.flags.trialBeads || 0;
      if (beads >= 5) { p.flags.trialChampion = true; addGu(p,'moonlight_armor'); p.exp += 300; }
      else if (beads >= 3) { p.flags.trialGood = true; addGu(p,'jade_skin'); p.exp += 150; }
      else { p.exp += 80; }
    },
    choices: [
      { text: '领取奖励，继续前行', next: 'after_trial',
        effect: (p) => {
          if (p.flags.trialChampion) return '你以最多蛊珠夺冠，获月光铠蛊！全族震动。';
          if (p.flags.trialGood) return '你名列前茅，获玉皮蛊一只。';
          return '你收获平平，但有所历练。';
        } }
    ]
  },

  trial_lose: {
    scene: '青提山',
    text: [
      '你力竭败退，蛊珠尽失。',
      '虽未折损性命，却颜面无光。',
      '然则，蛊师之路漫漫，一时得失何足道哉。'
    ],
    onEnter: (p) => { p.hp = 1; p.exp += 50; },
    choices: [
      { text: '黯然返回山寨', next: 'after_trial' }
    ]
  },

  after_trial: {
    scene: '古月山寨',
    text: [
      '试炼之后，你声名渐起（或沉寂）。',
      '某夜，你于房中修炼，忽觉一股玄奥感应——',
      '前世记忆再次涌现：你曾拥有一只"春秋仙蛊"，可逆天改命、重修仙道。',
      '若想重现仙蛊，需寻"龙血"与"血剑"为引，于化龙池中蜕变。',
      '此去路远，然蛊道本就逆天而行。'
    ],
    onEnter: (p) => { p.flags.knowImmortalPath = true; },
    choices: [
      { text: '暂留山寨，闭关冲关2转', next: 'breakthrough_2',
        effect: (p) => { p.exp += 100; } },
      { text: '离开山寨，闯荡江湖', next: 'leave_clan' },
      { text: '若已突破2转，直接闯荡', next: 'leave_clan',
        condition: (p) => p.rank >= 2,
        effect: () => '你修为已足，踏上江湖之路。' }
    ]
  },

  breakthrough_2: {
    scene: '古月山寨·闭关',
    text: [
      '你闭关数日，蛊力在体内奔涌。',
      '突破的契机就在眼前！'
    ],
    choices: [
      { text: '冲击2转中境', next: 'breakthrough_2_result',
        effect: (p) => {
          if (p.exp >= REALMS[1].cap) return '蛊力圆满，一举突破！';
          return '修为尚浅，强冲恐伤根本。';
        } }
    ]
  },

  breakthrough_2_result: {
    scene: '古月山寨',
    text: ['突破完成。'],
    onEnter: (p) => {
      if (p.exp >= REALMS[1].cap) {
        p.rank = 2; p.flags.brokeRank2 = true; gainAchievement(p,'rank2');
        recalcStats(p);
      }
    },
    choices: [
      { text: '离开山寨，闯荡江湖', next: 'leave_clan' },
      { text: '继续闭关', next: 'after_trial',
        effect: (p) => { p.exp += 80; } }
    ]
  },

  // ====== 离开山寨·江湖之路 ======
  leave_clan: {
    scene: '南疆·官道',
    text: [
      '你辞别古月山寨，踏上南疆官道。',
      '前方分岔：北去是"兽谷"，蛊兽众多；南行是"狐狼窝"，蛊师横行；',
      '东去则有"集市"，可交易补给；西行听说有商队遇盗，可前去一探。'
    ],
    choices: [
      { text: '北去兽谷历练', next: 'enter_beast_valley' },
      { text: '南行讨伐狐狼', next: 'enter_wolf_den' },
      { text: '东去集市补给', next: 'market' },
      { text: '打听福地下落', next: 'seek_blessing',
        effect: (p) => { p.flags.askedBlessing = true; } },
      { text: '西行查看遇盗商队（支线）', next: 'escort_merchant',
        condition: (p) => !p.flags.merchantDone },
      { text: '寻幽探秘，看看有无古墓（支线）', next: 'tomb_rumor',
        condition: (p) => p.rank >= 2 && !p.flags.tombDone },
      { text: '随机闯荡江湖（可能遇到奇遇/危险）', next: 'random_wander' },
      { text: '寻访名师指点（支线）', next: 'seek_master',
        condition: (p) => p.rank >= 3 && !p.flags.masterDone },
      { text: '寻找洞府闭关突破', next: 'meditate_breakthrough_jianghu',
        condition: (p) => p.exp >= REALMS[p.rank - 1].cap && p.rank < 6 },
      { text: '寻找仙道机缘（6转后）', next: 'immortal_path_start',
        condition: (p) => p.rank >= 6 },
      { text: '返回古月山寨（仅休息补给）', next: 'return_village_rest' }
    ]
  },

  return_village_rest: {
    scene: '古月山寨',
    text: ['你回到古月山寨，稍作休整。', '族中长老对你外出历练颇为赞许。'],
    onEnter: (p) => { p.hp = p.maxHp; p.mp = p.maxMp; },
    choices: [
      { text: '继续闯荡江湖', next: 'leave_clan' }
    ]
  },

  // ====== 江湖阶段闭关突破 ======
  meditate_breakthrough_jianghu: {
    scene: '洞府·闭关',
    text: (p) => {
      const nextRank = p.rank + 1;
      const need = REALMS[p.rank - 1]?.cap || 999;
      const overflow = Math.min(0.25, Math.max(0, (p.exp - need) / need * 0.25));
      let rate = 0.45 + overflow + (p.apertureLv - nextRank) * 0.08;
      rate -= p.healthLevel * 0.08;
      rate -= (nextRank - 1) * 0.04;
      rate = Math.min(90, Math.max(15, Math.floor(rate * 100)));
      const hs = HEALTH_STATES[p.healthLevel] || HEALTH_STATES[0];
      return [
        '你寻得一处隐秘山洞，盘膝而坐，运转蛊力。',
        `当前修为：${p.exp}/${need}（${p.exp >= need ? '已圆满' : '未圆满'}）`,
        `预计突破成功率：约 ${rate}%`,
        `健康状态：${hs.name}（${hs.desc}）`,
        '注意：突破失败可能遭到蛊虫反噬，轻则重伤，重则跌境！',
        '（6转以上需寻找仙道机缘方可突破）',
      ];
    },
    choices: [
      { text: '尝试突破当前境界', next: 'try_breakthrough_jianghu' },
      { text: '返回江湖', next: 'leave_clan' }
    ]
  },

  try_breakthrough_jianghu: {
    scene: '洞府·闭关',
    text: ['你开始冲击境界瓶颈……'],
    onEnter: (p) => {
      if (p.rank >= REALMS.length) {
        p.flags.maxRank = true; return;
      }
      const need = REALMS[p.rank - 1].cap;
      if (p.exp < need) { p.flags.breakFail = true; p.flags.failReason='修为不足'; return; }
      const nextRank = p.rank + 1;
      if (nextRank >= 7) { p.flags.breakFail = true; p.flags.failReason='6转以上需寻找仙道机缘'; return; }
      const overflow = Math.min(0.25, (p.exp - need) / need * 0.25);
      let rate = 0.45 + overflow + (p.apertureLv - nextRank) * 0.08;
      if (hasGu(p,'spring_autumn')) rate += 0.2;
      if (hasGu(p,'five_element'))  rate += 0.15;
      if (hasGu(p,'destiny_star'))  rate += 0.25;
      if (p.flags.reborn) rate += 0.15;
      rate -= p.healthLevel * 0.08;
      rate -= (nextRank - 1) * 0.04;
      rate = Math.min(0.9, Math.max(0.15, rate));
      p.flags.breakRate = Math.floor(rate * 100);
      if (Math.random() < rate) {
        p.rank = nextRank; p.exp -= need;
        if (nextRank === 2) { p.flags.brokeRank2 = true; gainAchievement(p,'rank2'); }
        if (nextRank === 4) gainAchievement(p,'rank4');
        if (nextRank === 6) gainAchievement(p,'rank6');
        if (nextRank === 9) gainAchievement(p,'rank9');
        if (nextRank % 2 === 0 && p.apertureLv < 9) {
          p.apertureLv++;
          if (p.apertureLv >= 5) gainAchievement(p,'aperture_5');
        }
        p.hp = p.maxHp; p.mp = p.maxMp;
        p.flags.breakSuccess = true;
        recalcStats(p);
        p.hp = p.maxHp; p.mp = p.maxMp;
        if (Math.random() < 0.18) { addInjury(p, 10); p.flags.breakMinorInjury = true; }
      } else {
        p.flags.breakFail = true;
        const backlashRate = 0.28 + (nextRank - 2) * 0.05;
        if (Math.random() < backlashRate && p.rank > 1) {
          const severe = Math.random() < 0.28;
          if (severe) {
            p.rank--;
            p.exp = Math.floor(REALMS[p.rank-1].cap * 0.3);
            addInjury(p, 38);
            p.flags.failReason = '蛊虫反噬严重，根基受损，境界跌落！';
            p.flags.backlashSevere = true;
            recalcStats(p);
            p.hp = Math.floor(p.maxHp * 0.4);
          } else {
            addInjury(p, 22);
            p.flags.failReason = '蛊虫反噬，身负重伤，修为大损！';
            p.exp = Math.floor(p.exp * 0.65);
          }
        } else {
          p.flags.failReason = '功亏一篑，修为略有损耗';
          p.exp = Math.floor(p.exp * 0.8);
        }
      }
    },
    choices: [
      { text: '查看结果', next: 'breakthrough_jianghu_result' }
    ]
  },

  breakthrough_jianghu_result: {
    scene: '洞府·闭关',
    text: ['突破结束。'],
    choices: [
      { text: '继续闯荡江湖', next: 'leave_clan',
        effect: (p) => {
          if (p.flags.breakSuccess) { p.flags.breakSuccess = false;
            return `恭喜！你突破至 ${REALMS[p.rank-1].rank}转${REALMS[p.rank-1].name}！`; }
          if (p.flags.maxRank) { return '你已至九转天尊之境，无境可破。'; }
          const reason = p.flags.failReason || '';
          p.flags.breakFail = false;
          p.flags.failReason = undefined;
          if (reason) return `突破失败：${reason}`;
          return '突破失败，修为略有损耗，再接再厉。';
        } }
    ]
  },

  enter_beast_valley: {
    scene: '副本·兽谷',
    isDungeon: 'beast_valley',
    onExit: 'leave_clan'
  },

  enter_wolf_den: {
    scene: '副本·狐狼窝',
    isDungeon: 'wolf_thief',
    onExit: 'leave_clan'
  },

  // ====== 支线：护商 ======
  escort_merchant: {
    scene: '官道·遇盗处',
    text: [
      '你赶到事发地，只见数名山贼正围攻一支商队。',
      '商队首领是位老者，护着几口箱子，已是强弩之末。',
      '为首的山贼头领冷笑："又来个送死的蛊师！"'
    ],
    choices: [
      { text: '拔刀相助，击退山贼', next: 'battle_bandit_chief' },
      { text: '与山贼谈判分一杯羹', next: 'bandit_deal',
        effect: (p) => { p.flags.evil = (p.flags.evil||0)+1; } },
      { text: '袖手旁观，转身离去', next: 'leave_clan' }
    ]
  },

  battle_bandit_chief: {
    scene: '战斗',
    isBattle: true,
    enemy: 'bandit_chief',
    onWin: 'escort_win',
    onLose: 'escort_lose'
  },

  escort_win: {
    scene: '官道·商队',
    text: [
      '山贼头领伏诛，余党作鸟兽散。',
      '商队老者拱手相谢："多谢少侠相救！老朽无以为报，这是些许元石，并这只鹰眼蛊，还请收下。"',
      '"若少侠日后到南疆商会，可凭此信物得我商会庇护。"'
    ],
    onEnter: (p) => { p.primeval += 200; addGu(p,'eagle_eye'); p.flags.merchantFriend = true;
      p.exp += 100; p.flags.kills = (p.flags.kills||0)+1; p.flags.merchantDone = true; },
    choices: [
      { text: '收下谢礼，继续闯荡', next: 'leave_clan' }
    ]
  },

  escort_lose: {
    scene: '官道',
    text: ['你被山贼头领击败，商队也遭劫掠，你只能黯然离去。'],
    onEnter: (p) => { p.hp = 1; p.exp += 30; p.flags.merchantDone = true; },
    choices: [
      { text: '返回', next: 'leave_clan' }
    ]
  },

  bandit_deal: {
    scene: '官道',
    text: [
      '你与山贼头领分赃：商队的财物你分得一部分。',
      '此举虽获利甚快，却埋下恶名，正道蛊师将对你侧目。'
    ],
    onEnter: (p) => { p.primeval += 300; p.flags.evil = (p.flags.evil||0)+2; p.flags.merchantDone = true; },
    choices: [
      { text: '继续闯荡', next: 'leave_clan' }
    ]
  },

  // ====== 支线：盗墓 ======
  tomb_rumor: {
    scene: '荒野·古墓',
    text: [
      '你寻到一处荒野古墓，墓门半开。',
      '墓碑字迹模糊，仅可辨"上古蛊师之墓"几字。',
      '入内，正中石棺，四周刻有蛊纹。忽闻阴风阵阵——幽魂将军现身！'
    ],
    choices: [
      { text: '与幽魂将军一战', next: 'battle_ghost' },
      { text: '趁机取宝后逃离', next: 'tomb_grab',
        effect: (p) => { p.flags.reckless = true; } }
    ]
  },

  battle_ghost: {
    scene: '战斗',
    isBattle: true,
    enemy: 'ghost_general',
    onWin: 'tomb_win',
    onLose: 'tomb_lose'
  },

  tomb_win: {
    scene: '古墓·内室',
    text: [
      '幽魂将军消散，墓室重归寂静。',
      '石棺开启，内有一柄雷神锤、一只镜影蛊，及大量元石。',
      '你大获丰收！'
    ],
    onEnter: (p) => { addEquip(p,'thunder_hammer'); addGu(p,'mirror_image'); p.primeval += 800;
      p.exp += 500; p.flags.kills = (p.flags.kills||0)+1; p.flags.tombDone = true; },
    choices: [
      { text: '满载而归', next: 'leave_clan' }
    ]
  },

  tomb_grab: {
    scene: '古墓',
    text: ['你趁幽魂未至，抓起棺中一物便逃。'],
    onEnter: (p) => {
      const r = Math.random();
      if (r < 0.5) { addGu(p,'shadow_step'); p.primeval += 200; }
      else { p.hp = Math.max(1, p.hp - 200); }
      p.flags.tombDone = true;
    },
    choices: [
      { text: '逃离古墓', next: 'leave_clan',
        effect: (p) => {
          if (p.hp <= 1) return '你被墓中机关所伤，险些丧命，侥幸逃出。';
          return '你得手而归，暗自庆幸。';
        } }
    ]
  },

  tomb_lose: {
    scene: '古墓',
    text: ['幽魂将军太强，你重伤逃离古墓。'],
    onEnter: (p) => { p.hp = 1; p.exp += 100; p.flags.tombDone = true; },
    choices: [
      { text: '逃离', next: 'leave_clan' }
    ]
  },

  // ====== 支线：寻访名师 ======
  seek_master: {
    scene: '深山·草庐',
    text: [
      '你寻访多时，终在深山寻得一位隐居的老蛊师。',
      '老者须发皆白，目光深邃，看出你根骨不凡。',
      '"年轻人，我可授你一门蛊道心得，但需你答我一题。"',
      '老者问：蛊道之本，为何？'
    ],
    choices: [
      { text: '"蛊道之本，在于利己。"', next: 'master_selfish',
        effect: (p) => { p.flags.evil = (p.flags.evil||0)+1; } },
      { text: '"蛊道之本，在于利人。"', next: 'master_kind',
        effect: (p) => { p.flags.good = (p.flags.good||0)+1; } },
      { text: '"蛊道无本，唯心而已。"', next: 'master_zen',
        effect: (p) => { p.flags.wise = true; } }
    ]
  },

  master_selfish: {
    scene: '深山·草庐',
    text: [
      '老者摇头："利己之心，终成魔道。然你心志已定，我便传你一术。"',
      '他传授你"血剑蛊"炼制之法，并赠你一只血剑蛊。',
      '"好自为之。"'
    ],
    onEnter: (p) => { addGu(p,'blood_sword'); p.exp += 300; p.flags.masterSelfish = true; p.flags.masterDone = true; },
    choices: [
      { text: '拜别老者', next: 'leave_clan' }
    ]
  },

  master_kind: {
    scene: '深山·草庐',
    text: [
      '老者微笑："利人为先，方为正道。我传你玉莲蛊，助你济世。"',
      '他赠你一只玉莲蛊，并指点你福地"寒冰灵湖"的所在。'
    ],
    onEnter: (p) => { addGu(p,'jade_lotus'); p.exp += 300; p.flags.masterKind = true;
      p.flags.knowIceLake = true; p.flags.masterDone = true; },
    choices: [
      { text: '拜别老者', next: 'leave_clan' }
    ]
  },

  master_zen: {
    scene: '深山·草庐',
    text: [
      '老者大笑："好一个唯心而已！你悟性上佳，难得！"',
      '他不仅传你铁拳蛊，更授你一段心法，令你修为大进。',
      '"你我缘分一场，他日仙道再会。"'
    ],
    onEnter: (p) => { addGu(p,'iron_fist'); p.exp += 800; p.flags.masterZen = true; p.flags.masterDone = true; },
    choices: [
      { text: '拜别老者', next: 'leave_clan' }
    ]
  },

  market: {
    scene: '南疆·集市',
    text: [
      '集市熙攘，蛊师往来。',
      '你可在商铺购买蛊虫、装备、丹药，或出售多余之物。'
    ],
    choices: [
      { text: '进入商铺', next: '__shop__' },
      { text: '离开集市，继续闯荡', next: 'leave_clan' }
    ]
  },

  seek_blessing: {
    scene: '南疆',
    text: [
      '你四处打听，得知附近有几处福地：',
      '万兽林（2转可入）、毒瘴沼泽（3转可入）、雷霆峰（4转可入）、化龙池（5转可入）。',
      '更传闻，仙缘谷（6转）藏有仙蛊。'
    ],
    choices: [
      { text: '前往万兽林', next: 'enter_beast_forest' },
      { text: '前往毒瘴沼泽', next: 'enter_poison_marsh',
        condition: (p) => p.rank >= 3 },
      { text: '前往化龙池（蜕变仙蛊）', next: 'enter_dragon_pool',
        condition: (p) => p.rank >= 5,
        effect: () => '化龙池，传说的仙蛊蜕变之地。' },
      { text: '返回', next: 'leave_clan' }
    ]
  },

  enter_beast_forest: {
    scene: '福地·万兽林',
    isBlessing: 'beast_forest',
    onExit: 'leave_clan'
  },

  enter_poison_marsh: {
    scene: '福地·毒瘴沼泽',
    isBlessing: 'poison_marsh',
    onExit: 'leave_clan'
  },

  enter_dragon_pool: {
    scene: '福地·化龙池',
    isBlessing: 'dragon_pool',
    onExit: 'dragon_pool_after'
  },

  dragon_pool_after: {
    scene: '化龙池畔',
    text: [
      '化龙池畔，你感应到一股玄奥召唤。',
      '若你已集齐"龙血蛊"与"血剑蛊"，可于此尝试蜕变"春秋仙蛊"——',
      '此乃重踏仙道、逆天改命的关键！'
    ],
    choices: [
      { text: '尝试蜕变春秋仙蛊', next: 'try_spring_fusion',
        condition: (p) => hasGu(p,'dragon_blood') && hasGu(p,'blood_sword') },
      { text: '继续闯荡江湖', next: 'leave_clan' }
    ]
  },

  try_spring_fusion: {
    scene: '化龙池',
    text: [
      '你将龙血蛊与血剑蛊投入化龙池。',
      '池水沸腾，金光与血光交织！',
      '一声清越蝉鸣响彻云霄——春秋仙蛊，重现于世！',
      '前世记忆彻底复苏：你曾是九转蛊仙，今世，你要重回巅峰！'
    ],
    onEnter: (p) => {
      removeGu(p,'dragon_blood'); removeGu(p,'blood_sword');
      addGu(p,'spring_autumn');
      p.flags.gotSpringAutumn = true;
      p.flags.immortalPath = true;
      gainAchievement(p,'immortal_gu');
    },
    choices: [
      { text: '踏上仙道征途', next: 'immortal_path_start' }
    ]
  },

  // ====== 仙道征途 ======
  immortal_path_start: {
    scene: '仙道',
    text: [
      '你已踏入仙道门槛。',
      '前方之路：',
      '可往"血色平原"历练3转修为；',
      '可往"魔冢"挑战4转邪修；',
      '可往"仙人遗迹"探寻5转机缘；',
      '修为足够时，可冲击6转尊者，开启仙窍，进入"仙缘谷"寻觅更高仙蛊。',
      '传闻南疆有"千眼魔窟"，BOSS千眼魔君为害一方；更远方有"血海深渊"、"天道试炼"。'
    ],
    choices: [
      { text: '前往血色平原', next: 'enter_blood_plain',
        condition: (p) => p.rank >= 3 },
      { text: '前往魔冢', next: 'enter_demon_seal',
        condition: (p) => p.rank >= 4 },
      { text: '前往仙人遗迹', next: 'enter_immortal_relic',
        condition: (p) => p.rank >= 5 },
      { text: '前往千眼魔窟（BOSS）', next: 'enter_thousand_eye_cave',
        condition: (p) => p.rank >= 6 },
      { text: '前往血海深渊（BOSS）', next: 'enter_blood_sea',
        condition: (p) => p.rank >= 7 },
      { text: '前往天道试炼（终极BOSS）', next: 'enter_heaven_trial',
        condition: (p) => p.rank >= 9 },
      { text: '闭关冲击更高境界', next: 'meditate_breakthrough' },
      { text: '前往仙缘谷', next: 'enter_immortal_garden',
        condition: (p) => p.rank >= 6 },
      { text: '探查古战场奇遇', next: 'ancient_battlefield',
        condition: (p) => p.rank >= 4 && !p.flags.ancientBattlefieldDone },
      { text: '云游四方（随机奇遇）', next: 'random_wander' },
      { text: '闯荡江湖（回南疆）', next: 'leave_clan' }
    ]
  },

  enter_blood_plain: {
    scene: '副本·血色平原',
    isDungeon: 'blood_plain',
    onExit: 'immortal_path_start'
  },

  enter_demon_seal: {
    scene: '副本·魔冢',
    isDungeon: 'demon_seal',
    onExit: 'immortal_path_start'
  },

  enter_immortal_relic: {
    scene: '副本·仙人遗迹',
    isDungeon: 'immortal_relic',
    onExit: 'immortal_path_start'
  },

  enter_thousand_eye_cave: {
    scene: '副本·千眼魔窟',
    isDungeon: 'thousand_eye_cave',
    onExit: 'immortal_path_start'
  },

  enter_blood_sea: {
    scene: '副本·血海深渊',
    isDungeon: 'blood_sea',
    onExit: 'immortal_path_start'
  },

  enter_heaven_trial: {
    scene: '副本·天道试炼',
    isDungeon: 'heaven_trial',
    onExit: 'immortal_path_start'
  },

  // ====== 奇遇：古战场 ======
  ancient_battlefield: {
    scene: '奇遇·古战场',
    text: [
      '你踏入一处上古战场遗迹，煞气冲天。',
      '遍地残兵败甲，中央一座残破祭台，台上似有异宝闪烁。',
      '走近一看——竟是一只残存的"定仙游蛊"（7转仙蛊）！',
      '然而祭台四周，炎魔领主正在徘徊守护。'
    ],
    choices: [
      { text: '强取仙蛊，与炎魔一战', next: 'battle_flame_lord' },
      { text: '等待炎魔离去再取', next: 'battlefield_wait' },
      { text: '见好就收，搜刮外围', next: 'battlefield_scavenge' }
    ]
  },

  battle_flame_lord: {
    scene: '战斗',
    isBattle: true,
    enemy: 'flame_lord',
    onWin: 'battlefield_win',
    onLose: 'battlefield_lose'
  },

  battlefield_win: {
    scene: '奇遇·古战场',
    text: [
      '炎魔领主哀嚎倒地，化为灰烬。',
      '你登上祭台，定仙游蛊感应到你身上的仙缘，主动飞入空窍！',
      '此乃天大机缘，7转仙蛊到手。'
    ],
    onEnter: (p) => { addGu(p,'fixed_immortal'); p.exp += 2000; p.flags.ancientBattlefieldDone = true;
      p.flags.kills = (p.flags.kills||0)+1; },
    choices: [
      { text: '返回仙道征途', next: 'immortal_path_start' }
    ]
  },

  battlefield_wait: {
    scene: '奇遇·古战场',
    text: [
      '你隐匿气息，耐心等候。',
      '半日后炎魔领主果然离去，你悄然登上祭台取蛊。',
      '定仙游蛊虽有些残损，仍为你所用。'
    ],
    onEnter: (p) => { addGu(p,'fixed_immortal'); p.exp += 1000; p.flags.ancientBattlefieldDone = true; },
    choices: [
      { text: '返回仙道征途', next: 'immortal_path_start' }
    ]
  },

  battlefield_scavenge: {
    scene: '奇遇·古战场',
    text: [
      '你在外围搜刮，得到一些元石和一只血剑蛊。',
      '虽未得仙蛊，但胜在安稳。'
    ],
    onEnter: (p) => { addGu(p,'blood_sword'); p.primeval += 500; p.flags.ancientBattlefieldDone = true; },
    choices: [
      { text: '返回仙道征途', next: 'immortal_path_start' }
    ]
  },

  battlefield_lose: {
    scene: '奇遇·古战场',
    text: ['炎魔领主太强，你险些陨落，仓皇逃离战场。'],
    onEnter: (p) => { p.hp = 1; p.exp += 200; p.flags.ancientBattlefieldDone = true; },
    choices: [
      { text: '逃离战场', next: 'immortal_path_start' }
    ]
  },

  enter_immortal_garden: {
    scene: '福地·仙缘谷',
    isBlessing: 'immortal_garden',
    onExit: 'immortal_path_start'
  },

  meditate_breakthrough: {
    scene: '闭关',
    text: (p) => {
      const nextRank = p.rank + 1;
      const need = REALMS[p.rank]?.cap || 99999999;
      const overflow = Math.min(0.25, Math.max(0, (p.exp - need) / need * 0.25));
      let rate = 0.45 + overflow + (p.apertureLv - nextRank) * 0.08;
      if (hasGu(p,'spring_autumn')) rate += 0.2;
      if (hasGu(p,'five_element'))  rate += 0.15;
      if (hasGu(p,'destiny_star'))  rate += 0.25;
      if (p.flags.reborn) rate += 0.15;
      rate -= p.healthLevel * 0.08;
      rate -= (nextRank - 1) * 0.04;
      rate = Math.min(90, Math.max(15, Math.floor(rate * 100)));
      const hs = HEALTH_STATES[p.healthLevel] || HEALTH_STATES[0];
      const expProgress = Math.min(p.exp, need);
      return [
        '你寻一清净之地闭关。',
        `当前修为：${expProgress}/${need}（${p.exp >= need ? '✓ 已圆满，可突破' : '未圆满'}）`,
        `预计突破成功率：约 ${rate}%`,
        `健康状态：${hs.name}（${hs.desc}）`,
        '注意：突破失败可能遭到蛊虫反噬，轻则重伤，重则跌境！',
        '突破至6转及以上，需先渡过"天劫"方可成功。',
      ];
    },
    choices: [
      { text: '尝试突破当前境界', next: 'try_breakthrough' },
      { text: '提前渡天劫（仅6转以上突破需要）', next: 'heaven_tribulation',
        condition: (p) => p.rank >= 5 && !p.flags.tribulationPassed },
      { text: '继续历练', next: 'immortal_path_start' }
    ]
  },

  // ====== 天劫事件 ======
  heaven_tribulation: {
    scene: '天劫',
    text: [
      '你引动天地气机，九天之上雷云翻涌。',
      '天劫降临！这是对仙蛊师的考验，亦是机缘。',
      '渡劫成功，根基更稳，突破更易；失败则重伤，甚至陨落。'
    ],
    choices: [
      { text: '硬抗天劫（凭借肉身与蛊力）', next: 'tribulation_hard' },
      { text: '以仙蛊御劫（需装备仙蛊）', next: 'tribulation_immortal',
        condition: (p) => p.equippedGu.some(id => getGuData(id) && getGuData(id).immortal) },
      { text: '暂且退避，他日再渡', next: 'meditate_breakthrough' }
    ]
  },

  tribulation_hard: {
    scene: '天劫',
    text: ['你以肉身硬抗天雷……'],
    onEnter: (p) => {
      // 成功率与境界差、空窍、修为相关
      let rate = 0.4 + p.apertureLv * 0.04;
      if (p.flags.reborn) rate += 0.1;
      if (p.flags.wise) rate += 0.05;
      rate = Math.min(0.8, rate);
      if (Math.random() < rate) {
        p.flags.tribulationPassed = true;
        p.exp += 5000;
        p.flags.tribSuccess = true;
      } else {
        p.hp = 1;
        p.exp = Math.floor(p.exp * 0.7);
        p.flags.tribFail = true;
      }
    },
    choices: [
      { text: '查看渡劫结果', next: 'tribulation_result' }
    ]
  },

  tribulation_immortal: {
    scene: '天劫',
    text: ['你催动仙蛊，化作护身仙光，迎接天雷……'],
    onEnter: (p) => {
      // 仙蛊御劫，成功率更高
      let rate = 0.75 + p.apertureLv * 0.03;
      if (hasGu(p,'destiny_star')) rate += 0.15;
      if (hasGu(p,'spring_autumn')) rate += 0.1;
      rate = Math.min(0.98, rate);
      if (Math.random() < rate) {
        p.flags.tribulationPassed = true;
        p.exp += 8000;
        p.flags.tribSuccess = true;
      } else {
        p.hp = Math.max(1, Math.floor(p.maxHp * 0.3));
        p.exp = Math.floor(p.exp * 0.85);
        p.flags.tribFail = true;
      }
    },
    choices: [
      { text: '查看渡劫结果', next: 'tribulation_result' }
    ]
  },

  tribulation_result: {
    scene: '天劫',
    text: ['天雷散去，云开月明。'],
    choices: [
      { text: '继续', next: 'meditate_breakthrough',
        effect: (p) => {
          if (p.flags.tribSuccess) { p.flags.tribSuccess = false;
            return '渡劫成功！根基大固，此后突破6转以上将更为顺遂。'; }
          if (p.flags.tribFail) { p.flags.tribFail = false;
            return '渡劫失败，你重伤垂死，修为大损。需养伤后再战。'; }
          return '';
        } }
    ]
  },

  try_breakthrough: {
    scene: '闭关',
    text: ['你凝神聚气，冲击瓶颈……'],
    onEnter: (p) => {
      const nextRank = p.rank + 1;
      if (nextRank > 9) { p.flags.maxRank = true; return; }
      const need = REALMS[p.rank].cap;
      if (p.exp < need) { p.flags.breakFail = true; p.flags.failReason='修为不足'; return; }
      // 突破6转以上需先渡劫
      if (nextRank >= 6 && !p.flags.tribulationPassed) {
        p.flags.breakFail = true; p.flags.failReason='未渡天劫，无法突破6转以上'; return;
      }
      // 突破公式：基础45% + 修为溢出加成(最多+25%) + 空窍差 + 仙蛊加成 + 重生加成 - 伤势惩罚
      const overflow = Math.min(0.25, (p.exp - need) / need * 0.25);
      let rate = 0.45 + overflow + (p.apertureLv - nextRank) * 0.08;
      // 仙蛊加成
      if (hasGu(p,'spring_autumn')) rate += 0.2;
      if (hasGu(p,'five_element'))  rate += 0.15;
      if (hasGu(p,'destiny_star'))  rate += 0.25;
      if (p.flags.reborn) rate += 0.15;
      // 伤势惩罚
      rate -= p.healthLevel * 0.08;
      // 越高境界越难
      rate -= (nextRank - 1) * 0.04;
      rate = Math.min(0.9, Math.max(0.15, rate));
      p.flags.breakRate = Math.floor(rate * 100);
      const roll = Math.random();
      if (roll < rate) {
        p.rank = nextRank; p.exp -= need;
        if (nextRank === 4) gainAchievement(p,'rank4');
        if (nextRank === 6) gainAchievement(p,'rank6');
        if (nextRank === 9) gainAchievement(p,'rank9');
        // 每2境界空窍可升级
        if (nextRank % 2 === 0 && p.apertureLv < 9) {
          p.apertureLv++;
          if (p.apertureLv >= 5) gainAchievement(p,'aperture_5');
        }
        // 突破回满气血真元
        p.hp = p.maxHp; p.mp = p.maxMp;
        p.flags.breakSuccess = true;
        // 突破后需重新渡劫（下次6转以上突破）
        if (nextRank >= 6) p.flags.tribulationPassed = false;
        recalcStats(p);
        p.hp = p.maxHp; p.mp = p.maxMp;
        // 突破成功仍可能轻伤
        if (Math.random() < 0.2) {
          addInjury(p, 10);
          p.flags.breakMinorInjury = true;
        }
      } else {
        p.flags.breakFail = true;
        // 失败时的反噬判定
        const backlashRate = 0.3 + (nextRank - 2) * 0.05;
        if (Math.random() < backlashRate && p.rank > 1) {
          // 蛊虫反噬
          const backlashSevere = Math.random() < 0.3;
          if (backlashSevere) {
            // 严重反噬：跌境
            p.rank--;
            p.exp = Math.floor(REALMS[p.rank-1].cap * 0.3);
            addInjury(p, 40);
            p.flags.failReason = '蛊虫反噬严重，根基受损，境界跌落！';
            p.flags.backlashSevere = true;
            recalcStats(p);
            p.hp = Math.floor(p.maxHp * 0.4);
          } else {
            // 轻微反噬：重伤
            addInjury(p, 25);
            p.flags.failReason = '蛊虫反噬，身负重伤，修为大损！';
            p.exp = Math.floor(p.exp * 0.65);
          }
        } else {
          p.flags.failReason = '功亏一篑，修为略有损耗';
          p.exp = Math.floor(p.exp * 0.8);
        }
      }
    },
    choices: [
      { text: '查看结果', next: 'breakthrough_result' }
    ]
  },

  breakthrough_result: {
    scene: '闭关',
    text: ['突破结束。'],
    onEnter: (p) => {},
    choices: [
      { text: '继续前行', next: 'path_continue',
        effect: (p) => {
          if (p.flags.breakSuccess) { p.flags.breakSuccess = false;
            return `恭喜！你突破至 ${REALMS[p.rank-1].rank}转${REALMS[p.rank-1].name}！`; }
          if (p.flags.maxRank) { return '你已至九转天尊之境，无境可破。'; }
          const reason = p.flags.failReason || '';
          p.flags.breakFail = false;
          p.flags.failReason = undefined;
          if (reason) return `突破失败：${reason}`;
          return '突破失败，修为略有损耗，再接再厉。';
        } }
    ]
  },

  path_continue: {
    scene: '抉择',
    text: ['前路漫漫，何去何从？'],
    choices: [
      { text: '继续仙道征途', next: 'immortal_path_start',
        condition: (p) => p.flags.immortalPath },
      { text: '闯荡江湖', next: 'leave_clan',
        condition: (p) => !p.flags.immortalPath },
      { text: '冲击九转天尊，问鼎结局', next: 'final_path',
        condition: (p) => p.rank >= 7 }
    ]
  },

  // ====== 随机闯荡 ======
  random_wander: {
    scene: '江湖',
    text: ['你漫无目的地游荡在江湖之中，不知前路将遇何事……'],
    onEnter: (p) => {
      const ev = getRandomEvent(p);
      if (!ev) { p.flags.randomEvent = null; return; }
      p.flags.randomEvent = ev;
      if (ev.type !== 'combat') {
        const rewardLogs = applyEventReward(p, ev.reward || {});
        p.flags.randomRewardLogs = rewardLogs;
      }
    },
    choices: [
      { text: '继续前行', next: 'random_result' }
    ]
  },

  random_result: {
    scene: '江湖',
    text: (p) => {
      const ev = p.flags.randomEvent;
      if (!ev) return ['什么也没发生，你继续上路。'];
      const texts = [...ev.text];
      if (ev.type !== 'combat' && p.flags.randomRewardLogs && p.flags.randomRewardLogs.length) {
        texts.push('【收获】' + p.flags.randomRewardLogs.join('，'));
      }
      return texts;
    },
    choices: (p) => {
      const ev = p.flags.randomEvent;
      if (!ev) return [{ text: '继续', next: 'leave_clan' }];
      if (ev.type === 'combat') {
        return [
          { text: `应战！（${getEnemyData(ev.enemy)?.name || '敌人'}）`, next: 'random_battle' },
          { text: '设法避开', next: 'random_avoid' }
        ];
      }
      return [
        { text: '继续闯荡', next: 'random_wander' },
        { text: '返回', next: p.rank >= 6 ? 'immortal_path_start' : 'leave_clan' }
      ];
    }
  },

  random_battle: {
    scene: '战斗·遭遇',
    isBattle: true,
    getEnemy: (p) => p.flags.randomEvent?.enemy || 'wild_boar',
    onWin: 'random_win',
    onLose: 'random_lose'
  },

  random_win: {
    scene: '江湖',
    text: ['你击败了敌人！'],
    onEnter: (p) => {
      const ev = p.flags.randomEvent;
      if (ev && ev.reward) {
        const logs = applyEventReward(p, ev.reward);
        p.flags.randomWinLogs = logs;
      }
    },
    choices: [
      { text: '继续闯荡', next: 'random_wander',
        effect: (p) => {
          const logs = p.flags.randomWinLogs;
          delete p.flags.randomWinLogs;
          delete p.flags.randomEvent;
          if (logs && logs.length) return '收获：' + logs.join('，');
          return '';
        } },
      { text: '返回休整', next: 'leave_clan',
        effect: (p) => { delete p.flags.randomEvent; delete p.flags.randomWinLogs; } }
    ]
  },

  random_lose: {
    scene: '江湖',
    text: ['你不敌对手，狼狈逃走。'],
    onEnter: (p) => { delete p.flags.randomEvent; },
    choices: [
      { text: '继续上路', next: 'leave_clan',
        effect: (p) => { p.hp = Math.max(1, Math.floor(p.maxHp * 0.3)); return '你重伤之余，勉强恢复了些许气力。'; } }
    ]
  },

  random_avoid: {
    scene: '江湖',
    text: ['你小心翼翼地绕开了……'],
    onEnter: (p) => {
      const success = Math.random() < 0.6 + (p.dodge || 0) / 100;
      p.flags.avoidSuccess = success;
      if (!success) {
        const ev = p.flags.randomEvent;
        if (ev && ev.reward) {
          p.exp = Math.max(0, p.exp - 50);
        }
      }
      delete p.flags.randomEvent;
    },
    choices: [
      { text: '继续', next: 'leave_clan',
        effect: (p) => {
          const ok = p.flags.avoidSuccess;
          delete p.flags.avoidSuccess;
          return ok ? '成功避开了危险。' : '被发现了！你仓促逃走，损失了一些修为。';
        } }
    ]
  },

  // ====== 终局抉择 ======
  final_path: {
    scene: '天命',
    text: [
      '你已立于蛊道之巅的门槛。',
      '九转天尊，蛊道至尊。然而天尊之路，需做最后抉择：',
      '一为"霸道"——以力证道，扫平天下，成就万世霸业；',
      '二为"仙道"——超然物外，探寻蛊道本源，飞升仙界；',
      '三为"人道"——心怀苍生，建立蛊道新序，惠泽万民；',
      '四为"隐道"——功成身退，隐于山林，归于平淡。'
    ],
    choices: [
      { text: '霸道·扫平天下', next: 'END_domination',
        condition: (p) => p.rank >= 8 },
      { text: '仙道·飞升仙界', next: 'END_ascension',
        condition: (p) => p.rank >= 8 && p.flags.gotSpringAutumn },
      { text: '人道·蛊道新序', next: 'END_sage',
        condition: (p) => p.rank >= 8 && (p.flags.helpedFang || p.flags.qinAlly) },
      { text: '隐道·归隐山林', next: 'END_hermit',
        condition: (p) => p.rank >= 8 },
      { text: '尚未具备条件，继续修炼', next: 'immortal_path_start' }
    ]
  },

  // ====== 多结局 ======
  END_domination: {
    scene: '结局·霸道', isEnding: true, endingId: 'domination',
    text: [
      '【结局：霸道天尊】',
      '你以无上蛊力横扫八荒，建立蛊道霸朝。',
      '万族臣服，百家噤声。你的名字，成为这个时代的代名词。',
      '然而，高处不胜寒。王座之上，唯你孤身一人。',
      '——这是权倾天下的代价。'
    ]
  },
  END_ascension: {
    scene: '结局·仙道', isEnding: true, endingId: 'ascension',
    text: [
      '【结局：飞升仙界】',
      '春秋仙蛊助你逆天改命，九转圆满。',
      '天门大开，仙音缭绕。你舍此界肉身，飞升仙界。',
      '前世的遗憾，今世终于圆满。',
      '——蛊道之巅，方为起点。'
    ]
  },
  END_sage: {
    scene: '结局·人道', isEnding: true, endingId: 'sage',
    text: [
      '【结局：万世圣师】',
      '你没有选择霸权或飞升，而是立于人间，开创蛊道新学。',
      '古月琴、古月方正……曾经的敌友皆成门下。',
      '你的名字，化作万千后辈口中的"圣师"。',
      '——蛊道，本为利人。'
    ]
  },
  END_hermit: {
    scene: '结局·隐道', isEnding: true, endingId: 'hermit',
    text: [
      '【结局：归隐山林】',
      '九转之巅，你却选择放下。',
      '回到青提山下，结庐而居。',
      '春种秋收，与蛊虫为伴，与月华为友。',
      '——最大的力量，是懂得放下。'
    ]
  },

  // 失败结局
  END_dead: {
    scene: '结局·陨落', isEnding: true, endingId: 'dead',
    text: [
      '【结局：蛊道陨落】',
      '你的尸骨长眠于荒野。',
      '蛊师世界残酷如此，弱肉强食，自古皆然。',
      '但你的故事，或许会在某个少年心中，燃起一缕火光……',
      '——（可重新开始，再走一遭蛊道）'
    ]
  },

  // ====== 五大区域地图入口 ======
  region_map: {
    scene: '天下格局',
    text: ['你站在山巅，俯瞰天下五大区域。', '南疆毒瘴弥漫，北原苍茫辽阔，中州繁华鼎盛，东海浩渺无际，西漠黄沙漫天。', '每片区域都有不同的机缘与凶险，你要前往何处？'],
    choices: [
      { text: '前往南疆·十万大山', next: 'nanjiang_entry' },
      { text: '前往北原·苍茫草原', next: 'beiyuan_entry' },
      { text: '前往中州·蛊师圣地', next: 'zhongzhou_entry' },
      { text: '前往东海·蓬莱仙岛', next: 'donghai_entry' },
      { text: '前往西漠·佛门遗迹', next: 'ximo_entry' },
      { text: '返回', next: 'meditate' }
    ]
  },

  // ====== 南疆区域 ======
  nanjiang_entry: {
    scene: '南疆·十万大山',
    text: ['南疆十万大山，毒瘴弥漫，蛊兽横行。', '传闻此地深处有上古蛊师遗迹，亦有大能坐化之所。', '此地适合3转以上蛊师探索。'],
    onEnter: (p) => { if(!p.flags.nanjiangVisited) { p.flags.nanjiangVisited = true; } },
    choices: [
      { text: '深入十万大山探险', next: 'nanjiang_explore' },
      { text: '前往荡魂山秘境', next: 'danghun_mountain', effect: (p) => { if(p.rank < 4) return '修为不足，荡魂山需4转方可进入'; return null; } },
      { text: '寻找当地蛊师交易', next: 'nanjiang_trade' },
      { text: '返回地图', next: 'region_map' }
    ]
  },
  nanjiang_explore: {
    scene: '南疆·深山',
    text: ['你深入十万大山，四周毒气弥漫，不时传来蛊兽嘶吼。'],
    choices: [
      { text: '继续探索（可能遭遇战斗）', next: 'nanjiang_battle', effect: (p) => { p.flags.nanjiangExploring = true; return '你小心翼翼地深入山中...'; } },
      { text: '采药（消耗时间）', next: 'nanjiang_herb' },
      { text: '返回', next: 'nanjiang_entry' }
    ]
  },
  nanjiang_battle: {
    scene: '南疆·遭遇',
    isBattle: true,
    getEnemy: (p) => p.rank >= 5 ? 'ancient_beast' : p.rank >= 3 ? 'poison_snake' : 'wolf',
    onWin: 'nanjiang_victory',
    onLose: 'nanjiang_entry'
  },
  nanjiang_victory: {
    scene: '南疆·战后',
    text: ['你击败了遭遇的蛊兽，在附近发现了一些资源。'],
    choices: [
      { text: '继续探索', next: 'nanjiang_explore' },
      { text: '返回入口', next: 'nanjiang_entry' }
    ]
  },
  nanjiang_herb: {
    scene: '南疆·采药',
    text: ['你在山中寻得几株灵药。'],
    onEnter: (p) => { p.exp += 50; },
    choices: [{ text: '继续', next: 'nanjiang_explore' }]
  },
  nanjiang_trade: {
    scene: '南疆·蛊师集市',
    text: ['南疆蛊师集市上，各种蛊虫和材料琳琅满目。'],
    choices: [
      { text: '进入商店', next: '__shop__' },
      { text: '返回', next: 'nanjiang_entry' }
    ]
  },

  // ====== 北原区域 ======
  beiyuan_entry: {
    scene: '北原·苍茫草原',
    text: ['北原草原辽阔无边，马匪横行，亦有游牧蛊师部落。', '此地盛产风属性、兽属性蛊虫。'],
    choices: [
      { text: '探索草原', next: 'beiyuan_explore' },
      { text: '寻找游牧部落', next: 'beiyuan_tribe' },
      { text: '返回地图', next: 'region_map' }
    ]
  },
  beiyuan_explore: {
    scene: '北原·草原',
    text: ['你策马驰骋在草原上，远处似有烟尘升起。'],
    choices: [
      { text: '前往查看', next: 'beiyuan_battle' },
      { text: '绕道而行', next: 'beiyuan_entry' }
    ]
  },
  beiyuan_battle: {
    scene: '北原·遭遇',
    isBattle: true,
    getEnemy: (p) => p.rank >= 4 ? 'bandit_chief' : 'fox_thief',
    onWin: 'beiyuan_victory',
    onLose: 'beiyuan_entry'
  },
  beiyuan_victory: {
    scene: '北原·战后',
    text: ['你击退了来犯之敌，缴获了一些物资。'],
    choices: [
      { text: '继续探索', next: 'beiyuan_explore' },
      { text: '返回入口', next: 'beiyuan_entry' }
    ]
  },
  beiyuan_tribe: {
    scene: '北原·游牧部落',
    text: ['你来到一个游牧蛊师部落，部落长老热情地接待了你。', '"远方的客人，可愿与我部切磋蛊道？"'],
    choices: [
      { text: '切磋蛊道（获得修为）', next: 'beiyuan_entry', effect: (p) => { p.exp += 100; return '你与部落蛊师切磋，修为精进。'; } },
      { text: '交易', next: '__shop__' },
      { text: '离开', next: 'beiyuan_entry' }
    ]
  },

  // ====== 中州区域 ======
  zhongzhou_entry: {
    scene: '中州·蛊师圣地',
    text: ['中州乃天下蛊师汇聚之地，蛊师大会定期在此召开。', '此处有最完备的商铺和副本，是蛊师修炼的绝佳之地。'],
    choices: [
      { text: '逛集市', next: '__shop__' },
      { text: '挑战副本', next: 'zhongzhou_dungeon' },
      { text: '探索福地', next: 'zhongzhou_blessing' },
      { text: '返回地图', next: 'region_map' }
    ]
  },
  zhongzhou_dungeon: {
    scene: '中州·副本区',
    text: ['中州副本区，各种难度的副本应有尽有。'],
    choices: [
      { text: '查看副本列表', next: 'dungeon_list' },
      { text: '返回', next: 'zhongzhou_entry' }
    ]
  },
  zhongzhou_blessing: {
    scene: '中州·福地区',
    text: ['中州福地区，各种福地可供探索。'],
    choices: [
      { text: '查看福地列表', next: 'blessing_list' },
      { text: '返回', next: 'zhongzhou_entry' }
    ]
  },

  // ====== 东海区域 ======
  donghai_entry: {
    scene: '东海·蓬莱仙岛',
    text: ['东海浩渺无际，传说有蓬莱仙岛隐于云雾之中。', '此处水属性蛊虫丰富，亦有海中秘境。'],
    choices: [
      { text: '出海探索', next: 'donghai_explore' },
      { text: '前往逆流河秘境', next: 'niliu_river' },
      { text: '返回地图', next: 'region_map' }
    ]
  },
  donghai_explore: {
    scene: '东海·海面',
    text: ['你乘舟出海，海风拂面，偶有水蛊跃出水面。'],
    choices: [
      { text: '潜入海底探索', next: 'donghai_battle' },
      { text: '返回岸边', next: 'donghai_entry' }
    ]
  },
  donghai_battle: {
    scene: '东海·海底',
    isBattle: true,
    getEnemy: (p) => p.rank >= 5 ? 'ancient_beast' : 'desert_scorpion',
    onWin: 'donghai_victory',
    onLose: 'donghai_entry'
  },
  donghai_victory: {
    scene: '东海·海底',
    text: ['你在海底击败了蛊兽，发现了一个藏宝箱。'],
    choices: [
      { text: '继续探索', next: 'donghai_explore' },
      { text: '返回', next: 'donghai_entry' }
    ]
  },

  // ====== 西漠区域 ======
  ximo_entry: {
    scene: '西漠·佛门遗迹',
    text: ['西漠黄沙漫天，传说有上古佛门蛊师遗迹。', '此地火属性、光属性蛊虫较多，亦有不少上古传承。'],
    choices: [
      { text: '深入沙漠', next: 'ximo_explore' },
      { text: '寻找遗迹', next: 'ximo_ruins' },
      { text: '返回地图', next: 'region_map' }
    ]
  },
  ximo_explore: {
    scene: '西漠·沙漠',
    text: ['你在黄沙中跋涉，烈日当空，偶见蜃楼幻影。'],
    choices: [
      { text: '继续探索', next: 'ximo_battle' },
      { text: '返回', next: 'ximo_entry' }
    ]
  },
  ximo_battle: {
    scene: '西漠·遭遇',
    isBattle: true,
    getEnemy: (p) => p.rank >= 5 ? 'flame_lord' : 'desert_scorpion',
    onWin: 'ximo_victory',
    onLose: 'ximo_entry'
  },
  ximo_victory: {
    scene: '西漠·战后',
    text: ['你击败了沙漠中的蛊兽，在沙下发现了一些资源。'],
    choices: [
      { text: '继续探索', next: 'ximo_explore' },
      { text: '返回', next: 'ximo_entry' }
    ]
  },
  ximo_ruins: {
    scene: '西漠·佛门遗迹',
    text: ['你发现了一处佛门蛊师遗迹，石壁上刻有古老的蛊道铭文。', '凝视良久，似有所悟。'],
    onEnter: (p) => { p.exp += 300; },
    choices: [{ text: '离开', next: 'ximo_entry' }]
  },

  // ====== 荡魂山秘境 ======
  danghun_mountain: {
    scene: '荡魂山·秘境',
    text: ['荡魂山，南疆第一秘境。山中魂力浓郁，可助蛊师淬炼魂道。', '传闻山巅有上古魂道传承，但守护者极为强大。', '（需4转以上修为）'],
    choices: [
      { text: '攀登荡魂山', next: 'danghun_climb', effect: (p) => { if(p.rank < 4) return '修为不足，无法进入荡魂山'; p.flags.danghunClimbing = true; return null; } },
      { text: '返回南疆', next: 'nanjiang_entry' }
    ]
  },
  danghun_climb: {
    scene: '荡魂山·山路',
    text: ['你开始攀登荡魂山，越往上魂力越浓，精神开始出现幻象。'],
    choices: [
      { text: '继续攀登', next: 'danghun_battle' },
      { text: '原地修炼（魂道感悟）', next: 'danghun_meditate' },
      { text: '下山', next: 'danghun_mountain' }
    ]
  },
  danghun_battle: {
    scene: '荡魂山·守护者',
    isBattle: true,
    getEnemy: (p) => p.rank >= 6 ? 'ghost_general' : 'demon_cult',
    onWin: 'danghun_summit',
    onLose: 'danghun_mountain'
  },
  danghun_meditate: {
    scene: '荡魂山·修炼',
    text: ['你在魂力浓郁处修炼，感悟魂道之力。'],
    onEnter: (p) => { p.exp += 500; },
    choices: [{ text: '继续攀登', next: 'danghun_battle' }, { text: '下山', next: 'danghun_mountain' }]
  },
  danghun_summit: {
    scene: '荡魂山·山巅',
    text: ['你登上荡魂山顶峰！此处魂力如海，一座古老石碑矗立其上。', '碑上刻有魂道至高奥义，你凝神参悟...'],
    onEnter: (p) => { p.exp += 2000; if(!p.flags.danghunClear) { p.flags.danghunClear = true; } },
    choices: [
      { text: '参悟石碑', next: 'danghun_mountain', effect: (p) => { p.exp += 1000; return '你参悟石碑，修为大涨！'; } },
      { text: '下山', next: 'danghun_mountain' }
    ]
  },

  // ====== 逆流河秘境 ======
  niliu_river: {
    scene: '逆流河·秘境',
    text: ['逆流河，东海秘境。河水逆流而上，蕴含时光之力。', '传闻逆流河底有时光蛊的残韵，可助蛊师感悟时光大道。', '（需5转以上修为）'],
    choices: [
      { text: '逆流而上', next: 'niliu_upstream', effect: (p) => { if(p.rank < 5) return '修为不足，无法进入逆流河'; return null; } },
      { text: '返回东海', next: 'donghai_entry' }
    ]
  },
  niliu_upstream: {
    scene: '逆流河·河道',
    text: ['你踏入逆流河，河水逆流，时光仿佛在此扭曲。', '每走一步，都仿佛经历了一年光阴。'],
    choices: [
      { text: '继续逆流', next: 'niliu_battle' },
      { text: '感悟时光', next: 'niliu_meditate' },
      { text: '返回', next: 'niliu_river' }
    ]
  },
  niliu_battle: {
    scene: '逆流河·河底',
    isBattle: true,
    getEnemy: (p) => p.rank >= 7 ? 'immortal_guard' : 'ghost_general',
    onWin: 'niliu_bottom',
    onLose: 'niliu_river'
  },
  niliu_meditate: {
    scene: '逆流河·感悟',
    text: ['你在逆流河中感悟时光之力，修为缓慢增长。'],
    onEnter: (p) => { p.exp += 800; },
    choices: [{ text: '继续逆流', next: 'niliu_battle' }, { text: '返回', next: 'niliu_river' }]
  },
  niliu_bottom: {
    scene: '逆流河·河底',
    text: ['你抵达逆流河底！此处时光几乎静止。', '一缕金色残韵飘浮其中——这是时光蛊的残留之力！'],
    onEnter: (p) => { p.exp += 3000; if(!p.flags.niliuClear) { p.flags.niliuClear = true; } },
    choices: [
      { text: '吸收时光残韵', next: 'niliu_river', effect: (p) => { p.exp += 2000; return '你吸收时光残韵，修为暴涨！'; } },
      { text: '离开', next: 'niliu_river' }
    ]
  },

  // ====== 古月家族支线 ======
  guyue_branch: {
    scene: '古月山寨·家族',
    text: ['你回到古月山寨，族长古月博沙召见了你。', '"方源，你已成长至此，是时候了解古月一族的秘密了..."', '"我族先祖曾是蛊仙，留下了一处秘藏，但需要古月血脉方可开启。"'],
    choices: [
      { text: '前往古月秘藏', next: 'guyue_secret', effect: (p) => { if(p.rank < 3) return '修为不足，需3转方可探索秘藏'; return null; } },
      { text: '询问家族历史', next: 'guyue_history' },
      { text: '离开', next: 'meditate' }
    ]
  },
  guyue_history: {
    scene: '古月山寨·祠堂',
    text: ['族长带你来到祠堂，指着先祖画像说道：', '"古月先祖曾是八转蛊仙，以月光蛊起家，终成一代宗师。"', '"但他晚年遭遇大敌，陨落前将毕生修为封入秘藏之中。"'],
    choices: [{ text: '前往秘藏', next: 'guyue_secret' }, { text: '返回', next: 'guyue_branch' }]
  },
  guyue_secret: {
    scene: '古月秘藏',
    text: ['你来到古月山寨后山的秘藏入口，以血脉之力打开了封印。', '里面是一个小型洞府，中央放着一只玉盒。'],
    choices: [
      { text: '打开玉盒', next: 'guyue_reward' },
      { text: '谨慎检查', next: 'guyue_check' }
    ]
  },
  guyue_check: {
    scene: '古月秘藏',
    text: ['你仔细检查四周，发现玉盒上有一层温和的蛊力护罩，并无陷阱。'],
    choices: [{ text: '打开玉盒', next: 'guyue_reward' }]
  },
  guyue_reward: {
    scene: '古月秘藏',
    text: ['玉盒打开，里面是一只月光蛊（已进化为月刃蛊）和一枚培元丹！', '先祖的残音回荡："后辈，望你将古月一族发扬光大..."'],
    onEnter: (p) => {
      if(!p.flags.guyueReward) {
        p.flags.guyueReward = true;
        if(!hasGu(p, 'moon_blade')) addGu(p, 'moon_blade');
        p.items.exp_pill = (p.items.exp_pill||0) + 1;
      }
    },
    choices: [{ text: '离开秘藏', next: 'guyue_branch' }]
  },

  // ====== 修炼节点 ======
  meditate: {
    scene: '静修',
    text: [(p) => {
      const realm = REALMS[p.rank-1];
      const expCap = realm.cap;
      if (p.exp >= expCap) return `你的修为已达 ${p.rank}转·${realm.name} 的极限（${Math.floor(p.exp)}/${expCap}），可以尝试突破！`;
      return `你静心修炼，积累修为。当前修为：${Math.floor(p.exp)}/${expCap}（${p.rank}转·${realm.name}）`;
    }],
    choices: [
      { text: '打坐修炼（+修为）', next: 'meditate_train' },
      { text: '尝试突破境界', next: 'meditate_breakthrough' },
      { text: '外出游历', next: 'region_map' },
      { text: '返回古月山寨', next: 'guyue_branch' },
      { text: '查看状态', next: 'meditate' }
    ]
  },
  meditate_train: {
    scene: '修炼',
    text: ['你盘膝而坐，引导蛊力流转，修为缓缓增长。'],
    onEnter: (p) => {
      const gain = Math.floor(20 + p.rank * 15);
      p.exp += gain;
      p.log = p.log || [];
      p.log.unshift({ t: `修炼获得修为 ${gain}`, time: Date.now() });
    },
    choices: [{ text: '继续', next: 'meditate' }]
  },
  meditate_breakthrough: {
    scene: '突破',
    text: [(p) => {
      const realm = REALMS[p.rank-1];
      const expCap = realm.cap;
      if (p.exp < expCap) return `修为不足，需 ${expCap} 修为方可突破（当前 ${Math.floor(p.exp)}）。`;
      if (p.rank >= 9) return '你已是九转天尊，无法再突破！';
      const nextRealm = REALMS[p.rank];
      return `你凝聚全身蛊力，向 ${p.rank+1}转·${nextRealm.name} 发起冲击！`;
    }],
    choices: [
      { text: '强行突破', next: 'meditate_bt_result' },
      { text: '再等等', next: 'meditate' }
    ]
  },
  meditate_bt_result: {
    scene: '突破',
    text: [],
    onEnter: (p) => {
      const realm = REALMS[p.rank-1];
      const expCap = realm.cap;
      if (p.exp < expCap) { p._btMsg = '修为不足，无法突破！'; return; }
      if (p.rank >= 9) { p._btMsg = '已达九转之巅！'; return; }
      let rate = 0.7;
      if (p.flags.reborn) rate += 0.1;
      if (p.apertureLv >= 5) rate += 0.05;
      if (p.rank >= 6) rate -= 0.2;
      if (p.rank >= 8) rate -= 0.2;
      rate = Math.max(0.2, rate);
      if (Math.random() < rate) {
        p.exp -= expCap;
        p.rank++;
        recalcStats(p);
        p.hp = p.maxHp; p.mp = p.maxMp;
        const nr = REALMS[p.rank-1];
        p._btMsg = `突破成功！你已晋升 ${p.rank}转·${nr.name}！`;
        p.log = p.log || [];
        p.log.unshift({ t: `突破至 ${p.rank}转·${nr.name}`, time: Date.now() });
        if (p.rank >= 2) gainAchievement(p, 'rank2');
        if (p.rank >= 4) gainAchievement(p, 'rank4');
        if (p.rank >= 6) gainAchievement(p, 'rank6');
        if (p.rank >= 9) gainAchievement(p, 'rank9');
      } else {
        p.exp = Math.floor(expCap * 0.5);
        p._btMsg = '突破失败！修为倒退，需重新积累...';
        if (Math.random() < 0.3 && p.rank > 1) {
          p.rank--;
          recalcStats(p);
          p._btMsg += ' 蛊力反噬，境界跌落！';
        }
      }
    },
    choices: [
      { text: '继续', next: 'meditate', effect: (p) => p._btMsg || '未知结果' }
    ]
  }
};

// 检查选项是否可选
function choiceAvailable(p, choice) {
  if (!choice.condition) return true;
  return choice.condition(p);
}
