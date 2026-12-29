import * as THREE from 'three';
import { FighterRig } from './fighter3d.js';
import { pickCatchphrase, pickVoiceLine, UNLOCK_RULES, DAMAGE_TABLE } from './roster.js';
import { sfx } from './audio.js';

const LANDSCAPE_STAGE_HALF_WIDTH = 8.4;
const PORTRAIT_STAGE_HALF_WIDTH = 3.5;
const GRAVITY = 26;
const JUMP_VEL = 11.4;
const PUSH_MIN_DIST = 1.25;

const MOVES = {
  jab1: { duration: 0.24, hitStart: 0.06, hitEnd: 0.14, reach: 1.95, dmg: DAMAGE_TABLE.punch, meter: 9, kb: 2.2, hitstun: 0.22, height: 'mid', isHeavy: false },
  jab2: { duration: 0.28, hitStart: 0.07, hitEnd: 0.16, reach: 2.1, dmg: DAMAGE_TABLE.punch + 1, meter: 10, kb: 3.1, hitstun: 0.26, height: 'mid', isHeavy: false },
  uppercut: { duration: 0.42, hitStart: 0.11, hitEnd: 0.24, reach: 2.15, dmg: 10, meter: 14, kb: 4.6, launchY: 7.4, hitstun: 0.55, height: 'mid', isHeavy: true, isFinisher: true },
  kick: { duration: 0.36, hitStart: 0.1, hitEnd: 0.22, reach: 2.4, dmg: DAMAGE_TABLE.kick, meter: 11, kb: 4.2, hitstun: 0.34, height: 'high', isHeavy: true },
  kick2: { duration: 0.4, hitStart: 0.11, hitEnd: 0.25, reach: 2.5, dmg: 10, meter: 13, kb: 5.4, launchY: 4.8, hitstun: 0.44, height: 'high', isHeavy: true, isFinisher: true },
  sweep: { duration: 0.42, hitStart: 0.12, hitEnd: 0.25, reach: 2.3, dmg: 8, meter: 11, kb: 2.6, knockdown: true, hitstun: 0.55, height: 'low', isHeavy: true },
  lowPunch: { duration: 0.26, hitStart: 0.06, hitEnd: 0.15, reach: 1.95, dmg: DAMAGE_TABLE.punch, meter: 8, kb: 2.0, hitstun: 0.22, height: 'low', isHeavy: false },
  airKick: { duration: 0.34, hitStart: 0.06, hitEnd: 0.28, reach: 2.15, dmg: 8, meter: 11, kb: 3.8, hitstun: 0.32, height: 'high', isHeavy: true },
  grab: { duration: 0.46, hitStart: 0.12, hitEnd: 0.24, reach: 1.8, dmg: DAMAGE_TABLE.grab, meter: 15, kb: 6.2, launchY: 5.5, knockdown: true, unblockable: true, isHeavy: true },

  // JEET – Bullet Baba (18 / 22 / 28)
  bulletCharge: { duration: 0.58, hitStart: 0.08, hitEnd: 0.48, reach: 2.7, dmg: DAMAGE_TABLE.s1, meter: 0, kb: 7.6, launchY: 4.5, knockdown: true, height: 'mid', isHeavy: true, cost: 20, slot: 's1' },
  pillionPower: { duration: 0.62, hitStart: 0.12, hitEnd: 0.48, reach: 2.8, dmg: DAMAGE_TABLE.s2, meter: 0, kb: 7.8, launchY: 5.2, knockdown: true, height: 'mid', isHeavy: true, cost: 24, slot: 's2' },
  thunderKick: { duration: 0.52, hitStart: 0.12, hitEnd: 0.32, reach: 3.4, dmg: DAMAGE_TABLE.s3, meter: 0, kb: 8.6, launchY: 6.2, knockdown: true, height: 'high', isHeavy: true, cost: 28, slot: 's3' },
  bulletBurnout: { duration: 0.58, hitStart: 0.16, hitEnd: 0.44, reach: 3.8, dmg: DAMAGE_TABLE.s3, meter: 0, kb: 7.2, launchY: 5.8, knockdown: true, height: 'low', isHeavy: true, cost: 28, slot: 's3' },

  // SUMIT – Dumbbell Destroyer (18 / 22 / 28)
  dumbbellSmash: { duration: 0.48, hitStart: 0.14, hitEnd: 0.24, reach: 0, dmg: 0, meter: 0, isProjectileOnly: true, cost: 20, slot: 's1' },
  proteinPunch: { duration: 0.52, hitStart: 0.18, hitEnd: 0.36, reach: 2.8, dmg: DAMAGE_TABLE.s2, meter: 0, kb: 9.2, launchY: 5.8, knockdown: true, height: 'mid', isHeavy: true, cost: 24, slot: 's2' },
  lucknowCar: { duration: 0.92, hitStart: 0.18, hitEnd: 0.24, reach: 0, dmg: 0, meter: 0, isProjectileOnly: true, cost: 28, slot: 's3' },

  // DURGESH – The Distracted Coder (18 / 22 / 28)
  assignmentPending: { duration: 0.44, hitStart: 0.12, hitEnd: 0.22, reach: 0, dmg: 0, meter: 0, isProjectileOnly: true, cost: 20, slot: 's1' },
  codingError: { duration: 0.68, hitStart: 0.32, hitEnd: 0.52, reach: 3.2, dmg: DAMAGE_TABLE.s2, meter: 0, kb: 7.2, launchY: 4.8, hitstun: 0.5, height: 'mid', isHeavy: true, cost: 24, slot: 's2' },
  gfCall: { duration: 0.52, hitStart: 0.14, hitEnd: 0.24, reach: 0, dmg: 0, meter: 0, isProjectileOnly: true, cost: 28, slot: 's3' },

  // ADARSH – Double Trouble (18 / 22 / 28)
  doubleCall: { duration: 0.5, hitStart: 0.14, hitEnd: 0.28, reach: 3.0, dmg: DAMAGE_TABLE.s1, meter: 0, kb: 5.2, hitstun: 0.44, height: 'mid', isHeavy: true, cost: 20, slot: 's1' },
  loveTriangle: { duration: 0.56, hitStart: 0.14, hitEnd: 0.32, reach: 4.2, dmg: DAMAGE_TABLE.s2, meter: 0, kb: 6.4, launchY: 4.5, knockdown: true, height: 'mid', isHeavy: true, cost: 24, slot: 's2' },
  jealousyAttack: { duration: 0.6, hitStart: 0.16, hitEnd: 0.42, reach: 4.0, dmg: DAMAGE_TABLE.s3, meter: 0, kb: 7.8, launchY: 5.6, knockdown: true, height: 'mid', isHeavy: true, cost: 28, slot: 's3' },

  // Custom fighter fallback specials (matches createCustomFighter in roster.js)
  loveBlast: { duration: 0.44, hitStart: 0.12, hitEnd: 0.22, reach: 0, dmg: 0, meter: 0, isProjectileOnly: true, cost: 20, slot: 's1' },
  swagSlap: { duration: 0.5, hitStart: 0.14, hitEnd: 0.3, reach: 2.9, dmg: DAMAGE_TABLE.s3, meter: 0, kb: 7.4, launchY: 5.0, knockdown: true, height: 'mid', isHeavy: true, cost: 24, slot: 's3' },

  // Balanced Ultimate SHAKTI Super (42 dmg, blockable while grounded!)
  super: { duration: 1.35, hitStart: 0.5, hitEnd: 0.92, reach: 7.6, dmg: DAMAGE_TABLE.super, meter: 0, kb: 9.8, launchY: 8.6, knockdown: true, isHeavy: true, isSuper: true, cost: 100 },
};

const COMIC_WORDS = ['BAM!', 'POW!', 'WHACK!', 'SMASH!', 'DHISHUM!', 'JHAKAAS!'];

export class FightingEngine {
  constructor(scene, camera, vfx, arena, uiCallbacks) {
    this.scene = scene;
    this.camera = camera;
    this.vfx = vfx;
    this.arena = arena;
    this.ui = uiCallbacks;

    this.phase = 'loading'; // 'loading' | 'menu' | 'select' | 'roster' | 'intro' | 'fighting' | 'roundOver' | 'matchOver' | 'paused'
    this.mode = 'cpu'; // 'cpu' | '2p' | 'arcade'
    this.difficulty = 'normal';
    this.cameraShakeEnabled = true;
    this.screenEffectsEnabled = true;

    this.fighters = [];
    this.titleRigs = [];
    this.round = 1;
    this.timer = 60;
    this.wins = { p1: 0, p2: 0 };
    this.suddenDeath = false;
    this.stats = {
      p1: { damage: 0, maxCombo: 0, supers: 0 },
      p2: { damage: 0, maxCombo: 0, supers: 0 },
    };

    this.previewYaw = 0;
    this.hitstop = 0;
    this.shake = 0;
    this.slowMo = 1;
    this.phaseTimer = 0;
    this.superFocusSide = null;
    this.superCinematicTimer = 0;
    this.hype = 0;

    this.cameraTargetPos = new THREE.Vector3(0, 2.5, 10.5);
    this.cameraTargetLook = new THREE.Vector3(0, 1.7, 0);

    this.isPortrait = window.innerHeight > window.innerWidth;
    this.stageHalfWidth = this.isPortrait ? PORTRAIT_STAGE_HALF_WIDTH : LANDSCAPE_STAGE_HALF_WIDTH;
    this._rosterListRef = [];

    this.inputs = { p1: this._emptyInput(), p2: this._emptyInput() };
    this._aiState = { decisionTimer: 0, wantMove: 0, wantBlock: false, wantCrouch: false };
    this._lastDashTap = { p1: { dir: 0, time: 0 }, p2: { dir: 0, time: 0 } };
  }

  _emptyInput() {
    return {
      left: false, right: false, up: false, down: false,
      punchPressed: false, kickPressed: false, grabPressed: false,
      s1Pressed: false, s2Pressed: false, s3Pressed: false, superPressed: false,
      dashDir: 0,
    };
  }

  clearEdgeInputs() {
    for (const key of ['p1', 'p2']) {
      const inp = this.inputs[key];
      inp.punchPressed = inp.kickPressed = inp.grabPressed = false;
      inp.s1Pressed = inp.s2Pressed = inp.s3Pressed = inp.superPressed = false;
      inp.simpleFight = false;
      inp.dashDir = 0;
    }
  }

  clearHeldInputs() {
    for (const key of ['p1', 'p2']) {
      this.inputs[key] = this._emptyInput();
    }
  }

  setPortraitMode(isPortrait) {
    const changed = this.isPortrait !== isPortrait;
    this.isPortrait = isPortrait;
    this.stageHalfWidth = isPortrait ? PORTRAIT_STAGE_HALF_WIDTH : LANDSCAPE_STAGE_HALF_WIDTH;
    if (this.arena?.setStageBounds) this.arena.setStageBounds(this.stageHalfWidth);
    if (!changed) return;

    // Re-layout live title / select / roster previews immediately on orientation change
    if (this.phase === 'menu' && this.titleRigs.length > 0 && this._rosterListRef.length > 0) {
      this.showTitleLineup(this._rosterListRef);
    } else if (this.phase === 'select' && this.fighters.length === 2) {
      this.fighters[0].x = isPortrait ? -1.65 : -2.65;
      this.fighters[1].x = isPortrait ? 1.65 : 2.65;
    } else if (this.phase === 'roster' && this.fighters.length === 1) {
      this.fighters[0].x = isPortrait ? 0 : 1.9;
    } else if (['intro', 'fighting', 'roundOver'].includes(this.phase)) {
      for (const f of this.fighters) {
        f.x = Math.max(-this.stageHalfWidth, Math.min(this.stageHalfWidth, f.x));
      }
    }
  }

  registerTapDirection(side, dir) {
    const now = performance.now();
    const last = this._lastDashTap[side];
    if (last.dir === dir && now - last.time < 260) {
      this.inputs[side].dashDir = dir;
      last.time = 0;
    } else {
      last.dir = dir;
      last.time = now;
    }
  }

  _clearAllRigs() {
    for (const f of this.fighters) this.scene.remove(f.rig.root);
    this.fighters = [];
    for (const r of this.titleRigs) this.scene.remove(r.rig.root);
    this.titleRigs = [];
  }

  _makeFighter(config, side, x, bossBuff = false) {
    const rig = new FighterRig(config);
    this.scene.add(rig.root);
    const maxHp = (config.stats?.hp || 100) + (bossBuff ? 24 : 0);
    return {
      side, config, rig, x, y: 0, vx: 0, vy: 0,
      facing: side === 'p1' ? 1 : -1,
      hp: maxHp, maxHp,
      superMeter: 45,
      state: 'idle', stateTime: 0,
      moveHitDone: false,
      comboChain: [], comboWindow: 0,
      comboHits: 0, comboDisplayTimer: 0,
      hitstunTimer: 0,
      superFired: false,
      hitsLanded: 0,
      unlocked: { s1: false, s2: false, s3: false },
      cooldowns: { s1: 0, s2: 0, s3: 0 },
      muscleTimer: 0, gfShieldTimer: 0, trapTimer: 0,
      isBoss: bossBuff,
    };
  }

  // Shows all 4 fighters standing together on the cinematic Title Screen!
  showTitleLineup(roster) {
    this._clearAllRigs();
    this.vfx.clear();
    this._rosterListRef = roster;
    const positions = this.isPortrait
      ? [
          { x: -2.2, z: -0.55 },
          { x: -0.78, z: 0.45 },
          { x: 0.78, z: 0.45 },
          { x: 2.2, z: -0.55 },
        ]
      : [
          { x: -4.6, z: 0 },
          { x: -1.65, z: 0 },
          { x: 1.65, z: 0 },
          { x: 4.6, z: 0 },
        ];
    roster.slice(0, 4).forEach((cfg, idx) => {
      const rig = new FighterRig(cfg);
      this.scene.add(rig.root);
      const pos = positions[idx] || { x: 0, z: 0 };
      this.titleRigs.push({
        rig,
        x: pos.x,
        z: pos.z,
        facing: idx < 2 ? 1 : -1,
      });
    });
    this.ui.setCinematic(false);
  }

  showPreview(p1Config, p2Config) {
    this._clearAllRigs();
    this.vfx.clear();
    this.previewYaw = 0;
    const startX = this.isPortrait ? 1.65 : 2.65;
    const f1 = this._makeFighter(p1Config, 'p1', -startX);
    const f2 = this._makeFighter(p2Config, 'p2', startX);
    f1.state = 'select';
    f2.state = 'select';
    this.fighters = [f1, f2];
    this.superCinematicTimer = 0;
    this.superFocusSide = null;
    this.slowMo = 1;
    this.ui.setCinematic(false);
  }

  showSingleRosterPreview(config) {
    this._clearAllRigs();
    this.vfx.clear();
    this.previewYaw = 0;
    // Center in portrait (info card sits at bottom); offset right in landscape
    const f1 = this._makeFighter(config, 'p1', this.isPortrait ? 0 : 1.9);
    f1.state = 'select';
    this.fighters = [f1];
    this.ui.setCinematic(false);
  }

  rotatePreview(deltaX) {
    this.previewYaw += deltaX * 0.012;
  }

  startMatch(p1Config, p2Config, mode, difficulty, isBoss = false) {
    this.mode = mode;
    this.difficulty = difficulty;
    this.wins = { p1: 0, p2: 0 };
    this.round = 1;
    this.suddenDeath = false;
    this.isBossFight = isBoss;
    this.stats = {
      p1: { damage: 0, maxCombo: 0, supers: 0 },
      p2: { damage: 0, maxCombo: 0, supers: 0 },
    };
    this._p1Config = p1Config;
    this._p2Config = p2Config;
    this._startRound();
  }

  rematch() {
    if (!this._p1Config || !this._p2Config) return;
    this.startMatch(this._p1Config, this._p2Config, this.mode, this.difficulty, this.isBossFight);
  }

  _startRound() {
    this._clearAllRigs();
    this.vfx.clear();
    const startX = this.isPortrait ? 1.85 : 3.0;
    const f1 = this._makeFighter(this._p1Config, 'p1', -startX);
    const f2 = this._makeFighter(this._p2Config, 'p2', startX, this.isBossFight);
    if (this.arena?.setStageBounds) this.arena.setStageBounds(this.stageHalfWidth);
    if (this.round > 1) { f1.superMeter = 55; f2.superMeter = 55; }
    if (this.suddenDeath) { f1.hp = 20; f2.hp = 20; }
    this.fighters = [f1, f2];
    this.timer = 60;
    this.hitstop = 0;
    this.shake = 0;
    this.slowMo = 1;
    this.superFocusSide = null;
    this.superCinematicTimer = 0;
    this.phase = 'intro';
    this.phaseTimer = 1.85;
    this.ui.setCinematic(false);
    this.ui.updateHud(this);

    const roundLabel = this.suddenDeath ? 'SUDDEN DEATH!' : (this.wins.p1 === 1 && this.wins.p2 === 1 ? 'FINAL ROUND' : `ROUND ${this.round}`);
    const bossNote = this.isBossFight ? `BOSS: ${this._p2Config.name}!` : `${this._p1Config.name} vs ${this._p2Config.name}`;
    this.ui.announce(roundLabel, bossNote);
    if (this.ui.setTicker) this.ui.setTicker(`${roundLabel}: ${bossNote} — Public full josh mein!`);
    sfx.roundBell();

    // Intro voice line for P1 (plays pre-generated AI/recording clip first, fallback SpeechSynthesis!)
    this._speakEvent(f1, 'intro', true);
  }

  togglePause() {
    if (this.phase === 'fighting') {
      this._pausedFrom = this.phase;
      this.phase = 'paused';
      this.clearHeldInputs();
      sfx.stopVoice();
      return true;
    }
    if (this.phase === 'paused') {
      this.phase = this._pausedFrom || 'fighting';
      this.clearHeldInputs();
      return false;
    }
    return false;
  }

  _canAct(f) {
    return ['idle', 'walkFwd', 'walkBack', 'crouch', 'block'].includes(f.state);
  }

  _speakEvent(f, key, interrupt = false, opts = {}) {
    const fallback = pickVoiceLine(f.config, key) || '';
    return sfx.playEvent(f.config.id, key, fallback, { interrupt, ...opts });
  }

  _speakSpecialSequence(f, moveName, fallbackEventKey, fallbackText = '') {
    const seq = sfx.getSpecialSequence(f.config.id, moveName);
    if (seq && seq.length) {
      return sfx.playSequence(seq) || fallbackText;
    }
    return this._speakEvent(f, fallbackEventKey, true) || fallbackText;
  }

  _canUseSpecial(f, slot) {
    if (!f.config.specials?.[slot]) return false;
    const req = f.config.specials[slot].hitsReq || UNLOCK_RULES[`${slot}Hits`] || 3;
    const cost = f.config.specials[slot].cost || 20;
    return f.hitsLanded >= req && f.cooldowns[slot] <= 0 && f.superMeter >= cost;
  }

  _spawnSpecialEffect(f, opp, moveName) {
    const origin = new THREE.Vector3(f.x + f.facing * 0.95, f.y + 1.45, 0);
    const phrase = pickCatchphrase(f.config);

    // JEET – Bullet Baba
    if (moveName === 'bulletCharge') {
      f.vx = f.facing * 12.2;
      this.vfx.spawnDust(new THREE.Vector3(f.x, 0.1, 0), 12, '#60606b');
      this.vfx.spawnCallout(new THREE.Vector3(f.x, f.y + 2.9, 0), this._speakSpecialSequence(f, 'bulletCharge', 's1', 'Bullet se bach ke!'), 'heavy');
      if (this.ui.setTicker) this.ui.setTicker('BREAKING: JEET ne apni Royal Enfield Bullet seedha charge kar di!');
      sfx.bulletRev();
    } else if (moveName === 'pillionPower') {
      f.vx = f.facing * 10.2;
      this.vfx.spawnHeartProjectile(origin, f.facing, '#ff2e63', f.side, 12.5, 10, (t, d, c, p) => {
        this._applyHit(f, t, { dmg: d, meter: 4, kb: 3.8, hitstun: 0.3, isHeavy: false }, p, c);
      }, 0.5);
      this.vfx.spawnCallout(new THREE.Vector3(f.x, f.y + 2.9, 0), this._speakSpecialSequence(f, 'pillionPower', 's2', 'Pillion Power!'), 'heavy');
      sfx.bulletRev();
    } else if (moveName === 'thunderKick') {
      f.vx = f.facing * 7.2;
      this.vfx.spawnLightningStrike(f.x + f.facing * 1.9, '#29b6ff');
      this.vfx.spawnRing(origin, '#ff7b00', 3.6, false);
      this.vfx.spawnCallout(new THREE.Vector3(f.x, f.y + 2.9, 0), this._speakSpecialSequence(f, 'thunderKick', 's3', '350 CC Thunder!'), 'heavy');
      sfx.bulletRev(); sfx.superImpact();
    // SUMIT – Dumbbell Destroyer
    } else if (moveName === 'dumbbellSmash') {
      this.vfx.spawnDumbbellProjectile(origin, f.facing, f.side, DAMAGE_TABLE.s1, (t, d, c, p) => {
        this._applyHit(f, t, { dmg: d, meter: 6, kb: 6.5, knockdown: true, isHeavy: true }, p, c);
        sfx.dumbbellClang();
      });
      this.vfx.spawnCallout(new THREE.Vector3(f.x, f.y + 2.9, 0), this._speakSpecialSequence(f, 'dumbbellSmash', 's1', 'Dumbbell Smash!'), 'heavy');
      sfx.dumbbellClang();
    } else if (moveName === 'proteinPunch') {
      f.muscleTimer = Math.max(f.muscleTimer, 4.0);
      f.vx = f.facing * 7.2;
      this.vfx.spawnRing(origin, '#ff2e2e', 3.2, false);
      this.vfx.spawnCallout(new THREE.Vector3(f.x, f.y + 3.0, 0), this._speakSpecialSequence(f, 'proteinPunch', 's2', 'Protein ka power!'), 'heavy');
      sfx.dumbbellClang(); sfx.superActivate();
    } else if (moveName === 'lucknowCar') {
      // SUMIT SIGNATURE FUNNY ATTACK: Real 3D car enters, honks, scoops opponent & speeds off!
      this.vfx.spawnCallout(new THREE.Vector3(f.x, f.y + 3.1, 0), 'LUCKNOW CHALTE HAI! 🚗', 'super');
      this._speakSpecialSequence(f, 'lucknowCar', 's3', 'Bhai, Lucknow chalte hai!');
      sfx.carHorn();
      sfx.tyreScreech();
      if (this.ui.setTicker) this.ui.setTicker('BREAKING NEWS: SUMIT bola "Bhai, Lucknow chalte hai!" — Car aa gayi!!');
      this.vfx.spawnLucknowCar(opp.x, f.facing, (hitPos) => {
        this._applyHit(f, opp, { dmg: DAMAGE_TABLE.s3, meter: 0, kb: 10.5, launchY: 7.4, knockdown: true, unblockable: true, isHeavy: true }, hitPos, '#ffcf33');
        sfx.carHorn();
        sfx.slam();
        if (this.cameraShakeEnabled) this.shake = Math.max(this.shake, 0.45);
      });
    // DURGESH – The Distracted Coder
    } else if (moveName === 'assignmentPending') {
      this.vfx.spawnBookProjectile(origin, f.facing, f.side, DAMAGE_TABLE.s1, '#e74c3c', (t, d, c, p) => {
        this._applyHit(f, t, { dmg: d, meter: 5, kb: 4.8, hitstun: 0.36, isHeavy: true }, p, c);
        this.vfx.spawnPaperBurst(p, 12);
      });
      this.vfx.spawnPaperBurst(origin, 8);
      this.vfx.spawnCallout(new THREE.Vector3(f.x, f.y + 2.8, 0), this._speakSpecialSequence(f, 'assignmentPending', 's1', 'Assignment pending!'), 'heavy');
      if (this.ui.setTicker) this.ui.setTicker('BREAKING: DURGESH ne DSA aur Maths ki kitaabein phenk di!');
      sfx.whoosh();
    } else if (moveName === 'codingError') {
      sfx.keyboardTyping();
      this.vfx.spawnErrorPopup(f.x, f.y + 3.55);
      this.vfx.spawnCallout(new THREE.Vector3(f.x, f.y + 2.8, 0), this._speakSpecialSequence(f, 'codingError', 's2', 'ERROR 404!'), 'block');
      setTimeout(() => {
        if (this.phase !== 'fighting') return;
        sfx.errorBuzz();
        f.vx = f.facing * 8.6;
        this.vfx.spawnCodingGlitch(new THREE.Vector3(f.x + f.facing * 0.9, f.y + 1.4, 0));
      }, 240);
    } else if (moveName === 'gfCall') {
      sfx.phoneRing();
      this.vfx.spawnHeartProjectile(origin, f.facing, '#ff2e88', f.side, 12.6, DAMAGE_TABLE.s3, (t, d, c, p) => {
        this._applyHit(f, t, { dmg: d, meter: 6, kb: 6.4, launchY: 4.6, knockdown: true, isHeavy: true }, p, c);
      });
      this.vfx.spawnHeartBurst(new THREE.Vector3(f.x - f.facing * 0.7, f.y + 2.0, 0), '#ff4da6', 14, 1.1);
      this.vfx.spawnCallout(new THREE.Vector3(f.x, f.y + 2.8, 0), this._speakSpecialSequence(f, 'gfCall', 's3', 'GF Call!'), 'heavy');
      if (this.ui.setTicker) this.ui.setTicker('BREAKING: DURGESH ki Bihari GF ka call aa gaya! Coding ruki!');
    // ADARSH – Double Trouble
    } else if (moveName === 'doubleCall') {
      sfx.notifPing();
      f.vx = f.facing * 5.0;
      this.vfx.spawnHeartProjectile(new THREE.Vector3(origin.x, origin.y + 0.3, 0), f.facing, '#ff4da6', f.side, 12.2, 9, (t, d, c, p) => {
        this._applyHit(f, t, { dmg: d, meter: 4, kb: 3.0, hitstun: 0.3, isHeavy: false }, p, c);
      });
      this.vfx.spawnHeartProjectile(new THREE.Vector3(origin.x, origin.y - 0.15, 0), f.facing, '#b44dff', f.side, 11.2, 9, (t, d, c, p) => {
        this._applyHit(f, t, { dmg: d, meter: 4, kb: 3.2, hitstun: 0.3, isHeavy: false }, p, c);
      });
      this.vfx.spawnCallout(new THREE.Vector3(f.x, f.y + 2.8, 0), this._speakSpecialSequence(f, 'doubleCall', 's1', 'Double Call!'), 'heavy');
    } else if (moveName === 'loveTriangle') {
      sfx.portalChime();
      this.vfx.spawnLoveTriangleRush(opp.x);
      this.vfx.spawnCallout(new THREE.Vector3(opp.x, opp.y + 2.6, 0), this._speakSpecialSequence(f, 'loveTriangle', 's2', 'LOVE TRIANGLE!'), 'heavy');
    } else if (moveName === 'jealousyAttack') {
      sfx.portalChime(); sfx.notifPing();
      this.vfx.spawnLoveTriangleRush(opp.x);
      this.vfx.spawnHeartBurst(new THREE.Vector3(opp.x, opp.y + 1.5, 0), '#ff2e88', 20, 1.4);
      this.vfx.spawnCallout(new THREE.Vector3(f.x, f.y + 2.9, 0), this._speakSpecialSequence(f, 'jealousyAttack', 's3', 'JEALOUSY ATTACK!'), 'heavy');
      if (this.ui.setTicker) this.ui.setTicker('BREAKING: ADARSH ki dono GFs mein jhagda — opponent phas gaya!');
    // Custom fighter moves
    } else if (moveName === 'loveBlast') {
      this.vfx.spawnHeartProjectile(origin, f.facing, f.config.colors.accent || '#ff4da6', f.side, 12.0, DAMAGE_TABLE.s1, (t, d, c, p) => {
        this._applyHit(f, t, { dmg: d, meter: 5, kb: 4.5, hitstun: 0.34, isHeavy: true }, p, c);
      });
      this.vfx.spawnCallout(new THREE.Vector3(f.x, f.y + 2.8, 0), phrase, 'heavy');
      sfx.portalChime();
    } else if (moveName === 'swagSlap') {
      f.vx = f.facing * 7.5;
      this.vfx.spawnShockwave(f.x + f.facing * 1.1, f.config.colors.accent || '#ffd32a');
      this.vfx.spawnCallout(new THREE.Vector3(f.x, f.y + 2.8, 0), phrase, 'heavy');
      sfx.superImpact();
    } else {
      this.vfx.spawnCallout(new THREE.Vector3(f.x, f.y + 2.7, 0), phrase, 'heavy');
    }
  }

  _startMove(f, opp, moveName) {
    const def = MOVES[moveName];
    if (!def) return;
    if (def.cost && f.superMeter < def.cost) return;
    if (def.cost) f.superMeter = Math.max(0, f.superMeter - def.cost);
    if (def.slot) f.cooldowns[def.slot] = f.config.specials?.[def.slot]?.cooldown || UNLOCK_RULES.cooldowns[def.slot] || 4.0;

    f.state = moveName;
    f.stateTime = 0;
    f.moveHitDone = false;
    f.superFired = false;

    if (moveName === 'jab1' || moveName === 'lowPunch') {
      f.comboChain.push(moveName === 'lowPunch' ? 'LJ' : 'J'); f.comboWindow = 0.52; f.vx = f.facing * 1.4; sfx.whoosh();
      this._speakEvent(f, 'punch', false, { chance: 0.35, cooldownMs: 1800 });
    } else if (moveName === 'jab2') {
      f.comboChain.push('J'); f.comboWindow = 0.52; f.vx = f.facing * 1.9; sfx.whoosh();
    } else if (moveName === 'uppercut') {
      f.comboChain = []; f.comboWindow = 0; f.vx = f.facing * 2.5; f.vy = 4.2; sfx.whoosh();
      this._speakEvent(f, 'comboFinisher', true);
    } else if (moveName === 'kick') {
      f.comboChain.push('K'); f.comboWindow = 0.52; f.vx = f.facing * 1.6; sfx.whoosh();
      this._speakEvent(f, 'kick', false, { chance: 0.42, cooldownMs: 1800 });
    } else if (moveName === 'kick2') {
      f.comboChain = []; f.comboWindow = 0; f.vx = f.facing * 2.2; sfx.whoosh();
      this._speakEvent(f, 'comboFinisher', true);
    } else if (moveName === 'sweep' || moveName === 'airKick') {
      f.vx = moveName === 'airKick' ? f.vx : f.facing * 1.6; sfx.whoosh();
      this._speakEvent(f, 'kick', false, { chance: 0.35, cooldownMs: 2000 });
    } else if (moveName === 'grab') {
      f.vx = f.facing * 3.4; sfx.grab();
      this._speakEvent(f, 'grab', false, { chance: 0.78, cooldownMs: 1400 });
    } else if (moveName === 'super') {
      this.stats[f.side].supers += 1;
      this.superFocusSide = f.side;
      this.superCinematicTimer = 1.25;
      this.hitstop = 0.2;
      this.hype = 1.0;
      if (this.screenEffectsEnabled) this.ui.setCinematic(true);
      this.ui.announce(f.config.superName, f.config.name);
      if (this.ui.setTicker) this.ui.setTicker(`MEGA ULTIMATE!! ${f.config.name} ne "${f.config.superName}" chala diya!`);

      if (f.config.id === 'jeet') {
        sfx.bulletRev();
      } else if (f.config.id === 'sumit') {
        sfx.dumbbellClang();
      } else if (f.config.id === 'durgesh') {
        sfx.desiDhol();
        sfx.portalChime();
      } else if (f.config.id === 'adarsh') {
        sfx.portalChime();
      }
      this._speakSpecialSequence(f, 'super', 'superStart', f.config.superName);
      sfx.superActivate();
      this.vfx.spawnCallout(new THREE.Vector3(f.x, f.y + 3.0, 0), f.config.superName, 'super');
      this.vfx.spawnRing(new THREE.Vector3(f.x, 0.15, 0), f.config.colors.aura || '#ffd32a', 5.4, true);
    } else if (def.cost) {
      this._spawnSpecialEffect(f, opp, moveName);
    }
  }

  _updateAI(f, opp, dt) {
    const inp = this._emptyInput();
    this._aiState.decisionTimer -= dt;
    const dist = Math.abs(opp.x - f.x);

    const diffCfg = {
      easy: { react: 0.44, aggr: 0.34, blockChance: 0.22, superChance: 0.35 },
      normal: { react: 0.24, aggr: 0.65, blockChance: 0.48, superChance: 0.68 },
      hard: { react: 0.14, aggr: 0.85, blockChance: 0.72, superChance: 0.9 },
    }[this.difficulty] || { react: 0.24, aggr: 0.65, blockChance: 0.48, superChance: 0.68 };

    if (this._aiState.decisionTimer <= 0) {
      this._aiState.decisionTimer = diffCfg.react * (0.7 + Math.random() * 0.8);
      this._aiState.wantBlock = false;
      this._aiState.wantCrouch = false;

      if (Boolean(MOVES[opp.state]) && dist < 3.6 && Math.random() < diffCfg.blockChance) {
        this._aiState.wantBlock = true;
      } else if (f.superMeter >= 100 && Math.random() < 0.38 * diffCfg.superChance) {
        inp.superPressed = true;
      } else if (dist > 2.6) {
        this._aiState.wantMove = f.x < opp.x ? 1 : -1;
        const r = Math.random();
        if (f.superMeter >= 26 && r < 0.25 * diffCfg.aggr) inp.s1Pressed = true;
        else if (f.superMeter >= 26 && r < 0.4 * diffCfg.aggr) inp.s2Pressed = true;
        else if (r < 0.46 * diffCfg.aggr && f.y === 0) inp.up = true;
      } else {
        this._aiState.wantMove = Math.random() < 0.28 ? (f.x < opp.x ? -1 : 1) : 0;
        const r = Math.random();
        if (r < 0.34 * diffCfg.aggr) inp.punchPressed = true;
        else if (r < 0.56 * diffCfg.aggr) inp.kickPressed = true;
        else if (f.superMeter >= 28 && r < 0.74 * diffCfg.aggr) inp.s3Pressed = true;
        else if (r < 0.84 * diffCfg.aggr && opp.state === 'block') inp.grabPressed = true;
        else if (r < 0.92 * diffCfg.aggr) { this._aiState.wantCrouch = true; inp.kickPressed = true; }
      }
    }

    if (this._aiState.wantBlock) { if (f.facing === 1) inp.left = true; else inp.right = true; }
    else if (this._aiState.wantMove === -1) inp.left = true;
    else if (this._aiState.wantMove === 1) inp.right = true;
    if (this._aiState.wantCrouch) inp.down = true;
    return inp;
  }

  _applyHit(attacker, defender, def, hitPos, sparkColor) {
    if (defender.state === 'ko') return;

    // Adarsh Girlfriend Shield
    if (defender.gfShieldTimer > 0 && !def.isSuper) {
      defender.hp = Math.max(1, defender.hp - 1);
      defender.vx = attacker.facing * 2.0;
      this.hitstop = 0.05;
      sfx.block();
      this.vfx.spawnBlockFlash(hitPos, '#ff4da6');
      this.vfx.spawnCallout(hitPos, 'GF SHIELD!', 'block');
      return;
    }

    // Grounded block works against mid/high AND Super Attacks (balanced spec rule!)
    const canBlock = !def.unblockable && defender.y <= 0.08 &&
      (defender.state === 'block' || defender.state === 'walkBack' || defender.state === 'crouch');
    const lowBreaksStanding = def.height === 'low' && defender.state !== 'crouch';
    const holdingBack = defender.side === 'p1'
      ? (defender.facing === 1 ? this.inputs.p1.left : this.inputs.p1.right)
      : (defender.facing === 1 ? this.inputs.p2.left : this.inputs.p2.right);
    const aiBlocked = this.mode !== '2p' && defender.side === 'p2' && this._aiState.wantBlock;
    const isBlocked = (canBlock && (holdingBack || aiBlocked || defender.state === 'block') && !lowBreaksStanding);

    if (isBlocked) {
      const chipPct = def.isSuper ? 0.25 : 0.16;
      const chip = Math.max(1, Math.round(def.dmg * chipPct));
      defender.hp = Math.max(1, defender.hp - chip);
      defender.vx = attacker.facing * (def.kb * 0.52);
      defender.state = 'block'; defender.stateTime = 0;
      attacker.superMeter = Math.min(100, attacker.superMeter + 4);
      defender.superMeter = Math.min(100, defender.superMeter + 6);
      this.hitstop = 0.06;
      if (this.cameraShakeEnabled) this.shake = Math.max(this.shake, 0.14);
      sfx.block();
      this._speakEvent(defender, 'block', false, { chance: 0.38, cooldownMs: 2400 });
      this.vfx.spawnBlockFlash(hitPos);
      this.vfx.spawnCallout(hitPos, def.isSuper ? 'SUPER BLOCK!' : 'GUARD!', 'block');
      return;
    }

    const muscleBonus = attacker.muscleTimer > 0 ? 1.35 : 1.0;
    const bossBonus = attacker.isBoss ? 1.12 : 1.0;
    const defFactor = 1.0 / (defender.config.stats?.defence || 1.0);
    const dmg = Math.max(1, Math.round(def.dmg * (attacker.config.stats?.power || 1.0) * muscleBonus * bossBonus * defFactor));
    defender.hp = Math.max(0, defender.hp - dmg);
    defender.rig.triggerHitFlash();
    defender.vx = attacker.facing * (def.kb || 3.2);
    if (def.launchY) defender.vy = def.launchY;

    attacker.superMeter = Math.min(100, attacker.superMeter + (def.meter || 8));
    defender.superMeter = Math.min(100, defender.superMeter + Math.max(4, Math.round(dmg * 0.48)));

    this.stats[attacker.side].damage += dmg;
    attacker.hitsLanded += 1;
    // Check hit-count Special Unlock thresholds (3 / 6 / 10 hits!)
    for (const slot of ['s1', 's2', 's3']) {
      const req = attacker.config.specials?.[slot]?.hitsReq || UNLOCK_RULES[`${slot}Hits`] || 3;
      if (!attacker.unlocked[slot] && attacker.hitsLanded >= req) {
        attacker.unlocked[slot] = true;
        sfx.specialReady();
        const sName = attacker.config.specials?.[slot]?.name || slot.toUpperCase();
        this.vfx.spawnCallout(new THREE.Vector3(attacker.x, attacker.y + 3.25, 0), `SPECIAL READY: ${sName.toUpperCase()}!`, 'super');
        if (this.ui.showToast) this.ui.showToast(`⚡ ${attacker.config.name}: ${sName} UNLOCKED!`);
      }
    }
    attacker.comboHits += 1;
    this.stats[attacker.side].maxCombo = Math.max(this.stats[attacker.side].maxCombo, attacker.comboHits);
    attacker.comboDisplayTimer = 1.75;
    this.hype = Math.min(1, this.hype + (def.isHeavy ? 0.35 : 0.16));

    if (defender.hp <= 0) {
      defender.state = 'ko'; defender.stateTime = 0;
      defender.vy = Math.max(defender.vy, 6.2);
      defender.vx = attacker.facing * 5.8;
      this.hitstop = 0.28; this.slowMo = 0.32;
      if (this.cameraShakeEnabled) this.shake = 0.65;
      this.phase = 'roundOver'; this.phaseTimer = 2.8;
      if (attacker.side === 'p1') this.wins.p1++; else this.wins.p2++;
      sfx.koBoom();
      this.vfx.spawnHitSparks(hitPos, '#fff258', 32, 1.8);
      this.vfx.spawnConfetti(new THREE.Vector3((attacker.x + defender.x) / 2, 2.5, 0), 48);
      this.ui.announce('K.O.!', `${attacker.config.name} WINS ROUND ${this.round}`);
      if (this.ui.setTicker) this.ui.setTicker(`K.O.!! ${attacker.config.name} ne ${defender.config.name} ko dho dala!`);
      return;
    }

    if (def.knockdown) {
      defender.state = 'knockdown'; defender.stateTime = 0; defender.hitstunTimer = 0.92;
      this.vfx.spawnDust(new THREE.Vector3(defender.x, 0.1, 0), 10);
    } else {
      defender.state = 'hitstun'; defender.stateTime = 0; defender.hitstunTimer = def.hitstun || 0.28;
    }

    this.hitstop = def.isSuper ? 0.16 : def.isHeavy ? 0.08 : 0.045;
    if (this.cameraShakeEnabled) this.shake = Math.max(this.shake, def.isSuper ? 0.58 : def.isHeavy ? 0.28 : 0.12);
    if (def.isSuper) sfx.superImpact();
    else if (def.isHeavy) sfx.hitHeavy();
    else sfx.hitLight();
    this._speakEvent(defender, 'hit', false, { chance: def.isHeavy ? 0.45 : 0.25, cooldownMs: 2400 });

    this.vfx.spawnHitSparks(hitPos, sparkColor || '#ffdf40', def.isHeavy ? 20 : 12, def.isHeavy ? 1.35 : 0.95);
    const codingWords = ['404!', 'BUG!', 'CTRL+Z!', 'SYNTAX!', 'CRASH!'];
    const word = def.isSuper
      ? (pickVoiceLine(attacker.config, 'superHit') || attacker.config.superName)
      : def.isFinisher
        ? attacker.config.comboName.toUpperCase()
        : attacker.config.id === 'durgesh'
          ? codingWords[Math.floor(Math.random() * codingWords.length)]
          : def.isHeavy
            ? COMIC_WORDS[Math.floor(Math.random() * COMIC_WORDS.length)]
            : (attacker.comboHits >= 3 ? `${attacker.comboHits}x HIT!` : 'POW!');
    this.vfx.spawnCallout(hitPos, word, def.isSuper ? 'super' : def.isHeavy ? 'heavy' : 'normal');
  }

  _executeSuperVfx(attacker, defender) {
    const type = attacker.config.superVfx || 'lightning';
    const aura = attacker.config.colors.aura || attacker.config.colors.accent;
    const hitPos = new THREE.Vector3(defender.x, defender.y + 1.3, 0);

    if (type === 'bulletUltimate') {
      attacker.vx = attacker.facing * 10.5;
      this.vfx.spawnBulletUltimate(attacker.x, defender.x);
    } else if (type === 'beastBarbell') {
      attacker.muscleTimer = Math.max(attacker.muscleTimer, 5.0);
      this.vfx.spawnBeastBarbellUltimate(attacker.x);
      this.vfx.spawnGroundCracks(attacker.x, '#ff2e2e');
    } else if (type === 'girlfriendPriority') {
      this.vfx.spawnGirlfriendPriorityUltimate(attacker.x, defender.x);
      this.ui.announce('SUBMISSION FAILED!', 'GIRLFRIEND PRIORITY ❤️');
    } else if (type === 'biharStorm') {
      this.vfx.spawnBiharStormUltimate(defender.x);
    } else if (type === 'doubleTrouble') {
      this.vfx.spawnDoubleTroubleUltimate(attacker.x);
    } else if (type === 'lightning') {
      this.vfx.spawnLightningStrike(defender.x, aura);
    } else {
      this.vfx.spawnShockwave(attacker.x, aura);
    }
    this._speakEvent(attacker, 'superHit');
    if (Math.abs(defender.x - attacker.x) < MOVES.super.reach) {
      this._applyHit(attacker, defender, MOVES.super, hitPos, aura);
    }
  }

  _stepFighter(f, opp, inp, dt) {
    f.stateTime += dt;
    if (f.comboWindow > 0) { f.comboWindow -= dt; if (f.comboWindow <= 0) f.comboChain = []; }
    if (f.comboDisplayTimer > 0) { f.comboDisplayTimer -= dt; if (f.comboDisplayTimer <= 0) f.comboHits = 0; }
    if (f.muscleTimer > 0) f.muscleTimer = Math.max(0, f.muscleTimer - dt);
    if (f.gfShieldTimer > 0) f.gfShieldTimer = Math.max(0, f.gfShieldTimer - dt);
    if (f.trapTimer > 0) f.trapTimer = Math.max(0, f.trapTimer - dt);
    for (const sl of ['s1', 's2', 's3']) {
      if (f.cooldowns[sl] > 0) f.cooldowns[sl] = Math.max(0, f.cooldowns[sl] - dt);
    }

    const speed = 5.4 * (f.config.stats?.speed || 1.0);
    if (this._canAct(f) && f.y === 0) f.facing = f.x <= opp.x ? 1 : -1;
    if (this.phase === 'fighting') f.superMeter = Math.min(100, f.superMeter + dt * 2.8);

    const holdingForward = (f.facing === 1 && inp.right) || (f.facing === -1 && inp.left);

    if (f.state === 'hitstun' || f.state === 'knockdown') {
      f.hitstunTimer -= dt;
      f.vx *= Math.exp(f.state === 'knockdown' ? -dt * 6 : -dt * 9);
      if (f.hitstunTimer <= 0 && (f.state === 'hitstun' || f.y === 0)) f.state = f.y > 0 ? 'jump' : 'idle';
    } else if (f.state === 'ko') {
      f.vx *= Math.exp(-dt * 4);
    } else if (f.state === 'victory' || f.state === 'select') {
      f.vx = 0;
    } else if (MOVES[f.state]) {
      const def = MOVES[f.state];
      if (!['bulletCharge', 'pillionPower', 'proteinPunch'].includes(f.state)) f.vx *= Math.exp(-dt * 7.5);

      // Responsive spec combo chains! (J+J+J, J+J+K, J+K+K, K+K, Down+J+J, Down+J+K)
      const chainLen = f.comboChain.length;
      if (f.stateTime > 0.14 && ['jab1', 'jab2', 'kick', 'lowPunch'].includes(f.state)) {
        if (inp.punchPressed && (f.state === 'jab1' || f.state === 'lowPunch')) {
          this._startMove(f, opp, 'jab2');
        } else if (inp.punchPressed && f.state === 'jab2') {
          this._startMove(f, opp, 'uppercut');
        } else if (inp.kickPressed && (f.state === 'jab1' || f.state === 'jab2' || f.state === 'lowPunch')) {
          this._startMove(f, opp, chainLen >= 2 ? 'kick2' : 'kick');
        } else if (inp.kickPressed && f.state === 'kick') {
          this._startMove(f, opp, 'kick2');
        }
      }

      if (f.state === 'super') {
        if (!f.superFired && f.stateTime >= def.hitStart) { f.superFired = true; this._executeSuperVfx(f, opp); }
      } else if (!def.isProjectileOnly && !def.isBuff && !def.isTrap && !f.moveHitDone && f.stateTime >= def.hitStart && f.stateTime <= def.hitEnd) {
        const reach = def.reach * (f.config.stats?.reach || 1.0) * (f.muscleTimer > 0 ? 1.25 : 1.0);
        const dx = f.state === 'bulletBurnout' ? Math.abs(opp.x - f.x) : (opp.x - f.x) * f.facing;
        const dy = Math.abs(opp.y - f.y);
        if (dx > -0.45 && dx <= reach && dy < 1.8) {
          f.moveHitDone = true;
          const hitPos = new THREE.Vector3((f.x + opp.x) / 2, Math.max(f.y, opp.y) + (def.height === 'low' ? 0.45 : 1.4), 0);
          this._applyHit(f, opp, def, hitPos, f.config.colors.aura || '#ffdf40');
        }
      }

      if (f.stateTime >= def.duration) { f.state = f.y > 0 ? 'jump' : 'idle'; f.stateTime = 0; }
    } else if (this.phase === 'fighting') {
      const specs = f.config.specials || {};
      if (f.y > 0 && inp.kickPressed) {
        this._startMove(f, opp, 'airKick');
      } else if (f.y === 0) {
        const wantsGrab = inp.grabPressed || (inp.punchPressed && inp.kickPressed);
        const allowFwdSpecial = !inp.simpleFight;
        if (inp.superPressed && f.superMeter >= 100) {
          this._startMove(f, opp, 'super');
        } else if ((inp.s1Pressed || (allowFwdSpecial && holdingForward && inp.punchPressed)) && this._canUseSpecial(f, 's1')) {
          this._startMove(f, opp, specs.s1.type);
        } else if ((inp.s2Pressed || (allowFwdSpecial && holdingForward && inp.kickPressed)) && this._canUseSpecial(f, 's2')) {
          this._startMove(f, opp, specs.s2.type);
        } else if (inp.s3Pressed && this._canUseSpecial(f, 's3')) {
          this._startMove(f, opp, specs.s3.type);
        } else if (wantsGrab) {
          this._startMove(f, opp, 'grab');
        } else if (inp.punchPressed) {
          this._startMove(f, opp, inp.down ? 'lowPunch' : 'jab1');
        } else if (inp.kickPressed) {
          this._startMove(f, opp, inp.down ? 'sweep' : 'kick');
        } else if (inp.up) {
          f.vy = JUMP_VEL; f.state = 'jump'; f.stateTime = 0;
          if (inp.left) f.vx = -speed * 0.9; else if (inp.right) f.vx = speed * 0.9;
          this.vfx.spawnDust(new THREE.Vector3(f.x, 0.08, 0), 6); sfx.jump();
        } else if (inp.down) {
          f.vx = 0; f.state = 'crouch';
        } else if (inp.dashDir) {
          f.vx = inp.dashDir * speed * 2.15;
          f.state = inp.dashDir === f.facing ? 'walkFwd' : 'walkBack';
          this.vfx.spawnDust(new THREE.Vector3(f.x, 0.08, 0), 5);
        } else {
          const moveDir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
          if (moveDir !== 0) {
            const walkingBack = moveDir !== f.facing;
            f.vx = moveDir * speed * (walkingBack ? 0.8 : 1.0);
            f.state = walkingBack && Boolean(MOVES[opp.state]) && Math.abs(opp.x - f.x) < 3.6 ? 'block' : (walkingBack ? 'walkBack' : 'walkFwd');
          } else {
            f.vx *= Math.exp(-dt * 14);
            f.state = 'idle';
          }
        }
      }
    } else {
      f.vx *= Math.exp(-dt * 12);
    }

    f.x += f.vx * dt;
    if (f.y > 0 || f.vy !== 0) {
      f.vy -= GRAVITY * dt; f.y += f.vy * dt;
      if (f.y <= 0) {
        f.y = 0;
        if (Math.abs(f.vy) > 5) this.vfx.spawnDust(new THREE.Vector3(f.x, 0.06, 0), 6);
        f.vy = 0;
        if (f.state === 'jump' || f.state === 'airKick') f.state = 'idle';
      }
    }
    f.x = Math.max(-this.stageHalfWidth, Math.min(this.stageHalfWidth, f.x));
  }

  _resolvePushbox(f1, f2) {
    const dx = f2.x - f1.x;
    const dist = Math.abs(dx);
    if (dist < PUSH_MIN_DIST && Math.abs(f1.y - f2.y) < 1.35) {
      const overlap = (PUSH_MIN_DIST - dist) / 2;
      const dir = dx >= 0 ? 1 : -1;
      f1.x = Math.max(-this.stageHalfWidth, f1.x - dir * overlap);
      f2.x = Math.min(this.stageHalfWidth, f2.x + dir * overlap);
    }
  }

  _fitDistanceForWidth(spanX, minZ = 10.5, maxZ = 24.0) {
    const aspect = Math.max(0.35, this.camera.aspect || 0.5625);
    const tanV = Math.tan(THREE.MathUtils.degToRad(this.camera.fov * 0.5));
    const tanH = tanV * aspect;
    const zNeeded = (spanX * 0.5) / tanH;
    return Math.max(minZ, Math.min(maxZ, zNeeded));
  }

  _updateCamera(dt) {
    if (this.isPortrait) {
      if (this.phase === 'menu' || this.phase === 'loading') {
        const t = performance.now() * 0.00035;
        const z = this._fitDistanceForWidth(7.8, 12.6, 22.0);
        this.cameraTargetPos.set(Math.sin(t) * 0.3, 1.9, z);
        this.cameraTargetLook.set(0, 1.15, 0);
      } else if (this.phase === 'roster' && this.fighters.length === 1) {
        const z = this._fitDistanceForWidth(4.4, 10.6, 17.0);
        this.cameraTargetPos.set(0, 1.75, z);
        this.cameraTargetLook.set(0, -0.35, 0);
      } else if (this.phase === 'select') {
        const z = this._fitDistanceForWidth(6.6, 11.8, 20.5);
        this.cameraTargetPos.set(0, 1.95, z);
        this.cameraTargetLook.set(0, 0.72, 0);
      } else if (this.fighters.length >= 2) {
        const [f1, f2] = this.fighters;
        const midX = (f1.x + f2.x) * 0.5;
        const dist = Math.abs(f1.x - f2.x);
        const maxY = Math.max(f1.y, f2.y);
        const wideSpriteBonus = (
          f1.config.sprites?.specialStates?.includes(f1.state) ||
          f2.config.sprites?.specialStates?.includes(f2.state)
        ) ? 2.0 : 0;
        const knockdownBonus = (
          f1.state === 'knockdown' || f1.state === 'ko' ||
          f2.state === 'knockdown' || f2.state === 'ko'
        ) ? 3.8 : 0;
        const tallBonus = (f1.state === 'super' || f2.state === 'super' || f1.muscleTimer > 0 || f2.muscleTimer > 0) ? 1.5 : 0;
        if (this.superCinematicTimer > 0 && this.superFocusSide) {
          const hero = this.superFocusSide === 'p1' ? f1 : f2;
          const z = this._fitDistanceForWidth(Math.max(6.2, dist + 3.4), 11.6, 22.0);
          this.cameraTargetPos.set(midX * 0.8 + hero.x * 0.2, 1.95, z);
          this.cameraTargetLook.set(midX * 0.8 + hero.x * 0.2, 1.1, 0);
        } else if (this.phase === 'roundOver' || this.phase === 'matchOver') {
          const z = this._fitDistanceForWidth(Math.max(6.2, dist + 4.4), 11.6, 22.0);
          this.cameraTargetPos.set(midX, 1.95, z);
          this.cameraTargetLook.set(midX, 1.0, 0);
        } else {
          // Always keep BOTH complete fighters (heads, outfits, legs, knockdowns) inside 9:16 frame
          const spanX = Math.max(6.2, dist + 3.85 + wideSpriteBonus + knockdownBonus + tallBonus);
          const zoomZ = this._fitDistanceForWidth(spanX, 11.4, 24.0);
          const camY = 2.0 + maxY * 0.26;
          // Shift look.y slightly below torso center so fighters sit cleanly between top HUD & bottom controls
          this.cameraTargetPos.set(midX, camY, zoomZ);
          this.cameraTargetLook.set(midX, 0.92 + maxY * 0.22, 0);
        }
      }
    } else if (this.phase === 'menu' || this.phase === 'loading') {
      const t = performance.now() * 0.00035;
      // Centered open frame so ALL 4 fighters fit cleanly between top title and bottom button strip!
      this.cameraTargetPos.set(Math.sin(t) * 0.8, 2.05, 13.6);
      this.cameraTargetLook.set(0, 1.55, 0);
    } else if (this.phase === 'roster' && this.fighters.length === 1) {
      // Shift look slightly left so the fighter stands cleanly on the OPEN right half!
      this.cameraTargetPos.set(0.55, 2.0, 8.6);
      this.cameraTargetLook.set(0.55, 1.48, 0);
    } else if (this.phase === 'select') {
      // Pull back & lower look.y so BOTH fighters stand cleanly above the bottom roster cards!
      this.cameraTargetPos.set(0, 2.0, 12.6);
      this.cameraTargetLook.set(0, 0.45, 0);
    } else if (this.fighters.length >= 2) {
      const [f1, f2] = this.fighters;
      const midX = (f1.x + f2.x) / 2;
      const dist = Math.abs(f1.x - f2.x);
      const tallBonus = (f1.state === 'super' || f2.state === 'super' || f1.muscleTimer > 0 || f2.muscleTimer > 0) ? 1.8 : 0;
      if (this.superCinematicTimer > 0 && this.superFocusSide) {
        const hero = this.superFocusSide === 'p1' ? f1 : f2;
        this.cameraTargetPos.set(hero.x - hero.facing * 1.8, 2.15, 8.4);
        this.cameraTargetLook.set(hero.x + hero.facing * 0.3, 1.65, 0);
      } else if (this.phase === 'roundOver' || this.phase === 'matchOver') {
        const winner = f1.hp >= f2.hp ? f1 : f2;
        this.cameraTargetPos.set(winner.x, 2.2, 8.6);
        this.cameraTargetLook.set(winner.x, 1.45, 0);
      } else {
        const zoomZ = Math.max(9.8, Math.min(14.6, 8.4 + dist * 0.72 + tallBonus));
        const camY = 2.35 + Math.max(f1.y, f2.y) * 0.22;
        this.cameraTargetPos.set(midX * 0.82, camY, zoomZ);
        this.cameraTargetLook.set(midX * 0.82, 1.32 + Math.max(f1.y, f2.y) * 0.18, 0);
      }
    }

    const camLerp = this.isPortrait ? 13.5 : 6.5;
    this.camera.position.lerp(this.cameraTargetPos, 1 - Math.exp(-dt * camLerp));
    if (this.shake > 0.01 && this.cameraShakeEnabled) {
      this.camera.position.x += (Math.random() - 0.5) * this.shake;
      this.camera.position.y += (Math.random() - 0.5) * this.shake * 0.8;
      this.shake *= Math.exp(-dt * 14);
    } else {
      this.shake = 0;
    }
    this.camera.lookAt(this.cameraTargetLook);
  }

  update(rawDt) {
    const dt = Math.min(0.05, rawDt);
    if (this.phase === 'paused') return;
    this.hype *= Math.exp(-dt * 0.9);
    this.arena.update(dt, this.hype);

    if (this.superCinematicTimer > 0) {
      this.superCinematicTimer -= dt;
      if (this.superCinematicTimer <= 0) {
        this.superFocusSide = null;
        this.ui.setCinematic(false);
      }
    }

    if (this.hitstop > 0) { this.hitstop -= dt; this._updateCamera(dt); return; }
    const simDt = dt * this.slowMo;

    if (this.phase === 'intro') {
      this.phaseTimer -= dt;
      if (this.phaseTimer < 0.75 && this.phaseTimer + dt >= 0.75) {
        this.ui.announce('FIGHT!', '');
        sfx.fightHorn();
      }
      if (this.phaseTimer <= 0) { this.ui.hideAnnounce(); this.phase = 'fighting'; }
    } else if (this.phase === 'fighting') {
      this.timer = Math.max(0, this.timer - dt);
      if (this.timer <= 0) {
        const [f1, f2] = this.fighters;
        if (f1.hp === f2.hp && !this.suddenDeath) {
          this.suddenDeath = true;
          this._startRound();
          return;
        }
        const winner = f1.hp >= f2.hp ? f1 : f2;
        if (winner.side === 'p1') this.wins.p1++; else this.wins.p2++;
        this.phase = 'roundOver'; this.phaseTimer = 2.4;
        sfx.koBoom();
        this.ui.announce('TIME UP!', `${winner.config.name} TAKES THE ROUND`);
      }
    } else if (this.phase === 'roundOver') {
      this.phaseTimer -= dt;
      this.slowMo = Math.min(1, this.slowMo + dt * 0.8);
      if (this.phaseTimer <= 0) {
        if (this.wins.p1 >= 2 || this.wins.p2 >= 2) {
          this.phase = 'matchOver';
          const p1Won = this.wins.p1 > this.wins.p2;
          const winner = p1Won ? this.fighters[0] : this.fighters[1];
          const loser = p1Won ? this.fighters[1] : this.fighters[0];
          winner.state = 'victory';
          sfx.victoryFanfare();
          this._speakEvent(winner, 'victory', true);
          setTimeout(() => this._speakEvent(loser, 'defeat', false), 2200);
          this.vfx.spawnConfetti(new THREE.Vector3(winner.x, 3, 0), 60);
          this.ui.showGameOver(winner, loser, this.wins, this.mode, this.stats);
        } else {
          this.round += 1;
          this._startRound();
        }
      }
    }

    // Update live Title Screen 4-fighter lineup
    if (this.titleRigs.length > 0) {
      for (const item of this.titleRigs) {
        item.rig.updateVisual('select', item.facing, item.x, 0, 0, 0, dt, { worldZ: item.z || 0 });
      }
    }

    if (this.fighters.length === 1 && this.phase === 'roster') {
      const f = this.fighters[0];
      f.rig.updateVisual('select', 1, f.x, 0, 0, 100, dt, {});
      f.rig.bodyPivot.rotation.y += this.previewYaw;
    } else if (this.fighters.length === 2) {
      const [f1, f2] = this.fighters;
      const inp1 = this.inputs.p1;
      const inp2 = this.mode === '2p' ? this.inputs.p2 : this._updateAI(f2, f1, simDt);

      if (['fighting', 'roundOver', 'intro'].includes(this.phase)) {
        this._stepFighter(f1, f2, this.phase === 'fighting' ? inp1 : this._emptyInput(), simDt);
        this._stepFighter(f2, f1, this.phase === 'fighting' ? inp2 : this._emptyInput(), simDt);
        this._resolvePushbox(f1, f2);
      }

      const extrasFor = (f) => {
        const isSprite = f.rig.isSpriteMode;
        const sizeMult = f.muscleTimer > 0
          ? (isSprite ? 1.18 : 1.32)
          : (f.state === 'super' && f.config.superVfx === 'beastBarbell' ? (isSprite ? 1.22 : 1.44) : 1.0);
        return {
          sizeMult,
          buffed: f.muscleTimer > 0 || f.gfShieldTimer > 0,
          gfShield: f.gfShieldTimer > 0,
        };
      };

      f1.rig.updateVisual(f1.state, f1.facing, f1.x, f1.y, f1.stateTime, f1.superMeter, dt, extrasFor(f1));
      f2.rig.updateVisual(f2.state, f2.facing, f2.x, f2.y, f2.stateTime, f2.superMeter, dt, extrasFor(f2));
      if (this.phase === 'select') {
        f1.rig.bodyPivot.rotation.y += this.previewYaw;
      }
    }

    this.vfx.update(simDt, this.phase === 'fighting' ? this.fighters : null);
    this._updateCamera(dt);
    this.clearEdgeInputs();
    if (['intro', 'fighting', 'roundOver'].includes(this.phase)) this.ui.updateHud(this);
  }
}
