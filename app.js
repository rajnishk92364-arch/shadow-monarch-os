// Solo Leveling [SYSTEM] OS v4.0 Core Application Logic

const STORAGE_KEY = 'solo_leveling_system_v4';

function getTodayDateStr() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function createInitialState() {
  return {
    awakened: false,
    name: 'Sung Jin-Woo',
    level: 1,
    exp: 0,
    gold: 150,
    abilityPoints: 5,
    skillPoints: 1,
    streak: 0,
    fatigue: 0,
    questsClearedCount: 0,
    doubleExpCharges: 0,
    sfxEnabled: true,
    stats: { STR: 10, AGI: 10, VIT: 10, INT: 10, PER: 10 },
    skills: {
      rulers_authority: 0,
      shadow_exchange: 0,
      domain_monarch: 0,
      mutilate: 0
    },
    bossIndex: 0,
    bossHp: SYSTEM_DATA.RAID_BOSSES[0].maxHp,
    logs: [
      { time: 'SYSTEM', msg: 'Kernel v5.0 initialized. Player Awakening ready.', variant: 'cyan' }
    ],
    dailyDate: getTodayDateStr(),
    dailyClaimed: false,
    todayWorkouts: [],
    dailies: JSON.parse(JSON.stringify(SYSTEM_DATA.DEFAULT_DAILIES)),
    quests: JSON.parse(JSON.stringify(SYSTEM_DATA.INITIAL_MISSIONS)),
    unlockedShadows: [],
    inventory: {
      potion_fatigue: 1,
      elixir_xp: 1
    },
    ownedRelics: []
  };
}

let state = loadState();

// ---------- MANA PARTICLE MOTION GRAPHICS ----------
function initManaParticles() {
  const canvas = document.getElementById('mana-particles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = (canvas.width = window.innerWidth);
  let h = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  });

  const particles = Array.from({ length: 55 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: Math.random() * 2.2 + 0.6,
    vy: -(Math.random() * 0.55 + 0.2),
    vx: (Math.random() - 0.5) * 0.25,
    alpha: Math.random() * 0.55 + 0.15,
    isPurple: Math.random() > 0.72
  }));

  function tick() {
    ctx.clearRect(0, 0, w, h);
    for (const p of particles) {
      p.y += p.vy;
      p.x += p.vx;
      if (p.y < -10) {
        p.y = h + 10;
        p.x = Math.random() * w;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.isPurple
        ? `rgba(168, 85, 247, ${p.alpha})`
        : `rgba(0, 229, 255, ${p.alpha})`;
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }
  tick();
}

// ---------- WEB AUDIO API SYNTHESIZER ----------
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

function playSystemSound(type = 'ping') {
  if (!state.sfxEnabled) return;
  try {
    if (!audioCtx) audioCtx = new AudioCtx();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (type === 'ping') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(1320, now + 0.09);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (type === 'levelup') {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(freq, now + idx * 0.09);
        g.gain.setValueAtTime(0.11, now + idx * 0.09);
        g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.3);
        o.connect(g);
        g.connect(audioCtx.destination);
        o.start(now + idx * 0.09);
        o.stop(now + idx * 0.09 + 0.32);
      });
    } else if (type === 'arise') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.6);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
      osc.start(now);
      osc.stop(now + 0.68);
    }
  } catch (_) {}
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    const merged = { ...createInitialState(), ...parsed };
    checkDailyRollover(merged);
    return merged;
  } catch {
    return createInitialState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function checkDailyRollover(targetState) {
  const today = getTodayDateStr();
  if (targetState.dailyDate !== today) {
    const allDoneYesterday = targetState.dailies.every(d => d.current >= d.target);
    if (allDoneYesterday || targetState.dailyClaimed) {
      targetState.streak += 1;
    } else {
      targetState.streak = 0;
    }
    targetState.dailyDate = today;
    targetState.dailyClaimed = false;
    targetState.todayWorkouts = [];
    targetState.dailies = JSON.parse(JSON.stringify(SYSTEM_DATA.DEFAULT_DAILIES));
    targetState.fatigue = Math.max(0, targetState.fatigue - 25);
  }
}

function expNeededForLevel(level) {
  return Math.floor(100 * Math.pow(1.25, level - 1));
}

function getRankInfo(level) {
  let current = SYSTEM_DATA.RANKS[0];
  for (const r of SYSTEM_DATA.RANKS) {
    if (level >= r.minLevel) current = r;
  }
  return current;
}

function getEffectiveStats() {
  const total = { ...state.stats };
  for (const sid of state.unlockedShadows) {
    const s = SYSTEM_DATA.SHADOWS.find(x => x.id === sid);
    if (s && s.statBonus) {
      for (const [k, v] of Object.entries(s.statBonus)) {
        total[k] = (total[k] || 0) + v;
      }
    }
  }
  for (const rid of state.ownedRelics) {
    const item = SYSTEM_DATA.SHOP_ITEMS.find(x => x.id === rid);
    if (item && item.bonus) {
      for (const [k, v] of Object.entries(item.bonus)) {
        total[k] = (total[k] || 0) + v;
      }
    }
  }
  const domainLvl = state.skills?.domain_monarch || 0;
  if (domainLvl > 0) {
    for (const k of Object.keys(total)) total[k] += domainLvl * 2;
  }
  return total;
}

function getExpMultiplier() {
  let mult = 1;
  for (const sid of state.unlockedShadows) {
    const s = SYSTEM_DATA.SHADOWS.find(x => x.id === sid);
    if (s && s.expMultiplier) mult += s.expMultiplier;
  }
  mult += (state.skills?.shadow_exchange || 0) * 0.08;
  return mult;
}

function getGoldMultiplier() {
  let mult = 1;
  for (const sid of state.unlockedShadows) {
    const s = SYSTEM_DATA.SHADOWS.find(x => x.id === sid);
    if (s && s.goldMultiplier) mult += s.goldMultiplier;
  }
  if (state.ownedRelics.includes('demon_orb')) mult += 0.25;
  mult += (state.skills?.mutilate || 0) * 0.10;
  return mult;
}

function addSystemLog(msg, variant = 'cyan') {
  const now = new Date();
  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
  state.logs = [{ time, msg, variant }, ...(state.logs || [])].slice(0, 18);
}

function damageBoss(amount) {
  const boss = SYSTEM_DATA.RAID_BOSSES[state.bossIndex % SYSTEM_DATA.RAID_BOSSES.length];
  const bonusMult = 1 + (state.skills?.rulers_authority || 0) * 0.25;
  const dmg = Math.round(amount * bonusMult);
  state.bossHp = Math.max(0, state.bossHp - dmg);
  addSystemLog(`Dealt ${dmg} CRIT DMG to ${boss.name}!`, 'gold');

  if (state.bossHp <= 0) {
    showToast(`[RAID BOSS DEFEATED] ${boss.name} vanquished! +${boss.exp} EXP · +${boss.gold} G`, 'purple');
    addSystemLog(`BOSS SLAIN: ${boss.name}! Advancing to next Gate Boss.`, 'purple');
    state.bossIndex = (state.bossIndex + 1) % SYSTEM_DATA.RAID_BOSSES.length;
    state.bossHp = SYSTEM_DATA.RAID_BOSSES[state.bossIndex].maxHp;
    awardRewards(boss.exp, boss.gold, 'STR', 2, true);
  }
}

function showToast(msg, variant = 'cyan') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `sys-toast ${variant}`;
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(20px)';
    toast.style.transition = '0.25s ease';
    setTimeout(() => toast.remove(), 260);
  }, 3400);
}

function awardRewards(baseExp, baseGold, statKey = null, statAmount = 0, skipBossDmg = false) {
  let expMult = getExpMultiplier();
  let usedDouble = false;
  if (state.doubleExpCharges > 0) {
    expMult *= 2;
    state.doubleExpCharges -= 1;
    usedDouble = true;
  }

  const finalExp = Math.round(baseExp * expMult);
  const finalGold = Math.round(baseGold * getGoldMultiplier());

  state.exp += finalExp;
  state.gold += finalGold;
  state.fatigue = Math.min(100, state.fatigue + 5);

  if (statKey && statAmount > 0) {
    state.stats[statKey] = (state.stats[statKey] || 10) + statAmount;
  }

  const logMsg = `+${finalExp} EXP · +${finalGold} G${usedDouble ? ' (2X ELIXIR!)' : ''}`;
  showToast(`[SYSTEM] ${logMsg}`, usedDouble ? 'gold' : 'cyan');
  addSystemLog(logMsg, usedDouble ? 'gold' : 'cyan');

  if (!skipBossDmg) {
    damageBoss(Math.max(40, Math.round(baseExp * 0.8)));
  }

  const oldLevel = state.level;
  const oldRank = getRankInfo(oldLevel).label;
  let leveledUp = false;

  while (state.exp >= expNeededForLevel(state.level)) {
    state.exp -= expNeededForLevel(state.level);
    state.level += 1;
    state.abilityPoints += 5;
    state.skillPoints = (state.skillPoints || 0) + 1;
    state.fatigue = 0;
    leveledUp = true;
  }

  if (leveledUp) {
    playSystemSound('levelup');
    const newRankInfo = getRankInfo(state.level);
    document.getElementById('lu-old-level').textContent = `LV. ${oldLevel}`;
    document.getElementById('lu-new-level').textContent = `LV. ${state.level}`;
    const rankBanner = document.getElementById('lu-rank-up');
    if (newRankInfo.label !== oldRank) {
      rankBanner.textContent = `RANK PROMOTION: ${newRankInfo.label} · JOB: ${newRankInfo.job.toUpperCase()}`;
      rankBanner.classList.remove('hidden');
    } else {
      rankBanner.classList.add('hidden');
    }
    document.getElementById('levelup-modal').classList.remove('hidden');
    checkShadowUnlocks();
  } else {
    playSystemSound('ping');
  }

  saveState();
  renderAll();
}

function checkShadowUnlocks() {
  for (const shadow of SYSTEM_DATA.SHADOWS) {
    if (state.level >= shadow.unlockLevel && !state.unlockedShadows.includes(shadow.id)) {
      state.unlockedShadows.push(shadow.id);
      playSystemSound('arise');
      document.getElementById('arise-desc').textContent =
        `Level ${shadow.unlockLevel} reached! You extracted ${shadow.name} (${shadow.grade}).`;
      document.getElementById('arise-card').innerHTML = `
        <div class="shadow-name">${shadow.icon} ${shadow.name}</div>
        <div class="shadow-grade">${shadow.grade}</div>
        <div class="shadow-bonus">${shadow.bonusText}</div>
      `;
      document.getElementById('arise-modal').classList.remove('hidden');
      showToast(`[SHADOW EXTRACTION] ${shadow.name} joined your army!`, 'purple');
      break;
    }
  }
}

// ---------- SVG STAT RADAR CHART ----------
function renderStatRadar(effStats) {
  const svg = document.getElementById('stat-radar');
  if (!svg) return;
  const cx = 120;
  const cy = 120;
  const maxR = 82;
  const keys = ['STR', 'AGI', 'VIT', 'INT', 'PER'];
  const maxVal = Math.max(30, ...keys.map(k => effStats[k]));

  const angleFor = idx => -Math.PI / 2 + (idx * 2 * Math.PI) / keys.length;

  let ringsHtml = '';
  [0.33, 0.66, 1].forEach(scale => {
    const pts = keys
      .map((_, i) => {
        const a = angleFor(i);
        return `${cx + Math.cos(a) * maxR * scale},${cy + Math.sin(a) * maxR * scale}`;
      })
      .join(' ');
    ringsHtml += `<polygon points="${pts}" fill="none" stroke="rgba(0,229,255,0.18)" stroke-width="1"/>`;
  });

  let axesHtml = '';
  let labelsHtml = '';
  const dataPts = [];

  keys.forEach((k, i) => {
    const a = angleFor(i);
    const xEnd = cx + Math.cos(a) * maxR;
    const yEnd = cy + Math.sin(a) * maxR;
    axesHtml += `<line x1="${cx}" y1="${cy}" x2="${xEnd}" y2="${yEnd}" stroke="rgba(0,229,255,0.22)" stroke-width="1"/>`;

    const lx = cx + Math.cos(a) * (maxR + 18);
    const ly = cy + Math.sin(a) * (maxR + 18) + 4;
    labelsHtml += `<text x="${lx}" y="${ly}" text-anchor="middle" fill="#00e5ff" font-family="Orbitron, sans-serif" font-size="10" font-weight="700">${k}</text>`;

    const ratio = Math.min(1, effStats[k] / maxVal);
    dataPts.push([cx + Math.cos(a) * maxR * ratio, cy + Math.sin(a) * maxR * ratio]);
  });

  const polyStr = dataPts.map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const dotsHtml = dataPts
    .map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.5" fill="#00e5ff"/>`)
    .join('');

  svg.innerHTML = `
    ${ringsHtml}
    ${axesHtml}
    <polygon points="${polyStr}" fill="rgba(0, 229, 255, 0.24)" stroke="#00e5ff" stroke-width="2"/>
    ${dotsHtml}
    ${labelsHtml}
  `;
}

// ---------- RENDERING ----------
function renderStatus() {
  const rank = getRankInfo(state.level);
  const effStats = getEffectiveStats();
  const maxHp = 100 + effStats.VIT * 12;
  const maxMp = 50 + effStats.INT * 8;
  const curHp = Math.max(10, Math.round(maxHp * (1 - state.fatigue * 0.004)));
  const curMp = maxMp;
  const neededExp = expNeededForLevel(state.level);
  const combatPower =
    effStats.STR * 3 + effStats.AGI * 2 + effStats.VIT * 2 + effStats.INT * 2 + effStats.PER * 2 + state.level * 15;

  const rankPill = document.getElementById('player-rank-pill');
  rankPill.textContent = rank.label;
  rankPill.className = `rank-pill ${rank.css}`;

  document.getElementById('header-gold').textContent = state.gold.toLocaleString();
  document.getElementById('shop-gold').textContent = state.gold.toLocaleString();
  document.getElementById('stat-level').textContent = state.level;
  document.getElementById('stat-name').textContent = state.name;
  document.getElementById('stat-job').textContent = rank.job;
  document.getElementById('stat-title').textContent = rank.title;
  document.getElementById('stat-streak').textContent = `${state.streak} DAYS`;
  document.getElementById('tele-shadows').textContent = `${state.unlockedShadows.length} / ${SYSTEM_DATA.SHADOWS.length}`;
  document.getElementById('tele-quests').textContent = state.questsClearedCount;

  const buffPill = document.getElementById('buff-pill');
  if (state.doubleExpCharges > 0) {
    buffPill.classList.remove('hidden');
    buffPill.textContent = `⚡ 2X EXP (${state.doubleExpCharges})`;
  } else {
    buffPill.classList.add('hidden');
  }

  document.getElementById('hp-text').textContent = `${curHp} / ${maxHp}`;
  document.getElementById('hp-bar').style.width = `${Math.round((curHp / maxHp) * 100)}%`;

  document.getElementById('mp-text').textContent = `${curMp} / ${maxMp}`;
  document.getElementById('mp-bar').style.width = '100%';

  document.getElementById('xp-text').textContent = `${state.exp} / ${neededExp}`;
  document.getElementById('xp-bar').style.width = `${Math.min(100, Math.round((state.exp / neededExp) * 100))}%`;

  document.getElementById('fatigue-text').textContent = `${state.fatigue}%`;
  document.getElementById('combat-power').textContent = combatPower.toLocaleString();
  document.getElementById('stat-ap').textContent = state.abilityPoints;

  const tierEl = document.getElementById('physique-tier');
  if (tierEl) {
    tierEl.textContent =
      effStats.STR >= 35 ? 'MONARCH PHYSIQUE' : effStats.STR >= 22 ? 'SHADOW KNIGHT' : effStats.STR >= 15 ? 'IRON BODY' : 'IRON INITIATE';
  }

  renderStatRadar(effStats);

  const attrGrid = document.getElementById('attributes-grid');
  attrGrid.innerHTML = SYSTEM_DATA.ATTRIBUTES.map(attr => {
    const base = state.stats[attr.key];
    const eff = effStats[attr.key];
    const bonus = eff - base;
    return `
      <div class="attr-card">
        <div>
          <div class="attr-name">${attr.name}</div>
          <div class="attr-sub">${attr.desc}</div>
        </div>
        <div class="attr-right">
          <span class="attr-val">${eff}${bonus > 0 ? `<small style="color:var(--purple);font-size:0.75rem"> (+${bonus})</small>` : ''}</span>
          <button class="plus-btn" data-stat="${attr.key}" ${state.abilityPoints <= 0 ? 'disabled' : ''}>+</button>
        </div>
      </div>
    `;
  }).join('');

  attrGrid.querySelectorAll('.plus-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (state.abilityPoints <= 0) return;
      const key = btn.dataset.stat;
      state.stats[key] += 1;
      state.abilityPoints -= 1;
      playSystemSound('ping');
      saveState();
      renderStatus();
    });
  });
}

function renderDailies() {
  const list = document.getElementById('daily-quest-list');
  let allComplete = true;
  let totalReps = 0;
  let estKcal = 0;

  state.dailies.forEach(item => {
    if (item.unit === 'reps') {
      totalReps += item.current;
      estKcal += Math.round(item.current * 0.45);
    } else if (item.unit === 'km') {
      estKcal += Math.round(item.current * 65);
    }
  });
  const loggedSets = (state.todayWorkouts || []).length;
  estKcal += loggedSets * 25;

  const kcalEl = document.getElementById('fit-kcal');
  const repsEl = document.getElementById('fit-reps');
  const setsEl = document.getElementById('fit-sets');
  if (kcalEl) kcalEl.textContent = estKcal;
  if (repsEl) repsEl.textContent = totalReps;
  if (setsEl) setsEl.textContent = loggedSets;

  const wList = document.getElementById('today-workouts-list');
  if (wList) {
    wList.innerHTML = (state.todayWorkouts || [])
      .map(w => `<div class="workout-chip"><span>✓ ${w.name}</span><span>+${w.stat} · ${w.time}</span></div>`)
      .join('');
  }

  list.innerHTML = state.dailies.map(item => {
    const done = item.current >= item.target;
    if (!done) allComplete = false;
    const pct = Math.min(100, Math.round((item.current / item.target) * 100));
    return `
      <div class="daily-item ${done ? 'completed' : ''}">
        <div class="daily-item-top">
          <span class="daily-item-name">${done ? '✓ ' : ''}${item.name}</span>
          <span class="daily-item-count">[${item.current} / ${item.target} ${item.unit}]</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill xp-fill" style="width:${pct}%"></div>
        </div>
        <div class="daily-item-actions">
          <button class="step-btn" data-id="${item.id}" data-delta="${item.step}" ${done ? 'disabled' : ''}>+${item.step} ${item.unit}</button>
          <button class="step-btn" data-id="${item.id}" data-delta="${item.target}" ${done ? 'disabled' : ''}>COMPLETE</button>
        </div>
      </div>
    `;
  }).join('');

  list.querySelectorAll('.step-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const delta = Number(btn.dataset.delta);
      const q = state.dailies.find(d => d.id === id);
      if (!q || q.current >= q.target) return;
      q.current = Math.min(q.target, q.current + delta);
      playSystemSound('ping');
      saveState();
      renderDailies();
    });
  });

  const warnBox = document.getElementById('daily-warning-box');
  const claimBtn = document.getElementById('claim-daily-btn');
  if (state.dailyClaimed) {
    warnBox.className = 'warning-box safe';
    warnBox.textContent = '✓ DAILY QUEST CLEARED. Penalty Quest avoided for today.';
    claimBtn.textContent = '[ REWARD CLAIMED ]';
    claimBtn.disabled = true;
  } else if (allComplete) {
    warnBox.className = 'warning-box safe';
    warnBox.textContent = '✓ ALL OBJECTIVES MET! Claim your Daily Quest completion reward.';
    claimBtn.textContent = '[ CLAIM REWARD ]';
    claimBtn.disabled = false;
  } else {
    warnBox.className = 'warning-box';
    warnBox.textContent = '⚠ WARNING: Failure to complete the daily quest will result in a Penalty Quest.';
    claimBtn.textContent = '[ CLAIM REWARD ]';
    claimBtn.disabled = true;
  }
}

function renderCustomQuests() {
  const list = document.getElementById('custom-quest-list');
  const activeCount = state.quests.filter(q => !q.done).length;
  document.getElementById('quest-count-pill').textContent = `${activeCount} ACTIVE`;

  if (state.quests.length === 0) {
    list.innerHTML = `<div class="empty-state">No quests issued. Register a new objective on the left.</div>`;
    return;
  }

  const sorted = [...state.quests].sort((a, b) => Number(a.done) - Number(b.done));
  list.innerHTML = sorted.map(q => {
    const rew = SYSTEM_DATA.QUEST_REWARDS[q.rank];
    return `
      <div class="quest-card rank-${q.rank} ${q.done ? 'done' : ''}">
        <div>
          <div class="daily-item-name">[${q.rank}-RANK] ${q.title}</div>
          <div class="quest-meta">STAT: ${q.stat} (+${rew.statGain}) · REWARD: +${rew.exp} EXP · +${rew.gold} G</div>
        </div>
        <div class="quest-actions">
          ${
            !q.done
              ? `<button class="mini-btn complete-q-btn" data-id="${q.id}">COMPLETE</button>`
              : `<span class="mini-pill">CLEARED</span>`
          }
          <button class="mini-btn delete-q-btn" data-id="${q.id}" title="Delete">✕</button>
        </div>
      </div>
    `;
  }).join('');

  list.querySelectorAll('.complete-q-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const q = state.quests.find(x => x.id === btn.dataset.id);
      if (!q || q.done) return;
      q.done = true;
      state.questsClearedCount += 1;
      const rew = SYSTEM_DATA.QUEST_REWARDS[q.rank];
      awardRewards(rew.exp, rew.gold, q.stat, rew.statGain);
    });
  });

  list.querySelectorAll('.delete-q-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.quests = state.quests.filter(x => x.id !== btn.dataset.id);
      saveState();
      renderCustomQuests();
    });
  });
}

function renderShadows() {
  const grid = document.getElementById('shadows-grid');
  document.getElementById('shadow-count-pill').textContent =
    `${state.unlockedShadows.length} / ${SYSTEM_DATA.SHADOWS.length} EXTRACTED`;

  grid.innerHTML = SYSTEM_DATA.SHADOWS.map(s => {
    const unlocked = state.unlockedShadows.includes(s.id);
    return `
      <div class="shadow-card ${unlocked ? 'unlocked' : 'locked'}">
        <div class="shadow-head">
          <div class="shadow-emblem">${unlocked ? s.icon : '🔒'}</div>
          <div>
            <div class="shadow-grade">${unlocked ? s.grade : `LOCKED · REACH LV. ${s.unlockLevel}`}</div>
            <div class="shadow-name">${unlocked ? s.name : '???'}</div>
          </div>
        </div>
        <p class="shop-item-desc">${s.desc}</p>
        <div class="shadow-bonus">${s.bonusText}</div>
      </div>
    `;
  }).join('');
}

function renderShopAndInventory() {
  const shopList = document.getElementById('shop-list');
  shopList.innerHTML = SYSTEM_DATA.SHOP_ITEMS.map(item => {
    const ownedRelic = item.type === 'relic' && state.ownedRelics.includes(item.id);
    const canAfford = state.gold >= item.price;
    return `
      <div class="shop-item">
        <div class="shop-item-left">
          <div class="item-icon-box">${item.icon}</div>
          <div>
            <div class="shop-item-title">${item.name}</div>
            <div class="shop-item-desc">${item.desc}</div>
          </div>
        </div>
        <button class="sys-btn buy-btn" data-id="${item.id}" ${ownedRelic || !canAfford ? 'disabled' : ''}>
          ${ownedRelic ? '[ OWNED ]' : `[ ${item.price} G ]`}
        </button>
      </div>
    `;
  }).join('');

  shopList.querySelectorAll('.buy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = SYSTEM_DATA.SHOP_ITEMS.find(x => x.id === btn.dataset.id);
      if (!item || state.gold < item.price) return;
      state.gold -= item.price;
      if (item.type === 'relic') {
        state.ownedRelics.push(item.id);
        showToast(`[RELIC EQUIPPED] ${item.name} passive bonus activated!`, 'gold');
      } else {
        state.inventory[item.id] = (state.inventory[item.id] || 0) + 1;
        showToast(`[PURCHASED] ${item.name} added to inventory.`);
      }
      playSystemSound('ping');
      saveState();
      renderAll();
    });
  });

  const invList = document.getElementById('inventory-list');
  const invEntries = [];

  if ((state.inventory.potion_fatigue || 0) > 0) {
    invEntries.push(`
      <div class="shop-item">
        <div class="shop-item-left">
          <div class="item-icon-box">🧪</div>
          <div>
            <div class="shop-item-title">Fatigue Recovery Potion (x${state.inventory.potion_fatigue})</div>
            <div class="shop-item-desc">Clears Fatigue to 0% immediately.</div>
          </div>
        </div>
        <button class="sys-btn sys-btn-primary use-item-btn" data-item="potion_fatigue">[ USE ]</button>
      </div>
    `);
  }
  if ((state.inventory.elixir_xp || 0) > 0) {
    invEntries.push(`
      <div class="shop-item">
        <div class="shop-item-left">
          <div class="item-icon-box">⚡</div>
          <div>
            <div class="shop-item-title">Double EXP Elixir (x${state.inventory.elixir_xp})</div>
            <div class="shop-item-desc">Activates 2x EXP on your next quest or gate clear.</div>
          </div>
        </div>
        <button class="sys-btn sys-btn-primary use-item-btn" data-item="elixir_xp">[ DRINK ]</button>
      </div>
    `);
  }

  for (const rid of state.ownedRelics) {
    const relic = SYSTEM_DATA.SHOP_ITEMS.find(x => x.id === rid);
    if (relic) {
      invEntries.push(`
        <div class="shop-item">
          <div class="shop-item-left">
            <div class="item-icon-box">${relic.icon}</div>
            <div>
              <div class="shop-item-title" style="color:var(--gold)">★ ${relic.name}</div>
              <div class="shop-item-desc">${relic.desc}</div>
            </div>
          </div>
          <span class="mini-pill">EQUIPPED</span>
        </div>
      `);
    }
  }

  invList.innerHTML = invEntries.length
    ? invEntries.join('')
    : `<div class="empty-state">Inventory is empty. Visit the System Exchange to purchase items.</div>`;

  invList.querySelectorAll('.use-item-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.item;
      if (!state.inventory[id]) return;
      state.inventory[id] -= 1;
      if (id === 'potion_fatigue') {
        state.fatigue = 0;
        showToast('[SYSTEM] Fatigue reduced to 0%. Full vitality restored!');
      } else if (id === 'elixir_xp') {
        state.doubleExpCharges += 1;
        showToast('[SYSTEM] 2X EXP Buff active for next completion!', 'gold');
      }
      playSystemSound('ping');
      saveState();
      renderAll();
    });
  });
}

function renderSystemLogs() {
  const feed = document.getElementById('system-log-feed');
  if (!feed) return;
  feed.innerHTML = (state.logs || [])
    .map(l => `<div class="log-entry ${l.variant || 'cyan'}"><span class="log-time">[${l.time}]</span>${l.msg}</div>`)
    .join('');
}

function renderBossRaid() {
  const boss = SYSTEM_DATA.RAID_BOSSES[state.bossIndex % SYSTEM_DATA.RAID_BOSSES.length];
  document.getElementById('boss-rank-pill').textContent = boss.rank;
  document.getElementById('boss-name').textContent = boss.name;
  document.getElementById('boss-sub').textContent = boss.sub;
  document.getElementById('boss-hp-text').textContent = `${state.bossHp} / ${boss.maxHp}`;
  document.getElementById('boss-hp-bar').style.width = `${Math.max(0, Math.round((state.bossHp / boss.maxHp) * 100))}%`;
}

function renderSkills() {
  const grid = document.getElementById('skills-grid');
  if (!grid) return;
  const sp = state.skillPoints || 0;
  document.getElementById('skill-points-pill').textContent = `SKILL POINTS: ${sp}`;

  grid.innerHTML = SYSTEM_DATA.MONARCH_SKILLS.map(sk => {
    const lvl = state.skills?.[sk.id] || 0;
    const maxed = lvl >= sk.maxLevel;
    return `
      <div class="skill-card">
        <div class="skill-top">
          <span class="skill-name">${sk.name}</span>
          <span class="skill-lvl">LV. ${lvl} / ${sk.maxLevel}</span>
        </div>
        <p class="shop-item-desc">${sk.desc}</p>
        <button class="sys-btn upgrade-skill-btn" data-skill="${sk.id}" ${sp <= 0 || maxed ? 'disabled' : ''}>
          ${maxed ? '[ MAXED ]' : '[ UPGRADE (1 SP) ]'}
        </button>
      </div>
    `;
  }).join('');

  grid.querySelectorAll('.upgrade-skill-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if ((state.skillPoints || 0) <= 0) return;
      const id = btn.dataset.skill;
      state.skills[id] = (state.skills[id] || 0) + 1;
      state.skillPoints -= 1;
      playSystemSound('levelup');
      addSystemLog(`Upgraded Monarch Skill: ${id} to Lv.${state.skills[id]}`, 'purple');
      saveState();
      renderAll();
    });
  });
}

function renderHuntersRoster(combatPower) {
  const grid = document.getElementById('hunters-roster-grid');
  if (!grid) return;
  grid.innerHTML = SYSTEM_DATA.SRANK_HUNTERS.map(h => {
    const surpassed = combatPower >= h.power;
    return `
      <div class="hunter-card ${surpassed ? 'surpassed' : ''}">
        <div class="shadow-head">
          <div class="shadow-emblem" style="border-color:var(--cyan);background:rgba(0,229,255,0.1)">${h.icon}</div>
          <div>
            <div class="shadow-grade" style="color:var(--cyan)">${h.rank} · ${h.guild}</div>
            <div class="shadow-name" style="color:#fff">${h.name}</div>
          </div>
        </div>
        <p class="shop-item-desc">${h.title}</p>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="hunter-power">POWER: ${h.power}</span>
          <span class="mini-pill ${surpassed ? 'purple-pill' : ''}">${surpassed ? '✓ SURPASSED' : 'TARGET'}</span>
        </div>
      </div>
    `;
  }).join('');
}

function renderAll() {
  renderStatus();
  renderDailies();
  renderCustomQuests();
  renderBossRaid();
  renderSkills();
  renderShadows();
  renderShopAndInventory();
  renderSystemLogs();
  const effStats = getEffectiveStats();
  const cp = effStats.STR * 3 + effStats.AGI * 2 + effStats.VIT * 2 + effStats.INT * 2 + effStats.PER * 2 + state.level * 15;
  renderHuntersRoster(cp);
  document.getElementById('sfx-toggle-btn').textContent = state.sfxEnabled ? '🔊 SFX' : '🔇 MUTE';
}

// ---------- DUNGEON GATE SVG RING TIMER ----------
let gateConfig = { mins: 15, rank: 'E', exp: 80, gold: 60 };
let gateRemainingSec = 15 * 60;
let gateInterval = null;
const RING_CIRCUMFERENCE = 2 * Math.PI * 92; // ~578.05

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function updateGateUI() {
  document.getElementById('dungeon-timer-display').textContent = formatTime(gateRemainingSec);
  const ring = document.getElementById('portal-progress-ring');
  if (ring) {
    ring.style.strokeDasharray = `${RING_CIRCUMFERENCE}`;
    const total = gateConfig.mins * 60;
    const progress = 1 - gateRemainingSec / total;
    ring.style.strokeDashoffset = `${RING_CIRCUMFERENCE * (1 - progress)}`;
  }
}

function stopGateTimer(reset = false) {
  if (gateInterval) {
    clearInterval(gateInterval);
    gateInterval = null;
  }
  document.getElementById('gate-portal').classList.remove('running');
  document.getElementById('start-gate-btn').disabled = false;
  document.getElementById('pause-gate-btn').disabled = true;
  if (reset) {
    gateRemainingSec = gateConfig.mins * 60;
    document.getElementById('gate-status-badge').textContent = 'STANDBY';
    updateGateUI();
  } else {
    document.getElementById('gate-status-badge').textContent = 'PAUSED';
  }
}

// ---------- SECURITY PIN LOCK (SHA-256) & SERVICE WORKER ----------
const PIN_SHA256 = '0b37afe88bc5cd01c52aea67946c508ee333ea916e591921edf8bf17fa0029d3';
const SESSION_UNLOCK_KEY = 'solo_leveling_unlocked_v1';

async function sha256Hex(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

// ---------- INITIALIZATION ----------
document.addEventListener('DOMContentLoaded', () => {
  initManaParticles();
  updateGateUI();

  const pinModal = document.getElementById('pin-lock-modal');
  const pinForm = document.getElementById('pin-unlock-form');
  const pinInput = document.getElementById('pin-input');
  const pinErr = document.getElementById('pin-error-msg');

  if (sessionStorage.getItem(SESSION_UNLOCK_KEY) === '1') {
    pinModal.classList.add('hidden');
  } else {
    pinModal.classList.remove('hidden');
  }

  pinForm.addEventListener('submit', async e => {
    e.preventDefault();
    const entered = pinInput.value.trim();
    const digest = await sha256Hex(entered);
    if (digest === PIN_SHA256) {
      sessionStorage.setItem(SESSION_UNLOCK_KEY, '1');
      pinModal.classList.add('hidden');
      pinErr.classList.add('hidden');
      pinInput.value = '';
      playSystemSound('levelup');
      showToast('[SECURITY] Hunter Identity Verified. Access Granted.');
    } else {
      pinErr.classList.remove('hidden');
      pinInput.value = '';
      pinInput.focus();
    }
  });

  document.getElementById('lock-system-btn').addEventListener('click', () => {
    sessionStorage.removeItem(SESSION_UNLOCK_KEY);
    pinModal.classList.remove('hidden');
    pinErr.classList.add('hidden');
    pinInput.focus();
  });

  if (!state.awakened) {
    document.getElementById('awakening-modal').classList.remove('hidden');
  }

  document.getElementById('accept-system-btn').addEventListener('click', () => {
    const val = document.getElementById('awakening-name').value.trim();
    if (val) state.name = val;
    state.awakened = true;
    playSystemSound('levelup');
    saveState();
    document.getElementById('awakening-modal').classList.add('hidden');
    showToast(`[SYSTEM] Welcome, Player ${state.name}.`);
    renderAll();
  });

  document.querySelectorAll('.nav-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(`tab-${tab.dataset.tab}`).classList.add('active');
      playSystemSound('ping');
    });
  });

  document.getElementById('edit-name-btn').addEventListener('click', () => {
    const next = prompt('Enter new Hunter Name:', state.name);
    if (next && next.trim()) {
      state.name = next.trim().slice(0, 24);
      saveState();
      renderStatus();
    }
  });

  document.getElementById('claim-daily-btn').addEventListener('click', () => {
    if (state.dailyClaimed) return;
    if (!state.dailies.every(d => d.current >= d.target)) return;
    state.dailyClaimed = true;
    state.abilityPoints += 3;
    awardRewards(150, 100);
  });

  document.getElementById('boss-strike-btn').addEventListener('click', () => {
    playSystemSound('ping');
    damageBoss(50);
    saveState();
    renderAll();
  });

  document.getElementById('custom-workout-form').addEventListener('submit', e => {
    e.preventDefault();
    const nameInput = document.getElementById('workout-name');
    const stat = document.getElementById('workout-stat').value;
    const exercise = nameInput.value.trim();
    if (!exercise) return;
    nameInput.value = '';
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    state.todayWorkouts = [{ name: exercise, stat, time }, ...(state.todayWorkouts || [])];
    addSystemLog(`💪 Logged Workout: ${exercise} (+1 ${stat})`, 'cyan');
    awardRewards(45, 30, stat, 1);
  });

  document.getElementById('new-quest-form').addEventListener('submit', e => {
    e.preventDefault();
    const titleInput = document.getElementById('quest-title');
    const title = titleInput.value.trim();
    if (!title) return;
    const rank = document.getElementById('quest-rank').value;
    const stat = document.getElementById('quest-stat').value;
    state.quests.unshift({
      id: `q_${Date.now()}`,
      title,
      rank,
      stat,
      done: false,
      createdAt: Date.now()
    });
    titleInput.value = '';
    playSystemSound('ping');
    saveState();
    renderCustomQuests();
    showToast(`[QUEST REGISTERED] [${rank}-RANK] ${title}`);
  });

  document.querySelectorAll('.gate-option').forEach(opt => {
    opt.addEventListener('click', () => {
      if (gateInterval) return;
      document.querySelectorAll('.gate-option').forEach(o => o.classList.remove('active'));
      opt.classList.add('active');
      gateConfig = {
        mins: Number(opt.dataset.mins),
        rank: opt.dataset.rank,
        exp: Number(opt.dataset.exp),
        gold: Number(opt.dataset.gold)
      };
      gateRemainingSec = gateConfig.mins * 60;
      updateGateUI();
    });
  });

  document.getElementById('start-gate-btn').addEventListener('click', () => {
    if (gateInterval) return;
    playSystemSound('ping');
    document.getElementById('gate-portal').classList.add('running');
    document.getElementById('gate-status-badge').textContent = `${gateConfig.rank}-RANK GATE ACTIVE`;
    document.getElementById('start-gate-btn').disabled = true;
    document.getElementById('pause-gate-btn').disabled = false;

    gateInterval = setInterval(() => {
      gateRemainingSec -= 1;
      updateGateUI();
      if (gateRemainingSec <= 0) {
        stopGateTimer(true);
        showToast(`[GATE CLEARED] ${gateConfig.rank}-Rank Instant Dungeon conquered!`, 'gold');
        awardRewards(gateConfig.exp, gateConfig.gold, 'PER', 1);
      }
    }, 1000);
  });

  document.getElementById('pause-gate-btn').addEventListener('click', () => stopGateTimer(false));
  document.getElementById('reset-gate-btn').addEventListener('click', () => stopGateTimer(true));

  document.getElementById('close-levelup-btn').addEventListener('click', () => {
    document.getElementById('levelup-modal').classList.add('hidden');
  });
  document.getElementById('close-arise-btn').addEventListener('click', () => {
    document.getElementById('arise-modal').classList.add('hidden');
  });

  document.getElementById('sfx-toggle-btn').addEventListener('click', () => {
    state.sfxEnabled = !state.sfxEnabled;
    saveState();
    renderAll();
  });

  document.getElementById('settings-btn').addEventListener('click', () => {
    document.getElementById('settings-modal').classList.remove('hidden');
  });
  document.getElementById('close-settings-btn').addEventListener('click', () => {
    document.getElementById('settings-modal').classList.add('hidden');
  });

  document.getElementById('export-data-btn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `solo-leveling-save-${getTodayDateStr()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById('import-data-input').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const parsed = JSON.parse(ev.target.result);
        state = { ...createInitialState(), ...parsed };
        saveState();
        renderAll();
        document.getElementById('settings-modal').classList.add('hidden');
        showToast('[SYSTEM] Save data imported successfully.');
      } catch {
        alert('Invalid save JSON file.');
      }
    };
    reader.readAsText(file);
  });

  document.getElementById('reset-daily-btn').addEventListener('click', () => {
    state.dailyClaimed = false;
    state.dailies = JSON.parse(JSON.stringify(SYSTEM_DATA.DEFAULT_DAILIES));
    saveState();
    renderDailies();
    document.getElementById('settings-modal').classList.add('hidden');
    showToast('[SYSTEM] Daily Quest reset.');
  });

  document.getElementById('hard-reset-btn').addEventListener('click', () => {
    if (!confirm('Reset all Player Level, Stats, Shadows, and Quests?')) return;
    state = createInitialState();
    saveState();
    location.reload();
  });

  setInterval(() => {
    const now = new Date();
    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0);
    const diff = Math.max(0, Math.floor((midnight - now) / 1000));
    const h = String(Math.floor(diff / 3600)).padStart(2, '0');
    const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
    const s = String(diff % 60).padStart(2, '0');
    document.getElementById('daily-countdown').textContent = `RESET ${h}:${m}:${s}`;
  }, 1000);

  renderAll();
});
