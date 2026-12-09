// End-to-end: plays every mini-game by real pointer events at projected screen positions.
const puppeteer = require('puppeteer-core');
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
(async () => {
  const w = +process.argv[2] || 1280, h = +process.argv[3] || 800, theme = process.argv[4] || 'light', age = +process.argv[5] || 1;
  const only = process.argv[6] ? process.argv[6].split(',').map(Number) : null;
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new',
    args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
  const errs = [];
  page.on('console', m => { if (process.env.V && m.type() === 'log') console.log('PAGE', m.text()); if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: theme }]);
  await page.evaluateOnNewDocument((age) => { localStorage.setItem('tfw-save-v1', JSON.stringify({ age, unlockAll: true, voice: false })); }, age);
  await page.goto('http://localhost:8765/index.html', { waitUntil: 'load' });
  await sleep(800); await page.click('#bPlay'); await sleep(600);
  const tag = `${w}x${h}-${theme}-a${age}`;
  const scr = (...a) => page.evaluate(...a);
  const tapAt = async (p) => { await page.mouse.move(p.x, p.y); await page.mouse.down(); await sleep(40); await page.mouse.up(); };
  const dragTo = async (a, b) => { await page.mouse.move(a.x, a.y); await page.mouse.down(); for (let i = 1; i <= 10; i++) { await page.mouse.move(a.x + (b.x - a.x) * i / 10, a.y + (b.y - a.y) * i / 10); await sleep(16); } await sleep(60); await page.mouse.up(); };
  const rewardShown = () => page.evaluate(() => !!document.querySelector('#rAgain'));
  const results = [];
  const n = await scr(() => TFW.GAMES.length);
  for (let i = 0; i < n; i++) {
    if (only && only.indexOf(i) < 0) continue;
    const name = await scr((i) => TFW.GAMES[i].name, i);
    await scr((i) => TFW.debug.startGame(i), i);
    await sleep(1600);
    await page.screenshot({ path: `/tmp/shots/${tag}-g${i}-start.png` });
    const t0 = Date.now(); let ok = false, steps = 0, midShot = false;
    while (Date.now() - t0 < 200000) {
      if (await rewardShown()) { ok = true; break; }
      steps++;
      const act = await page.evaluate((i) => {
        const T = TFW, g = T.debug.game; if (!g) return null; const cam = g.cam; const id = T.GAMES[i].id;
        const sp = (o) => T.toScreen(o, cam); const vp = (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(cam); return { x: (v.x + 1) / 2 * T.W, y: (1 - v.y) / 2 * T.H }; };
        const d = g.debug;
        const hitPt = (target) => { const ms = []; target.traverse(o => { if (o.isMesh) ms.push(o); }); for (const m of ms) { const v = new THREE.Vector3(); new THREE.Box3().setFromObject(m).getCenter(v); const s = vp(v.x, v.y, v.z); const h = T.pick({ nx: s.x / T.W * 2 - 1, ny: -(s.y / T.H) * 2 + 1 }, cam, [target]); if (h) { const all = T.pick({ nx: s.x / T.W * 2 - 1, ny: -(s.y / T.H) * 2 + 1 }, cam, g.scene.children); let o = all && all.object; while (o && o !== target) o = o.parent; if (o === target) return s; } } return null; };
        if (id === 'balloon') { const t = d.targets()[0]; return t ? { tap: sp(t) } : { wait: 200 }; }
        if (id === 'animals') { const t = d.targets()[0]; const pt = t && hitPt(t); return pt ? { tap: pt, wait2: 600 } : { wait: 300 }; }
        if (id === 'race') { const s = d.state(); const st = s.items.filter(x => x.k === 'star' && x.z < 0).sort((a, b) => b.z - a.z)[0]; if (st) d.steerTo(st.lane); else { const cone = s.items.find(x => x.k === 'cone' && x.z < 0 && x.lane === s.lane); if (cone) d.steerTo((cone.lane + 1) % 3); } return { wait: 150 }; }
        if (id === 'memory') { if (d.busy()) return { wait: 200 }; const cs = d.cards().filter(c => !c.userData.done); const open = cs.find(c => c.userData.open); if (open) { const m = cs.find(c => c !== open && c.userData.icon === open.userData.icon); return { tap: sp(m) }; } return cs[0] ? { tap: sp(cs[0]) } : { wait: 200 }; }
        if (id === 'shapes') { const p = d.pairs()[0]; if (!p || p.b.userData.moving) return { wait: 300 }; return { drag: [sp(p.b), vp(p.h.x, 1.9, p.h.z)] }; }
        if (id === 'chef') { const b = d.bowls()[0]; return b ? { tap: vp(b.position.x, 0.4, b.position.z), wait2: 500 } : { wait: 300 }; }
        if (id === 'puzzle') { const t = d.tiles()[0]; if (!t) return { wait: 300 }; const s = t.userData.slot; return { drag: [vp(t.position.x, t.position.y + 0.1, t.position.z), vp(s.x, 0.6, s.z)] }; }
        if (id === 'music') { const b = d.expect(); const pt = b && hitPt(b); console.log('music', d.st(), JSON.stringify(pt)); return pt ? { tap: pt, wait2: 450 } : { wait: 250 }; }
        if (id === 'color') { for (const m of d.parts()) { const pt = hitPt(m.parent); if (pt) return { tap: pt, wait2: 400 }; } return { drag: [{ x: T.W / 2 - 100, y: T.H / 2 }, { x: T.W / 2 + 60, y: T.H / 2 }] }; }
        if (id === 'treasure') { const t = d.next(); if (!t) return { wait: 300 }; const b = new THREE.Box3().setFromObject(t.userData.obj || t); const v = new THREE.Vector3(); b.getCenter(v); return { tap: vp(v.x, v.y, v.z), wait2: 2200 }; }
        return null;
      }, i);
      if (!act) break;
      if (act.tap) await tapAt(act.tap);
      if (act.drag) await dragTo(act.drag[0], act.drag[1]);
      await sleep(act.wait || act.wait2 || 450);
      if (!midShot && steps === 4) { midShot = true; await page.screenshot({ path: `/tmp/shots/${tag}-g${i}-mid.png` }); }
    }
    await sleep(1600);
    await page.screenshot({ path: `/tmp/shots/${tag}-g${i}-end.png` });
    results.push(`${i} ${name}: ${ok ? 'WON' : 'NOT FINISHED'} in ${((Date.now() - t0) / 1000).toFixed(1)}s, ${steps} steps`);
    await page.evaluate(() => { const b = document.querySelector('#rHome'); if (b) b.click(); else TFW.debug.goHome(); });
    await sleep(900);
  }
  const st = await scr(() => ({ stars: TFW.S.stars, stickers: TFW.S.stickers.length, toys: TFW.S.toys.length }));
  console.log(results.join('\n')); console.log('state', JSON.stringify(st));
  console.log('ERRORS:', errs.length ? errs.join('\n') : 'none');
  await browser.close();
})();
