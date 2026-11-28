// ====== 蛊真人 MUD - 游戏引擎 ======

// ---------- 工具 ----------
function rng(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function uid() { return Math.random().toString(36).slice(2, 9); }

function getGuData(id) { return GU_DATABASE.find(g => g.id === id); }
function getEquipData(id) { return EQUIP_DATABASE.find(e => e.id === id); }
function getEnemyData(id) { return ENEMIES.find(e => e.id === id); }
function getDungeonData(id) { return DUNGEONS.find(d => d.id === id); }
function getBlessingData(id) { return BLESSING_LANDS.find(b => b.id === id); }
function getRegionData(id) { return WORLD_REGIONS.find(r => r.id === id); }
function getShopItem(id) { return SHOP_ITEMS.find(s => s.id === id); }

// ---------- 玩家状态 ----------
function createPlayer(name) {
  return {
    name: name || '方源',
    rank: 1,            // 1-9 转
    exp: 0,             // 当前修为
    apertureLv: 1,      // 空窍等级 1-9
    primeval: 50,       // 元石（货币）
    hp: 100, maxHp: 100,
    mp: 50,  maxMp: 50,
    atk: 10, def: 5, spd: 10, crit: 5, dodge: 5,
    injury: 0,          // 伤势值 0-100，越高越重
    healthLevel: 0,     // 健康等级 0-4
    // 寿元系统
    lifespan: 300,      // 当前寿元
    maxLifespan: 300,   // 最大寿元
    // 道痕系统
    daoMarks: {},       // {force:0, qi:0, blood:0, soul:0, poison:0, illusion:0, time:0, space:0}
    // 蛊虫与装备
    guBag: [],          // 背包中的蛊虫 id 列表
    equippedGu: [],     // 已装备蛊虫 id 列表
    guDurability: {},   // 蛊虫耐久度 {guId: 100}
    equipBag: [],       // 背包装备 [{id, uid}]
    equipped: { weapon:null, armor:null, accessory:null },
    items: { hp_potion:0, mp_potion:0, exp_pill:0, big_hp_potion:0, big_mp_potion:0, aperture_pill:0, healing_pill:0 },
    // 材料背包
    materials: {},      // {materialId: count}
    // 炼蛊系统
    refineQueue: [],    // 炼蛊队列
    // 洞府系统
    caveLv: 0,          // 洞府等级
    caveFields: [],     // 灵田 [{type, lastCollect}]
    caveMines: [],      // 矿脉 [{type, lastCollect}]
    caveServants: [],   // 仆从 [servantId]
    // 杀招搭配预设
    killmovePresets: [],// [{name, guIds:[]}]
    // 世界频道
    worldMessages: [],  // 世界频道消息缓存
    // 成就与统计
    achievements: [],
    discoveredGu: [],   // 已发现蛊虫（图鉴）
    stats: { kills:0, dungeonClears:0, blessingExplores:0, fusions:0, killMoves:0, refines:0 },
    // 剧情状态
    storyNode: 'start',
    flags: {},
    log: []
  };
}

// 重新计算属性（基础 + 境界 + 空窍 + 装备 + 蛊虫）
function recalcStats(p) {
  const realm = REALMS[p.rank - 1];
  const aper = APERTURE_LEVELS[p.apertureLv - 1];
  // 基础（每次重算前先清零所有扩展属性，避免装备/卸下累加）
  const rankBonus = Math.sqrt(realm.rank);
  p.maxHp = realm.baseHp + aper.lv * 50;
  p.maxMp = realm.baseMp + aper.lv * 30;
  p.atk = 10 + Math.floor(rankBonus * 12) + aper.lv * 5;
  p.def = 5 + Math.floor(rankBonus * 6) + aper.lv * 3;
  p.spd = 10 + aper.lv * 2;
  p.crit = 5;
  p.dodge = 5;
  p.mpRegen = 0; p.hpRegen = 0;
  p.lifesteal = 0; p.poison = 0; p.burn = 0;
  p.combo = 0; p.reflect = 0; p.ignoreDef = 0; p.freeze = 0;
  // 道痕加成
  const dm = p.daoMarks || {};
  if (dm.force)   p.atk += Math.floor(dm.force * 10);      // 力道：攻击+破防
  if (dm.force)   p.ignoreDef += Math.min(30, dm.force * 3);
  if (dm.qi)      p.mpRegen += dm.qi * 5;                   // 气道：真元回复
  if (dm.qi)      p.maxMp += dm.qi * 50;
  if (dm.blood)   { p.maxHp += dm.blood * 100; p.lifesteal += dm.blood * 2; } // 血道：生命+吸血
  if (dm.soul)    { p.crit += dm.soul * 3; p.dodge += dm.soul * 2; }          // 魂道：暴击+闪避
  if (dm.poison)  p.poison += dm.poison * 10;               // 毒道：持续伤害
  if (dm.illusion){ p.dodge += dm.illusion * 4; p.freeze += dm.illusion * 2; } // 幻道：闪避+控制
  if (dm.time)    { p.spd += dm.time * 8; p.combo += dm.time * 2; }           // 时道：速度+连击
  if (dm.space)   { p.def += dm.space * 10; p.reflect += dm.space * 3; }      // 空道：防御+反伤
  // 装备
  for (const slot of ['weapon','armor','accessory']) {
    const eqId = p.equipped[slot];
    if (eqId) {
      const eq = getEquipData(eqId);
      if (eq && eq.effects) applyEffects(p, eq.effects);
    }
  }
  // 蛊虫（含耐久度衰减）
  for (const guId of p.equippedGu) {
    const gu = getGuData(guId);
    if (gu && gu.effects) {
      let eff = gu.effects;
      // 蛊虫耐久度衰减
      const dur = p.guDurability ? p.guDurability[guId] : undefined;
      if (dur !== undefined && dur <= 0) {
        // 耐久为0，效果减半
        eff = {};
        for (const [k,v] of Object.entries(gu.effects)) eff[k] = Math.floor(v * GU_DURABILITY_CONFIG.brokenEffect);
      }
      applyEffects(p, eff);
    }
  }
  if (p.hp > p.maxHp) p.hp = p.maxHp;
  if (p.mp > p.maxMp) p.mp = p.maxMp;
  if (p.hp <= 0) p.hp = 1;
  applyHealthModifiers(p);
}

function applyEffects(p, eff) {
  if (eff.atk) p.atk += eff.atk;
  if (eff.def) p.def += eff.def;
  if (eff.hp)  { p.maxHp += eff.hp; p.hp += eff.hp; }
  if (eff.mp)  { p.maxMp += eff.mp; p.mp += eff.mp; }
  if (eff.spd) p.spd += eff.spd;
  if (eff.crit) p.crit += eff.crit;
  if (eff.dodge) p.dodge += eff.dodge;
  if (eff.mpRegen) p.mpRegen = (p.mpRegen||0) + eff.mpRegen;
  if (eff.hpRegen) p.hpRegen = (p.hpRegen||0) + eff.hpRegen;
  if (eff.lifesteal) p.lifesteal = (p.lifesteal||0) + eff.lifesteal;
  if (eff.poison) p.poison = (p.poison||0) + eff.poison;
  if (eff.burn) p.burn = (p.burn||0) + eff.burn;
  if (eff.combo) p.combo = (p.combo||0) + eff.combo;
  if (eff.reflect) p.reflect = (p.reflect||0) + eff.reflect;
  if (eff.ignoreDef) p.ignoreDef = (p.ignoreDef||0) + eff.ignoreDef;
  if (eff.freeze) p.freeze = (p.freeze||0) + eff.freeze;
}

// ---------- 健康/伤势系统 ----------
function updateHealthLevel(p) {
  if (p.injury <= 0) { p.healthLevel = 0; p.injury = 0; }
  else if (p.injury < 20) p.healthLevel = 0;
  else if (p.injury < 40) p.healthLevel = 1;
  else if (p.injury < 60) p.healthLevel = 2;
  else if (p.injury < 80) p.healthLevel = 3;
  else p.healthLevel = 4;
}
function getHealthState(p) {
  return HEALTH_STATES[p.healthLevel] || HEALTH_STATES[0];
}
function addInjury(p, amount) {
  p.injury = Math.min(100, p.injury + amount);
  updateHealthLevel(p);
  if (p.injury >= 100) return 'critical';
  if (p.injury >= 80) return 'endangered';
  return null;
}
function healInjury(p, amount) {
  p.injury = Math.max(0, p.injury - amount);
  updateHealthLevel(p);
}
function applyHealthModifiers(p) {
  const hs = getHealthState(p);
  if (p.healthLevel === 0) return;
  p.atk = Math.floor(p.atk * hs.atkMod);
  p.def = Math.floor(p.def * hs.defMod);
  p.spd = Math.floor(p.spd * hs.spdMod);
}
function checkInjuryConsequences(p) {
  const results = [];
  if (p.injury >= 100) {
    if (p.rank > 1 && Math.random() < 0.5) {
      p.rank--;
      p.injury = 60;
      updateHealthLevel(p);
      recalcStats(p);
      p.hp = p.maxHp; p.mp = p.maxMp;
      results.push({ type: 'rank_drop', msg: `伤势过重，境界跌落至${p.rank}转！当前气血真元已恢复` });
    } else {
      // 无法跌境（已最低）或跌境失败，改为重伤濒危
      p.injury = 90;
      p.hp = 1;
      updateHealthLevel(p);
      results.push({ type: 'critical', msg: p.rank <= 1 ? '伤势过重，境界虽未跌落，但已命悬一线！' : '伤势过重，未能守住境界，气血濒危！' });
    }
  } else if (p.injury >= 80 && Math.random() < 0.1) {
    if (p.rank > 1 && Math.random() < 0.3) {
      p.rank--;
      p.injury = 50;
      updateHealthLevel(p);
      recalcStats(p);
      p.hp = Math.floor(p.maxHp * 0.5);
      results.push({ type: 'rank_drop', msg: `重伤导致根基受损，境界跌落至${p.rank}转！` });
    } else {
      results.push({ type: 'severe_injury', msg: '伤势恶化，已濒危死境地，需及时疗伤！' });
    }
  }
  return results;
}

// ---------- 世界频道 ----------
function generateWorldMessage(p) {
  const tpl = pick(WORLD_CHANNEL_MESSAGES);
  let text = tpl.text;
  const type = tpl.type;
  const name = pick(WORLD_NAMES);
  const place = pick(WORLD_PLACES);
  const rank = rng(2, 8);
  const guPool = GU_DATABASE.filter(g => g.grade >= Math.max(3, Math.min(8, rank-1)));
  const gu = guPool.length > 0 ? pick(guPool).name : '神秘';
  text = text.replace('{name}', name).replace('{place}', place).replace('{rank}', rank).replace('{gu}', gu);
  return { type, text, time: Date.now() };
}
function addWorldMessage(p, msg) {
  p.worldMessages.unshift(msg);
  if (p.worldMessages.length > 50) p.worldMessages.pop();
}
function triggerRandomWorldEvent(p) {
  if (Math.random() < 0.3) {
    const msg = generateWorldMessage(p);
    addWorldMessage(p, msg);
    return msg;
  }
  return null;
}

// ---------- 蛊虫管理 ----------
function addGu(p, id) {
  if (!id) return false;
  const g = getGuData(id);
  if (!g) return false;
  // 仙蛊唯一性：已拥有的仙蛊不可重复获取
  if (g.immortal && p.guBag.includes(id)) {
    // 重复仙蛊转化为补偿：返还元石
    const comp = g.grade * 5000;
    p.primeval += comp;
    log(p, `已拥有【${g.name}】，转化为元石 +${comp}`);
    return false;
  }
  p.guBag.push(id);
  // 图鉴记录
  if (!p.discoveredGu) p.discoveredGu = [];
  if (!p.discoveredGu.includes(id)) p.discoveredGu.push(id);
  // 耐久度初始化
  if (!p.guDurability) p.guDurability = {};
  if (p.guDurability[id] === undefined) p.guDurability[id] = GU_DURABILITY_CONFIG.base;
  log(p, `获得蛊虫：${getGuData(id).name}`);
  if (!p.achievements.includes('first_gu')) gainAchievement(p, 'first_gu');
  if (getGuData(id).immortal && !p.achievements.includes('immortal_gu'))
    gainAchievement(p, 'immortal_gu');
  // 仙蛊3只成就
  const immortalOwned = p.discoveredGu.filter(gid => {
    const g = getGuData(gid);
    return g && g.immortal;
  });
  if (immortalOwned.length >= 3) gainAchievement(p, 'immortal_gu_3');
  // 蛊虫收集成就
  if (p.discoveredGu.length >= 10) gainAchievement(p, 'gu_collector_10');
  if (p.discoveredGu.length >= 30) gainAchievement(p, 'gu_collector_30');
  // 检查是否集齐所有仙蛊
  const allImmortals = GU_DATABASE.filter(g => g.immortal).map(g => g.id);
  if (allImmortals.every(id => p.discoveredGu.includes(id)) && !p.achievements.includes('all_immortals'))
    gainAchievement(p, 'all_immortals');
}
function hasGu(p, id) { return p.guBag.includes(id); }
function removeGu(p, id) {
  const i = p.guBag.indexOf(id);
  if (i >= 0) { p.guBag.splice(i, 1); return true; }
  return false;
}
function getGuSellPrice(id) {
  const g = getGuData(id);
  if (!g) return 0;
  let price = g.grade * 30;
  if (g.immortal) price *= 10;
  return price;
}
function sellGu(p, id) {
  if (!p.guBag.includes(id)) return '背包中无此蛊虫';
  if (p.equippedGu.includes(id)) return '空窍中的蛊虫不可出售，请先卸下';
  const g = getGuData(id);
  const price = getGuSellPrice(id);
  removeGu(p, id);
  p.primeval += price;
  log(p, `出售了 ${g.name}，获得 ${price} 元石`);
  return `出售 ${g.name}，获得 ${price} 元石`;
}
function equipGu(p, id) {
  const aper = APERTURE_LEVELS[p.apertureLv - 1];
  const gu = getGuData(id);
  if (!gu) return '无此蛊虫';
  if (gu.grade > aper.maxGuGrade)
    return `空窍等级不足，无法装备 ${gu.grade}转 蛊虫（当前${aper.name}上限${aper.maxGuGrade}转）`;
  if (p.equippedGu.length >= aper.slots)
    return `蛊槽已满（${aper.slots}个），请先卸下其他蛊虫`;
  if (p.equippedGu.includes(id)) return '已装备';
  if (!p.guBag.includes(id)) return '背包中无此蛊虫';
  p.equippedGu.push(id);
  recalcStats(p);
  return `装备了 ${gu.name}`;
}
function unequipGu(p, id) {
  const i = p.equippedGu.indexOf(id);
  if (i >= 0) { p.equippedGu.splice(i, 1); recalcStats(p); return `卸下 ${getGuData(id).name}`; }
  return '未装备此蛊';
}

// ---------- 装备管理 ----------
function addEquip(p, id) {
  p.equipBag.push({ id, uid: uid() });
  log(p, `获得装备：${getEquipData(id).name}`);
}
function equipItem(p, uid) {
  const idx = p.equipBag.findIndex(e => e.uid === uid);
  if (idx < 0) return '无此装备';
  const bagItem = p.equipBag[idx];
  const eq = getEquipData(bagItem.id);
  // 卸下旧装备回背包
  const old = p.equipped[eq.slot];
  if (old) {
    const oldData = getEquipData(old);
    p.equipBag.push({ id: old, uid: uid() });
    log(p, `卸下 ${oldData.name}`);
  }
  p.equipped[eq.slot] = bagItem.id;
  p.equipBag.splice(idx, 1);
  recalcStats(p);
  return `装备了 ${eq.name}`;
}
function unequipItem(p, slot) {
  const old = p.equipped[slot];
  if (!old) return '该槽位无装备';
  p.equipBag.push({ id: old, uid: uid() });
  p.equipped[slot] = null;
  recalcStats(p);
  return `卸下 ${getEquipData(old).name}`;
}

// ---------- 物品 ----------
function useItem(p, id) {
  if (!p.items) p.items = {};
  if ((p.items[id]||0) <= 0) return '数量不足';
  p.items[id]--;
  if (id === 'hp_potion') { const old = p.hp; p.hp = Math.min(p.maxHp, p.hp + 300); return `回复气血 ${Math.floor(p.hp - old)}`; }
  if (id === 'mp_potion') { const old = p.mp; p.mp = Math.min(p.maxMp, p.mp + 200); return `回复真元 ${Math.floor(p.mp - old)}`; }
  if (id === 'exp_pill')  { p.exp += 200; return '获得修为 200'; }
  if (id === 'big_hp_potion') { const old = p.hp; p.hp = Math.min(p.maxHp, p.hp + 2000); return `回复气血 ${Math.floor(p.hp - old)}`; }
  if (id === 'big_mp_potion') { const old = p.mp; p.mp = Math.min(p.maxMp, p.mp + 1500); return `回复真元 ${Math.floor(p.mp - old)}`; }
  if (id === 'healing_pill') {
    const old = p.injury;
    healInjury(p, 30);
    return `疗伤丹：伤势减轻 ${Math.floor(old - p.injury)} 点（${getHealthState(p).name}）`;
  }
  if (id === 'aperture_pill') {
    if (p.apertureLv >= 9) return '空窍已至混沌窍，无法再升';
    // 50% 成功率，仙蛊加成
    let rate = 0.5;
    if (p.flags.reborn) rate += 0.1;
    if (Math.random() < rate) {
      p.apertureLv++;
      recalcStats(p);
      const an = APERTURE_LEVELS[p.apertureLv-1].name;
      if (p.apertureLv >= 5) gainAchievement(p,'aperture_5');
      return `升窍成功！空窍提升至 ${p.apertureLv}级·${an}`;
    }
    return '升窍失败，丹力散尽';
  }
  if (id === 'material_pack') {
    const MATERIAL_IDS = ['moon_dew','spirit_grass','beast_blood','fire_crystal','ice_shard','poison_sac','thunder_core','soul_fragment','dragon_scale_m'];
    const picks = [];
    for (let i = 0; i < 3; i++) {
      const mid = MATERIAL_IDS[Math.floor(Math.random() * MATERIAL_IDS.length)];
      addMaterial(p, mid, 1);
      const md = getMaterialData(mid);
      picks.push(md ? md.name : mid);
    }
    return `材料礼包：获得 ${picks.join('、')}`;
  }
  return '无法使用';
}

// ---------- 战斗系统 ----------
// 平衡性：基础伤害=atk-def（不低于1），暴击×1.8，破防忽略部分防御
// 持续伤害：burn 灼烧 / poison 中毒（每回合按比例扣敌 HP）
// 控制：freeze 冻结（敌人跳过1回合） / combo 连击概率
// 反伤：reflect 反弹部分受击伤害
// 吸血：lifesteal 按伤害比例回血
// 返回 { logs:[...], result:'win'|'lose', rounds }
function battle(p, enemyId, opts={}) {
  const eTpl = getEnemyData(enemyId);
  if (!eTpl) return { logs:['未知敌人'], result:'lose' };
  let eHp = eTpl.hp * (opts.hpMul||1);
  let eMaxHp = eHp;
  let pHp = p.hp;
  let pMp = p.mp;
  const logs = [];
  logs.push(`【战斗开始】你 vs ${eTpl.name}（${eTpl.rank}转${eTpl.boss?' BOSS':''}）`);
  logs.push(`敌：HP ${eHp} ATK ${eTpl.atk} DEF ${eTpl.def}`);
  logs.push(`你：HP ${pHp}/${p.maxHp} ATK ${p.atk} DEF ${p.def}`);

  let buffDef = 0, buffRounds = 0, buffAtk = 0;
  let eBurn = 0, eBurnRounds = 0;     // 敌人灼烧状态
  let ePoison = 0, ePoisonRounds = 0; // 敌人中毒状态
  let eFreeze = 0;                     // 敌人冻结剩余回合
  let round = 0;
  while (round < 40) {
    round++;
    // 玩家行动
    const ignoreDef = p.ignoreDef || 0;
    const effDef = Math.max(0, Math.floor(eTpl.def * (1 - ignoreDef/100)));
    let dmg = Math.max(1, (p.atk + buffAtk) - effDef);
    let isCrit = Math.random() * 100 < p.crit;
    if (isCrit) dmg = Math.floor(dmg * 1.8);
    // 连击
    let hits = 1;
    if (p.combo && Math.random()*100 < p.combo) hits = 2;
    let totalDmg = dmg * hits;
    eHp -= totalDmg;
    let line = `【第${round}回合】你造成 ${totalDmg} 伤害${isCrit?'（暴击！）':''}${hits>1?'（连击×2）':''}`;
    if (p.lifesteal) { const heal = Math.floor(totalDmg * p.lifesteal/100); pHp = Math.min(p.maxHp, pHp+heal); line += `，吸血${heal}`; }
    logs.push(line);
    // 玩家蛊虫附带的持续伤害（首次攻击施加）
    if (p.burn && eBurnRounds === 0) { eBurn = p.burn; eBurnRounds = 3; }
    if (p.poison && ePoisonRounds === 0) { ePoison = p.poison; ePoisonRounds = 4; }
    if (eHp <= 0) { logs.push(`${eTpl.name} 被击败！`); break; }
    // 持续伤害结算
    if (eBurnRounds > 0) { const bd = eBurn; eHp -= bd; logs.push(`${eTpl.name} 受灼烧 -${bd}（剩${eBurnRounds-1}回合）`); eBurnRounds--; }
    if (eHp <= 0) { logs.push(`${eTpl.name} 被持续伤害击败！`); break; }
    if (ePoisonRounds > 0) { const pd = ePoison; eHp -= pd; logs.push(`${eTpl.name} 受中毒 -${pd}（剩${ePoisonRounds-1}回合）`); ePoisonRounds--; }
    if (eHp <= 0) { logs.push(`${eTpl.name} 被持续伤害击败！`); break; }
    // 敌人行动
    if (eFreeze > 0) { logs.push(`${eTpl.name} 被冻结，无法行动！`); eFreeze--; }
    else {
      let eDmg = Math.max(1, eTpl.atk - (p.def + buffDef));
      let dodged = Math.random() * 100 < p.dodge;
      if (dodged) { logs.push(`【敌方】${eTpl.name} 攻击被你闪避！`); }
      else {
        pHp -= eDmg;
        logs.push(`【敌方】${eTpl.name} 造成 ${eDmg} 伤害`);
        // 反伤
        if (p.reflect) { const r = Math.floor(eDmg * p.reflect/100); eHp -= r; logs.push(`荆棘反伤 ${r}`); }
      }
    }
    if (pHp <= 0) { logs.push(`你被击败……`); break; }
    if (eHp <= 0) { logs.push(`${eTpl.name} 被击败！`); break; }
    // 回复
    if (p.hpRegen) pHp = Math.min(p.maxHp, pHp + p.hpRegen);
    if (p.mpRegen) pMp = Math.min(p.maxMp, pMp + p.mpRegen);
    if (buffRounds > 0) { buffRounds--; if (buffRounds===0){ buffDef=0; buffAtk=0; } }
  }
  p.mp = pMp;
  p.hp = pHp > 0 ? pHp : 1;
  const result = eHp <= 0 ? 'win' : 'lose';
  // 战斗后结算伤势
  const dmgTaken = p.maxHp - pHp;
  if (dmgTaken > 0) {
    const injuryAmount = Math.min(25, Math.floor(dmgTaken / p.maxHp * 20));
    addInjury(p, injuryAmount);
    if (injuryAmount > 0) logs.push(`【伤势】战斗中受创，伤势+${injuryAmount}（${getHealthState(p).name}）`);
  }
  if (result === 'win') {
    // 放缓游戏进度：经验获取减半
    const expGain = Math.floor(eTpl.exp * 0.3); // 从0.6降到0.3
    p.exp += expGain;
    p.primeval += eTpl.primeval;
    p.stats.kills++;
    if (p.stats.kills >= 10) gainAchievement(p,'kill_10');
    if (p.stats.kills >= 50) gainAchievement(p,'kill_50');
    if (p.stats.kills >= 100) gainAchievement(p,'kill_thousand');
    if (p.stats.kills >= 200) gainAchievement(p,'kill_200');
    if (p.stats.kills >= 500) gainAchievement(p,'kill_500');
    if (p.stats.kills >= 1000) gainAchievement(p,'kill_1000');
    if (!p.achievements.includes('first_kill')) gainAchievement(p,'first_kill');
    // BOSS 击杀成就
    if (eTpl.boss) {
      if (!p.achievements.includes('boss_slayer')) gainAchievement(p,'boss_slayer');
      if (eTpl.id === 'boss_thousand_eye') gainAchievement(p,'thousand_eye_kill');
      if (eTpl.id === 'boss_blood_demon') gainAchievement(p,'blood_demon_kill');
      if (eTpl.id === 'boss_heaven') gainAchievement(p,'heaven_defy');
    }
    log(p, `击败 ${eTpl.name}，获修为${expGain}、元石${eTpl.primeval}`);
    logs.push(`【胜利】修为+${expGain} 元石+${eTpl.primeval}`);
    // 胜利后轻微恢复
    healInjury(p, 3);
  } else {
    p.hp = 1;
    addInjury(p, 15);
    logs.push(`【失败】你被击败，侥幸留得一命（HP=1，伤势+15）`);
    // 检查重伤后果
    const cons = checkInjuryConsequences(p);
    for (const c of cons) logs.push(`【${c.type === 'rank_drop' ? '境界跌落' : c.type === 'critical' ? '重伤濒危' : '重伤'}】${c.msg}`);
  }
  // 触发世界频道事件
  const wm = triggerRandomWorldEvent(p);
  if (wm) logs.push(`【世界】${wm.text}`);
  // 蛊虫耐久度消耗
  if (p.equippedGu.length > 0) {
    for (const guId of p.equippedGu) {
      if (p.guDurability && p.guDurability[guId] !== undefined) {
        p.guDurability[guId] = Math.max(0, p.guDurability[guId] - GU_DURABILITY_CONFIG.perBattleLoss);
      }
    }
  }
  // 寿元消耗（装备仙蛊时）
  consumeLifespan(p);
  recalcStats(p);
  return { logs, result, rounds: round, enemyBoss: !!eTpl.boss };
}

// ---------- 仙道杀招 ----------
function canUseKillMove(p, km) {
  if (km.requires.some(id => !p.equippedGu.includes(id) && !p.guBag.includes(id))) return false;
  if (p.mp < km.cost) return false;
  return true;
}
function useKillMoveInBattle(p, km, enemy) {
  if (!canUseKillMove(p, km)) return { ok:false, msg:'条件不足，无法释放' };
  p.mp -= km.cost;
  p.stats.killMoves++;
  if (!p.achievements.includes('first_killmove')) gainAchievement(p,'first_killmove');
  if (p.stats.killMoves >= 30) gainAchievement(p,'killmove_master');
  if (p.stats.killMoves >= 50) gainAchievement(p,'killmove_50');
  if (p.stats.killMoves >= 100) gainAchievement(p,'killmove_100');
  let msg = `你释放仙道杀招【${km.name}】！${km.desc}`;
  let dmg = 0, heal = 0, buff = null, burn = 0, poison = 0, freeze = false, combo = 1;
  if (km.power) {
    let hits = km.combo || 1;
    combo = hits;
    dmg = Math.max(1, (km.power + p.atk) - (enemy.def||0)) * hits;
    msg += ` 造成 ${dmg} 伤害${hits>1?`（${hits}连击）`:''}！`;
  }
  if (km.heal) { heal = p.maxHp - p.hp; p.hp = p.maxHp; msg += ` 回复气血 ${heal}！`; }
  if (km.burn) { burn = km.burn; msg += ` 施加灼烧 ${burn}/回合`; }
  if (km.poison) { poison = km.poison; msg += ` 施加中毒 ${poison}/回合`; }
  if (km.freeze) { freeze = true; msg += ` 冻结敌人1回合`; }
  if (km.buff) {
    buff = { ...km.buff };
    const atkStr = buff.atk ? `攻+${buff.atk} ` : '';
    const defStr = buff.def ? `防+${buff.def} ` : '';
    msg += ` 获得 ${atkStr}${defStr}${buff.rounds}回合`;
  }
  return { ok:true, msg, dmg, heal, buff, burn, poison, freeze, combo };
}

// ---------- 蛊虫融合 ----------
function findFusionRecipe(ids) {
  const sorted = [...ids].sort();
  return FUSION_RECIPES.find(r => {
    const rSorted = [...r.inputs].sort();
    return rSorted.length === sorted.length && rSorted.every((v,i)=>v===sorted[i]);
  });
}
function doFusion(p, ids) {
  if (ids.length < 2) return { ok:false, msg:'至少需要两只蛊虫' };
  const recipe = findFusionRecipe(ids);
  if (!recipe) return { ok:false, msg:'无此融合配方，蛊虫原样奉还' };
  if (p.primeval < recipe.cost) return { ok:false, msg:`元石不足，需${recipe.cost}元石` };
  // 检查是否拥有（含重复）
  const have = [...ids];
  for (const id of have) {
    const idx = p.guBag.indexOf(id);
    if (idx < 0) return { ok:false, msg:'蛊虫不足' };
    p.guBag.splice(idx, 1);
  }
  p.primeval -= recipe.cost;
  addGu(p, recipe.output);
  p.stats.fusions++;
  if (!p.achievements.includes('first_fusion')) gainAchievement(p,'first_fusion');
  if (p.stats.fusions >= 5) gainAchievement(p,'fusion_5');
  if (p.stats.fusions >= 10) gainAchievement(p,'fusion_10');
  if (p.stats.fusions >= 20) gainAchievement(p,'fusion_master');
  if (p.stats.fusions >= 30) gainAchievement(p,'fusion_30');
  if (p.stats.fusions >= 50) gainAchievement(p,'fusion_50');
  // 装备的蛊若被消耗，需卸下
  p.equippedGu = p.equippedGu.filter(id => p.guBag.includes(id));
  recalcStats(p);
  return { ok:true, msg:`融合成功！${recipe.desc}，获得 ${getGuData(recipe.output).name}` };
}

// ---------- 副本 ----------
function runDungeon(p, dungeonId) {
  const d = getDungeonData(dungeonId);
  if (!d) return { logs:['未知副本'], cleared:false };
  if (p.rank < d.minRank) return { logs:[`修为不足，需${d.minRank}转`], cleared:false };
  const logs = [`【进入副本】${d.name} —— ${d.desc}`];
  let allOk = true;
  // 普通敌人池（不含 BOSS）
  const pool = ENEMIES.filter(e => !e.boss && e.rank <= p.rank + 1 && e.rank >= Math.max(1, p.rank-1));
  for (let i = 0; i < d.encounters; i++) {
    let enemy;
    // 最后一战为 BOSS（若副本配置了 boss）
    if (d.boss && i === d.encounters - 1) {
      enemy = getEnemyData(d.boss);
      logs.push(`--- 第${i+1}战（BOSS）：${enemy.name} ---`);
    } else {
      enemy = pick(pool.length?pool:ENEMIES);
      logs.push(`--- 第${i+1}战：遭遇 ${enemy.name} ---`);
    }
    const r = battle(p, enemy.id);
    logs.push(...r.logs);
    if (r.result !== 'win') { allOk = false; break; }
  }
  if (allOk) {
    // 放缓游戏进度：副本经验获取减半
    const expGain = Math.floor(d.rewards.exp * 0.3); // 从0.6降到0.3
    p.exp += expGain;
    p.primeval += d.rewards.primeval;
    p.stats.dungeonClears++;
    if (p.stats.dungeonClears >= 5) gainAchievement(p,'dungeon_master');
    if (p.stats.dungeonClears >= 10) gainAchievement(p,'dungeon_10');
    if (p.stats.dungeonClears >= 20) gainAchievement(p,'dungeon_20');
    if (p.stats.dungeonClears >= 50) gainAchievement(p,'dungeon_50');
    logs.push(`【副本通关】修为+${expGain} 元石+${d.rewards.primeval}`);
    // 奖励曲线：BOSS副本必掉+高品质；普通副本按概率
    const dropChance = d.boss ? 1.0 : (d.rewards.itemChance || 0.3);
    if (Math.random() < dropChance) {
      // BOSS 关偏向掉落高品级蛊虫/仙蛊
      let dropPool;
      if (d.boss) {
        dropPool = GU_DATABASE.filter(g => g.grade >= p.rank-1 && g.grade <= p.rank+1);
      } else {
        dropPool = [...GU_DATABASE.filter(g=>g.grade<=p.rank), ...EQUIP_DATABASE.filter(e=>e.grade<=p.rank)];
      }
      // 仙蛊获取难度提升：过滤已拥有仙蛊，且90%概率过滤仙蛊使其更稀有
      dropPool = dropPool.filter(g => {
        if (g.immortal) {
          if (p.guBag.includes(g.id)) return false;
          return Math.random() < 0.1;
        }
        return true;
      });
      if (dropPool.length) {
        const drop = pick(dropPool);
        if (drop.slot) addEquip(p, drop.id); else addGu(p, drop.id);
        logs.push(`【额外掉落】${drop.name}`);
      }
    }
  } else {
    logs.push(`【副本失败】你未能通关，但已尽力`);
  }
  return { logs, cleared: allOk };
}

// ---------- 福地 ----------
function exploreBlessing(p, blessingId) {
  const b = getBlessingData(blessingId);
  if (!b) return { logs:['未知福地'], ok:false };
  if (p.rank < b.minRank) return { logs:[`修为不足，需${b.minRank}转`], ok:false };
  if (p.primeval < b.cost) return { logs:[`元石不足，需${b.cost}`], ok:false };
  p.primeval -= b.cost;
  p.stats.blessingExplores++;
  if (p.stats.blessingExplores >= 10) gainAchievement(p,'blessing_lucky');
  if (p.stats.blessingExplores >= 20) gainAchievement(p,'blessing_20');
  if (p.stats.blessingExplores >= 50) gainAchievement(p,'blessing_50');
  const logs = [`【探索福地】${b.name} —— ${b.desc}`];
  // 随机遭遇战 50%
  if (Math.random() < 0.5) {
    const pool = ENEMIES.filter(e => e.rank <= p.rank + 1 && e.rank >= Math.max(1, p.rank-1));
    if (pool.length) {
      const enemy = pick(pool);
      logs.push(`遭遇 ${enemy.name}！`);
      const r = battle(p, enemy.id);
      logs.push(...r.logs);
      if (r.result !== 'win') { logs.push('探索中止'); return { logs, ok:false }; }
    }
  }
  // 掉落
  const drop = pick(b.drops);
  if (getEquipData(drop)) { addEquip(p, drop); logs.push(`获得装备：${getEquipData(drop).name}`); }
  else if (getGuData(drop)) { addGu(p, drop); logs.push(`获得蛊虫：${getGuData(drop).name}`); }
  // 材料掉落（至少1个，最多3个）
  if (b.materialDrops && b.materialDrops.length) {
    const matCount = rng(1, 3);
    for (let i = 0; i < matCount; i++) {
      const matId = pick(b.materialDrops);
      addMaterial(p, matId, 1);
      const matData = getMaterialData(matId);
      if (matData) logs.push(`获得材料：${matData.name} ×1`);
    }
  }
  // 额外元石
  const pm = rng(20, 100) * b.minRank;
  p.primeval += pm;
  logs.push(`拾得元石 ${pm}`);
  if (p.primeval >= 10000) gainAchievement(p,'rich_man');
  return { logs, ok:true };
}

// ---------- 世界区域探索 ----------
function exploreRegion(p, regionId) {
  const r = getRegionData(regionId);
  if (!r) return { logs:['未知地域'], ok:false };
  if (p.rank < r.minRank) return { logs:[`修为不足，需${r.minRank}转`], ok:false };
  if (p.primeval < r.cost) return { logs:[`元石不足，需${r.cost}`], ok:false };
  p.primeval -= r.cost;
  p.stats.regionExplores = (p.stats.regionExplores || 0) + 1;
  const logs = [`【探索地域】${r.icon} ${r.name} —— ${r.desc}`];
  // 随机事件描述
  const evText = pick(r.events);
  logs.push(evText);
  // 70% 遭遇战
  if (Math.random() < 0.7) {
    const pool = ENEMIES.filter(e =>
      r.enemies.includes(e.id) && e.rank <= p.rank + 2
    );
    const enemy = pool.length ? pick(pool) : (ENEMIES.find(e => e.id === r.enemies[0]) || null);
    if (enemy) {
      logs.push(`⚔️ 遭遇 ${enemy.name}（${enemy.rank}转）！`);
      const br = battle(p, enemy.id);
      logs.push(...br.logs);
      if (br.result !== 'win') {
        // 战斗函数已处理伤势和后果，仅做撤退处理
        logs.push('你负伤撤退，探索中止');
        return { logs, ok:false };
      }
    }
  }
  // 蛊虫掉落（1-2只，稀有仙蛊概率低）
  if (Math.random() < 0.85) {
    const dropCount = rng(1, 2);
    for (let i = 0; i < dropCount; i++) {
      const guId = pick(r.guDrops);
      const g = getGuData(guId);
      if (g) {
        // 仙蛊唯一性：已拥有的仙蛊不再掉落
        if (g.immortal && p.guBag.includes(guId)) continue;
        // 仙蛊掉落概率降低至10%
        if (g.immortal && Math.random() > 0.10) continue;
        addGu(p, guId);
        logs.push(`✨ 获得蛊虫：${g.name}（${g.grade}转${g.immortal?'仙':''}蛊）`);
      }
    }
  }
  // 材料掉落
  if (r.materialDrops && r.materialDrops.length) {
    const matCount = rng(1, 3);
    for (let i = 0; i < matCount; i++) {
      const matId = pick(r.materialDrops);
      addMaterial(p, matId, 1);
      const matData = getMaterialData(matId);
      if (matData) logs.push(`📦 获得材料：${matData.name} ×1`);
    }
  }
  // 元石奖励
  const pm = rng(50, 200) * r.minRank;
  p.primeval += pm;
  logs.push(`💰 拾得元石 ${pm}`);
  // 修为奖励
  const expGain = rng(50, 300) * r.minRank;
  p.exp += expGain;
  logs.push(`📈 获得修为 ${expGain}`);
  // 首次探索成就
  if (!p.achievements.includes('region_explorer')) gainAchievement(p, 'region_explorer');
  if (!p.achievements.includes('world_traveler') && (p.stats.regionExplores || 0) >= 8)
    gainAchievement(p, 'world_traveler');
  if ((p.stats.regionExplores || 0) >= 30) gainAchievement(p, 'world_30');
  if ((p.stats.regionExplores || 0) >= 50) gainAchievement(p, 'world_50');
  recalcStats(p);
  return { logs, ok:true };
}

// ---------- 商店 ----------
function buyItem(p, shopId) {
  const s = getShopItem(shopId);
  if (!s) return '无此商品';
  if (p.primeval < s.price) return '元石不足';
  p.primeval -= s.price;
  if (s.type === 'gu') addGu(p, s.id);
  else if (s.type === 'equip') addEquip(p, s.id);
  else if (s.type === 'item') p.items[s.id] = (p.items[s.id]||0) + 1;
  return `购得 ${s.name || getGuData(s.id)?.name || getEquipData(s.id)?.name}`;
}
function sellItem(p, type, id) {
  // 简单定价
  let price = 0;
  if (type === 'gu') { const g = getGuData(id); if(!g) return '无此蛊'; price = g.grade * 30; if(!removeGu(p,id)) return '背包无此蛊'; }
  else if (type === 'equip') {
    const idx = p.equipBag.findIndex(e=>e.id===id);
    if (idx<0) return '背包无此装备';
    const e = getEquipData(id); price = e.grade * 40;
    p.equipBag.splice(idx,1);
  }
  p.primeval += price;
  return `售出，得元石 ${price}`;
}

// ---------- 随机事件系统 ----------
function getRandomEvent(p) {
  const pool = RANDOM_EVENTS.filter(e => p.rank >= e.minRank && p.rank <= e.maxRank);
  if (pool.length === 0) return null;
  const totalWeight = pool.reduce((s, e) => s + (e.weight || 1), 0);
  let r = Math.random() * totalWeight;
  for (const e of pool) {
    r -= (e.weight || 1);
    if (r <= 0) return e;
  }
  return pool[pool.length - 1];
}

function applyEventReward(p, reward) {
  const logs = [];
  if (!reward) return logs;
  // 放缓游戏进度：随机事件经验获取减半
  if (reward.exp) { const e = Math.floor(reward.exp * 0.25); p.exp += e; logs.push(`修为+${e}`); }
  if (reward.primeval) { p.primeval += reward.primeval; logs.push(`元石+${reward.primeval}`);
    if (p.primeval >= 10000) gainAchievement(p, 'rich_man');
    if (p.primeval >= 100000) gainAchievement(p, 'rich_man_2'); }
  if (reward.hpFull) { p.hp = p.maxHp; logs.push('气血恢复满'); }
  if (reward.mpFull) { p.mp = p.maxMp; logs.push('真元恢复满'); }
  if (reward.healInjury) { healInjury(p, reward.healInjury); logs.push(`伤势-${reward.healInjury}`); }
  if (reward.addInjury) { addInjury(p, reward.addInjury); logs.push(`伤势+${reward.addInjury}（${getHealthState(p).name}）`); }
  if (reward.items) {
    for (const [k, v] of Object.entries(reward.items)) {
      p.items[k] = (p.items[k] || 0) + v;
      const shopItem = SHOP_ITEMS.find(s => s.id === k);
      const name = shopItem?.name || k;
      logs.push(`获得${name} ×${v}`);
    }
  }
  if (reward.gu) {
    let guId = reward.gu;
    if (reward.gu === 'random_low') {
      const pool = GU_DATABASE.filter(g => g.grade <= 3 && !g.immortal);
      guId = pick(pool).id;
    } else if (reward.gu === 'random_mid') {
      const pool = GU_DATABASE.filter(g => g.grade >= 3 && g.grade <= 5 && !g.immortal);
      guId = pick(pool).id;
    } else if (reward.gu === 'random_high') {
      const pool = GU_DATABASE.filter(g => g.grade >= 5 && g.grade <= 7);
      // 仙蛊概率降低50%，且过滤已拥有
      const filtered = pool.filter(g => {
        if (g.immortal) {
          if (p.guBag.includes(g.id)) return false;
          return Math.random() < 0.1;
        }
        return true;
      });
      guId = pick(filtered.length ? filtered : pool).id;
    }
    // 直接指定的仙蛊也要检查唯一性
    const guData = getGuData(guId);
    if (guData && guData.immortal && p.guBag.includes(guId)) {
      // 已拥有，转换为元石
      p.primeval += guData.grade * 5000;
      logs.push(`已拥有【${guData.name}】，转化为元石 +${guData.grade * 5000}`);
    } else {
      addGu(p, guId);
      logs.push(`获得蛊虫：${getGuData(guId).name}`);
    }
  }
  if (reward.equip) {
    let eqId = reward.equip;
    if (reward.equip === 'random_low') {
      const pool = EQUIP_DATABASE.filter(e => e.grade <= 2);
      eqId = pick(pool).id;
    } else if (reward.equip === 'random_mid') {
      const pool = EQUIP_DATABASE.filter(e => e.grade >= 2 && e.grade <= 4);
      eqId = pick(pool).id;
    } else if (reward.equip === 'random_high') {
      const pool = EQUIP_DATABASE.filter(e => e.grade >= 4 && e.grade <= 6);
      eqId = pick(pool).id;
    }
    addEquip(p, eqId);
    logs.push(`获得装备：${getEquipData(eqId).name}`);
  }
  if (reward.apertureChance && p.apertureLv < 9) {
    if (Math.random() < reward.apertureChance) {
      p.apertureLv++;
      recalcStats(p);
      const an = APERTURE_LEVELS[p.apertureLv - 1].name;
      logs.push(`空窍提升至 ${p.apertureLv}级·${an}`);
      if (p.apertureLv >= 5) gainAchievement(p, 'aperture_5');
    }
  }
  if (reward.materials) {
    for (const [k, v] of Object.entries(reward.materials)) {
      addMaterial(p, k, v);
      const md = getMaterialData(k);
      logs.push(`获得材料：${md ? md.name : k} ×${v}`);
    }
  }
  if (reward.flag) { p.flags[reward.flag] = true; }
  if (reward.atkBuff) {
    p.tempAtk = (p.tempAtk || 0) + reward.atkBuff;
    p.tempAtkRounds = reward.rounds || 3;
    logs.push(`攻击临时+${reward.atkBuff}（${p.tempAtkRounds}次战斗）`);
  }
  recalcStats(p);
  return logs;
}

// ---------- 成就 ----------
function gainAchievement(p, id) {
  if (p.achievements.includes(id)) return;
  p.achievements.push(id);
  const a = ACHIEVEMENTS.find(x=>x.id===id);
  if (a) log(p, `🏆 成就解锁：${a.name} —— ${a.desc}`);
}

// ---------- 日志 ----------
function log(p, msg) {
  p.log.unshift({ t: msg, time: Date.now() });
  if (p.log.length > 50) p.log.pop();
}

// ---------- 存档 ----------
const SAVE_KEY = 'guzhenren_mud_save_v1';
const MULTI_SAVE_KEYS = ['guzhenren_mud_save_slot1','guzhenren_mud_save_slot2','guzhenren_mud_save_slot3','guzhenren_mud_save_slot4','guzhenren_mud_save_slot5'];

function hasExternalSave() {
  return typeof window !== 'undefined' && window.GzSave &&
    typeof window.GzSave.read === 'function' && typeof window.GzSave.write === 'function';
}
function readSaveStorage(key) {
  if (hasExternalSave()) {
    try { return window.GzSave.read(key); } catch(e) {}
  }
  try { return localStorage.getItem(key); } catch(e) { return null; }
}
function writeSaveStorage(key, value) {
  if (hasExternalSave()) {
    try {
      const ok = window.GzSave.write(key, value);
      if (ok) { try { localStorage.removeItem(key); } catch(e) {} }
      return ok;
    } catch(e) { return false; }
  }
  try { localStorage.setItem(key, value); return true; } catch(e) { return false; }
}
function removeSaveStorage(key) {
  if (hasExternalSave()) {
    try { window.GzSave.remove(key); } catch(e) {}
  }
  try { localStorage.removeItem(key); } catch(e) {}
}
function getSaveStoragePath() {
  if (hasExternalSave()) {
    try { return window.GzSave.getSavePath(); } catch(e) {}
  }
  return '浏览器 localStorage';
}
// 升级后首次启动时，将旧 WebView 存档迁移为外部 JSON 文件。
function migrateLegacySaves() {
  if (!hasExternalSave()) return;
  [SAVE_KEY, ...MULTI_SAVE_KEYS].forEach(key => {
    try {
      if (window.GzSave.read(key) != null) return;
      const legacy = localStorage.getItem(key);
      if (legacy != null && window.GzSave.write(key, legacy)) localStorage.removeItem(key);
    } catch(e) {}
  });
}
migrateLegacySaves();

function saveGame(p) {
  try { return writeSaveStorage(SAVE_KEY, JSON.stringify(p)); } catch(e){ return false; }
}
function loadGame() {
  try { const s = readSaveStorage(SAVE_KEY); return s? JSON.parse(s): null; } catch(e){ return null; }
}
function clearSave() { removeSaveStorage(SAVE_KEY); }

// ---------- 多存档系统 ----------
function saveToSlot(p, slot) {
  if (slot < 1 || slot > 5) return false;
  try { return writeSaveStorage(MULTI_SAVE_KEYS[slot-1], JSON.stringify(p)); } catch(e) { return false; }
}
function loadFromSlot(slot) {
  if (slot < 1 || slot > 5) return null;
  try { const s = readSaveStorage(MULTI_SAVE_KEYS[slot-1]); return s ? JSON.parse(s) : null; } catch(e) { return null; }
}
function getSlotInfo(slot) {
  try {
    const s = readSaveStorage(MULTI_SAVE_KEYS[slot-1]);
    if (!s) return null;
    const data = JSON.parse(s);
    return { name: data.name, rank: data.rank, exp: Math.floor(data.exp), time: data.log?.[0]?.time || 0 };
  } catch(e) { return null; }
}
function exportSave(p) {
  try {
    const json = JSON.stringify(p);
    const b64 = btoa(unescape(encodeURIComponent(json)));
    return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch(e) {
    console.error('exportSave error:', e);
    return '';
  }
}
function importSave(code) {
  try {
    if (!code || typeof code !== 'string') return null;
    code = code.trim();
    code = code.replace(/-/g, '+').replace(/_/g, '/');
    while (code.length % 4) code += '=';
    const json = decodeURIComponent(escape(atob(code)));
    return JSON.parse(json);
  } catch(e) {
    console.error('importSave error:', e);
    return null;
  }
}

// ---------- 寿元系统 ----------
function getMaxLifespan(p) {
  return LIFESPAN_CONFIG.base + (p.rank - 1) * LIFESPAN_CONFIG.perRank;
}
function consumeLifespan(p) {
  if (!p.maxLifespan) { p.maxLifespan = getMaxLifespan(p); p.lifespan = p.maxLifespan; }
  let cost = 0;
  for (const guId of (p.equippedGu || [])) {
    const g = getGuData(guId);
    if (g && g.immortal) {
      cost += LIFESPAN_CONFIG.immortalCost[g.grade] || 0;
    }
  }
  if (cost > 0) {
    p.lifespan = Math.max(0, p.lifespan - cost);
    if (p.lifespan <= 0) {
      // 寿元耗尽，境界跌落
      if (p.rank > 1) {
        p.rank--;
        p.maxLifespan = getMaxLifespan(p);
        p.lifespan = Math.floor(p.maxLifespan * 0.5);
        recalcStats(p);
        log(p, `寿元耗尽！境界跌落至${p.rank}转！`);
      }
    }
  }
}
function restoreLifespan(p, amount) {
  p.lifespan = Math.min(p.maxLifespan, p.lifespan + amount);
}

// ---------- 道痕系统 ----------
function addDaoMark(p, markId, amount) {
  if (!p.daoMarks) p.daoMarks = {};
  p.daoMarks[markId] = (p.daoMarks[markId] || 0) + amount;
  recalcStats(p);
}
function getDaoMarkLevel(p, markId) {
  return (p.daoMarks && p.daoMarks[markId]) || 0;
}
function getTotalDaoMarks(p) {
  if (!p.daoMarks) return 0;
  return Object.values(p.daoMarks).reduce((s,v) => s+v, 0);
}

// ---------- 蛊虫耐久度 ----------
function repairGu(p, guId) {
  if (!p.guDurability || p.guDurability[guId] === undefined) return '无此蛊虫';
  const cur = p.guDurability[guId];
  const need = GU_DURABILITY_CONFIG.base - cur;
  if (need <= 0) return '耐久已满';
  const cost = need * GU_DURABILITY_CONFIG.repairCost;
  if (p.primeval < cost) return `元石不足，需${cost}元石`;
  p.primeval -= cost;
  p.guDurability[guId] = GU_DURABILITY_CONFIG.base;
  return `修复了 ${getGuData(guId).name} 的耐久度`;
}
function repairAllGu(p) {
  if (!p.guDurability) return '无需修复';
  let totalCost = 0;
  for (const guId of p.guBag) {
    const cur = p.guDurability[guId] || 0;
    const need = GU_DURABILITY_CONFIG.base - cur;
    if (need > 0) totalCost += need * GU_DURABILITY_CONFIG.repairCost;
  }
  if (totalCost === 0) return '所有蛊虫耐久已满';
  if (p.primeval < totalCost) return `元石不足，需${totalCost}元石`;
  p.primeval -= totalCost;
  for (const guId of p.guBag) p.guDurability[guId] = GU_DURABILITY_CONFIG.base;
  return `修复了所有蛊虫耐久度，消耗${totalCost}元石`;
}

// ---------- 材料管理 ----------
function getMaterialData(id) { return MATERIALS.find(m => m.id === id); }
function addMaterial(p, id, count) {
  if (!p.materials) p.materials = {};
  p.materials[id] = (p.materials[id] || 0) + (count || 1);
  if (p.materials[id] >= 100) gainAchievement(p, 'material_collector');
}
function hasMaterials(p, inputs) {
  if (!p.materials) return false;
  for (const [id, count] of Object.entries(inputs)) {
    if ((p.materials[id] || 0) < count) return false;
  }
  return true;
}
function consumeMaterials(p, inputs) {
  if (!p.materials) return;
  for (const [id, count] of Object.entries(inputs)) {
    p.materials[id] = (p.materials[id] || 0) - count;
    if (p.materials[id] <= 0) delete p.materials[id];
  }
}

// ---------- 炼蛊系统 ----------
function findRefineRecipe(inputs) {
  // inputs is an object {materialId: count}
  return REFINE_RECIPES.find(r => {
    for (const [id, count] of Object.entries(r.inputs)) {
      if ((inputs[id] || 0) < count) return false;
    }
    return true;
  });
}
function refineGu(p, recipeId) {
  const recipe = REFINE_RECIPES.find(r => r.output === recipeId || r === recipeId);
  if (!recipe) return { ok:false, msg:'无此炼蛊配方' };
  if (!hasMaterials(p, recipe.inputs)) return { ok:false, msg:'材料不足' };
  if (p.primeval < recipe.cost) return { ok:false, msg:`元石不足，需${recipe.cost}` };
  // 仙蛊唯一性检查
  const outGu = getGuData(recipe.output);
  if (outGu && outGu.immortal && hasGu(p, recipe.output)) return { ok:false, msg:`${outGu.name}乃仙蛊，已有则不可重复炼制` };
  consumeMaterials(p, recipe.inputs);
  p.primeval -= recipe.cost;
  addGu(p, recipe.output);
  p.stats.refines = (p.stats.refines || 0) + 1;
  // 炼蛊有小概率获得道痕
  if (outGu && Math.random() < 0.3) {
    const daoMap = { '月':'force','火':'force','水':'qi','雷':'time','风':'time','木':'blood','金':'force','土':'space','毒':'poison','血':'blood','暗':'illusion','光':'soul','兽':'blood','酒':'qi','蛊道':'soul' };
    const markId = daoMap[outGu.type];
    if (markId) {
      addDaoMark(p, markId, 1);
      return { ok:true, msg:`炼蛊成功！获得 ${outGu.name}，并感悟了${DAO_MARKS.find(d=>d.id===markId).name}！` };
    }
  }
  return { ok:true, msg:`炼蛊成功！${recipe.desc}，获得 ${outGu.name}` };
}
function batchRefine(p, recipeId, count) {
  const results = [];
  for (let i = 0; i < count; i++) {
    const r = refineGu(p, recipeId);
    results.push(r.msg);
    if (!r.ok) break;
  }
  return results.join('\n');
}
function clearWasteMaterials(p) {
  if (!p.materials) return '无材料可清理';
  let cleared = 0;
  for (const [id, count] of Object.entries(p.materials)) {
    if (count <= 0) { delete p.materials[id]; cleared++; }
  }
  return cleared > 0 ? `清理了${cleared}种废料` : '无需清理';
}

// ---------- 洞府系统 ----------
function getCaveLevel(p) {
  return CAVE_LEVELS[p.caveLv || 0];
}
function upgradeCave(p) {
  const next = CAVE_LEVELS[(p.caveLv||0) + 1];
  if (!next) return '洞府已至最高级';
  if (p.primeval < next.cost) return `元石不足，需${next.cost}`;
  p.primeval -= next.cost;
  p.caveLv = (p.caveLv||0) + 1;
  return `洞府升级为 ${next.name}！灵田${next.fieldSlots}矿脉${next.mineSlots}仆从${next.servantSlots}`;
}
function plantField(p, fieldTypeId) {
  const cave = getCaveLevel(p);
  if (!p.caveFields) p.caveFields = [];
  if (p.caveFields.length >= cave.fieldSlots) return '灵田已满';
  const ft = SPIRIT_FIELD_TYPES.find(f => f.id === fieldTypeId);
  if (!ft) return '无此灵田类型';
  p.caveFields.push({ type: fieldTypeId, lastCollect: Date.now() });
  return `种植了 ${ft.name}`;
}
function collectField(p, index) {
  if (!p.caveFields || !p.caveFields[index]) return '无此灵田';
  const ft = SPIRIT_FIELD_TYPES.find(f => f.id === p.caveFields[index].type);
  if (!ft) return '无此灵田';
  const elapsed = (Date.now() - p.caveFields[index].lastCollect) / 1000;
  if (elapsed < ft.time) return `${ft.name}尚未成熟（还需${Math.ceil(ft.time - elapsed)}秒）`;
  let amount = ft.amount;
  // 仆从加成
  if (p.caveServants && p.caveServants.includes('herb_gatherer')) amount = Math.ceil(amount * 1.5);
  addMaterial(p, ft.produce, amount);
  p.caveFields[index].lastCollect = Date.now();
  const mat = getMaterialData(ft.produce);
  return `收获了 ${mat.name} ×${amount}`;
}
function collectAllFields(p) {
  if (!p.caveFields || p.caveFields.length === 0) return '无灵田可收获';
  const results = [];
  for (let i = 0; i < p.caveFields.length; i++) {
    const r = collectField(p, i);
    if (!r.includes('尚未')) results.push(r);
  }
  return results.length > 0 ? results.join('\n') : '所有灵田尚未成熟';
}
function buildMine(p, mineTypeId) {
  const cave = getCaveLevel(p);
  if (!p.caveMines) p.caveMines = [];
  if (p.caveMines.length >= cave.mineSlots) return '矿脉已满';
  const mt = MINE_TYPES.find(m => m.id === mineTypeId);
  if (!mt) return '无此矿脉类型';
  p.caveMines.push({ type: mineTypeId, lastCollect: Date.now() });
  return `建造了 ${mt.name}`;
}
function collectMine(p, index) {
  if (!p.caveMines || !p.caveMines[index]) return '无此矿脉';
  const mt = MINE_TYPES.find(m => m.id === p.caveMines[index].type);
  if (!mt) return '无此矿脉';
  const elapsed = (Date.now() - p.caveMines[index].lastCollect) / 1000;
  if (elapsed < mt.time) return `${mt.name}尚未产出（还需${Math.ceil(mt.time - elapsed)}秒）`;
  let primevalGain = mt.produce.primeval || 0;
  if (p.caveServants && p.caveServants.includes('miner')) primevalGain = Math.ceil(primevalGain * 1.5);
  p.primeval += primevalGain;
  p.caveMines[index].lastCollect = Date.now();
  return `收获了 ${primevalGain} 元石`;
}
function collectAllMines(p) {
  if (!p.caveMines || p.caveMines.length === 0) return '无矿脉可收获';
  const results = [];
  for (let i = 0; i < p.caveMines.length; i++) {
    const r = collectMine(p, i);
    if (!r.includes('尚未')) results.push(r);
  }
  return results.length > 0 ? results.join('\n') : '所有矿脉尚未产出';
}
function hireServant(p, servantId) {
  const cave = getCaveLevel(p);
  if (!p.caveServants) p.caveServants = [];
  if (p.caveServants.length >= cave.servantSlots) return '仆从已满';
  const st = SERVANT_TYPES.find(s => s.id === servantId);
  if (!st) return '无此仆从';
  if (p.caveServants.includes(servantId)) return '已雇佣此仆从';
  if (p.primeval < st.cost) return `元石不足，需${st.cost}`;
  p.primeval -= st.cost;
  p.caveServants.push(servantId);
  return `雇佣了 ${st.name}`;
}

// ---------- 杀招搭配预设 ----------
function saveKillmovePreset(p, name, guIds) {
  if (!p.killmovePresets) p.killmovePresets = [];
  if (p.killmovePresets.length >= 5) return '预设已满（最多5套）';
  p.killmovePresets.push({ name, guIds: [...guIds] });
  return `保存了预设「${name}」`;
}
function loadKillmovePreset(p, index) {
  if (!p.killmovePresets || !p.killmovePresets[index]) return '无此预设';
  const preset = p.killmovePresets[index];
  // 卸下当前所有蛊虫
  p.equippedGu = [];
  // 装备预设蛊虫
  for (const guId of preset.guIds) {
    if (hasGu(p, guId)) {
      const r = equipGu(p, guId);
      if (r !== '已装备' && r.includes('不足')) return `切换失败：${r}`;
    }
  }
  return `切换为预设「${preset.name}」`;
}
function deleteKillmovePreset(p, index) {
  if (!p.killmovePresets || !p.killmovePresets[index]) return '无此预设';
  const name = p.killmovePresets[index].name;
  p.killmovePresets.splice(index, 1);
  return `删除了预设「${name}」`;
}

// ---------- 离线产出计算 ----------
function collectOfflineProduction(p) {
  if (!p.caveFields && !p.caveMines) return '';
  const results = [];
  // 收集灵田
  if (p.caveFields) {
    for (let i = 0; i < p.caveFields.length; i++) {
      const ft = SPIRIT_FIELD_TYPES.find(f => f.id === p.caveFields[i].type);
      if (!ft) continue;
      const elapsed = (Date.now() - p.caveFields[i].lastCollect) / 1000;
      if (elapsed >= ft.time) {
        let amount = ft.amount;
        if (p.caveServants && p.caveServants.includes('herb_gatherer')) amount = Math.ceil(amount * 1.5);
        addMaterial(p, ft.produce, amount);
        p.caveFields[i].lastCollect = Date.now();
        const mat = getMaterialData(ft.produce);
        results.push(`${ft.name}产出 ${mat.name}×${amount}`);
      }
    }
  }
  // 收集矿脉
  if (p.caveMines) {
    for (let i = 0; i < p.caveMines.length; i++) {
      const mt = MINE_TYPES.find(m => m.id === p.caveMines[i].type);
      if (!mt) continue;
      const elapsed = (Date.now() - p.caveMines[i].lastCollect) / 1000;
      if (elapsed >= mt.time) {
        let gain = mt.produce.primeval || 0;
        if (p.caveServants && p.caveServants.includes('miner')) gain = Math.ceil(gain * 1.5);
        p.primeval += gain;
        p.caveMines[i].lastCollect = Date.now();
        results.push(`${mt.name}产出 ${gain}元石`);
      }
    }
  }
  return results.length > 0 ? results.join('\n') : '';
}

// 自动保存钩子（在 UI 中调用）
