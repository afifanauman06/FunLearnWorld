/* Tiny Fun World - the 3D magical round house home screen */
'use strict';
(function (T) {
  const V3 = THREE.Vector3;
  T.DOOR_UNLOCK = [0, 0, 0, 0, 0, 30, 45, 60, 75, 90];

  T.makeHouse = function () {
    const dark = T.isDark();
    const scene = new THREE.Scene();
    scene.background = T.gradTex(dark ? 0x101442 : 0x6fd0ff, dark ? 0x3a2b6e : 0xd6f4ff);
    scene.fog = new THREE.Fog(dark ? 0x2a2560 : 0xcdefff, 30, 70);
    const hemi = new THREE.HemisphereLight(dark ? 0x8f9cff : 0xffffff, dark ? 0x23305a : 0x8fcf7a, dark ? 0.55 : 0.68); scene.add(hemi);
    const sun = new THREE.DirectionalLight(dark ? 0xaab4ff : 0xfff3dc, dark ? 0.45 : 0.8);
    sun.position.set(8, 16, 10); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 60 }); sun.shadow.bias = -0.0006;
    scene.add(sun);
    const cam = new THREE.PerspectiveCamera(42, T.W / T.H, 0.1, 200);

    /* ground */
    const ground = T.mesh(new THREE.CircleGeometry(60, 64), T.mat(dark ? 0x2f6b4a : 0x7ed957, { rough: 1 }), 0, 0, 0, scene); ground.rotation.x = -Math.PI / 2; ground.castShadow = false;
    const lawn = T.mesh(new THREE.CircleGeometry(9, 64), T.mat(dark ? 0x3b8058 : 0x95e86a, { rough: 1 }), 0, 0.01, 0, scene); lawn.rotation.x = -Math.PI / 2; lawn.castShadow = false;
    // path stones toward camera
    for (let i = 0; i < 7; i++) { const s = T.mesh(new THREE.CylinderGeometry(0.55, 0.6, 0.12, 20), T.mat(dark ? 0xb9a98e : 0xfff0cf, { rough: 0.9 }), (i % 2 ? 0.25 : -0.25), 0.05, 5.6 + i * 1.25, scene); s.scale.z = 0.8; }

    /* decorations */
    const deco = new THREE.Group(); scene.add(deco);
    function tree(x, z, s, col) {
      const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); deco.add(g);
      T.mesh(new THREE.CylinderGeometry(0.22, 0.32, 1.6, 10), T.mat(0x9b6a3c, { rough: 0.9 }), 0, 0.8, 0, g);
      T.ball(1.1, col, 0, 2.3, 0, g); T.ball(0.75, col, 0.7, 1.9, 0.2, g); T.ball(0.7, col, -0.65, 2.0, -0.1, g);
      return g;
    }
    const treeCols = dark ? [0x2e8a5a, 0x3a9a6a, 0xb77ad0] : [0x3fbf5f, 0x5ad66f, 0xff9ccf];
    [[-9, -3, 1.3], [9.5, -2, 1.2], [-7, 6, 0.9], [8, 6.5, 1.0], [-12, 2, 1.5], [12.5, 3, 1.4], [-4, -10, 1.6], [5, -11, 1.7], [-14, -8, 1.8], [15, -7, 1.6]].forEach((p, i) => tree(p[0], p[1], p[2], treeCols[i % 3]));
    function mushroom(x, z, s) {
      const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); deco.add(g);
      T.mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.6, 12), T.mat(0xfff3e0), 0, 0.3, 0, g);
      const cap = T.ball(0.5, 0xff4b5c, 0, 0.62, 0, g, 1, 0.6, 1); cap.castShadow = true;
      [[0.2, 0.85, 0.3], [-0.25, 0.8, 0.2], [0, 0.9, -0.2], [0.35, 0.72, -0.15]].forEach(([a, b, c]) => T.ball(0.08, 0xffffff, a, b, c, g));
    }
    mushroom(-5.5, 3.5, 1); mushroom(6, 3, 0.8); mushroom(-6.2, 4.4, 0.6);
    const flowerCols = [0xff7eb9, 0xffd93d, 0xffffff, 0xa66cff, 0xff9a3c, 0x3fa7ff];
    for (let i = 0; i < 70; i++) {
      const a = Math.random() * Math.PI * 2, r = T.rand(5.3, 16); const x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (z > 4 && Math.abs(x) < 1.5) continue;
      const f = new THREE.Group(); f.position.set(x, 0, z); deco.add(f);
      T.mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 5), T.mat(0x3a9a3a), 0, 0.2, 0, f).castShadow = false;
      const c = flowerCols[i % flowerCols.length]; T.ball(0.13, c, 0, 0.42, 0, f, 1, 0.6, 1, dark ? { emissive: c, ei: 0.35 } : undefined).castShadow = false;
    }
    // clouds
    const clouds = [];
    for (let i = 0; i < 6; i++) {
      const g = new THREE.Group(); g.position.set(T.rand(-22, 22), T.rand(9, 14), T.rand(-25, -10));
      const cm = T.mat(dark ? 0x6a6aa8 : 0xffffff, { rough: 1 });
      [[0, 0, 1.4], [1.3, -0.2, 1.0], [-1.3, -0.2, 1.1], [0.6, 0.6, 0.9]].forEach(([a, b, r]) => { const m = T.ball(r, cm, a, b, 0, g); m.castShadow = false; });
      scene.add(g); clouds.push(g);
    }
    // sun or moon + stars
    let stars = null;
    if (dark) {
      T.ball(1.6, T.basic(0xfff3c4), -14, 17, -35, scene).castShadow = false;
      const pts = []; for (let i = 0; i < 300; i++) { const a = Math.random() * Math.PI * 2, e = T.rand(0.15, 1.2); pts.push(Math.cos(a) * 60 * Math.cos(e), 60 * Math.sin(e), Math.sin(a) * 60 * Math.cos(e) - 10); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
      stars = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 0.35, transparent: true, opacity: 0.9, fog: false })); scene.add(stars);
      // fireflies
      for (let i = 0; i < 20; i++) { const ff = T.ball(0.06, T.basic(0xfff59a), T.rand(-10, 10), T.rand(0.6, 3), T.rand(-6, 8), scene); ff.castShadow = false; ff.userData.ff = Math.random() * 10; clouds.push(ff); }
    } else {
      const s = T.ball(2.0, T.basic(0xfff1a8), 16, 18, -40, scene); s.castShadow = false;
    }

    /* the house */
    const house = new THREE.Group(); scene.add(house);
    const R = 4.0, DOORS = T.GAMES.length;
    T.mesh(new THREE.CylinderGeometry(R + 0.7, R + 0.9, 0.4, 64), T.mat(dark ? 0xc9b8a0 : 0xffe9c2, { rough: 0.9 }), 0, 0.2, 0, house);
    T.mesh(new THREE.CylinderGeometry(R, R, 4.6, 64), T.mat(dark ? 0xe9d6f0 : 0xfff1f7, { rough: 0.85 }), 0, 2.7, 0, house);
    const trim = T.mesh(new THREE.TorusGeometry(R + 0.02, 0.16, 12, 64), T.mat(0xffc93c, { rough: 0.4 }), 0, 5.0, 0, house); trim.rotation.x = Math.PI / 2;
    // upper floor
    T.mesh(new THREE.CylinderGeometry(R - 0.6, R - 0.3, 2.2, 48), T.mat(dark ? 0xc9e6ff : 0xd9f1ff, { rough: 0.85 }), 0, 6.1, 0, house);
    const winMat = T.mat(dark ? 0xffe08a : 0x8fd8ff, { rough: 0.2, emissive: dark ? 0xffc04d : 0x000000, ei: dark ? 0.9 : 0 });
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2 + 0.2; const w = T.mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 24), winMat, Math.sin(a) * (R - 0.42), 6.15, Math.cos(a) * (R - 0.42), house);
      w.rotation.set(Math.PI / 2, 0, -a); w.rotation.order = 'YXZ'; w.rotation.set(Math.PI / 2, a, 0);
      const fr = T.mesh(new THREE.TorusGeometry(0.44, 0.07, 8, 24), T.mat(0xffffff), Math.sin(a) * (R - 0.36), 6.15, Math.cos(a) * (R - 0.36), house); fr.rotation.y = a;
    }
    // curved roof (lathe)
    const prof = []; for (let i = 0; i <= 20; i++) { const k = i / 20; prof.push(new THREE.Vector2((R + 0.3) * Math.pow(1 - k, 1.6) + 0.02, k * 4.2)); }
    const roof = T.mesh(new THREE.LatheGeometry(prof, 48), T.mat(0xff5c8a, { rough: 0.55, side: THREE.DoubleSide }), 0, 7.15, 0, house);
    const roofBand = T.mesh(new THREE.TorusGeometry(R + 0.25, 0.14, 10, 48), T.mat(0xa66cff), 0, 7.2, 0, house); roofBand.rotation.x = Math.PI / 2;
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; T.ball(0.12, [0xffd93d, 0x4cd964, 0x3fa7ff, 0xff9a3c][i % 4], Math.sin(a) * (R + 0.3), 7.0, Math.cos(a) * (R + 0.3), house, 1, 1, 1, { emissive: dark ? 0xffffff : 0, ei: 0.3 }); }
    const topStar = new THREE.Mesh(new THREE.ExtrudeGeometry(starShape(0.55, 0.24), { depth: 0.18, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }), T.mat(0xffd93d, { emissive: 0xffb000, ei: dark ? 0.8 : 0.25, rough: 0.3 }));
    topStar.position.set(0, 11.9, 0); topStar.castShadow = true; house.add(topStar);
    roof.castShadow = true;

    function starShape(Ro, Ri) { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? Ri : Ro; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? s.lineTo(x, y) : s.moveTo(x, y); } s.closePath(); return s; }
    T.starShape = starShape;
    function archShape(w, h) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, 0, Math.PI, false); s.lineTo(-w / 2, 0); return s; }

    const doors = [];
    const DW = 1.45, DH = 2.5;
    const frameGeo = new THREE.ExtrudeGeometry(archShape(DW + 0.34, DH + 0.2), { depth: 0.1, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 });
    const leafGeo = new THREE.ExtrudeGeometry(archShape(DW, DH), { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 });
    leafGeo.translate(DW / 2, 0, 0); // hinge on the left edge
    const glowGeo = new THREE.ShapeGeometry(archShape(DW, DH));
    T.GAMES.forEach((g, i) => {
      const a = i / DOORS * Math.PI * 2;
      const grp = new THREE.Group(); grp.position.set(Math.sin(a) * (R - 0.02), 0.4, Math.cos(a) * (R - 0.02)); grp.rotation.y = a; house.add(grp);
      grp.userData = { tag: 'door', index: i };
      const fr = T.mesh(frameGeo, T.mat(0xffffff, { rough: 0.5 }), 0, -0.05, 0.02, grp);
      const glow = new THREE.Mesh(glowGeo, T.basic(new THREE.Color(g.color).lerp(new THREE.Color(0xffffff), 0.55))); glow.position.z = 0.16; grp.add(glow);
      const hinge = new THREE.Group(); hinge.position.set(-DW / 2, 0, 0.17); grp.add(hinge);
      const leaf = T.mesh(leafGeo, T.mat(g.color, { rough: 0.45 }), 0, 0, 0, hinge);
      T.ball(0.09, T.mat(0xffd34d, { rough: 0.2, metal: 0.5 }), DW - 0.25, 1.1, 0.2, hinge);
      // porthole on door with icon
      const plaque = new THREE.Mesh(new THREE.CircleGeometry(0.42, 32), T.basic(0xffffff, { map: T.iconTex(g.icon, '#ffffff', T.css(g.color)) })); plaque.position.set(DW / 2, 1.55, 0.18); hinge.add(plaque);
      // sign above door
      const sign = T.mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.1, 32), T.mat(g.color), 0, DH + 0.75, 0.25, grp);
      sign.rotation.x = Math.PI / 2;
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.44, 32), T.basic(0xffffff, { map: T.iconTex(g.icon, '#fffaf0') })); face.rotation.x = -Math.PI / 2; face.position.y = 0.055; sign.add(face);
      // lock
      const lock = new THREE.Group(); lock.position.set(0, 1.0, 0.55); grp.add(lock);
      T.mesh(T.rbox(0.7, 0.6, 0.3, 0.08), T.mat(0xffcc33, { rough: 0.3, metal: 0.3 }), 0, 0, 0, lock);
      const sh = T.mesh(new THREE.TorusGeometry(0.22, 0.07, 10, 20, Math.PI), T.mat(0xc0c8d8, { metal: 0.6, rough: 0.3 }), 0, 0.3, 0, lock);
      T.ball(0.07, 0x3b2b4f, 0, 0, 0.16, lock);
      const req = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.textTex('★' + T.DOOR_UNLOCK[i], { size: 90, w: 256, h: 128, color: '#ff9a00' }) }));
      req.scale.set(1.2, 0.6, 1); req.position.set(0, -0.75, 0.1); lock.add(req);
      doors.push({ grp, hinge, leaf, lock, sign, i, game: g });
    });

    /* balloons floating by the house */
    const floaters = [];
    [[-5.2, 4.5, 2.8, 0xff4b5c], [-5.8, 5.2, 2.2, 0xffd93d], [5.4, 4.8, 2.6, 0x3fa7ff], [6.0, 5.6, 1.6, 0xa66cff]].forEach(([x, y, z, c]) => {
      const b = new THREE.Group(); b.position.set(x, y, z); scene.add(b);
      T.ball(0.55, c, 0, 0, 0, b, 1, 1.2, 1, { rough: 0.25 });
      T.ball(0.12, T.basic(0xffffff, { transparent: true, opacity: 0.6 }), -0.2, 0.25, 0.4, b).castShadow = false;
      T.mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.8, 4), T.mat(0xffffff), 0, -1.55, 0, b);
      b.userData = { tag: 'balloon', y0: y, ph: Math.random() * 6 }; floaters.push(b);
    });

    /* state */
    let rot = 0, vel = 0, target = 0, dragging = false, lastX = 0, downX = 0, downY = 0, moved = 0, sel = 0, opening = null;
    const step = Math.PI * 2 / DOORS;
    const camPos = new V3(), camLook = new V3(0, 2.6, 0), look = new V3();
    let camT = 0;
    function frame() {
      cam.aspect = T.W / T.H; cam.updateProjectionMatrix();
      const t = Math.tan(cam.fov * Math.PI / 360); const w = 11.5, h = 13;
      const d = Math.max(h / 2 / t, w / 2 / (t * cam.aspect));
      camPos.set(0, 4.2 + d * 0.12, d + 1.5); camLook.set(0, T.portrait() ? 4.2 : 4.4, 0);
      if (!opening) { cam.position.copy(camPos); look.copy(camLook); cam.lookAt(look); }
    }
    frame();
    function unlocked(i) { return T.S.unlockAll || T.S.stars >= T.DOOR_UNLOCK[i]; }
    function refreshLocks() { doors.forEach((d) => { d.lock.visible = !unlocked(d.i); }); }
    refreshLocks();
    function selIndex() { return ((Math.round(-target / step) % DOORS) + DOORS) % DOORS; }
    function announce() { const d = doors[sel]; T.say(d.game.name + (unlocked(sel) ? '!' : ' is locked. Collect more stars to open it!')); }
    function goTo(i, speak = true) {
      let cur = -target / step; let diff = ((i - cur) % DOORS + DOORS) % DOORS; if (diff > DOORS / 2) diff -= DOORS;
      target = -(cur + diff) * step; sel = i; if (speak) announce(); T.sfx('whoosh');
      if (T.onHouseSel) T.onHouseSel(sel);
    }
    function openDoor(i) {
      const d = doors[i];
      if (!unlocked(i)) { T.wiggle(d.lock); T.sfx('oops'); T.say('This door is locked. Collect more stars to open it!'); T.bunny.play('think', 1.5); return; }
      opening = { i, t: 0 }; T.sfx('door'); T.bunny.play('cheer', 1.4);
      T.say(d.game.name + '! Let\'s go!');
      T.tween(d.hinge.rotation, { y: -1.9 }, 0.8, 'outBack');
      const from = cam.position.clone(), fl = look.clone();
      const o = { k: 0 };
      T.tween(o, { k: 1 }, 1.3, 'inOut', () => { if (T.onOpenGame) T.onOpenGame(i); }, 0.35);
      opening.anim = () => { cam.position.lerpVectors(from, new V3(0, 2.1, R + 2.6), o.k); look.lerpVectors(fl, new V3(0, 1.7, R), o.k); cam.lookAt(look); };
    }
    const api = {
      scene, cam,
      resize: frame,
      refreshLocks,
      get sel() { return sel; },
      goTo, openDoor, doors, house, unlocked,
      spin(dir) { goTo(((sel + dir) % DOORS + DOORS) % DOORS); },
      resetDoor() { doors.forEach((d) => { d.hinge.rotation.y = 0; }); opening = null; frame(); },
      down(p) { dragging = true; lastX = p.x; downX = p.x; downY = p.y; moved = 0; vel = 0; },
      move(p) { if (!dragging || opening) return; const dx = p.x - lastX; lastX = p.x; moved += Math.abs(dx); if (moved > 8) { target += dx * 0.006; rot = target; vel = dx * 0.006; } },
      up(p) {
        if (!dragging) return; dragging = false; if (opening) return;
        if (moved <= 8) {
          const h = T.pick(p, cam, [house, ...floaters]);
          const bt = h && T.tagged(h.object, 'balloon');
          if (bt) { T.sfx('pop'); T.burst(scene, bt.position, [0xff4b5c, 0xffd93d, 0x3fa7ff], 14); bt.visible = false; T.after(4, () => { bt.visible = true; T.popIn(bt); }); return; }
          const d = h && T.tagged(h.object, 'door');
          if (d) { const i = d.userData.index; if (i === sel) openDoor(i); else goTo(i); }
          return;
        }
        // fling snap
        let idx = Math.round(-(target + vel * 6) / step);
        target = -idx * step; sel = selIndex(); announce(); if (T.onHouseSel) T.onHouseSel(sel);
      },
      update(dt, t) {
        if (!dragging) rot += (target - rot) * Math.min(1, dt * 7); else rot = target;
        house.rotation.y = rot;
        topStar.rotation.y = t * 1.2;
        doors.forEach((d) => { const front = d.i === sel && !opening; const s = front ? 1 + Math.sin(t * 4) * 0.04 : 1; d.sign.scale.set(s, 1, s); d.lock.rotation.z = Math.sin(t * 2 + d.i) * 0.05; });
        clouds.forEach((c, i) => { if (c.userData.ff != null) { c.position.y += Math.sin(t * 2 + c.userData.ff) * 0.004; c.position.x += Math.cos(t * 0.7 + c.userData.ff) * 0.006; c.material.opacity = 1; c.scale.setScalar(0.06 * (0.6 + Math.abs(Math.sin(t * 3 + c.userData.ff)))); } else { c.position.x += dt * 0.35 * (1 + i * 0.1); if (c.position.x > 28) c.position.x = -28; } });
        floaters.forEach((b) => { b.position.y = b.userData.y0 + Math.sin(t * 1.4 + b.userData.ph) * 0.3; b.rotation.z = Math.sin(t + b.userData.ph) * 0.1; });
        if (stars) stars.material.opacity = 0.7 + Math.sin(t * 2) * 0.2;
        if (opening && opening.anim) opening.anim();
      }
    };
    goTo(0, false);
    return api;
  };
})(window.TFW);
