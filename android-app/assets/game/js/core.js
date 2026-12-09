/* Tiny Fun World - core engine: save data, audio, music, voice, renderer helpers, tweens, particles, picking */
'use strict';
window.TFW = window.TFW || {};
(function (T) {
  const $ = (s) => document.querySelector(s);
  T.$ = $;
  const V3 = THREE.Vector3;

  /* ---------------- save data (local only, nothing leaves the device) ---------------- */
  const KEY = 'tfw-save-v1';
  const DEF = { stars: 0, stickers: [], toys: [], costume: 'none', music: 0.5, sfx: 1, voice: true,
    theme: 'auto', limit: 0, unlockAll: false, rounds: 0, played: {}, recipe: 0, picture: 0, model: 0 };
  let S;
  try { S = Object.assign(JSON.parse(JSON.stringify(DEF)), JSON.parse(localStorage.getItem(KEY) || '{}')); }
  catch (e) { S = JSON.parse(JSON.stringify(DEF)); }
  T.S = S;
  /* difficulty grows with practice, per game: easy at first, a bit harder after 6 wins, harder again after 12 wins */
  T.LEVEL_AT = [0, 6, 12];
  T.levelFor = (id) => { const n = (S.played && S.played[id]) || 0; return n >= T.LEVEL_AT[2] ? 3 : n >= T.LEVEL_AT[1] ? 2 : 1; };
  T.save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  T.resetSave = () => { const keep = { theme: S.theme }; for (const k in DEF) S[k] = JSON.parse(JSON.stringify(DEF[k])); Object.assign(S, keep); T.save(); };

  /* ---------------- small utils ---------------- */
  T.rand = (a, b) => a + Math.random() * (b - a);
  T.ri = (a, b) => Math.floor(T.rand(a, b + 1));
  T.pickOne = (arr) => arr[Math.floor(Math.random() * arr.length)];
  T.shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  T.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  T.lerp = (a, b, k) => a + (b - a) * k;

  T.COLORS = [
    { name: 'red', hex: 0xff4b5c }, { name: 'orange', hex: 0xff9a3c }, { name: 'yellow', hex: 0xffd93d },
    { name: 'green', hex: 0x4cd964 }, { name: 'blue', hex: 0x3fa7ff }, { name: 'purple', hex: 0xa66cff },
    { name: 'pink', hex: 0xff7eb9 }
  ];
  T.colorByName = (n) => T.COLORS.find((c) => c.name === n);
  T.css = (hex) => '#' + hex.toString(16).padStart(6, '0');

  /* ---------------- audio ---------------- */
  let AC = null, sfxG = null, musG = null, comp = null, voiceG = null;
  T.audioInit = () => {
    if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
    try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    comp = AC.createDynamicsCompressor(); comp.connect(AC.destination);
    sfxG = AC.createGain(); sfxG.connect(comp);
    musG = AC.createGain(); musG.connect(comp);
    voiceG = AC.createGain(); voiceG.gain.value = 1.0; voiceG.connect(comp);
    T.applyVol(); startMusic();
  };
  let duckUntil = 0;
  const musVol = () => S.music * 0.32;
  T.applyVol = () => { if (!AC) return; sfxG.gain.value = S.sfx ? 0.8 : 0; if (AC.currentTime >= duckUntil) musG.gain.value = musVol(); };
  /* lower the music while something important plays (animal sounds, Pip talking), then bring it back */
  T.duck = (sec, level = 0.12) => {
    if (!AC) return; const now = AC.currentTime; const g = musG.gain;
    duckUntil = Math.max(duckUntil, now + sec);
    g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(musVol() * level, now + 0.15);
    g.setValueAtTime(musVol() * level, duckUntil); g.linearRampToValueAtTime(musVol(), duckUntil + 0.6);
  };
  document.addEventListener('visibilitychange', () => {
    if (!AC) return;
    if (document.hidden) { AC.suspend(); if (window.speechSynthesis) speechSynthesis.cancel(); } else AC.resume();
  });
  /* called by the Android shell when the app goes to the background / comes back */
  T.pause = () => { T.stopVoice && T.stopVoice(); if (AC) AC.suspend(); if (window.speechSynthesis) speechSynthesis.cancel(); };
  T.resume = () => { if (AC) AC.resume(); };
  const mf = (m) => 440 * Math.pow(2, (m - 69) / 12);
  T.mf = mf;

  function tone(o) {
    if (!AC) return;
    const t0 = AC.currentTime + (o.at || 0), dur = o.dur || 0.2;
    const osc = AC.createOscillator(); osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(o.f || 440, t0);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(o.f2, t0 + (o.glide || dur));
    if (o.f3) osc.frequency.exponentialRampToValueAtTime(o.f3, t0 + dur);
    const g = AC.createGain(); const vol = o.vol == null ? 0.25 : o.vol;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + (o.attack || 0.008));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    let node = osc;
    if (o.vib) { const l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = o.vib[0]; lg.gain.value = o.vib[1]; l.connect(lg); lg.connect(osc.frequency); l.start(t0); l.stop(t0 + dur + 0.05); }
    if (o.filter) { const fl = AC.createBiquadFilter(); fl.type = o.filter[0]; fl.frequency.value = o.filter[1]; fl.Q.value = o.filter[2] || 1; node.connect(fl); node = fl; }
    node.connect(g); g.connect(o.dest || sfxG);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }
  let noiseBuf = null;
  function noise(o) {
    if (!AC) return;
    if (!noiseBuf) { noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const t0 = AC.currentTime + (o.at || 0), dur = o.dur || 0.2;
    const src = AC.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    const fl = AC.createBiquadFilter(); fl.type = o.type || 'bandpass'; fl.frequency.setValueAtTime(o.f || 1000, t0); fl.Q.value = o.q || 1;
    if (o.f2) fl.frequency.exponentialRampToValueAtTime(o.f2, t0 + dur);
    const g = AC.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(o.vol || 0.2, t0 + (o.attack || 0.01)); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(fl); fl.connect(g); g.connect(sfxG); src.start(t0); src.stop(t0 + dur + 0.05);
  }
  T.tone = tone; T.noise = noise;

  const SFX = {
    tap: () => tone({ f: 620, f2: 900, dur: 0.09, vol: 0.15 }),
    pop: () => { noise({ f: 1800, q: 0.8, dur: 0.12, vol: 0.4 }); tone({ f: 500, f2: 120, dur: 0.12, vol: 0.25 }); },
    ding: () => { tone({ f: 1318, dur: 0.35, type: 'triangle', vol: 0.2 }); tone({ f: 1976, dur: 0.4, type: 'sine', vol: 0.12, at: 0.07 }); },
    good: () => [72, 76, 79, 84].forEach((m, i) => tone({ f: mf(m), dur: 0.3, type: 'triangle', vol: 0.18, at: i * 0.08 })),
    win: () => { [72, 76, 79, 84, 88, 91].forEach((m, i) => tone({ f: mf(m), dur: 0.4, type: 'triangle', vol: 0.18, at: i * 0.09 })); SFX.sparkle(0.5); },
    oops: () => { tone({ f: 420, f2: 300, dur: 0.18, vol: 0.14, type: 'triangle' }); tone({ f: 330, f2: 240, dur: 0.22, vol: 0.12, type: 'triangle', at: 0.14 }); },
    whoosh: () => noise({ f: 300, f2: 3000, dur: 0.35, vol: 0.18, q: 0.7 }),
    boing: () => tone({ f: 160, f2: 520, dur: 0.3, glide: 0.1, f3: 260, vol: 0.2, vib: [18, 30] }),
    sparkle: (at = 0) => { for (let i = 0; i < 6; i++) tone({ f: T.rand(1800, 3200), dur: 0.15, vol: 0.06, at: at + i * 0.05 }); },
    clunk: () => { tone({ f: 200, f2: 70, dur: 0.18, vol: 0.35 }); noise({ f: 500, type: 'lowpass', dur: 0.08, vol: 0.25 }); },
    splash: () => { noise({ f: 900, f2: 300, dur: 0.3, vol: 0.25, q: 0.6 }); tone({ f: 700, f2: 1400, dur: 0.12, vol: 0.08, at: 0.03 }); },
    click: () => tone({ f: 1200, dur: 0.05, vol: 0.12, type: 'square', filter: ['lowpass', 2500] }),
    door: () => { tone({ f: 180, f2: 260, dur: 0.5, vol: 0.12, type: 'sawtooth', filter: ['lowpass', 700], vib: [9, 15] }); SFX.sparkle(0.25); },
    coin: () => { tone({ f: 988, dur: 0.08, type: 'square', vol: 0.09, filter: ['lowpass', 3000] }); tone({ f: 1319, dur: 0.25, type: 'square', vol: 0.09, at: 0.07, filter: ['lowpass', 3000] }); },
    note: (f) => { tone({ f, dur: 1.1, type: 'sine', vol: 0.3, attack: 0.003 }); tone({ f: f * 4, dur: 0.25, type: 'sine', vol: 0.06, attack: 0.002 }); tone({ f: f * 2, dur: 0.5, type: 'triangle', vol: 0.06 }); },
    drum: () => { tone({ f: 150, f2: 50, dur: 0.35, vol: 0.5 }); noise({ f: 200, type: 'lowpass', dur: 0.1, vol: 0.2 }); },
    giggle: () => [0, 1, 2, 3].forEach((i) => tone({ f: 900 - i * 60, f2: 1100 - i * 60, dur: 0.08, vol: 0.1, at: i * 0.1, type: 'triangle' })),
    hop: () => tone({ f: 300, f2: 700, dur: 0.15, vol: 0.12, type: 'triangle' }),
    unlock: () => { tone({ f: 600, dur: 0.06, type: 'square', vol: 0.08 }); tone({ f: 900, dur: 0.06, type: 'square', vol: 0.08, at: 0.08 }); SFX.good(); },
    // animal voices, synthesized: long and slow so little ears can hear them clearly
    cow: () => { tone({ f: 155, f2: 110, dur: 1.9, glide: 1.8, type: 'sawtooth', vol: 0.4, attack: 0.25, filter: ['lowpass', 700, 3], vib: [4, 5] }); tone({ f: 310, f2: 220, dur: 1.9, glide: 1.8, type: 'triangle', vol: 0.12, attack: 0.25 }); },
    sheep: () => [0, 1.1].forEach((a) => tone({ f: 340, f2: 300, dur: 0.95, type: 'sawtooth', vol: 0.28, attack: 0.06, at: a, filter: ['bandpass', 1000, 1.4], vib: [7, 30] })),
    duck: () => [0, 0.45, 0.9].forEach((a) => tone({ f: 540, f2: 400, dur: 0.26, type: 'square', vol: 0.2, at: a, filter: ['bandpass', 1100, 3] })),
    cat: () => [0, 1.2].forEach((a) => tone({ f: 500, f2: 850, f3: 420, glide: 0.35, dur: 1.0, type: 'sawtooth', vol: 0.22, attack: 0.06, at: a, filter: ['bandpass', 1300, 2] })),
    dog: () => [0, 0.5, 1.0].forEach((a) => { tone({ f: 300, f2: 160, dur: 0.2, type: 'sawtooth', vol: 0.36, at: a, filter: ['lowpass', 1100] }); noise({ f: 700, dur: 0.14, vol: 0.18, at: a }); }),
    pig: () => [0, 0.35, 0.7, 1.05].forEach((a) => { tone({ f: 190, f2: 140, dur: 0.22, type: 'square', vol: 0.2, at: a, filter: ['lowpass', 650], vib: [40, 40] }); noise({ f: 400, dur: 0.2, vol: 0.15, at: a }); }),
    frog: () => [0, 0.5, 1.0].forEach((a) => tone({ f: 210, f2: 160, dur: 0.3, type: 'square', vol: 0.2, at: a, filter: ['lowpass', 900], vib: [28, 60] })),
    lion: () => { noise({ f: 380, type: 'lowpass', dur: 2.0, vol: 0.5, attack: 0.4, f2: 160 }); tone({ f: 100, f2: 68, dur: 2.0, type: 'sawtooth', vol: 0.32, attack: 0.4, filter: ['lowpass', 520], vib: [11, 9] }); }
  };
  T.sfx = (name, arg) => { try { if (SFX[name]) SFX[name](arg); } catch (e) {} };

  /* cheerful background music: music-box arpeggio over a I-vi-IV-V loop */
  const PROG = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]];
  const MEL = [72, 0, 76, 0, 79, 0, 76, 0, 72, 0, 76, 0, 81, 0, 79, 0, 77, 0, 76, 0, 74, 0, 72, 0, 74, 0, 76, 0, 74, 79, 0, 0,
    76, 0, 79, 0, 84, 0, 79, 0, 76, 0, 72, 0, 81, 0, 0, 0, 77, 0, 81, 0, 79, 0, 77, 0, 76, 0, 74, 0, 72, 0, 0, 0];
  const ARP = [0, 1, 2, 1];
  let nextT = 0, step = 0, musTimer = null;
  T.musicTempo = 1;
  function startMusic() {
    if (musTimer) return;
    nextT = AC.currentTime + 0.2;
    musTimer = setInterval(() => {
      if (!AC || AC.state !== 'running') return;
      if (nextT < AC.currentTime) nextT = AC.currentTime + 0.05;
      while (nextT < AC.currentTime + 0.25) {
        const e8 = 60 / 104 / 2 / T.musicTempo; const bar = Math.floor(step / 8) % 4, ch = PROG[bar];
        const at = nextT - AC.currentTime;
        if (S.music > 0) {
          const m = MEL[step % MEL.length];
          if (m) tone({ f: mf(m), dur: 0.45, type: 'triangle', vol: 0.16, at, dest: musG });
          tone({ f: mf(ch[ARP[step % 4]] + 12), dur: 0.3, type: 'sine', vol: 0.07, at, dest: musG });
          if (step % 4 === 0) tone({ f: mf(ch[0] - 24), dur: 0.5, type: 'triangle', vol: 0.18, at, dest: musG });
          if (step % 8 === 4) noise({ f: 6000, type: 'highpass', dur: 0.04, vol: 0.03, at });
        }
        nextT += e8; step++;
      }
    }, 60);
  }

  /* ---------------- voice (browser speech synthesis or native bridge on Android) ---------------- */
  let voice = null;
  function pickVoice() {
    if (!window.speechSynthesis) return null;
    const vs = speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang));
    if (!vs.length) return null;
    const pref = [/female|samantha|karen|zira|aria|jenny|libby|sonia|natasha|google us english|google uk english female/i];
    for (const p of pref) { const v = vs.find((x) => p.test(x.name)); if (v) return v; }
    return vs[0];
  }
  if (window.speechSynthesis) { voice = pickVoice(); speechSynthesis.onvoiceschanged = () => { voice = pickVoice(); }; }
  let bubbleTimer = null;
  /* recorded voice clips (js/voice.js): Pip's cheerful girl voice, played through Web Audio */
  const voiceBuf = {}; let voiceSrc = null;
  const vkey = (t) => String(t).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  T.hasClip = (text) => !!(T.VOICE && T.VOICE[vkey(text)]);
  function clipBuffer(k, cb) {
    if (voiceBuf[k]) return cb(voiceBuf[k]);
    try {
      const bin = atob(T.VOICE[k]); const arr = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      AC.decodeAudioData(arr.buffer, (buf) => { voiceBuf[k] = buf; cb(buf); }, () => cb(null));
    } catch (e) { cb(null); }
  }
  T.stopVoice = () => { if (voiceSrc) { try { voiceSrc.onended = null; voiceSrc.stop(); } catch (e) {} voiceSrc = null; } };
  T.sayClip = (text, duckLevel = 0.35, onEnd) => {
    if (!S.voice || !AC || !T.hasClip(text)) return false;
    const k = vkey(text);
    clipBuffer(k, (buf) => {
      if (!buf) { if (onEnd) onEnd(); return; }
      T.stopVoice(); if (window.speechSynthesis) speechSynthesis.cancel();
      const src = AC.createBufferSource(); src.buffer = buf; src.connect(voiceG); src.start(); voiceSrc = src;
      T.duck(buf.duration + 0.2, duckLevel); if (T.bunny) T.bunny.talkFor(buf.duration);
      src.onended = () => { if (voiceSrc === src) voiceSrc = null; if (onEnd) onEnd(); };
    });
    return true;
  };
  /* real animal recordings (js/animals-real.js): played loud and clear while music ducks almost to silence */
  const realBuf = {}; let realSrc = null;
  T.animalSound = (kind, onEnd) => {
    T.audioInit(); const data = T.ANIMAL_SFX && T.ANIMAL_SFX[kind];
    if (!AC || !data) return false;
    const play = (buf) => {
      if (!buf) { T.sfx(kind); return; }
      if (realSrc) { try { realSrc.stop(); } catch (e) {} }
      T.stopVoice(); if (window.speechSynthesis) speechSynthesis.cancel();
      const src = AC.createBufferSource(); src.buffer = buf; const g = AC.createGain(); g.gain.value = 1.1; src.connect(g); g.connect(comp); src.start(); realSrc = src;
      T.duck(buf.duration + 0.4, 0.04);
      src.onended = () => { if (realSrc === src) realSrc = null; if (onEnd) onEnd(); };
    };
    if (realBuf[kind]) { play(realBuf[kind]); return true; }
    try {
      const bin = atob(data); const arr = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      AC.decodeAudioData(arr.buffer, (b) => { realBuf[kind] = b; play(b); }, () => play(null));
    } catch (e) { return false; }
    return true;
  };
  T.sayChain = (list) => { const go = (i) => { if (i >= list.length) return; T.bubble(list[i]); if (!T.sayClip(list[i], 0.35, () => go(i + 1))) { T.say(list[i]); T.after(Math.min(4, 0.6 + list[i].length * 0.06), () => go(i + 1)); } }; go(0); };
  T.say = (text, opt = {}) => {
    if (!text) return;
    T.bubble(text);
    if (T.sayClip(text, 0.35)) return;
    const talkMs = Math.min(4500, 500 + text.length * 55);
    if (T.bunny) T.bunny.talkFor(talkMs / 1000);
    T.duck(talkMs / 1000 + 0.3, 0.4);
    if (!S.voice) return;
    try {
      if (window.TFWNative && window.TFWNative.postMessage) { window.TFWNative.postMessage(JSON.stringify({ say: text })); return; }
      const ss = window.speechSynthesis; if (!ss) return;
      if (!opt.queue) ss.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.pitch = 1.55; u.rate = opt.rate || 0.82; u.volume = 1; u.lang = 'en-US';
      if (voice) u.voice = voice;
      ss.speak(u);
    } catch (e) {}
  };
  T.bubble = (text) => {
    const b = $('#bubble'); if (!b) return;
    b.textContent = text; b.classList.add('show');
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => b.classList.remove('show'), Math.min(5000, 1400 + text.length * 70));
  };

  /* ---------------- theme ---------------- */
  T.isDark = () => {
    const forced = document.documentElement.getAttribute('data-theme');
    if (S.theme === 'dark') return true;
    if (S.theme === 'light') return false;
    if (forced === 'dark') return true;
    if (forced === 'light') return false;
    return !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  };
  T.applyThemeClass = () => { document.body.classList.toggle('night', T.isDark()); };

  /* ---------------- renderer ---------------- */
  const canvas = $('#gl');
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  R.autoClear = false;
  T.R = R;
  T.W = innerWidth; T.H = innerHeight;
  T.resize = () => { T.W = innerWidth; T.H = innerHeight; R.setSize(T.W, T.H); if (T.onResize) T.onResize(); };

  /* materials & geometry helpers */
  const matCache = {};
  T.mat = (color, o = {}) => {
    const key = color + '|' + JSON.stringify(o);
    if (!o.unique && !o.map && matCache[key]) return matCache[key];
    const m = new THREE.MeshStandardMaterial({ color, roughness: o.rough == null ? 0.5 : o.rough, metalness: o.metal || 0,
      emissive: o.emissive || 0x000000, emissiveIntensity: o.ei == null ? 1 : o.ei, transparent: !!o.transparent, opacity: o.opacity == null ? 1 : o.opacity,
      map: o.map || null, side: o.side || THREE.FrontSide, flatShading: !!o.flat });
    if (!o.unique && !o.map) matCache[key] = m;
    return m;
  };
  T.basic = (color, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ color }, o));
  const geoCache = {};
  T.geo = (key, make) => geoCache[key] || (geoCache[key] = make());
  T.sphere = (r = 1) => T.geo('s' + r, () => new THREE.SphereGeometry(r, 32, 20));
  T.mesh = (geo, mat, x = 0, y = 0, z = 0, parent) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; if (parent) parent.add(m); return m; };
  T.ball = (r, color, x, y, z, parent, sx = 1, sy = 1, sz = 1, o) => { const m = T.mesh(T.sphere(1), typeof color === 'number' ? T.mat(color, o) : color, x, y, z, parent); m.scale.set(r * sx, r * sy, r * sz); return m; };
  T.roundRect = (w, h, r) => {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
  };
  /* rounded box: w (x) h (y) d (z), centred */
  T.rbox = (w, h, d, r = 0.1) => T.geo(['rb', w, h, d, r].join(','), () => {
    r = Math.min(r, w / 2.2, h / 2.2, d / 2.2);
    const g = new THREE.ExtrudeGeometry(T.roundRect(w - 2 * r, h - 2 * r, r * 0.6), { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 4, curveSegments: 6 });
    g.translate(0, 0, -(d - 2 * r) / 2); g.computeVertexNormals(); return g;
  });
  T.shadowy = (o, cast = true, recv = true) => { o.traverse((c) => { if (c.isMesh) { c.castShadow = cast; c.receiveShadow = recv; } }); return o; };

  /* canvas textures */
  T.canvasTex = (w, h, draw) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
  };
  T.gradTex = (top, bot) => T.canvasTex(4, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, T.css(top)); g.addColorStop(1, T.css(bot)); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  T.textTex = (txt, o = {}) => T.canvasTex(o.w || 256, o.h || 256, (x, w, h) => {
    if (o.bg) { x.fillStyle = o.bg; x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 4, 0, 7); x.fill(); }
    x.font = `800 ${o.size || 150}px "Baloo 2", "Arial Rounded MT Bold", system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.lineWidth = o.stroke || 14; x.strokeStyle = o.strokeColor || '#fff'; x.lineJoin = 'round'; x.strokeText(txt, w / 2, h / 2 + 8);
    x.fillStyle = o.color || '#333'; x.fillText(txt, w / 2, h / 2 + 8);
  });

  /* ---------------- tweens & timers ---------------- */
  const EASE = {
    linear: (k) => k, inQuad: (k) => k * k, outQuad: (k) => k * (2 - k), inOut: (k) => (k < 0.5 ? 2 * k * k : -1 + (4 - 2 * k) * k),
    outBack: (k) => { const s = 1.70158; k -= 1; return k * k * ((s + 1) * k + s) + 1; },
    outElastic: (k) => (k === 0 || k === 1 ? k : Math.pow(2, -10 * k) * Math.sin((k - 0.075) * (2 * Math.PI) / 0.3) + 1),
    outBounce: (k) => { if (k < 1 / 2.75) return 7.5625 * k * k; if (k < 2 / 2.75) return 7.5625 * (k -= 1.5 / 2.75) * k + 0.75; if (k < 2.5 / 2.75) return 7.5625 * (k -= 2.25 / 2.75) * k + 0.9375; return 7.5625 * (k -= 2.625 / 2.75) * k + 0.984375; }
  };
  let tweens = [];
  const getP = (o, path) => { const ps = path.split('.'); let t = o; for (let i = 0; i < ps.length - 1; i++) t = t[ps[i]]; return [t, ps[ps.length - 1]]; };
  T.tween = (o, to, dur = 0.4, ease = 'outQuad', done, delay = 0) => {
    const tw = { o, to, from: null, dur: Math.max(0.001, dur), ease: EASE[ease] || EASE.linear, done, t: -delay, update: null };
    tweens.push(tw); return tw;
  };
  T.after = (sec, fn) => T.tween({}, {}, sec, 'linear', fn);
  T.killTweens = (o) => { tweens = tweens.filter((t) => t.o !== o); };
  T.clearTweens = () => { tweens = []; };
  T.updateTweens = (dt) => {
    const list = tweens.slice();
    for (const tw of list) {
      if (tweens.indexOf(tw) < 0) continue;
      tw.t += dt; if (tw.t < 0) continue;
      if (!tw.from) { tw.from = {}; for (const k in tw.to) { const [t, p] = getP(tw.o, k); tw.from[k] = t[p]; } }
      const k = Math.min(1, tw.t / tw.dur), e = tw.ease(k);
      for (const key in tw.to) { const [t, p] = getP(tw.o, key); t[p] = tw.from[key] + (tw.to[key] - tw.from[key]) * e; }
      if (k >= 1) { const i = tweens.indexOf(tw); if (i >= 0) tweens.splice(i, 1); if (tw.done) { try { tw.done(); } catch (err) { console.error(err); } } }
    }
  };
  /* pop-in helper */
  T.popIn = (o, delay = 0, s = 1) => { o.scale.setScalar(0.001); T.tween(o.scale, { x: s, y: s, z: s }, 0.5, 'outBack', null, delay); };
  T.wiggle = (o) => { const r = o.rotation.z; T.tween(o.rotation, { z: r + 0.25 }, 0.08, 'outQuad', () => T.tween(o.rotation, { z: r - 0.25 }, 0.12, 'inOut', () => T.tween(o.rotation, { z: r }, 0.1))); };
  T.jump = (o, h = 0.8, d = 0.45) => { const y = o.userData.baseY != null ? o.userData.baseY : (o.userData.baseY = o.position.y); T.tween(o.position, { y: y + h }, d / 2, 'outQuad', () => T.tween(o.position, { y }, d / 2, 'outBounce')); };

  /* ---------------- particles ---------------- */
  let parts = [];
  const pGeo = new THREE.IcosahedronGeometry(1, 0);
  T.burst = (scene, pos, colors, n = 18, size = 0.12, speed = 4, life = 0.9) => {
    if (!Array.isArray(colors)) colors = [colors];
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(pGeo, T.mat(colors[i % colors.length], { rough: 0.3, emissive: colors[i % colors.length], ei: 0.25 }));
      m.position.copy(pos); m.scale.setScalar(size * T.rand(0.6, 1.3));
      const v = new V3(T.rand(-1, 1), T.rand(0.2, 1.4), T.rand(-1, 1)).normalize().multiplyScalar(speed * T.rand(0.5, 1));
      scene.add(m); parts.push({ m, v, life, max: life, s: m.scale.x, scene });
    }
  };
  T.updateParticles = (dt) => {
    parts = parts.filter((p) => {
      p.life -= dt; if (p.life <= 0) { p.scene.remove(p.m); return false; }
      p.v.y -= 9 * dt; p.m.position.addScaledVector(p.v, dt); p.m.rotation.x += dt * 5; p.m.rotation.y += dt * 4;
      p.m.scale.setScalar(p.s * Math.min(1, p.life / p.max * 2)); return true;
    });
  };
  T.clearParticles = () => { parts.forEach((p) => p.scene.remove(p.m)); parts = []; };

  /* confetti on a 2D overlay */
  const fx = $('#fx'), fctx = fx.getContext('2d'); let conf = [];
  T.confetti = (n = 120) => {
    fx.width = innerWidth; fx.height = innerHeight;
    const cols = ['#ff4b5c', '#ffd93d', '#4cd964', '#3fa7ff', '#a66cff', '#ff7eb9', '#ff9a3c'];
    for (let i = 0; i < n; i++) conf.push({ x: Math.random() * fx.width, y: -20 - Math.random() * fx.height * 0.5, vx: T.rand(-60, 60), vy: T.rand(120, 300), r: Math.random() * 6, vr: T.rand(-6, 6), c: T.pickOne(cols), w: T.rand(8, 14), h: T.rand(5, 9) });
  };
  T.clearConfetti = () => { conf = []; fctx.clearRect(0, 0, fx.width, fx.height); };
  T.updateConfetti = (dt) => {
    if (!conf.length) return;
    fctx.clearRect(0, 0, fx.width, fx.height);
    conf = conf.filter((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.vx *= 0.99;
      fctx.save(); fctx.translate(p.x, p.y); fctx.rotate(p.r); fctx.fillStyle = p.c; fctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2))); fctx.restore();
      return p.y < fx.height + 30; });
    if (!conf.length) fctx.clearRect(0, 0, fx.width, fx.height);
  };

  /* ---------------- picking ---------------- */
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  T.pick = (p, cam, objs, rec = true) => { v2.set(p.nx, p.ny); ray.setFromCamera(v2, cam); const h = ray.intersectObjects(objs, rec); return h.length ? h[0] : null; };
  T.rayPlane = (p, cam, plane) => { v2.set(p.nx, p.ny); ray.setFromCamera(v2, cam); const out = new V3(); return ray.ray.intersectPlane(plane, out) ? out : null; };
  T.tagged = (o, tag) => { while (o) { if (o.userData && o.userData.tag && (!tag || o.userData.tag === tag)) return o; o = o.parent; } return null; };
  T.toScreen = (obj, cam) => { const v = new V3(); obj.getWorldPosition(v); v.project(cam); return { x: (v.x + 1) / 2 * T.W, y: (1 - v.y) / 2 * T.H }; };

  /* generic stage for mini-games */
  T.stage = (o) => {
    const dark = T.isDark();
    const scene = new THREE.Scene();
    scene.background = T.gradTex(dark ? o.nTop : o.top, dark ? o.nBot : o.bot);
    const hemi = new THREE.HemisphereLight(dark ? 0xb8c4ff : 0xffffff, dark ? 0x2a2a55 : (o.groundLight || 0x99aa88), dark ? 0.58 : 0.62); scene.add(hemi);
    const sun = new THREE.DirectionalLight(dark ? 0xc8d0ff : 0xfff6e6, dark ? 0.5 : 0.68);
    sun.position.set(5, 12, 8); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    const c = sun.shadow.camera; c.left = -14; c.right = 14; c.top = 14; c.bottom = -14; c.near = 1; c.far = 50; sun.shadow.bias = -0.0008;
    scene.add(sun);
    if (dark) { const pl = new THREE.PointLight(0xffd59a, 0.7, 30); pl.position.set(0, 7, 5); scene.add(pl); }
    const cam = new THREE.PerspectiveCamera(o.fov || 45, T.W / T.H, 0.1, 300);
    return { scene, cam, sun, dark };
  };
  /* frame a w x h box at target so it fits the screen; elev = camera tilt (radians above horizon) */
  T.fit = (cam, target, w, h, elev = 0.5, pad = 1.08) => {
    const a = T.W / T.H; cam.aspect = a; cam.updateProjectionMatrix();
    const t = Math.tan(cam.fov * Math.PI / 360);
    const d = Math.max(h / 2 / t, w / 2 / (t * a)) * pad;
    cam.position.set(target.x, target.y + Math.sin(elev) * d, target.z + Math.cos(elev) * d); cam.lookAt(target);
    return d;
  };
  T.portrait = () => T.H > T.W * 1.05;
})(window.TFW);
