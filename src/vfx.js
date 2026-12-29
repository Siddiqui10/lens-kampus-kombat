import * as THREE from 'three';

function createHeartGeometry(scale = 0.34) {
  const s = new THREE.Shape();
  s.moveTo(0, -0.5 * scale);
  s.bezierCurveTo(0.65 * scale, -0.05 * scale, 0.72 * scale, 0.55 * scale, 0.34 * scale, 0.62 * scale);
  s.bezierCurveTo(0.12 * scale, 0.66 * scale, 0, 0.42 * scale, 0, 0.32 * scale);
  s.bezierCurveTo(0, 0.42 * scale, -0.12 * scale, 0.66 * scale, -0.34 * scale, 0.62 * scale);
  s.bezierCurveTo(-0.72 * scale, 0.55 * scale, -0.65 * scale, -0.05 * scale, 0, -0.5 * scale);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.14 * scale * 2.5,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.04 * scale,
    bevelThickness: 0.04 * scale,
  });
  geo.center();
  return geo;
}

export class VFXManager {
  constructor(scene, calloutsLayer, camera) {
    this.scene = scene;
    this.calloutsLayer = calloutsLayer;
    this.camera = camera;
    this.particles = [];
    this.rings = [];
    this.bolts = [];
    this.projectiles = [];
    this.beams = [];
    this.traps = [];
    this.cars = [];
    this.maxParticles = 140;
    this.particleScale = 1.0;

    this._sparkGeo = new THREE.OctahedronGeometry(0.14, 0);
    this._orbGeo = new THREE.SphereGeometry(0.28, 12, 12);
    this._dustGeo = new THREE.SphereGeometry(0.18, 8, 8);
    this._ringGeo = new THREE.RingGeometry(0.25, 0.48, 28);
    this._heartGeo = createHeartGeometry(0.55);
    this._bigHeartGeo = createHeartGeometry(1.1);
    this._littiGeo = new THREE.DodecahedronGeometry(0.32, 0);
  }

  setMobilePerf(enabled) {
    this.maxParticles = enabled ? 58 : 140;
    this.particleScale = enabled ? 0.55 : 1.0;
  }

  _trimParticles() {
    while (this.particles.length >= this.maxParticles) {
      const oldest = this.particles.shift();
      this.scene.remove(oldest.mesh);
      if (oldest.mesh.material) oldest.mesh.material.dispose();
    }
  }

  clear() {
    const wipe = (arr) => {
      for (const item of arr) {
        this.scene.remove(item.mesh);
        if (item.disposeGeo && item.mesh.geometry) item.mesh.geometry.dispose();
        if (item.mesh.traverse) {
          item.mesh.traverse((c) => { if (c.material) c.material.dispose(); });
        } else if (item.mesh.material) {
          item.mesh.material.dispose();
        }
      }
      arr.length = 0;
    };
    wipe(this.particles);
    wipe(this.rings);
    wipe(this.bolts);
    wipe(this.projectiles);
    wipe(this.beams);
    wipe(this.traps);
    wipe(this.cars);
    this.calloutsLayer.innerHTML = '';
  }

  spawnCallout(worldPos, text, style = 'normal') {
    const v = worldPos.clone();
    v.y += 0.4;
    v.project(this.camera);
    const w = window.innerWidth;
    const h = window.innerHeight;
    const x = (v.x * 0.5 + 0.5) * w;
    const y = (-v.y * 0.5 + 0.5) * h;
    const padX = w < 560 ? 78 : 110;
    const minY = h > w ? 148 : 100;
    const maxY = h > w ? h - 220 : h - 110;

    const el = document.createElement('div');
    el.className = `callout ${style}`;
    el.textContent = text;
    el.style.left = `${Math.max(padX, Math.min(w - padX, x))}px`;
    el.style.top = `${Math.max(minY, Math.min(maxY, y))}px`;
    this.calloutsLayer.appendChild(el);
    setTimeout(() => el.remove(), 950);
  }

  spawnHitSparks(pos, colorHex = '#ffdf40', count = 14, power = 1) {
    const n = Math.max(4, Math.round(count * this.particleScale));
    for (let i = 0; i < n; i++) {
      this._trimParticles();
      const mat = new THREE.MeshBasicMaterial({
        color: i % 3 === 0 ? 0xffffff : new THREE.Color(colorHex),
        transparent: true,
        opacity: 1,
      });
      const mesh = new THREE.Mesh(this._sparkGeo, mat);
      mesh.position.copy(pos);
      const speed = (3 + Math.random() * 6.5) * power;
      const angle = Math.random() * Math.PI * 2;
      const elev = (Math.random() - 0.35) * 2.2;
      const vel = new THREE.Vector3(Math.cos(angle) * speed, elev * speed * 0.55 + 1.5, (Math.random() - 0.5) * speed * 0.8);
      mesh.scale.setScalar((0.6 + Math.random() * 1.1) * power);
      this.scene.add(mesh);
      this.particles.push({ mesh, vel, life: 0.28 + Math.random() * 0.24, maxLife: 0.5, gravity: 11, spin: true });
    }
    this.spawnRing(pos, colorHex, 0.9 * power, false);
  }

  spawnHeartBurst(pos, colorHex = '#ff2e88', count = 12, power = 1) {
    const n = Math.max(4, Math.round(count * this.particleScale));
    for (let i = 0; i < n; i++) {
      this._trimParticles();
      const mat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? new THREE.Color(colorHex) : new THREE.Color('#ff88dc'),
        transparent: true,
        opacity: 1,
      });
      const mesh = new THREE.Mesh(this._heartGeo, mat);
      mesh.position.copy(pos);
      const speed = (2.8 + Math.random() * 5.2) * power;
      const ang = (i / count) * Math.PI * 2 + Math.random() * 0.3;
      const vel = new THREE.Vector3(Math.cos(ang) * speed, Math.sin(ang) * speed * 0.7 + 2.2, (Math.random() - 0.5) * 3.5);
      mesh.scale.setScalar(0.55 * power);
      this.scene.add(mesh);
      this.particles.push({ mesh, vel, life: 0.55 + Math.random() * 0.3, maxLife: 0.85, gravity: 5.5, spin: true });
    }
  }

  spawnBlockFlash(pos, colorHex = '#4ee8ff') {
    this.spawnRing(pos, colorHex, 1.3, false);
    this.spawnHitSparks(pos, colorHex, 8, 0.65);
  }

  spawnDust(pos, count = 6, color = '#d9c5a0') {
    const n = Math.max(2, Math.round(count * this.particleScale));
    for (let i = 0; i < n; i++) {
      this._trimParticles();
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(color),
        transparent: true,
        opacity: 0.62,
      });
      const mesh = new THREE.Mesh(this._dustGeo, mat);
      mesh.position.set(pos.x + (Math.random() - 0.5) * 0.9, 0.14, pos.z + (Math.random() - 0.5) * 0.5);
      const vel = new THREE.Vector3((Math.random() - 0.5) * 2.8, 0.9 + Math.random() * 1.8, (Math.random() - 0.5) * 1.4);
      this.scene.add(mesh);
      this.particles.push({ mesh, vel, life: 0.36 + Math.random() * 0.2, maxLife: 0.56, gravity: -0.6, grow: true });
    }
  }

  spawnRing(pos, colorHex = '#ffd026', scaleTarget = 2.5, flat = true) {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(colorHex),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.95,
    });
    const mesh = new THREE.Mesh(this._ringGeo, mat);
    mesh.position.copy(pos);
    if (flat) {
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.y = Math.max(0.08, pos.y);
    } else {
      mesh.lookAt(this.camera.position);
    }
    this.scene.add(mesh);
    this.rings.push({ mesh, life: 0.36, maxLife: 0.36, scaleTarget });
  }

  // Generic orb projectile
  spawnProjectile(origin, dir, colorHex, ownerSide, speed = 13, damage = 11, radius = 0.75, onHit) {
    const group = new THREE.Group();
    const core = new THREE.Mesh(this._orbGeo, new THREE.MeshBasicMaterial({ color: 0xffffff }));
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 12, 12),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(colorHex), transparent: true, opacity: 0.65 })
    );
    group.add(core, halo);
    group.position.copy(origin);
    this.scene.add(group);
    this.projectiles.push({
      mesh: group,
      vel: new THREE.Vector3(dir * speed, 0, 0),
      gravity: 0,
      colorHex,
      ownerSide,
      damage,
      radius,
      life: 1.6,
      spinRate: 7,
      onHit,
    });
  }

  // Glowing 3D Heart Projectile (Jeet GF Support, Durgesh Love Blast, Adarsh)
  spawnHeartProjectile(origin, dir, colorHex, ownerSide, speed = 11.5, damage = 12, onHit, vy = 0.4) {
    const group = new THREE.Group();
    const heart = new THREE.Mesh(
      this._heartGeo,
      new THREE.MeshBasicMaterial({ color: new THREE.Color(colorHex) })
    );
    const glow = new THREE.Mesh(
      this._heartGeo,
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45 })
    );
    glow.scale.setScalar(1.28);
    group.add(glow, heart);
    group.position.copy(origin);
    this.scene.add(group);
    this.projectiles.push({
      mesh: group,
      vel: new THREE.Vector3(dir * speed, vy, 0),
      gravity: 0.6,
      colorHex,
      ownerSide,
      damage,
      radius: 0.78,
      life: 1.7,
      spinRate: 5,
      isHeart: true,
      onHit,
    });
  }

  // Giant spinning glowing red Dumbbell (Sumit - Dumbbell Smash!)
  spawnDumbbellProjectile(origin, dir, ownerSide, damage = 14, onHit) {
    const group = new THREE.Group();
    const bar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.95, 8),
      new THREE.MeshStandardMaterial({ color: '#cccccc', metalness: 0.7, roughness: 0.2 })
    );
    bar.rotation.x = Math.PI / 2;
    const plateMat = new THREE.MeshBasicMaterial({ color: '#ff2e2e' });
    const rimMat = new THREE.MeshBasicMaterial({ color: '#ff9900' });
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.18, 12), plateMat);
    p1.rotation.x = Math.PI / 2; p1.position.z = 0.42;
    const p2 = p1.clone(); p2.position.z = -0.42;
    const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.04, 6, 16), rimMat);
    r1.position.z = 0.42;
    const r2 = r1.clone(); r2.position.z = -0.42;
    group.add(bar, p1, p2, r1, r2);
    group.position.copy(origin);
    this.scene.add(group);
    this.projectiles.push({
      mesh: group,
      vel: new THREE.Vector3(dir * 12.2, 2.2, 0),
      gravity: 6.5,
      colorHex: '#ff2e2e',
      ownerSide,
      damage,
      radius: 0.85,
      life: 1.5,
      spinRate: 13,
      onHit,
    });
  }

  // Explosive Litti Chokha Bomb (Durgesh!)
  spawnLittiBomb(origin, dir, ownerSide, damage = 14, onHit) {
    const group = new THREE.Group();
    const dough = new THREE.Mesh(
      this._littiGeo,
      new THREE.MeshStandardMaterial({ color: '#b56e2c', roughness: 0.9, emissive: '#551d00', emissiveIntensity: 0.35 })
    );
    // Charred roasted spots + glowing orange fuse ring!
    const scorch = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 8, 8),
      new THREE.MeshBasicMaterial({ color: '#3b1e0a' })
    );
    scorch.position.set(0.18, 0.16, 0.14);
    const fuseRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.4, 0.05, 6, 16),
      new THREE.MeshBasicMaterial({ color: '#ff8800' })
    );
    group.add(dough, scorch, fuseRing);
    group.position.copy(origin);
    this.scene.add(group);
    this.projectiles.push({
      mesh: group,
      vel: new THREE.Vector3(dir * 8.8, 5.2, 0),
      gravity: 11.5,
      colorHex: '#ff8800',
      ownerSide,
      damage,
      radius: 0.88,
      life: 1.6,
      spinRate: 10,
      isBomb: true,
      onHit,
    });
  }

  // SUMIT SPECIAL 3: LUCKNOW CHALTE HAI! — Real 3D car drives across the arena!
  spawnLucknowCar(targetX, dir = 1, onImpact = null) {
    const car = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: '#e63946', roughness: 0.35, metalness: 0.3 });
    const glassMat = new THREE.MeshStandardMaterial({ color: '#a8dadc', roughness: 0.15, metalness: 0.6 });
    const tireMat = new THREE.MeshStandardMaterial({ color: '#1b1d22', roughness: 0.9 });
    const rimMat = new THREE.MeshStandardMaterial({ color: '#e5e5e5', metalness: 0.85, roughness: 0.2 });

    // Car chassis & roof cabin
    const base = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.88, 1.5), bodyMat);
    base.position.y = 0.78; base.castShadow = true;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.76, 1.36), bodyMat);
    cabin.position.set(-0.2, 1.52, 0);
    const wind = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.52, 1.24), glassMat);
    wind.position.set(-0.2, 1.52, 0);
    const whiteStripe = new THREE.Mesh(new THREE.BoxGeometry(3.44, 0.14, 1.54), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
    whiteStripe.position.y = 0.76;

    // Headlights & taillights
    const headL = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), new THREE.MeshBasicMaterial({ color: '#fff3a0' }));
    headL.position.set(1.72, 0.82, 0.48);
    const headR = headL.clone(); headR.position.z = -0.48;
    const tailL = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), new THREE.MeshBasicMaterial({ color: '#ff2e2e' }));
    tailL.position.set(-1.72, 0.82, 0.48);
    const tailR = tailL.clone(); tailR.position.z = -0.48;

    // 4 spinning wheels
    const wheels = [];
    for (const [wx, wz] of [[1.05, 0.76], [1.05, -0.76], [-1.05, 0.76], [-1.05, -0.76]]) {
      const wg = new THREE.Group();
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.24, 16), tireMat);
      tire.rotation.x = Math.PI / 2;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.26, 8), rimMat);
      rim.rotation.x = Math.PI / 2;
      wg.add(tire, rim);
      wg.position.set(wx, 0.4, wz);
      car.add(wg);
      wheels.push(wg);
    }

    car.add(base, cabin, wind, whiteStripe, headL, headR, tailL, tailR);
    car.rotation.y = dir === 1 ? 0 : Math.PI;
    const startX = targetX - dir * 13.5;
    car.position.set(startX, 0, 0.15);
    this.scene.add(car);

    this.cars.push({
      mesh: car,
      wheels,
      dir,
      targetX,
      vx: dir * 16.5,
      hitDone: false,
      smokeTimer: 0,
      life: 2.2,
      onImpact,
    });
  }

  // Durgesh - Flying fluttering white notebook pages
  spawnPaperBurst(pos, count = 12) {
    const geo = new THREE.PlaneGeometry(0.32, 0.42);
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? '#ffffff' : '#fff8dc', side: THREE.DoubleSide, transparent: true, opacity: 1 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(pos);
      const vel = new THREE.Vector3((Math.random() - 0.5) * 6, 2.5 + Math.random() * 4.5, (Math.random() - 0.5) * 3);
      this.scene.add(mesh);
      this.particles.push({ mesh, vel, life: 1.0 + Math.random() * 0.4, maxLife: 1.4, gravity: 4.5, spin: true });
    }
  }

  // Durgesh - Floating ERROR 404 screen card
  spawnErrorPopup(x, y) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 140;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, 256, 140);
    ctx.strokeStyle = '#ff3b30'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, 248, 132);
    ctx.fillStyle = '#ff3b30'; ctx.font = 'bold 34px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ERROR 404', 128, 62);
    ctx.fillStyle = '#00e5a0'; ctx.font = 'bold 20px monospace';
    ctx.fillText('SEMICOLON ; MISSING', 128, 102);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.9, 1.05),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 1, side: THREE.DoubleSide })
    );
    mesh.position.set(x, y, 0.45);
    this.scene.add(mesh);
    this.bolts.push({ mesh, life: 0.72, maxLife: 0.72, disposeGeo: true });
  }

  // Sumit - Ground crack starburst
  spawnGroundCracks(centerX, colorHex = '#ff2e2e') {
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const geo = new THREE.BoxGeometry(2.8, 0.04, 0.14);
      const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(colorHex), transparent: true, opacity: 0.95 }));
      mesh.rotation.y = ang;
      mesh.position.set(centerX + Math.cos(ang) * 1.4, 0.04, Math.sin(ang) * 1.4);
      this.scene.add(mesh);
      this.bolts.push({ mesh, life: 1.2, maxLife: 1.2, disposeGeo: true });
    }
  }

  // Adarsh - Love Triangle twin portals from opposite sides!
  spawnLoveTriangleRush(targetX) {
    this.spawnRing(new THREE.Vector3(targetX - 2.3, 1.4, 0.1), '#ff4da6', 2.8, false);
    this.spawnRing(new THREE.Vector3(targetX + 2.3, 1.4, 0.1), '#b44dff', 2.8, false);
    this.spawnHeartBurst(new THREE.Vector3(targetX - 1.6, 1.5, 0), '#ff4da6', 12, 1.2);
    this.spawnHeartBurst(new THREE.Vector3(targetX + 1.6, 1.5, 0), '#b44dff', 12, 1.2);
  }

  // Durgesh - Spinning heavy college textbook projectile (Assignment Pending!)
  spawnBookProjectile(origin, dir, ownerSide, damage = 13, colorHex = '#00d2ff', onHit) {
    const group = new THREE.Group();
    const cover = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.72, 0.16),
      new THREE.MeshStandardMaterial({ color: new THREE.Color(colorHex), roughness: 0.6, emissive: new THREE.Color(colorHex), emissiveIntensity: 0.2 })
    );
    const pages = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.66, 0.18),
      new THREE.MeshBasicMaterial({ color: '#f7f1e3' })
    );
    group.add(cover, pages);
    group.position.copy(origin);
    this.scene.add(group);
    this.projectiles.push({
      mesh: group,
      vel: new THREE.Vector3(dir * 11.4, 2.2, 0),
      gravity: 5.5,
      colorHex,
      ownerSide,
      damage,
      radius: 0.78,
      life: 1.6,
      spinRate: 12,
      onHit,
    });
  }

  // Durgesh - Coding glitch burst (Coding Error!)
  spawnCodingGlitch(pos) {
    this.spawnRing(pos, '#00ffaa', 2.8, false);
    this.spawnHitSparks(pos, '#00e5ff', 18, 1.25);
    this.spawnHitSparks(pos, '#ffd32a', 10, 0.9);
  }

  // Durgesh ULTIMATE: Girlfriend Priority (books + glitch code + giant pink hearts!)
  spawnGirlfriendPriorityUltimate(attackerX, targetX) {
    this.spawnRing(new THREE.Vector3(targetX, 0.14, 0), '#ff4da6', 8.4, true);
    this.spawnRing(new THREE.Vector3(targetX, 0.24, 0), '#00e5ff', 6.2, true);
    this.spawnHeartBurst(new THREE.Vector3(targetX, 2.1, 0), '#ff2e88', 22, 1.6);
    this.spawnHitSparks(new THREE.Vector3(targetX, 1.4, 0), '#00ffaa', 26, 1.5);
    // Flying textbooks exploding outward!
    const bookColors = ['#e74c3c', '#00a8ff', '#ffd32a', '#2ecc71'];
    for (let i = 0; i < 8; i++) {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.58, 0.12),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(bookColors[i % bookColors.length]) })
      );
      m.position.set(targetX + (Math.random() - 0.5) * 1.4, 1.2 + Math.random(), 0);
      const ang = (i / 8) * Math.PI * 2;
      const vel = new THREE.Vector3(Math.cos(ang) * 5.2, 3.8 + Math.random() * 2.8, (Math.random() - 0.5) * 2.8);
      this.scene.add(m);
      this.particles.push({ mesh: m, vel, life: 0.95, maxLife: 0.95, gravity: 8.5, spin: true });
    }
    const bigH = new THREE.Mesh(
      this._bigHeartGeo,
      new THREE.MeshBasicMaterial({ color: '#ff2e88', transparent: true, opacity: 0.94 })
    );
    bigH.position.set(targetX, 2.15, 0.2);
    this.scene.add(bigH);
    this.bolts.push({ mesh: bigH, life: 0.65, maxLife: 0.65, grow: true });
  }

  // Adarsh - Love Triangle Trap (pink & purple heart chains trapping enemy!)
  spawnLoveTriangleTrap(target) {
    const group = new THREE.Group();
    const rPink = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.09, 8, 28),
      new THREE.MeshBasicMaterial({ color: '#ff4da6' })
    );
    rPink.rotation.x = Math.PI / 2;
    rPink.position.y = 0.85;
    const rPurple = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.09, 8, 28),
      new THREE.MeshBasicMaterial({ color: '#b44dff' })
    );
    rPurple.rotation.z = Math.PI / 4;
    rPurple.position.y = 1.2;

    const h1 = new THREE.Mesh(this._heartGeo, new THREE.MeshBasicMaterial({ color: '#ff4da6' }));
    h1.position.set(-0.95, 1.35, 0.3);
    const h2 = new THREE.Mesh(this._heartGeo, new THREE.MeshBasicMaterial({ color: '#b44dff' }));
    h2.position.set(0.95, 1.35, -0.3);
    group.add(rPink, rPurple, h1, h2);
    group.position.set(target.x, 0, 0);
    this.scene.add(group);
    this.traps.push({ mesh: group, target, life: 1.15, maxLife: 1.15 });
    this.spawnHeartBurst(new THREE.Vector3(target.x, 1.3, 0), '#c44dff', 12, 1.0);
  }

  spawnBurnoutRing(centerX) {
    this.spawnRing(new THREE.Vector3(centerX, 0.14, 0), '#ff6f00', 5.2, true);
    this.spawnRing(new THREE.Vector3(centerX, 0.22, 0), '#29b6ff', 3.6, true);
    this.spawnDust(new THREE.Vector3(centerX, 0.1, 0), 14, '#505058');
    this.spawnHitSparks(new THREE.Vector3(centerX, 0.65, 0), '#ff9900', 22, 1.3);
  }

  spawnLightningStrike(targetX, colorHex = '#48f0ff') {
    const geo = new THREE.CylinderGeometry(0.18, 0.42, 10, 8);
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(colorHex), transparent: true, opacity: 0.95 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(targetX, 5, 0);
    this.scene.add(mesh);
    this.bolts.push({ mesh, life: 0.38, maxLife: 0.38, disposeGeo: true });

    const flashCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.16, 10, 6),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 1 })
    );
    flashCore.position.set(targetX, 5, 0);
    this.scene.add(flashCore);
    this.bolts.push({ mesh: flashCore, life: 0.28, maxLife: 0.28, disposeGeo: true });

    this.spawnRing(new THREE.Vector3(targetX, 0.1, 0), colorHex, 5.2, true);
    this.spawnHitSparks(new THREE.Vector3(targetX, 1.3, 0), colorHex, 24, 1.5);
  }

  // JEET ULTIMATE: Love on Wheels (fire + blue flame + smoke + lightning!)
  spawnBulletUltimate(attackerX, targetX) {
    this.spawnLightningStrike(targetX, '#ffcf33');
    this.spawnLightningStrike((attackerX + targetX) / 2, '#29b6ff');
    this.spawnRing(new THREE.Vector3(targetX, 0.14, 0), '#ff5500', 7.4, true);
    this.spawnRing(new THREE.Vector3(targetX, 0.24, 0), '#29b6ff', 5.0, true);
    this.spawnDust(new THREE.Vector3(targetX, 0.12, 0), 22, '#666670');
    this.spawnHeartBurst(new THREE.Vector3(targetX, 1.8, 0), '#ff2e63', 18, 1.4);
    this.spawnHitSparks(new THREE.Vector3(targetX, 1.2, 0), '#ff8800', 28, 1.7);
  }

  // SUMIT ULTIMATE: Beast Mode Barbell Ground Slam!
  spawnBeastBarbellUltimate(centerX) {
    this.spawnRing(new THREE.Vector3(centerX, 0.12, 0), '#ff2e2e', 9.2, true);
    this.spawnRing(new THREE.Vector3(centerX, 0.2, 0), '#ffd32a', 6.2, true);
    this.spawnDust(new THREE.Vector3(centerX, 0.1, 0), 28, '#9e8b74');
    this.spawnHitSparks(new THREE.Vector3(centerX, 0.85, 0), '#ff2e2e', 34, 1.8);
  }

  // DURGESH ULTIMATE: Bihar Storm (Litti Chokha tornado + giant Heart explosions!)
  spawnBiharStormUltimate(centerX) {
    for (let i = 0; i < 7; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(i % 2 === 0 ? '#ff6f00' : '#ff2e88'),
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.88,
      });
      const r = 0.8 + i * 0.44;
      const mesh = new THREE.Mesh(new THREE.TorusGeometry(r, 0.09, 8, 22), mat);
      mesh.rotation.x = Math.PI / 2;
      mesh.position.set(centerX, 0.35 + i * 0.56, 0);
      this.scene.add(mesh);
      this.bolts.push({ mesh, life: 0.72, maxLife: 0.72, disposeGeo: true, spinZ: 14 });
    }
    // Flying Litti Chokha chunks bursting around storm
    for (let i = 0; i < 12; i++) {
      const mesh = new THREE.Mesh(
        this._littiGeo,
        new THREE.MeshStandardMaterial({ color: '#b56e2c', emissive: '#ff5500', emissiveIntensity: 0.4 })
      );
      mesh.position.set(centerX + (Math.random() - 0.5) * 1.6, 0.8 + Math.random() * 1.4, (Math.random() - 0.5) * 1.4);
      const ang = (i / 12) * Math.PI * 2;
      const vel = new THREE.Vector3(Math.cos(ang) * 5.2, 4.0 + Math.random() * 3.0, Math.sin(ang) * 3.2);
      this.scene.add(mesh);
      this.particles.push({ mesh, vel, life: 0.85, maxLife: 0.85, gravity: 9, spin: true });
    }
    this.spawnHeartBurst(new THREE.Vector3(centerX, 2.2, 0), '#ff2e88', 20, 1.5);
    this.spawnRing(new THREE.Vector3(centerX, 0.14, 0), '#ff6f00', 8.2, true);
  }

  // ADARSH ULTIMATE: Double Trouble (Combined Pink + Purple heart blast!)
  spawnDoubleTroubleUltimate(centerX) {
    this.spawnRing(new THREE.Vector3(centerX, 0.14, 0), '#ff4da6', 9.0, true);
    this.spawnRing(new THREE.Vector3(centerX, 0.28, 0), '#9b30ff', 7.2, true);
    this.spawnHeartBurst(new THREE.Vector3(centerX, 1.8, 0), '#ff4da6', 18, 1.65);
    this.spawnHeartBurst(new THREE.Vector3(centerX, 2.2, 0), '#b44dff', 18, 1.65);
    const bigH = new THREE.Mesh(
      this._bigHeartGeo,
      new THREE.MeshBasicMaterial({ color: '#ff4da6', transparent: true, opacity: 0.92 })
    );
    bigH.position.set(centerX, 2.1, 0.2);
    this.scene.add(bigH);
    this.bolts.push({ mesh: bigH, life: 0.65, maxLife: 0.65, grow: true });
    this.spawnHitSparks(new THREE.Vector3(centerX, 1.5, 0), '#e066ff', 30, 1.7);
  }

  spawnTornado(centerX, colorHex = '#55efc4') {
    for (let i = 0; i < 6; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(colorHex),
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      });
      const r = 0.7 + i * 0.38;
      const mesh = new THREE.Mesh(new THREE.TorusGeometry(r, 0.08, 8, 22), mat);
      mesh.rotation.x = Math.PI / 2;
      mesh.position.set(centerX, 0.3 + i * 0.52, 0);
      this.scene.add(mesh);
      this.bolts.push({ mesh, life: 0.58, maxLife: 0.58, disposeGeo: true, spinZ: 12 });
    }
    this.spawnHitSparks(new THREE.Vector3(centerX, 1.5, 0), colorHex, 22, 1.4);
  }

  spawnShockwave(centerX, colorHex = '#ffd32a') {
    this.spawnRing(new THREE.Vector3(centerX, 0.12, 0), colorHex, 8.5, true);
    this.spawnRing(new THREE.Vector3(centerX, 0.18, 0), '#ffffff', 5.2, true);
    this.spawnDust(new THREE.Vector3(centerX, 0.1, 0), 18, '#cbb58e');
    this.spawnHitSparks(new THREE.Vector3(centerX, 0.8, 0), colorHex, 22, 1.4);
  }

  spawnBeam(origin, dir, colorHex = '#ff4dff') {
    const length = 11;
    const geo = new THREE.CylinderGeometry(0.45, 0.75, length, 14);
    geo.rotateZ(Math.PI / 2);
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(colorHex), transparent: true, opacity: 0.92 }));
    mesh.position.set(origin.x + dir * (length / 2), origin.y, origin.z);
    this.scene.add(mesh);
    this.beams.push({ mesh, life: 0.45, maxLife: 0.45, disposeGeo: true });
    this.spawnHitSparks(new THREE.Vector3(origin.x + dir * 2.5, origin.y, 0), colorHex, 18, 1.3);
  }

  spawnConfetti(pos, count = 42) {
    const palette = ['#ffd32a', '#ff4757', '#00d2ff', '#ff2e88', '#b44dff', '#ffffff'];
    const n = Math.max(12, Math.round(count * this.particleScale));
    for (let i = 0; i < n; i++) {
      this._trimParticles();
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(palette[i % palette.length]),
        transparent: true,
        opacity: 1,
      });
      const mesh = new THREE.Mesh(this._sparkGeo, mat);
      mesh.position.set(pos.x + (Math.random() - 0.5) * 4, 2.5 + Math.random() * 2.5, (Math.random() - 0.5) * 2);
      const vel = new THREE.Vector3((Math.random() - 0.5) * 5, 2 + Math.random() * 4.5, (Math.random() - 0.5) * 4);
      this.scene.add(mesh);
      this.particles.push({ mesh, vel, life: 1.6 + Math.random() * 1.2, maxLife: 2.8, gravity: 4.5, spin: true });
    }
  }

  update(dt, fighters) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        if (p.mesh.material) p.mesh.material.dispose();
        this.particles.splice(i, 1);
        continue;
      }
      p.vel.y -= p.gravity * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      if (p.spin) {
        p.mesh.rotation.x += dt * 10;
        p.mesh.rotation.y += dt * 8;
      }
      if (p.grow) p.mesh.scale.addScalar(dt * 1.9);
      if (p.mesh.material) p.mesh.material.opacity = Math.max(0, p.life / p.maxLife);
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life -= dt;
      if (r.life <= 0) {
        this.scene.remove(r.mesh);
        r.mesh.material.dispose();
        this.rings.splice(i, 1);
        continue;
      }
      const t = 1 - r.life / r.maxLife;
      r.mesh.scale.setScalar(0.4 + t * r.scaleTarget);
      r.mesh.material.opacity = Math.max(0, 1 - t);
    }

    const updateTransient = (arr) => {
      for (let i = arr.length - 1; i >= 0; i--) {
        const b = arr[i];
        b.life -= dt;
        if (b.life <= 0) {
          this.scene.remove(b.mesh);
          if (b.disposeGeo && b.mesh.geometry) b.mesh.geometry.dispose();
          b.mesh.material.dispose();
          arr.splice(i, 1);
          continue;
        }
        b.mesh.material.opacity = Math.max(0, b.life / b.maxLife);
        if (b.spinZ) b.mesh.rotation.z += dt * b.spinZ;
        if (b.grow) b.mesh.scale.addScalar(dt * 3.8);
      }
    };
    updateTransient(this.bolts);
    updateTransient(this.beams);

    for (let i = this.traps.length - 1; i >= 0; i--) {
      const tr = this.traps[i];
      tr.life -= dt;
      tr.mesh.position.set(tr.target.x, 0, 0);
      tr.mesh.rotation.y += dt * 4.5;
      if (tr.life <= 0) {
        this.scene.remove(tr.mesh);
        tr.mesh.traverse((c) => { if (c.material) c.material.dispose(); });
        this.traps.splice(i, 1);
      }
    }

    // Update animated Lucknow Chalte Hai! 3D car
    for (let i = this.cars.length - 1; i >= 0; i--) {
      const c = this.cars[i];
      c.life -= dt;
      c.mesh.position.x += c.vx * dt;
      for (const w of c.wheels) w.rotation.z -= c.dir * dt * 18;
      c.smokeTimer -= dt;
      if (c.smokeTimer <= 0) {
        c.smokeTimer = 0.06;
        this.spawnDust(new THREE.Vector3(c.mesh.position.x - c.dir * 1.4, 0.12, 0.15), 2, '#d8d8e0');
      }
      if (!c.hitDone && Math.abs(c.mesh.position.x - c.targetX) < 1.8) {
        c.hitDone = true;
        if (c.onImpact) c.onImpact(new THREE.Vector3(c.targetX, 1.3, 0));
      }
      if (c.life <= 0 || Math.abs(c.mesh.position.x) > 18) {
        this.scene.remove(c.mesh);
        c.mesh.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) obj.material.dispose();
        });
        this.cars.splice(i, 1);
      }
    }

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.life -= dt;
      if (pr.gravity) pr.vel.y -= pr.gravity * dt;
      pr.mesh.position.addScaledVector(pr.vel, dt);
      if (pr.mesh.position.y < 0.35 && pr.isBomb) {
        pr.mesh.position.y = 0.35;
        pr.vel.y = Math.abs(pr.vel.y) * 0.45;
      }
      pr.mesh.rotation.z += dt * (pr.spinRate || 8);

      let hit = false;
      if (fighters) {
        for (const f of fighters) {
          if (f.side === pr.ownerSide || f.state === 'ko') continue;
          const dx = Math.abs(f.x - pr.mesh.position.x);
          const dy = Math.abs(f.y + 1.15 - pr.mesh.position.y);
          if (dx < pr.radius + 0.55 && dy < 1.45) {
            pr.onHit(f, pr.damage, pr.colorHex, pr.mesh.position.clone());
            hit = true;
            break;
          }
        }
      }

      if (hit || pr.life <= 0 || Math.abs(pr.mesh.position.x) > 10.5) {
        if (pr.isHeart) {
          this.spawnHeartBurst(pr.mesh.position.clone(), pr.colorHex, 10, 0.9);
        } else if (pr.isBomb) {
          this.spawnDust(pr.mesh.position.clone(), 12, '#7d6852');
          this.spawnRing(new THREE.Vector3(pr.mesh.position.x, 0.14, 0), '#ff6f00', 3.4, true);
          this.spawnHitSparks(pr.mesh.position.clone(), '#ff8800', 18, 1.35);
        } else {
          this.spawnHitSparks(pr.mesh.position.clone(), pr.colorHex, hit ? 14 : 6, hit ? 1.1 : 0.6);
        }
        this.scene.remove(pr.mesh);
        pr.mesh.traverse((child) => { if (child.material) child.material.dispose(); });
        this.projectiles.splice(i, 1);
      }
    }
  }
}
