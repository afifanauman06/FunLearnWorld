/* Tiny Fun World - app shell: views, HUD, rewards, sticker book, toy box, wardrobe, parent gate & settings */
'use strict';
(function (T) {
  const $ = T.$, S = T.S;
  const SVG = {
    star: '<svg viewBox="0 0 48 48"><path d="M24 3l6.2 13 14.3 1.7-10.6 9.8 2.8 14.1L24 34.6 11.3 41.6l2.8-14.1L3.5 17.7 17.8 16z" fill="#ffd93d" stroke="#e08a00" stroke-width="3" stroke-linejoin="round"/><circle cx="19" cy="22" r="2.2" fill="#3b2b4f"/><circle cx="29" cy="22" r="2.2" fill="#3b2b4f"/><path d="M19.5 28q4.5 4 9 0" stroke="#3b2b4f" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>',
    home: '<svg viewBox="0 0 48 48"><path d="M6 24L24 8l18 16" stroke="#ff5a8a" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 22v18h26V22" fill="#ffd93d" stroke="#3b2b4f" stroke-width="3.5" stroke-linejoin="round"/><rect x="20" y="28" width="8" height="12" rx="3" fill="#3fa7ff" stroke="#3b2b4f" stroke-width="3"/></svg>',
    speak: '<svg viewBox="0 0 48 48"><path d="M8 18h8l11-9v30l-11-9H8z" fill="#7b6cff" stroke="#3b2b4f" stroke-width="3" stroke-linejoin="round"/><path d="M33 17q5 7 0 14M38 12q9 12 0 24" stroke="#7b6cff" stroke-width="4" fill="none" stroke-linecap="round"/></svg>',
    left: '<svg viewBox="0 0 48 48"><path d="M30 8L14 24l16 16" stroke="#ff5a8a" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    right: '<svg viewBox="0 0 48 48"><path d="M18 8l16 16-16 16" stroke="#ff5a8a" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    play: '<svg viewBox="0 0 48 48"><path d="M15 8l26 16-26 16z" fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="round"/></svg>',
    replay: '<svg viewBox="0 0 48 48"><path d="M38 24a14 14 0 1 1-4.1-9.9" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M36 5v11H25" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    x: '<svg viewBox="0 0 48 48"><path d="M12 12l24 24M36 12L12 36" stroke="currentColor" stroke-width="7" stroke-linecap="round"/></svg>',
    lock: '<svg viewBox="0 0 48 48"><path d="M15 21v-6a9 9 0 0 1 18 0v6" stroke="#8a93a8" stroke-width="5" fill="none"/><rect x="9" y="20" width="30" height="22" rx="6" fill="#ffd93d" stroke="#3b2b4f" stroke-width="3"/><circle cx="24" cy="30" r="3.5" fill="#3b2b4f"/></svg>',
    hanger: '<svg viewBox="0 0 48 48"><path d="M24 15a5 5 0 1 1 5-5" stroke="currentColor" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M24 15L5 33q-2 3 2 3h34q4 0 2-3z" fill="#ff7eb9" stroke="#3b2b4f" stroke-width="3.5" stroke-linejoin="round"/></svg>'
  };
  const ROUNDS_FOR_GIFT = 2;

  /* ---------- boot ---------- */
  T.applyThemeClass();
  T.bunny = T.makeBunny();
  let house = T.makeHouse();
  let view = 'title', game = null, gameIdx = -1, gameAlive = 0, playSec = 0, wardrobeOpen = false;
  const fade = $('#fade');

  // static button art
  $('#bStickers').innerHTML = `<img alt="" src="${T.iconURL('star', null, 96)}">`;
  $('#bToys').innerHTML = `<img alt="" src="${T.iconURL('bear', null, 96)}">`;
  $('#bWardrobe').innerHTML = SVG.hanger;
  $('#bParent').innerHTML = SVG.lock;
  $('#bLeft').innerHTML = SVG.left; $('#bRight').innerHTML = SVG.right;
  $('#bHome').innerHTML = SVG.home; $('#bSpeak').innerHTML = SVG.speak; $('#bPlay').innerHTML = SVG.play;
  $('#logoT').innerHTML = [['Tiny', '#ff5a8a'], ['Fun', '#ffd93d'], ['World', '#4cd964']].map(([w, c], i) => `<span style="color:${c};animation-delay:${i * 0.25}s">${w}</span>`).join(' ');

  function updateStars() { $('#starCount').innerHTML = SVG.star + '<span>' + S.stars + '</span>'; }
  function updateDoorName(i) {
    const g = T.GAMES[i]; const un = house.unlocked(i);
    $('#doorName').innerHTML = `<img alt="" src="${T.iconURL(un ? g.icon : 'lock', T.css(g.color), 96)}"><span>${g.name}</span>`;
  }
  T.onHouseSel = updateDoorName;
  updateStars(); updateDoorName(0);

  /* ---------- layout of Pip's corner viewport ---------- */
  function bunnyRect() {
    const m = Math.min(T.W, T.H);
    if (wardrobeOpen) { const s = Math.min(T.W * 0.8, T.H * 0.5); return { x: (T.W - s) / 2, y: T.H * 0.04, w: s, h: s }; }
    if (view === 'title') { const s = T.clamp(m * 0.42, 150, 340); return { x: T.W - s * 0.95, y: T.H - s, w: s, h: s }; }
    if (view === 'game') { const s = T.clamp(m * 0.27, 110, 210); return { x: -s * 0.08, y: T.H - s, w: s, h: s }; }
    const s = T.clamp(m * 0.42, 150, 330); return { x: -s * 0.05, y: T.H - s * 1.02, w: s, h: s };
  }
  function placeBubble() {
    const r = bunnyRect(), b = $('#bubble');
    if (view === 'title') { b.style.left = Math.max(10, r.x - 250) + 'px'; b.style.top = (r.y + r.h * 0.1) + 'px'; b.style.bottom = 'auto'; return; }
    b.style.left = Math.max(8, r.x + r.w * 0.62) + 'px'; b.style.top = 'auto'; b.style.bottom = (T.H - r.y - r.h * 0.18) + 'px';
  }
  T.onResize = () => { if (house) house.resize(); if (game && game.resize) game.resize(); placeBubble(); };
  window.addEventListener('resize', T.resize);
  T.resize();

  /* ---------- main loop ---------- */
  let last = performance.now(), tAll = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000); last = now; tAll += dt;
    T.updateTweens(dt); T.updateParticles(dt); T.updateConfetti(dt); T.bunny.update(dt);
    if (view === 'game' || view === 'house') { playSec += dt; }
    const R = T.R; R.setScissorTest(false); R.setViewport(0, 0, T.W, T.H); R.clear();
    try {
      if (view === 'game' && game) { game.update(dt, tAll); R.render(game.scene, game.cam); }
      else { house.update(dt, tAll); R.render(house.scene, house.cam); }
    } catch (e) { console.error(e); }
    const b = bunnyRect(); R.clearDepth(); R.setScissorTest(true);
    const y = T.H - b.y - b.h; R.setScissor(b.x, y, b.w, b.h); R.setViewport(b.x, y, b.w, b.h);
    T.bunny.cam.aspect = 1; T.bunny.cam.updateProjectionMatrix(); R.render(T.bunny.scene, T.bunny.cam);
    R.setScissorTest(false);
  }
  requestAnimationFrame(loop);

  /* ---------- pointer routing ---------- */
  const cv = $('#gl');
  let downOnBunny = false, downAt = null;
  function P(e) { return { x: e.clientX, y: e.clientY, nx: e.clientX / T.W * 2 - 1, ny: -(e.clientY / T.H) * 2 + 1 }; }
  function inBunny(p) { const r = bunnyRect(); const cx = r.x + r.w / 2, cy = r.y + r.h * 0.55; return Math.abs(p.x - cx) < r.w * 0.28 && Math.abs(p.y - cy) < r.h * 0.42; }
  cv.addEventListener('pointerdown', (e) => {
    T.audioInit(); const p = P(e); downAt = p;
    try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    if (inBunny(p) && view !== 'title') { downOnBunny = true; return; }
    downOnBunny = false;
    if (view === 'game' && game) game.down(p); else if (view === 'house') house.down(p);
  });
  cv.addEventListener('pointermove', (e) => { if (downOnBunny) return; const p = P(e); if (view === 'game' && game) game.move(p); else if (view === 'house') house.move(p); });
  const upH = (e) => {
    const p = P(e);
    if (downOnBunny) { downOnBunny = false; if (downAt && Math.hypot(p.x - downAt.x, p.y - downAt.y) < 20) bunnyPoke(); return; }
    if (view === 'game' && game) game.up(p); else if (view === 'house') house.up(p);
  };
  cv.addEventListener('pointerup', upH); cv.addEventListener('pointercancel', upH);
  const LINES = ['Hee hee! That tickles!', 'I love playing with you!', 'Let\'s dance!', 'Hop hop hooray!', 'You are my best friend!', 'Wheee!'];
  function bunnyPoke() { const m = T.bunny.poke(); T.say(m === 'dance' ? 'Let\'s dance!' : T.pickOne(LINES)); }

  /* ---------- buttons ---------- */
  function onTap(el, fn) { el.addEventListener('click', (e) => { e.stopPropagation(); T.audioInit(); T.sfx('tap'); fn(e); }); }
  onTap($('#bPlay'), () => {
    $('#title').classList.remove('show'); view = 'house'; $('#homeHud').classList.add('show'); placeBubble();
    T.bunny.play('wave', 2.2);
    T.say(S.rounds ? 'Welcome back! Which door shall we open?' : 'Hi! I am Pip! Welcome to Tiny Fun World! Tap a door to play!');
  });
  onTap($('#bLeft'), () => house.spin(-1)); onTap($('#bRight'), () => house.spin(1));
  onTap($('#doorName'), () => house.openDoor(house.sel));
  onTap($('#bHome'), () => goHome());
  onTap($('#bSpeak'), () => { if (game && game.instruct) game.instruct(); });
  onTap($('#bStickers'), stickerBook); onTap($('#bToys'), toyBox); onTap($('#bWardrobe'), wardrobe); onTap($('#bParent'), () => parentGate(parentArea));
  document.addEventListener('keydown', (e) => {
    if (view === 'house' && !$('#panel').classList.contains('show')) { if (e.key === 'ArrowLeft') house.spin(-1); if (e.key === 'ArrowRight') house.spin(1); if (e.key === 'Enter' || e.key === ' ') house.openDoor(house.sel); }
    if (e.key === 'Escape') T.back();
  });

  /* ---------- games ---------- */
  T.onOpenGame = (i) => startGame(i);
  function fadeOut(cb) { fade.classList.add('on'); setTimeout(cb, 380); }
  function fadeIn() { setTimeout(() => fade.classList.remove('on'), 60); }
  function teardown() {
    if (game) { try { game.dispose && game.dispose(); } catch (e) {} disposeScene(game.scene); }
    game = null; T.clearTweens(); T.clearParticles(); T.clearConfetti(); ctxGoal(null);
  }
  function disposeScene(sc) { sc.traverse((o) => { if (o.geometry && !o.geometry.parameters) {} }); }
  function setDots(k, n) {
    const d = $('#dots'); d.classList.toggle('many', n > 10);
    if (d.children.length !== n) d.innerHTML = '<i></i>'.repeat(n);
    [...d.children].forEach((c, i) => c.classList.toggle('on', i < k));
  }
  function ctxGoal(g) {
    const el = $('#goal'); if (!g) { el.classList.remove('show'); el.innerHTML = ''; return; }
    el.innerHTML = g.color ? `<b style="background:${g.color}"></b>` : g.text ? g.text : '';
    el.classList.add('show');
  }
  function startGame(i, replay) {
    const go = () => {
      teardown(); house.resetDoor();
      gameIdx = i; const myId = ++gameAlive; const def = T.GAMES[i];
      const ctx = {
        level: T.levelFor(def.id), game: def,
        progress: (k, n) => { if (myId === gameAlive) setDots(k, n); },
        goal: (g) => { if (myId === gameAlive) ctxGoal(g); },
        done: () => { if (myId === gameAlive) roundDone(i); }
      };
      setDots(0, 5);
      try { game = def.create(ctx); } catch (e) { console.error(e); game = null; view = 'house'; fadeIn(); return; }
      view = 'game'; $('#homeHud').classList.remove('show'); $('#gameHud').classList.add('show'); placeBubble();
      game.resize && game.resize(); fadeIn();
      T.after(0.6, () => { if (myId === gameAlive && game && game.instruct) game.instruct(); });
      T.bunny.play('wave', 1.2);
    };
    if (replay) fadeOut(go); else fadeOut(go);
  }
  function goHome() {
    closePanel();
    fadeOut(() => {
      teardown(); gameAlive++; rebuildHouseIfNeeded(); view = 'house'; house.resetDoor(); house.refreshLocks(); updateStars(); updateDoorName(house.sel);
      $('#gameHud').classList.remove('show'); $('#homeHud').classList.add('show'); placeBubble(); fadeIn();
      if (checkBreak()) return;
      T.say(T.pickOne(['Which door next?', 'What shall we play now?', 'Pick a door!']));
    });
  }
  T.back = () => { if ($('#panel').classList.contains('show')) { closePanel(); return true; } if (view === 'game') { goHome(); return true; } return false; };

  /* ---------- rewards ---------- */
  function roundDone(i) {
    const before = S.stars, g = T.GAMES[i];
    S.stars += 3; S.rounds++; S.played[g.id] = (S.played[g.id] || 0) + 1;
    let sticker = null; const remS = T.STICKERS.map((_, k) => k).filter((k) => S.stickers.indexOf(k) < 0);
    if (remS.length) { sticker = T.pickOne(remS); S.stickers.push(sticker); }
    let toy = null; if (S.rounds % ROUNDS_FOR_GIFT === 0) { const remT = T.TOYS.map((_, k) => k).filter((k) => S.toys.indexOf(k) < 0); if (remT.length) { toy = T.pickOne(remT); S.toys.push(toy); } }
    const doors = T.DOOR_UNLOCK.map((s, k) => k).filter((k) => !S.unlockAll && T.DOOR_UNLOCK[k] > before && T.DOOR_UNLOCK[k] <= S.stars);
    const costumes = T.COSTUMES.filter((c) => c.stars > before && c.stars <= S.stars);
    const levelUp = T.LEVEL_AT.indexOf(S.played[g.id]) > 0;
    T.save(); updateStars();
    T.confetti(140); T.sfx('win'); T.bunny.play('cheer', 2.5);
    T.say(T.pickOne(['Hooray! You did it!', 'Amazing! Great job!', 'Yay! You are a superstar!', 'Fantastic! Well done!']) + ' You got three stars!');
    const items = [];
    if (sticker != null) items.push(`<div class="p"><img alt="" src="${T.iconURL(T.STICKERS[sticker][0], T.STICKERS[sticker][1], 160)}">New sticker</div>`);
    if (toy != null) items.push(`<div class="p gift" id="gift"><img alt="" src="${giftURL()}"><span>Surprise!</span></div>`);
    doors.forEach((k) => items.push(`<div class="p"><img alt="" src="${T.iconURL(T.GAMES[k].icon, T.css(T.GAMES[k].color), 160)}">New room!</div>`));
    if (levelUp) items.push(`<div class="p"><img alt="" src="${T.iconURL('rocket', '#e6f7ff', 160)}">Next level!</div>`);
    costumes.forEach((c) => items.push(`<div class="p"><img alt="" src="${T.iconURL(c.icon, '#ffe9f6', 160)}">${c.name}</div>`));
    openPanel(`<div class="card rewards">
      <div class="bigstars">${SVG.star}${SVG.star}${SVG.star}</div>
      <div class="prize">${items.join('')}</div>
      <div class="row"><button class="btn" id="rHome" aria-label="Back to the house">${SVG.home}</button><button class="btn main" id="rAgain" aria-label="Play again">${SVG.replay}</button></div>
    </div>`);
    [0, 0.35, 0.7].forEach((d) => T.after(d + 0.2, () => T.sfx('ding')));
    if (doors.length) T.after(3.2, () => T.say('A new room is open in the house!'));
    else if (levelUp) T.after(3.2, () => T.say('You are getting so good! Next time it will be a little trickier!'));
    const gift = $('#gift');
    if (gift) gift.addEventListener('click', () => { T.sfx('unlock'); T.confetti(80); gift.classList.remove('gift'); gift.innerHTML = `<img alt="" src="${T.iconURL(T.TOYS[toy][0], '#fff6c2', 160)}">${T.TOYS[toy][1]}`; T.say('A ' + T.TOYS[toy][1].toLowerCase() + ' for your toy box!'); T.bunny.play('dance', 2); });
    onTap($('#rHome'), () => goHome());
    onTap($('#rAgain'), () => { closePanel(); startGame(i, true); });
  }
  function giftURL() {
    const c = document.createElement('canvas'); c.width = c.height = 160; const x = c.getContext('2d');
    x.fillStyle = '#ff5a8a'; x.strokeStyle = '#3b2b4f'; x.lineWidth = 6; x.beginPath(); x.rect(30, 66, 100, 76); x.fill(); x.stroke();
    x.fillStyle = '#ff7eb9'; x.beginPath(); x.rect(22, 46, 116, 26); x.fill(); x.stroke();
    x.fillStyle = '#ffd93d'; x.fillRect(70, 46, 20, 96); x.strokeRect(70, 46, 20, 96);
    x.beginPath(); x.ellipse(62, 36, 18, 12, -0.5, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.ellipse(98, 36, 18, 12, 0.5, 0, 7); x.fill(); x.stroke();
    return c.toDataURL();
  }

  /* ---------- panels ---------- */
  function openPanel(html, cls = '') { const p = $('#panel'); p.className = 'screen show ' + cls; p.innerHTML = html; }
  function closePanel() { const p = $('#panel'); p.className = 'screen'; p.innerHTML = ''; if (wardrobeOpen) { wardrobeOpen = false; placeBubble(); } }
  $('#panel').addEventListener('pointerdown', (e) => { if (e.target.id === 'panel' && !$('#rAgain')) { closePanel(); } });
  const closeBtn = () => `<button class="btn close" id="pClose" aria-label="Close">${SVG.x}</button>`;
  function bindClose() { onTap($('#pClose'), closePanel); }

  function stickerBook() {
    const have = S.stickers.length;
    openPanel(`<div class="card">${closeBtn()}<h2>${have} / ${T.STICKERS.length}</h2><div class="grid">${T.STICKERS.map((s, i) => { const got = S.stickers.indexOf(i) >= 0; return `<button class="slot${got ? '' : ' lock'}" data-i="${i}" aria-label="${got ? s[0] : 'empty'}"><img alt="" src="${T.iconURL(s[0], got ? s[1] : '#ddd', 128)}"></button>`; }).join('')}</div></div>`);
    bindClose(); T.say(have ? 'Your sticker book!' : 'Your sticker book! Play games to win stickers!');
    $('#panel').querySelectorAll('.slot').forEach((b) => onTap(b, () => { const i = +b.dataset.i; if (S.stickers.indexOf(i) >= 0) { T.say(T.STICKERS[i][0] === 'bunny' ? 'It is me, Pip!' : cap(T.STICKERS[i][0]) + '!'); b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.2) rotate(8deg)' }, { transform: 'scale(1)' }], 400); } else T.say('Play more games to find this sticker!'); }));
  }
  function toyBox() {
    openPanel(`<div class="card">${closeBtn()}<h2>${S.toys.length} / ${T.TOYS.length}</h2><div class="grid">${T.TOYS.map((t, i) => { const got = S.toys.indexOf(i) >= 0; return `<button class="slot${got ? '' : ' lock'}" data-i="${i}" aria-label="${got ? t[1] : 'empty'}"><img alt="" src="${T.iconURL(t[0], got ? '#fff6c2' : '#ddd', 128)}">${got ? `<small>${t[1]}</small>` : ''}</button>`; }).join('')}</div><p class="small" style="text-align:center;margin:12px 0 0">A surprise gift arrives every ${ROUNDS_FOR_GIFT} games.</p></div>`);
    bindClose(); T.say(S.toys.length ? 'Your toy box!' : 'Your toy box is waiting for toys! Win surprise gifts by playing.');
    $('#panel').querySelectorAll('.slot').forEach((b) => onTap(b, () => { const i = +b.dataset.i; if (S.toys.indexOf(i) >= 0) { T.say(T.TOYS[i][1] + '!'); T.sfx('boing'); b.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-18px)' }, { transform: 'translateY(0)' }], 400); } else T.say('Keep playing to win this toy!'); }));
  }
  function wardrobe() {
    wardrobeOpen = true;
    const draw = () => {
      openPanel(`<div class="card">${closeBtn()}<h2>${SVG.star.replace('<svg', '<svg width="30" height="30" style="vertical-align:-5px"')} ${S.stars}</h2><div class="grid">${T.COSTUMES.map((c) => { const un = S.stars >= c.stars; return `<button class="slot${un ? '' : ' lock'}${S.costume === c.id ? ' on' : ''}" data-id="${c.id}" aria-label="${c.name}"><img alt="" src="${T.iconURL(c.icon, un ? '#ffe9f6' : '#ddd', 128)}">${un ? `<small>${c.name}</small>` : `<span class="req">★${c.stars}</span>`}</button>`; }).join('')}</div></div>`, 'wardrobe');
      wardrobeOpen = true; bindClose();
      $('#panel').querySelectorAll('.slot').forEach((b) => onTap(b, () => {
        const c = T.COSTUMES.find((x) => x.id === b.dataset.id);
        if (S.stars < c.stars) { T.say('Collect more stars for this costume!'); return; }
        S.costume = c.id; T.save(); T.bunny.setCostume(c.id); T.bunny.play('dance', 1.8); T.sfx('sparkle'); T.say(c.id === 'none' ? 'Just me!' : 'Do you like my ' + c.name.toLowerCase() + '?'); draw();
      }));
    };
    draw(); placeBubble(); T.say('Dress me up! Pick a costume!');
  }

  /* ---------- parent gate ---------- */
  function parentGate(next) {
    let a, b, ans = '';
    const q = () => { a = T.ri(3, 9); b = T.ri(3, 9); ans = ''; };
    q();
    const draw = () => {
      openPanel(`<div class="card" id="gate" style="max-width:380px">${closeBtn()}<h2>For grown-ups</h2><p class="note" style="text-align:center;margin:0">Answer to open the parent area.</p>
      <div class="ans" style="margin-top:8px">${a} × ${b} = <span id="ansv">${ans || '?'}</span></div>
      <div class="kp">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, '✓'].map((k) => `<button data-k="${k}">${k}</button>`).join('')}</div></div>`);
      bindClose();
      $('#panel').querySelectorAll('.kp button').forEach((bt) => bt.addEventListener('click', (e) => {
        e.stopPropagation(); const k = bt.dataset.k; T.sfx('click');
        if (k === 'C') ans = ''; else if (k === '✓') { if (+ans === a * b) { next(); return; } $('#gate').classList.remove('shake'); void $('#gate').offsetWidth; $('#gate').classList.add('shake'); q(); draw(); return; }
        else if (ans.length < 3) ans += k;
        $('#ansv').textContent = ans || '?';
      }));
    };
    draw();
  }
  function parentArea() {
    const seg = (name, opts, cur) => `<div class="seg" data-name="${name}">${opts.map(([v, l]) => `<button data-v="${v}" class="${String(cur) === String(v) ? 'on' : ''}">${l}</button>`).join('')}</div>`;
    const learn = T.GAMES.map((g) => `${g.name}: ${g.learn.toLowerCase()}`).join(' · ');
    let resetArmed = false;
    const draw = () => {
      const mins = Math.floor(playSec / 60);
      openPanel(`<div class="card">${closeBtn()}<h2>Parent area</h2><div class="set">
        <div class="r"><b>Music</b><input type="range" min="0" max="1" step="0.1" value="${S.music}" id="sMusic" aria-label="Music volume"></div>
        <div class="r"><b>Sound effects</b>${seg('sfx', [[1, 'On'], [0, 'Off']], S.sfx)}</div>
        <div class="r"><b>Pip's voice</b>${seg('voice', [['true', 'On'], ['false', 'Off']], S.voice)}</div>
        <div class="r"><b>Look</b>${seg('theme', [['auto', 'Auto'], ['light', 'Day'], ['dark', 'Night']], S.theme)}</div>
        <div class="r"><b>Play-time limit</b>${seg('limit', [[0, 'Off'], [10, '10 min'], [20, '20 min'], [30, '30 min']], S.limit)}</div>
        <div class="r"><b>Open all rooms</b>${seg('unlockAll', [['true', 'Yes'], ['false', 'No']], S.unlockAll)}</div>
        <div class="r"><span>Played this session: <b>${mins} min</b> · Stars: <b>${S.stars}</b> · Games won: <b>${S.rounds}</b></span></div>
        <div class="r"><span>Start again from zero stars</span><button class="act${resetArmed ? ' warn' : ''}" id="sReset">${resetArmed ? 'Tap again to reset' : 'Reset progress'}</button></div>
        <div class="note"><p><b>Safe by design.</b> No ads, no accounts, no chat, no links out. Nothing is collected or sent anywhere: progress stays on this device. Every game works offline.</p>
        <p><b>What your child practises.</b> ${learn}.</p>
        <p><b>Grows with your child.</b> Every game starts easy, with two or three choices. After 6 wins a game gently adds colour and counting goals, and after 12 wins it adds number order, longer patterns and bigger puzzles. Nothing to set up.</p>
        <p>The full game unlock is a one-time purchase in the Android app, behind this same grown-up check.</p></div>
      </div></div>`);
      bindClose();
      $('#panel').querySelectorAll('.seg').forEach((sg) => sg.querySelectorAll('button').forEach((bt) => bt.addEventListener('click', (e) => {
        e.stopPropagation(); T.sfx('click'); const n = sg.dataset.name, v = bt.dataset.v;
        if (n === 'sfx' || n === 'limit') S[n] = +v; else if (n === 'voice' || n === 'unlockAll') S[n] = v === 'true'; else S[n] = v;
        if (n === 'limit') playSec = 0;
        T.save(); T.applyVol();
        if (n === 'theme') { T.applyThemeClass(); themeDirty = true; rebuildHouseIfNeeded(); }
        if (n === 'unlockAll') { house.refreshLocks(); updateDoorName(house.sel); }
        draw();
      })));
      $('#sMusic').addEventListener('input', (e) => { S.music = +e.target.value; T.save(); T.applyVol(); });
      $('#sReset').addEventListener('click', (e) => { e.stopPropagation(); if (!resetArmed) { resetArmed = true; draw(); return; } T.resetSave(); T.bunny.setCostume('none'); house.refreshLocks(); updateStars(); updateDoorName(house.sel); resetArmed = false; draw(); });
    };
    draw();
  }

  /* ---------- play-time limit ---------- */
  function checkBreak() {
    if (!S.limit || playSec < S.limit * 60) return false;
    T.bunny.play('sad', 3); T.say('Time for a little break! See you soon!');
    openPanel(`<div class="break" style="display:flex;flex-direction:column;align-items:center;gap:12px"><h2>Break time</h2><img alt="" src="${T.iconURL('moon', '#2c3166', 200)}" width="140" height="140"><button class="btn" id="bkGate" aria-label="Grown-up: keep playing">${SVG.lock}</button></div>`, 'break');
    onTap($('#bkGate'), () => parentGate(() => { playSec = 0; closePanel(); T.say('Yay! Let\'s play!'); }));
    return true;
  }

  /* ---------- theme follow ---------- */
  let themeDirty = false;
  function rebuildHouseIfNeeded() {
    if (!themeDirty) return; themeDirty = false; T.applyThemeClass();
    const sel = house.sel; house = T.makeHouse(); house.goTo(sel, false); house.resize(); updateDoorName(sel);
  }
  const markTheme = () => { if (S.theme === 'auto') { themeDirty = true; T.applyThemeClass(); if (view !== 'game') rebuildHouseIfNeeded(); } };
  if (window.matchMedia) { const mq = matchMedia('(prefers-color-scheme: dark)'); mq.addEventListener ? mq.addEventListener('change', markTheme) : mq.addListener(markTheme); }
  new MutationObserver(markTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  /* testing hooks */
  T.debug = { get game() { return game; }, get house() { return house; }, startGame: (i) => startGame(i), get view() { return view; }, roundDone, goHome };
  $('#title').classList.add('show');
  placeBubble();
})(window.TFW);
