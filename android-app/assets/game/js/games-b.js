/* Tiny Fun World - mini-games 6-10: Garden Grow, Puzzle Room, Music Magic, Magic Coloring, Fishing Pond */
'use strict';
(function (T) {
  const V3 = THREE.Vector3;
  const reg = (g) => T.GAMES.push(g);
  const cap = (s) => s[0].toUpperCase() + s.slice(1);

  /* ================= 6. GARDEN GROW ================= */
  reg({ id: 'garden', name: 'Garden Grow', icon: 'flower', color: 0x4cd964, learn: 'Colours, numbers and how plants grow',
    create(ctx) {
      const { scene, cam, dark } = T.stage({ top: 0x8fdcff, bot: 0xeafaff, nTop: 0x101848, nBot: 0x354a8c });
      T.floor(scene, dark ? 0x2f6b4a : 0x8be26a); T.hills(scene, dark, -20); T.cloudsBg(scene, dark, 4, 8, -22);
      // fence
      for (let i = -9; i <= 9; i++) { T.mesh(T.geo('picket', () => T.rbox(0.5, 1.6, 0.12, 0.08)), T.mat(dark ? 0xd8d0f0 : 0xffffff, { rough: 0.7 }), i * 0.75, 0.8, -3.2, scene); }
      [0.5, 1.15].forEach((y) => T.mesh(new THREE.BoxGeometry(14.5, 0.14, 0.08), T.mat(dark ? 0xd8d0f0 : 0xffffff), 0, y, -3.3, scene));
      const L = ctx.level, n = [4, 5, 6][L - 1];
      const COLS = L === 1 ? T.COLORS : T.shuffle(T.COLORS.slice()).slice(0, 4);
      // pots
      const potProf = []; for (let k = 0; k <= 8; k++) { const t = k / 8; potProf.push(new THREE.Vector2(0.42 + t * 0.22, t * 0.9)); }
      const potGeo = new THREE.LatheGeometry(potProf, 28);
      const pots = [];
      for (let i = 0; i < n; i++) {
        const g = new THREE.Group(); g.userData = { tag: 'pot', i, num: i + 1, seed: null, grown: false }; scene.add(g);
        T.mesh(potGeo, T.mat(0xd9774a, { rough: 0.8, side: THREE.DoubleSide }), 0, 0, 0, g);
        T.mesh(T.geo('potrim', () => new THREE.TorusGeometry(0.66, 0.09, 8, 28)), T.mat(0xe88a5c, { rough: 0.8 }), 0, 0.9, 0, g).rotation.x = Math.PI / 2;
        const soil = T.mesh(T.geo('soil', () => new THREE.CircleGeometry(0.6, 24)), T.mat(0x6b4226, { rough: 1 }), 0, 0.8, 0, g); soil.rotation.x = -Math.PI / 2;
        if (L === 3) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.textTex(String(i + 1), { color: '#ffffff', strokeColor: '#3b2b4f', stroke: 18, size: 170 }) })); sp.scale.set(0.8, 0.8, 1); sp.position.set(0, 0.42, 0.72); g.add(sp); }
        T.shadowy(g); pots.push(g);
      }
      // seed packets (levels 2 and 3)
      const packets = [];
      if (L > 1) COLS.forEach((c, i) => {
        const g = new THREE.Group(); g.userData = { tag: 'packet', col: c }; scene.add(g);
        const tex = T.canvasTex(128, 160, (x, w, h) => { x.fillStyle = T.css(c.hex); x.fillRect(0, 0, w, h); x.fillStyle = '#fffdf5'; x.beginPath(); x.arc(64, 74, 46, 0, 7); x.fill(); x.fillStyle = T.css(c.hex); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; x.beginPath(); x.arc(64 + Math.cos(a) * 20, 74 + Math.sin(a) * 20, 14, 0, 7); x.fill(); } x.fillStyle = '#ffd93d'; x.beginPath(); x.arc(64, 74, 12, 0, 7); x.fill(); x.fillStyle = '#4cd964'; x.fillRect(0, 136, w, 24); });
        const m = T.mesh(new THREE.BoxGeometry(1.0, 1.25, 0.1), [T.mat(c.hex), T.mat(c.hex), T.mat(c.hex), T.mat(c.hex), T.mat(0xffffff, { map: tex, unique: true }), T.mat(c.hex)], 0, 0.63, 0, g);
        m.rotation.x = -0.35; T.shadowy(g); packets.push(g);
      });
      // watering can
      const can = new THREE.Group(); can.visible = false; scene.add(can);
      const canM = T.mat(0x3fa7ff, { rough: 0.35, metal: 0.2 });
      T.mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.7, 24), canM, 0, 0, 0, can);
      const spout = T.mesh(new THREE.CylinderGeometry(0.05, 0.1, 0.9, 10), canM, 0.55, 0.2, 0, can); spout.rotation.z = -1.0;
      T.mesh(new THREE.TorusGeometry(0.25, 0.05, 8, 16, Math.PI), canM, -0.1, 0.38, 0, can);
      T.shadowy(can, true, false);
      function layout() {
        const p = T.portrait();
        const perRow = p ? Math.ceil(n / 2) : n, sp = 2.0;
        pots.forEach((g, i) => { const r = Math.floor(i / perRow), c = i % perRow, cnt = Math.min(perRow, n - r * perRow); g.position.set((c - (cnt - 1) / 2) * sp, 0, p ? -1.8 + r * 2.7 : -0.6); });
        packets.forEach((g, i) => g.position.set((i - (packets.length - 1) / 2) * 1.5, 0, p ? 3.4 : 2.0));
        return { w: Math.max(perRow * sp + 0.8, packets.length * 1.5 + 0.6), h: p ? 8.4 : 5.6, cz: p ? 0.9 : 0.6, el: p ? 0.85 : 0.5 };
      }
      function resize() { const b = layout(); T.fit(cam, new V3(0, 0.9, b.cz), b.w, b.h, b.el); }
      resize();
      // flowers
      function makeFlower(col) {
        const g = new THREE.Group();
        T.mesh(T.geo('stem', () => new THREE.CylinderGeometry(0.05, 0.06, 1.2, 8)), T.mat(0x3fbf4f), 0, 0.6, 0, g);
        [-1, 1].forEach((s) => { const lf = T.ball(0.18, 0x4cd964, s * 0.2, 0.45 + (s > 0 ? 0.15 : 0), 0, g, 1.6, 0.5, 0.8); lf.rotation.z = s * 0.5; });
        const head = new THREE.Group(); head.position.y = 1.25; head.rotation.x = 0.35; g.add(head);
        for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; T.ball(0.22, col.hex, Math.cos(a) * 0.27, Math.sin(a) * 0.27, 0, head, 1, 1, 0.45, { rough: 0.5 }); }
        T.ball(0.17, 0xffd93d, 0, 0, 0.06, head, 1, 1, 0.6);
        T.eyes(head, 0.06, 0.03, 0.16, 0.035);
        g.userData.head = head; T.shadowy(g, true, false); return g;
      }
      const flowers = [];
      let phase = 'plant', step = 0, busy = false, idle = 0, lastSay = 0, picked = null, want = null;
      const total = n * 3;
      function speak(t) { const now = performance.now(); if (now - lastSay > 1300) { lastSay = now; T.say(t); } }
      function nextEmpty() { return pots.find((p) => !p.userData.seed); }
      function newWant() {
        if (L === 1) return;
        const col = T.pickOne(COLS);
        if (L === 2) { want = { col }; ctx.goal({ color: T.css(col.hex) }); }
        else { const pot = T.pickOne(pots.filter((p) => !p.userData.seed)); want = { col, pot }; ctx.goal({ text: '<b style="background:' + T.css(col.hex) + ';width:34px;height:34px;margin-right:4px"></b>' + pot.userData.num }); }
      }
      function clue() {
        if (phase === 'water') return T.say('Now water the seeds! Tap each pot.');
        if (phase !== 'plant') return;
        if (L === 1) T.say('Tap a pot to plant a seed!');
        else if (L === 2) T.say('Plant a ' + want.col.name + ' seed!');
        else T.say('Put a ' + want.col.name + ' seed in pot ' + want.pot.userData.num + '!');
      }
      function plant(pot, col) {
        busy = true; pot.userData.seed = col; picked = null; packets.forEach((p) => T.tween(p.position, { y: 0 }, 0.2));
        const seed = T.ball(0.12, 0x8a5a2e, pot.position.x, 3.2, pot.position.z, scene, 1, 1.3, 1);
        T.sfx('whoosh');
        T.tween(seed.position, { y: 0.85 }, 0.5, 'inQuad', () => {
          T.sfx('hop'); T.burst(scene, new V3(pot.position.x, 0.95, pot.position.z), [0x8a5a2e, 0x6b4226], 8, 0.07, 2);
          scene.remove(seed);
          const mound = T.ball(0.22, 0x5a3520, 0, 0.82, 0, pot, 1, 0.35, 1); pot.userData.mound = mound;
          step++; ctx.progress(step, total);
          if (!nextEmpty()) { phase = 'water'; ctx.goal(null); can.visible = true; can.position.set(4, 2.6, 1); T.popIn(can); T.after(0.6, () => { T.say('All planted! Now water the seeds! Tap each pot.'); busy = false; }); return; }
          const praise = T.pickOne(['In it goes!', 'A little seed!', 'Good planting!']);
          if (L === 1) T.say(praise);
          else { newWant(); T.sayChain([praise, L === 2 ? 'Plant a ' + want.col.name + ' seed!' : 'Put a ' + want.col.name + ' seed in pot ' + want.pot.userData.num + '!']); }
          T.after(0.3, () => { busy = false; });
        });
      }
      function sprout() {
        const g = new THREE.Group();
        T.mesh(T.geo('sprst', () => new THREE.CylinderGeometry(0.04, 0.05, 0.45, 8)), T.mat(0x3fbf4f), 0, 0.22, 0, g);
        [-1, 1].forEach((s) => { const lf = T.ball(0.16, 0x5fe06a, s * 0.16, 0.45, 0, g, 1.5, 0.45, 0.8); lf.rotation.z = s * 0.6; });
        T.shadowy(g, true, false); return g;
      }
      const NOTES = [523.3, 587.3, 659.3, 698.5, 784, 880];
      function sing(pot, quiet) { const f = pot.userData.flower; if (!f) return; T.sfx('note', NOTES[pot.userData.i % 6]); T.jump(f, 0.35, 0.35); if (!quiet) T.burst(scene, new V3(pot.position.x, 2.3, pot.position.z), [pot.userData.seed.hex, 0xffffff], 6, 0.06, 1.5); }
      function water(pot) {
        busy = true; idle = 0;
        const col = pot.userData.seed, stage = pot.userData.stage || 0;
        pot.userData.stage = stage + 1; if (stage + 1 >= 2) pot.userData.grown = true;
        T.tween(can.position, { x: pot.position.x - 0.9, y: 2.3, z: pot.position.z + 0.2 }, 0.45, 'inOut', () => {
          T.tween(can.rotation, { z: -0.6 }, 0.25, 'outQuad');
          T.sfx('splash');
          for (let k = 0; k < 6; k++) T.after(k * 0.08, () => { const d = T.ball(0.06, 0x7fd3ff, pot.position.x - 0.2 + Math.random() * 0.3, 1.9, pot.position.z, scene, 1, 1.5, 1); T.tween(d.position, { y: 0.9 }, 0.35, 'inQuad', () => scene.remove(d)); });
          T.after(0.7, () => {
            T.tween(can.rotation, { z: 0 }, 0.25);
            step++; ctx.progress(step, total);
            if (stage === 0) {
              if (pot.userData.mound) pot.remove(pot.userData.mound);
              const sp = sprout(); sp.position.set(0, 0.8, 0); sp.scale.setScalar(0.01); pot.add(sp); pot.userData.sprout = sp;
              T.sfx('hop'); T.tween(sp.scale, { x: 1, y: 1, z: 1 }, 0.6, 'outBack');
              speak(T.pickOne(['Look, a little sprout! Water it again!', 'It is growing! Water it again!']));
              T.after(0.6, () => { busy = false; });
              return;
            }
            if (pot.userData.sprout) pot.remove(pot.userData.sprout);
            const f = makeFlower(col); f.position.set(0, 0.8, 0); f.scale.setScalar(0.01); pot.add(f); flowers.push(f); pot.userData.flower = f;
            T.sfx('sparkle'); T.tween(f.scale, { x: 1, y: 1, z: 1 }, 0.9, 'outBack', () => { T.burst(scene, new V3(pot.position.x, 2.1, pot.position.z), [col.hex, 0xffd93d, 0xffffff], 14); sing(pot, true); });
            T.bunny.play('clap', 1.2);
            T.say('Wow, a ' + col.name + ' flower!');
            if (pots.every((p) => p.userData.grown)) {
              phase = 'done'; T.tween(can.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.3, 'inQuad'); if (bug) bugAway();
              T.after(1.8, () => { T.say('Listen! The flowers are singing!'); });
              const order = pots.slice().sort((p, q) => p.position.x - q.position.x || p.position.z - q.position.z);
              order.forEach((p, k) => T.after(3.2 + k * 0.4, () => sing(p)));
              const end = 3.2 + order.length * 0.4;
              T.after(end + 0.3, () => { T.say('What a beautiful garden!'); T.bunny.play('dance', 2.5); T.confetti(); butterflies(); });
              T.after(end + 3.0, () => ctx.done());
            } else T.after(0.9, () => { busy = false; });
          });
        });
      }
      // a friendly ladybug visits now and then: tap it for a giggle
      let bug = null, bugT = 9;
      function bugAway() { const b = bug; bug = null; T.tween(b.position, { y: 6, x: b.position.x + 3 }, 1.0, 'inQuad', () => scene.remove(b)); }
      function spawnBug() {
        const p = T.pickOne(pots); const b = new THREE.Group(); b.userData = { tag: 'bug' };
        T.ball(0.2, 0xff2a3a, 0, 0, 0, b, 1, 0.6, 1.2, { rough: 0.3 }); T.ball(0.1, 0x2a2140, 0, 0.02, 0.24, b);
        [[0.09, 0.08, 0.05], [-0.09, 0.08, 0.05], [0.08, 0.07, -0.12], [-0.08, 0.07, -0.12]].forEach(([x, y, z]) => T.ball(0.045, 0x2a2140, x, y, z, b));
        b.position.set(p.position.x + 0.45, 0.98, p.position.z + 0.35); b.rotation.y = 0.8; b.scale.setScalar(1.6); scene.add(b); T.popIn(b, 0, 1.6); bug = b;
        T.after(7, () => { if (bug === b) bugAway(); });
      }
      const flyers = [];
      function butterflies() {
        for (let k = 0; k < 3; k++) {
          const b = new THREE.Group(); scene.add(b); const c = [0xff7eb9, 0xffd93d, 0xa66cff][k];
          const wings = [-1, 1].map((s) => { const w = new THREE.Group(); b.add(w); T.ball(0.22, c, s * 0.2, 0, 0, w, 1, 0.8, 0.15); return w; });
          T.ball(0.06, 0x3b2b4f, 0, 0, 0, b, 1, 2.2, 1);
          b.userData = { wings, ph: k * 2, r: 1.5 + k * 0.8 }; flyers.push(b);
        }
      }
      newWant(); T.after(0.6, clue);
      return {
        scene, cam, resize,
        instruct() { clue(); },
        update(dt, t) {
          idle += dt;
          flowers.forEach((f, i) => { f.rotation.z = Math.sin(t * 2 + i) * 0.06; f.userData.head.rotation.y = Math.sin(t * 1.5 + i) * 0.2; });
          flyers.forEach((b) => { const u = b.userData; b.position.set(Math.cos(t * 0.9 + u.ph) * u.r * 1.6, 2.6 + Math.sin(t * 2 + u.ph) * 0.4, -0.2 + Math.sin(t * 0.9 + u.ph) * 0.8); u.wings[0].rotation.y = Math.sin(t * 18) * 0.9; u.wings[1].rotation.y = -Math.sin(t * 18) * 0.9; });
          if (phase === 'water' && can.visible && !busy) can.position.y = 2.6 + Math.sin(t * 2) * 0.1;
          if (phase !== 'done') { bugT -= dt; if (bugT < 0 && !bug) { bugT = T.rand(10, 16); spawnBug(); } }
          if (bug) bug.rotation.y += Math.sin(t * 6) * 0.02;
          if (idle > 7 && !busy && phase !== 'done') {
            idle = 0;
            let o = null;
            if (phase === 'water') o = pots.find((p) => !p.userData.grown);
            else if (L === 1) o = nextEmpty();
            else if (!picked) o = packets.find((p) => p.userData.col === want.col);
            else o = want.pot || nextEmpty();
            if (o) { T.jump(o, 0.5, 0.45); T.burst(scene, o.position.clone().setY(1.6), [0xffd93d, 0xffffff], 10, 0.08, 2); }
          }
        },
        down(p) {
          if (phase === 'done') return; idle = 0;
          const h = T.pick(p, cam, [...pots, ...packets, ...(bug ? [bug] : [])]); if (!h) return;
          if (bug && T.tagged(h.object, 'bug')) { T.sfx('giggle'); T.burst(scene, bug.position.clone(), [0xff2a3a, 0xffd93d, 0xffffff], 12, 0.08, 3); T.bunny.play('cheer', 1.4); speak('A ladybug! Hello, little friend!'); bugAway(); return; }
          const pot = T.tagged(h.object, 'pot'), pk = T.tagged(h.object, 'packet');
          if (pot && pot.userData.grown && pot.userData.flower) { sing(pot); return; }
          if (busy) return;
          if (phase === 'water') { if (pot && !pot.userData.grown && pot.userData.seed) water(pot); return; }
          if (L === 1) { if (pot && !pot.userData.seed) plant(pot, T.pickOne(COLS)); else if (pot) { T.wiggle(pot); speak('This pot has a seed. Try another pot!'); } return; }
          if (pk) {
            if (pk.userData.col !== want.col) { T.wiggle(pk); T.sfx('boing'); speak('Oops! Find the ' + want.col.name + ' seed!'); return; }
            if (L === 2) { plant(nextEmpty(), pk.userData.col); return; }
            picked = pk.userData.col; T.sfx('tap'); packets.forEach((q) => T.tween(q.position, { y: q === pk ? 0.5 : 0 }, 0.2, 'outBack'));
            speak('Now tap pot ' + want.pot.userData.num + '!'); return;
          }
          if (pot) {
            if (L === 2) { T.wiggle(pot); speak('Tap the ' + want.col.name + ' seeds first!'); return; }
            if (!picked) { T.wiggle(pot); speak('Find the ' + want.col.name + ' seed first!'); return; }
            if (pot !== want.pot) { T.wiggle(pot); T.sfx('boing'); speak('That is pot ' + pot.userData.num + '. Find pot ' + want.pot.userData.num + '!'); return; }
            plant(pot, picked);
          }
        },
        move() {}, up() {},
        debug: {
          next: () => {
            if (busy || phase === 'done') return null;
            if (phase === 'water') return pots.find((p) => !p.userData.grown);
            if (L === 1) return nextEmpty();
            if (L === 2 || !picked) return packets.find((q) => q.userData.col === want.col);
            return want.pot;
          }
        }
      };
    } });

  /* ================= 7. PUZZLE ROOM ================= */
  const PICS = {
    rainbow: { say: 'A rainbow!', draw(x, w, h) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6fd0ff'); g.addColorStop(1, '#d6f4ff'); x.fillStyle = g; x.fillRect(0, 0, w, h); ['#ff4b5c', '#ff9a3c', '#ffd93d', '#4cd964', '#3fa7ff', '#a66cff'].forEach((c, i) => { x.beginPath(); x.arc(w / 2, h * 0.78, w * 0.42 - i * 18, Math.PI, 0); x.lineWidth = 19; x.strokeStyle = c; x.stroke(); }); T.drawIcon(x, 'sun', w * 0.82, h * 0.16, 130); x.fillStyle = '#7ed957'; x.beginPath(); x.ellipse(w * 0.25, h * 1.02, w * 0.45, h * 0.3, 0, 0, 7); x.fill(); x.fillStyle = '#5ac84a'; x.beginPath(); x.ellipse(w * 0.8, h * 1.05, w * 0.45, h * 0.3, 0, 0, 7); x.fill(); T.drawIcon(x, 'cloud', w * 0.18, h * 0.62, 130); T.drawIcon(x, 'cloud', w * 0.82, h * 0.64, 120); T.drawIcon(x, 'flower', w * 0.3, h * 0.88, 80); T.drawIcon(x, 'flower', w * 0.7, h * 0.9, 70); } },
    sea: { say: 'Under the sea!', draw(x, w, h) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5fd3ff'); g.addColorStop(1, '#1d6fd8'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#ffe3a3'; x.beginPath(); x.ellipse(w / 2, h * 1.05, w * 0.7, h * 0.18, 0, 0, 7); x.fill(); for (let i = 0; i < 4; i++) { x.strokeStyle = '#3fbf5f'; x.lineWidth = 12; x.beginPath(); x.moveTo(60 + i * 130, h); x.bezierCurveTo(30 + i * 130, h - 80, 90 + i * 130, h - 120, 60 + i * 130, h - 170); x.stroke(); } T.drawIcon(x, 'fish', w * 0.35, h * 0.35, 200); T.drawIcon(x, 'fish', w * 0.75, h * 0.62, 130); x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 5; [[0.75, 0.2, 18], [0.8, 0.3, 12], [0.15, 0.6, 16], [0.2, 0.5, 10]].forEach(([a, b, r]) => { x.beginPath(); x.arc(w * a, h * b, r, 0, 7); x.stroke(); }); T.drawIcon(x, 'gem', w * 0.15, h * 0.88, 60); } },
    pip: { say: 'It is Pip!', draw(x, w, h) { x.fillStyle = '#ffe3f1'; x.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) T.drawIcon(x, 'heart', (i % 4) * 140 + 50, Math.floor(i / 4) * 140 + 50, 40); T.drawIcon(x, 'bunny', w / 2, h * 0.55, 400); T.drawIcon(x, 'carrot', w * 0.85, h * 0.8, 120); } },
    rocket: { say: 'A rocket in space!', draw(x, w, h) { x.fillStyle = '#1b1d4f'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { x.beginPath(); x.arc((i * 97) % w, (i * 61) % h, (i % 3) + 1.5, 0, 7); x.fill(); } x.fillStyle = '#ff9a3c'; x.beginPath(); x.arc(w * 0.2, h * 0.25, 70, 0, 7); x.fill(); x.strokeStyle = '#ffd93d'; x.lineWidth = 10; x.beginPath(); x.ellipse(w * 0.2, h * 0.25, 110, 26, -0.3, 0, 7); x.stroke(); T.drawIcon(x, 'rocket', w * 0.6, h * 0.55, 330); T.drawIcon(x, 'moon', w * 0.85, h * 0.15, 100); T.drawIcon(x, 'star', w * 0.2, h * 0.75, 80); } }
  };
  reg({ id: 'puzzle', name: 'Puzzle Room', icon: 'puzzle', color: 0x35c9b5, learn: 'Problem-solving and space',
    create(ctx) {
      const { scene, cam, dark } = T.stage({ top: 0xe7f7ff, bot: 0xfff5e6, nTop: 0x16183f, nBot: 0x2f3570 });
      T.floor(scene, dark ? 0x3a3f70 : 0xd8c3a5);
      T.mesh(T.rbox(22, 0.5, 16, 0.25), T.mat(dark ? 0x5b6aa8 : 0x5fc9a8, { rough: 0.7 }), 0, -0.25, 1, scene);
      const L = ctx.level; const [rows, cols] = [[2, 2], [2, 3], [3, 3]][L - 1];
      const keys = Object.keys(PICS); const pk = keys[T.S.picture % keys.length]; T.S.picture++; T.save();
      const pic = PICS[pk];
      const tex = T.canvasTex(512, 512, (x, w, h) => pic.draw(x, w, h));
      const S = 4.8, tw = S / cols, th = S / rows;
      T.mesh(T.rbox(S + 0.6, 0.24, S + 0.6, 0.1), T.mat(0xc8894e, { rough: 0.6 }), 0, 0.1, 0, scene);
      const ghost = new THREE.Mesh(new THREE.PlaneGeometry(S, S), T.basic(0xffffff, { map: tex, transparent: true, opacity: [0.4, 0.28, 0.14][L - 1] })); ghost.rotation.x = -Math.PI / 2; ghost.position.y = 0.23; scene.add(ghost);
      const back = new THREE.Mesh(new THREE.PlaneGeometry(S, S), T.basic(0xfff8ee)); back.rotation.x = -Math.PI / 2; back.position.y = 0.225; scene.add(back);
      for (let c = 1; c < cols; c++) T.mesh(new THREE.BoxGeometry(0.03, 0.02, S), T.basic(0xc8a27a), -S / 2 + c * tw, 0.24, 0, scene);
      for (let r = 1; r < rows; r++) T.mesh(new THREE.BoxGeometry(S, 0.02, 0.03), T.basic(0xc8a27a), 0, 0.24, -S / 2 + r * th, scene);
      const side = T.mat(0xfff3e0, { rough: 0.5 });
      const tiles = [];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const t = tex.clone(); t.needsUpdate = true; t.repeat.set(1 / cols, 1 / rows); t.offset.set(c / cols, 1 - (r + 1) / rows);
        const m = new THREE.Mesh(new THREE.BoxGeometry(tw * 0.97, 0.2, th * 0.97), [side, side, T.mat(0xffffff, { map: t, rough: 0.6 }), side, side, side]);
        m.castShadow = true; m.userData = { tag: 'tile', slot: new V3(-S / 2 + tw * (c + 0.5), 0.33, -S / 2 + th * (r + 0.5)) };
        scene.add(m); tiles.push(m);
      }
      let box = { w: 12, h: 6, cz: 0 };
      function layout() {
        const por = T.portrait(); const n = tiles.length; const spots = [];
        if (por) { const pc = Math.min(3, n), pr = Math.ceil(n / pc); for (let i = 0; i < n; i++) spots.push(new V3((i % pc - (pc - 1) / 2) * 2.0, 0.12, S / 2 + 1.6 + Math.floor(i / pc) * 2.0)); box = { w: 6.8, h: S + 1.2 + pr * 2.0, cz: (pr * 2.0 + 0.8) / 2 }; }
        else { const half = Math.ceil(n / 2), pr = Math.ceil(half / 2); for (let i = 0; i < n; i++) { const sideS = i < half ? -1 : 1, j = i < half ? i : i - half; spots.push(new V3(sideS * (S / 2 + 1.5 + (j % 2) * 1.9), 0.12, (Math.floor(j / 2) - (pr - 1) / 2) * 2.1)); } box = { w: S + 2 * 4.2, h: S + 1.4, cz: 0 }; }
        const order = T.shuffle(tiles.filter((t) => !t.userData.done));
        order.forEach((t, i) => { t.userData.rest = spots[i]; t.position.copy(spots[i]); });
      }
      function resize() { if (!tiles.some((t) => t.userData.done)) layout(); T.fit(cam, new V3(0, 0, box.cz), box.w, box.h, 1.05); }
      layout(); resize();
      tiles.forEach((t, i) => T.popIn(t, 0.1 + i * 0.06));
      let done = 0, idle = 0, finished = false;
      const drag = T.drag(() => cam, 0.6, {
        tag: 'tile', items: () => tiles.filter((t) => !t.userData.done),
        tap(t) { T.jump(t, 0.5); T.sfx('hop'); },
        drop(t) {
          idle = 0; const sl = t.userData.slot;
          if (Math.hypot(t.position.x - sl.x, t.position.z - sl.z) < 0.8) {
            t.userData.done = true; done++; T.tween(t.position, { x: sl.x, y: 0.33, z: sl.z }, 0.25, 'outBack', () => { T.sfx('click'); T.burst(scene, sl.clone().setY(0.6), [0xffd93d, 0xffffff], 8, 0.08, 2.5); });
            T.sfx('ding'); ctx.progress(done, tiles.length);
            if (done >= tiles.length && !finished) { finished = true; T.after(0.6, () => { ghost.material.opacity = 0; T.sfx('win'); T.say(pic.say + ' You did it!'); T.bunny.play('cheer', 2); tiles.forEach((tt, i) => T.after(i * 0.06, () => T.jump(tt, 0.4))); }); T.after(2.6, () => ctx.done()); }
          } else {
            const near = tiles.find((o) => o !== t && Math.hypot(t.position.x - o.userData.slot.x, t.position.z - o.userData.slot.z) < 0.7);
            if (near || (Math.abs(t.position.x) < S / 2 && Math.abs(t.position.z) < S / 2)) { T.sfx('boing'); T.tween(t.position, { x: t.userData.rest.x, y: 0.12, z: t.userData.rest.z }, 0.4, 'outBack'); }
            else { t.userData.rest = t.position.clone().setY(0.12); T.tween(t.position, { y: 0.12 }, 0.2, 'outBounce'); }
          }
        }
      });
      return {
        scene, cam, resize,
        instruct() { T.say('Build the picture! Drag each piece to the right place.'); },
        update(dt) {
          idle += dt;
          if (idle > 8 && !drag.held && !finished) { idle = 0; const t = tiles.find((x) => !x.userData.done); if (t) { T.jump(t, 0.6); T.burst(scene, t.userData.slot.clone().setY(0.5), [0xffd93d], 8, 0.08, 2); } }
        },
        down(p) { if (drag.down(p)) T.sfx('tap'); }, move(p) { drag.move(p); }, up(p) { drag.up(p); },
        debug: { tiles: () => tiles.filter((t) => !t.userData.done) }
      };
    } });

  /* ================= 8. MUSIC MAGIC ================= */
  reg({ id: 'music', name: 'Music Magic', icon: 'music', color: 0x7b6cff, learn: 'Listening, patterns and memory',
    create(ctx) {
      const { scene, cam, dark } = T.stage({ top: 0xf0e6ff, bot: 0xfff0f8, nTop: 0x120f33, nBot: 0x3a1f5c });
      T.floor(scene, dark ? 0x3a2a5a : 0xffd9ec);
      const stage = T.mesh(new THREE.CylinderGeometry(7, 7.3, 0.5, 48), T.mat(dark ? 0x6a4a9a : 0xb28cff, { rough: 0.6 }), 0, 0.25, 0, scene);
      for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; T.ball(0.12, T.mat([0xffd93d, 0xff7eb9, 0x7fd3ff][i % 3], { emissive: [0xffd93d, 0xff7eb9, 0x7fd3ff][i % 3], ei: dark ? 0.9 : 0.3 }), Math.cos(a) * 7.1, 0.5, Math.sin(a) * 7.1, scene); }
      const COLS = [0xff4b5c, 0xff9a3c, 0xffd93d, 0x4cd964, 0x35c9b5, 0x3fa7ff, 0xa66cff, 0xff7eb9];
      const MIDI = [72, 74, 76, 77, 79, 81, 83, 84];
      const bars = COLS.map((c, i) => {
        const len = 3.0 - i * 0.15; const g = new THREE.Group(); g.userData = { tag: 'bar', i, len };
        const m = T.mesh(T.rbox(0.86, 0.26, len, 0.1), T.mat(c, { rough: 0.3, emissive: c, ei: 0, unique: true }), 0, 0, 0, g);
        g.userData.mat = m.material;
        [-1, 1].forEach((s) => T.ball(0.06, 0xdddddd, 0, 0.14, s * (len / 2 - 0.3), g, 1, 1, 1, { metal: 0.6, rough: 0.2 }));
        scene.add(g); return g;
      });
      const rails = [0, 1].map(() => { const r = T.mesh(new THREE.CylinderGeometry(0.12, 0.12, 8.6, 12), T.mat(0x9b6a3c), 0, 0.75, 0, scene); return r; });
      const noteTex = T.iconTex('music');
      const notes = [];
      let por = false;
      function layout() {
        por = T.portrait();
        bars.forEach((b, i) => { if (por) { b.position.set(0, 1.0, (i - 3.5) * 1.02); b.rotation.y = Math.PI / 2; } else { b.position.set((i - 3.5) * 1.02, 1.0, 0); b.rotation.y = 0; } b.userData.baseY = 1.0; });
        rails.forEach((r, k) => { const s = k ? 1 : -1; if (por) { r.position.set(s * 0.8, 0.82, 0); r.rotation.set(Math.PI / 2, 0, 0); } else { r.position.set(0, 0.82, s * 0.8); r.rotation.set(0, 0, Math.PI / 2); } });
      }
      function resize() { layout(); if (por) T.fit(cam, new V3(0, 0.9, 0.3), 4.6, 8.8, 1.15); else T.fit(cam, new V3(0, 0.9, 0.2), 9.0, 4.8, 0.85); }
      resize();
      function play(i, demo) {
        const b = bars[i]; T.sfx('note', T.mf(MIDI[i]));
        b.userData.mat.emissiveIntensity = 0.7; T.tween(b.userData.mat, { emissiveIntensity: 0 }, 0.6, 'outQuad');
        T.killTweens(b.position); b.position.y = 0.85; T.tween(b.position, { y: 1.0 }, 0.4, 'outElastic');
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: noteTex, transparent: true, color: COLS[i] })); s.scale.set(0.8, 0.8, 1); s.position.copy(b.position).add(new V3(T.rand(-0.3, 0.3), 0.5, 0)); scene.add(s); notes.push({ s, life: 1.4, vx: T.rand(-0.5, 0.5) });
        if (!demo && T.bunny.mode === 'idle') T.bunny.play('dance', 1.2);
      }
      const L = ctx.level, ROUNDS = 5; let round = 0, seq = [], pos = 0, busy = true;
      function makeSeq() { const len = [1, 2, 3][L - 1] + Math.floor(round / 2); seq = []; for (let i = 0; i < len; i++) { let n; do { n = T.ri(0, 7); } while (seq.length && n === seq[seq.length - 1]); seq.push(n); } }
      function demo(first) {
        busy = true; pos = 0; T.say(first ? 'Listen to me, then copy!' : 'Listen!');
        seq.forEach((n, i) => T.after(1.1 + i * 0.7, () => play(n, true)));
        T.after(1.1 + seq.length * 0.7 + 0.2, () => { busy = false; T.say('Your turn!'); });
      }
      makeSeq(); T.after(0.6, () => demo(true));
      return {
        scene, cam, resize,
        instruct() { if (!busy) demo(false); },
        update(dt) { for (const n of notes.slice()) { n.life -= dt; n.s.position.y += dt * 1.6; n.s.position.x += n.vx * dt; n.s.material.opacity = Math.min(1, n.life); if (n.life <= 0) { scene.remove(n.s); notes.splice(notes.indexOf(n), 1); } } },
        down(p) {
          const h = T.pick(p, cam, bars); const b = h && T.tagged(h.object, 'bar'); if (!b) return;
          const i = b.userData.i; play(i);
          if (busy) return;
          if (i === seq[pos]) {
            pos++;
            if (pos >= seq.length) { busy = true; round++; ctx.progress(round, ROUNDS); T.after(0.5, () => { T.sfx('good'); T.bunny.play('cheer', 1.5); T.say(T.pickOne(['Wonderful!', 'Super music!', 'You did it!', 'Beautiful!'])); bars.forEach((bb, k) => T.after(0.6 + k * 0.05, () => T.jump(bb, 0.3, 0.3))); });
              if (round >= ROUNDS) T.after(2.0, () => ctx.done()); else T.after(1.8, () => { makeSeq(); demo(false); }); }
          } else { busy = true; T.after(0.5, () => { T.sfx('oops'); T.say('Oops! Listen again.'); }); T.after(1.6, () => demo(false)); }
        },
        move() {}, up() {},
        debug: { expect: () => (busy ? null : bars[seq[pos]]), st: () => JSON.stringify({ seq, pos, busy, round }) }
      };
    } });

  /* ================= 9. MAGIC COLORING ================= */
  function part(name, parent) { const g = new THREE.Group(); g.userData = { tag: 'part', name, painted: false }; parent.add(g); return g; }
  function pm() { return T.mat(0xf4f1f8, { rough: 0.5, unique: true }); }
  const MODELS = {
    car(g) { const p1 = part('body', g), p2 = part('roof', g), p3 = part('wheels', g), p4 = part('windows', g), p5 = part('lights', g);
      const m1 = pm(), m2 = pm(), m3 = pm(), m4 = pm(), m5 = pm();
      T.mesh(T.rbox(3.6, 1.0, 1.9, 0.35), m1, 0, 1.0, 0, p1); T.mesh(T.rbox(2.0, 1.0, 1.7, 0.35), m2, -0.2, 1.85, 0, p2);
      [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => { const w = T.mesh(T.geo('cw', () => new THREE.CylinderGeometry(0.5, 0.5, 0.4, 24)), m3, sx * 1.15, 0.5, sz * 0.9, p3); w.rotation.x = Math.PI / 2; }));
      [-1, 1].forEach((sz) => { T.mesh(new THREE.BoxGeometry(0.75, 0.55, 0.05), m4, -0.6, 1.9, sz * 0.86, p4); T.mesh(new THREE.BoxGeometry(0.75, 0.55, 0.05), m4, 0.25, 1.9, sz * 0.86, p4); });
      [-1, 1].forEach((sz) => T.ball(0.18, m5, 1.8, 1.1, sz * 0.6, p5)); return { name: 'car', size: [4.6, 3] }; },
    house(g) { const p1 = part('walls', g), p2 = part('roof', g), p3 = part('door', g), p4 = part('windows', g), p5 = part('chimney', g);
      T.mesh(T.rbox(3, 2.4, 2.6, 0.12), pm(), 0, 1.2, 0, p1); const r = T.mesh(new THREE.ConeGeometry(2.5, 1.6, 4), pm(), 0, 3.2, 0, p2); r.rotation.y = Math.PI / 4;
      T.mesh(T.rbox(0.8, 1.3, 0.2, 0.08), pm(), 0, 0.66, 1.32, p3); const wm = pm(); [-1, 1].forEach((s) => T.mesh(T.rbox(0.7, 0.7, 0.16, 0.06), wm, s * 0.95, 1.55, 1.32, p4));
      T.mesh(T.rbox(0.5, 1.1, 0.5, 0.06), pm(), 0.85, 3.4, -0.3, p5); return { name: 'house', size: [4.4, 4.6] }; },
    fish(g) { const p1 = part('body', g), p2 = part('tail', g), p3 = part('fins', g), p4 = part('stripes', g), p5 = part('bubbles', g);
      T.ball(1.2, pm(), 0, 1.8, 0, p1, 1.3, 1, 0.75); const t = T.mesh(new THREE.ConeGeometry(0.9, 1.2, 4), pm(), -1.9, 1.8, 0, p2); t.rotation.z = Math.PI / 2; t.scale.z = 0.35;
      const fm = pm(); const tf = T.mesh(new THREE.ConeGeometry(0.55, 0.9, 4), fm, -0.1, 2.95, 0, p3); tf.scale.z = 0.3; tf.rotation.z = 0.3; [-1, 1].forEach((s) => { const f = T.ball(0.3, fm, 0.1, 1.45, s * 0.85, p3, 1.4, 0.6, 0.4); f.rotation.y = s * 0.5; });
      const sm = pm(); [-0.35, 0.3].forEach((x) => { const s = T.mesh(new THREE.TorusGeometry(1.0, 0.1, 8, 32, Math.PI), sm, x, 1.8, 0, p4); s.rotation.z = -Math.PI / 2; s.scale.set(1, 0.9, 0.85); });
      const bm = pm(); [[1.9, 3.0, 0.22], [2.3, 3.7, 0.16], [2.0, 4.3, 0.12]].forEach(([x, y, r]) => T.ball(r, bm, x, y, 0, p5));
      [-1, 1].forEach((s) => { T.ball(0.2, 0xffffff, 0.95, 2.0, s * 0.62, g); T.ball(0.1, 0x2a2140, 1.05, 2.02, s * 0.75, g); }); return { name: 'fish', size: [5.2, 4.6] }; },
    rocket(g) { const p1 = part('body', g), p2 = part('nose', g), p3 = part('fins', g), p4 = part('window', g), p5 = part('flame', g);
      T.mesh(new THREE.CylinderGeometry(0.85, 0.85, 2.6, 32), pm(), 0, 2.1, 0, p1); T.mesh(new THREE.ConeGeometry(0.85, 1.3, 32), pm(), 0, 4.05, 0, p2);
      const fm = pm(); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; const f = T.mesh(T.rbox(0.18, 1.1, 0.9, 0.06), fm, Math.sin(a) * 0.95, 1.2, Math.cos(a) * 0.95, p3); f.rotation.y = a; }
      const w = T.mesh(new THREE.TorusGeometry(0.4, 0.1, 10, 24), pm(), 0, 2.6, 0.85, p4); T.mesh(new THREE.CircleGeometry(0.35, 24), T.mat(0x9fe3ff, { rough: 0.1 }), 0, 2.6, 0.84, g);
      const fl = T.mesh(new THREE.ConeGeometry(0.55, 1.1, 20), pm(), 0, 0.25, 0, p5); fl.rotation.x = Math.PI; return { name: 'rocket', size: [3.4, 5.2] }; }
  };
  const PAINTS = [['red', 0xff4b5c], ['orange', 0xff9a3c], ['yellow', 0xffd93d], ['green', 0x4cd964], ['blue', 0x3fa7ff], ['purple', 0xa66cff], ['pink', 0xff7eb9], ['brown', 0x9b6a3c], ['rainbow', -1]];
  reg({ id: 'color', name: 'Magic Coloring', icon: 'brush', color: 0xffc23a, learn: 'Colours and creativity',
    create(ctx) {
      const { scene, cam, dark } = T.stage({ top: 0xfff4d6, bot: 0xfffaf0, nTop: 0x1c1640, nBot: 0x3a2e66 });
      T.mesh(new THREE.PlaneGeometry(60, 30), T.mat(dark ? 0x3a3270 : 0xfff0d6, { rough: 1 }), 0, 8, -8, scene).castShadow = false;
      T.floor(scene, dark ? 0x4a3a70 : 0xffe0b8);
      // paint splats on the floor
      for (let i = 0; i < 10; i++) { const s = T.mesh(new THREE.CircleGeometry(T.rand(0.3, 0.8), 16), T.mat(PAINTS[i % 8][1], { rough: 0.8 }), T.rand(-9, 9), 0.01, T.rand(-5, 6), scene); s.rotation.x = -Math.PI / 2; s.castShadow = false; }
      const table = T.mesh(new THREE.CylinderGeometry(2.8, 3.0, 0.5, 40), T.mat(dark ? 0x8a7ac8 : 0xb9a6ff, { rough: 0.4 }), 0, 0.25, 0, scene);
      const turn = new THREE.Group(); turn.position.y = 0.5; scene.add(turn);
      const keys = Object.keys(MODELS); const mk = keys[T.S.model % keys.length]; T.S.model++; T.save();
      const info = MODELS[mk](turn); T.shadowy(turn); turn.rotation.y = -0.5;
      const parts = []; turn.traverse((o) => { if (o.userData.tag === 'part') parts.push(o); });
      function resize() { const w = Math.max(info.size[0], 4.8) + 3.2, h = info.size[1] + 3.6; T.fit(cam, new V3(0, info.size[1] / 2 - 0.4, 0), w, h, 0.36); }
      resize();
      let cur = 4, painted = 0, finished = false;
      // palette (DOM)
      const pal = document.createElement('div'); pal.className = 'palette';
      pal.innerHTML = PAINTS.map((p, i) => `<button class="paint${i === cur ? ' on' : ''}" data-i="${i}" aria-label="${p[0]}" style="--c:${p[1] < 0 ? 'conic-gradient(#ff4b5c,#ffd93d,#4cd964,#3fa7ff,#a66cff,#ff4b5c)' : T.css(p[1])}"></button>`).join('');
      document.getElementById('gameHud').appendChild(pal);
      pal.addEventListener('pointerdown', (e) => { const b = e.target.closest('.paint'); if (!b) return; e.stopPropagation(); cur = +b.dataset.i; pal.querySelectorAll('.paint').forEach((x) => x.classList.toggle('on', x === b)); T.sfx('tap'); T.say(cap(PAINTS[cur][0]) + '!'); });
      function paint(pt, at) {
        let hex = PAINTS[cur][1]; if (hex < 0) hex = new THREE.Color().setHSL(Math.random(), 0.8, 0.6).getHex();
        const target = new THREE.Color(hex), mats = new Set(); pt.traverse((o) => { if (o.isMesh) mats.add(o.material); });
        mats.forEach((m) => { const from = m.color.clone(), o = { k: 0 }; T.tween(o, { k: 1 }, 0.35, 'outQuad'); const iv = setInterval(() => { m.color.copy(from).lerp(target, o.k); if (o.k >= 1) clearInterval(iv); }, 16); });
        T.sfx('splash'); T.burst(scene, at, [hex, 0xffffff], 14, 0.1, 3);
        if (!pt.userData.painted) { pt.userData.painted = true; painted++; ctx.progress(painted, parts.length); }
        if (painted >= parts.length && !finished) { finished = true; T.after(0.8, () => { T.sfx('win'); T.say('Beautiful! What a wonderful ' + info.name + '!'); T.bunny.play('clap', 2); T.tween(turn.rotation, { y: turn.rotation.y + Math.PI * 2 }, 2, 'inOut'); }); T.after(3.2, () => ctx.done()); }
      }
      let sx = 0, lx = 0, moved = 0, down = false;
      return {
        scene, cam, resize,
        instruct() { T.say('Pick a colour, then tap the ' + info.name + ' to paint it! Drag to spin it around.'); },
        update() {},
        down(p) { down = true; sx = lx = p.x; moved = 0; },
        move(p) { if (!down) return; const dx = p.x - lx; lx = p.x; moved += Math.abs(dx); if (moved > 8) turn.rotation.y += dx * 0.012; },
        up(p) { if (!down) return; down = false; if (moved > 8) return; const h = T.pick(p, cam, parts); const pt = h && T.tagged(h.object, 'part'); if (pt) paint(pt, h.point); },
        dispose() { pal.remove(); },
        debug: { parts: () => parts.filter((x) => !x.userData.painted).map((x) => x.children[0]) }
      };
    } });

  /* ================= 10. FISHING POND ================= */
  reg({ id: 'fishing', name: 'Fishing Pond', icon: 'fish', color: 0x2fa8e0, learn: 'Colours, counting and numbers 1 to 6',
    create(ctx) {
      const { scene, cam, dark } = T.stage({ top: 0x7fd8ff, bot: 0xe4fbff, nTop: 0x0f143f, nBot: 0x2e3f80 });
      T.floor(scene, dark ? 0x2f6b4a : 0x8be26a); T.hills(scene, dark, -22); T.cloudsBg(scene, dark, 4, 8, -24);
      const RX = 6.2, RZ = 3.5;
      const water = T.mesh(new THREE.CircleGeometry(1, 64), T.mat(dark ? 0x2a5fb0 : 0x46bff2, { rough: 0.15, metal: 0.1 }), 0, 0.03, 0, scene);
      water.rotation.x = -Math.PI / 2; water.scale.set(RX, RZ, 1); water.castShadow = false;
      const deep = T.mesh(new THREE.CircleGeometry(1, 48), T.mat(dark ? 0x22508f : 0x34a6dd, { rough: 0.2 }), 0, 0.035, 0, scene);
      deep.rotation.x = -Math.PI / 2; deep.scale.set(RX * 0.55, RZ * 0.5, 1); deep.castShadow = false;
      for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; T.ball(0.32 + (i % 3) * 0.06, [0xb9b4c9, 0xa59fb8, 0xcfc9dc][i % 3], Math.cos(a) * (RX + 0.25), 0.08, Math.sin(a) * (RZ + 0.25), scene, 1, 0.55, 1, { rough: 0.9 }); }
      // lily pads with flowers, reeds
      [[-4.3, -1.6, 0], [4.6, -1.2, 1], [-2.4, 2.4, 0], [3.2, 2.2, 1]].forEach(([x, z, f]) => {
        const pad = T.mesh(T.geo('lily', () => new THREE.CylinderGeometry(0.6, 0.6, 0.05, 20, 1, false, 0.4, Math.PI * 1.8)), T.mat(0x3fbf5f, { rough: 0.6 }), x, 0.08, z, scene); pad.castShadow = false;
        if (f) { for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; T.ball(0.13, 0xff9ccc, x + Math.cos(a) * 0.14, 0.2, z + Math.sin(a) * 0.14, scene, 1, 0.6, 1); } T.ball(0.09, 0xffd93d, x, 0.26, z, scene); }
      });
      [[-6.8, -2.4], [-7.1, -1.8], [6.9, -2.6], [7.2, -1.9], [-6.5, 2.8], [6.6, 2.6]].forEach(([x, z], k) => {
        T.mesh(T.geo('reed', () => new THREE.CylinderGeometry(0.05, 0.07, 1.8, 6)), T.mat(0x4caf50), x, 0.9, z, scene);
        T.ball(0.12, 0x8a5a2e, x, 1.75, z, scene, 1, 2.6, 1);
      });
      // bucket on the bank
      const bucket = new THREE.Group(); bucket.position.set(T.portrait() ? 3.6 : 7.6, 0, T.portrait() ? 4.6 : 2.4); scene.add(bucket);
      T.mesh(T.geo('fbkt', () => new THREE.CylinderGeometry(0.8, 0.6, 1.1, 24, 1, true)), T.mat(0x3fa7ff, { rough: 0.4, side: THREE.DoubleSide }), 0, 0.55, 0, bucket);
      T.mesh(T.geo('fbkb', () => new THREE.CircleGeometry(0.6, 24)), T.mat(0x2b7fd0), 0, 0.03, 0, bucket).rotation.x = -Math.PI / 2;
      const bw = T.mesh(T.geo('fbkw', () => new THREE.CircleGeometry(0.74, 24)), T.mat(0x7fd8ff, { rough: 0.1 }), 0, 0.9, 0, bucket); bw.rotation.x = -Math.PI / 2;
      T.mesh(T.geo('fbkr', () => new THREE.TorusGeometry(0.8, 0.06, 8, 28)), T.mat(0xffffff), 0, 1.1, 0, bucket).rotation.x = Math.PI / 2;
      T.shadowy(bucket);
      // fish
      const L = ctx.level;
      const nFish = [6, 7, 6][L - 1];
      const cols = T.shuffle(T.COLORS.slice());
      const fishes = [];
      function makeFish(col, num) {
        const g = new THREE.Group(); g.userData = { tag: 'fish', col, num, caught: false };
        const body = new THREE.Group(); g.add(body);
        T.ball(0.6, col.hex, 0, 0, 0, body, 1.3, 0.9, 0.72, { rough: 0.35 });
        T.ball(0.5, 0xfff3e0, 0.18, -0.16, 0, body, 1.05, 0.55, 0.62, { rough: 0.5 });
        const tail = new THREE.Group(); tail.position.set(-0.75, 0, 0); body.add(tail); g.userData.tail = tail;
        const tm = T.mesh(T.geo('ftail', () => new THREE.ConeGeometry(0.42, 0.6, 4)), T.mat(col.hex, { rough: 0.4 }), -0.25, 0, 0, tail); tm.rotation.z = Math.PI / 2; tm.scale.set(1, 1, 0.35);
        const fin = T.mesh(T.geo('ffin', () => new THREE.ConeGeometry(0.22, 0.42, 4)), T.mat(col.hex, { rough: 0.4 }), -0.05, 0.55, 0, body); fin.rotation.z = -0.5; fin.scale.set(1, 1, 0.3);
        [-1, 1].forEach((sd) => { T.ball(0.13, 0xffffff, 0.45, 0.14, sd * 0.33, body); T.ball(0.08, 0x2a2140, 0.5, 0.15, sd * 0.4, body, 1, 1.1, 0.7, { rough: 0.25 }); T.ball(0.03, 0xffffff, 0.53, 0.19, sd * 0.46, body); });
        T.ball(0.06, 0xff6f91, 0.76, -0.06, 0, body, 0.8, 0.6, 1.4);
        if (num) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.textTex(String(num), { color: '#ffffff', strokeColor: '#3b2b4f', stroke: 18, size: 170 }), depthTest: false })); sp.scale.set(0.95, 0.95, 1); sp.position.set(0, 0.95, 0); sp.renderOrder = 5; g.add(sp); }
        g.scale.setScalar(L === 1 ? 1.15 : 1.0);
        return g;
      }
      const NUMS = T.shuffle([1, 2, 3, 4, 5, 6]);
      for (let i = 0; i < nFish; i++) {
        const col = L === 2 ? cols[i % 4] : cols[i % cols.length];
        const f = makeFish(col, L === 3 ? NUMS[i] : 0);
        const lane = i % 3;
        f.userData.r = [0.38, 0.62, 0.84][lane]; f.userData.dir = lane % 2 ? -1 : 1;
        f.userData.a = (i / nFish) * Math.PI * 2 + lane * 0.6; f.userData.w = (L === 1 ? 0.22 : 0.18) + (i % 2) * 0.05; f.userData.ph = Math.random() * 6;
        scene.add(f); T.shadowy(f, false, false); fishes.push(f);
      }
      // what to catch
      const total = L === 3 ? 6 : 5;
      let caught = 0, busy = false, idle = 0, lastSay = 0, target = null;
      function speak(t) { const n = performance.now(); if (n - lastSay > 1300) { lastSay = n; T.say(t); } }
      function live() { return fishes.filter((f) => !f.userData.caught); }
      function pickTarget() {
        if (L === 1) { target = null; return; }
        if (L === 3) { const n = caught + 1; target = { num: n }; ctx.goal({ text: String(n) }); return; }
        const c = T.pickOne(live()).userData.col; target = { col: c }; ctx.goal({ color: T.css(c.hex) });
      }
      const isTarget = (f) => !target || (target.col ? f.userData.col === target.col : f.userData.num === target.num);
      function clue() {
        if (L === 1) T.say('Tap a fish to catch it!');
        else if (L === 2) T.say('Catch the ' + target.col.name + ' fish!');
        else T.say(caught === 0 ? 'Catch the fish in order. Start with number one!' : 'Now catch number ' + target.num + '!');
      }
      // keep at least one fish of the target colour in the pond for level 2
      function refill() {
        if (L === 1 || L === 3) return;
        while (live().length < 4) { const col = cols[Math.floor(Math.random() * 4)]; const f = makeFish(col, 0); f.userData.r = T.pickOne([0.38, 0.62, 0.84]); f.userData.dir = Math.random() < 0.5 ? 1 : -1; f.userData.a = Math.random() * 6.28; f.userData.w = 0.2; f.userData.ph = Math.random() * 6; scene.add(f); T.shadowy(f, false, false); fishes.push(f); T.popIn(f, 0, 1); }
      }
      function catchFish(f) {
        busy = true; f.userData.caught = true; idle = 0;
        const st = f.position.clone(), end = bucket.position.clone().setY(1.0), arc = { k: 0 };
        T.sfx('splash'); T.burst(scene, st.clone().setY(0.3), [0xffffff, 0x9fe4ff, 0x46bff2], 22, 0.12, 4);
        f.userData.flying = true;
        T.tween(arc, { k: 1 }, 1.0, 'inOut', () => {
          f.userData.flying = false; T.sfx('coin'); T.wiggle(bucket); T.burst(scene, end.clone().setY(1.4), [f.userData.col.hex, 0xffd93d, 0xffffff], 16);
          T.tween(f.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.25, 'inQuad', () => { scene.remove(f); });
          caught++; ctx.progress(caught, total); T.bunny.play(caught >= total ? 'cheer' : 'clap', 1.3);
          if (caught >= total) { ctx.goal(null); T.after(0.4, () => { T.say('You caught all the fish! Hooray!'); T.confetti(); }); T.after(2.8, () => ctx.done()); return; }
          refill();
          const praise = T.pickOne(['Splash! You got it!', 'Yummy fish! Well done!', 'Great catch!']);
          if (L === 3) { pickTarget(); T.say(caught === 1 ? 'Number one! Now catch number two!' : 'Now catch number ' + target.num + '!'); }
          else if (L === 2) { pickTarget(); T.sayChain([praise, 'Catch the ' + target.col.name + ' fish!']); }
          else T.say(praise + (caught === total - 1 ? ' One more!' : ''));
          T.after(0.3, () => { busy = false; });
        });
        f.userData.arc = arc; f.userData.st = st; f.userData.end = end;
      }
      function resize() { const p = T.portrait(); bucket.position.set(p ? 3.2 : 7.5, 0, p ? 6.0 : -0.6); T.fit(cam, new V3(p ? 0 : 0.8, 0, p ? 1.8 : 0.2), p ? 12.6 : 17.4, p ? 12.5 : 8.8, 0.95); }
      resize(); pickTarget(); T.after(0.6, clue);
      return {
        scene, cam, resize,
        instruct() { clue(); },
        update(dt, t) {
          idle += dt;
          deep.scale.x = RX * (0.55 + Math.sin(t * 0.8) * 0.01);
          fishes.forEach((f) => {
            const u = f.userData;
            if (u.flying) {
              const k = u.arc.k, p = u.st.clone().lerp(u.end, k); p.y = u.st.y + Math.sin(k * Math.PI) * 2.2 + (u.end.y - u.st.y) * k; f.position.copy(p);
              f.rotation.set(0, Math.atan2(-(u.end.z - u.st.z), u.end.x - u.st.x), Math.cos(k * Math.PI) * 0.9); u.tail.rotation.y = Math.sin(t * 30) * 0.6; return;
            }
            if (u.caught) return;
            u.a += u.w * u.dir * dt;
            const x = Math.cos(u.a) * RX * u.r, z = Math.sin(u.a) * RZ * u.r;
            const dx = -Math.sin(u.a) * RX * u.r * u.dir, dz = Math.cos(u.a) * RZ * u.r * u.dir;
            f.position.set(x, 0.16 + Math.sin(t * 2.4 + u.ph) * 0.07, z);
            f.rotation.set(0, Math.atan2(-dz, dx), Math.sin(t * 2.4 + u.ph) * 0.08);
            u.tail.rotation.y = Math.sin(t * 8 + u.ph) * 0.45;
          });
          if (idle > 7 && !busy) { idle = 0; const f = live().find(isTarget); if (f) { T.jump(f, 0.9, 0.55); T.burst(scene, f.position.clone().setY(0.4), [0xffffff, 0x9fe4ff], 10, 0.08, 2); } }
        },
        down(p) {
          if (busy) return; idle = 0;
          const h = T.pick(p, cam, live()); if (!h) return; const f = T.tagged(h.object, 'fish'); if (!f || f.userData.caught) return;
          if (isTarget(f)) catchFish(f);
          else {
            T.sfx('boing'); f.userData.a += 0.5 * f.userData.dir; T.wiggle(f.children[0]);
            if (L === 2) speak('That is the ' + f.userData.col.name + ' fish. Catch the ' + target.col.name + ' fish!');
            else speak('That is number ' + f.userData.num + '. Find number ' + target.num + '!');
          }
        },
        move() {}, up() {},
        debug: { next: () => (busy ? null : live().find(isTarget)) }
      };
    } });
})(window.TFW);
