/* Tiny Fun World - mini-games 1-5: Balloon Pop, Animal Sounds, Car Racing, Memory Match, Shape Builder */
'use strict';
(function (T) {
  const V3 = THREE.Vector3;
  T.GAMES = [];
  const reg = (g) => T.GAMES.push(g);

  /* shared drag helper: items are scene-level objects tagged with userData.tag */
  T.drag = (getCam, planeY, o) => {
    let held = null, sx = 0, sy = 0, moved = 0; const off = new V3(); const plane = new THREE.Plane(new V3(0, 1, 0), -planeY);
    return {
      get held() { return held; },
      down(p) {
        const h = T.pick(p, getCam(), o.items()); if (!h) return false;
        const it = T.tagged(h.object, o.tag); if (!it || it.userData.locked) return false;
        held = o.grab ? o.grab(it) : it; if (!held) return false;
        sx = p.x; sy = p.y; moved = 0;
        off.set(0, 0, 0); // held items sit right under the finger
        T.killTweens(held.position); return true;
      },
      move(p) {
        if (!held) return; moved = Math.max(moved, Math.hypot(p.x - sx, p.y - sy));
        if (moved < 8 && !o.instant) return;
        const pt = T.rayPlane(p, getCam(), plane);
        if (pt) { held.position.x = pt.x + off.x; held.position.z = pt.z + off.z; held.position.y = T.lerp(held.position.y, o.liftY == null ? planeY : o.liftY, 0.35); }
      },
      up(p) { if (!held) return; const it = held; held = null; if (moved < 8) o.tap ? o.tap(it) : o.drop(it, true); else o.drop(it, false); }
    };
  };

  /* simple scenic helpers */
  function hills(scene, dark, z = -14) {
    const cols = dark ? [0x2c6a4c, 0x377a57, 0x245c42] : [0x7ed957, 0x95e86a, 0x62c94a];
    [[-10, -7, z, 11], [8, -8, z - 2, 13], [0, -10, z - 6, 14], [18, -9, z + 1, 10], [-20, -8, z - 1, 11]].forEach(([x, y, zz, r], i) => { const m = T.ball(r, T.mat(cols[i % 3], { rough: 1 }), x, y, zz, scene); m.castShadow = false; });
  }
  function cloudsBg(scene, dark, n = 5, y = 9, z = -18) {
    const cs = []; const m = T.mat(dark ? 0x5c5ca0 : 0xffffff, { rough: 1 });
    for (let i = 0; i < n; i++) { const g = new THREE.Group(); g.position.set(T.rand(-16, 16), y + T.rand(-1.5, 2.5), z + T.rand(-4, 2)); [[0, 0, 1.2], [1.1, -0.2, 0.9], [-1.1, -0.2, 0.95]].forEach(([a, b, r]) => { T.ball(r, m, a, b, 0, g).castShadow = false; }); scene.add(g); cs.push(g); }
    return cs;
  }
  function floor(scene, color, size = 80) { const f = T.mesh(new THREE.PlaneGeometry(size, size), T.mat(color, { rough: 1 }), 0, 0, 0, scene); f.rotation.x = -Math.PI / 2; f.castShadow = false; return f; }
  T.hills = hills; T.cloudsBg = cloudsBg; T.floor = floor;
  function eyes(parent, x, y, z, r = 0.12) {
    [-1, 1].forEach((s) => { T.ball(r, 0x2a2140, s * x, y, z, parent, 1, 1.15, 0.7, { rough: 0.25 }); T.ball(r * 0.35, 0xffffff, s * x + r * 0.3, y + r * 0.4, z + r * 0.6, parent); });
  }
  T.eyes = eyes;
  const tri = (w, h) => { const s = new THREE.Shape(); s.moveTo(0, h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(-w / 2, -h / 2); s.closePath(); return s; };

  /* ================= 1. BALLOON POP ================= */
  reg({ id: 'balloon', name: 'Balloon Pop', icon: 'balloon', color: 0xff5a6e, learn: 'Colours and numbers',
    create(ctx) {
      const { scene, cam, dark } = T.stage({ top: 0x6ccfff, bot: 0xdff6ff, nTop: 0x10163f, nBot: 0x433783 });
      hills(scene, dark, -26); const cl = cloudsBg(scene, dark, 6, 11, -22);
      const L = ctx.level, goalN = [10, 6, 10][L - 1];
      let count = 0, next = 1, spawnT = 0, finished = false, d = 10, halfW = 4, top = 10, bottom = 0, lastSay = 0;
      const balloons = [];
      const target = L === 2 ? T.pickOne(T.COLORS) : null;
      if (L === 2) ctx.goal({ color: T.css(target.hex) }); if (L === 3) ctx.goal({ text: '1' });
      function resize() { d = T.fit(cam, new V3(0, 5, 0), 9, 11.5, 0); const t = Math.tan(cam.fov * Math.PI / 360); halfW = t * d * cam.aspect; top = 5 + t * d; bottom = 5 - t * d; }
      resize();
      function spawn() {
        if (balloons.length >= 8) return;
        let col = T.pickOne(T.COLORS), num = 0;
        if (L === 2) col = Math.random() < 0.5 ? target : T.pickOne(T.COLORS.filter((c) => c !== target));
        if (L === 3) {
          const onScreen = balloons.map((b) => b.userData.num);
          const opts = []; for (let n = next; n <= Math.min(goalN, next + 3); n++) if (onScreen.indexOf(n) < 0) opts.push(n);
          if (!opts.length) return; num = onScreen.indexOf(next) < 0 ? next : T.pickOne(opts);
        }
        const b = new THREE.Group(); b.userData = { tag: 'balloon', color: col, num, sp: T.rand(1.0, 1.5) + L * 0.12, ph: Math.random() * 6 };
        const m = T.mat(col.hex, { rough: 0.22, emissive: col.hex, ei: dark ? 0.15 : 0.04 });
        T.ball(0.78, m, 0, 0, 0, b, 1, 1.18, 1);
        T.ball(0.16, T.basic(0xffffff, { transparent: true, opacity: 0.55 }), -0.3, 0.4, 0.6, b, 1, 1.5, 1).castShadow = false;
        T.mesh(T.geo('knot', () => new THREE.ConeGeometry(0.14, 0.22, 12)), m, 0, -0.98, 0, b);
        T.mesh(T.geo('str', () => new THREE.CylinderGeometry(0.012, 0.012, 1.6, 4)), T.mat(0xffffff), 0, -1.85, 0, b);
        if (num) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.textTex(String(num), { color: '#ffffff', strokeColor: '#3b2b4f', stroke: 18, size: 160 }) })); s.scale.set(1.15, 1.15, 1); s.position.z = 0.85; b.add(s); }
        b.position.set(T.rand(-halfW + 1, halfW - 1), bottom - 2, T.rand(-0.5, 0.5));
        scene.add(b); balloons.push(b);
      }
      function remove(b) { scene.remove(b); balloons.splice(balloons.indexOf(b), 1); }
      function pop(b) { T.sfx('pop'); T.burst(scene, b.position, [b.userData.color.hex, 0xffffff], 18, 0.12, 5); remove(b); }
      function speak(txt, force) { const now = performance.now(); if (force || now - lastSay > 1500) { T.say(txt); lastSay = now; } }
      for (let i = 0; i < 3; i++) { spawn(); balloons[balloons.length - 1] && (balloons[balloons.length - 1].position.y = bottom + 2 + i * 2.5); }
      return {
        scene, cam, resize,
        instruct() { T.say(L === 1 ? 'Pop the balloons! Tap, tap, tap!' : L === 2 ? 'Pop the ' + target.name + ' balloons!' : 'Pop the balloons in order. Start with number one!'); },
        update(dt, t) {
          cl.forEach((c, i) => { c.position.x += dt * 0.3; if (c.position.x > 20) c.position.x = -20; });
          if (!finished) { spawnT -= dt; if (spawnT <= 0) { spawn(); spawnT = [1.0, 0.85, 0.8][L - 1]; } }
          for (const b of balloons.slice()) { b.position.y += b.userData.sp * dt; b.position.x += Math.sin(t * 1.3 + b.userData.ph) * dt * 0.3; b.rotation.z = Math.sin(t * 1.7 + b.userData.ph) * 0.12; if (b.position.y > top + 2.5) remove(b); }
        },
        down(p) {
          if (finished) return; const h = T.pick(p, cam, balloons); const b = h && T.tagged(h.object, 'balloon'); if (!b) return;
          const col = b.userData.color;
          if (L === 1) { pop(b); count++; speak(col.name[0].toUpperCase() + col.name.slice(1) + '!'); }
          else if (L === 2) { if (col === target) { pop(b); count++; speak(String(count) + '!', true); } else { T.wiggle(b); T.sfx('boing'); speak('Oops! Find the ' + target.name + ' balloons!'); return; } }
          else { if (b.userData.num === next) { pop(b); speak(String(next) + '!', true); next++; count = next - 1; if (count < goalN) ctx.goal({ text: String(next) }); } else { T.wiggle(b); T.sfx('boing'); speak('Find number ' + next + '!'); return; } }
          ctx.progress(count, goalN);
          if (count >= goalN) { finished = true; ctx.goal(null); balloons.slice().forEach((bb, i) => T.after(0.12 * i + 0.3, () => { if (balloons.indexOf(bb) >= 0) pop(bb); })); T.after(1.0, () => ctx.done()); }
        },
        move() {}, up() {},
        debug: { targets: () => balloons.filter((b) => b.position.y > bottom + 1 && b.position.y < top - 1 && (L === 1 || (L === 2 && b.userData.color === target) || (L === 3 && b.userData.num === next))) }
      };
    } });

  /* ================= 2. ANIMAL SOUNDS ================= */
  const ANIMALS = {
    cow: { word: 'moo', name: 'cow' }, pig: { word: 'oink', name: 'pig' }, sheep: { word: 'baa', name: 'sheep' }, duck: { word: 'quack', name: 'duck' },
    cat: { word: 'meow', name: 'cat' }, dog: { word: 'woof', name: 'dog' }, frog: { word: 'ribbit', name: 'frog' }, lion: { word: 'roar', name: 'lion' }
  };
  T.ANIMALS = ANIMALS;
  function makeAnimal(kind) {
    const g = new THREE.Group(); g.userData = { tag: 'animal', kind };
    const C = { cow: [0xffffff, 0xffc9d6], pig: [0xffb3c8, 0xff8fae], sheep: [0xf8f8f8, 0x55556a], duck: [0xffd93d, 0xff9a3c], cat: [0xffa64d, 0xfff0dc], dog: [0xc68a4e, 0xf4d3a6], frog: [0x5fd35f, 0xc8f5a8], lion: [0xffc24d, 0xe0761a] }[kind];
    const main = T.mat(C[0], { rough: 0.75 }), sec = T.mat(C[1], { rough: 0.7 }), dk = T.mat(0x2a2140, { rough: 0.3 });
    const head = new THREE.Group(); head.position.y = kind === 'frog' ? 1.35 : 1.75; g.add(head);
    if (kind === 'sheep') { [[0, 0.8, 0, 0.6], [0.45, 0.75, 0.1, 0.42], [-0.45, 0.75, 0.1, 0.42], [0.25, 1.15, 0, 0.42], [-0.25, 1.15, 0, 0.42], [0, 0.55, 0.3, 0.45], [0.3, 0.5, -0.2, 0.4], [-0.3, 0.5, -0.2, 0.4]].forEach(([x, y, z, r]) => T.ball(r, main, x, y, z, g)); }
    else if (kind === 'duck') { T.ball(0.7, main, 0, 0.75, 0, g, 1, 0.9, 1.05); [-1, 1].forEach((s) => T.ball(0.32, main, s * 0.66, 0.85, -0.05, g, 0.5, 1, 1.2)); [-1, 1].forEach((s) => T.ball(0.22, sec, s * 0.28, 0.08, 0.3, g, 1.2, 0.35, 1.5)); }
    else if (kind === 'frog') { T.ball(0.7, main, 0, 0.6, 0, g, 1.15, 0.8, 1); T.ball(0.45, sec, 0, 0.55, 0.35, g, 1, 0.9, 0.6); [-1, 1].forEach((s) => T.ball(0.28, main, s * 0.62, 0.18, 0.35, g, 1.2, 0.5, 1.4)); }
    else { T.ball(0.7, main, 0, 0.82, 0, g, 1, 0.95, 0.9); T.ball(0.45, sec, 0, 0.78, 0.35, g, 0.9, 0.95, 0.6); [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => T.mesh(T.geo('leg', () => new THREE.CylinderGeometry(0.15, 0.17, 0.4, 12)), kind === 'cow' ? T.mat(0xffffff) : main, sx * 0.35, 0.2, sz * 0.28, g))); }
    // head shapes
    if (kind === 'frog') { T.ball(0.62, main, 0, 0, 0, head, 1.35, 0.78, 1); [-1, 1].forEach((s) => { T.ball(0.24, 0xffffff, s * 0.38, 0.42, 0.2, head); T.ball(0.12, 0x2a2140, s * 0.38, 0.45, 0.4, head); T.ball(0.04, 0xffffff, s * 0.38 + 0.04, 0.5, 0.5, head); }); const mo = T.mesh(new THREE.TorusGeometry(0.4, 0.035, 8, 24, Math.PI), dk, 0, 0.0, 0.55, head); mo.rotation.z = Math.PI; T.ball(0.1, 0xff8fbf, -0.55, -0.05, 0.42, head, 1.2, 0.6, 0.5); T.ball(0.1, 0xff8fbf, 0.55, -0.05, 0.42, head, 1.2, 0.6, 0.5); }
    else {
      const hm = kind === 'sheep' ? sec : main; T.ball(kind === 'sheep' ? 0.5 : 0.62, hm, 0, 0, 0, head, 1.08, 1, 0.98);
      eyes(head, kind === 'sheep' ? 0.2 : 0.24, 0.12, kind === 'sheep' ? 0.42 : 0.52, kind === 'sheep' ? 0.1 : 0.12);
      if (kind !== 'duck') { const mo = T.mesh(T.geo('smile', () => new THREE.TorusGeometry(0.1, 0.025, 6, 16, Math.PI)), dk, 0, kind === 'sheep' ? -0.24 : -0.27, kind === 'sheep' ? 0.45 : 0.62, head); mo.rotation.z = Math.PI; }
      [-1, 1].forEach((s) => T.ball(0.09, 0xff8fbf, s * 0.42, -0.12, 0.45, head, 1.2, 0.7, 0.5, { transparent: true, opacity: 0.6 }));
    }
    if (kind === 'cow') {
      T.ball(0.3, sec, 0, -0.2, 0.48, head, 1.4, 0.8, 0.7); [-1, 1].forEach((s) => { T.ball(0.045, dk, s * 0.12, -0.17, 0.7, head); T.mesh(T.geo('horn', () => new THREE.ConeGeometry(0.08, 0.3, 10)), T.mat(0xfff1c9), s * 0.32, 0.55, 0, head).rotation.z = -s * 0.4; const e = T.ball(0.2, main, s * 0.66, 0.22, 0, head, 1.5, 0.6, 0.5); e.rotation.z = s * 0.4; });
      [[0.42, 1.0, 0.45, 0.17], [-0.48, 0.72, 0.42, 0.14], [0.5, 0.55, 0.38, 0.11]].forEach(([x, y, z, r]) => T.ball(r, dk, x, y, z, g, 1, 1, 0.35)); [[-0.34, 0.32, 0.44, 0.13], [0.4, 0.22, 0.4, 0.09]].forEach(([x, y, z, r]) => T.ball(r, dk, x, y, z, head, 1, 1, 0.35));
    } else if (kind === 'pig') {
      const sn = T.mesh(T.geo('snout', () => new THREE.CylinderGeometry(0.2, 0.22, 0.2, 20)), sec, 0, -0.12, 0.6, head); sn.rotation.x = Math.PI / 2;
      [-1, 1].forEach((s) => { T.ball(0.04, 0x8a3d55, s * 0.08, -0.12, 0.71, head); const e = T.mesh(T.geo('pear', () => new THREE.ConeGeometry(0.17, 0.3, 12)), main, s * 0.36, 0.5, 0.05, head); e.rotation.set(0.5, 0, -s * 0.3); });
    } else if (kind === 'sheep') {
      [[0, 0.42, 0, 0.2], [0.18, 0.36, 0.05, 0.16], [-0.18, 0.36, 0.05, 0.16]].forEach(([x, y, z, r]) => T.ball(r, main, x, y, z, head));
      [-1, 1].forEach((s) => { const e = T.ball(0.16, sec, s * 0.55, 0.05, 0, head, 1.5, 0.55, 0.5); e.rotation.z = -s * 0.3; });
    } else if (kind === 'duck') {
      T.ball(0.24, sec, 0, -0.12, 0.6, head, 1.4, 0.45, 1.0);
    } else if (kind === 'cat') {
      T.ball(0.24, sec, 0, -0.18, 0.5, head, 1.4, 0.85, 0.7); T.ball(0.06, 0xff6f9f, 0, -0.08, 0.66, head);
      [-1, 1].forEach((s) => { const e = T.mesh(T.geo('cear', () => new THREE.ConeGeometry(0.2, 0.36, 4)), main, s * 0.36, 0.56, 0, head); e.rotation.z = -s * 0.3; for (let i = 0; i < 2; i++) { const w = T.mesh(T.geo('wh', () => new THREE.CylinderGeometry(0.008, 0.008, 0.45, 4)), dk, s * 0.34, -0.15 - i * 0.07, 0.6, head); w.rotation.z = Math.PI / 2 + s * (0.1 - i * 0.2); } });
      const tl = T.mesh(new THREE.TorusGeometry(0.4, 0.07, 8, 20, Math.PI * 1.1), main, 0.55, 0.85, -0.5, g); tl.rotation.y = Math.PI / 2;
    } else if (kind === 'dog') {
      T.ball(0.26, sec, 0, -0.18, 0.5, head, 1.3, 0.85, 0.75); T.ball(0.09, dk, 0, -0.08, 0.7, head, 1.3, 0.9, 1);
      T.ball(0.08, 0xff6f9f, 0, -0.38, 0.62, head, 1, 1.4, 0.5);
      [-1, 1].forEach((s) => { const e = T.ball(0.2, T.mat(0x8a5a2e), s * 0.62, -0.05, -0.05, head, 0.7, 1.6, 0.5); e.rotation.z = s * 0.25; });
    } else if (kind === 'lion') {
      for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; T.ball(0.26, sec, Math.cos(a) * 0.66, Math.sin(a) * 0.62, -0.12, head); }
      T.ball(0.25, T.mat(0xfff0cc), 0, -0.2, 0.5, head, 1.35, 0.85, 0.7); T.ball(0.08, 0x8a3d55, 0, -0.1, 0.7, head, 1.3, 0.9, 1);
      [-1, 1].forEach((s) => T.ball(0.14, main, s * 0.42, 0.5, 0.1, head));
    }
    g.userData.head = head;
    T.shadowy(g); g.traverse((o) => { if (!o.isMesh) return; if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); if (o.geometry.boundingSphere.radius * Math.max(o.scale.x, o.scale.y, o.scale.z) < 0.3 || o.parent === head) o.castShadow = false; });
    return g;
  }
  T.makeAnimal = makeAnimal;

  reg({ id: 'animals', name: 'Animal Sounds', icon: 'paw', color: 0xffa23a, learn: 'Animals and listening',
    create(ctx) {
      const { scene, cam, dark } = T.stage({ top: 0x8fdcff, bot: 0xeafaff, nTop: 0x141a4a, nBot: 0x3b3a7a });
      floor(scene, dark ? 0x2f6b4a : 0x8be26a); hills(scene, dark, -18); cloudsBg(scene, dark, 4, 8, -20);
      // barn
      const barn = new THREE.Group(); barn.position.set(-4.5, 0, -8); scene.add(barn);
      T.mesh(new THREE.BoxGeometry(4, 3, 3), T.mat(0xe0453a, { rough: 0.8 }), 0, 1.5, 0, barn);
      const rf = T.mesh(new THREE.CylinderGeometry(2.4, 2.4, 3.2, 3), T.mat(0x8a4b3a), 0, 3.5, 0, barn); rf.rotation.set(Math.PI / 2, 0, Math.PI / 2); rf.scale.set(0.6, 1, 1);
      T.mesh(new THREE.BoxGeometry(1.6, 2, 0.1), T.mat(0xffffff), 0, 1, 1.52, barn);
      const fence = new THREE.Group(); fence.position.z = -4; scene.add(fence);
      for (let i = -9; i <= 9; i++) T.mesh(T.geo('post', () => new THREE.BoxGeometry(0.2, 1.2, 0.2)), T.mat(0xfff3e0), i * 1.2, 0.6, 0, fence);
      [0.4, 0.9].forEach((y) => T.mesh(new THREE.BoxGeometry(22, 0.14, 0.1), T.mat(0xfff3e0), 0, y, 0, fence));
      const L = ctx.level, k = [2, 3, 4][L - 1], Q = 5;
      let q = 0, answer = null, shown = [], busy = true, order = T.shuffle(Object.keys(ANIMALS)), lastSay = 0;
      let box = { w: 6, h: 3, z: 0 };
      function layout() {
        const n = shown.length, por = T.portrait() && n > 2, cols = por ? 2 : n, rows = Math.ceil(n / cols);
        shown.forEach((a, i) => { const c = i % cols, r = Math.floor(i / cols); a.position.set((c - (cols - 1) / 2) * 2.6, 0, (r - (rows - 1) / 2) * -3.1); a.userData.baseY = 0; });
        box = { w: cols * 2.6 + 1.6, h: 4.4 + (rows - 1) * 2.6, rows };
      }
      function resize() { layout(); T.fit(cam, new V3(0, box.rows > 1 ? 1.2 : 1.3, box.rows > 1 ? -0.2 : 0), box.w, box.h, box.rows > 1 ? 0.85 : 0.28); }
      function hear(kind, then) { T.bunny.play('listen', 2.6); if (!T.animalSound(kind, then && (() => T.after(0.35, then)))) { T.duck(2.8, 0.05); T.sfx(kind); if (then) T.after(2.4, then); } }
      function ask() { const a = ANIMALS[answer], q = answer; hear(answer, () => { if (answer === q && listenBtn.isConnected) T.say('Who says ' + a.word + '?'); }); listenBtn.classList.add('ring'); setTimeout(() => listenBtn.classList.remove('ring'), 2300); }
      const listenBtn = document.createElement('button'); listenBtn.className = 'btn listen'; listenBtn.setAttribute('aria-label', 'Hear the animal again');
      listenBtn.innerHTML = '<svg viewBox="0 0 48 48"><path d="M8 18h8l11-9v30l-11-9H8z" fill="#ffa23a" stroke="#3b2b4f" stroke-width="3" stroke-linejoin="round"/><path d="M33 17q5 7 0 14M38 12q9 12 0 24" stroke="#ffa23a" stroke-width="4" fill="none" stroke-linecap="round"/></svg>';
      document.getElementById('gameHud').appendChild(listenBtn);
      listenBtn.addEventListener('pointerdown', (e) => { e.stopPropagation(); T.audioInit(); if (answer) { hear(answer); listenBtn.classList.add('ring'); setTimeout(() => listenBtn.classList.remove('ring'), 2300); } });
      function newQ() {
        busy = true; shown.forEach((s) => scene.remove(s)); shown = [];
        answer = order[q % order.length];
        const others = T.shuffle(Object.keys(ANIMALS).filter((x) => x !== answer)).slice(0, k - 1);
        T.shuffle([answer, ...others]).forEach((kind, i) => { const a = makeAnimal(kind); scene.add(a); shown.push(a); T.popIn(a, i * 0.12); });
        resize(); T.sfx('hop');
        T.after(0.7, () => { ask(); busy = false; });
      }
      newQ();
      return {
        scene, cam, resize,
        instruct() { ask(); },
        update(dt, t) { shown.forEach((a, i) => { a.userData.head.rotation.z = Math.sin(t * 2 + i) * 0.08; }); },
        down(p) {
          const h = T.pick(p, cam, shown); const a = h && T.tagged(h.object, 'animal'); if (!a) return;
          const kind = a.userData.kind; T.jump(a, 0.6, 0.5); hear(kind);
          if (busy) return;
          if (kind === answer) {
            busy = true; q++; ctx.progress(q, Q); T.sfx('ding'); T.burst(scene, new V3(a.position.x, 2.2, a.position.z), [0xffd93d, 0xff7eb9, 0x4cd964], 20);
            T.bunny.play('clap', 1.5);
            T.after(2.2, () => T.say('Yes! The ' + ANIMALS[kind].name + ' says ' + ANIMALS[kind].word + '!'));
            T.after(4.8, () => { if (q >= Q) ctx.done(); else newQ(); });
          } else {
            const now = performance.now(); if (now - lastSay > 1200) { lastSay = now; T.after(2.2, () => T.sayChain(['That is the ' + ANIMALS[kind].name + '!', 'Who says ' + ANIMALS[answer].word + '?'])); }
          }
        },
        move() {}, up() {},
        dispose() { listenBtn.remove(); },
        debug: { targets: () => busy ? [] : shown.filter((s) => s.userData.kind === answer) }
      };
    } });

  /* ================= 3. CAR RACING ================= */
  reg({ id: 'race', name: 'Car Racing', icon: 'car', color: 0x3fa7ff, learn: 'Counting and steering',
    create(ctx) {
      const { scene, cam, dark, sun } = T.stage({ top: 0x76d3ff, bot: 0xe6f9ff, nTop: 0x0f1440, nBot: 0x3d3480 });
      scene.fog = new THREE.Fog(dark ? 0x2d2a66 : 0xd8f3ff, 30, 75);
      floor(scene, dark ? 0x2c6a4c : 0x7ed957, 200);
      const roadTex = T.canvasTex(128, 256, (x, w, h) => { x.fillStyle = '#5a6070'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.fillRect(4, 0, 6, h); x.fillRect(w - 10, 0, 6, h); x.fillStyle = '#ffe066'; [w / 3, 2 * w / 3].forEach((cx) => x.fillRect(cx - 3, 20, 6, 90)); x.fillRect(w / 3 - 3, 150, 6, 90); x.fillRect(2 * w / 3 - 3, 150, 6, 90); });
      roadTex.wrapS = roadTex.wrapT = THREE.RepeatWrapping; roadTex.repeat.set(1, 30);
      const road = T.mesh(new THREE.PlaneGeometry(7.6, 200), T.mat(0xffffff, { map: roadTex, rough: 0.9 }), 0, 0.02, -60, scene); road.rotation.x = -Math.PI / 2; road.castShadow = false;
      [-1, 1].forEach((s) => { const k = T.mesh(new THREE.BoxGeometry(0.5, 0.25, 200), T.mat(0xff6b6b), s * 4.05, 0.12, -60, scene); k.castShadow = false; });
      hills(scene, dark, -70);
      // car
      const car = new THREE.Group(); scene.add(car);
      const body = T.mesh(T.rbox(1.7, 0.62, 2.7, 0.22), T.mat(0xff4b5c, { rough: 0.3 }), 0, 0.62, 0, car);
      T.mesh(T.rbox(1.3, 0.6, 1.3, 0.22), T.mat(0xffffff, { rough: 0.3 }), 0, 1.15, 0.3, car);
      T.mesh(new THREE.BoxGeometry(1.32, 0.38, 0.05), T.mat(0x7fd3ff, { rough: 0.1 }), 0, 1.2, -0.37, car);
      const wheels = [];
      [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => { const w = new THREE.Group(); w.position.set(sx * 0.86, 0.38, sz * 0.88); car.add(w); const tire = T.mesh(T.geo('tire', () => new THREE.CylinderGeometry(0.38, 0.38, 0.3, 20)), T.mat(0x2b2b38, { rough: 0.8 }), 0, 0, 0, w); tire.rotation.z = Math.PI / 2; const hub = T.mesh(T.geo('hub', () => new THREE.CylinderGeometry(0.16, 0.16, 0.32, 12)), T.mat(0xffd93d), 0, 0, 0, w); hub.rotation.z = Math.PI / 2; wheels.push(w); }));
      [-1, 1].forEach((s) => { T.ball(0.11, T.mat(0xff2a2a, { emissive: 0xff2a2a, ei: 0.5 }), s * 0.55, 0.7, 1.35, car); T.ball(0.12, T.mat(0xfff3a0, { emissive: 0xffee88, ei: dark ? 1 : 0.3 }), s * 0.55, 0.7, -1.36, car); });
      // Pip driving
      const pip = new THREE.Group(); pip.position.set(0, 1.6, 0.3); car.add(pip);
      T.ball(0.32, 0xc6b4ff, 0, 0, 0, pip); [-1, 1].forEach((s) => { const e = T.ball(0.09, 0xc6b4ff, s * 0.13, 0.42, 0, pip, 1, 3, 0.6); e.rotation.z = -s * 0.2; });
      if (dark) { const hl = new THREE.SpotLight(0xfff3c0, 1.2, 25, 0.5, 0.6); hl.position.set(0, 1, -1); hl.target.position.set(0, 0, -12); car.add(hl); car.add(hl.target); }
      const LANES = [-2.5, 0, 2.5]; let lane = 1;
      const L = ctx.level, goalN = [8, 10, 12][L - 1]; let speed = [9, 11, 13][L - 1], baseSpeed = speed, slowT = 0;
      let count = 0, spawnD = 0, finished = false, arch = null, ended = false;
      const items = [], scenery = [];
      const starGeo = new THREE.ExtrudeGeometry(T.starShape(0.6, 0.27), { depth: 0.2, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }); starGeo.center();
      const treeCols = dark ? [0x2e8a5a, 0x3a9a6a, 0xb77ad0] : [0x3fbf5f, 0x5ad66f, 0xff9ccf];
      for (let i = 0; i < 26; i++) {
        const g = new THREE.Group(); const s = i % 2 ? 1 : -1; g.position.set(s * T.rand(6, 13), 0, -i * 3.6 + 10); scene.add(g); scenery.push(g);
        if (i % 5 === 2) { T.mesh(T.rbox(2, 1.8, 2, 0.15), T.mat([0xfff1d6, 0xd9f1ff, 0xffe0ea][i % 3]), 0, 0.9, 0, g); const rf = T.mesh(new THREE.ConeGeometry(1.7, 1.2, 4), T.mat([0xff5c8a, 0x3fa7ff, 0xffb000][i % 3]), 0, 2.4, 0, g); rf.rotation.y = Math.PI / 4; }
        else { T.mesh(T.geo('trunk', () => new THREE.CylinderGeometry(0.2, 0.28, 1.4, 8)), T.mat(0x9b6a3c), 0, 0.7, 0, g); T.ball(0.95, treeCols[i % 3], 0, 2.0, 0, g); T.ball(0.6, treeCols[i % 3], 0.5, 1.6, 0.2, g); }
      }
      function resize() {
        cam.fov = 55; cam.aspect = T.W / T.H; cam.updateProjectionMatrix(); const t = Math.tan(cam.fov * Math.PI / 360); const D = Math.max(8, 4.0 / (t * cam.aspect)); cam.position.set(0, 0.6 + 0.45 * D, 0.92 * D); cam.lookAt(0, 0.4, -5);
      }
      resize();
      function spawn() {
        const ln = T.ri(0, 2); const cone = L > 1 && Math.random() < (L === 2 ? 0.28 : 0.4) && count < goalN - 1;
        let o;
        if (cone) { o = new THREE.Group(); T.mesh(T.geo('cone', () => new THREE.ConeGeometry(0.45, 1.1, 16)), T.mat(0xff8a1a), 0, 0.55, 0, o); T.mesh(T.geo('coneb', () => new THREE.BoxGeometry(1.0, 0.12, 1.0)), T.mat(0xff8a1a), 0, 0.06, 0, o); const st = T.mesh(T.geo('cones', () => new THREE.CylinderGeometry(0.25, 0.32, 0.18, 16)), T.mat(0xffffff), 0, 0.6, 0, o); o.userData.kind = 'cone'; }
        else { o = new THREE.Group(); const m = T.mesh(starGeo, T.mat(0xffd93d, { rough: 0.25, emissive: 0xffb000, ei: 0.35 }), 0, 1.0, 0, o); o.userData.kind = 'star'; o.userData.star = m; }
        o.position.set(LANES[ln], 0, -70); o.userData.lane = ln; scene.add(o); items.push(o);
        // never block all: spawn a star in another lane occasionally with a cone
        if (cone && Math.random() < 0.6) { /* keep space */ }
      }
      function steer(dir) { const nl = T.clamp(lane + dir, 0, 2); if (nl !== lane) { lane = nl; T.sfx('whoosh'); } }
      let held = false;
      function laneAt(px) { let best = lane, bd = 1e9; LANES.forEach((x, i) => { const v = new V3(x, 0.5, 0).project(cam); const sx = (v.x + 1) / 2 * T.W; const d = Math.abs(sx - px); if (d < bd) { bd = d; best = i; } }); return best; }
      function goLane(l) { if (l !== lane) { lane = l; T.sfx('whoosh'); } }
      const arrows = ['l', 'r'].map((s) => { const b = document.createElement('button'); b.className = 'btn steer ' + s; b.setAttribute('aria-label', s === 'l' ? 'Steer left' : 'Steer right');
        b.innerHTML = s === 'l' ? '<svg viewBox="0 0 48 48"><path d="M30 8L14 24l16 16" stroke="#3fa7ff" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>' : '<svg viewBox="0 0 48 48"><path d="M18 8l16 16-16 16" stroke="#3fa7ff" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        b.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); T.audioInit(); steer(s === 'l' ? -1 : 1); });
        document.getElementById('gameHud').appendChild(b); return b; });
      return {
        scene, cam, resize,
        instruct() { T.say('Drive and collect the stars! Touch the road where you want the car to go.'); },
        update(dt, t) {
          if (slowT > 0) { slowT -= dt; speed = baseSpeed * 0.45; } else speed = T.lerp(speed, baseSpeed, dt * 2);
          if (ended) speed = T.lerp(speed, 0, dt * 1.5);
          const dz = speed * dt;
          roadTex.offset.y += dz / (200 / 30);
          car.position.x = T.lerp(car.position.x, LANES[lane], Math.min(1, dt * 8));
          car.rotation.z = (LANES[lane] - car.position.x) * -0.06; car.rotation.y = T.lerp(car.rotation.y, (LANES[lane] - car.position.x) * -0.12, dt * 6);
          body.position.y = 0.62 + Math.sin(t * 20) * 0.015;
          wheels.forEach((w) => { w.rotation.x -= dz / 0.38; });
          pip.rotation.z = Math.sin(t * 3) * 0.1;
          scenery.forEach((s) => { s.position.z += dz; if (s.position.z > 14) s.position.z -= 26 * 3.6; });
          if (!finished) { spawnD -= dz; if (spawnD <= 0) { spawn(); spawnD = T.rand(6, 10) - L; } }
          for (const o of items.slice()) {
            o.position.z += dz;
            if (o.userData.star) o.userData.star.rotation.y += dt * 3;
            if (!o.userData.hit && Math.abs(o.position.z - car.position.z) < 1.1 && Math.abs(o.position.x - car.position.x) < 1.3) {
              o.userData.hit = true;
              if (o.userData.kind === 'star') {
                count++; T.sfx('coin'); T.burst(scene, new V3(o.position.x, 1, o.position.z), [0xffd93d, 0xffffff], 14); scene.remove(o); items.splice(items.indexOf(o), 1);
                if (count <= goalN) { ctx.progress(count, goalN); T.say(String(count) + '!'); }
                if (count >= goalN && !finished) { finished = true; items.filter((i) => i.userData.kind === 'cone').forEach((c) => { scene.remove(c); items.splice(items.indexOf(c), 1); });
                  arch = new THREE.Group(); arch.position.z = -45; scene.add(arch);
                  const chk = T.canvasTex(256, 64, (x) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#222' : '#fff'; x.fillRect(i * 16, j * 16, 16, 16); } });
                  [-1, 1].forEach((s) => T.mesh(new THREE.CylinderGeometry(0.25, 0.25, 4.5, 12), T.mat(s > 0 ? 0xff4b5c : 0x3fa7ff), s * 4.2, 2.25, 0, arch));
                  T.mesh(new THREE.BoxGeometry(8.8, 1.0, 0.3), [T.mat(0xffd93d), T.mat(0xffd93d), T.mat(0xffd93d), T.mat(0xffd93d), T.mat(0xffffff, { map: chk }), T.mat(0xffffff, { map: chk })], 0, 4.3, 0, arch);
                  T.say('Here comes the finish line!');
                }
              } else { T.sfx('boing'); slowT = 0.9; T.tween(car.rotation, { y: car.rotation.y + Math.PI * 2 }, 0.7, 'outQuad'); T.tween(o.position, { y: 3, x: o.position.x + (Math.random() < 0.5 ? -4 : 4) }, 0.6, 'outQuad'); T.tween(o.rotation, { z: 3 }, 0.6); }
            }
            if (o.position.z > 12) { scene.remove(o); const i = items.indexOf(o); if (i >= 0) items.splice(i, 1); }
          }
          if (arch) { arch.position.z += dz; if (arch.position.z > 0 && !ended) { ended = true; T.sfx('win'); T.after(0.8, () => ctx.done()); } }
        },
        // the car drives to the lane under the child's finger (tap or slide)
        down(p) { held = true; goLane(laneAt(p.x)); },
        move(p) { if (held) goLane(laneAt(p.x)); },
        up() { held = false; },
        dispose() { arrows.forEach((b) => b.remove()); },
        debug: { state: () => ({ lane, items: items.map((i) => ({ k: i.userData.kind, lane: i.userData.lane, z: i.position.z })) }), steerTo: (l) => { lane = l; } }
      };
    } });

  /* ================= 4. MEMORY MATCH ================= */
  reg({ id: 'memory', name: 'Memory Match', icon: 'cards', color: 0xa66cff, learn: 'Memory and matching',
    create(ctx) {
      const { scene, cam, dark } = T.stage({ top: 0xffe3f1, bot: 0xfff7e8, nTop: 0x1b1640, nBot: 0x3e2a63 });
      const wall = T.mesh(new THREE.PlaneGeometry(60, 30), T.mat(dark ? 0x3d3270 : 0xffe9f3, { rough: 1 }), 0, 8, -9, scene); wall.castShadow = false;
      floor(scene, dark ? 0x4a3a6a : 0xf5d7b0);
      const table = T.mesh(T.rbox(14, 0.5, 11, 0.25), T.mat(dark ? 0x8a5d8f : 0xffb86b, { rough: 0.6 }), 0, -0.25, 0, scene);
      const L = ctx.level, pairs = [2, 3, 6][L - 1];
      const ICONS = T.shuffle(['sun', 'star', 'heart', 'apple', 'fish', 'flower']).slice(0, pairs);
      const NAMES = { sun: 'Sun', star: 'Star', heart: 'Heart', apple: 'Apple', fish: 'Fish', flower: 'Flower' };
      const backTex = T.canvasTex(256, 340, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#a66cff'); g.addColorStop(1, '#ff7eb9'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.globalAlpha = 0.25; for (let i = 0; i < 12; i++) T.drawIcon(x, 'star', (i % 3) * 90 + 40, Math.floor(i / 3) * 90 + 30, 50); x.globalAlpha = 1; T.drawIcon(x, 'bunny', w / 2, h / 2, 120); });
      const cards = [];
      const deck = T.shuffle(ICONS.concat(ICONS));
      deck.forEach((ic) => {
        const c = new THREE.Group(); c.userData = { tag: 'card', icon: ic, open: false, done: false };
        T.mesh(T.rbox(1.6, 0.1, 2.1, 0.05), T.mat(0xffffff, { rough: 0.4 }), 0, 0, 0, c);
        const back = new THREE.Mesh(T.geo('cardplane', () => new THREE.PlaneGeometry(1.46, 1.96)), T.basic(0xffffff, { map: backTex })); back.rotation.x = -Math.PI / 2; back.position.y = 0.056; c.add(back);
        const ftex = T.canvasTex(256, 340, (x, w, h) => { x.fillStyle = '#fffdf6'; x.fillRect(0, 0, w, h); T.drawIcon(x, ic, w / 2, h / 2, 190); });
        const front = new THREE.Mesh(T.geo('cardplane', () => new THREE.PlaneGeometry(1.46, 1.96)), T.basic(0xffffff, { map: ftex })); front.rotation.set(Math.PI / 2, 0, Math.PI); front.position.y = -0.056; c.add(front);
        scene.add(T.shadowy(c, true, false)); cards.push(c);
      });
      let box = { w: 4, h: 4 };
      function layout() {
        const n = cards.length, por = T.portrait();
        let cols = n === 4 ? 2 : n === 6 ? (por ? 2 : 3) : (por ? 3 : 4); const rows = Math.ceil(n / cols);
        cards.forEach((c, i) => { const col = i % cols, r = Math.floor(i / cols); c.position.x = (col - (cols - 1) / 2) * 1.9; c.position.z = (r - (rows - 1) / 2) * 2.4; c.position.y = 0.06; });
        box = { w: cols * 1.9 + 0.4, h: rows * 2.4 + 0.3 };
      }
      function resize() { layout(); T.fit(cam, new V3(0, 0, 0.3), box.w, box.h * 0.95, 1.18); }
      resize();
      let open = [], busy = true, found = 0;
      function flip(c, up, dur = 0.45) { c.userData.open = up; T.tween(c.rotation, { z: up ? Math.PI : 0 }, dur, 'inOut'); T.tween(c.position, { y: 0.9 }, dur / 2, 'outQuad', () => T.tween(c.position, { y: 0.06 }, dur / 2, 'inQuad')); }
      const peek = [3, 2.5, 2.2][L - 1];
      cards.forEach((c, i) => { c.rotation.z = Math.PI; c.userData.open = true; T.popIn(c, i * 0.05); });
      T.after(peek, () => { cards.forEach((c) => flip(c, false)); T.after(0.5, () => { busy = false; }); });
      return {
        scene, cam, resize,
        instruct() { T.say('Find the matching pairs! Tap two cards.'); },
        update() {},
        down(p) {
          if (busy) return; const h = T.pick(p, cam, cards); const c = h && T.tagged(h.object, 'card'); if (!c || c.userData.open || c.userData.done) return;
          T.sfx('tap'); flip(c, true); open.push(c);
          if (open.length === 2) {
            busy = true; const [a, b] = open; open = [];
            if (a.userData.icon === b.userData.icon) {
              T.after(0.5, () => { a.userData.done = b.userData.done = true; found++; ctx.progress(found, pairs); T.sfx('ding'); T.say(NAMES[a.userData.icon] + '!');
                [a, b].forEach((c2) => { T.tween(c2.scale, { x: 1.15, y: 1.15, z: 1.15 }, 0.15, 'outQuad', () => T.tween(c2.scale, { x: 1, y: 1, z: 1 }, 0.3, 'outBack')); T.burst(scene, new V3(c2.position.x, 0.6, c2.position.z), [0xffd93d, 0xff7eb9, 0x7fd3ff], 12); });
                T.bunny.play('clap', 1.2);
                if (found >= pairs) T.after(1.2, () => ctx.done()); else busy = false; });
            } else { T.after(1.0, () => { T.sfx('oops'); flip(a, false); flip(b, false); T.after(0.5, () => { busy = false; }); }); }
          }
        },
        move() {}, up() {},
        debug: { cards: () => cards, busy: () => busy }
      };
    } });

  /* ================= 5. SHAPE BUILDER ================= */
  function shp(kind, s, ox = 0, oy = 0) {
    const sh = new THREE.Shape();
    if (kind === 'circle') { sh.absarc(ox, oy, s * 0.5, 0, Math.PI * 2, false); }
    else if (kind === 'square') { const h = s * 0.44; sh.moveTo(ox - h, oy - h); sh.lineTo(ox + h, oy - h); sh.lineTo(ox + h, oy + h); sh.lineTo(ox - h, oy + h); sh.closePath(); }
    else if (kind === 'triangle') { sh.moveTo(ox, oy + s * 0.52); sh.lineTo(ox + s * 0.56, oy - s * 0.44); sh.lineTo(ox - s * 0.56, oy - s * 0.44); sh.closePath(); }
    else if (kind === 'star') { for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * 0.25 : s * 0.58; const x = ox + Math.cos(a) * r, y = oy + Math.sin(a) * r; i ? sh.lineTo(x, y) : sh.moveTo(x, y); } sh.closePath(); }
    else if (kind === 'heart') { const k = s * 0.5; sh.moveTo(ox, oy - k * 0.95); sh.bezierCurveTo(ox + k * 1.5, oy + k * 0.1, ox + k * 0.75, oy + k * 1.25, ox, oy + k * 0.5); sh.bezierCurveTo(ox - k * 0.75, oy + k * 1.25, ox - k * 1.5, oy + k * 0.1, ox, oy - k * 0.95); }
    return sh;
  }
  T.shp = shp;
  T.SHAPES = [{ k: 'circle', c: 0x3fa7ff }, { k: 'square', c: 0xffc93c }, { k: 'triangle', c: 0x4cd964 }, { k: 'star', c: 0xff4b5c }, { k: 'heart', c: 0xff7eb9 }];

  reg({ id: 'shapes', name: 'Shape Builder', icon: 'shapes', color: 0x4cd964, learn: 'Shapes and problem-solving',
    create(ctx) {
      const { scene, cam, dark } = T.stage({ top: 0xd9f6ff, bot: 0xfff4e0, nTop: 0x16183f, nBot: 0x35306a });
      const wall = T.mesh(new THREE.PlaneGeometry(60, 30), T.mat(dark ? 0x2f3a6a : 0xdff5e6, { rough: 1 }), 0, 8, -8, scene); wall.castShadow = false;
      floor(scene, dark ? 0x3d4a7a : 0x6cc4ef);
      const rug = T.mesh(new THREE.CircleGeometry(7, 48), T.mat(dark ? 0x6a4a8a : 0xffd1e6, { rough: 1 }), 0, 0.01, 1, scene); rug.rotation.x = -Math.PI / 2; rug.castShadow = false;
      const L = ctx.level, n = [3, 4, 5][L - 1];
      const set = T.SHAPES.slice(0, n);
      const BW = n * 1.85 + 0.7, BD = 2.6, BH = 1.2;
      T.mesh(T.rbox(BW, BH, BD, 0.18), T.mat(dark ? 0xc98a5a : 0xf2b277, { rough: 0.6 }), 0, BH / 2, -0.6, scene);
      // coloured stripe
      T.mesh(new THREE.BoxGeometry(BW + 0.02, 0.25, BD + 0.02), T.mat(0xa66cff), 0, 0.45, -0.6, scene);
      const holeOrder = T.shuffle(set);
      const plateShape = T.roundRect(BW - 0.1, BD - 0.1, 0.22);
      const holes = holeOrder.map((s, i) => { const x = (i - (n - 1) / 2) * 1.85; plateShape.holes.push(shp(s.k, 1.3, x, 0)); return { k: s.k, c: s.c, x, z: -0.6, filled: false }; });
      const plate = T.mesh(new THREE.ExtrudeGeometry(plateShape, { depth: 0.18, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2, curveSegments: 24 }), T.mat(dark ? 0xffd9a0 : 0xffe1b3, { rough: 0.5 }), 0, BH, -0.6, scene);
      plate.rotation.x = -Math.PI / 2;
      const inner = T.mesh(new THREE.PlaneGeometry(BW - 0.3, BD - 0.3), T.basic(0x2a1c33), 0, BH + 0.01, -0.6, scene); inner.rotation.x = -Math.PI / 2;
      const hints = holes.map((h) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(shp(h.k, 1.3, 0, 0), 24), T.basic(h.c, { transparent: true, opacity: 0 })); m.rotation.x = -Math.PI / 2; m.position.set(h.x, BH + 0.02, h.z); scene.add(m); h.hint = m; return m; });
      // blocks
      const blocks = T.shuffle(set).map((s, i) => {
        const g = new THREE.Group(); g.userData = { tag: 'block', k: s.k, c: s.c };
        const geo = new THREE.ExtrudeGeometry(shp(s.k, 1.15), { depth: 0.5, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3, curveSegments: 24 });
        const m = T.mesh(geo, T.mat(s.c, { rough: 0.35 }), 0, 0, 0, g); m.rotation.x = -Math.PI / 2; m.position.y = -0.25;
        scene.add(g); return g;
      });
      let box = { w: BW, h: 6, cz: 1 };
      function layout() {
        const por = T.portrait(); const cols = por ? Math.min(3, n) : n; const rows = Math.ceil(n / cols);
        blocks.forEach((b, i) => { if (b.userData.placed) return; const c = i % cols, r = Math.floor(i / cols); const home = new V3((c - (cols - 1) / 2) * 2.0, 0.37, 2.4 + r * 1.9); b.userData.home = home; if (!b.userData.moving) b.position.copy(home); });
        box = { w: Math.max(BW, cols * 2) + 0.6, h: 4.2 + rows * 1.9, cz: 0.6 + rows * 0.7 };
      }
      function resize() { layout(); T.fit(cam, new V3(0, 0.6, box.cz), box.w, box.h, 0.9); }
      resize();
      let placed = 0, idle = 0;
      blocks.forEach((b, i) => T.popIn(b, 0.2 + i * 0.1));
      function home(b) { b.userData.moving = true; T.tween(b.position, { x: b.userData.home.x, y: 0.37, z: b.userData.home.z }, 0.45, 'outBack', () => { b.userData.moving = false; }); }
      const drag = T.drag(() => cam, 1.6, {
        tag: 'block', items: () => blocks.filter((b) => !b.userData.placed),
        tap(b) { T.jump(b, 0.6); T.say(b.userData.k[0].toUpperCase() + b.userData.k.slice(1) + '!'); T.sfx('hop'); const h = holes.find((x) => x.k === b.userData.k); if (h) { h.hint.material.opacity = 0.7; T.tween(h.hint.material, { opacity: 0 }, 1.5, 'linear', null, 0.4); } home(b); },
        drop(b) {
          idle = 0;
          let best = null, bd = 1.1; holes.forEach((h) => { const d = Math.hypot(h.x - b.position.x, h.z - b.position.z); if (d < bd && !h.filled) { bd = d; best = h; } });
          if (best && best.k === b.userData.k) {
            best.filled = true; b.userData.placed = true; placed++;
            T.tween(b.position, { x: best.x, z: best.z, y: 1.9 }, 0.15, 'outQuad', () => T.tween(b.position, { y: BH - 0.2 }, 0.35, 'inQuad', () => {
              T.sfx('clunk'); b.visible = false;
              best.hint.material.opacity = 0.95; T.burst(scene, new V3(best.x, BH + 0.4, best.z), [best.c, 0xffffff], 14);
              T.say(best.k[0].toUpperCase() + best.k.slice(1) + '!'); ctx.progress(placed, n);
              if (placed >= n) { T.bunny.play('dance', 2); T.after(1.0, () => ctx.done()); }
            }));
          } else if (best) { T.sfx('oops'); T.say('Hmm, that is the ' + best.k + ' hole. Try another one!'); home(b); }
          else home(b);
        }
      });
      return {
        scene, cam, resize,
        instruct() { T.say('Put each shape in its matching hole!'); },
        update(dt, t) {
          idle += dt;
          if (idle > 7 && !drag.held) { idle = 0; const b = blocks.find((x) => !x.userData.placed); if (b) { T.jump(b, 0.5); const h = holes.find((x) => x.k === b.userData.k); h.hint.material.opacity = 0.6; T.tween(h.hint.material, { opacity: 0 }, 1.6, 'linear', null, 0.5); } }
        },
        down(p) { if (drag.down(p)) T.sfx('tap'); }, move(p) { drag.move(p); }, up(p) { drag.up(p); },
        debug: { pairs: () => blocks.filter((b) => !b.userData.placed).map((b) => ({ b, h: holes.find((h) => h.k === b.userData.k) })) }
      };
    } });
})(window.TFW);
