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
    this.checkDisclaimer();
  },
  checkDisclaimer() {
    const agreed = localStorage.getItem('gz_disclaimer_agreed');
    if (!agreed) {
      this.showDisclaimer();
    }
    const cb = document.getElementById('disclaimer-agree');
    if (cb) {
      cb.addEventListener('change', (e) => {
        document.getElementById('disclaimer-confirm-btn').disabled = !e.target.checked;
      });
    }
  },
  showDisclaimer() {
    document.getElementById('disclaimer-overlay').classList.remove('hidden');
  },
  hideDisclaimer() {
    document.getElementById('disclaimer-overlay').classList.add('hidden');
  },
  disclaimerConfirm() {
    const cb = document.getElementById('disclaimer-agree');
    if (!cb.checked) return;
    localStorage.setItem('gz_disclaimer_agreed', '1');
    this.hideDisclaimer();
  },
  disclaimerDecline() {
    if (confirm('拒绝声明将无法继续游戏。\n确定要退出吗？')) {
      document.body.innerHTML = '<div style="color:#888;text-align:center;padding:80px 20px;font-size:14px;">您已拒绝免责声明，游戏无法继续。<br>请刷新页面重新开始。</div>';
    }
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
    const version = 'v1.3.4';
    const changelog = `
      <div style="margin-top:14px; font-size:12px; color:var(--muted); text-align:left;">
        <div style="color:var(--gold); font-weight:bold; margin-bottom:6px;">📋 更新日志</div>
        <div style="margin-bottom:8px;">
          <div style="color:var(--text);">v1.3.4 · 2026-07-28</div>
          <div style="line-height:1.8; padding-left:8px; margin-top:4px;">
            · 重构战力系统：使用平方根增长，避免高境界碾压<br>
            · 放缓游戏进度：经验获取减半<br>
            · 统一突破修为和显示修为<br>
            · 商店购买装备/蛊虫后可立即装备<br>
            · 新增蛊虫图鉴，与成就系统合并<br>
            · 界面优化：选项区域改为可滚动列表
          </div>
        </div>
        <div style="margin-bottom:8px;">
          <div style="color:var(--text);">v1.3.3 · 之前版本</div>
          <div style="line-height:1.8; padding-left:8px; margin-top:4px;">
            · 背包/空窍/蛊市系统<br>
            · 健康状态与受伤机制<br>
            · 世界频道随机事件<br>
            · 突破成功率显示<br>
            · 更多蛊虫数据
          </div>
        </div>
      </div>
    `;
    const html = `
        <div style="text-align:center; padding:20px 0 10px;">
          <div style="font-size:28px; font-weight:900; color:var(--gold); letter-spacing:8px; margin-bottom:4px;">蛊真人</div>
          <div style="font-size:14px; color:var(--moon); letter-spacing:4px;">修仙模拟器</div>
          <div style="font-size:12px; color:var(--muted); margin-top:8px;">版本 ${version}</div>
        </div>
        <div style="padding:10px 0; border-top:1px solid var(--border); border-bottom:1px solid var(--border);">
          <div style="font-size:13px; color:var(--muted); line-height:1.9;">
            基于小说《蛊真人》世界观的文字MUD修仙模拟器。<br><br>
            · 九转修为体系（1-9转）<br>
            · 空窍/蛊虫/装备/融合/杀招系统<br>
            · 副本·福地探险<br>
            · 多分支剧情与多种结局<br>
            · 随机事件奇遇系统<br>
            · 从古月山寨开启你的蛊道之路
          </div>
        </div>
        ${changelog}
        <div style="margin-top:14px; font-size:12px; color:var(--muted); text-align:center;">
          游戏会自动存档于本地
        </div>
        <div class="btn-row" style="margin-top:16px;">
          <button class="btn primary" onclick="window.open('https://github.com/ccccshark/guzhenren-mud', '_blank')">
            GitHub 仓库
          </button>
        </div>
        <div class="btn-row" style="margin-top:10px;">
          <button class="btn" onclick="UI.closePanel()">关闭</button>
        </div>
    `;
    document.getElementById('panel-title').textContent = '关于';
    document.getElementById('panel-body').innerHTML = html;
    document.getElementById('overlay').classList.remove('hidden');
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
    // 统一突破修为和显示修为：显示总修为和当前境界需求
    const expCap = realm.cap;
    const expProgress = Math.min(p.exp, expCap);
    this.setBar('exp', expProgress, expCap);
    // 如果修为已满，在文本中显示提示
    const expText = document.getElementById('s-exp-text');
    if (expText) {
      if (p.exp >= expCap) {
        expText.textContent = `已满(${Math.floor(p.exp)}) → 可突破`;
        expText.style.color = 'var(--gold)';
      } else {
        expText.textContent = `${Math.floor(p.exp)}/${expCap}`;
        expText.style.color = '';
      }
    }
    document.getElementById('s-atk').textContent = p.atk;
    document.getElementById('s-def').textContent = p.def;
    document.getElementById('s-spd').textContent = p.spd;
    document.getElementById('s-crit').textContent = p.crit;
    document.getElementById('s-dodge').textContent = p.dodge;
    document.getElementById('s-stone').textContent = p.primeval;
    // 健康状态
    const hs = getHealthState(p);
    const healthEl = document.getElementById('s-health');
    if (healthEl) {
      healthEl.textContent = hs.name;
      const colors = ['var(--jade)','var(--gold)','var(--orange)','var(--blood)','#ff3333'];
      healthEl.style.color = colors[Math.min(p.healthLevel, 4)];
    }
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
      const enemyId = typeof ev.getEnemy === 'function' ? ev.getEnemy(this.player) : ev.enemy;
      this.startBattle(enemyId, ev.onWin, ev.onLose);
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
    let textContent = ev.text;
    if (typeof textContent === 'function') textContent = textContent(this.player);
    if (Array.isArray(textContent)) {
      textEl.innerHTML = textContent.map(t => `<p>${t}</p>`).join('');
    } else {
      textEl.innerHTML = `<p>${textContent}</p>`;
    }
    this.renderLog();
    this.renderChoices(ev);
    saveGame(this.player);
    this.refreshStatus();
  },

  renderChoices(ev) {
    const box = document.getElementById('choices');
    box.innerHTML = '';
    let choices = ev.choices;
    if (typeof choices === 'function') choices = choices(this.player);
    if (!choices) return;
    choices.forEach((ch, idx) => {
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
      case 'bag': title.textContent='背包'; this.renderBagPanel(body); break;
      case 'aperture': title.textContent='空窍'; this.renderAperturePanel(body); break;
      case 'market': title.textContent='蛊市'; this.renderMarketPanel(body); break;
      case 'gu': title.textContent='蛊虫·空窍'; this.renderGuPanel(body); break;
      case 'equip': title.textContent='装备'; this.renderEquipPanel(body); break;
      case 'fusion': title.textContent='蛊虫融合'; this.renderFusionPanel(body); break;
      case 'killmove': title.textContent='仙道杀招'; this.renderKillMovePanel(body); break;
      case 'dungeon': title.textContent='副本'; this.renderDungeonPanel(body); break;
      case 'blessing': title.textContent='福地'; this.renderBlessingPanel(body); break;
      case 'shop': title.textContent='商铺'; this.renderShopPanel(body); break;
      case 'achieve': title.textContent='成就'; this.renderAchievePanel(body); break;
      case 'menu': title.textContent='菜单'; this.renderMenuPanel(body); break;
      case 'world': title.textContent='世界频道'; this.renderWorldPanel(body); break;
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

  // 背包面板
  renderBagPanel(body) {
    const p = this.player;
    let html = `<div class="list-item"><div class="info">
      <div class="name">蛊虫（${p.guBag.length}）</div>
      <div class="desc">点击蛊虫可放入空窍或出售</div>
    </div></div>`;
    if (p.guBag.length === 0) {
      html += '<div class="empty-tip">背包空空如也，快去获取蛊虫吧</div>';
    } else {
      p.guBag.forEach(id => {
        const g = getGuData(id);
        const equipped = p.equippedGu.includes(id);
        const price = getGuSellPrice(id);
        const effStr = Object.entries(g.effects||{}).map(([k,v])=>`${k}+${v}`).join(' ');
        html += `<div class="list-item" data-bag-gu="${id}">
          <div class="grade g${g.grade}">${g.grade}转</div>
          <div class="info">
            <div class="name">${g.name} ${g.immortal?'<span class="equipped-tag">仙</span>':''} ${equipped?'<span class="equipped-tag">空窍中</span>':''}</div>
            <div class="desc">${g.desc}</div>
            <div class="effects">${effStr}</div>
            <div class="actions">
              ${equipped ?
                `<button class="mini-btn" data-gu-act="unequip" data-gu-id="${id}">卸下</button>` :
                `<button class="mini-btn primary" data-gu-act="equip" data-gu-id="${id}">放入空窍</button>
                 <button class="mini-btn danger" data-gu-act="sell" data-gu-id="${id}">售${price}</button>`
              }
            </div>
          </div>
        </div>`;
      });
    }
    html += '<div class="muted" style="margin:14px 0 8px">丹药（点击使用）：</div>';
    const itemNames = {
      hp_potion:'回血丹', mp_potion:'回元丹', exp_pill:'培元丹',
      big_hp_potion:'大还丹', big_mp_potion:'凝元丹',
      healing_pill:'疗伤丹', aperture_pill:'升窍丹'
    };
    const itemDescs = {
      hp_potion:'回复300气血', mp_potion:'回复200真元', exp_pill:'获得100修为',
      big_hp_potion:'回复2000气血', big_mp_potion:'回复1500真元',
      healing_pill:'减轻30点伤势', aperture_pill:'尝试提升空窍1级'
    };
    let hasItem = false;
    Object.keys(itemNames).forEach(id => {
      const count = p.items[id] || 0;
      if (count > 0) {
        hasItem = true;
        html += `<div class="list-item">
          <div class="info">
            <div class="name">${itemNames[id]} ×${count}</div>
            <div class="desc">${itemDescs[id]}</div>
            <div class="actions">
              <button class="mini-btn primary" data-use-item="${id}">使用</button>
            </div>
          </div>
        </div>`;
      }
    });
    if (!hasItem) html += '<div class="empty-tip">暂无丹药</div>';
    body.innerHTML = html + `<div class="btn-row"><button class="btn" onclick="UI.closePanel()">关闭</button></div>`;
    body.querySelectorAll('[data-gu-act]').forEach(btn => {
      btn.onclick = () => {
        const act = btn.dataset.guAct;
        const id = btn.dataset.guId;
        if (act === 'equip') {
          this.flashToast(equipGu(p, id));
        } else if (act === 'unequip') {
          this.flashToast(unequipGu(p, id));
        } else if (act === 'sell') {
          this.flashToast(sellGu(p, id));
        }
        this.renderBagPanel(body);
        this.refreshStatus();
      };
    });
    body.querySelectorAll('[data-use-item]').forEach(btn => {
      btn.onclick = () => {
        this.flashToast(useItem(p, btn.dataset.useItem));
        this.renderBagPanel(body);
        this.refreshStatus();
      };
    });
  },

  // 空窍面板
  renderAperturePanel(body) {
    const p = this.player;
    const aper = APERTURE_LEVELS[p.apertureLv-1];
    let html = `<div class="list-item"><div class="info">
      <div class="name">空窍：${aper.name}（${p.apertureLv}级）</div>
      <div class="desc">蛊槽 ${p.equippedGu.length}/${aper.slots}，可装备蛊虫上限 ${aper.maxGuGrade}转</div>
    </div></div>`;
    html += '<div class="muted" style="margin:8px 0">空窍中的蛊虫（战斗中生效，不可出售）：</div>';
    if (p.equippedGu.length === 0) {
      html += '<div class="empty-tip">空窍中暂无蛊虫</div>';
    } else {
      p.equippedGu.forEach(id => {
        const g = getGuData(id);
        const effStr = Object.entries(g.effects||{}).map(([k,v])=>`${k}+${v}`).join(' ');
        html += `<div class="list-item">
          <div class="grade g${g.grade}">${g.grade}转</div>
          <div class="info">
            <div class="name">${g.name} ${g.immortal?'<span class="equipped-tag">仙</span>':''}</div>
            <div class="desc">${g.desc}</div>
            <div class="effects">${effStr}</div>
            <div class="actions">
              <button class="mini-btn" data-ap-act="unequip" data-gu-id="${id}">卸下</button>
            </div>
          </div>
        </div>`;
      });
    }
    html += '<div class="muted" style="margin:14px 0 8px">背包中可放入空窍的蛊虫：</div>';
    const bagGuInAperture = p.guBag.filter(id => !p.equippedGu.includes(id));
    if (bagGuInAperture.length === 0) {
      html += '<div class="empty-tip">背包中暂无其他蛊虫</div>';
    } else {
      bagGuInAperture.forEach(id => {
        const g = getGuData(id);
        const canEquip = g.grade <= aper.maxGuGrade;
        const effStr = Object.entries(g.effects||{}).map(([k,v])=>`${k}+${v}`).join(' ');
        html += `<div class="list-item">
          <div class="grade g${g.grade}">${g.grade}转</div>
          <div class="info">
            <div class="name">${g.name} ${g.immortal?'<span class="equipped-tag">仙</span>':''}</div>
            <div class="desc">${g.desc}</div>
            <div class="effects">${effStr}</div>
            <div class="actions">
              ${canEquip ?
                `<button class="mini-btn primary" data-ap-act="equip" data-gu-id="${id}">放入空窍</button>` :
                '<span class="locked">空窍等级不足</span>'
              }
            </div>
          </div>
        </div>`;
      });
    }
    body.innerHTML = html + `<div class="btn-row"><button class="btn" onclick="UI.closePanel()">关闭</button></div>`;
    body.querySelectorAll('[data-ap-act]').forEach(btn => {
      btn.onclick = () => {
        const act = btn.dataset.apAct;
        const id = btn.dataset.guId;
        if (act === 'equip') {
          this.flashToast(equipGu(p, id));
        } else if (act === 'unequip') {
          this.flashToast(unequipGu(p, id));
        }
        this.renderAperturePanel(body);
        this.refreshStatus();
      };
    });
  },

  // 蛊市面板
  renderMarketPanel(body) {
    const p = this.player;
    let html = `<div class="list-item"><div class="info">
      <div class="name">蛊市 · 出售蛊虫</div>
      <div class="desc">元石：${p.primeval} | 仅可出售背包中未放入空窍的蛊虫</div>
    </div></div>`;
    html += '<div class="muted" style="margin:8px 0">可出售的蛊虫：</div>';
    const sellable = p.guBag.filter(id => !p.equippedGu.includes(id));
    if (sellable.length === 0) {
      html += '<div class="empty-tip">暂无可出售的蛊虫（空窍中的蛊虫不可出售）</div>';
    } else {
      sellable.forEach(id => {
        const g = getGuData(id);
        const price = getGuSellPrice(id);
        html += `<div class="list-item">
          <div class="grade g${g.grade}">${g.grade}转</div>
          <div class="info">
            <div class="name">${g.name} ${g.immortal?'<span class="equipped-tag">仙</span>':''}</div>
            <div class="desc">${g.desc}</div>
            <div class="effects">售价：${price} 元石</div>
            <div class="actions">
              <button class="mini-btn danger" data-market-sell="${id}">出售</button>
            </div>
          </div>
        </div>`;
      });
    }
    body.innerHTML = html + `<div class="btn-row"><button class="btn" onclick="UI.closePanel()">关闭</button></div>`;
    body.querySelectorAll('[data-market-sell]').forEach(btn => {
      btn.onclick = () => {
        this.flashToast(sellGu(p, btn.dataset.marketSell));
        this.renderMarketPanel(body);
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
      html += `<div id="fusion-selected" class="list-item"><div class="info">
        <div class="name">已选：<span id="fusion-names">无</span></div></div></div>`;
      p.guBag.forEach((id, idx) => {
        const g = getGuData(id);
        html += `<div class="list-item"><div class="grade g${g.grade}">${g.grade}转</div>
          <div class="info"><div class="name">${g.name}</div><div class="desc">${g.desc}</div>
          <div class="actions"><button class="mini-btn" data-fuse-idx="${idx}">选择</button></div></div></div>`;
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
    body.querySelectorAll('[data-fuse-idx]').forEach(b => {
      b.onclick = () => {
        const idx = parseInt(b.dataset.fuseIdx);
        const id = p.guBag[idx];
        const selIdx = this.fusionSelected.indexOf(idx);
        if (selIdx >= 0) {
          this.fusionSelected.splice(selIdx, 1);
          b.textContent = '选择';
          b.classList.remove('primary');
        } else if (this.fusionSelected.length < 2) {
          this.fusionSelected.push(idx);
          b.textContent = '已选';
          b.classList.add('primary');
        } else {
          this.flashToast('最多选2只');
        }
        this.updateFusionSelected(p);
      };
    });
    const doBtn = body.querySelector('#fuse-do');
    if (doBtn) doBtn.onclick = () => {
      if (this.fusionSelected.length !== 2) { this.flashToast('请选2只'); return; }
      const ids = this.fusionSelected.map(idx => p.guBag[idx]);
      const r = doFusion(p, ids);
      this.flashToast(r.msg);
      if (r.ok) { this.fusionSelected = []; this.renderFusionPanel(body); this.refreshStatus(); }
    };
  },
  updateFusionSelected(p) {
    const el = document.getElementById('fusion-names');
    if (!el) return;
    el.textContent = this.fusionSelected.length ?
      this.fusionSelected.map(idx => getGuData(p.guBag[idx]).name).join(' + ') : '无';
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
      const itemId = b.dataset.buy;
      const shopItem = SHOP_ITEMS.find(s => s.id === itemId);
      const msg = buyItem(p, itemId);

      // 购买后提示装备
      if (msg.includes('购得') && shopItem.type === 'equip') {
        const eqData = getEquipData(itemId);
        if (eqData && confirm(`已购得 ${eqData.name}，是否立即装备？`)) {
          // 找到刚购买的装备的uid
          const boughtItem = p.equipBag.find(e => e.id === itemId);
          if (boughtItem) {
            const equipMsg = equipItem(p, boughtItem.uid);
            this.flashToast(msg + ' → ' + equipMsg);
          } else {
            this.flashToast(msg);
          }
        } else {
          this.flashToast(msg);
        }
      } else if (msg.includes('购得') && shopItem.type === 'gu') {
        const guData = getGuData(itemId);
        if (guData && confirm(`已购得 ${guData.name}，是否立即放入空窍？`)) {
          const equipMsg = equipGu(p, itemId);
          this.flashToast(msg + ' → ' + equipMsg);
        } else {
          this.flashToast(msg);
        }
      } else {
        this.flashToast(msg);
      }

      this.renderShopPanel(body);
      this.refreshStatus();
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
  // 世界频道面板
  renderWorldPanel(body) {
    const p = this.player;
    if (p.worldMessages.length === 0) {
      // 生成几条初始消息
      for (let i = 0; i < 5; i++) {
        const msg = generateWorldMessage(p);
        addWorldMessage(p, msg);
      }
    }
    let html = '<div style="margin-bottom:10px; display:flex; gap:8px; align-items:center;">';
    html += '<div class="muted" style="flex:1;">江湖传闻 · 天地异象</div>';
    html += '<button class="mini-btn" id="refresh-world-btn">刷新</button>';
    html += '</div>';
    html += '<div id="world-messages" style="max-height:380px; overflow-y:auto; display:flex; flex-direction:column; gap:6px;">';
    p.worldMessages.forEach(msg => {
      const typeInfo = WORLD_CHANNEL_TYPES[msg.type] || WORLD_CHANNEL_TYPES.EVENT;
      html += `<div class="world-msg" style="padding:8px 10px; background:var(--bg2); border-radius:6px; font-size:13px; line-height:1.6; border-left:3px solid ${typeInfo.color};">
        <span style="color:${typeInfo.color}; font-weight:bold; margin-right:4px;">${typeInfo.icon}</span>
        <span style="color:var(--text);">${msg.text}</span>
      </div>`;
    });
    html += '</div>';
    body.innerHTML = html + `<div class="btn-row"><button class="btn" onclick="UI.closePanel()">关闭</button></div>`;
    const refreshBtn = document.getElementById('refresh-world-btn');
    if (refreshBtn) {
      refreshBtn.onclick = () => {
        const msg = generateWorldMessage(p);
        addWorldMessage(p, msg);
        this.renderWorldPanel(body);
      };
    }
  },

  renderAchievePanel(body) {
    const p = this.player;
    // 蛊虫图鉴统计
    const guCollected = new Set(p.guBag);
    const guTotal = GU_DATABASE.length;
    const immortalGuCollected = GU_DATABASE.filter(g => g.immortal && guCollected.has(g.id)).length;
    const immortalGuTotal = GU_DATABASE.filter(g => g.immortal).length;

    let html = `<div class="muted" style="margin-bottom:8px">蛊虫图鉴：已收集 ${guCollected.size}/${guTotal}（仙蛊 ${immortalGuCollected}/${immortalGuTotal}）</div>`;

    // 蛊虫图鉴分转数显示
    html += '<div style="margin-bottom:12px;">';
    for (let grade = 1; grade <= 9; grade++) {
      const gradeGu = GU_DATABASE.filter(g => g.grade === grade);
      const collected = gradeGu.filter(g => guCollected.has(g.id)).length;
      const total = gradeGu.length;
      const pct = total > 0 ? Math.floor(collected/total*100) : 0;
      const barColor = pct === 100 ? 'var(--jade)' : pct >= 50 ? 'var(--gold)' : 'var(--muted)';
      html += `<div style="margin:4px 0; font-size:12px;">
        <div style="display:flex; justify-content:space-between; margin-bottom:2px;">
          <span>${grade}转蛊虫</span>
          <span style="color:${barColor};">${collected}/${total}</span>
        </div>
        <div style="height:4px; background:var(--bg3); border-radius:2px; overflow:hidden;">
          <div style="width:${pct}%; height:100%; background:${barColor}; transition:width 0.3s;"></div>
        </div>
      </div>`;
    }
    html += '</div>';

    html += '<div class="muted" style="margin:14px 0 6px; border-top:1px solid var(--border); padding-top:8px;">成就：已解锁 ${p.achievements.length}/${ACHIEVEMENTS.length}</div>';
    ACHIEVEMENTS.forEach(a => {
      const got = p.achievements.includes(a.id);
      html += `<div class="achv-item ${got?'unlocked':'locked'}">
        <div class="icon">${got?'🏆':'🔒'}</div>
        <div class="info"><div class="name">${got?a.name:'???'}</div>
        <div class="desc">${got?a.desc:'未解锁'}</div></div></div>`;
    });

    // 统计
    html += '<div class="muted" style="margin:14px 0 6px; border-top:1px solid var(--border); padding-top:8px;">游戏统计：</div>';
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
    const hs = getHealthState(p);
    const healthColors = ['var(--jade)','var(--gold)','var(--orange)','var(--blood)','#ff3333'];
    let html = `<div class="list-item"><div class="info">
      <div class="name">${p.name}</div>
      <div class="desc">${p.rank}转·${REALMS[p.rank-1].name} | ${APERTURE_LEVELS[p.apertureLv-1].name}</div>
      <div class="desc">元石 ${p.primeval} | 蛊虫 ${p.guBag.length} | 装备 ${p.equipBag.length}</div>
      <div class="desc">健康状态：<span style="color:${healthColors[Math.min(p.healthLevel,4)]}; font-weight:bold;">${hs.name}</span>（伤势 ${Math.floor(p.injury)}/100）</div>
    </div></div>`;
    html += `<div class="btn-row"><button class="btn primary" onclick="UI.saveManual()">保存游戏</button></div>`;
    html += `<div class="btn-row"><button class="btn" onclick="UI.closePanel()">关闭</button></div>`;
    html += `<div class="btn-row"><button class="btn danger" onclick="UI.confirmReset()">重新开始</button></div>`;
    body.innerHTML = html;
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
