import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const SHARED_GLTF_LOADER = new GLTFLoader();

function createToonGradient() {
  const data = new Uint8Array([
    85, 85, 85, 255,
    170, 170, 170, 255,
    255, 255, 255, 255,
  ]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

const SHARED_GRADIENT = createToonGradient();

function makeToonMat(color, emissive = '#000000', emissiveIntensity = 0) {
  return new THREE.MeshToonMaterial({
    color: new THREE.Color(color),
    gradientMap: SHARED_GRADIENT,
    emissive: new THREE.Color(emissive),
    emissiveIntensity,
  });
}

function createProceduralFaceTexture(config) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = config.colors.skin;
  ctx.fillRect(0, 0, 256, 256);

  // Warm cheek blush
  ctx.fillStyle = 'rgba(255, 110, 90, 0.22)';
  ctx.beginPath();
  ctx.ellipse(68, 152, 24, 14, 0, 0, Math.PI * 2);
  ctx.ellipse(188, 152, 24, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  const style = config.faceStyle || {};

  // Eyes / Stylish Sunglasses
  if (style.glasses) {
    ctx.fillStyle = style.glassTint || '#111622';
    ctx.beginPath();
    ctx.roundRect(38, 92, 78, 42, 10);
    ctx.roundRect(140, 92, 78, 42, 10);
    ctx.fill();
    ctx.fillStyle = '#222';
    ctx.fillRect(114, 105, 28, 10);
    ctx.strokeStyle = config.colors.accent || '#ffd32a';
    ctx.lineWidth = 4;
    ctx.strokeRect(38, 92, 78, 42);
    ctx.strokeRect(140, 92, 78, 42);
    // Cool lens glare
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.beginPath();
    ctx.moveTo(50, 96); ctx.lineTo(76, 96); ctx.lineTo(56, 129); ctx.lineTo(42, 129); ctx.closePath();
    ctx.moveTo(152, 96); ctx.lineTo(178, 96); ctx.lineTo(158, 129); ctx.lineTo(144, 129); ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(84, 112, 24, 17, 0, 0, Math.PI * 2);
    ctx.ellipse(172, 112, 24, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1a1414';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#1a1414';
    ctx.beginPath();
    ctx.arc(88, 114, 9, 0, Math.PI * 2);
    ctx.arc(168, 114, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(92, 109, 3.5, 0, Math.PI * 2);
    ctx.arc(172, 109, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Eyebrows
  ctx.strokeStyle = style.brows || '#1b1414';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(50, 78); ctx.lineTo(108, 92);
  ctx.moveTo(206, 78); ctx.lineTo(148, 92);
  ctx.stroke();

  // Nose
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.beginPath();
  ctx.ellipse(128, 148, 12, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Beard / Mustache
  if (style.beard) {
    ctx.fillStyle = config.colors.hair || '#1a1414';
    ctx.beginPath();
    ctx.arc(128, 198, 72, 0.08 * Math.PI, 0.92 * Math.PI);
    ctx.lineTo(72, 178);
    ctx.quadraticCurveTo(128, 204, 184, 178);
    ctx.closePath();
    ctx.fill();
  }
  if (style.beard || style.mustache) {
    ctx.fillStyle = config.colors.hair || '#1a1414';
    ctx.beginPath();
    ctx.ellipse(106, 170, 28, 9, -0.22, 0, Math.PI * 2);
    ctx.ellipse(150, 170, 28, 9, 0.22, 0, Math.PI * 2);
    ctx.fill();
  }

  // Expressive Mouth
  ctx.fillStyle = '#5c0e14';
  ctx.beginPath();
  if (style.smile === 'roar') {
    ctx.roundRect(86, 178, 84, 34, 12);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(92, 180, 72, 10);
    ctx.fillRect(94, 202, 68, 8);
  } else {
    ctx.roundRect(96, 180, 64, 22, 10);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(102, 182, 52, 9);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createColorfulShirtTexture(baseColor, accentColor) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 256, 256);
  // Festive diagonal stripes + diamond dots
  ctx.fillStyle = accentColor;
  for (let i = -256; i < 512; i += 48) {
    ctx.beginPath();
    ctx.moveTo(i, 0); ctx.lineTo(i + 18, 0); ctx.lineTo(i + 140, 256); ctx.lineTo(i + 122, 256);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#ffd32a';
  for (let y = 24; y < 256; y += 52) {
    for (let x = 24; x < 256; x += 52) {
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Mini stylized 3D Girlfriend companion (used for Jeet's pillion GF and Adarsh's twin magical GFs!)
function createGirlfriendCompanion(outfitColor, auraColor, scale = 0.8, portraitUrl = null) {
  const g = new THREE.Group();
  const skinMat = makeToonMat('#d69c78');
  const dressMat = makeToonMat(outfitColor, auraColor, 0.2);
  const hairMat = makeToonMat('#1a1216');
  const auraMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(auraColor),
    transparent: true,
    opacity: 0.38,
    side: THREE.DoubleSide,
  });

  // Glowing halo ring beneath her
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.44, 20), auraMat);
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.05;
  g.add(halo);

  // Dress / torso cone
  const dress = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.9, 12), dressMat);
  dress.position.y = 0.6;
  dress.castShadow = true;
  g.add(dress);

  // Upper body
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.4, 10), dressMat);
  top.position.y = 1.0;
  g.add(top);

  // Head
  const head = new THREE.Mesh(
    portraitUrl ? new THREE.BoxGeometry(0.46, 0.46, 0.44) : new THREE.SphereGeometry(0.24, 12, 12),
    skinMat
  );
  head.position.y = 1.44;
  head.castShadow = true;
  g.add(head);

  // Flowing hair
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
  hair.position.set(-0.04, 1.46, 0);
  g.add(hair);
  const pony = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.56, 0.28), hairMat);
  pony.position.set(-0.22, 1.18, 0);
  pony.rotation.z = -0.2;
  g.add(pony);

  if (portraitUrl) {
    // Map GF's stylized portrait onto her front-facing plate!
    const faceMat = new THREE.MeshBasicMaterial({ color: '#d69c78' });
    const facePlate = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.44), faceMat);
    facePlate.position.set(0.235, 1.44, 0);
    facePlate.rotation.y = Math.PI / 2;
    g.add(facePlate);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      const ctx = c.getContext('2d');
      const side = Math.min(img.width, img.height);
      ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 256, 256);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      faceMat.color.setHex(0xffffff);
      faceMat.map = tex;
      faceMat.needsUpdate = true;
    };
    img.src = portraitUrl;
  } else {
    // Cute glowing eye dots facing +X
    const eyeMat = new THREE.MeshBasicMaterial({ color: '#141010' });
    const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), eyeMat);
    e1.position.set(0.21, 1.46, 0.075);
    const e2 = e1.clone();
    e2.position.z = -0.075;
    g.add(e1, e2);
  }

  // Arms
  const armGeo = new THREE.CapsuleGeometry(0.055, 0.26, 4, 8);
  const lArm = new THREE.Mesh(armGeo, skinMat);
  lArm.position.set(0.1, 1.05, 0.24);
  lArm.rotation.z = 0.7;
  const rArm = new THREE.Mesh(armGeo, skinMat);
  rArm.position.set(0.1, 1.05, -0.24);
  rArm.rotation.z = 0.7;
  g.add(lArm, rArm);

  g.scale.setScalar(scale);
  g.userData = { halo, auraMat, baseY: 0 };
  return g;
}

// Royal Enfield Bullet 350 stylized 3D motorcycle for JEET!
function createBulletMotorcycle() {
  const bike = new THREE.Group();
  const chromeMat = new THREE.MeshStandardMaterial({ color: '#e4e8ef', metalness: 0.9, roughness: 0.16 });
  const blackMat = new THREE.MeshStandardMaterial({ color: '#14151a', metalness: 0.4, roughness: 0.45 });
  const tireMat = new THREE.MeshStandardMaterial({ color: '#1b1d22', roughness: 0.9 });
  const glowOrange = new THREE.MeshBasicMaterial({ color: '#ff8800' });
  const flameBlue = new THREE.MeshBasicMaterial({ color: '#29b6ff', transparent: true, opacity: 0.9 });

  // Front & rear wheels
  const makeWheel = (wx) => {
    const wGroup = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.11, 10, 22), tireMat);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 8, 18), chromeMat);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.18, 10), chromeMat);
    hub.rotation.x = Math.PI / 2;
    const spoke1 = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.03, 0.03), chromeMat);
    const spoke2 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.62, 0.03), chromeMat);
    wGroup.add(tire, rim, hub, spoke1, spoke2);
    wGroup.position.set(wx, 0.45, 0);
    return wGroup;
  };
  const frontWheel = makeWheel(0.95);
  const rearWheel = makeWheel(-0.92);
  bike.add(frontWheel, rearWheel);

  // Chassis & Engine block
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.34, 0.42), blackMat);
  frame.position.set(0, 0.68, 0);
  bike.add(frame);

  // Iconic rounded Royal Enfield teardrop fuel tank
  const tank = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.56, 8, 14), blackMat);
  tank.rotation.z = Math.PI / 2;
  tank.position.set(0.18, 1.05, 0);
  bike.add(tank);
  const tankStripe = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.07, 0.52), glowOrange);
  tankStripe.position.set(0.18, 1.05, 0);
  bike.add(tankStripe);

  // Long seat for Jeet + pillion GF
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.14, 0.38), new THREE.MeshStandardMaterial({ color: '#2b1b14', roughness: 0.7 }));
  seat.position.set(-0.55, 0.92, 0);
  bike.add(seat);

  // Chrome exhaust pipe ("Dug-dug" silencer!)
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.35, 10), chromeMat);
  exhaust.rotation.z = Math.PI / 2;
  exhaust.position.set(-0.55, 0.44, 0.28);
  bike.add(exhaust);

  // Blue flame exhaust jet (visible during charge/burnout/super!)
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.95, 10), flameBlue);
  flame.rotation.z = Math.PI / 2;
  flame.position.set(-1.68, 0.44, 0.28);
  bike.add(flame);

  // Front forks & Handlebars
  const fork = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.85, 0.32), chromeMat);
  fork.position.set(0.8, 0.88, 0);
  fork.rotation.z = 0.22;
  bike.add(fork);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.78, 8), chromeMat);
  handle.rotation.x = Math.PI / 2;
  handle.position.set(0.68, 1.32, 0);
  bike.add(handle);

  // Glowing orange round headlight + light cone
  const headlight = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), glowOrange);
  headlight.position.set(1.0, 1.05, 0);
  bike.add(headlight);
  const beamCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.55, 1.7, 14, 1, true),
    new THREE.MeshBasicMaterial({ color: '#ffaa00', transparent: true, opacity: 0.25, side: THREE.DoubleSide })
  );
  beamCone.rotation.z = -Math.PI / 2;
  beamCone.position.set(1.9, 1.02, 0);
  bike.add(beamCone);

  bike.userData = { frontWheel, rearWheel, flame, beamCone };
  return bike;
}

export class FighterRig {
  constructor(config) {
    this.config = config;
    this.root = new THREE.Group();
    this.bodyPivot = new THREE.Group();
    this.root.add(this.bodyPivot);

    this.baseScale = config.scale || 1.0;
    this.bodyPivot.scale.setScalar(this.baseScale);
    this._flashTimer = 0;
    this._animTime = Math.random() * 10;
    this._currentScale = 1.0;

    const c = config.colors;

    // Aura Ring under fighter
    this.auraMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(c.aura || c.accent),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.auraRing = new THREE.Mesh(new THREE.RingGeometry(0.68, 1.25, 32), this.auraMat);
    this.auraRing.rotation.x = -Math.PI / 2;
    this.auraRing.position.y = 0.05;
    this.auraRing.visible = false;
    this.root.add(this.auraRing);

    // Block / Girlfriend Shield Dome (depthWrite:false + hidden when inactive so it NEVER occludes sprites!)
    this.shieldMat = new THREE.MeshBasicMaterial({
      color: config.companion === 'twinGfs' ? 0xff4da6 : 0x4ee8ff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.shieldMesh = new THREE.Mesh(new THREE.SphereGeometry(1.28, 16, 12), this.shieldMat);
    this.shieldMesh.position.set(0.1, 1.45, 0);
    this.shieldMesh.visible = false;
    this.bodyPivot.add(this.shieldMesh);

    // Ground contact shadow
    this.shadowMesh = new THREE.Mesh(
      new THREE.CircleGeometry(0.95, 24),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.42, depthWrite: false })
    );
    this.shadowMesh.rotation.x = -Math.PI / 2;
    this.shadowMesh.position.y = 0.025;
    this.root.add(this.shadowMesh);

    // OPTIONAL FREE RIGGED GLB MODE (Mixamo / Ready Player Me / Blender exports!)
    this.isGltfMode = false;
    this.mixer = null;
    this.actions = {};
    this._activeAction = null;
    if (config.modelUrl) {
      this._loadGltfModel(config.modelUrl);
    }

    // HIGH-RES 2.5D SPRITE MODE (eliminates blocky dummy look completely!)
    if (config.sprites && config.sprites.idle) {
      this.isSpriteMode = true;
      this.spriteState = 'idle';
      this.spriteTextures = {};
      this.spriteAspects = { idle: 0.64, special: 1.45 };

      const loader = new THREE.TextureLoader();
      const loadTex = (key, url) => {
        if (!url) return null;
        const tex = loader.load(url, (t) => {
          if (t.image && t.image.height) {
            this.spriteAspects[key] = t.image.width / t.image.height;
          }
        });
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        this.spriteTextures[key] = tex;
        return tex;
      };
      const idleTex = loadTex('idle', config.sprites.idle);
      loadTex('special', config.sprites.special);

      // Anchor plane at bottom center (feet touch y=0 exactly!)
      const planeGeo = new THREE.PlaneGeometry(1, 1);
      planeGeo.translate(0, 0.5, 0);
      // Opaque alpha-cutout pass: crisp edges & 100% immune to transparent depth-sorting occlusion!
      this.spriteMat = new THREE.MeshBasicMaterial({
        map: idleTex,
        transparent: false,
        alphaTest: 0.45,
        depthWrite: true,
        side: THREE.DoubleSide,
        color: new THREE.Color(0xffffff),
      });
      this.spriteMesh = new THREE.Mesh(planeGeo, this.spriteMat);
      this.spriteMesh.position.y = 0;
      this.spriteMesh.frustumCulled = false;
      this.spriteMesh.renderOrder = 1;
      this.bodyPivot.add(this.spriteMesh);

      // Subtle trailing afterimage ghost for high-speed attacks!
      this.ghostMat = new THREE.MeshBasicMaterial({
        map: idleTex,
        transparent: true,
        opacity: 0,
        alphaTest: 0.45,
        depthWrite: false,
        side: THREE.DoubleSide,
        color: new THREE.Color(c.aura || '#29b6ff'),
      });
      this.ghostMesh = new THREE.Mesh(planeGeo, this.ghostMat);
      this.ghostMesh.position.z = -0.14;
      this.ghostMesh.visible = false;
      this.ghostMesh.frustumCulled = false;
      this.bodyPivot.add(this.ghostMesh);

      this._allMeshes = [];
      return;
    }

    this.isSpriteMode = false;
    const isMonster = config.bodyBuild === 'monster';
    const isRomeo = config.bodyBuild === 'romeo';

    const primaryMat = isRomeo
      ? new THREE.MeshToonMaterial({ map: createColorfulShirtTexture(c.primary, c.accent), gradientMap: SHARED_GRADIENT })
      : makeToonMat(c.primary);
    const secondaryMat = makeToonMat(c.secondary);
    const accentMat = makeToonMat(c.accent, c.accent, 0.22);
    const skinMat = makeToonMat(c.skin);
    const hairMat = makeToonMat(c.hair || '#1b1414');
    const bootsMat = makeToonMat(c.boots || c.accent);

    // JEET: Royal Enfield Bullet + GF pillion companion (if non-sprite fallback)
    this.bullet = null;
    this.pillionGf = null;
    if (config.companion === 'gfBike') {
      this.bullet = createBulletMotorcycle();
      this.bullet.visible = false;
      this.bodyPivot.add(this.bullet);
      this.pillionGf = createGirlfriendCompanion('#e81e3f', '#ff5ea8', 0.88, config.gfPortraitUrl || null);
      this.pillionGf.position.set(-0.78, 0.72, 0);
      this.bullet.add(this.pillionGf);
    }

    // ADARSH: Twin magical Girlfriend companions (Pink + Purple!) — always visible!
    this.twinGfs = [];
    if (config.companion === 'twinGfs') {
      const gfPink = createGirlfriendCompanion('#ff4da6', '#ff80df', 0.78);
      const gfPurple = createGirlfriendCompanion('#8f2eff', '#c44dff', 0.78);
      gfPink.position.set(-0.85, 0.12, 0.82);
      gfPurple.position.set(-0.75, 0.12, -0.86);
      this.bodyPivot.add(gfPink, gfPurple);
      this.twinGfs = [gfPink, gfPurple];
    }

    // HIPS (smooth rounded anatomical shapes instead of boxy cubes!)
    this.hips = new THREE.Group();
    this.hips.position.set(0, 0.92, 0);
    this.bodyPivot.add(this.hips);

    const pelvis = new THREE.Mesh(new THREE.CapsuleGeometry(isMonster ? 0.28 : 0.22, 0.22, 8, 12), secondaryMat);
    pelvis.rotation.x = Math.PI / 2;
    pelvis.castShadow = true;
    this.hips.add(pelvis);

    const belt = new THREE.Mesh(new THREE.TorusGeometry(isMonster ? 0.3 : 0.24, 0.055, 8, 18), accentMat);
    belt.rotation.x = Math.PI / 2;
    belt.position.y = 0.12;
    this.hips.add(belt);

    // TORSO (smooth athletic sculpted chest)
    this.torso = new THREE.Group();
    this.torso.position.set(0, 0.16, 0);
    this.hips.add(this.torso);

    const chestW = isMonster ? 0.88 : 0.66;
    const chestH = isMonster ? 0.72 : 0.66;
    const chestD = isMonster ? 0.52 : 0.42;
    const chest = new THREE.Mesh(new THREE.CapsuleGeometry(chestD * 0.56, chestH * 0.58, 10, 14), primaryMat);
    chest.scale.set(1.0, 1.0, chestW / (chestD * 1.12));
    chest.position.y = chestH / 2 + 0.04;
    chest.castShadow = true;
    this.torso.add(chest);

    // Outfit details
    if (config.bodyBuild === 'biker') {
      // Leather jacket silver zipper + glowing collar accent
      const zip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.66, 0.45), makeToonMat('#cfd6e3'));
      zip.position.set(0.3, 0.33, 0);
      this.torso.add(zip);
    } else if (config.bodyBuild === 'romeo') {
      // Iconic Red Gamchha scarf draped around neck!
      const gamMat = makeToonMat(c.gamchha || '#e60023');
      const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.08, 8, 16), gamMat);
      wrap.rotation.x = Math.PI / 2;
      wrap.position.set(0, 0.67, 0);
      const tail1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.64, 0.08), gamMat);
      tail1.position.set(0.26, 0.34, 0.18);
      tail1.rotation.z = 0.16;
      const tail2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.58, 0.08), gamMat);
      tail2.position.set(0.24, 0.32, -0.18);
      tail2.rotation.z = 0.22;
      this.gamchhaTail = tail1;
      this.torso.add(wrap, tail1, tail2);
    } else {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.18, chestH + 0.02, chestD + 0.03), accentMat);
      stripe.position.set(0, chestH / 2, 0);
      this.torso.add(stripe);
    }

    // Shoulder pads / huge biceps caps for Gym Monster!
    const padSize = isMonster ? 0.28 : 0.19;
    const padMat = isMonster ? skinMat : accentMat;
    const lPad = new THREE.Mesh(new THREE.SphereGeometry(padSize, 12, 10), padMat);
    lPad.position.set(0, chestH - 0.1, chestD * 0.5 + (isMonster ? 0.24 : 0.18));
    const rPad = lPad.clone();
    rPad.position.z = -lPad.position.z;
    this.torso.add(lPad, rPad);

    // Giant Barbell prop for SUMIT Ultimate ("Beast Mode")
    this.barbell = null;
    if (isMonster) {
      const bb = new THREE.Group();
      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 2.8, 10),
        new THREE.MeshStandardMaterial({ color: '#dddddd', metalness: 0.8, roughness: 0.2 })
      );
      shaft.rotation.x = Math.PI / 2;
      const plateMat = new THREE.MeshBasicMaterial({ color: '#ff2e2e' });
      const pL1 = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.2, 16), plateMat);
      pL1.rotation.x = Math.PI / 2; pL1.position.z = 1.15;
      const pR1 = pL1.clone(); pR1.position.z = -1.15;
      const pL2 = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.18, 16), makeToonMat('#ffaa00'));
      pL2.rotation.x = Math.PI / 2; pL2.position.z = 1.38;
      const pR2 = pL2.clone(); pR2.position.z = -1.38;
      bb.add(shaft, pL1, pR1, pL2, pR2);
      bb.position.set(0.35, 1.55, 0);
      bb.visible = false;
      this.torso.add(bb);
      this.barbell = bb;
    }

    // HEAD (Caricature FightKaro proportions!)
    this.head = new THREE.Group();
    this.head.position.set(0, chestH + 0.06, 0);
    this.torso.add(this.head);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 14), skinMat);
    skull.scale.set(0.95, 1.05, 0.96);
    skull.position.y = 0.3;
    skull.castShadow = true;
    this.head.add(skull);

    // Face plate facing +X
    this.faceMat = new THREE.MeshBasicMaterial({ map: createProceduralFaceTexture(config) });
    this.facePlate = new THREE.Mesh(new THREE.CircleGeometry(0.31, 24), this.faceMat);
    this.facePlate.position.set(0.34, 0.3, 0);
    this.facePlate.rotation.y = Math.PI / 2;
    this.head.add(this.facePlate);

    if (config.portraitUrl) {
      this.applyPortraitImage(config.portraitUrl);
    }

    this._buildAccessory(config.accessory, hairMat, accentMat, primaryMat);

    // Articulated Arms
    const armRadius = isMonster ? 0.17 : 0.115;
    const makeArm = (sideZ) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(0, chestH - 0.1, sideZ * (isMonster ? 0.52 : 0.42));
      this.torso.add(shoulder);

      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(armRadius, isMonster ? 0.3 : 0.24, 6, 10), skinMat);
      upper.position.y = -0.18;
      upper.castShadow = true;
      shoulder.add(upper);

      const elbow = new THREE.Group();
      elbow.position.set(0, -0.35, 0);
      shoulder.add(elbow);

      const forearmMat = isMonster ? skinMat : primaryMat;
      const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(armRadius * 0.9, 0.22, 6, 10), forearmMat);
      forearm.position.y = -0.16;
      forearm.castShadow = true;
      elbow.add(forearm);

      const fist = new THREE.Group();
      const palm = new THREE.Mesh(new THREE.SphereGeometry(isMonster ? 0.175 : 0.14, 12, 10), accentMat);
      palm.scale.set(1.05, 0.95, 1.0);
      palm.castShadow = true;
      const thumb = new THREE.Mesh(new THREE.SphereGeometry(isMonster ? 0.075 : 0.06, 8, 8), accentMat);
      thumb.position.set(0.11, -0.02, sideZ * 0.08);
      fist.add(palm, thumb);
      fist.position.y = -0.36;
      elbow.add(fist);

      return { shoulder, elbow, fist };
    };
    this.leftArm = makeArm(1);
    this.rightArm = makeArm(-1);

    // Articulated Legs
    const makeLeg = (sideZ) => {
      const hip = new THREE.Group();
      hip.position.set(0, -0.06, sideZ * (isMonster ? 0.23 : 0.19));
      this.hips.add(hip);

      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(isMonster ? 0.155 : 0.135, 0.28, 6, 10), secondaryMat);
      thigh.position.y = -0.22;
      thigh.castShadow = true;
      hip.add(thigh);

      const knee = new THREE.Group();
      knee.position.set(0, -0.44, 0);
      hip.add(knee);

      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(isMonster ? 0.135 : 0.115, 0.26, 6, 10), isMonster ? skinMat : secondaryMat);
      shin.position.y = -0.2;
      shin.castShadow = true;
      knee.add(shin);

      const foot = new THREE.Group();
      const shoeUpper = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.2, 8, 10), bootsMat);
      shoeUpper.rotation.z = Math.PI / 2;
      shoeUpper.scale.set(0.88, 1.0, 0.96);
      shoeUpper.castShadow = true;
      const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.115, 0.05, 12), makeToonMat('#f0f2f7'));
      sole.scale.set(1.55, 1, 0.95);
      sole.position.y = -0.085;
      foot.add(shoeUpper, sole);
      foot.position.set(0.08, -0.4, 0);
      knee.add(foot);

      return { hip, knee, foot };
    };
    this.leftLeg = makeLeg(1);
    this.rightLeg = makeLeg(-1);

    this._allMeshes = [];
    this.bodyPivot.traverse((obj) => {
      if (obj.isMesh && obj !== this.shieldMesh && obj !== this.facePlate && obj !== this.bullet && obj !== this.barbell) {
        this._allMeshes.push(obj);
      }
    });
    this._flashTimer = 0;
    this._animTime = Math.random() * 10;
    this._currentScale = this.baseScale;
  }

  _loadGltfModel(url) {
    SHARED_GLTF_LOADER.load(
      url,
      (gltf) => {
        const model = gltf.scene;
        // Hide fallback sprite/procedural visuals when real rigged GLB loads cleanly
        if (this.spriteMesh) this.spriteMesh.visible = false;
        if (this.ghostMesh) this.ghostMesh.visible = false;
        if (this.hips) this.hips.visible = false;
        if (this.bullet) this.bullet.visible = false;
        this.twinGfs?.forEach((g) => { g.visible = false; });

        // Auto-normalize height to ~2.9 units standing on y = 0
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        box.getSize(size);
        const scale = size.y > 0.01 ? (2.9 / size.y) : 1.0;
        model.scale.setScalar(scale);
        model.position.y = -box.min.y * scale;
        model.traverse((obj) => {
          if (obj.isMesh) { obj.castShadow = true; obj.receiveShadow = true; }
        });

        this.gltfRoot = model;
        this.bodyPivot.add(model);
        this.isGltfMode = true;

        if (gltf.animations?.length) {
          this.mixer = new THREE.AnimationMixer(model);
          for (const clip of gltf.animations) {
            this.actions[clip.name.toLowerCase()] = this.mixer.clipAction(clip);
          }
          const first = this._findClip(['idle', 'breathing', 'stance']) || gltf.animations[0].name.toLowerCase();
          this._playGltfClip(first);
        }
      },
      undefined,
      () => {
        // Silent fallback — keeps high-res sprite or smooth sculpted rig active
      }
    );
  }

  _findClip(keywords) {
    const names = Object.keys(this.actions);
    for (const kw of keywords) {
      const hit = names.find((n) => n.includes(kw));
      if (hit) return hit;
    }
    return names[0] || null;
  }

  _playGltfClip(name) {
    if (!name || !this.actions[name]) return;
    const next = this.actions[name];
    if (this._activeAction === next) return;
    next.reset().fadeIn(0.14).play();
    if (this._activeAction) this._activeAction.fadeOut(0.14);
    this._activeAction = next;
  }

  _buildAccessory(type, hairMat, accentMat, primaryMat) {
    if (type === 'fluffy') {
      // Sculpted rounded fluffy wavy hair matching Adarsh's reference photo
      const crown = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 12), hairMat);
      crown.scale.set(1.06, 0.72, 1.05);
      crown.position.set(0.0, 0.52, 0);
      const wave1 = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), hairMat);
      wave1.position.set(0.16, 0.66, 0.16); wave1.scale.set(1.25, 0.62, 0.95);
      const wave2 = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), hairMat);
      wave2.position.set(0.16, 0.67, -0.16); wave2.scale.set(1.25, 0.62, 0.95);
      const back = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), hairMat);
      back.scale.set(0.75, 1.05, 1.06);
      back.position.set(-0.22, 0.42, 0);
      this.head.add(crown, wave1, wave2, back);
    } else if (type === 'spiky') {
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.2, 0.62), hairMat);
      base.position.set(-0.04, 0.62, 0);
      this.head.add(base);
      for (let i = -1; i <= 1; i++) {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 6), hairMat);
        spike.position.set(-0.05 + i * 0.12, 0.82, i * 0.15);
        spike.rotation.z = 0.25 - i * 0.18;
        this.head.add(spike);
      }
    } else if (type === 'gamchha') {
      // Rounded voluminous side-swept dark hair matching Durgesh's reference photo
      const top = new THREE.Mesh(new THREE.SphereGeometry(0.35, 14, 12), hairMat);
      top.scale.set(1.04, 0.68, 1.02);
      top.position.set(-0.02, 0.54, 0);
      const back = new THREE.Mesh(new THREE.SphereGeometry(0.27, 12, 10), hairMat);
      back.scale.set(0.76, 1.06, 1.04);
      back.position.set(-0.22, 0.42, 0);
      const fringe = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.36, 8, 10), hairMat);
      fringe.rotation.x = Math.PI / 2 - 0.16;
      fringe.rotation.z = -0.18;
      fringe.position.set(0.2, 0.6, 0.04);
      this.head.add(top, back, fringe);
    } else if (type === 'biker') {
      // Slick swept-back hero hair
      const top = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.2, 0.62), hairMat);
      top.position.set(-0.04, 0.62, 0);
      const quiff = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.56), hairMat);
      quiff.position.set(0.18, 0.69, 0);
      quiff.rotation.z = -0.3;
      this.head.add(top, quiff);
    } else if (type === 'fade') {
      // Short dark textured crop/fade haircut matching Sumit's reference photo
      const top = new THREE.Mesh(new THREE.BoxGeometry(0.61, 0.17, 0.59), hairMat);
      top.position.set(0.0, 0.62, 0);
      const cropFront = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.54), hairMat);
      cropFront.position.set(0.21, 0.64, 0);
      cropFront.rotation.z = -0.15;
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, 0.56), hairMat);
      back.position.set(-0.26, 0.44, 0);
      this.head.add(top, cropFront, back);
    } else if (type === 'headband') {
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.12, 0.62), accentMat);
      band.position.set(0, 0.52, 0);
      this.head.add(band);
      const tail1 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.06), accentMat);
      tail1.position.set(-0.46, 0.46, 0.08);
      tail1.rotation.z = 0.35;
      const topHair = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.6), hairMat);
      topHair.position.set(-0.02, 0.64, 0);
      this.head.add(tail1, topHair);
    } else if (type === 'crown') {
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.32, 0.18, 6), accentMat);
      ring.position.set(0, 0.67, 0);
      this.head.add(ring);
    } else if (type === 'horns') {
      const h1 = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.38, 6), accentMat);
      h1.position.set(0.08, 0.78, 0.26); h1.rotation.x = 0.5;
      const h2 = h1.clone(); h2.position.z = -0.26; h2.rotation.x = -0.5;
      this.head.add(h1, h2);
    } else {
      const backHair = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.56, 0.56), hairMat);
      backHair.position.set(-0.15, 0.32, 0);
      this.head.add(backHair);
    }
  }

  applyPortraitImage(url) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d');
      const side = Math.min(img.width, img.height);
      const sx = (img.width - side) / 2;
      const sy = (img.height - side) / 2;
      ctx.drawImage(img, sx, sy, side, side, 0, 0, 256, 256);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      this.faceMat.map = tex;
      this.faceMat.needsUpdate = true;
    };
    img.src = url;
  }

  triggerHitFlash() {
    this._flashTimer = 0.12;
  }

  _poseLimbs(t, dt) {
    const lerp = 1 - Math.exp(-dt * 18);
    const L = (cur, target) => cur + (target - cur) * lerp;

    this.hips.position.y = L(this.hips.position.y, t.hipY ?? 0.92);
    this.hips.rotation.z = L(this.hips.rotation.z, t.hipZ ?? 0);
    this.hips.rotation.y = L(this.hips.rotation.y, t.hipYaw ?? 0);

    this.torso.rotation.z = L(this.torso.rotation.z, t.torsoZ ?? 0);
    this.torso.rotation.y = L(this.torso.rotation.y, t.torsoYaw ?? 0);

    this.head.rotation.z = L(this.head.rotation.z, t.headZ ?? 0);
    this.head.rotation.y = L(this.head.rotation.y, t.headYaw ?? 0);

    this.leftArm.shoulder.rotation.z = L(this.leftArm.shoulder.rotation.z, t.lShZ ?? 0.45);
    this.leftArm.shoulder.rotation.x = L(this.leftArm.shoulder.rotation.x, t.lShX ?? 0);
    this.leftArm.elbow.rotation.z = L(this.leftArm.elbow.rotation.z, t.lElZ ?? 1.2);

    this.rightArm.shoulder.rotation.z = L(this.rightArm.shoulder.rotation.z, t.rShZ ?? 0.65);
    this.rightArm.shoulder.rotation.x = L(this.rightArm.shoulder.rotation.x, t.rShX ?? 0);
    this.rightArm.elbow.rotation.z = L(this.rightArm.elbow.rotation.z, t.rElZ ?? 1.15);

    this.leftLeg.hip.rotation.z = L(this.leftLeg.hip.rotation.z, t.lHpZ ?? 0.14);
    this.leftLeg.knee.rotation.z = L(this.leftLeg.knee.rotation.z, t.lKnZ ?? -0.18);

    this.rightLeg.hip.rotation.z = L(this.rightLeg.hip.rotation.z, t.rHpZ ?? -0.14);
    this.rightLeg.knee.rotation.z = L(this.rightLeg.knee.rotation.z, t.rKnZ ?? -0.16);
  }

  updateVisual(state, facing, worldX, worldY, stateTime, superMeter, dt, extras = {}) {
    this._animTime += dt;
    const t = this._animTime;

    const worldZ = extras.worldZ || 0;
    this.root.position.set(worldX, 0, worldZ);
    this.bodyPivot.position.y = worldY;

    // Smooth Muscle Mode / Beast Mode scaling!
    const targetScale = (this.isSpriteMode ? 1.0 : this.baseScale) * (extras.sizeMult || 1.0);
    this._currentScale += (targetScale - this._currentScale) * Math.min(1, dt * 8);
    this.bodyPivot.scale.setScalar(this._currentScale);

    const shadowScale = Math.max(0.45, (1 - worldY * 0.16) * (extras.sizeMult || 1.0));
    this.shadowMesh.scale.setScalar(shadowScale);

    // Aura glow
    const auraTarget = state === 'super' || extras.buffed ? 0.88 : superMeter >= 100 ? 0.45 + Math.sin(t * 9) * 0.16 : 0;
    this.auraMat.opacity += (auraTarget - this.auraMat.opacity) * Math.min(1, dt * 10);
    this.auraRing.visible = this.auraMat.opacity > 0.02;
    this.auraRing.rotation.z += dt * (state === 'super' ? 9 : 2.8);
    const ringS = (state === 'super' ? 1.75 : extras.buffed ? 1.38 : 1.05) + Math.sin(t * 10) * 0.08;
    this.auraRing.scale.setScalar(ringS);

    // Block / GF Shield dome
    const shieldTarget = extras.gfShield ? 0.48 + Math.sin(t * 12) * 0.08 : (state === 'block' ? 0.36 : 0);
    this.shieldMat.opacity += (shieldTarget - this.shieldMat.opacity) * Math.min(1, dt * 16);
    this.shieldMesh.visible = this.shieldMat.opacity > 0.02;
    if (extras.gfShield) {
      this.shieldMat.color.setHex(Math.sin(t * 10) > 0 ? 0xff4da6 : 0xb44dff);
    }

    // =========================================================================
    // REAL RIGGED GLB SKELETAL ANIMATION MODE (Mixamo / Ready Player Me / Blender)
    // =========================================================================
    if (this.isGltfMode) {
      this.bodyPivot.rotation.y = facing === 1 ? Math.PI * 0.5 : -Math.PI * 0.5;
      if (this.mixer) {
        this.mixer.update(dt);
        const clipMap = {
          idle: ['idle', 'stance', 'breath'],
          select: ['idle', 'stance', 'taunt'],
          walkFwd: ['walk', 'run', 'step'],
          walkBack: ['walk', 'back'],
          jump: ['jump', 'air'],
          crouch: ['crouch', 'duck'],
          block: ['block', 'guard', 'idle'],
          jab1: ['punch', 'jab', 'slash', 'attack'],
          jab2: ['punch', 'hook', 'slash', 'attack'],
          uppercut: ['upper', 'punch', 'slash', 'attack'],
          kick: ['kick', 'slash', 'attack'],
          kick2: ['kick', 'spin', 'attack'],
          sweep: ['sweep', 'kick', 'crouch'],
          hitstun: ['hit', 'hurt', 'impact'],
          knockdown: ['fall', 'down', 'death'],
          ko: ['fall', 'death', 'ko'],
          victory: ['victory', 'dance', 'win', 'idle'],
          super: ['super', 'power', 'shoot', 'slash', 'attack'],
        };
        const clip = this._findClip(clipMap[state] || ['idle']);
        if (clip) this._playGltfClip(clip);
      }
      return;
    }

    // =========================================================================
    // HIGH-RES 2.5D SPRITE FIGHTER ANIMATION (Jeet, Sumit — true FightKaro look!)
    // =========================================================================
    if (this.isSpriteMode) {
      const cfg = this.config.sprites;
      const useSpecial = cfg.special && (cfg.specialStates || []).includes(state) && Boolean(this.spriteTextures.special);
      const texKey = useSpecial ? 'special' : 'idle';
      const tex = this.spriteTextures[texKey] || this.spriteTextures.idle;
      if (this.spriteMat.map !== tex) {
        this.spriteMat.map = tex;
        this.spriteMat.needsUpdate = true;
        this.ghostMat.map = tex;
        this.ghostMat.needsUpdate = true;
      }

      const baseH = useSpecial ? (cfg.specialHeight || 3.15) : (cfg.idleHeight || 3.1);
      const aspect = this.spriteAspects[texKey] || (useSpecial ? 1.4 : 0.64);
      const w = baseH * aspect;

      // Dynamic squash-and-stretch, lean, lunge & KO physics!
      let sx = 1, sy = 1, tiltZ = 0, offsetX = 0, offsetY = 0;
      let ghostAlpha = 0, ghostX = 0;

      if (state === 'idle' || state === 'select') {
        const b = Math.sin(t * (state === 'select' ? 4.2 : 6.2));
        sy = 1 + b * 0.032;
        sx = 1 - b * 0.022;
        tiltZ = b * 0.018;
      } else if (state === 'walkFwd' || state === 'walkBack') {
        const dir = state === 'walkFwd' ? 1 : -1;
        offsetY = Math.abs(Math.sin(t * 12)) * 0.14;
        tiltZ = -0.09 * dir;
        sy = 1 + Math.sin(t * 24) * 0.03;
      } else if (state === 'crouch') {
        sy = 0.72; sx = 1.18; tiltZ = -0.1;
      } else if (state === 'jump' || state === 'airKick') {
        sy = 1.07; sx = 0.94;
        tiltZ = state === 'airKick' ? -0.32 : -0.12;
      } else if (state === 'block') {
        tiltZ = 0.12; sx = 0.96; sy = 0.95; offsetX = -0.12;
      } else if (state === 'codingError') {
        // Confused shake pause for first 0.28s, then sudden lunge bash!
        if (stateTime < 0.28) {
          tiltZ = Math.sin(t * 48) * 0.12;
          sy = 0.94; sx = 1.06;
        } else {
          offsetX = 0.78; tiltZ = -0.22; sx = 1.1;
          ghostAlpha = 0.45; ghostX = -0.4;
        }
      } else if (['jab1', 'jab2', 'uppercut', 'kick', 'kick2', 'lowPunch', 'sweep', 'grab', 'bulletPunch', 'engineKick', 'thunderKick', 'proteinPunch', 'legDayKick', 'lucknowCar', 'assignmentPending', 'gfCall', 'loveTriangle', 'jealousyAttack', 'swagSlap', 'dumbbellSmash'].includes(state)) {
        const punch = Math.sin(Math.min(1, stateTime / 0.28) * Math.PI);
        offsetX = punch * (state === 'proteinPunch' || state === 'thunderKick' ? 0.88 : (state === 'lucknowCar' ? 0.2 : 0.56));
        offsetY = (state === 'uppercut' || state === 'thunderKick' || state === 'jealousyAttack') ? punch * 0.52 : 0;
        tiltZ = (state === 'kick' || state === 'kick2' || state === 'thunderKick' || state === 'engineKick') ? 0.22 * punch : -0.22 * punch;
        sx = 1 + punch * (state === 'jealousyAttack' || state === 'proteinPunch' ? 0.2 : 0.12);
        sy = 1 - punch * 0.04;
        ghostAlpha = punch * 0.44;
        ghostX = -0.4;
      } else if (state === 'bulletCharge' || state === 'pillionPower') {
        offsetY = Math.abs(Math.sin(t * 26)) * 0.09;
        tiltZ = -0.09;
        ghostAlpha = 0.5;
        ghostX = -0.68;
      } else if (state === 'bulletBurnout') {
        // Fiery 360° drift rock!
        const spin = Math.cos(stateTime * 16);
        sx = Math.abs(spin) * 0.8 + 0.2;
        tiltZ = Math.sin(stateTime * 16) * 0.15;
        ghostAlpha = 0.45;
        ghostX = -0.45;
      } else if (state === 'muscleMode') {
        const pulse = Math.abs(Math.sin(stateTime * 14));
        sx = 1.08 + pulse * 0.12;
        sy = 1.06 + pulse * 0.1;
      } else if (state === 'super') {
        const windup = stateTime < 0.48;
        offsetY = windup ? Math.sin(t * 22) * 0.08 : 0.14;
        tiltZ = windup ? 0.08 : -0.14;
        sx = windup ? 1.05 : 1.14;
        sy = windup ? 1.05 : 1.08;
        ghostAlpha = 0.52;
        ghostX = -0.58;
      } else if (state === 'hitstun') {
        tiltZ = 0.28;
        offsetX = -0.26 + Math.sin(t * 60) * 0.06;
        sx = 0.94; sy = 0.96;
      } else if (state === 'knockdown' || state === 'ko') {
        tiltZ = Math.PI * 0.46;
        offsetY = 0.45;
        offsetX = -0.3;
      } else if (state === 'victory') {
        offsetY = Math.abs(Math.sin(t * 6)) * 0.2;
        sy = 1 + Math.sin(t * 6) * 0.03;
      }

      // Flash pure bright white on impact, or warm glow on buffs!
      if (this._flashTimer > 0) {
        this._flashTimer -= dt;
        this.spriteMat.color.setRGB(3.2, 2.2, 2.2);
      } else if (extras.buffed) {
        const g = 1.15 + Math.sin(t * 14) * 0.15;
        this.spriteMat.color.setRGB(g, 1.0, 1.0);
      } else {
        this.spriteMat.color.setRGB(1.0, 1.0, 1.0);
      }

      // Flip toward opponent cleanly without rotating away from camera!
      this.bodyPivot.rotation.y = 0;
      this.spriteMesh.scale.set(facing * w * sx, baseH * sy, 1);
      this.spriteMesh.position.set(facing * offsetX, offsetY, 0);
      this.spriteMesh.rotation.z = facing * tiltZ;

      // Trailing ghost afterimage
      this.ghostMesh.visible = ghostAlpha > 0.02;
      this.ghostMesh.scale.copy(this.spriteMesh.scale);
      this.ghostMesh.position.set(facing * (offsetX + ghostX), offsetY, -0.15);
      this.ghostMesh.rotation.z = this.spriteMesh.rotation.z;
      this.ghostMat.opacity = ghostAlpha;

      // Expand ground contact shadow wider when Jeet rides his Bullet!
      this.shadowMesh.scale.set(shadowScale * (useSpecial && aspect > 1 ? 1.85 : 1.1), shadowScale * 0.72, 1);
      return;
    }

    // =========================================================================
    // SMOOTH 3D RIG MODE (Durgesh, Adarsh — awaiting sprite quota reset)
    // =========================================================================
    let spinYaw = 0;
    if (state === 'bulletBurnout') spinYaw = stateTime * Math.PI * 6;
    if (state === 'select' || state === 'victory') {
      this.bodyPivot.rotation.y = (facing === 1 ? -0.92 : Math.PI + 0.92) + spinYaw;
    } else {
      this.bodyPivot.rotation.y = (facing === 1 ? -0.22 : Math.PI + 0.22) + spinYaw;
    }

    // Gamchha flutter
    if (this.gamchhaTail) {
      this.gamchhaTail.rotation.z = 0.16 + Math.sin(t * 7) * 0.14;
    }

    // JEET: Show Bullet + GF Pillion Rider on Bullet moves, select, victory!
    if (this.bullet) {
      const showBike = ['bulletCharge', 'bulletBurnout', 'gfHearts', 'super', 'select', 'victory'].includes(state);
      this.bullet.visible = showBike;
      if (showBike) {
        const bw = this.bullet.userData;
        bw.frontWheel.rotation.z -= dt * (state === 'select' ? 0 : 18);
        bw.rearWheel.rotation.z -= dt * (state === 'select' ? 0 : 18);
        const blazing = ['bulletCharge', 'bulletBurnout', 'super'].includes(state);
        bw.flame.visible = blazing;
        bw.flame.scale.set(1, 0.8 + Math.random() * 0.65, 1);
        bw.beamCone.visible = blazing || state === 'select';
        // Position slightly beside Jeet on select/victory so both Jeet & Bike shine
        if (state === 'select' || state === 'victory') {
          this.bullet.position.set(-0.35, 0, -0.78);
        } else {
          this.bullet.position.set(0.15, 0, 0);
        }
      }
    }

    // SUMIT: Show giant glowing Barbell during Beast Mode ultimate!
    if (this.barbell) {
      const showBarbell = state === 'super' || state === 'victory';
      this.barbell.visible = showBarbell;
      if (showBarbell) {
        // Lift overhead then slam down!
        if (state === 'super') {
          const slam = stateTime > 0.5 ? -0.95 : 0.65;
          this.barbell.position.set(stateTime > 0.5 ? 0.95 : 0.25, 1.45 + slam, 0);
          this.barbell.rotation.z = stateTime > 0.5 ? -0.35 : 0;
        } else {
          this.barbell.position.set(0.1, 1.8 + Math.sin(t * 6) * 0.12, 0);
        }
      }
    }

    // ADARSH: Animate twin magical Girlfriend companions!
    if (this.twinGfs.length === 2) {
      const [gPink, gPurple] = this.twinGfs;
      const rush = state === 'doubleCall';
      const superGlow = state === 'super';
      const shieldPose = extras.gfShield;

      const targetX1 = rush ? 1.55 : shieldPose ? 0.9 : superGlow ? -0.45 : -0.82;
      const targetZ1 = rush ? 0.55 : shieldPose ? 0.72 : superGlow ? 1.25 : 0.82;
      const targetX2 = rush ? 1.45 : shieldPose ? 0.9 : superGlow ? -0.45 : -0.72;
      const targetZ2 = rush ? -0.55 : shieldPose ? -0.72 : superGlow ? -1.25 : -0.85;

      const gLerp = Math.min(1, dt * 8);
      gPink.position.x += (targetX1 - gPink.position.x) * gLerp;
      gPink.position.z += (targetZ1 - gPink.position.z) * gLerp;
      gPink.position.y = 0.18 + Math.sin(t * 5.2) * 0.14 + (superGlow ? 0.55 : 0);

      gPurple.position.x += (targetX2 - gPurple.position.x) * gLerp;
      gPurple.position.z += (targetZ2 - gPurple.position.z) * gLerp;
      gPurple.position.y = 0.18 + Math.cos(t * 5.2) * 0.14 + (superGlow ? 0.55 : 0);

      const gScale = superGlow ? 1.05 : 0.76;
      gPink.scale.setScalar(gScale);
      gPurple.scale.setScalar(gScale);
      gPink.userData.halo.rotation.z += dt * (superGlow ? 9 : 3);
      gPurple.userData.halo.rotation.z -= dt * (superGlow ? 9 : 3);
    }

    // Hit flash tint
    if (this._flashTimer > 0) {
      this._flashTimer -= dt;
      for (const m of this._allMeshes) {
        if (m.material?.emissive) {
          m.material.emissive.setHex(0xffffff);
          m.material.emissiveIntensity = 0.55;
        }
      }
    } else {
      for (const m of this._allMeshes) {
        if (m.material?.emissive) {
          m.material.emissive.setHex(0x000000);
          m.material.emissiveIntensity = 0;
        }
      }
    }

    // Pose animation states
    let pose = {};
    switch (state) {
      case 'idle': {
        const bob = Math.sin(t * 6.5) * 0.06;
        pose = {
          hipY: 0.89 + bob,
          torsoZ: -0.08 + Math.sin(t * 3.2) * 0.04,
          torsoYaw: -0.22,
          headZ: 0.06,
          lShZ: 0.72 + Math.sin(t * 6.5) * 0.1, lElZ: 1.55,
          rShZ: 0.92 - Math.sin(t * 6.5) * 0.1, rElZ: 1.4,
          lHpZ: 0.26, lKnZ: -0.35, rHpZ: -0.24, rKnZ: -0.28,
        };
        break;
      }
      case 'walkFwd':
      case 'walkBack': {
        const dir = state === 'walkFwd' ? 1 : -1;
        const w = Math.sin(t * 13 * dir);
        pose = {
          hipY: 0.9 + Math.abs(w) * 0.07,
          torsoZ: -0.15 * dir,
          lShZ: 0.8 + w * 0.35, lElZ: 1.4,
          rShZ: 0.8 - w * 0.35, rElZ: 1.4,
          lHpZ: w * 0.65, lKnZ: Math.min(0, -w * 0.55 - 0.15),
          rHpZ: -w * 0.65, rKnZ: Math.min(0, w * 0.55 - 0.15),
        };
        break;
      }
      case 'crouch':
        pose = {
          hipY: 0.56, torsoZ: -0.32, headZ: 0.25,
          lShZ: 0.9, lElZ: 1.7, rShZ: 1.0, rElZ: 1.6,
          lHpZ: 0.95, lKnZ: -1.5, rHpZ: 0.8, rKnZ: -1.35,
        };
        break;
      case 'jump':
        pose = {
          hipY: 0.95, torsoZ: -0.2,
          lShZ: 1.1, lElZ: 1.3, rShZ: 0.6, rElZ: 1.4,
          lHpZ: 0.9, lKnZ: -1.2, rHpZ: -0.35, rKnZ: -0.9,
        };
        break;
      case 'block':
        pose = {
          hipY: 0.82, torsoZ: 0.14, headZ: -0.1,
          lShZ: 1.45, lElZ: 1.75, lShX: -0.2,
          rShZ: 1.55, rElZ: 1.65, rShX: 0.2,
          lHpZ: 0.35, lKnZ: -0.5, rHpZ: -0.38, rKnZ: -0.35,
        };
        break;
      case 'jab1':
        pose = {
          hipY: 0.88, torsoZ: -0.28, torsoYaw: 0.55,
          lShZ: 1.62, lElZ: 0.08, rShZ: 0.8, rElZ: 1.7,
          lHpZ: 0.45, lKnZ: -0.45, rHpZ: -0.38, rKnZ: -0.2,
        };
        break;
      case 'jab2':
        pose = {
          hipY: 0.86, torsoZ: -0.35, torsoYaw: -0.62,
          rShZ: 1.65, rElZ: 0.05, lShZ: 0.72, lElZ: 1.8,
          lHpZ: 0.5, lKnZ: -0.45, rHpZ: -0.45, rKnZ: -0.22,
        };
        break;
      case 'uppercut':
      case 'proteinPunch':
        pose = {
          hipY: 1.04, torsoZ: state === 'proteinPunch' ? -0.42 : 0.12, torsoYaw: -0.55,
          rShZ: state === 'proteinPunch' ? 1.7 : 2.65, rElZ: state === 'proteinPunch' ? 0.05 : 0.4,
          lShZ: 0.4, lElZ: 1.5,
          lHpZ: 0.5, lKnZ: -0.5, rHpZ: -0.3, rKnZ: -0.1,
        };
        break;
      case 'swagSlap':
        pose = {
          hipY: 0.9, torsoZ: -0.24, torsoYaw: 0.9,
          rShZ: 1.65, rElZ: 0.1, rShX: -0.45,
          lShZ: -0.4, lElZ: 1.1,
          lHpZ: 0.35, lKnZ: -0.3, rHpZ: -0.3, rKnZ: -0.2,
        };
        break;
      case 'bulletCharge':
      case 'bulletBurnout':
      case 'gfHearts':
        // Riding the Royal Enfield Bullet hands-on handlebars!
        pose = {
          hipY: 1.12, torsoZ: -0.25,
          lShZ: 1.25, lElZ: 0.65, rShZ: 1.25, rElZ: 0.65,
          lHpZ: 0.85, lKnZ: -1.3, rHpZ: 0.85, rKnZ: -1.3,
        };
        break;
      case 'muscleMode':
      case 'gfShield':
        // Flexing power-up pose!
        pose = {
          hipY: 0.95, torsoZ: 0.08,
          lShZ: 2.35, lElZ: 1.45, rShZ: 2.35, rElZ: 1.45,
          lHpZ: 0.32, lKnZ: -0.25, rHpZ: -0.32, rKnZ: -0.25,
        };
        break;
      case 'doubleCall':
      case 'loveTrap':
      case 'loveBlast':
      case 'littiBomb':
      case 'dumbbellSmash':
        pose = {
          hipY: 0.94, torsoZ: -0.38, torsoYaw: 0.3,
          lShZ: 1.72, lElZ: 0.08, rShZ: 1.62, rElZ: 0.08,
          lHpZ: 0.5, lKnZ: -0.45, rHpZ: -0.5, rKnZ: -0.2,
        };
        break;
      case 'kick':
        pose = {
          hipY: 0.94, torsoZ: 0.34, torsoYaw: -0.38,
          lShZ: 0.9, lElZ: 1.4, rShZ: -0.45, rElZ: 0.9,
          lHpZ: 1.65, lKnZ: -0.05, rHpZ: -0.15, rKnZ: -0.12,
        };
        break;
      case 'sweep':
        pose = {
          hipY: 0.46, torsoZ: 0.52,
          lShZ: -0.6, lElZ: 0.4, rShZ: 0.6, rElZ: 1.2,
          rHpZ: 1.45, rKnZ: -0.05, lHpZ: -0.55, lKnZ: -1.1,
        };
        break;
      case 'airKick':
        pose = {
          hipY: 0.9, torsoZ: 0.42,
          lShZ: -0.5, lElZ: 0.8, rShZ: 1.1, rElZ: 1.4,
          rHpZ: 1.6, rKnZ: 0.0, lHpZ: -0.25, lKnZ: -1.35,
        };
        break;
      case 'grab':
        pose = {
          hipY: 0.88, torsoZ: -0.4,
          lShZ: 1.55, lElZ: 0.35, lShX: -0.3, rShZ: 1.55, rElZ: 0.35, rShX: 0.3,
          lHpZ: 0.4, lKnZ: -0.45, rHpZ: -0.45, rKnZ: -0.25,
        };
        break;
      case 'super':
        if (this.bullet) {
          pose = {
            hipY: 1.12, torsoZ: -0.32,
            lShZ: 1.35, lElZ: 0.5, rShZ: 1.35, rElZ: 0.5,
            lHpZ: 0.85, lKnZ: -1.3, rHpZ: 0.85, rKnZ: -1.3,
          };
        } else if (this.barbell) {
          const slam = stateTime > 0.5;
          pose = {
            hipY: slam ? 0.72 : 1.04, torsoZ: slam ? -0.5 : 0.25,
            lShZ: slam ? 1.45 : 2.75, lElZ: 0.2,
            rShZ: slam ? 1.45 : 2.75, rElZ: 0.2,
            lHpZ: 0.45, lKnZ: -0.5, rHpZ: -0.45, rKnZ: -0.4,
          };
        } else {
          pose = {
            hipY: 1.05 + Math.sin(t * 24) * 0.05,
            torsoZ: stateTime < 0.45 ? 0.26 : -0.35,
            lShZ: stateTime < 0.45 ? 2.5 : 1.7, lElZ: 0.25,
            rShZ: stateTime < 0.45 ? 2.5 : 1.7, rElZ: 0.25,
            lHpZ: 0.35, lKnZ: -0.3, rHpZ: -0.35, rKnZ: -0.3,
          };
        }
        break;
      case 'hitstun':
        pose = {
          hipY: 0.88, torsoZ: 0.48, headZ: 0.45,
          lShZ: -0.4, lElZ: 0.8, rShZ: 0.2, rElZ: 0.6,
          lHpZ: -0.25, lKnZ: -0.3, rHpZ: -0.4, rKnZ: -0.2,
        };
        break;
      case 'knockdown':
      case 'ko':
        pose = {
          hipY: 0.28, hipZ: Math.PI / 2, torsoZ: 0.1,
          lShZ: -0.5, lElZ: 0.3, rShZ: 0.8, rElZ: 0.2,
          lHpZ: 0.1, lKnZ: -0.1, rHpZ: -0.15, rKnZ: -0.2,
        };
        break;
      case 'victory': {
        const pump = Math.abs(Math.sin(t * 7)) * 0.2;
        pose = {
          hipY: 0.94 + pump * 0.4, torsoZ: 0.08,
          lShZ: 2.6 + pump, lElZ: 0.2, rShZ: 2.4 - pump * 0.5, rElZ: 0.5,
          lHpZ: 0.2, lKnZ: -0.15, rHpZ: -0.2, rKnZ: -0.15,
        };
        break;
      }
      case 'select': {
        const sBob = Math.sin(t * 4.2) * 0.05;
        pose = {
          hipY: 0.92 + sBob, torsoZ: -0.05, torsoYaw: 0.18,
          lShZ: 0.9, lElZ: 1.5, rShZ: 1.2 + sBob, rElZ: 1.15,
          lHpZ: 0.2, lKnZ: -0.22, rHpZ: -0.2, rKnZ: -0.18,
        };
        break;
      }
      default:
        break;
    }

    this._poseLimbs(pose, dt);
  }
}
