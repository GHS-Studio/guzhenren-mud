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
    // 蛊虫与装备
    guBag: [],          // 背包中的蛊虫 id 列表
    equippedGu: [],     // 已装备蛊虫 id 列表
    equipBag: [],       // 背包装备 [{id, uid}]
    equipped: { weapon:null, armor:null, accessory:null },
    items: { hp_potion:0, mp_potion:0, exp_pill:0 },
    // 成就与统计
    achievements: [],
    stats: { kills:0, dungeonClears:0, blessingExplores:0, fusions:0, killMoves:0 },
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
  p.maxHp = realm.baseHp + aper.lv * 50;
  p.maxMp = realm.baseMp + aper.lv * 30;
  p.atk = 10 + realm.rank * 8 + aper.lv * 5;
  p.def = 5 + realm.rank * 4 + aper.lv * 3;
  p.spd = 10 + aper.lv * 2;
  p.crit = 5;
  p.dodge = 5;
  p.mpRegen = 0; p.hpRegen = 0;
  p.lifesteal = 0; p.poison = 0; p.burn = 0;
  p.combo = 0; p.reflect = 0; p.ignoreDef = 0; p.freeze = 0;
  // 装备
  for (const slot of ['weapon','armor','accessory']) {
    const eqId = p.equipped[slot];
    if (eqId) {
      const eq = getEquipData(eqId);
      if (eq && eq.effects) applyEffects(p, eq.effects);
    }
  }
  // 蛊虫
  for (const guId of p.equippedGu) {
    const gu = getGuData(guId);
    if (gu && gu.effects) applyEffects(p, gu.effects);
  }
  // 不超过境界加成上限的可控范围
  if (p.hp > p.maxHp) p.hp = p.maxHp;
  if (p.mp > p.maxMp) p.mp = p.maxMp;
  if (p.hp <= 0) p.hp = 1;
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

// ---------- 蛊虫管理 ----------
function addGu(p, id) {
  p.guBag.push(id);
  log(p, `获得蛊虫：${getGuData(id).name}`);
  if (!p.achievements.includes('first_gu')) gainAchievement(p, 'first_gu');
  if (getGuData(id).immortal && !p.achievements.includes('immortal_gu'))
    gainAchievement(p, 'immortal_gu');
}
function hasGu(p, id) { return p.guBag.includes(id); }
function removeGu(p, id) {
  const i = p.guBag.indexOf(id);
  if (i >= 0) { p.guBag.splice(i, 1); return true; }
  return false;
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
  if ((p.items[id]||0) <= 0) return '数量不足';
  p.items[id]--;
  if (id === 'hp_potion') { const h = Math.min(300, p.maxHp - p.hp); p.hp += 300; if (p.hp > p.maxHp) p.hp = p.maxHp; return `回复气血 ${Math.min(300,Math.max(0,h))}`; }
  if (id === 'mp_potion') { const m = Math.min(200, p.maxMp - p.mp); p.mp += 200; if (p.mp > p.maxMp) p.mp = p.maxMp; return `回复真元 ${Math.min(200,Math.max(0,m))}`; }
  if (id === 'exp_pill')  { p.exp += 200; return '获得修为 200'; }
  if (id === 'big_hp_potion') { const h = Math.min(2000, p.maxHp - p.hp); p.hp += 2000; if (p.hp > p.maxHp) p.hp = p.maxHp; return `回复气血 ${Math.min(2000,Math.max(0,h))}`; }
  if (id === 'big_mp_potion') { const m = Math.min(1500, p.maxMp - p.mp); p.mp += 1500; if (p.mp > p.maxMp) p.mp = p.maxMp; return `回复真元 ${Math.min(1500,Math.max(0,m))}`; }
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
  if (result === 'win') {
    p.exp += eTpl.exp;
    p.primeval += eTpl.primeval;
    p.stats.kills++;
    if (p.stats.kills >= 100) gainAchievement(p,'kill_thousand');
    if (p.stats.kills >= 500) gainAchievement(p,'kill_500');
    if (!p.achievements.includes('first_kill')) gainAchievement(p,'first_kill');
    // BOSS 击杀成就
    if (eTpl.boss) {
      if (!p.achievements.includes('boss_slayer')) gainAchievement(p,'boss_slayer');
      if (eTpl.id === 'boss_thousand_eye') gainAchievement(p,'thousand_eye_kill');
      if (eTpl.id === 'boss_blood_demon') gainAchievement(p,'blood_demon_kill');
      if (eTpl.id === 'boss_heaven') gainAchievement(p,'heaven_defy');
    }
    log(p, `击败 ${eTpl.name}，获修为${eTpl.exp}、元石${eTpl.primeval}`);
    logs.push(`【胜利】修为+${eTpl.exp} 元石+${eTpl.primeval}`);
  } else {
    p.hp = 1;
    logs.push(`【失败】你被击败，侥幸留得一命（HP=1）`);
  }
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
    p.exp += d.rewards.exp;
    p.primeval += d.rewards.primeval;
    p.stats.dungeonClears++;
    if (p.stats.dungeonClears >= 5) gainAchievement(p,'dungeon_master');
    logs.push(`【副本通关】修为+${d.rewards.exp} 元石+${d.rewards.primeval}`);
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
  // 额外元石
  const pm = rng(20, 100) * b.minRank;
  p.primeval += pm;
  logs.push(`拾得元石 ${pm}`);
  if (p.primeval >= 10000) gainAchievement(p,'rich_man');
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
function saveGame(p) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(p)); return true; } catch(e){ return false; }
}
function loadGame() {
  try { const s = localStorage.getItem(SAVE_KEY); return s? JSON.parse(s): null; } catch(e){ return null; }
}
function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch(e){} }

// 自动保存钩子（在 UI 中调用）
