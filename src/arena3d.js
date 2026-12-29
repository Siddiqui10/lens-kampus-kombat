import * as THREE from 'three';

function makeCanvasGridTexture(bg, line, accent) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = line;
  ctx.lineWidth = 4;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
  }
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(12, 12, 488, 488);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class ArenaManager {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);
    this.crowdMembers = [];
    this.banners = [];
    this.spinners = [];
    this.currentArena = null;
    this.time = 0;
    this.stageHalfWidth = 8.4;
    this.boundMarkers = [];
  }

  setStageBounds(halfWidth) {
    this.stageHalfWidth = halfWidth;
    for (const m of this.boundMarkers) {
      m.position.x = (m.userData.side || 1) * (halfWidth + 0.55);
    }
  }

  _addForegroundApron(colorHex, roughness = 0.88) {
    // Extends the stage seamlessly downward so tall 9:16 portrait screens never show sky void under controls
    const apron = new THREE.Mesh(
      new THREE.PlaneGeometry(48, 36),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(colorHex) })
    );
    apron.rotation.x = -Math.PI / 2;
    apron.position.set(0, -0.82, 16);
    this.group.add(apron);

    // Subtle front curb lip where fighting stage meets foreground apron
    const curb = new THREE.Mesh(
      new THREE.BoxGeometry(30, 0.82, 0.25),
      new THREE.MeshStandardMaterial({ color: new THREE.Color(colorHex), roughness })
    );
    curb.position.set(0, -0.41, 6.1);
    this.group.add(curb);
  }

  _addBoundMarkers(colorHex = '#ffcf33') {
    this.boundMarkers = [];
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(colorHex), transparent: true, opacity: 0.42 });
    const geo = new THREE.BoxGeometry(0.14, 0.04, 6.4);
    for (const side of [-1, 1]) {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(side * (this.stageHalfWidth + 0.55), 0.03, 0);
      m.userData = { side };
      this.group.add(m);
      this.boundMarkers.push(m);
    }
  }

  _clear() {
    while (this.group.children.length > 0) {
      const child = this.group.children[0];
      this.group.remove(child);
      child.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (obj.material.map) obj.material.map.dispose();
          obj.material.dispose();
        }
      });
    }
    this.crowdMembers = [];
    this.banners = [];
    this.spinners = [];
    this.boundMarkers = [];
  }

  load(type = 'desiGali') {
    this._clear();
    this.currentArena = type;
    if (type === 'gymArena') this._buildGymArena();
    else if (type === 'biharStreet') this._buildBiharStreet();
    else if (type === 'neonBattlefield') this._buildNeonBattlefield();
    else this._buildDesiGali();
  }

  _addCrowdRow(z, y, count, span, palette) {
    const geo = new THREE.CapsuleGeometry(0.24, 0.55, 6, 8);
    const headGeo = new THREE.SphereGeometry(0.24, 8, 8);
    for (let i = 0; i < count; i++) {
      const member = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(palette[i % palette.length]), roughness: 0.85 });
      const body = new THREE.Mesh(geo, mat); body.position.y = 0.58;
      const head = new THREE.Mesh(headGeo, mat); head.position.y = 1.24;
      member.add(body, head);
      const x = -span / 2 + (i / (count - 1)) * span + (Math.random() - 0.5) * 0.35;
      member.position.set(x, y, z + (Math.random() - 0.5) * 0.4);
      member.userData = { baseY: y, phase: Math.random() * Math.PI * 2, speed: 3 + Math.random() * 4 };
      this.group.add(member);
      this.crowdMembers.push(member);
    }
  }

  _buildDesiGali() {
    this.scene.background = new THREE.Color('#ff8c52');
    this.scene.fog = new THREE.Fog('#c9613a', 19, 46);

    const hemi = new THREE.HemisphereLight('#ffe9bd', '#5e2c1f', 1.2);
    const sun = new THREE.DirectionalLight('#fff0c8', 2.0);
    sun.position.set(8, 15, 10); sun.castShadow = true;
    this.group.add(hemi, sun);

    const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(6.2, 32), new THREE.MeshBasicMaterial({ color: '#ffd966' }));
    sunDisc.position.set(0, 7.2, -19);
    this.group.add(sunDisc);

    // Asphalt Indian street with painted orange/gold fighting zone
    const floorTex = makeCanvasGridTexture('#363842', '#4c4f5c', '#ff9900');
    const floor = new THREE.Mesh(new THREE.BoxGeometry(30, 0.8, 12), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.82 }));
    floor.position.set(0, -0.4, 0); floor.receiveShadow = true;
    this.group.add(floor);
    this._addBoundMarkers('#ff9900');
    this._addForegroundApron('#1f2129');

    // Street shops & colourful shutters
    const shopColors = ['#d35400', '#2980b9', '#c0392b', '#16a085', '#f39c12'];
    for (let i = -2; i <= 2; i++) {
      const shop = new THREE.Mesh(
        new THREE.BoxGeometry(4.0, 5.2, 2.2),
        new THREE.MeshStandardMaterial({ color: shopColors[(i + 2) % shopColors.length], roughness: 0.85 })
      );
      shop.position.set(i * 4.5, 2.6, -7.8);
      this.group.add(shop);

      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(4.1, 0.35, 1.4),
        new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? '#ffd32a' : '#ff4757' })
      );
      awning.position.set(i * 4.5, 3.3, -6.4);
      awning.rotation.x = 0.25;
      this.group.add(awning);
    }

    // Warm streetlights
    for (const lx of [-8.5, -2.8, 2.8, 8.5]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 5.8, 8), new THREE.MeshStandardMaterial({ color: '#22242c' }));
      pole.position.set(lx, 2.9, -5.2);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), new THREE.MeshBasicMaterial({ color: '#ffe57f' }));
      lamp.position.set(lx, 5.85, -5.2);
      this.group.add(pole, lamp);
    }

    this._addCrowdRow(-5.9, 0.05, 16, 20, ['#2c1f2e', '#d35400', '#00a8ff', '#e74c3c', '#f1c40f']);
  }

  _buildGymArena() {
    this.scene.background = new THREE.Color('#13141c');
    this.scene.fog = new THREE.Fog('#191b26', 16, 40);

    const hemi = new THREE.HemisphereLight('#d6e4ff', '#2c1518', 0.95);
    const key = new THREE.DirectionalLight('#ffffff', 1.7);
    key.position.set(0, 14, 10); key.castShadow = true;
    const redGlow = new THREE.PointLight('#ff2e2e', 30, 26);
    redGlow.position.set(0, 5.5, -4);
    this.group.add(hemi, key, redGlow);

    // Rubber gym mat floor
    const floorTex = makeCanvasGridTexture('#1c1f26', '#2e3340', '#ff2e2e');
    const floor = new THREE.Mesh(new THREE.BoxGeometry(30, 0.8, 12), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.65 }));
    floor.position.set(0, -0.4, 0); floor.receiveShadow = true;
    this.group.add(floor);
    this._addBoundMarkers('#ff2e2e');
    this._addForegroundApron('#12141a');

    // Back gym wall with LED strips & mirrors
    const wall = new THREE.Mesh(new THREE.BoxGeometry(26, 8, 0.8), new THREE.MeshStandardMaterial({ color: '#1b1d26', roughness: 0.9 }));
    wall.position.set(0, 4, -7.2);
    this.group.add(wall);

    const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(24, 0.22, 0.2), new THREE.MeshBasicMaterial({ color: '#ff2e2e' }));
    ledStrip.position.set(0, 5.8, -6.7);
    this.group.add(ledStrip);

    // Weight plates & mirror panels
    const mirrorMat = new THREE.MeshStandardMaterial({ color: '#455066', metalness: 0.85, roughness: 0.12 });
    const plateMat = new THREE.MeshStandardMaterial({ color: '#c01828', metalness: 0.4, roughness: 0.4 });
    for (let i = -3; i <= 3; i++) {
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.6, 0.1), mirrorMat);
      mirror.position.set(i * 3.1, 2.7, -6.75);
      this.group.add(mirror);

      // Rack dumbbells in foreground background
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.2, 16), plateMat);
      plate.rotation.x = Math.PI / 2;
      plate.position.set(i * 3.1, 0.75, -5.6);
      this.group.add(plate);
    }

    this._addCrowdRow(-5.9, 0.05, 14, 19, ['#c01828', '#2c3e50', '#ff5252', '#1e272e']);
  }

  _buildBiharStreet() {
    this.scene.background = new THREE.Color('#ff5e78');
    this.scene.fog = new THREE.Fog('#c44569', 18, 46);

    const hemi = new THREE.HemisphereLight('#fff0d1', '#6e1e3e', 1.25);
    const sun = new THREE.DirectionalLight('#ffefb0', 1.9);
    sun.position.set(-8, 15, 10); sun.castShadow = true;
    this.group.add(hemi, sun);

    const floorTex = makeCanvasGridTexture('#c98e5b', '#a1683c', '#ff2e88');
    const floor = new THREE.Mesh(new THREE.BoxGeometry(30, 0.8, 12), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.75 }));
    floor.position.set(0, -0.4, 0); floor.receiveShadow = true;
    this.group.add(floor);
    this._addBoundMarkers('#ff2e88');
    this._addForegroundApron('#5e3b22');

    // Festive stalls & saffron/pink banners
    const colors = ['#ff6f00', '#ff2e88', '#ffd32a', '#e60023'];
    for (let i = -3; i <= 3; i++) {
      const stall = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 3.0, 1.8),
        new THREE.MeshStandardMaterial({ color: colors[(i + 3) % colors.length], roughness: 0.78 })
      );
      stall.position.set(i * 3.3, 1.5, -7.2);
      this.group.add(stall);

      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 10), new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? '#ffd32a' : '#ff66c4' }));
      bulb.position.set(i * 3.0, 4.9 + (i % 2) * 0.4, -4.8);
      bulb.userData = { baseY: bulb.position.y, phase: i * 1.1 };
      this.group.add(bulb);
      this.spinners.push(bulb);
    }

    // Center festive medallion
    const med = new THREE.Mesh(new THREE.RingGeometry(2.0, 2.5, 36), new THREE.MeshBasicMaterial({ color: '#ff2e88', side: THREE.DoubleSide }));
    med.rotation.x = -Math.PI / 2; med.position.y = 0.015;
    this.group.add(med);

    this._addCrowdRow(-5.8, 0.05, 18, 21, ['#ff6f00', '#ff2e88', '#ffd32a', '#2980b9', '#e60023']);
  }

  _buildNeonBattlefield() {
    this.scene.background = new THREE.Color('#0c1026');
    this.scene.fog = new THREE.Fog('#12183a', 18, 48);

    const hemi = new THREE.HemisphereLight('#70c6ff', '#24143b', 1.15);
    const key = new THREE.DirectionalLight('#ffffff', 1.6);
    key.position.set(6, 16, 10); key.castShadow = true;
    const rimPink = new THREE.PointLight('#ff2e93', 28, 26); rimPink.position.set(-7, 5, -2);
    const rimCyan = new THREE.PointLight('#00f0ff', 28, 26); rimCyan.position.set(7, 5, -2);
    this.group.add(hemi, key, rimPink, rimCyan);

    const floorTex = makeCanvasGridTexture('#161c36', '#00f0ff', '#ff2e93');
    const floor = new THREE.Mesh(new THREE.BoxGeometry(30, 0.8, 12), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.25, metalness: 0.4 }));
    floor.position.set(0, -0.4, 0); floor.receiveShadow = true;
    this.group.add(floor);
    this._addBoundMarkers('#00f0ff');
    this._addForegroundApron('#0b0f22');

    const rail = new THREE.Mesh(new THREE.BoxGeometry(24, 0.14, 0.14), new THREE.MeshBasicMaterial({ color: '#00f0ff' }));
    rail.position.set(0, 1.35, -5.2);
    this.group.add(rail);

    for (let i = -7; i <= 7; i++) {
      const h = 5 + Math.abs(Math.sin(i * 1.7)) * 11;
      const b = new THREE.Mesh(new THREE.BoxGeometry(2.1, h, 2.5), new THREE.MeshStandardMaterial({ color: '#0d1228', roughness: 0.7 }));
      b.position.set(i * 2.5, h / 2 - 2, -11 - (Math.abs(i) % 3) * 2.4);
      this.group.add(b);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.18, 2.55), new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? '#ff2e93' : '#00f0ff' }));
      trim.position.set(b.position.x, b.position.y + h / 2 - 0.1, b.position.z);
      this.group.add(trim);
    }

    const holo = new THREE.Mesh(new THREE.OctahedronGeometry(1.5, 0), new THREE.MeshBasicMaterial({ color: '#ff2e93', wireframe: true }));
    holo.position.set(0, 5.8, -6.5);
    holo.userData = { baseY: 5.8, spin: true, phase: 0 };
    this.group.add(holo);
    this.spinners.push(holo);

    this._addCrowdRow(-6.1, 0.05, 16, 20, ['#1b2342', '#2f1a47', '#00a8ff', '#ff2e93', '#222b45']);
  }

  update(dt, hype = 0) {
    this.time += dt;
    const bounceBoost = 1 + hype * 2.2;
    for (const m of this.crowdMembers) {
      const d = m.userData;
      m.position.y = d.baseY + Math.abs(Math.sin(this.time * d.speed + d.phase)) * 0.22 * bounceBoost;
    }
    for (let i = 0; i < this.banners.length; i++) {
      this.banners[i].rotation.x = Math.sin(this.time * 2.6 + i) * 0.08;
    }
    for (const s of this.spinners) {
      s.position.y = s.userData.baseY + Math.sin(this.time * 2.2 + (s.userData.phase || 0)) * 0.25;
      if (s.userData.spin) s.rotation.y += dt * 1.1;
    }
  }
}
