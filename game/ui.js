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
    this.applyLowPerf(localStorage.getItem('gz_low_perf') === '1');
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
    const version = 'v1.5.0';
    const changelog = `
      <div style="margin-top:14px; font-size:12px; color:var(--muted); text-align:left;">
        <div style="color:var(--gold); font-weight:bold; margin-bottom:6px;">📋 更新日志</div>
        <div style="margin-bottom:8px;">
          <div style="color:var(--text);">v1.5.0 · 2026-07-28</div>
          <div style="line-height:1.8; padding-left:8px; margin-top:4px;">
            · 新增寿元机制，高阶仙蛊消耗寿元，耗尽境界跌落<br>
            · 拆分数独立道痕（力/气/血/魂/毒/幻/时/空），解决战力同质化<br>
            · 完整炼蛊流程：材料提纯-炼制-温养进阶，仙蛊唯一性<br>
            · 洞府系统：灵田/矿脉/仆从，离线资源产出<br>
            · 资源分层：灵石/仙元石/蛊币，重构消耗逻辑<br>
            · 批量炼蛊、一键清理废料减负功能<br>
            · 蛊虫图鉴流派筛选、九转排序、多套杀招预设、原著背景介绍<br>
            · 南疆/北原/中州等五大区域文字地图，古月家族支线、秘境探索<br>
            · 暗色古风主题、顶部常驻状态栏、折叠面板、快捷操作栏<br>
            · 5档多存档备份导出、低端机型性能模式<br>
            · 蛊虫/剧情/数值抽离为JSON配置，新增模板降低拓展成本
          </div>
        </div>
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
    // 寿元显示
    const lifespanEl = document.getElementById('s-lifespan');
    if (lifespanEl) {
      if (!p.maxLifespan) { p.maxLifespan = getMaxLifespan(p); p.lifespan = p.maxLifespan; }
      lifespanEl.textContent = p.lifespan;
      lifespanEl.parentElement.style.color = p.lifespan < p.maxLifespan * LIFESPAN_CONFIG.lowThreshold ? 'var(--blood)' : 'var(--purple)';
    }
    // 蛊虫耐久度显示（已装备蛊虫的平均耐久）
    const durEl = document.getElementById('s-guDurability');
    if (durEl) {
      const equipped = p.equippedGu || [];
      if (equipped.length === 0 || !p.guDurability) {
        durEl.textContent = '—';
        durEl.parentElement.style.color = 'var(--muted)';
      } else {
        let sum = 0, n = 0;
        for (const gid of equipped) {
          const d = p.guDurability[gid];
          if (d !== undefined) { sum += d; n++; }
        }
        const avg = n > 0 ? Math.floor(sum / n) : GU_DURABILITY_CONFIG.base;
        durEl.textContent = avg;
        const ratio = avg / GU_DURABILITY_CONFIG.base;
        durEl.parentElement.style.color = ratio < 0.3 ? 'var(--blood)' : (ratio < 0.6 ? 'var(--orange)' : 'var(--jade)');
      }
    }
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
      // 放缓进度：经验获取减半
      const expGain = Math.floor(e.exp * 0.3);
      p.exp += expGain; p.primeval += e.primeval;
      p.stats.kills = (p.stats.kills||0)+1;
      if (!p.achievements.includes('first_kill')) gainAchievement(p,'first_kill');
      if (p.stats.kills >= 100) gainAchievement(p,'kill_thousand');
      if (p.stats.kills >= 500) gainAchievement(p,'kill_500');
      log(p, `击败 ${e.name}，修为+${expGain} 元石+${e.primeval}`);
      this.battleLogAppend(`【胜利】修为+${expGain} 元石+${e.primeval}`, 'victory');
      // 胜利后轻微恢复
      healInjury(p, 3);
    } else {
      this.battleLogAppend('【失败】你被击败……', 'defeat');
      gainAchievement(p,'killed_by_beast');
      addInjury(p, 15);
      // 检查重伤后果
      const cons = checkInjuryConsequences(p);
      for (const c of cons) this.battleLogAppend(
        `【${c.type === 'rank_drop' ? '境界跌落' : c.type === 'critical' ? '重伤濒危' : '重伤'}】${c.msg}`,
        c.type === 'rank_drop' ? 'defeat' : ''
      );
    }
    // Bug修复：战斗结束后重新计算属性
    recalcStats(p);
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
    // 逃跑视为失败，添加伤势和检查后果
    addInjury(this.player, 10);
    const cons = checkInjuryConsequences(this.player);
    for (const c of cons) {
      this.battleLogAppend(
        `【${c.type === 'rank_drop' ? '境界跌落' : c.type === 'critical' ? '重伤濒危' : '重伤'}】${c.msg}`,
        c.type === 'rank_drop' ? 'defeat' : ''
      );
    }
    recalcStats(this.player);
    this.refreshStatus();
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
    // Reset fusion state to prevent stale data
    this.fusionSelected = [];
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
      case 'codex': title.textContent='蛊虫图鉴'; this.renderCodexPanel(body); break;
      case 'refine': title.textContent='炼蛊坊'; this.renderRefinePanel(body); break;
      case 'cave': title.textContent='洞府'; this.renderCavePanel(body); break;
      case 'save': title.textContent='存档管理'; this.renderSavePanel(body); break;
      case 'menu': title.textContent='菜单'; this.renderMenuPanel(body); break;
      case 'world': title.textContent='世界探索'; this.renderWorldPanel(body); break;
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
    const body = document.getElementById('panel-body');
    if (!body) return;
    const items = body.querySelectorAll('.list-item[data-gu]');
    if (!items || items.length === 0) return;
    items.forEach(el => {
      const id = el.dataset.gu;
      if (!id) return;
      const equipped = el.dataset.equipped === 'true';
      const btn = el.querySelector('[data-act]');
      if (!btn) return;
      btn.onclick = (e) => {
        e.stopPropagation();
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
    if (!p || !p.guBag) return;
    this.fusionSelected = [];
    let html = '<div class="muted" style="margin-bottom:8px">选择2只蛊虫进行融合（需对应配方）：</div>';
    if (p.guBag.length < 2) {
      html += '<div class="empty-tip">蛊虫不足，至少需要2只</div>';
    } else {
      html += `<div id="fusion-selected" class="list-item"><div class="info">
        <div class="name">已选：<span id="fusion-names">无</span></div></div></div>`;
      p.guBag.forEach((id, idx) => {
        const g = getGuData(id);
        if (!g) return;
        html += `<div class="list-item"><div class="grade g${g.grade}">${g.grade}转</div>
          <div class="info"><div class="name">${g.name}</div><div class="desc">${g.desc}</div>
          <div class="actions"><button class="mini-btn" data-fuse-idx="${idx}">选择</button></div></div></div>`;
      });
      html += `<div class="btn-row"><button class="btn primary" id="fuse-do">融合</button></div>`;
    }
    html += '<div class="muted" style="margin:14px 0 6px">已知配方：</div>';
    FUSION_RECIPES.forEach(r => {
      const out = getGuData(r.output);
      if (!out) return;
      const inputs = r.inputs.map(i => {
        const gd = getGuData(i);
        return gd ? gd.name : i;
      }).join(' + ');
      html += `<div class="list-item"><div class="info">
        <div class="name">${inputs} → ${out.name}</div>
        <div class="desc">${r.desc}（消耗${r.cost}元石）</div></div></div>`;
    });
    body.innerHTML = html + `<div class="btn-row"><button class="btn" onclick="UI.closePanel()">关闭</button></div>`;
    body.querySelectorAll('[data-fuse-idx]').forEach(b => {
      b.onclick = () => {
        const idx = parseInt(b.dataset.fuseIdx);
        if (idx < 0 || idx >= p.guBag.length) return;
        const id = p.guBag[idx];
        if (!id) return;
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
      const ids = this.fusionSelected.map(idx => p.guBag[idx]).filter(Boolean);
      if (ids.length < 2) { this.flashToast('所选蛊虫已变化，请重新选择'); this.renderFusionPanel(body); return; }
      try {
        const r = doFusion(p, ids);
        this.flashToast(r.msg);
        if (r.ok) { this.fusionSelected = []; this.renderFusionPanel(body); this.refreshStatus(); }
      } catch (e) {
        this.flashToast('融合出错：' + e.message);
        this.fusionSelected = [];
        this.renderFusionPanel(body);
      }
    };
  },
  updateFusionSelected(p) {
    const el = document.getElementById('fusion-names');
    if (!el) return;
    const names = this.fusionSelected.map(idx => {
      if (idx >= 0 && idx < p.guBag.length) {
        const g = getGuData(p.guBag[idx]);
        return g ? g.name : '?';
      }
      return '?';
    }).filter(Boolean);
    el.textContent = names.length ? names.join(' + ') : '无';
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
    let html = '<div class="muted" style="margin-bottom:10px; font-size:13px;">世界探索：游历天下九州，获取珍稀蛊虫、材料与奇遇</div>';
    html += `<div class="muted" style="margin-bottom:8px;">当前元石：${p.primeval} | 累计探索：${p.stats.regionExplores || 0}次</div>`;
    WORLD_REGIONS.forEach(r => {
      const canEnter = p.rank >= r.minRank && p.primeval >= r.cost;
      const guDrops = r.guDrops.map(id => {
        const g = getGuData(id);
        return g ? g.name : id;
      }).join('、');
      html += `<div class="list-item ${canEnter?'':'locked'}" style="border-left:3px solid ${r.color};">
        <div class="grade g${r.minRank}">${r.minRank}转</div>
        <div class="info">
          <div class="name" style="color:${r.color};">${r.icon} ${r.name}</div>
          <div class="desc">${r.desc}</div>
          <div class="effects">消耗${r.cost}元石 | 可获蛊虫：${guDrops}</div>
          <div class="actions">${canEnter?`<button class="mini-btn primary" data-explore-region="${r.id}">探索</button>`:'<span class="locked">条件不足</span>'}</div>
        </div>
      </div>`;
    });
    html += '<div class="muted" style="margin:10px 0; border-top:1px solid var(--border); padding-top:8px;">江湖传闻 · 天地异象</div>';
    if (p.worldMessages.length === 0) {
      for (let i = 0; i < 3; i++) {
        const msg = generateWorldMessage(p);
        addWorldMessage(p, msg);
      }
    }
    html += '<div id="world-messages" style="max-height:150px; overflow-y:auto; display:flex; flex-direction:column; gap:4px;">';
    p.worldMessages.slice(-6).forEach(msg => {
      const typeInfo = WORLD_CHANNEL_TYPES[msg.type] || WORLD_CHANNEL_TYPES.EVENT;
      html += `<div class="world-msg" style="padding:4px 8px; background:var(--bg2); border-radius:4px; font-size:11px; line-height:1.4; border-left:2px solid ${typeInfo.color};">
        <span style="color:${typeInfo.color}; font-weight:bold; margin-right:4px;">${typeInfo.icon}</span>
        <span style="color:var(--text);">${msg.text}</span>
      </div>`;
    });
    html += '</div>';
    html += `<div class="btn-row"><button class="btn" id="refresh-world">刷新传闻</button><button class="btn" onclick="UI.closePanel()">关闭</button></div>`;
    body.innerHTML = html;
    body.querySelectorAll('[data-explore-region]').forEach(b => {
      b.onclick = () => {
        const r = exploreRegion(p, b.dataset.exploreRegion);
        this.showRegionResult(r.logs);
      };
    });
    const refreshBtn = body.querySelector('#refresh-world');
    if (refreshBtn) {
      refreshBtn.onclick = () => {
        const msg = generateWorldMessage(p);
        addWorldMessage(p, msg);
        this.renderWorldPanel(body);
      };
    }
  },
  showRegionResult(logs) {
    const body = document.getElementById('panel-body');
    document.getElementById('panel-title').textContent = '探索结算';
    body.innerHTML = `<div class="battle-log" style="max-height:60vh">${logs.map(l=>`<div>${l}</div>`).join('')}</div>` +
      `<div class="btn-row"><button class="btn primary" id="region-done">继续</button></div>`;
    document.getElementById('overlay').classList.remove('hidden');
    const doneBtn = document.getElementById('region-done');
    if (doneBtn) doneBtn.onclick = () => {
      document.getElementById('overlay').classList.add('hidden');
      this.refreshStatus();
      this.renderLog();
      this.openPanel('world');
    };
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
    // 低端机型性能模式开关
    const lowPerf = localStorage.getItem('gz_low_perf') === '1';
    html += `<div class="list-item" style="margin-top:6px;">
      <div class="info">
        <div class="name">低端机型性能模式</div>
        <div class="desc">关闭动画/模糊/阴影，缓解卡顿与闪退</div>
      </div>
      <label class="switch">
        <input type="checkbox" id="low-perf-toggle" ${lowPerf?'checked':''}>
        <span class="slider"></span>
      </label>
    </div>`;
    html += `<div class="btn-row"><button class="btn" onclick="UI.closePanel()">关闭</button></div>`;
    html += `<div class="btn-row"><button class="btn danger" onclick="UI.confirmReset()">重新开始</button></div>`;
    body.innerHTML = html;
    const lpToggle = document.getElementById('low-perf-toggle');
    if (lpToggle) {
      lpToggle.onchange = (e) => {
        localStorage.setItem('gz_low_perf', e.target.checked ? '1' : '0');
        UI.applyLowPerf(e.target.checked);
      };
    }
  },
  applyLowPerf(on) {
    if (on) document.body.classList.add('low-perf');
    else document.body.classList.remove('low-perf');
  },
  saveManual() {
    if (saveGame(this.player)) { this.flashToast('已保存'); return; }
    let reason = '';
    if (hasExternalSave()) {
      try { reason = window.GzSave.getLastError() || ''; } catch(e) {}
    }
    this.flashToast('保存失败' + (reason ? '：' + reason : ''));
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

  // 蛊虫图鉴面板（增强版：流派筛选、等级排序、原著背景）
  renderCodexPanel(body) {
    const p = this.player;
    const discovered = new Set(p.discoveredGu || p.guBag);
    let html = `<div class="list-item"><div class="info">
      <div class="name">蛊虫图鉴</div>
      <div class="desc">已发现 ${discovered.size}/${GU_DATABASE.length} 种蛊虫</div>
    </div></div>`;

    // 流派筛选
    html += '<div class="codex-filter">';
    GU_SCHOOLS.forEach((s, i) => {
      html += `<button class="filter-btn ${i===0?'active':''}" data-codex-filter="${s.id}">${s.name}</button>`;
    });
    html += '</div>';

    // 按转数排序展示
    html += '<div id="codex-list" style="margin-top:8px;">';
    html += this.renderCodexList(discovered, 'all');
    html += '</div>';

    body.innerHTML = html + `<div class="btn-row"><button class="btn" onclick="UI.closePanel()">关闭</button></div>`;

    // 绑定筛选事件
    body.querySelectorAll('[data-codex-filter]').forEach(btn => {
      btn.onclick = () => {
        body.querySelectorAll('[data-codex-filter]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.dataset.codexFilter;
        document.getElementById('codex-list').innerHTML = this.renderCodexList(discovered, filter);
      };
    });
  },
  renderCodexList(discovered, filter) {
    let html = '';
    // 按转数分组
    for (let grade = 9; grade >= 1; grade--) {
      let gradeGu = GU_DATABASE.filter(g => g.grade === grade);
      if (filter !== 'all') gradeGu = gradeGu.filter(g => g.type === filter);
      if (gradeGu.length === 0) continue;
      const collected = gradeGu.filter(g => discovered.has(g.id)).length;
      html += `<div class="muted" style="margin:8px 0 4px; font-size:12px;">${grade}转（${collected}/${gradeGu.length}）</div>`;
      gradeGu.forEach(g => {
        const found = discovered.has(g.id);
        const bg = GU_BACKGROUNDS[g.id] || '';
        if (found) {
          const effStr = Object.entries(g.effects||{}).map(([k,v])=>`${k}+${v}`).join(' ');
          html += `<div class="list-item" style="content-visibility:auto;">
            <div class="grade g${g.grade}">${g.grade}转</div>
            <div class="info">
              <div class="name">${g.name} ${g.immortal?'<span class="equipped-tag">仙</span>':''} <span class="muted" style="font-size:10px;">[${g.type}道]</span></div>
              <div class="desc">${g.desc}</div>
              <div class="effects">${effStr}</div>
              ${bg ? `<div class="gu-background">${bg}</div>` : ''}
            </div>
          </div>`;
        } else {
          html += `<div class="list-item locked" style="opacity:.4;">
            <div class="grade g${g.grade}">${g.grade}转</div>
            <div class="info"><div class="name">？？？</div><div class="desc">未发现</div></div>
          </div>`;
        }
      });
    }
    return html;
  },

  // 炼蛊坊面板
  renderRefinePanel(body) {
    const p = this.player;
    let html = `<div class="list-item"><div class="info">
      <div class="name">炼蛊坊</div>
      <div class="desc">元石：${p.primeval} | 材料种类：${Object.keys(p.materials||{}).length}</div>
    </div></div>`;

    // 材料库存
    html += '<div class="collapse-section"><div class="collapse-header" data-collapse="materials"><span>材料库存</span><span class="arrow">▶</span></div><div class="collapse-body" id="mat-body">';
    if (p.materials && Object.keys(p.materials).length > 0) {
      for (const [id, count] of Object.entries(p.materials)) {
        if (count <= 0) continue;
        const m = getMaterialData(id);
        if (!m) continue;
        html += `<div class="list-item"><div class="info"><div class="name">${m.name} ×${count}</div><div class="desc">${m.desc}</div></div></div>`;
      }
    } else {
      html += '<div class="empty-tip">暂无材料</div>';
    }
    html += '</div></div>';

    // 炼蛊配方
    html += '<div class="muted" style="margin:10px 0 6px;">炼蛊配方：</div>';
    REFINE_RECIPES.forEach(r => {
      const out = getGuData(r.output);
      const canMake = hasMaterials(p, r.inputs) && p.primeval >= r.cost;
      const inputsStr = Object.entries(r.inputs).map(([id,c]) => {
        const m = getMaterialData(id);
        const have = (p.materials && p.materials[id]) || 0;
        return `${m?m.name:id}×${c}(${have})`;
      }).join(' ');
      html += `<div class="list-item ${canMake?'':'locked'}">
        <div class="grade g${out.grade}">${out.grade}转</div>
        <div class="info">
          <div class="name">${out.name} ${out.immortal?'<span class="equipped-tag">仙</span>':''}</div>
          <div class="desc">${r.desc}</div>
          <div class="effects">材料：${inputsStr} | 元石：${r.cost}</div>
          <div class="actions">
            ${canMake ? `<button class="mini-btn primary" data-refine="${r.output}">炼制</button>
                         <button class="mini-btn" data-refine-batch="${r.output}">批量×5</button>` : '<span class="locked">材料/元石不足</span>'}
          </div>
        </div>
      </div>`;
    });

    // 一键清理废料
    html += `<div class="btn-row"><button class="btn" id="clear-waste-btn">一键清理废料</button></div>`;
    html += `<div class="btn-row"><button class="btn" onclick="UI.closePanel()">关闭</button></div>`;
    body.innerHTML = html;

    // 绑定炼蛊事件
    body.querySelectorAll('[data-refine]').forEach(b => b.onclick = () => {
      const r = refineGu(p, b.dataset.refine);
      this.flashToast(r.msg);
      this.renderRefinePanel(body);
      this.refreshStatus();
    });
    body.querySelectorAll('[data-refine-batch]').forEach(b => b.onclick = () => {
      const r = batchRefine(p, b.dataset.refineBatch, 5);
      this.flashToast(r);
      this.renderRefinePanel(body);
      this.refreshStatus();
    });
    const clearBtn = body.querySelector('#clear-waste-btn');
    if (clearBtn) clearBtn.onclick = () => {
      this.flashToast(clearWasteMaterials(p));
      this.renderRefinePanel(body);
    };
    // 折叠面板
    body.querySelectorAll('[data-collapse]').forEach(h => h.onclick = () => {
      h.classList.toggle('open');
      const target = h.nextElementSibling;
      if (target) target.classList.toggle('open');
    });
    // 默认展开材料
    const matBody = body.querySelector('#mat-body');
    if (matBody) { matBody.classList.add('open'); body.querySelector('[data-collapse="materials"]')?.classList.add('open'); }
  },

  // 洞府面板
  renderCavePanel(body) {
    const p = this.player;
    const cave = getCaveLevel(p);
    let html = `<div class="list-item"><div class="info">
      <div class="name">洞府：${cave.name}</div>
      <div class="desc">灵田 ${p.caveFields?.length||0}/${cave.fieldSlots} | 矿脉 ${p.caveMines?.length||0}/${cave.mineSlots} | 仆从 ${p.caveServants?.length||0}/${cave.servantSlots}</div>
    </div></div>`;

    // 升级洞府
    const nextCave = CAVE_LEVELS[(p.caveLv||0) + 1];
    if (nextCave) {
      html += `<div class="btn-row"><button class="btn primary" id="upgrade-cave-btn">升级至${nextCave.name}（${nextCave.cost}元石）</button></div>`;
    } else {
      html += '<div class="muted" style="text-align:center; margin:8px 0;">洞府已满级</div>';
    }

    // 一键收获
    html += `<div class="btn-row"><button class="btn" id="collect-all-btn">一键收获</button></div>`;

    // 灵田
    html += `<div class="collapse-section"><div class="collapse-header" data-collapse="fields"><span>灵田（${p.caveFields?.length||0}/${cave.fieldSlots}）</span><span class="arrow">▶</span></div><div class="collapse-body" id="fields-body">`;
    if (cave.fieldSlots > 0) {
      // 已种植灵田
      (p.caveFields||[]).forEach((f, i) => {
        const ft = SPIRIT_FIELD_TYPES.find(t => t.id === f.type);
        if (!ft) return;
        const elapsed = (Date.now() - f.lastCollect) / 1000;
        const ready = elapsed >= ft.time;
        html += `<div class="list-item">
          <div class="info">
            <div class="name">${ft.name} ${ready?'<span class="equipped-tag" style="color:var(--jade);">可收获</span>':''}</div>
            <div class="desc">${ft.desc}</div>
            <div class="actions"><button class="mini-btn ${ready?'primary':''}" data-collect-field="${i}">收获</button></div>
          </div>
        </div>`;
      });
      // 可种植灵田
      if ((p.caveFields?.length||0) < cave.fieldSlots) {
        html += '<div class="muted" style="margin:6px 0; font-size:12px;">可种植：</div>';
        SPIRIT_FIELD_TYPES.forEach(ft => {
          html += `<div class="list-item"><div class="info"><div class="name">${ft.name}</div><div class="desc">${ft.desc}</div>
            <div class="actions"><button class="mini-btn" data-plant-field="${ft.id}">种植</button></div></div></div>`;
        });
      }
    } else {
      html += '<div class="empty-tip">升级洞府后可种植灵田</div>';
    }
    html += '</div></div>';

    // 矿脉
    html += `<div class="collapse-section"><div class="collapse-header" data-collapse="mines"><span>矿脉（${p.caveMines?.length||0}/${cave.mineSlots}）</span><span class="arrow">▶</span></div><div class="collapse-body" id="mines-body">`;
    if (cave.mineSlots > 0) {
      (p.caveMines||[]).forEach((m, i) => {
        const mt = MINE_TYPES.find(t => t.id === m.type);
        if (!mt) return;
        const elapsed = (Date.now() - m.lastCollect) / 1000;
        const ready = elapsed >= mt.time;
        html += `<div class="list-item"><div class="info"><div class="name">${mt.name} ${ready?'<span class="equipped-tag" style="color:var(--jade);">可收获</span>':''}</div>
          <div class="desc">${mt.desc}</div>
          <div class="actions"><button class="mini-btn ${ready?'primary':''}" data-collect-mine="${i}">收获</button></div></div></div>`;
      });
      if ((p.caveMines?.length||0) < cave.mineSlots) {
        html += '<div class="muted" style="margin:6px 0; font-size:12px;">可建造：</div>';
        MINE_TYPES.forEach(mt => {
          html += `<div class="list-item"><div class="info"><div class="name">${mt.name}</div><div class="desc">${mt.desc}</div>
            <div class="actions"><button class="mini-btn" data-build-mine="${mt.id}">建造</button></div></div></div>`;
        });
      }
    } else {
      html += '<div class="empty-tip">升级洞府后可建造矿脉</div>';
    }
    html += '</div></div>';

    // 仆从
    html += `<div class="collapse-section"><div class="collapse-header" data-collapse="servants"><span>仆从（${p.caveServants?.length||0}/${cave.servantSlots}）</span><span class="arrow">▶</span></div><div class="collapse-body" id="servants-body">`;
    if (cave.servantSlots > 0) {
      (p.caveServants||[]).forEach(sid => {
        const st = SERVANT_TYPES.find(s => s.id === sid);
        if (!st) return;
        html += `<div class="list-item"><div class="info"><div class="name">${st.name}</div><div class="desc">${st.desc}</div></div></div>`;
      });
      if ((p.caveServants?.length||0) < cave.servantSlots) {
        html += '<div class="muted" style="margin:6px 0; font-size:12px;">可雇佣：</div>';
        SERVANT_TYPES.forEach(st => {
          if (p.caveServants?.includes(st.id)) return;
          html += `<div class="list-item"><div class="info"><div class="name">${st.name}</div><div class="desc">${st.desc}</div>
            <div class="actions"><button class="mini-btn" data-hire-servant="${st.id}">雇佣(${st.cost}元石)</button></div></div></div>`;
        });
      }
    } else {
      html += '<div class="empty-tip">升级洞府后可雇佣仆从</div>';
    }
    html += '</div></div>';

    // 道痕展示
    const dm = p.daoMarks || {};
    const hasMarks = Object.values(dm).some(v => v > 0);
    if (hasMarks) {
      html += `<div class="collapse-section"><div class="collapse-header" data-collapse="dao"><span>道痕感悟</span><span class="arrow">▶</span></div><div class="collapse-body" id="dao-body">`;
      html += '<div class="dao-mark-row">';
      DAO_MARKS.forEach(d => {
        const lv = dm[d.id] || 0;
        if (lv > 0) html += `<span class="dao-mark-tag lv${Math.min(9,lv)}">${d.icon}${d.name}·${lv}</span>`;
      });
      html += '</div></div></div>';
    }

    html += `<div class="btn-row"><button class="btn" onclick="UI.closePanel()">关闭</button></div>`;
    body.innerHTML = html;

    // 绑定事件
    const upgradeBtn = body.querySelector('#upgrade-cave-btn');
    if (upgradeBtn) upgradeBtn.onclick = () => {
      this.flashToast(upgradeCave(p));
      this.renderCavePanel(body);
      this.refreshStatus();
    };
    const collectAllBtn = body.querySelector('#collect-all-btn');
    if (collectAllBtn) collectAllBtn.onclick = () => {
      const f = collectAllFields(p);
      const m = collectAllMines(p);
      this.flashToast(f + '\n' + m);
      this.renderCavePanel(body);
      this.refreshStatus();
    };
    body.querySelectorAll('[data-collect-field]').forEach(b => b.onclick = () => {
      this.flashToast(collectField(p, parseInt(b.dataset.collectField)));
      this.renderCavePanel(body);
      this.refreshStatus();
    });
    body.querySelectorAll('[data-plant-field]').forEach(b => b.onclick = () => {
      this.flashToast(plantField(p, b.dataset.plantField));
      this.renderCavePanel(body);
      this.refreshStatus();
    });
    body.querySelectorAll('[data-collect-mine]').forEach(b => b.onclick = () => {
      this.flashToast(collectMine(p, parseInt(b.dataset.collectMine)));
      this.renderCavePanel(body);
      this.refreshStatus();
    });
    body.querySelectorAll('[data-build-mine]').forEach(b => b.onclick = () => {
      this.flashToast(buildMine(p, b.dataset.buildMine));
      this.renderCavePanel(body);
      this.refreshStatus();
    });
    body.querySelectorAll('[data-hire-servant]').forEach(b => b.onclick = () => {
      this.flashToast(hireServant(p, b.dataset.hireServant));
      this.renderCavePanel(body);
      this.refreshStatus();
    });
    // 折叠面板
    body.querySelectorAll('[data-collapse]').forEach(h => h.onclick = () => {
      h.classList.toggle('open');
      const target = h.nextElementSibling;
      if (target) target.classList.toggle('open');
    });
  },

  // 存档管理面板
  renderSavePanel(body) {
    const p = this.player;
    // 导出/导入：置顶、水平居中并吸顶常显
    let html = `<div id="save-io-block" style="position:sticky; top:0; z-index:2; background:var(--panel); text-align:center; padding:2px 0 8px; margin:-2px 0 12px; border-bottom:1px solid var(--border);">
      <div class="muted" style="margin:0 0 6px; text-align:center;">存档导出/导入：</div>
      <div class="btn-row" style="margin-top:0;"><button class="btn" id="export-save-btn">导出存档码</button></div>
      <div class="btn-row" style="margin-top:8px;"><input type="text" id="import-code-input" placeholder="粘贴存档码..." style="width:100%; padding:8px; background:var(--bg2); border:1px solid var(--border); border-radius:4px; color:var(--text); font-size:12px; text-align:center;"></div>
      <div class="btn-row" style="margin-top:8px;"><button class="btn" id="import-save-btn">导入存档</button></div>
      <div class="muted" style="margin:8px 0 0; font-size:11px; line-height:1.4; word-break:break-all;">存档位置：${getSaveStoragePath()}</div>
    </div>`;
    html += '<div class="muted" style="margin-bottom:10px;">5档多存档管理：</div>';
    for (let i = 1; i <= 5; i++) {
      const info = getSlotInfo(i);
      html += `<div class="save-slot ${info?'':'empty'}">
        <div class="slot-info">
          <div class="slot-name">存档${i} ${info ? info.name+'·'+info.rank+'转' : '（空）'}</div>
          ${info ? `<div class="slot-time">修为: ${info.exp} | ${info.time ? new Date(info.time).toLocaleString('zh-CN') : ''}</div>` : '<div class="slot-time">未使用</div>'}
        </div>
        <div class="slot-actions">
          <button class="mini-btn primary" data-save-slot="${i}">保存</button>
          <button class="mini-btn" data-load-slot="${i}" ${info?'':'disabled'}>读取</button>
        </div>
      </div>`;
    }
    // 导出/导入已置于面板顶部
    html += `<div class="btn-row"><button class="btn" onclick="UI.closePanel()">关闭</button></div>`;
    body.innerHTML = html;

    body.querySelectorAll('[data-save-slot]').forEach(b => b.onclick = () => {
      const slot = parseInt(b.dataset.saveSlot);
      if (saveToSlot(p, slot)) {
        this.flashToast(`已保存至存档${slot}`);
        this.renderSavePanel(body);
      } else this.flashToast('保存失败');
    });
    body.querySelectorAll('[data-load-slot]').forEach(b => b.onclick = () => {
      const slot = parseInt(b.dataset.loadSlot);
      const data = loadFromSlot(slot);
      if (data) {
        if (confirm(`读取存档${slot}？当前进度将被覆盖`)) {
          this.player = data;
          recalcStats(data);
          saveGame(data);
          this.closePanel();
          this.enterGame();
          this.flashToast(`已读取存档${slot}`);
        }
      } else this.flashToast('存档为空');
    });
    const exportBtn = body.querySelector('#export-save-btn');
    if (exportBtn) exportBtn.onclick = () => {
      const code = exportSave(p);
      if (code) {
        const input = document.getElementById('import-code-input');
        if (input) input.value = code;
        if (navigator.clipboard) navigator.clipboard.writeText(code);
        this.flashToast('存档码已生成（已复制到剪贴板）');
      }
    };
    const importBtn = body.querySelector('#import-save-btn');
    if (importBtn) importBtn.onclick = () => {
      const code = document.getElementById('import-code-input').value.trim();
      if (!code) { this.flashToast('请输入存档码'); return; }
      const data = importSave(code);
      if (data) {
        if (confirm('导入存档将覆盖当前进度，确定？')) {
          this.player = data;
          recalcStats(data);
          saveGame(data);
          this.closePanel();
          this.enterGame();
          this.flashToast('存档导入成功');
        }
      } else {
        const details = [];
        if (code.length < 10) details.push('存档码太短');
        if (!/^[A-Za-z0-9\-_]+$/.test(code)) details.push('含非法字符');
        this.flashToast('存档码无效' + (details.length ? '（' + details.join('，') + '）' : ''));
      }
    };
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
