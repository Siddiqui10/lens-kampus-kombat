import * as THREE from 'three';
import { ROSTER, ARENAS, UNLOCK_RULES, createCustomFighter, pickCatchphrase, pickVoiceLine } from './roster.js';
import { ArenaManager } from './arena3d.js';
import { VFXManager } from './vfx.js';
import { FightingEngine } from './engine.js';
import { sfx } from './audio.js';

const $ = (id) => document.getElementById(id);

const isTouchDevice = () => {
  const coarse = window.matchMedia?.('(pointer: coarse)').matches;
  const hasTouch = navigator.maxTouchPoints > 0 || 'ontouchstart' in window;
  const mobileUA = /android|iphone|ipod|ipad|mobile/i.test(navigator.userAgent);
  return Boolean(coarse || mobileUA || (hasTouch && window.innerWidth <= 960));
};

const isPortraitNow = () => {
  if (window.matchMedia) return window.matchMedia('(orientation: portrait)').matches;
  return window.innerHeight >= window.innerWidth;
};

// Short mobile button labels for each character-specific special move
const SHORT_MOVE_LABELS = {
  bulletCharge: 'BULLET',
  pillionPower: 'PILLION',
  thunderKick: 'THUNDER',
  dumbbellSmash: 'DUMBBELL',
  proteinPunch: 'PROTEIN',
  lucknowCar: 'LUCKNOW',
  assignmentPending: 'BOOKS',
  codingError: 'ERROR',
  gfCall: 'GF CALL',
  doubleCall: '2× CALL',
  loveTriangle: 'TRIANGLE',
  jealousyAttack: 'JEALOUSY',
  loveBlast: 'BLAST',
  swagSlap: 'SLAP',
};
const shortLabel = (spec, fallback) => SHORT_MOVE_LABELS[spec?.type] || (spec?.name || fallback).split(' ')[0].slice(0, 8).toUpperCase();

function showFatalError(msg) {
  $('webgl-error').classList.remove('hidden');
  $('webgl-error-detail').textContent = msg;
}

// Persistent Progress & Coins
const loadCoins = () => Number(localStorage.getItem('df_coins') || '0');
const saveCoins = (n) => {
  localStorage.setItem('df_coins', String(n));
  const el = $('coins-badge');
  if (el) el.textContent = `🪙 ${n} Coins`;
};

const state = {
  roster: [...ROSTER],
  p1Id: ROSTER[0].id,
  p2Id: ROSTER[1].id,
  rosterInspectId: ROSTER[0].id,
  pickTurn: 'p1',
  mode: 'cpu', // 'cpu' | '2p' | 'arcade'
  difficulty: 'normal',
  arena: 'desiGali',
  arcadeQueue: [],
  arcadeStage: 0,
  uploadedImageDataUrl: null,
  coins: loadCoins(),
};

const getFighter = (id) => state.roster.find((f) => f.id === id) || state.roster[0];

// Setup Three.js (mobile-optimized for Snapchat WebView)
let scene, camera, renderer, arena, vfx, engine;
const mobileBoot = isTouchDevice();
try {
  scene = new THREE.Scene();
  const bootW = window.visualViewport?.width || window.innerWidth;
  const bootH = window.visualViewport?.height || window.innerHeight;
  const bootPortrait = bootH >= bootW;
  camera = new THREE.PerspectiveCamera(bootPortrait ? 48 : 44, bootW / Math.max(1, bootH), 0.1, 120);
  camera.position.set(0, 2.1, bootPortrait ? 13.5 : 11.4);

  renderer = new THREE.WebGLRenderer({ antialias: !mobileBoot, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobileBoot ? 1.5 : 2));
  renderer.setSize(bootW, bootH);
  renderer.shadowMap.enabled = !mobileBoot;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  $('canvas-container').appendChild(renderer.domElement);

  arena = new ArenaManager(scene);
  arena.load(state.arena);
  vfx = new VFXManager(scene, $('callouts-layer'), camera);
  vfx.setMobilePerf(mobileBoot);
} catch (err) {
  showFatalError(err.message);
  throw err;
}

const uiCallbacks = {
  updateHud(eng) {
    const [f1, f2] = eng.fighters;
    if (!f1 || !f2) return;
    $('round-label').textContent = eng.suddenDeath ? 'SUDDEN DEATH' : (eng.wins.p1 === 1 && eng.wins.p2 === 1 ? 'FINAL ROUND' : `ROUND ${eng.round}`);
    $('match-timer').textContent = String(Math.ceil(eng.timer)).padStart(2, '0');

    const updateSide = (prefix, f, winsCount, badgeLabel) => {
      const pct = Math.max(0, Math.min(100, (f.hp / f.maxHp) * 100));
      const fill = $(`${prefix}-health-fill`);
      const lag = $(`${prefix}-health-lag`);
      fill.style.width = `${pct}%`;
      if (lag.dataset.target !== String(Math.round(pct))) {
        lag.dataset.target = String(Math.round(pct));
        if (parseFloat(lag.style.width || '100') < pct) lag.style.width = `${pct}%`;
        else setTimeout(() => { lag.style.width = `${pct}%`; }, 220);
      }
      fill.classList.toggle('low', pct < 25);

      const sPct = Math.max(0, Math.min(100, f.superMeter));
      const sFill = $(`${prefix}-super-fill`);
      sFill.style.width = `${sPct}%`;
      sFill.classList.toggle('max', sPct >= 100);
      $(`${prefix}-super-ready`).classList.toggle('hidden', sPct < 100);
      $(`${prefix}-hud-name`).textContent = f.isBoss ? `★ ${f.config.name}` : f.config.name;

      const img = $(`${prefix}-hud-portrait`);
      const badge = $(`${prefix}-hud-badge`);
      const cardSrc = f.config.cardPortraitUrl || f.config.portraitUrl;
      if (cardSrc) { img.src = cardSrc; img.classList.remove('hidden'); badge.classList.add('hidden'); }
      else { img.classList.add('hidden'); badge.classList.remove('hidden'); badge.textContent = badgeLabel; }

      const pips = $(`${prefix}-round-pips`).children;
      for (let i = 0; i < pips.length; i++) pips[i].classList.toggle('won', i < winsCount);

      const comboEl = $(`${prefix}-combo`);
      if (f.comboHits >= 2) { comboEl.classList.remove('hidden'); comboEl.querySelector('.combo-count').textContent = f.comboHits; }
      else comboEl.classList.add('hidden');
    };

    updateSide('p1', f1, eng.wins.p1, 'P1');
    updateSide('p2', f2, eng.wins.p2, eng.mode === '2p' ? 'P2' : 'CPU');

    // Update Desktop #sp-orb-* AND Simplified Mobile Controls (max 4 buttons: FIGHT + SP1 + SP2 + SP3/ULT)
    const specs = f1.config.specials || {};
    const ultReady = f1.superMeter >= 100;
    ['s1', 's2', 's3'].forEach((sl) => {
      const s = specs[sl];
      const hasSpec = Boolean(s);
      const req = s?.hitsReq || UNLOCK_RULES[`${sl}Hits`] || 3;
      const remHits = Math.max(0, req - (f1.hitsLanded || 0));
      const cd = f1.cooldowns?.[sl] || 0;
      const maxCd = s?.cooldown || UNLOCK_RULES.cooldowns[sl] || 4.0;
      const cost = s?.cost || 20;
      let stateCls = 'ready';
      let deskText = 'READY!';
      let mobText = 'GO!';
      let cdPct = 0;

      if (!hasSpec) {
        stateCls = 'locked';
        deskText = '—';
        mobText = '—';
      } else if (remHits > 0) {
        stateCls = 'locked';
        deskText = `${remHits} HIT${remHits > 1 ? 'S' : ''}`;
        mobText = `${remHits}H`;
      } else if (cd > 0) {
        stateCls = 'cooling';
        deskText = `${cd.toFixed(1)}s`;
        mobText = `${cd.toFixed(1)}s`;
        cdPct = Math.max(0, Math.min(100, (cd / maxCd) * 100));
      } else if (f1.superMeter < cost) {
        stateCls = 'locked';
        deskText = `${Math.round(cost)} MP`;
        mobText = `${Math.round(cost)}%`;
      }

      const orb = $(`sp-orb-${sl}`);
      const badge = $(`sp-badge-${sl}`);
      if (orb && badge) {
        orb.classList.toggle('hidden', !hasSpec);
        orb.classList.remove('locked', 'cooling', 'ready');
        orb.classList.add(stateCls);
        badge.textContent = deskText;
      }

      // Mobile button update — slot 3 morphs into ULTIMATE whenever SHAKTI hits 100%!
      const tBtn = $(`t-btn-${sl}`);
      const tIcon = $(`t-icon-${sl}`);
      const tLbl = $(`t-lbl-${sl}`);
      const tBadge = $(`t-badge-${sl}`);
      const tCd = $(`t-cd-${sl}`);
      if (tBtn && tBadge) {
        if (sl === 's3' && ultReady) {
          tBtn.classList.remove('hidden', 'locked', 'cooling');
          tBtn.classList.add('ready', 'ult-mode');
          tBtn.setAttribute('aria-disabled', 'false');
          tBtn.title = `ULTIMATE: ${f1.config.superName || 'SUPER'}`;
          if (tIcon) tIcon.textContent = f1.config.superIcon || '★';
          if (tLbl) tLbl.textContent = 'ULT';
          tBadge.textContent = 'MAX!';
          if (tCd) tCd.style.setProperty('--cd-pct', '0%');
        } else {
          tBtn.classList.toggle('hidden', !hasSpec);
          tBtn.classList.remove('locked', 'cooling', 'ready', 'ult-mode');
          tBtn.classList.add(stateCls);
          tBtn.setAttribute('aria-disabled', stateCls === 'ready' ? 'false' : 'true');
          tBtn.title = s?.name || sl.toUpperCase();
          if (tIcon) tIcon.textContent = s?.icon || '⚡';
          if (tLbl) tLbl.textContent = shortLabel(s, sl.toUpperCase());
          tBadge.textContent = mobText;
          if (tCd) tCd.style.setProperty('--cd-pct', `${cdPct}%`);
        }
      }
    });

    const ultOrb = $('sp-orb-ult');
    const ultBadge = $('sp-badge-ult');
    if (ultOrb && ultBadge) {
      ultOrb.classList.toggle('ready', ultReady);
      ultOrb.classList.toggle('locked', !ultReady);
      ultBadge.textContent = ultReady ? 'READY!' : `${Math.round(f1.superMeter)}%`;
    }
    // Keep touch controls visible during active battle (portrait or landscape)
    if (isTouchDevice() && ['intro', 'fighting', 'roundOver'].includes(eng.phase)) {
      $('touch-controls').classList.remove('hidden');
    }
  },

  showToast(msg) {
    const el = $('special-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.add('hidden'), 1800);
  },

  announce(mainText, subText = '') {
    $('announce-text').textContent = mainText;
    $('announce-sub').textContent = subText;
    const banner = $('announce-banner');
    banner.classList.remove('hidden');
    $('announce-text').style.animation = 'none';
    void $('announce-text').offsetWidth;
    $('announce-text').style.animation = '';
  },
  hideAnnounce() { $('announce-banner').classList.add('hidden'); },
  setCinematic(active) {
    $('super-vignette').classList.toggle('active', active);
    $('speed-lines').classList.toggle('active', active);
    $('letterbox-top').classList.toggle('active', active);
    $('letterbox-bottom').classList.toggle('active', active);
  },
  setTicker(text) { if ($('ticker-text')) $('ticker-text').textContent = text; },

  showGameOver(winner, loser, wins, mode, stats) {
    const p1Won = winner.side === 'p1';
    const earned = p1Won ? (mode === 'arcade' ? 100 : 50) : 15;
    state.coins += earned;
    saveCoins(state.coins);

    $('go-winner-label').textContent = p1Won ? 'PLAYER 1 WINS!' : (mode === '2p' ? 'PLAYER 2 WINS!' : 'DEFEAT!');
    $('go-winner-name').textContent = winner.config.name;
    $('go-winner-quote').textContent = `"${pickVoiceLine(winner.config, 'victory') || pickCatchphrase(winner.config)}"`;
    $('go-win-img').src = winner.config.cardPortraitUrl || winner.config.portraitUrl || '';
    $('go-lose-img').src = loser.config.cardPortraitUrl || loser.config.portraitUrl || '';
    $('go-score-p1').textContent = `${wins.p1}-${wins.p2}`;
    $('go-dmg-p1').textContent = stats.p1.damage;
    $('go-combo-p1').textContent = `${stats.p1.maxCombo}x`;
    $('go-coins').textContent = `+${earned}`;

    const hasNextArcade = mode === 'arcade' && p1Won && state.arcadeStage < state.arcadeQueue.length - 1;
    $('btn-arcade-next').classList.toggle('hidden', !hasNextArcade);
    $('btn-rematch').classList.toggle('hidden', hasNextArcade);

    $('screen-gameover').classList.remove('hidden');
    $('touch-controls').classList.add('hidden');
  },
};

engine = new FightingEngine(scene, camera, vfx, arena, uiCallbacks);
saveCoins(state.coins);

// ====== SCREEN, PORTRAIT VIEWPORT & FULLSCREEN HELPERS ======
function hideAllScreens() {
  ['screen-title', 'screen-select', 'screen-roster', 'screen-pause', 'screen-gameover', 'hud', 'touch-controls'].forEach((id) => $(id)?.classList.add('hidden'));
}

const getFullscreenElement = () =>
  document.fullscreenElement ||
  document.webkitFullscreenElement ||
  document.msFullscreenElement ||
  null;

async function toggleFullscreen() {
  sfx.ensureContext();
  try {
    const el = document.documentElement;
    if (!getFullscreenElement()) {
      if (el.requestFullscreen) await el.requestFullscreen({ navigationUI: 'hide' });
      else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
      else if (el.msRequestFullscreen) el.msRequestFullscreen();
    } else if (document.exitFullscreen) {
      await document.exitFullscreen();
    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen();
    }
  } catch {
    // Fullscreen optional / blocked inside embedded WebViews
  }
  updateFullscreenUI();
  scheduleResize();
}

let loadingStarted = false;
let autoPausedByVisibility = false;

function updateFullscreenUI() {
  const fsOn = Boolean(getFullscreenElement());
  const hudBtn = $('btn-fullscreen-hud');
  if (hudBtn) hudBtn.textContent = fsOn ? '🗗' : '⛶';
  const titleBtn = $('btn-fullscreen-title');
  if (titleBtn) titleBtn.textContent = fsOn ? '🗗 Exit Full' : '⛶ Fullscreen';
}

function syncTouchControls() {
  const inBattle = ['intro', 'fighting', 'roundOver'].includes(engine.phase);
  const showTouch = isTouchDevice() && inBattle && engine.phase !== 'paused';
  $('touch-controls').classList.toggle('hidden', !showTouch);
  if (!showTouch) resetJoystick();
}

function resizeViewport() {
  const w = window.visualViewport?.width || window.innerWidth;
  const h = window.visualViewport?.height || window.innerHeight;
  if (w <= 0 || h <= 0) return;
  const portrait = h >= w;
  camera.aspect = w / h;
  camera.fov = portrait ? 48 : 44;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  engine.setPortraitMode(portrait);
}

function scheduleResize() {
  resizeViewport();
  setTimeout(resizeViewport, 120);
  setTimeout(resizeViewport, 320);
}

function applyOrientationState() {
  const touch = isTouchDevice();
  const portrait = isPortraitNow();

  document.body.classList.toggle('is-touch', touch);
  document.body.classList.toggle('is-portrait', portrait);
  document.body.classList.toggle('is-landscape', !portrait);

  vfx.setMobilePerf(touch);
  engine.setPortraitMode(portrait);

  if (!loadingStarted) {
    loadingStarted = true;
    runLoadingSequence();
  }
  syncTouchControls();
  updateFullscreenUI();
  scheduleResize();
}

function openTitle() {
  hideAllScreens();
  engine.phase = 'menu';
  engine.showTitleLineup(state.roster);
  $('screen-title').classList.remove('hidden');
  sfx.startMusic('menu');
}

function openSelect(mode = state.mode) {
  state.mode = mode;
  hideAllScreens();
  engine.phase = 'select';
  updateModeUI();
  renderRosterGrid();
  updateSelectTags();
  engine.showPreview(getFighter(state.p1Id), getFighter(state.p2Id));
  $('screen-select').classList.remove('hidden');
}

function openRosterScreen() {
  hideAllScreens();
  engine.phase = 'roster';
  renderRosterInspector();
  $('screen-roster').classList.remove('hidden');
}

function launchMatch(isBoss = false) {
  sfx.click();
  hideAllScreens();
  $('hud').classList.remove('hidden');
  if (isTouchDevice()) $('touch-controls').classList.remove('hidden');
  arena.load(state.arena);
  const arenaObj = ARENAS.find((a) => a.id === state.arena);
  sfx.startMusic(arenaObj?.musicStyle || 'street');

  const p1Cfg = getFighter(state.p1Id);
  if (p1Cfg.specials) {
    $('hud-s1-label').textContent = p1Cfg.specials.s1?.name || 'Spec 1';
    $('hud-s2-label').textContent = p1Cfg.specials.s2?.name || 'Spec 2';
    $('hud-s3-label').textContent = p1Cfg.specials.s3?.name || 'Spec 3';
    ['s1', 's2', 's3'].forEach((sl) => {
      const s = p1Cfg.specials[sl];
      const icon = s?.icon || '⚡';
      if ($(`sp-icon-${sl}`)) $(`sp-icon-${sl}`).textContent = icon;
      if ($(`t-icon-${sl}`)) $(`t-icon-${sl}`).textContent = icon;
      if ($(`t-lbl-${sl}`)) $(`t-lbl-${sl}`).textContent = shortLabel(s, sl.toUpperCase());
      if ($(`sp-orb-${sl}`)) $(`sp-orb-${sl}`).title = s?.name || sl;
      if ($(`t-btn-${sl}`)) {
        $(`t-btn-${sl}`).title = s?.name || sl;
        $(`t-btn-${sl}`).classList.toggle('hidden', !s);
      }
    });
  }
  if ($('sp-icon-ult')) $('sp-icon-ult').textContent = p1Cfg.superIcon || '★';
  $('hud-ult-label').textContent = p1Cfg.superName || 'SUPER';
  // Start match FIRST so engine.phase === 'intro' before syncTouchControls() runs!
  engine.startMatch(p1Cfg, getFighter(state.p2Id), state.mode, state.difficulty, isBoss);
  arena.setStageBounds(engine.stageHalfWidth);
  syncTouchControls();
}

function startArcade() {
  state.mode = 'arcade';
  const opponents = state.roster.filter((f) => f.id !== state.p1Id).map((f) => f.id);
  state.arcadeQueue = [...opponents, opponents[opponents.length - 1] || state.p2Id];
  state.arcadeStage = 0;
  state.p2Id = state.arcadeQueue[0];
  launchMatch(false);
}

// ====== CINEMATIC LOADING SEQUENCE ======
function runLoadingSequence() {
  const msgs = [
    'Preparing the battlefield...',
    'Loading your fighters...',
    'Charging superpowers...',
    'Getting ready for destruction!',
  ];
  let pct = 0;
  const sils = [0, 1, 2, 3].map((i) => $(`ls-${i}`));
  const timer = setInterval(() => {
    pct = Math.min(100, pct + 4);
    $('loading-fill').style.width = `${pct}%`;
    $('loading-pct').textContent = `${pct}%`;
    $('loading-msg').textContent = msgs[Math.min(3, Math.floor(pct / 26))];
    if (pct >= 12) sils[0]?.classList.add('show');
    if (pct >= 32) sils[1]?.classList.add('show');
    if (pct >= 54) sils[2]?.classList.add('show');
    if (pct >= 74) sils[3]?.classList.add('show');
    if (pct >= 100) {
      clearInterval(timer);
      setTimeout(() => {
        $('screen-loading').classList.add('fade-out');
        openTitle();
        setTimeout(() => $('screen-loading').classList.add('hidden'), 460);
      }, 280);
    }
  }, 55);
}

// ====== CHARACTER SELECT & STATS ======
function updateModeUI() {
  document.querySelectorAll('.mode-pill').forEach((btn) => btn.classList.toggle('active', btn.dataset.mode === state.mode));
  document.querySelectorAll('.diff-pill').forEach((btn) => btn.classList.toggle('active', btn.dataset.diff === state.difficulty));
  $('difficulty-wrap').classList.toggle('hidden', state.mode === '2p');
  $('sel-p2-label').textContent = state.mode === '2p' ? 'P2' : (state.mode === 'arcade' ? 'LADDER' : 'CPU');
}

function updateSelectTags() {
  const f1 = getFighter(state.p1Id);
  const f2 = getFighter(state.p2Id);
  $('sel-p1-cat').textContent = f1.powerCategory || 'Fighter';
  $('sel-p1-name').textContent = f1.name;
  $('sel-p1-title').textContent = f1.title;
  $('sel-p1-super').textContent = `${f1.superIcon} ${f1.superName}`;
  $('p1-str').style.width = `${f1.ratings?.strength || 80}%`;
  $('p1-spd').style.width = `${f1.ratings?.speed || 80}%`;
  $('p1-def').style.width = `${f1.ratings?.defence || 80}%`;

  $('sel-p2-name').textContent = f2.name;
  $('sel-p2-title').textContent = f2.title;
  $('sel-p2-super').textContent = `${f2.superIcon} ${f2.superName}`;
  $('p2-str').style.width = `${f2.ratings?.strength || 80}%`;
  $('p2-spd').style.width = `${f2.ratings?.speed || 80}%`;
  $('p2-def').style.width = `${f2.ratings?.defence || 80}%`;

  const badge = $('pick-turn-badge');
  badge.textContent = state.pickTurn === 'p1' ? 'SELECTING: PLAYER 1' : (state.mode === '2p' ? 'SELECTING: PLAYER 2' : 'SELECTING: OPPONENT');
  badge.className = `pick-badge ${state.pickTurn}`;
}

function renderRosterGrid() {
  const grid = $('roster-grid');
  grid.innerHTML = '';
  for (const f of state.roster) {
    const card = document.createElement('div');
    card.className = 'roster-card';
    if (f.id === state.p1Id) card.classList.add('sel-p1');
    if (f.id === state.p2Id) card.classList.add('sel-p2');

    const chips = [];
    if (f.id === state.p1Id) chips.push('<span class="slot-chip p1">P1</span>');
    if (f.id === state.p2Id) chips.push(`<span class="slot-chip p2">${state.mode === '2p' ? 'P2' : 'CPU'}</span>`);
    const src = f.cardPortraitUrl || f.portraitUrl;

    card.innerHTML = `
      <div class="card-tag-row">${chips.join('')}</div>
      <div class="card-avatar" style="background: linear-gradient(135deg, ${f.colors.primary}, ${f.colors.accent});">
        ${src ? `<img src="${src}" alt="${f.name}" />` : f.name.charAt(0)}
      </div>
      <div class="card-info">
        <div class="card-name">${f.name}</div>
        <div class="card-style">${f.title}</div>
      </div>
      <button type="button" class="photo-swap-btn" title="Upload face photo for ${f.name}">📷</button>
      <input type="file" accept="image/*" class="hidden photo-swap-input" />
    `;

    card.querySelector('.photo-swap-btn').addEventListener('click', (ev) => { ev.stopPropagation(); card.querySelector('.photo-swap-input').click(); });
    card.querySelector('.photo-swap-input').addEventListener('click', (ev) => ev.stopPropagation());
    card.querySelector('.photo-swap-input').addEventListener('change', (ev) => {
      const file = ev.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        f.portraitUrl = reader.result;
        f.cardPortraitUrl = reader.result;
        f.sprites = null;
        sfx.superActivate();
        renderRosterGrid();
        engine.showPreview(getFighter(state.p1Id), getFighter(state.p2Id));
      };
      reader.readAsDataURL(file);
    });

    card.addEventListener('click', () => {
      sfx.click();
      const line = pickVoiceLine(f, 'select');
      sfx.playEvent(f.id, 'select', line || '', { interrupt: true });
      if (state.pickTurn === 'p1') { state.p1Id = f.id; state.pickTurn = 'p2'; }
      else { state.p2Id = f.id; state.pickTurn = 'p1'; }
      renderRosterGrid();
      updateSelectTags();
      engine.showPreview(getFighter(state.p1Id), getFighter(state.p2Id));
    });
    grid.appendChild(card);
  }
}

// ====== CHARACTER ROSTER INSPECTOR ======
function renderRosterInspector() {
  const f = getFighter(state.rosterInspectId);
  $('ri-cat').textContent = f.powerCategory || 'Fighter';
  $('ri-name').textContent = f.name;
  $('ri-title').textContent = f.title;
  $('ri-bio').textContent = f.bio || '';
  $('ri-str').style.width = `${f.ratings?.strength || 80}%`;
  $('ri-spd').style.width = `${f.ratings?.speed || 80}%`;
  $('ri-def').style.width = `${f.ratings?.defence || 80}%`;
  const sp = f.specials || {};
  $('ri-moves').innerHTML = `
    <div class="ri-move"><b>${sp.s1?.icon || '⚡'} ${sp.s1?.name}:</b> ${sp.s1?.desc || ''}</div>
    <div class="ri-move"><b>${sp.s2?.icon || '💥'} ${sp.s2?.name}:</b> ${sp.s2?.desc || ''}</div>
    <div class="ri-move"><b>${sp.s3?.icon || '🔥'} ${sp.s3?.name}:</b> ${sp.s3?.desc || ''}</div>
    <div class="ri-move ult"><b>${f.superIcon} ULTIMATE – ${f.superName}:</b> ${f.superDesc || ''}</div>
  `;
  engine.showSingleRosterPreview(f);

  const cards = $('ri-cards');
  cards.innerHTML = '';
  for (const item of state.roster) {
    const c = document.createElement('div');
    c.className = 'roster-card' + (item.id === state.rosterInspectId ? ' sel-p1' : '');
    const src = item.cardPortraitUrl || item.portraitUrl;
    c.innerHTML = `
      <div class="card-avatar">${src ? `<img src="${src}" alt="${item.name}" />` : item.name[0]}</div>
      <div class="card-info"><div class="card-name">${item.name}</div><div class="card-style">${item.title}</div></div>
    `;
    c.addEventListener('click', () => {
      sfx.click();
      state.rosterInspectId = item.id;
      renderRosterInspector();
      const line = pickVoiceLine(item, 'select');
      sfx.playEvent(item.id, 'select', line || '', { interrupt: true });
    });
    cards.appendChild(c);
  }
}

// Drag-to-rotate preview zones
function bindDragRotate(el) {
  let dragging = false, lastX = 0;
  el.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    engine.rotatePreview(e.clientX - lastX);
    lastX = e.clientX;
  });
  window.addEventListener('pointerup', () => { dragging = false; });
}
bindDragRotate($('select-drag-zone'));
bindDragRotate($('roster-drag-zone'));

// ====== MENU & BUTTON BINDINGS ======
document.querySelectorAll('button').forEach((b) => {
  b.addEventListener('pointerenter', () => sfx.hover());
});

$('btn-start-menu').addEventListener('click', () => { sfx.click(); openSelect('cpu'); });
$('btn-play-friend').addEventListener('click', () => { sfx.click(); $('modal-friend').classList.remove('hidden'); });
$('btn-close-friend').addEventListener('click', () => $('modal-friend').classList.add('hidden'));
$('btn-friend-local').addEventListener('click', () => { $('modal-friend').classList.add('hidden'); openSelect('2p'); });
$('btn-arcade-mode').addEventListener('click', () => { sfx.click(); openSelect('arcade'); });
$('btn-roster-view').addEventListener('click', () => { sfx.click(); openRosterScreen(); });
$('btn-roster-back').addEventListener('click', () => { sfx.click(); openTitle(); });
$('btn-roster-voice').addEventListener('click', () => {
  const f = getFighter(state.rosterInspectId);
  const line = pickVoiceLine(f, 'intro') || pickCatchphrase(f);
  sfx.playEvent(f.id, 'intro', line, { interrupt: true });
});

$('btn-back-title').addEventListener('click', () => { sfx.click(); openTitle(); });
$('btn-start-fight').addEventListener('click', () => {
  if (state.mode === 'arcade') startArcade();
  else launchMatch(false);
});
$('btn-random-pick').addEventListener('click', () => {
  sfx.click();
  const r = () => state.roster[Math.floor(Math.random() * state.roster.length)].id;
  state.p1Id = r();
  state.p2Id = r();
  renderRosterGrid();
  updateSelectTags();
  engine.showPreview(getFighter(state.p1Id), getFighter(state.p2Id));
});

document.querySelectorAll('.mode-pill').forEach((btn) => {
  btn.addEventListener('click', () => { sfx.click(); state.mode = btn.dataset.mode; updateModeUI(); renderRosterGrid(); updateSelectTags(); });
});
document.querySelectorAll('.diff-pill').forEach((btn) => {
  btn.addEventListener('click', () => { sfx.click(); state.difficulty = btn.dataset.diff; updateModeUI(); });
});
document.querySelectorAll('.arena-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    sfx.click(); state.arena = btn.dataset.arena;
    document.querySelectorAll('.arena-pill').forEach((b) => b.classList.toggle('active', b === btn));
    arena.load(state.arena);
  });
});

// Sound / Music toggles
function updateAudioButtons() {
  $('btn-mute-hud').textContent = sfx.muted ? '🔇' : '🔊';
  $('btn-mute-title').textContent = sfx.muted ? '🔇 Sound: OFF' : '🔊 Sound: ON';
  $('btn-music-hud').textContent = sfx.musicMuted ? '🔇' : '🎵';
  $('btn-music-title').textContent = sfx.musicMuted ? '🎵 Music: OFF' : '🎵 Music: ON';
}
$('btn-mute-hud').addEventListener('click', () => { sfx.toggleMute(); updateAudioButtons(); });
$('btn-mute-title').addEventListener('click', () => { sfx.toggleMute(); updateAudioButtons(); });
$('btn-music-hud').addEventListener('click', () => { sfx.toggleMusic(); updateAudioButtons(); });
$('btn-music-title').addEventListener('click', () => { sfx.toggleMusic(); updateAudioButtons(); });

// Settings modal
$('btn-open-settings').addEventListener('click', () => {
  $('set-master').value = sfx.settings.master;
  $('set-music').value = sfx.settings.music;
  $('set-sfx').value = sfx.settings.sfx;
  $('set-voice').value = sfx.settings.voice;
  $('set-shake').checked = engine.cameraShakeEnabled;
  $('set-fx').checked = engine.screenEffectsEnabled;
  const listEl = $('voice-status-list');
  if (listEl) listEl.textContent = 'Assigned voices — ' + sfx.getVoiceDebugSummary().join(' | ');
  $('modal-settings').classList.remove('hidden');
});
$('btn-test-voices').addEventListener('click', () => {
  sfx.ensureContext();
  const samples = [
    ['jeet',       'select'],
    ['jeet_gf',    'superGf'],
    ['sumit',      'select'],
    ['durgesh',    'select'],
    ['durgesh_gf', 'select'],
    ['adarsh',     'select'],
    ['adarsh_gf1', 'select'],
    ['adarsh_gf2', 'select'],
  ];
  samples.forEach(([speaker, eventKey], i) => {
    setTimeout(() => sfx.playEvent(speaker, eventKey, '', { interrupt: true }), i * 3800);
  });
});
$('btn-close-settings').addEventListener('click', () => $('modal-settings').classList.add('hidden'));
['master', 'music', 'sfx', 'voice'].forEach((ch) => {
  $(`set-${ch}`).addEventListener('input', (e) => sfx.setVolume(ch, e.target.value));
});
$('set-shake').addEventListener('change', (e) => { engine.cameraShakeEnabled = e.target.checked; });
$('set-fx').addEventListener('change', (e) => { engine.screenEffectsEnabled = e.target.checked; });
$('set-quality').addEventListener('change', (e) => {
  const q = e.target.value;
  renderer.shadowMap.enabled = q === 'high';
  renderer.setPixelRatio(q === 'low' ? 1 : Math.min(window.devicePixelRatio, q === 'medium' ? 1.5 : 2));
});
$('btn-fullscreen').addEventListener('click', toggleFullscreen);
$('btn-fullscreen-hud')?.addEventListener('click', toggleFullscreen);
$('btn-fullscreen-title')?.addEventListener('click', toggleFullscreen);

// Pause & Result
function handlePauseToggle() {
  autoPausedByVisibility = false;
  const paused = engine.togglePause();
  $('screen-pause').classList.toggle('hidden', !paused);
  if (paused) resetJoystick();
  syncTouchControls();
}
$('btn-pause-hud').addEventListener('click', handlePauseToggle);
$('btn-resume').addEventListener('click', handlePauseToggle);
$('btn-pause-rematch').addEventListener('click', () => { $('screen-pause').classList.add('hidden'); arena.load(state.arena); engine.rematch(); });
$('btn-pause-select').addEventListener('click', () => openSelect(state.mode));
$('btn-pause-menu').addEventListener('click', openTitle);

$('btn-arcade-next').addEventListener('click', () => {
  state.arcadeStage += 1;
  state.p2Id = state.arcadeQueue[state.arcadeStage];
  const isBoss = state.arcadeStage === state.arcadeQueue.length - 1;
  launchMatch(isBoss);
});
$('btn-rematch').addEventListener('click', () => {
  $('screen-gameover').classList.add('hidden');
  arena.load(state.arena);
  engine.rematch();
  syncTouchControls();
});
$('btn-go-select').addEventListener('click', () => openSelect(state.mode));
$('btn-go-menu').addEventListener('click', openTitle);

// How to Play modal
$('btn-show-controls').addEventListener('click', () => $('modal-controls').classList.remove('hidden'));
$('btn-close-controls').addEventListener('click', () => $('modal-controls').classList.add('hidden'));

// Custom Fighter Creator
$('btn-open-creator').addEventListener('click', () => { sfx.click(); $('modal-creator').classList.remove('hidden'); });
$('btn-close-creator').addEventListener('click', () => $('modal-creator').classList.add('hidden'));
$('cf-image').addEventListener('change', (e) => {
  const file = e.target.files?.[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    state.uploadedImageDataUrl = reader.result;
    $('creator-img-el').src = reader.result;
    $('creator-img-el').classList.remove('hidden');
    $('creator-photo-preview').querySelector('span').classList.add('hidden');
    $('cf-clear-img').classList.remove('hidden');
  };
  reader.readAsDataURL(file);
});
$('cf-clear-img').addEventListener('click', () => {
  state.uploadedImageDataUrl = null; $('cf-image').value = '';
  $('creator-img-el').classList.add('hidden');
  $('creator-photo-preview').querySelector('span').classList.remove('hidden');
  $('cf-clear-img').classList.add('hidden');
});
$('creator-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const custom = createCustomFighter({
    name: $('cf-name').value, title: $('cf-title').value, catchphrase: $('cf-phrase').value,
    superName: $('cf-super-name').value, superVfx: $('cf-vfx').value, accessory: $('cf-accessory').value,
    primary: $('cf-primary').value, accent: $('cf-accent').value, skin: $('cf-skin').value,
    portraitUrl: state.uploadedImageDataUrl,
  });
  state.roster.push(custom);
  if ($('cf-slot').value === 'p1') state.p1Id = custom.id; else state.p2Id = custom.id;
  $('modal-creator').classList.add('hidden');
  sfx.superActivate();
  openSelect(state.mode);
});

// Keyboard Controls (spec: M music, N mute, Esc pause)
window.addEventListener('keydown', (e) => {
  if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
  const k = e.key.toLowerCase();
  sfx.ensureContext();
  if (k === 'm') { sfx.toggleMusic(); updateAudioButtons(); return; }
  if (k === 'n') { sfx.toggleMute(); updateAudioButtons(); return; }
  if (k === 'escape') { if (engine.phase === 'fighting' || engine.phase === 'paused') handlePauseToggle(); return; }
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();

  const p1 = engine.inputs.p1, p2 = engine.inputs.p2;
  const isCpu = engine.mode !== '2p';

  if (k === 'a' || (isCpu && k === 'arrowleft')) { if (!p1.left) engine.registerTapDirection('p1', -1); p1.left = true; }
  if (k === 'd' || (isCpu && k === 'arrowright')) { if (!p1.right) engine.registerTapDirection('p1', 1); p1.right = true; }
  if (k === 'w' || (isCpu && k === 'arrowup')) p1.up = true;
  if (k === 's' || (isCpu && k === 'arrowdown')) p1.down = true;
  if (!e.repeat) {
    if (k === 'j' || k === 'f') p1.punchPressed = true;
    if (k === 'k' || k === 'g') p1.kickPressed = true;
    if (k === 'i' || k === 'h') p1.grabPressed = true;
    if (k === 'u' || k === 'r') p1.s1Pressed = true;
    if (k === 'o' || k === 't') p1.s2Pressed = true;
    if (k === 'p' || k === 'y') p1.s3Pressed = true;
    if (k === 'l' || k === ' ') p1.superPressed = true;
  }

  if (!isCpu) {
    if (k === 'arrowleft') { if (!p2.left) engine.registerTapDirection('p2', -1); p2.left = true; }
    if (k === 'arrowright') { if (!p2.right) engine.registerTapDirection('p2', 1); p2.right = true; }
    if (k === 'arrowup') p2.up = true;
    if (k === 'arrowdown') p2.down = true;
    if (!e.repeat) {
      if (k === '1') p2.punchPressed = true;
      if (k === '2') p2.kickPressed = true;
      if (k === '4') p2.grabPressed = true;
      if (k === '5') p2.s1Pressed = true;
      if (k === '6') p2.s2Pressed = true;
      if (k === '7') p2.s3Pressed = true;
      if (k === '3' || k === 'enter') p2.superPressed = true;
    }
  }
});

window.addEventListener('keyup', (e) => {
  const k = e.key.toLowerCase();
  const p1 = engine.inputs.p1, p2 = engine.inputs.p2;
  const isCpu = engine.mode !== '2p';
  if (k === 'a' || (isCpu && k === 'arrowleft')) p1.left = false;
  if (k === 'd' || (isCpu && k === 'arrowright')) p1.right = false;
  if (k === 'w' || (isCpu && k === 'arrowup')) p1.up = false;
  if (k === 's' || (isCpu && k === 'arrowdown')) p1.down = false;
  if (!isCpu) {
    if (k === 'arrowleft') p2.left = false;
    if (k === 'arrowright') p2.right = false;
    if (k === 'arrowup') p2.up = false;
    if (k === 'arrowdown') p2.down = false;
  }
});

// Clickable desktop Special Power Orbs
['s1', 's2', 's3', 'ult'].forEach((sl) => {
  const el = $(`sp-orb-${sl}`);
  if (!el) return;
  el.addEventListener('click', () => {
    sfx.ensureContext();
    const p1 = engine.inputs.p1;
    if (sl === 's1') p1.s1Pressed = true;
    else if (sl === 's2') p1.s2Pressed = true;
    else if (sl === 's3') p1.s3Pressed = true;
    else p1.superPressed = true;
  });
});

// ====== SIMPLIFIED MOBILE TOUCH CONTROLS: Virtual Joystick + Max 4 Buttons ======
const touchControlsEl = $('touch-controls');
touchControlsEl?.addEventListener('contextmenu', (e) => e.preventDefault());

const joyZone = $('joystick-zone');
const joyBase = $('joystick-base');
const joyThumb = $('joystick-thumb');
let joyPointerId = null;
let joyCenter = { x: 0, y: 0, radius: 46 };
let fightTapCount = 0;

function resetJoystick() {
  joyPointerId = null;
  if (joyThumb) joyThumb.style.transform = 'translate(-50%, -50%)';
  if (joyBase) joyBase.classList.remove('active', 'dir-left', 'dir-right', 'dir-up');
  const p1 = engine?.inputs?.p1;
  if (p1) {
    p1.left = false;
    p1.right = false;
    p1.up = false;
    p1.down = false;
  }
}

function updateJoystickFromClient(cx, cy) {
  const dxRaw = cx - joyCenter.x;
  const dyRaw = cy - joyCenter.y;
  const dist = Math.hypot(dxRaw, dyRaw);
  const maxR = joyCenter.radius;
  const clamped = Math.min(dist, maxR);
  const angle = Math.atan2(dyRaw, dxRaw);
  const ox = dist > 0 ? Math.cos(angle) * clamped : 0;
  const oy = dist > 0 ? Math.sin(angle) * clamped : 0;

  if (joyThumb) {
    joyThumb.style.transform = `translate(calc(-50% + ${ox.toFixed(1)}px), calc(-50% + ${oy.toFixed(1)}px))`;
  }

  const nx = ox / maxR;
  const ny = oy / maxR;
  const p1 = engine.inputs.p1;
  p1.left = nx < -0.22;
  p1.right = nx > 0.22;
  p1.up = ny < -0.58;
  p1.down = ny > 0.65;

  if (joyBase) {
    joyBase.classList.toggle('dir-left', p1.left);
    joyBase.classList.toggle('dir-right', p1.right);
    joyBase.classList.toggle('dir-up', p1.up);
  }
}

if (joyZone && joyBase) {
  joyZone.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    sfx.ensureContext();
    if (joyPointerId !== null) return;
    joyPointerId = e.pointerId;
    try { joyZone.setPointerCapture(e.pointerId); } catch {}
    const rect = joyBase.getBoundingClientRect();
    joyCenter = {
      x: rect.left + rect.width * 0.5,
      y: rect.top + rect.height * 0.5,
      radius: Math.max(36, rect.width * 0.36),
    };
    joyBase.classList.add('active');
    updateJoystickFromClient(e.clientX, e.clientY);
  });

  joyZone.addEventListener('pointermove', (e) => {
    if (e.pointerId !== joyPointerId) return;
    e.preventDefault();
    updateJoystickFromClient(e.clientX, e.clientY);
  });

  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => {
    joyZone.addEventListener(ev, (e) => {
      if (e.pointerId === joyPointerId) resetJoystick();
    });
  });
}

// Right-side simplified action buttons: FIGHT + SPECIAL 1 + SPECIAL 2 + SPECIAL 3 / ULTIMATE
document.querySelectorAll('#touch-controls .t-btn').forEach((btn) => {
  const act = btn.dataset.action;
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    sfx.ensureContext();
    try { btn.setPointerCapture(e.pointerId); } catch {}
    btn.classList.add('pressed');
    try { navigator.vibrate?.(12); } catch {}

    const p1 = engine.inputs.p1;
    const f1 = engine.fighters[0];
    if (act === 'fight') {
      p1.simpleFight = true;
      // Seamless single-button combos: airborne -> kick, grounded -> punch combo with occasional kick variety
      if (f1 && f1.y > 0.08) {
        p1.kickPressed = true;
      } else if (f1 && ['idle', 'walkFwd', 'walkBack', 'crouch'].includes(f1.state) && fightTapCount % 4 === 3) {
        p1.kickPressed = true;
        fightTapCount += 1;
      } else {
        p1.punchPressed = true;
        fightTapCount += 1;
      }
    } else if (act === 's1') {
      p1.s1Pressed = true;
    } else if (act === 's2') {
      p1.s2Pressed = true;
    } else if (act === 's3') {
      // Slot 3 smartly triggers ULTIMATE at 100% SHAKTI, otherwise character's Special 3!
      if (f1 && f1.superMeter >= 100) p1.superPressed = true;
      else p1.s3Pressed = true;
    }
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => {
    btn.addEventListener(ev, () => btn.classList.remove('pressed'));
  });
});

// Prevent accidental scroll / pinch-zoom during gameplay (allow inside scrollable modals)
document.addEventListener('touchmove', (e) => {
  if (e.target.closest?.('.modal-card, .roster-info-panel, .arena-picker')) return;
  e.preventDefault();
}, { passive: false });
document.addEventListener('gesturestart', (e) => e.preventDefault());

// Safe interruption / Snapchat backgrounding pause & resume
function handleAppHidden() {
  resetJoystick();
  engine.clearHeldInputs();
  sfx.suspend();
  if (engine.phase === 'fighting') {
    autoPausedByVisibility = true;
    engine.togglePause();
    $('screen-pause').classList.remove('hidden');
    syncTouchControls();
  }
}

function handleAppVisible() {
  prevTime = performance.now();
  sfx.resume();
  scheduleResize();
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) handleAppHidden();
  else handleAppVisible();
});
window.addEventListener('pagehide', handleAppHidden);
window.addEventListener('pageshow', handleAppVisible);

// React to resize / viewport changes cleanly (no forced rotation!)
window.addEventListener('resize', applyOrientationState);
window.addEventListener('orientationchange', () => setTimeout(applyOrientationState, 120));
window.visualViewport?.addEventListener('resize', scheduleResize);
document.addEventListener('fullscreenchange', () => { updateFullscreenUI(); scheduleResize(); });
document.addEventListener('webkitfullscreenchange', () => { updateFullscreenUI(); scheduleResize(); });

let prevTime = performance.now();
function animate(now) {
  requestAnimationFrame(animate);
  const rawDt = Math.max(0, Math.min(0.05, (now - prevTime) / 1000));
  prevTime = now;
  engine.update(rawDt);
  renderer.render(scene, camera);
}
requestAnimationFrame(animate);
applyOrientationState();
