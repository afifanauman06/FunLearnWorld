/* Tiny Fun World - Pip, the HunarWinds bunny companion (original 3D character) */
'use strict';
(function (T) {
  T.COSTUMES = [
    { id: 'none', name: 'Just Pip', stars: 0, icon: 'bunny' },
    { id: 'party', name: 'Party hat', stars: 0, icon: 'balloon' },
    { id: 'bow', name: 'Pink bow', stars: 4, icon: 'heart' },
    { id: 'glasses', name: 'Sunglasses', stars: 8, icon: 'sun' },
    { id: 'crown', name: 'Crown', stars: 12, icon: 'crown' },
    { id: 'chef', name: 'Chef hat', stars: 18, icon: 'chef' },
    { id: 'flowers', name: 'Flower crown', stars: 24, icon: 'flower' },
    { id: 'wizard', name: 'Wizard hat', stars: 32, icon: 'moon' },
    { id: 'cape', name: 'Super cape', stars: 40, icon: 'rocket' },
    { id: 'cap', name: 'Sports cap', stars: 2, icon: 'cap' },
    { id: 'bowtie', name: 'Bow tie', stars: 6, icon: 'bowtie' },
    { id: 'pirate', name: 'Pirate hat', stars: 15, icon: 'pirate' },
    { id: 'cowboy', name: 'Cowboy hat', stars: 21, icon: 'cowboy' },
    { id: 'tiara', name: 'Princess tiara', stars: 28, icon: 'tiara' },
    { id: 'mask', name: 'Hero mask', stars: 36, icon: 'mask' },
    { id: 'headphones', name: 'Headphones', stars: 45, icon: 'headphones' },
    { id: 'unicorn', name: 'Unicorn horn', stars: 55, icon: 'unicorn' },
    { id: 'astronaut', name: 'Space helmet', stars: 70, icon: 'helmet' }
  ].sort((a, b) => a.stars - b.stars);

  T.makeBunny = function () {
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(28, 1, 0.1, 60);
    cam.position.set(0, 1.9, 9.8); cam.lookAt(0, 1.8, 0);
    const hemi = new THREE.HemisphereLight(0xffffff, 0x9988bb, 0.62); scene.add(hemi);
    const key = new THREE.DirectionalLight(0xffffff, 0.7); key.position.set(3, 5, 6); scene.add(key);
    const rim = new THREE.DirectionalLight(0xbfe8ff, 0.45); rim.position.set(-4, 3, -3); scene.add(rim);

    const fur = T.mat(0xc6b4ff, { rough: 0.75 }), cream = T.mat(0xfff5e6, { rough: 0.8 }), pink = T.mat(0xff9ec7, { rough: 0.6 });
    const dark = T.mat(0x2a2140, { rough: 0.25 }), white = T.mat(0xffffff, { rough: 0.2 }), scarfM = T.mat(0x19c3b4, { rough: 0.6 });
    const root = new THREE.Group(); scene.add(root);
    const body = new THREE.Group(); root.add(body);
    T.ball(0.78, fur, 0, 0.92, 0, body, 1, 1.05, 0.9);
    T.ball(0.56, cream, 0, 0.85, 0.36, body, 1, 1.1, 0.62);
    // feet
    const feet = [-1, 1].map((s) => T.ball(0.28, cream, s * 0.34, 0.14, 0.28, body, 1, 0.55, 1.5));
    T.ball(0.22, cream, 0, 0.72, -0.74, body); // tail
    // scarf
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.13, 12, 32), scarfM); scarf.rotation.x = Math.PI / 2; scarf.position.y = 1.5; body.add(scarf);
    const tail = T.mesh(T.rbox(0.24, 0.5, 0.1, 0.05), scarfM, 0.28, 1.25, 0.42, body); tail.rotation.z = 0.25;
    // arms
    const arms = [-1, 1].map((s) => {
      const piv = new THREE.Group(); piv.position.set(s * 0.64, 1.3, 0.08); body.add(piv);
      T.ball(0.19, fur, 0, -0.3, 0, piv, 1, 2.0, 1);
      T.ball(0.17, cream, 0, -0.62, 0.02, piv);
      piv.rotation.z = s * 0.35; return piv;
    });
    // head
    const head = new THREE.Group(); head.position.y = 2.15; body.add(head);
    T.ball(0.74, fur, 0, 0, 0, head, 1.1, 0.96, 0.95);
    T.ball(0.33, cream, 0, -0.2, 0.55, head, 1.3, 0.85, 0.8);
    T.ball(0.1, pink, 0, -0.07, 0.83, head, 1.2, 0.9, 1);
    const mouth = T.ball(0.09, T.mat(0x7a2348, { rough: 0.4 }), 0, -0.33, 0.8, head, 1.3, 0.5, 0.6);
    const eyes = [-1, 1].map((s) => {
      const g = new THREE.Group(); g.position.set(s * 0.28, 0.1, 0.6); head.add(g);
      T.ball(0.13, dark, 0, 0, 0, g, 1, 1.15, 0.8);
      T.ball(0.045, white, 0.04, 0.06, 0.1, g);
      T.ball(0.02, white, -0.03, -0.04, 0.1, g);
      return g;
    });
    [-1, 1].forEach((s) => { const b = T.ball(0.12, T.mat(0xff8fbf, { transparent: true, opacity: 0.55 }), s * 0.5, -0.17, 0.5, head, 1.2, 0.7, 0.4); b.castShadow = false; });
    // ears
    const ears = [-1, 1].map((s) => {
      const piv = new THREE.Group(); piv.position.set(s * 0.3, 0.55, -0.05); head.add(piv);
      T.ball(0.22, fur, 0, 0.62, 0, piv, 1, 3.0, 0.55);
      T.ball(0.13, pink, 0, 0.62, 0.07, piv, 1, 2.6, 0.4);
      piv.rotation.z = s * -0.18; if (s > 0) { piv.rotation.z = -0.55; piv.rotation.x = 0.25; }
      return piv;
    });
    const costume = new THREE.Group(); head.add(costume);
    const back = new THREE.Group(); body.add(back);

    function buildCostume(id) {
      while (costume.children.length) costume.remove(costume.children[0]);
      while (back.children.length) back.remove(back.children[0]);
      if (id === 'party') {
        const tex = T.canvasTex(128, 128, (x) => { const c = ['#ff4b5c', '#ffd93d', '#3fa7ff', '#4cd964']; for (let i = 0; i < 8; i++) { x.fillStyle = c[i % 4]; x.fillRect(0, i * 16, 128, 16); } });
        const hat = T.mesh(new THREE.ConeGeometry(0.32, 0.8, 32), T.mat(0xffffff, { map: tex }), -0.25, 0.85, 0, costume); hat.rotation.z = 0.3;
        T.ball(0.1, 0xff7eb9, -0.38, 1.26, 0, costume);
      } else if (id === 'bow') {
        [-1, 1].forEach((s) => { const c = T.mesh(new THREE.ConeGeometry(0.16, 0.32, 16), T.mat(0xff6fb0), s * 0.16 - 0.38, 0.7, 0.1, costume); c.rotation.z = s * Math.PI / 2; });
        T.ball(0.08, 0xff4f9a, -0.38, 0.7, 0.12, costume);
      } else if (id === 'glasses') {
        [-1, 1].forEach((s) => { const r = T.mesh(new THREE.TorusGeometry(0.16, 0.035, 8, 24), T.mat(0xff4b5c), s * 0.28, 0.1, 0.72, costume); T.mesh(new THREE.CircleGeometry(0.15, 24), T.mat(0x223355, { transparent: true, opacity: 0.75 }), s * 0.28, 0.1, 0.73, costume); r.castShadow = false; });
        T.mesh(new THREE.BoxGeometry(0.22, 0.04, 0.04), T.mat(0xff4b5c), 0, 0.12, 0.74, costume);
      } else if (id === 'crown') {
        const gold = T.mat(0xffcc33, { rough: 0.25, metal: 0.4 });
        T.mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.26, 24, 1, true), Object.assign(gold.clone(), { side: THREE.DoubleSide }), 0, 0.72, 0, costume);
        for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const sp = T.mesh(new THREE.ConeGeometry(0.08, 0.2, 8), gold, Math.sin(a) * 0.37, 0.92, Math.cos(a) * 0.37, costume); T.ball(0.045, [0xff4b5c, 0x3fa7ff, 0x4cd964][i % 3], Math.sin(a) * 0.38, 0.72, Math.cos(a) * 0.38, costume); sp.castShadow = false; }
      } else if (id === 'chef') {
        T.mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.3, 24), T.mat(0xffffff, { rough: 0.9 }), 0, 0.7, 0, costume);
        [[0, 1.0, 0, 0.32], [-0.22, 0.95, 0, 0.24], [0.22, 0.95, 0, 0.24], [0, 0.95, 0.2, 0.22], [0, 0.95, -0.2, 0.22]].forEach(([x, y, z, r]) => T.ball(r, 0xffffff, x, y, z, costume, 1, 1, 1, { rough: 0.9 }));
      } else if (id === 'flowers') {
        const ring = T.mesh(new THREE.TorusGeometry(0.5, 0.05, 8, 32), T.mat(0x4cd964), 0, 0.5, 0, costume); ring.rotation.x = Math.PI / 2 + 0.15;
        for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; T.ball(0.1, [0xff7eb9, 0xffd93d, 0xffffff, 0xa66cff][i % 4], Math.sin(a) * 0.5, 0.5 + Math.cos(a) * 0.07, Math.cos(a) * 0.5, costume); }
      } else if (id === 'wizard') {
        const tex = T.canvasTex(128, 128, (x) => { x.fillStyle = '#5b3cc4'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#ffd93d'; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc((i * 37) % 128, (i * 53) % 128, 5, 0, 7); x.fill(); } });
        const hat = T.mesh(new THREE.ConeGeometry(0.42, 1.1, 32), T.mat(0xffffff, { map: tex }), 0, 1.05, -0.05, costume); hat.rotation.x = -0.15;
        const brim = T.mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.05, 32), T.mat(0x5b3cc4), 0, 0.55, 0, costume); brim.castShadow = false;
      } else if (id === 'cap') {
        const capM = T.mat(0x3fa7ff, { rough: 0.6 });
        T.mesh(new THREE.SphereGeometry(0.66, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), capM, 0, 0.42, 0, costume).scale.set(1.12, 0.62, 1.05);
        const bill = T.mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 24, 1, false, -Math.PI / 2, Math.PI), T.mat(0x1f6fd0), 0, 0.44, 0.55, costume); bill.rotation.x = 0.12;
        T.ball(0.08, 0xffd93d, 0, 0.83, 0, costume);
        const star = T.mesh(new THREE.ExtrudeGeometry(T.starShape(0.13, 0.06), { depth: 0.02, bevelEnabled: false }), T.mat(0xffffff), 0, 0.62, 0.62, costume); star.rotation.x = -0.5;
      } else if (id === 'bowtie') {
        [-1, 1].forEach((s) => { const c = T.mesh(new THREE.ConeGeometry(0.14, 0.26, 4), T.mat(0xff4b5c), s * 0.14, 1.38, 0.55, back); c.rotation.z = s * Math.PI / 2; c.scale.z = 0.4; });
        T.ball(0.07, 0xd8173a, 0, 1.38, 0.58, back);
      } else if (id === 'pirate') {
        const blk = T.mat(0x2a2140, { rough: 0.6 });
        const hat = T.mesh(new THREE.CylinderGeometry(0.25, 0.95, 0.55, 3), blk, 0, 0.82, 0.15, costume); hat.rotation.y = Math.PI / 6; hat.rotation.x = -0.2; hat.scale.z = 0.65;
        T.ball(0.11, 0xffffff, 0, 0.92, 0.55, costume, 1, 1, 0.4); [-1, 1].forEach((s) => T.mesh(new THREE.BoxGeometry(0.24, 0.05, 0.03), T.mat(0xffffff), 0, 0.76, 0.56, costume).rotation.z = s * 0.6);
        const patch = T.ball(0.13, blk, 0.28, 0.1, 0.68, costume, 1, 1.1, 0.35); patch.castShadow = false;
        const band = T.mesh(new THREE.TorusGeometry(0.74, 0.02, 6, 40, Math.PI * 0.9), blk, 0, 0.18, 0, costume); band.rotation.set(-0.3, 0, 0.45);
      } else if (id === 'cowboy') {
        const brown = T.mat(0xb5743a, { rough: 0.7 });
        const brim = T.mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.05, 32), brown, 0, 0.6, 0, costume); brim.scale.z = 0.9; brim.castShadow = false;
        T.mesh(new THREE.CylinderGeometry(0.4, 0.46, 0.45, 24), brown, 0, 0.85, 0, costume);
        T.mesh(new THREE.CylinderGeometry(0.465, 0.465, 0.08, 24), T.mat(0x3b2b4f), 0, 0.68, 0, costume);
        T.ball(0.06, 0xffd93d, 0, 0.68, 0.46, costume);
      } else if (id === 'tiara') {
        const silver = T.mat(0xffcc33, { rough: 0.25, metal: 0.4 });
        const band = T.mesh(new THREE.TorusGeometry(0.52, 0.055, 8, 32, Math.PI), silver, 0, 0.66, 0.08, costume); band.rotation.x = -Math.PI / 2 + 0.35;
        [[-0.34, 0.26], [0, 0.42], [0.34, 0.26]].forEach(([x, h], k) => { T.mesh(new THREE.ConeGeometry(0.09, h, 8), silver, x, 0.62 + h / 2, 0.5 - Math.abs(x) * 0.5, costume); T.ball(k === 1 ? 0.1 : 0.07, k === 1 ? 0xff4f9a : 0x3fa7ff, x, 0.66, 0.53 - Math.abs(x) * 0.5, costume); });
      } else if (id === 'mask') {
        const m = T.mesh(new THREE.TorusGeometry(0.42, 0.11, 8, 30, Math.PI * 0.75), T.mat(0x3fa7ff, { rough: 0.5 }), 0, 0.42, 0.18, costume); m.rotation.set(0.2, 0, Math.PI * 1.125); m.scale.set(1, 0.6, 1);
        [-1, 1].forEach((s) => { const r = T.mesh(new THREE.TorusGeometry(0.15, 0.05, 8, 20), T.mat(0x3fa7ff, { rough: 0.5 }), s * 0.28, 0.11, 0.68, costume); r.scale.set(1.2, 0.9, 1); r.castShadow = false; });
        T.mesh(new THREE.BoxGeometry(0.18, 0.08, 0.05), T.mat(0x3fa7ff), 0, 0.14, 0.74, costume);
        [-1, 1].forEach((s) => { const t = T.mesh(new THREE.BoxGeometry(0.06, 0.3, 0.04), T.mat(0x3fa7ff), s * 0.12 - 0.1, 0.0, -0.75, costume); t.rotation.z = s * 0.4; });
      } else if (id === 'headphones') {
        const pk = T.mat(0xff7eb9, { rough: 0.4 });
        const arc = T.mesh(new THREE.TorusGeometry(0.8, 0.07, 8, 32, Math.PI), pk, 0, 0.0, 0.1, costume); arc.scale.y = 1.0;
        [-1, 1].forEach((s) => { const c = T.mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.16, 20), pk, s * 0.8, 0.0, 0.1, costume); c.rotation.z = Math.PI / 2; T.mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 20), T.mat(0xffffff), s * 0.89, 0.0, 0.1, costume).rotation.z = Math.PI / 2; });
      } else if (id === 'unicorn') {
        const tex = T.canvasTex(64, 128, (x) => { ['#ffd93d', '#ff7eb9', '#a66cff', '#7fd3ff'].forEach((c, i) => { x.fillStyle = c; x.fillRect(0, i * 32, 64, 32); }); });
        const horn = T.mesh(new THREE.ConeGeometry(0.13, 0.62, 16), T.mat(0xffffff, { map: tex }), 0, 0.92, 0.32, costume); horn.rotation.x = 0.35;
        [0xff7eb9, 0xa66cff, 0x7fd3ff].forEach((c, k) => T.ball(0.11, c, -0.2 + k * 0.2, 0.68, -0.3 - k * 0.05, costume, 1, 1.4, 1));
        [-1, 1].forEach((s) => T.ball(0.09, 0xffd93d, s * 0.2, 0.6, 0.42, costume));
      } else if (id === 'astronaut') {
        const glass = T.mesh(new THREE.SphereGeometry(1.0, 32, 20), T.mat(0xbfe8ff, { rough: 0.05, metal: 0.1, transparent: true, opacity: 0.28 }), 0, 0.1, 0, costume); glass.castShadow = false; glass.renderOrder = 3;
        T.mesh(new THREE.TorusGeometry(0.72, 0.1, 10, 32), T.mat(0xffffff, { rough: 0.5 }), 0, 1.53, 0, back).rotation.x = Math.PI / 2;
        T.mesh(T.rbox(0.9, 0.9, 0.35, 0.1), T.mat(0xffffff, { rough: 0.5 }), 0, 1.05, -0.75, back);
        T.ball(0.06, 0xff4b5c, 0.25, 1.15, 0.72, back); T.ball(0.06, 0x4cd964, 0.25, 1.0, 0.75, back);
      } else if (id === 'cape') {
        const cape = T.mesh(new THREE.CylinderGeometry(0.5, 0.95, 1.4, 24, 1, true, Math.PI * 0.6, Math.PI * 0.8), T.mat(0xff4b5c, { side: THREE.DoubleSide }), 0, 1.0, -0.05, back);
        cape.rotation.y = 0;
      }
    }

    let mode = 'idle', modeT = 0, modeDur = 0, talkT = 0, blinkT = 2, t = 0;
    const api = {
      scene, cam, root,
      setCostume(id) { buildCostume(id); },
      play(m, dur = 2) { mode = m; modeT = 0; modeDur = dur; },
      talkFor(sec) { talkT = Math.max(talkT, sec); },
      poke() { const m = T.pickOne(['dance', 'cheer', 'clap', 'wave']); api.play(m, 2); T.sfx('giggle'); return m; },
      get mode() { return mode; },
      update(dt) {
        t += dt; modeT += dt; if (mode !== 'idle' && modeT > modeDur) { mode = 'idle'; }
        // reset pose
        root.position.y = 0; root.rotation.y = Math.sin(t * 0.6) * 0.12; root.rotation.z = 0; body.position.y = 0;
        body.scale.set(1, 1 + Math.sin(t * 2.4) * 0.015, 1);
        head.rotation.set(Math.sin(t * 1.3) * 0.04, Math.sin(t * 0.8) * 0.1, Math.sin(t * 1.1) * 0.05);
        let la = 0.35, ra = -0.35, lax = 0, rax = 0;
        ears[0].rotation.z = 0.18 + Math.sin(t * 2.1) * 0.06; ears[1].rotation.x = 0.25; ears[1].rotation.z = -0.55 + Math.sin(t * 1.7 + 1) * 0.08;
        const k = modeT;
        if (mode === 'clap') { lax = rax = -1.25; la = 0.75 - Math.abs(Math.sin(k * 11)) * 0.55; ra = -la; body.position.y = Math.abs(Math.sin(k * 5.5)) * 0.08; if (Math.floor(k * 3.5) !== Math.floor((k - dt) * 3.5)) T.tone({ f: 2400, dur: 0.04, vol: 0.05, type: 'triangle' }); }
        else if (mode === 'dance') { root.rotation.y = Math.sin(k * 5) * 0.6; root.rotation.z = Math.sin(k * 10) * 0.12; body.position.y = Math.abs(Math.sin(k * 10)) * 0.25; la = 2.4 + Math.sin(k * 10) * 0.5; ra = -2.4 + Math.sin(k * 10) * 0.5; head.rotation.z = Math.sin(k * 10) * 0.2; }
        else if (mode === 'cheer') { body.position.y = Math.abs(Math.sin(k * 6.5)) * 0.65; la = 2.7; ra = -2.7; ears[0].rotation.z = 0.5; ears[1].rotation.z = -0.9; root.rotation.y = 0; }
        else if (mode === 'wave') { ra = -2.6 + Math.sin(k * 12) * 0.35; head.rotation.z = 0.12; }
        else if (mode === 'hop') { body.position.y = Math.abs(Math.sin(k * 7)) * 0.4; }
        else if (mode === 'think') { ra = -1.4; rax = -1.2; head.rotation.z = 0.2; }
        else if (mode === 'listen') { ra = -2.0; rax = -0.6; head.rotation.z = -0.25; ears[1].rotation.z = -0.15; ears[1].rotation.x = 0; body.position.y = Math.abs(Math.sin(k * 3)) * 0.04; }
        else if (mode === 'sad') { head.rotation.x = 0.25; ears[0].rotation.z = 0.7; ears[1].rotation.z = -1.0; }
        arms[0].rotation.set(lax, 0, la); arms[1].rotation.set(rax, 0, ra);
        // talking
        if (talkT > 0) { talkT -= dt; mouth.scale.y = 0.045 * (0.6 + Math.abs(Math.sin(t * 16)) * 1.5); head.position.y = 2.15 + Math.abs(Math.sin(t * 8)) * 0.03; }
        else { mouth.scale.y = 0.045; head.position.y = 2.15; }
        // blink
        blinkT -= dt; const bl = blinkT < 0.12 ? 0.12 : 1; if (blinkT < 0) blinkT = T.rand(2, 4.5);
        eyes.forEach((e) => e.scale.y = bl);
        feet.forEach((f, i) => f.position.y = 0.14 - body.position.y * 0);
      }
    };
    buildCostume(T.S.costume || 'none');
    return api;
  };
})(window.TFW);
