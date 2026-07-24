// ====== 蛊真人 MUD - UI 控制层 ======
const UI = {
  player: null,
  currentEvent: null,
  battleCtx: null,   // { enemy, onWin, onLose, kmBuff }
  pendingDungeon: null,
  pendingBlessing: null,
  shopCallback: null,

  // ---------- 启动 ----------
  init() {
    if (loadGame()) document.getElementById('continue-btn').disabled = false;
    this.showTitle();
  },
  showTitle() {
    this.showScreen('title-screen');
  },
  backToTitle() { this.showTitle(); },
  showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
    document.getElementById(id).classList.remove('hidden');
  },
  newGame() { this.showScreen('name-screen'); },
  continueGame() {
    const p = loadGame();
    if (!p) { alert('无存档'); return; }
    this.player = p;
    recalcStats(p);
    this.enterGame();
  },
  confirmName() {
    const name = document.getElementById('name-input').value.trim() || '方源';
    this.player = createPlayer(name);
    recalcStats(this.player);
    this.player.storyNode = 'start';
    saveGame(this.player);
    this.enterGame();
  },
  enterGame() {
    this.showScreen('game-screen');
    this.refreshStatus();
    this.gotoStory(this.player.storyNode || 'start');
  },
  showAbout() {
    this.openPanelText('关于',
      '《蛊真人·修仙模拟器》\n\n' +
      '基于小说《蛊真人》世界观的文字MUD修仙模拟器。\n\n' +
      '· 九转修为体系（1-9转）\n' +
      '· 空窍/蛊虫/装备/融合/杀招系统\n' +
      '· 副本·福地探险\n' +
      '· 多分支剧情与多种结局\n' +
      '· 从古月山寨开启你的蛊道之路\n\n' +
      '提示：游戏会自动存档于本地。');
  },

  // ---------- 状态刷新 ----------
  refreshStatus() {
    const p = this.player;
    document.getElementById('s-name').textContent = p.name;
    const realm = REALMS[p.rank-1];
    document.getElementById('s-realm').textContent = `${p.rank}转·${realm.name}`;
    const aper = APERTURE_LEVELS[p.apertureLv-1];
    document.getElementById('s-aperture').textContent = `${aper.name}·${p.apertureLv}级`;
    this.setBar('hp', p.hp, p.maxHp);
    this.setBar('mp', p.mp, p.maxMp);
    const expInRank = p.exp;
    const expCap = realm.cap;
    this.setBar('exp', Math.min(expInRank, expCap), expCap);
    document.getElementById('s-atk').textContent = p.atk;
    document.getElementById('s-def').textContent = p.def;
    document.getElementById('s-spd').textContent = p.spd;
    document.getElementById('s-crit').textContent = p.crit;
    document.getElementById('s-dodge').textContent = p.dodge;
    document.getElementById('s-stone').textContent = p.primeval;
  },
  setBar(type, cur, max) {
    const pct = max>0 ? (cur/max*100) : 0;
    document.getElementById('s-'+type+'-bar').style.width = pct + '%';
    document.getElementById('s-'+type+'-text').textContent = `${Math.floor(cur)}/${Math.floor(max)}`;
  },

  // ---------- 剧情推进 ----------
  gotoStory(nodeId) {
    if (!nodeId) return;
    if (nodeId === '__shop__') { this.openPanel('shop'); return; }
    const ev = STORY_EVENTS[nodeId];
    if (!ev) { this.appendLog(`[未知节点: ${nodeId}]`); return; }

    // 结局
    if (ev.isEnding) { this.showEnding(ev); return; }

    this.player.storyNode = nodeId;
    this.currentEvent = ev;

    // onEnter 钩子
    if (ev.onEnter) ev.onEnter(this.player);

    // 战斗节点
    if (ev.isBattle) {
      this.startBattle(ev.enemy, ev.onWin, ev.onLose);
      return;
    }
    // 副本节点
    if (ev.isDungeon) {
      this.runDungeonFlow(ev.isDungeon, ev.onExit);
      return;
    }
    // 福地节点
    if (ev.isBlessing) {
      this.runBlessingFlow(ev.isBlessing, ev.onExit);
      return;
    }

    // 渲染场景与文本
    document.getElementById('scene-tag').textContent = ev.scene || '';
    const textEl = document.getElementById('story-text');
    if (Array.isArray(ev.text)) {
      textEl.innerHTML = ev.text.map(t => `<p>${t}</p>`).join('');
    } else {
      textEl.innerHTML = `<p>${ev.text}</p>`;
    }
    this.renderLog();
    this.renderChoices(ev);
    saveGame(this.player);
    this.refreshStatus();
  },

  renderChoices(ev) {
    const box = document.getElementById('choices');
    box.innerHTML = '';
    if (!ev.choices) return;
    ev.choices.forEach((ch, idx) => {
      const available = choiceAvailable(this.player, ch);
      const btn = document.createElement('button');
      btn.className = 'choice-btn' + (available ? '' : ' disabled');
      btn.innerHTML = `${idx+1}. ${ch.text}` + (available ? '' : ' <span class="tag">未达条件</span>');
      if (available) {
        btn.onclick = () => this.choose(ch);
      }
      box.appendChild(btn);
    });
  },

  choose(ch) {
    let effMsg = '';
    if (ch.effect) {
      const r = ch.effect(this.player, this.player.flags);
      if (r) effMsg = r;
    }
    if (effMsg) this.appendLog(effMsg, 'achv');
    this.refreshStatus();
    if (ch.next) this.gotoStory(ch.next);
    else saveGame(this.player);
  },

  appendLog(msg, cls='') {
    const box = document.getElementById('story-log');
    const line = document.createElement('div');
    line.className = 'log-line ' + (cls||'');
    line.textContent = msg;
    box.appendChild(line);
    // 限制日志长度
    while (box.children.length > 30) box.removeChild(box.firstChild);
    box.scrollTop = box.scrollHeight;
  },
  renderLog() {
    const box = document.getElementById('story-log');
    box.innerHTML = '';
    // 显示玩家日志最近几条
    const recent = (this.player.log||[]).slice(0, 6).reverse();
    recent.forEach(l => {
      const line = document.createElement('div');
      line.className = 'log-line';
      if (l.t.startsWith('🏆')) line.classList.add('achv');
      line.textContent = l.t;
      box.appendChild(line);
    });
  },

  // ---------- 战斗 ----------
  startBattle(enemyId, onWin, onLose) {
    const enemy = getEnemyData(enemyId);
    this.battleCtx = { enemy, onWin, onLose, kmBuff:null };
    document.getElementById('battle-overlay').classList.remove('hidden');
    const logBox = document.getElementById('battle-log');
    logBox.innerHTML = `<div>【遭遇】${enemy.name}（${enemy.rank}转）</div>` +
      `<div>敌：HP ${enemy.hp}  ATK ${enemy.atk}  DEF ${enemy.def}</div>` +
      `<div class="muted">你：HP ${this.player.hp}/${this.player.maxHp}  ATK ${this.player.atk}  DEF ${this.player.def}</div>` +
      `<div class="muted">— 选择行动 —</div>`;
    this.renderBattleActions();
  },
  renderBattleActions() {
    const p = this.player;
    const box = document.getElementById('battle-actions');
    box.innerHTML = '';
    const addBtn = (label, fn, cls='') => {
      const b = document.createElement('button');
      b.className = 'mini-btn ' + cls;
      b.textContent = label;
      b.onclick = fn;
      box.appendChild(b);
    };
    addBtn('普通攻击', () => this.battleAttack());
    // 可用杀招
    KILLING_MOVES.forEach(km => {
      if (canUseKillMove(p, km)) {
        addBtn(`【${km.name}】(${km.cost}元)`, () => this.battleUseKillMove(km), 'primary');
      }
    });
    // 丹药
    if ((p.items.hp_potion||0) > 0) addBtn(`回血丹×${p.items.hp_potion}`, () => this.battleUseItem('hp_potion'));
    if ((p.items.mp_potion||0) > 0) addBtn(`回元丹×${p.items.mp_potion}`, () => this.battleUseItem('mp_potion'));
  },
  battleAttack() {
    // 玩家攻击
    const p = this.player, e = this.battleCtx.enemy;
    let dmg = Math.max(1, p.atk - e.def);
    let crit = Math.random()*100 < p.crit;
    if (crit) dmg = Math.floor(dmg*1.8);
    this.battleCtx.eHp = (this.battleCtx.eHp ?? e.hp) - dmg;
    let line = `你攻击 ${e.name}，造成 ${dmg} 伤害${crit?'（暴击！）':''}`;
    if (p.lifesteal) { const h = Math.floor(dmg*p.lifesteal/100); p.hp = Math.min(p.maxHp, p.hp+h); line += `，吸血${h}`; }
    this.battleLogAppend(line, crit?'crit':'');
    this.refreshStatus();
    if (this.battleCtx.eHp <= 0) { return this.battleEnd('win'); }
    this.battleEnemyTurn();
  },
  battleUseKillMove(km) {
    const p = this.player, e = this.battleCtx.enemy;
    const r = useKillMoveInBattle(p, km, e);
    if (!r.ok) { this.battleLogAppend(r.msg); return; }
    this.battleLogAppend(r.msg, 'crit');
    if (r.dmg) { this.battleCtx.eHp = (this.battleCtx.eHp ?? e.hp) - r.dmg; }
    if (r.heal) { p.hp = p.maxHp; }
    if (r.buff) this.battleCtx.kmBuff = r.buff;
    this.refreshStatus();
    this.renderBattleActions();
    if (this.battleCtx.eHp <= 0) { return this.battleEnd('win'); }
    this.battleEnemyTurn();
  },
  battleUseItem(id) {
    const msg = useItem(this.player, id);
    this.battleLogAppend(msg);
    this.refreshStatus();
    this.renderBattleActions();
  },
  battleEnemyTurn() {
    const p = this.player, e = this.battleCtx.enemy;
    let eDmg = Math.max(1, e.atk - (p.def + (this.battleCtx.kmBuff?.def||0)));
    let dodged = Math.random()*100 < p.dodge;
    if (dodged) { this.battleLogAppend(`${e.name} 攻击被你闪避！`); }
    else { p.hp -= eDmg; this.battleLogAppend(`${e.name} 攻击你，造成 ${eDmg} 伤害`); }
    if (this.battleCtx.kmBuff) { this.battleCtx.kmBuff.rounds = (this.battleCtx.kmBuff.rounds||0)-1; if(this.battleCtx.kmBuff.rounds<=0) this.battleCtx.kmBuff=null; }
    this.refreshStatus();
    if (p.hp <= 0) { p.hp = 0; return this.battleEnd('lose'); }
    this.renderBattleActions();
  },
  battleEnd(result) {
    const e = this.battleCtx.enemy;
    const p = this.player;
    if (result === 'win') {
      p.exp += e.exp; p.primeval += e.primeval;
      p.stats.kills = (p.stats.kills||0)+1;
      if (!p.achievements.includes('first_kill')) gainAchievement(p,'first_kill');
      if (p.stats.kills >= 100) gainAchievement(p,'kill_thousand');
      log(p, `击败 ${e.name}，修为+${e.exp} 元石+${e.primeval}`);
      this.battleLogAppend(`【胜利】修为+${e.exp} 元石+${e.primeval}`, 'victory');
    } else {
      this.battleLogAppend('【失败】你被击败……', 'defeat');
      gainAchievement(p,'killed_by_beast');
    }
    this.refreshStatus();
    saveGame(p);
    // 显示继续按钮
    const box = document.getElementById('battle-actions');
    box.innerHTML = '';
    const b = document.createElement('button');
    b.className = 'mini-btn primary';
    b.textContent = result==='win' ? '继续' : '黯然离去';
    b.onclick = () => {
      document.getElementById('battle-overlay').classList.add('hidden');
      const next = result==='win' ? this.battleCtx.onWin : this.battleCtx.onLose;
      this.battleCtx = null;
      if (next) this.gotoStory(next);
    };
    box.appendChild(b);
  },
  battleFlee() {
    if (!confirm('逃跑将视为战斗失败，确定？')) return;
    document.getElementById('battle-overlay').classList.add('hidden');
    const next = this.battleCtx?.onLose;
    this.battleCtx = null;
    if (next) this.gotoStory(next);
  },
  battleLogAppend(msg, cls='') {
    const box = document.getElementById('battle-log');
    const line = document.createElement('div');
    line.className = cls;
    line.textContent = msg;
    box.appendChild(line);
    box.scrollTop = box.scrollHeight;
  },

  // ---------- 副本流程 ----------
  runDungeonFlow(dungeonId, exitNode) {
    const p = this.player;
    const d = getDungeonData(dungeonId);
    if (!d) { this.gotoStory(exitNode); return; }
    if (p.rank < d.minRank) {
      this.appendLog(`修为不足，需${d.minRank}转方可进入${d.name}`, 'lose');
      this.gotoStory(exitNode);
      return;
    }
    // 弹窗展示副本信息并执行
    const body = document.getElementById('panel-body');
    document.getElementById('panel-title').textContent = '副本·' + d.name;
    body.innerHTML = `<p class="muted">${d.desc}</p>` +
      `<p>推荐修为：${d.minRank}转</p><p>战斗场次：${d.encounters}</p>` +
      `<p>奖励：修为+${d.rewards.exp} 元石+${d.rewards.primeval}</p>` +
      `<div class="btn-row"><button class="btn primary" id="dg-go">进入</button>` +
      `<button class="btn" id="dg-cancel">离开</button></div>`;
    document.getElementById('overlay').classList.remove('hidden');
    document.getElementById('dg-go').onclick = () => {
      document.getElementById('overlay').classList.add('hidden');
      const r = runDungeon(p, dungeonId);
      // 显示结果
      this.showDungeonResult(r.logs, exitNode);
    };
    document.getElementById('dg-cancel').onclick = () => {
      document.getElementById('overlay').classList.add('hidden');
      this.gotoStory(exitNode);
    };
  },
  showDungeonResult(logs, exitNode) {
    const body = document.getElementById('panel-body');
    document.getElementById('panel-title').textContent = '副本结算';
    body.innerHTML = `<div class="battle-log" style="max-height:60vh">${logs.map(l=>`<div>${l}</div>`).join('')}</div>` +
      `<div class="btn-row"><button class="btn primary" id="dg-done">继续</button></div>`;
    document.getElementById('overlay').classList.remove('hidden');
    document.getElementById('dg-done').onclick = () => {
      document.getElementById('overlay').classList.add('hidden');
      this.refreshStatus();
      this.renderLog();
      this.gotoStory(exitNode);
    };
  },

  // ---------- 福地流程 ----------
  runBlessingFlow(blessingId, exitNode) {
    const p = this.player;
    const b = getBlessingData(blessingId);
    if (!b) { this.gotoStory(exitNode); return; }
    if (p.rank < b.minRank) {
      this.appendLog(`修为不足，需${b.minRank}转`, 'lose');
      this.gotoStory(exitNode); return;
    }
    if (p.primeval < b.cost) {
      this.appendLog(`元石不足，需${b.cost}`, 'lose');
      this.gotoStory(exitNode); return;
    }
    const body = document.getElementById('panel-body');
    document.getElementById('panel-title').textContent = '福地·' + b.name;
    body.innerHTML = `<p class="muted">${b.desc}</p>` +
      `<p>所需修为：${b.minRank}转</p><p>消耗元石：${b.cost}</p>` +
      `<p>可能获得：${b.drops.map(id=>getGuData(id)?.name||getEquipData(id)?.name).join('、')}</p>` +
      `<div class="btn-row"><button class="btn primary" id="bl-go">探索</button>` +
      `<button class="btn" id="bl-cancel">离开</button></div>`;
    document.getElementById('overlay').classList.remove('hidden');
    document.getElementById('bl-go').onclick = () => {
      document.getElementById('overlay').classList.add('hidden');
      const r = exploreBlessing(p, blessingId);
      this.showBlessingResult(r.logs, exitNode);
    };
    document.getElementById('bl-cancel').onclick = () => {
      document.getElementById('overlay').classList.add('hidden');
      this.gotoStory(exitNode);
    };
  },
  showBlessingResult(logs, exitNode) {
    const body = document.getElementById('panel-body');
    document.getElementById('panel-title').textContent = '探索所得';
    body.innerHTML = `<div class="battle-log" style="max-height:60vh">${logs.map(l=>`<div>${l}</div>`).join('')}</div>` +
      `<div class="btn-row"><button class="btn primary" id="bl-done">继续</button></div>`;
    document.getElementById('overlay').classList.add('hidden');
    document.getElementById('overlay').classList.remove('hidden');
    document.getElementById('bl-done').onclick = () => {
      document.getElementById('overlay').classList.add('hidden');
      this.refreshStatus();
      this.renderLog();
      this.gotoStory(exitNode);
    };
  },

  // ---------- 面板 ----------
  openPanel(type) {
    const body = document.getElementById('panel-body');
    const title = document.getElementById('panel-title');
    document.getElementById('overlay').classList.remove('hidden');
    switch(type) {
      case 'gu': title.textContent='蛊虫·空窍'; this.renderGuPanel(body); break;
      case 'equip': title.textContent='装备'; this.renderEquipPanel(body); break;
      case 'fusion': title.textContent='蛊虫融合'; this.renderFusionPanel(body); break;
      case 'killmove': title.textContent='仙道杀招'; this.renderKillMovePanel(body); break;
      case 'dungeon': title.textContent='副本'; this.renderDungeonPanel(body); break;
      case 'blessing': title.textContent='福地'; this.renderBlessingPanel(body); break;
      case 'shop': title.textContent='商铺'; this.renderShopPanel(body); break;
      case 'achieve': title.textContent='成就'; this.renderAchievePanel(body); break;
      case 'menu': title.textContent='菜单'; this.renderMenuPanel(body); break;
    }
  },
  openPanelText(title, text) {
    document.getElementById('panel-title').textContent = title;
    document.getElementById('panel-body').innerHTML =
      `<div style="white-space:pre-wrap; line-height:1.9; font-size:14px;">${text}</div>` +
      `<div class="btn-row"><button class="btn primary" onclick="UI.closePanel()">关闭</button></div>`;
    document.getElementById('overlay').classList.remove('hidden');
  },
  closePanel() {
    document.getElementById('overlay').classList.add('hidden');
    saveGame(this.player);
  },

  // 蛊虫面板
  renderGuPanel(body) {
    const p = this.player;
    const aper = APERTURE_LEVELS[p.apertureLv-1];
    let html = `<div class="list-item"><div class="info">
      <div class="name">空窍：${aper.name}（${p.apertureLv}级）</div>
      <div class="desc">蛊槽 ${p.equippedGu.length}/${aper.slots}，可装备蛊虫上限 ${aper.maxGuGrade}转</div>
    </div></div>`;
    html += '<div class="muted" style="margin:8px 0">已装备蛊虫：</div>';
    if (p.equippedGu.length === 0) html += '<div class="empty-tip">尚未装备蛊虫</div>';
    p.equippedGu.forEach(id => {
      const g = getGuData(id);
      html += this.guItemHtml(g, true);
    });
    html += '<div class="muted" style="margin:12px 0 8px">背包蛊虫：</div>';
    if (p.guBag.length === 0) html += '<div class="empty-tip">背包空空如也</div>';
    p.guBag.forEach(id => {
      const g = getGuData(id);
      html += this.guItemHtml(g, false);
    });
    body.innerHTML = html + `<div class="btn-row"><button class="btn" onclick="UI.closePanel()">关闭</button></div>`;
    this.bindGuEvents();
  },
  guItemHtml(g, equipped) {
    const effStr = Object.entries(g.effects||{}).map(([k,v])=>`${k}+${v}`).join(' ');
    return `<div class="list-item" data-gu="${g.id}" data-equipped="${equipped}">
      <div class="grade g${g.grade}">${g.grade}转</div>
      <div class="info">
        <div class="name">${g.name} ${g.immortal?'<span class="equipped-tag">仙</span>':''} ${equipped?'<span class="equipped-tag">已装</span>':''}</div>
        <div class="desc">${g.desc}</div>
        <div class="effects">${effStr}</div>
        <div class="actions">
          ${equipped ? `<button class="mini-btn" data-act="unequip">卸下</button>` :
            `<button class="mini-btn primary" data-act="equip">装备</button>`}
        </div>
      </div>
    </div>`;
  },
  bindGuEvents() {
    document.querySelectorAll('#panel-body .list-item[data-gu]').forEach(el => {
      const id = el.dataset.gu;
      const equipped = el.dataset.equipped === 'true';
      const btn = el.querySelector('[data-act]');
      if (!btn) return;
      btn.onclick = () => {
        const msg = equipped ? unequipGu(this.player, id) : equipGu(this.player, id);
        this.flashToast(msg);
        this.renderGuPanel(document.getElementById('panel-body'));
        this.refreshStatus();
      };
    });
  },

  // 装备面板
  renderEquipPanel(body) {
    const p = this.player;
    let html = '<div class="muted" style="margin:8px 0">当前装备：</div>';
    ['weapon','armor','accessory'].forEach(slot => {
      const id = p.equipped[slot];
      const slotName = {weapon:'武器',armor:'防具',accessory:'饰品'}[slot];
      if (id) {
        const e = getEquipData(id);
        const eff = Object.entries(e.effects||{}).map(([k,v])=>`${k}+${v}`).join(' ');
        html += `<div class="list-item"><div class="grade g${e.grade}">${e.grade}转</div>
          <div class="info"><div class="name">${slotName}：${e.name}</div>
          <div class="desc">${e.desc}</div><div class="effects">${eff}</div>
          <div class="actions"><button class="mini-btn" data-unequip-slot="${slot}">卸下</button></div></div></div>`;
      } else {
        html += `<div class="list-item"><div class="info"><div class="name">${slotName}：<span class="muted">无</span></div></div></div>`;
      }
    });
    html += '<div class="muted" style="margin:12px 0 8px">背包装备：</div>';
    if (p.equipBag.length === 0) html += '<div class="empty-tip">背包空空如也</div>';
    p.equipBag.forEach(item => {
      const e = getEquipData(item.id);
      const eff = Object.entries(e.effects||{}).map(([k,v])=>`${k}+${v}`).join(' ');
      html += `<div class="list-item"><div class="grade g${e.grade}">${e.grade}转</div>
        <div class="info"><div class="name">${e.name} <span class="muted">(${e.slot})</span></div>
        <div class="desc">${e.desc}</div><div class="effects">${eff}</div>
        <div class="actions">
          <button class="mini-btn primary" data-equip-uid="${item.uid}">装备</button>
        </div></div></div>`;
    });
    body.innerHTML = html + `<div class="btn-row"><button class="btn" onclick="UI.closePanel()">关闭</button></div>`;
    // 绑定
    body.querySelectorAll('[data-unequip-slot]').forEach(b => b.onclick = () => {
      this.flashToast(unequipItem(this.player, b.dataset.unequipSlot));
      this.renderEquipPanel(body); this.refreshStatus();
    });
    body.querySelectorAll('[data-equip-uid]').forEach(b => b.onclick = () => {
      this.flashToast(equipItem(this.player, b.dataset.equipUid));
      this.renderEquipPanel(body); this.refreshStatus();
    });
  },

  // 融合面板
  renderFusionPanel(body) {
    const p = this.player;
    let html = '<div class="muted" style="margin-bottom:8px">选择2只蛊虫进行融合（需对应配方）：</div>';
    if (p.guBag.length < 2) {
      html += '<div class="empty-tip">蛊虫不足，至少需要2只</div>';
    } else {
      // 已选
      html += `<div id="fusion-selected" class="list-item"><div class="info">
        <div class="name">已选：<span id="fusion-names">无</span></div></div></div>`;
      p.guBag.forEach(id => {
        const g = getGuData(id);
        html += `<div class="list-item"><div class="grade g${g.grade}">${g.grade}转</div>
          <div class="info"><div class="name">${g.name}</div><div class="desc">${g.desc}</div>
          <div class="actions"><button class="mini-btn" data-fuse-id="${id}">选择</button></div></div></div>`;
      });
      html += `<div class="btn-row"><button class="btn primary" id="fuse-do">融合</button></div>`;
    }
    html += '<div class="muted" style="margin:14px 0 6px">已知配方：</div>';
    FUSION_RECIPES.forEach(r => {
      const out = getGuData(r.output);
      html += `<div class="list-item"><div class="info">
        <div class="name">${r.inputs.map(i=>getGuData(i).name).join(' + ')} → ${out.name}</div>
        <div class="desc">${r.desc}（消耗${r.cost}元石）</div></div></div>`;
    });
    body.innerHTML = html + `<div class="btn-row"><button class="btn" onclick="UI.closePanel()">关闭</button></div>`;
    this.fusionSelected = [];
    body.querySelectorAll('[data-fuse-id]').forEach(b => {
      b.onclick = () => {
        const id = b.dataset.fuseId;
        const idx = this.fusionSelected.indexOf(id);
        if (idx >= 0) this.fusionSelected.splice(idx, 1);
        else if (this.fusionSelected.length < 2) this.fusionSelected.push(id);
        else this.flashToast('最多选2只');
        this.updateFusionSelected();
      };
    });
    const doBtn = body.querySelector('#fuse-do');
    if (doBtn) doBtn.onclick = () => {
      if (this.fusionSelected.length !== 2) { this.flashToast('请选2只'); return; }
      const r = doFusion(p, [...this.fusionSelected]);
      this.flashToast(r.msg);
      if (r.ok) { this.fusionSelected = []; this.renderFusionPanel(body); this.refreshStatus(); }
    };
  },
  updateFusionSelected() {
    const el = document.getElementById('fusion-names');
    if (!el) return;
    el.textContent = this.fusionSelected.length ?
      this.fusionSelected.map(id=>getGuData(id).name).join(' + ') : '无';
  },

  // 杀招面板
  renderKillMovePanel(body) {
    const p = this.player;
    let html = '<div class="muted" style="margin-bottom:8px">仙道杀招需装备对应蛊虫方可释放：</div>';
    KILLING_MOVES.forEach(km => {
      const has = km.requires.every(id => p.equippedGu.includes(id) || p.guBag.includes(id));
      const canUse = canUseKillMove(p, km);
      html += `<div class="list-item ${canUse?'':'locked'}"><div class="info">
        <div class="name">${km.name} ${km.immortal?'<span class="equipped-tag">仙</span>':''}</div>
        <div class="desc">${km.desc}</div>
        <div class="effects">需求：${km.requires.map(id=>getGuData(id).name).join('、')} | 真元消耗 ${km.cost}
          ${km.power?` | 威力 ${km.power}`:''}</div>
        <div class="actions">${has?(canUse?'<span class="equipped-tag">战斗中可用</span>':'<span class="locked">真元不足</span>'):'<span class="locked">蛊虫不全</span>'}</div>
      </div></div>`;
    });
    html += `<div class="btn-row"><button class="btn" onclick="UI.closePanel()">关闭</button></div>`;
    body.innerHTML = html;
  },

  // 副本面板（自由挑战）
  renderDungeonPanel(body) {
    const p = this.player;
    let html = '<div class="muted" style="margin-bottom:8px">自由挑战副本（独立于剧情）：</div>';
    DUNGEONS.forEach(d => {
      const can = p.rank >= d.minRank;
      html += `<div class="list-item ${can?'':'locked'}"><div class="grade g${d.minRank}">${d.minRank}转</div>
        <div class="info"><div class="name">${d.name}</div>
        <div class="desc">${d.desc}</div>
        <div class="effects">推荐${d.minRank}转 | ${d.encounters}战 | 修为+${d.rewards.exp} 元石+${d.rewards.primeval}</div>
        <div class="actions">${can?`<button class="mini-btn primary" data-dg="${d.id}">挑战</button>`:'<span class="locked">修为不足</span>'}</div>
      </div></div>`;
    });
    body.innerHTML = html + `<div class="btn-row"><button class="btn" onclick="UI.closePanel()">关闭</button></div>`;
    body.querySelectorAll('[data-dg]').forEach(b => b.onclick = () => {
      const r = runDungeon(p, b.dataset.dg);
      this.showDungeonResult(r.logs, p.storyNode);
    });
  },

  // 福地面板
  renderBlessingPanel(body) {
    const p = this.player;
    let html = '<div class="muted" style="margin-bottom:8px">福地探索（消耗元石，获取蛊虫/装备）：</div>';
    BLESSING_LANDS.forEach(b => {
      const can = p.rank >= b.minRank && p.primeval >= b.cost;
      html += `<div class="list-item ${can?'':'locked'}"><div class="grade g${b.minRank}">${b.minRank}转</div>
        <div class="info"><div class="name">${b.name}</div>
        <div class="desc">${b.desc}</div>
        <div class="effects">需${b.minRank}转 | 耗${b.cost}元石 | 可能：${b.drops.map(id=>getGuData(id)?.name||getEquipData(id)?.name).join('、')}</div>
        <div class="actions">${can?`<button class="mini-btn primary" data-bl="${b.id}">探索</button>`:'<span class="locked">条件不足</span>'}</div>
      </div></div>`;
    });
    body.innerHTML = html + `<div class="btn-row"><button class="btn" onclick="UI.closePanel()">关闭</button></div>`;
    body.querySelectorAll('[data-bl]').forEach(b => b.onclick = () => {
      const r = exploreBlessing(p, b.dataset.bl);
      this.showBlessingResult(r.logs, p.storyNode);
    });
  },

  // 商店面板
  renderShopPanel(body) {
    const p = this.player;
    let html = `<div class="muted" style="margin-bottom:8px">当前元石：${p.primeval}</div>`;
    SHOP_ITEMS.forEach(s => {
      const name = s.name || getGuData(s.id)?.name || getEquipData(s.id)?.name;
      const desc = s.desc || getGuData(s.id)?.desc || getEquipData(s.id)?.desc || '';
      const can = p.primeval >= s.price;
      html += `<div class="list-item"><div class="info">
        <div class="name">${name} <span class="muted">(${s.type})</span></div>
        <div class="desc">${desc}</div>
        <div class="effects">价格：${s.price} 元石</div>
        <div class="actions">${can?`<button class="mini-btn primary" data-buy="${s.id}">购买</button>`:'<span class="locked">元石不足</span>'}</div>
      </div></div>`;
    });
    html += '<div class="muted" style="margin:14px 0 6px">出售（背包）：</div>';
    p.guBag.forEach(id => {
      const g = getGuData(id);
      const price = g.grade * 30;
      html += `<div class="list-item"><div class="grade g${g.grade}">${g.grade}转</div>
        <div class="info"><div class="name">${g.name}</div>
        <div class="actions"><button class="mini-btn danger" data-sell-gu="${id}">售 ${price}</button></div></div></div>`;
    });
    p.equipBag.forEach(item => {
      const e = getEquipData(item.id);
      const price = e.grade * 40;
      html += `<div class="list-item"><div class="grade g${e.grade}">${e.grade}转</div>
        <div class="info"><div class="name">${e.name}</div>
        <div class="actions"><button class="mini-btn danger" data-sell-equip="${item.id}">售 ${price}</button></div></div></div>`;
    });
    body.innerHTML = html + `<div class="btn-row"><button class="btn" onclick="UI.closePanel()">关闭</button></div>`;
    body.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => {
      this.flashToast(buyItem(p, b.dataset.buy));
      this.renderShopPanel(body); this.refreshStatus();
    });
    body.querySelectorAll('[data-sell-gu]').forEach(b => b.onclick = () => {
      this.flashToast(sellItem(p, 'gu', b.dataset.sellGu));
      this.renderShopPanel(body); this.refreshStatus();
    });
    body.querySelectorAll('[data-sell-equip]').forEach(b => b.onclick = () => {
      this.flashToast(sellItem(p, 'equip', b.dataset.sellEquip));
      this.renderShopPanel(body); this.refreshStatus();
    });
  },

  // 成就面板
  renderAchievePanel(body) {
    const p = this.player;
    let html = `<div class="muted" style="margin-bottom:8px">已解锁 ${p.achievements.length}/${ACHIEVEMENTS.length}</div>`;
    ACHIEVEMENTS.forEach(a => {
      const got = p.achievements.includes(a.id);
      html += `<div class="achv-item ${got?'unlocked':'locked'}">
        <div class="icon">${got?'🏆':'🔒'}</div>
        <div class="info"><div class="name">${got?a.name:'???'}</div>
        <div class="desc">${got?a.desc:'未解锁'}</div></div></div>`;
    });
    // 统计
    html += '<div class="muted" style="margin:14px 0 6px">游戏统计：</div>';
    html += `<div class="list-item"><div class="info">
      <div class="desc">击败敌人：${p.stats.kills||0}</div>
      <div class="desc">副本通关：${p.stats.dungeonClears||0}</div>
      <div class="desc">福地探索：${p.stats.blessingExplores||0}</div>
      <div class="desc">蛊虫融合：${p.stats.fusions||0}</div>
      <div class="desc">杀招释放：${p.stats.killMoves||0}</div>
    </div></div>`;
    body.innerHTML = html + `<div class="btn-row"><button class="btn" onclick="UI.closePanel()">关闭</button></div>`;
  },

  // 菜单面板
  renderMenuPanel(body) {
    const p = this.player;
    let html = `<div class="list-item"><div class="info">
      <div class="name">${p.name}</div>
      <div class="desc">${p.rank}转·${REALMS[p.rank-1].name} | ${APERTURE_LEVELS[p.apertureLv-1].name}</div>
      <div class="desc">元石 ${p.primeval} | 蛊虫 ${p.guBag.length} | 装备 ${p.equipBag.length}</div>
    </div></div>`;
    html += `<div class="list-item"><div class="info"><div class="name">使用丹药</div>`;
    html += `<div class="actions">
      <button class="mini-btn" data-use="hp_potion">回血丹×${p.items.hp_potion||0}</button>
      <button class="mini-btn" data-use="mp_potion">回元丹×${p.items.mp_potion||0}</button>
      <button class="mini-btn" data-use="exp_pill">培元丹×${p.items.exp_pill||0}</button>
    </div></div></div>`;
    html += `<div class="btn-row"><button class="btn primary" onclick="UI.saveManual()">保存游戏</button></div>`;
    html += `<div class="btn-row"><button class="btn" onclick="UI.closePanel()">关闭</button></div>`;
    html += `<div class="btn-row"><button class="btn danger" onclick="UI.confirmReset()">重新开始</button></div>`;
    body.innerHTML = html;
    body.querySelectorAll('[data-use]').forEach(b => b.onclick = () => {
      this.flashToast(useItem(p, b.dataset.use));
      this.renderMenuPanel(body); this.refreshStatus();
    });
  },
  saveManual() {
    if (saveGame(this.player)) this.flashToast('已保存');
    else this.flashToast('保存失败');
  },
  confirmReset() {
    if (confirm('确定重新开始？当前进度将被清除！')) {
      clearSave();
      this.player = null;
      this.closePanel();
      this.showTitle();
      if (loadGame()) document.getElementById('continue-btn').disabled = false;
      else document.getElementById('continue-btn').disabled = true;
    }
  },

  // 结局
  showEnding(ev) {
    document.getElementById('overlay').classList.add('hidden');
    this.showScreen('game-screen');
    document.getElementById('scene-tag').textContent = ev.scene;
    const textEl = document.getElementById('story-text');
    textEl.innerHTML = `<div class="ending-screen">
      <div class="ending-title">${ev.text[0].replace(/【|】/g,'')}</div>
      ${ev.text.slice(1).map(t=>`<p>${t}</p>`).join('')}
    </div>`;
    document.getElementById('story-log').innerHTML = '';
    document.getElementById('choices').innerHTML =
      `<button class="btn primary" onclick="UI.afterEnding()">查看结算 / 重新开始</button>`;
    // 记录结局成就
    const endingAch = 'ending_'+ev.endingId;
    if (!this.player.achievements.includes(endingAch)) {
      this.player.achievements.push(endingAch);
      log(this.player, `🏆 达成结局：${ev.text[0]}`);
    }
    saveGame(this.player);
  },
  afterEnding() {
    const p = this.player;
    let achList = ACHIEVEMENTS.filter(a=>p.achievements.includes(a.id)).map(a=>`🏆 ${a.name}`).join('\n');
    this.openPanelText('本局结算',
      `主角：${p.name}\n修为：${p.rank}转·${REALMS[p.rank-1].name}\n空窍：${APERTURE_LEVELS[p.apertureLv-1].name}\n` +
      `击败敌人：${p.stats.kills||0}\n副本通关：${p.stats.dungeonClears||0}\n` +
      `福地探索：${p.stats.blessingExplores||0}\n融合次数：${p.stats.fusions||0}\n\n` +
      `已解锁成就：\n${achList||'无'}\n\n` +
      `点击"重新开始"可开启新的蛊道旅程。`);
    // 替换按钮为重新开始
    setTimeout(() => {
      const body = document.getElementById('panel-body');
      const btn = document.createElement('div');
      btn.className = 'btn-row';
      btn.innerHTML = `<button class="btn danger" onclick="UI.confirmReset()">重新开始</button>`;
      body.appendChild(btn);
    }, 50);
  },

  // 轻提示
  flashToast(msg) {
    let t = document.getElementById('toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'toast';
      t.style.cssText = 'position:fixed;left:50%;bottom:120px;transform:translateX(-50%);' +
        'background:rgba(0,0,0,.85);color:#d4af37;padding:8px 16px;border-radius:6px;' +
        'border:1px solid #d4af37;font-size:13px;z-index:9999;max-width:80%;text-align:center;' +
        'transition:opacity .3s;';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.opacity = '1';
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => { t.style.opacity = '0'; }, 1800);
  }
};

// 启动
window.addEventListener('DOMContentLoaded', () => UI.init());
