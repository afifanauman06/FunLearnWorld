/* Tiny Fun World - original icon art drawn with canvas paths (doors, cards, stickers, toys) */
'use strict';
(function (T) {
  const OL = '#3b2b4f';
  function C(x) {
    const k = {
      c(cx, cy, r, f, s = true) { x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); if (f) { x.fillStyle = f; x.fill(); } if (s) { x.lineWidth = 4; x.strokeStyle = OL; x.stroke(); } },
      e(cx, cy, rx, ry, f, s = true, rot = 0) { x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2); if (f) { x.fillStyle = f; x.fill(); } if (s) { x.lineWidth = 4; x.strokeStyle = OL; x.stroke(); } },
      p(pts, f, s = true, close = true) { x.beginPath(); x.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]); if (close) x.closePath(); if (f) { x.fillStyle = f; x.fill(); } if (s) { x.lineWidth = 4; x.lineJoin = 'round'; x.strokeStyle = OL; x.stroke(); } },
      r(rx, ry, w, h, rad, f, s = true) { x.beginPath(); x.moveTo(rx + rad, ry); x.arcTo(rx + w, ry, rx + w, ry + h, rad); x.arcTo(rx + w, ry + h, rx, ry + h, rad); x.arcTo(rx, ry + h, rx, ry, rad); x.arcTo(rx, ry, rx + w, ry, rad); x.closePath(); if (f) { x.fillStyle = f; x.fill(); } if (s) { x.lineWidth = 4; x.strokeStyle = OL; x.stroke(); } },
      l(pts, w = 4, col = OL) { x.beginPath(); x.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]); x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = col; x.stroke(); },
      star(cx, cy, R, r, f, n = 5, s = true) { const pts = []; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? r : R; pts.push(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } k.p(pts, f, s); },
      heart(cx, cy, s, f) { x.beginPath(); x.moveTo(cx, cy + s * 0.9); x.bezierCurveTo(cx - s * 1.6, cy - s * 0.1, cx - s * 0.7, cy - s * 1.3, cx, cy - s * 0.5); x.bezierCurveTo(cx + s * 0.7, cy - s * 1.3, cx + s * 1.6, cy - s * 0.1, cx, cy + s * 0.9); x.fillStyle = f; x.fill(); x.lineWidth = 4; x.strokeStyle = OL; x.stroke(); },
      eyes(cx, cy, d, r = 4) { k.c(cx - d, cy, r, OL, false); k.c(cx + d, cy, r, OL, false); k.c(cx - d + 1.3, cy - 1.3, r * 0.35, '#fff', false); k.c(cx + d + 1.3, cy - 1.3, r * 0.35, '#fff', false); },
      smile(cx, cy, w) { x.beginPath(); x.arc(cx, cy - w * 0.4, w, 0.25 * Math.PI, 0.75 * Math.PI); x.lineWidth = 3.5; x.lineCap = 'round'; x.strokeStyle = OL; x.stroke(); }
    };
    return k;
  }
  const D = {
    balloon(k) { k.l([0, 18, -4, 30, 4, 40, -2, 48], 3); k.e(0, -12, 26, 31, '#ff4b5c'); k.p([-6, 18, 6, 18, 0, 24], '#ff4b5c'); k.e(-9, -24, 6, 10, 'rgba(255,255,255,.7)', false, -0.4); },
    paw(k) { k.e(0, 14, 24, 20, '#ffb36b'); [[-26, -8], [-10, -26], [10, -26], [26, -8]].forEach(([a, b]) => k.e(a, b, 9, 11, '#ffb36b')); },
    car(k) { k.r(-30, -22, 46, 20, 9, '#7fd3ff'); k.r(-44, -6, 88, 26, 11, '#ff4b5c'); k.c(-24, 22, 11, '#3b3b4f'); k.c(24, 22, 11, '#3b3b4f'); k.c(-24, 22, 4, '#ddd', false); k.c(24, 22, 4, '#ddd', false); k.c(38, 4, 4, '#ffe066', false); },
    cards(k) { k.r(-38, -30, 40, 56, 8, '#a66cff'); k.r(-6, -24, 40, 56, 8, '#ffd93d'); k.star(14, 4, 13, 6, '#ff7eb9'); },
    shapes(k) { k.c(-18, -16, 16, '#3fa7ff'); k.r(4, -30, 32, 32, 5, '#ffd93d'); k.p([-30, 36, -6, 2, 18, 36], '#4cd964'); k.star(26, 22, 15, 7, '#ff4b5c'); },
    chef(k) { k.r(-24, 6, 48, 26, 6, '#fff'); k.c(-18, -10, 16, '#fff'); k.c(0, -20, 20, '#fff'); k.c(18, -10, 16, '#fff'); x2(k); },
    puzzle(k) { k.p([-30, -30, -6, -30, -6, -40, 6, -40, 6, -30, 30, -30, 30, -6, 40, -6, 40, 6, 30, 6, 30, 30, -30, 30], '#4cd964'); k.c(0, -34, 9, '#4cd964', false); k.c(35, 0, 9, '#4cd964', false); },
    music(k) { k.l([-14, 26, -14, -26, 26, -34, 26, 18], 7); k.e(-22, 26, 13, 10, '#a66cff', true, -0.3); k.e(18, 18, 13, 10, '#a66cff', true, -0.3); k.l([-14, -14, 26, -22], 7); },
    brush(k) { k.e(0, 4, 40, 32, '#ffe9c7'); k.c(-18, -8, 7, '#ff4b5c'); k.c(0, -16, 7, '#3fa7ff'); k.c(18, -8, 7, '#4cd964'); k.c(20, 12, 7, '#ffd93d'); k.c(-14, 18, 8, '#fff'); },
    chest(k) { k.r(-36, -6, 72, 36, 6, '#b5651d'); k.r(-36, -30, 72, 26, 12, '#d9822b'); k.r(-6, -10, 12, 16, 3, '#ffd93d'); k.l([-36, -4, 36, -4], 4); k.star(0, -40, 9, 4, '#ffd93d'); },
    cap(k) { k.e(0, 6, 34, 26, '#3fa7ff'); k.r(-40, 4, 80, 16, 8, '#3fa7ff'); k.e(28, 14, 26, 8, '#1f6fd0'); k.star(-2, -6, 10, 4, '#fff'); k.c(0, -20, 5, '#ffd93d'); },
    bowtie(k) { k.p([-38, -20, -6, 0, -38, 20], '#ff4b5c'); k.p([38, -20, 6, 0, 38, 20], '#ff4b5c'); k.c(0, 0, 9, '#d8173a'); },
    pirate(k) { k.p([-44, 16, 0, -28, 44, 16], '#3b2b4f'); k.r(-44, 12, 88, 10, 4, '#3b2b4f'); k.c(0, -2, 8, '#fff'); k.l([-9, 8, 9, 14], 3, '#fff'); k.l([9, 8, -9, 14], 3, '#fff'); },
    cowboy(k) { k.e(0, 18, 46, 12, '#b5743a'); k.r(-22, -24, 44, 40, 12, '#b5743a'); k.r(-23, 4, 46, 9, 3, '#3b2b4f'); },
    tiara(k) { k.p([-40, 20, -40, 2, -24, 8, -14, -14, 0, 0, 0, -30, 0, 0, 14, -14, 24, 8, 40, 2, 40, 20], '#e8ecff'); k.c(0, 6, 7, '#ff7eb9'); k.c(-22, 12, 5, '#7fd3ff'); k.c(22, 12, 5, '#7fd3ff'); },
    mask(k) { k.e(0, 0, 44, 20, '#3fa7ff'); k.e(-18, -2, 11, 8, '#fff'); k.e(18, -2, 11, 8, '#fff'); },
    headphones(k) { k.l([-30, 14, -30, -10, -20, -26, 0, -32, 20, -26, 30, -10, 30, 14], 7, '#ff7eb9'); k.r(-40, 2, 18, 30, 8, '#ff7eb9'); k.r(22, 2, 18, 30, 8, '#ff7eb9'); },
    unicorn(k) { k.p([-12, 30, 0, -40, 12, 30], '#fff7a8'); k.l([-8, 12, 8, 6], 3); k.l([-6, -4, 6, -10], 3); k.c(-24, 24, 9, '#ff7eb9'); k.c(24, 24, 9, '#a66cff'); },
    helmet(k) { k.c(0, 0, 38, '#e8f0ff'); k.e(0, -2, 26, 20, '#7fd3ff'); k.e(-10, -10, 6, 4, 'rgba(255,255,255,.8)', false, -0.5); k.r(-30, 30, 60, 12, 6, '#fff'); },
    star(k) { k.star(0, 2, 40, 18, '#ffd93d'); k.eyes(0, 0, 8, 3.5); k.smile(0, 12, 6); },
    heart(k) { k.heart(0, 0, 30, '#ff4b5c'); k.e(-14, -14, 5, 8, 'rgba(255,255,255,.6)', false, 0.5); },
    sun(k) { for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; k.l([Math.cos(a) * 30, Math.sin(a) * 30, Math.cos(a) * 44, Math.sin(a) * 44], 6, '#ff9a3c'); } k.c(0, 0, 26, '#ffd93d'); k.eyes(0, -3, 8, 3.5); k.smile(0, 10, 7); },
    apple(k) { k.l([0, -22, 4, -36], 5); k.e(12, -30, 10, 5, '#4cd964', true, -0.5); k.e(-12, 4, 22, 26, '#ff4b5c', false); k.e(12, 4, 22, 26, '#ff4b5c', false); x0(k); k.e(-14, -8, 5, 9, 'rgba(255,255,255,.6)', false, 0.4); },
    fish(k) { k.p([22, 0, 44, -18, 44, 18], '#ff9a3c'); k.e(-6, 0, 32, 22, '#ffb347'); k.c(-22, -5, 5, OL, false); k.l([0, -18, 6, 0, 0, 18], 3); },
    flower(k) { k.l([0, 10, 0, 46], 6, '#4cd964'); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; k.c(Math.cos(a) * 18, Math.sin(a) * 18 - 8, 13, '#ff7eb9'); } k.c(0, -8, 12, '#ffd93d'); },
    moon(k) { x3(k); },
    leaf(k) { k.e(0, 0, 18, 38, '#4cd964', true, 0.6); k.l([-20, 26, 18, -26], 3); },
    rainbow(k) { ['#ff4b5c', '#ff9a3c', '#ffd93d', '#4cd964', '#3fa7ff', '#a66cff'].forEach((c, i) => arcBand(k, 42 - i * 6, c)); k.e(-34, 22, 14, 9, '#fff'); k.e(34, 22, 14, 9, '#fff'); },
    rocket(k) { k.p([-12, 30, -26, 40, -18, 14], '#ff4b5c'); k.p([12, 30, 26, 40, 18, 14], '#ff4b5c'); k.e(0, 0, 18, 38, '#e8f0ff'); k.p([-10, -28, 0, -44, 10, -28], '#ff4b5c', false); k.c(0, -4, 8, '#7fd3ff'); k.p([-8, 38, 0, 50, 8, 38], '#ff9a3c'); },
    crown(k) { k.p([-36, 22, -36, -18, -18, 2, 0, -28, 18, 2, 36, -18, 36, 22], '#ffd93d'); k.c(0, 10, 6, '#ff4b5c'); k.c(-20, 12, 5, '#3fa7ff'); k.c(20, 12, 5, '#4cd964'); },
    cupcake(k) { k.p([-26, 6, 26, 6, 18, 38, -18, 38], '#ff9a3c'); k.c(-16, -2, 14, '#ff7eb9'); k.c(16, -2, 14, '#ff7eb9'); k.c(0, -12, 18, '#ff7eb9'); k.c(0, -32, 7, '#ff4b5c'); },
    butterfly(k) { k.e(-20, -12, 18, 20, '#a66cff', true, 0.4); k.e(20, -12, 18, 20, '#a66cff', true, -0.4); k.e(-14, 18, 12, 14, '#ff7eb9'); k.e(14, 18, 12, 14, '#ff7eb9'); k.e(0, 2, 6, 26, '#3b2b4f', false); },
    cloud(k) { k.c(-18, 6, 18, '#fff'); k.c(18, 6, 18, '#fff'); k.c(0, -8, 22, '#fff'); k.r(-30, 6, 60, 18, 9, '#fff', false); k.eyes(0, 4, 8, 3); },
    gem(k) { k.p([-30, -10, -16, -30, 16, -30, 30, -10, 0, 34], '#3fe0d0'); k.l([-30, -10, 30, -10], 3); k.l([-8, -30, 0, -10, 8, -30], 3); },
    carrot(k) { k.p([-12, -18, 12, -18, 0, 40], '#ff9a3c'); k.e(-6, -28, 5, 12, '#4cd964', true, -0.4); k.e(6, -28, 5, 12, '#4cd964', true, 0.4); },
    bunny(k) { k.e(-12, -30, 8, 20, '#c9b8ff'); k.e(12, -30, 8, 20, '#c9b8ff'); k.c(0, 6, 28, '#c9b8ff'); k.eyes(0, 0, 10, 4); k.c(0, 10, 4, '#ff7eb9', false); k.c(-17, 13, 5, 'rgba(255,126,185,.5)', false); k.c(17, 13, 5, 'rgba(255,126,185,.5)', false); },
    icecream(k) { k.p([-18, 4, 18, 4, 0, 44], '#f5c27a'); k.c(0, -12, 20, '#ff7eb9'); k.c(-10, -26, 6, '#fff', false); },
    umbrella(k) { k.l([0, -20, 0, 36, -8, 40], 5); umbr(k); },
    house(k) { k.r(-26, -4, 52, 40, 4, '#fff1d6'); k.p([-36, -2, 0, -34, 36, -2], '#ff4b5c'); k.r(-8, 14, 16, 22, 3, '#3fa7ff'); },
    bear(k) { k.c(-20, -22, 10, '#c68a4e'); k.c(20, -22, 10, '#c68a4e'); k.c(0, 4, 28, '#c68a4e'); k.e(0, 14, 12, 9, '#f4d3a6'); k.eyes(0, 0, 10, 3.5); k.c(0, 10, 4, OL, false); },
    ball(k) { k.c(0, 0, 36, '#ff4b5c'); k.l([-36, 0, 36, 0], 3); k.e(0, 0, 14, 36, null); k.c(-14, -16, 6, 'rgba(255,255,255,.7)', false); },
    kite(k) { k.p([0, -40, 28, -4, 0, 30, -28, -4], '#3fa7ff'); k.l([0, -40, 0, 30], 3); k.l([-28, -4, 28, -4], 3); k.l([0, 30, -6, 40, 6, 46, 0, 52], 3); },
    drum(k) { k.r(-30, -12, 60, 40, 6, '#ff4b5c'); k.e(0, -12, 30, 10, '#fff'); k.l([-30, 0, -10, 28, 10, 0, 30, 28], 3, '#ffd93d'); k.l([-14, -40, 4, -18], 5); },
    robot(k) { k.l([0, -38, 0, -28], 4); k.c(0, -40, 4, '#ff4b5c', false); k.r(-24, -28, 48, 30, 8, '#9fb3c8'); k.c(-10, -14, 6, '#3fe0d0'); k.c(10, -14, 6, '#3fe0d0'); k.r(-20, 6, 40, 30, 6, '#7f93a8'); k.c(0, 20, 6, '#ffd93d'); },
    boat(k) { k.p([-38, 10, 38, 10, 26, 30, -26, 30], '#ff9a3c'); k.l([0, 10, 0, -38], 4); k.p([2, -36, 2, 4, 30, 4], '#fff'); },
    top(k) { k.p([-32, -4, 32, -4, 0, 38], '#a66cff'); k.e(0, -4, 32, 10, '#ffd93d'); k.l([0, -14, 0, -32], 6); },
    blocks(k) { k.r(-36, 4, 32, 32, 4, '#3fa7ff'); k.r(2, 4, 32, 32, 4, '#4cd964'); k.r(-16, -30, 32, 32, 4, '#ffd93d'); },
    duck(k) { k.e(4, 14, 30, 20, '#ffd93d'); k.c(-12, -14, 16, '#ffd93d'); k.p([-28, -14, -40, -10, -28, -6], '#ff9a3c'); k.c(-14, -18, 3.5, OL, false); },
    lock(k) { k.l([-14, -6, -14, -22, 14, -22, 14, -6], 7); k.r(-24, -8, 48, 38, 6, '#ffd93d'); k.c(0, 10, 5, OL, false); },
    // shapes for shape builder plaques
    circle(k) { k.c(0, 0, 34, '#3fa7ff'); }, square(k) { k.r(-32, -32, 64, 64, 6, '#ffd93d'); }, triangle(k) { k.p([0, -36, 38, 30, -38, 30], '#4cd964'); },
    tomato(k) { k.c(0, 0, 34, '#e8323c'); k.c(0, 0, 25, '#ff7a6a', false); [0, 2.1, 4.2].forEach((a) => k.e(Math.cos(a) * 12, Math.sin(a) * 12, 4, 6, '#fff3b0', false, a)); }, mushroom(k) { k.r(-10, -2, 20, 34, 6, '#fff3e0'); k.e(0, -8, 36, 22, '#d9a066'); },
    olive(k) { k.c(0, 0, 26, '#3a3a40'); k.c(0, 0, 10, '#ff4b5c'); }, pepper(k) { k.c(0, 0, 28, '#4cd964'); k.c(0, 0, 16, '#e8ffe8'); },
    cherry(k) { k.l([4, -40, 0, -6], 4); k.c(0, 12, 24, '#d8173a'); k.e(-8, 4, 5, 8, 'rgba(255,255,255,.6)', false, 0.4); }, strawberry(k) { k.p([-28, -14, 28, -14, 0, 36], '#ff4b5c'); k.star(0, -18, 14, 6, '#4cd964'); },
    candle(k) { k.r(-9, -14, 18, 50, 4, '#7fd3ff'); k.e(0, -26, 8, 12, '#ffb000'); }, blueberry(k) { k.c(0, 0, 26, '#4a5cff'); k.star(0, -8, 8, 3, '#2a3080', 5, false); },
    speaker(k) { k.p([-30, -12, -12, -12, 6, -28, 6, 28, -12, 12, -30, 12], '#fff'); k.l([18, -14, 24, 0, 18, 14], 5, '#fff'); }
  };
  function x0() {}
  function x2(k) { k.l([-24, 6, 24, 6], 4); }
  function x3(k) { k.c(0, 0, 34, '#ffe9a8'); k.c(16, -10, 30, '#3b3f7a', false); k.c(-12, 6, 4, '#e6cf7a', false); k.c(-4, 20, 3, '#e6cf7a', false); }
  function arcBand(k, r, col) { const x = k._x; x.beginPath(); x.arc(0, 22, r, Math.PI, 0); x.lineWidth = 6.5; x.strokeStyle = col; x.stroke(); }
  function umbr(k) { const x = k._x; x.beginPath(); x.arc(0, -10, 36, Math.PI, 0); x.closePath(); x.fillStyle = '#ff7eb9'; x.fill(); x.lineWidth = 4; x.strokeStyle = OL; x.stroke(); }

  T.drawIcon = (x, name, cx, cy, size) => {
    const k = C(x); k._x = x;
    x.save(); x.translate(cx, cy); x.scale(size / 100, size / 100);
    (D[name] || D.star)(k);
    x.restore();
  };
  T.ICON_NAMES = Object.keys(D);
  const texCache = {};
  /* bg: css colour for a filled circle behind the icon (or null) */
  T.iconTex = (name, bg = null, ring = null) => {
    const key = name + bg + ring; if (texCache[key]) return texCache[key];
    const t = T.canvasTex(256, 256, (x, w, h) => {
      if (bg) { x.beginPath(); x.arc(128, 128, 124, 0, 7); x.fillStyle = bg; x.fill(); if (ring) { x.lineWidth = 10; x.strokeStyle = ring; x.stroke(); } }
      T.drawIcon(x, name, 128, 128, bg ? 160 : 220);
    });
    return (texCache[key] = t);
  };
  /* data url for DOM use */
  const urlCache = {};
  T.iconURL = (name, bg = null, size = 128) => {
    const key = name + bg + size; if (urlCache[key]) return urlCache[key];
    const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d');
    if (bg) { x.beginPath(); x.arc(size / 2, size / 2, size / 2 - 2, 0, 7); x.fillStyle = bg; x.fill(); }
    T.drawIcon(x, name, size / 2, size / 2, size * (bg ? 0.62 : 0.86));
    return (urlCache[key] = c.toDataURL());
  };

  T.STICKERS = [
    ['star', '#fff4c2'], ['heart', '#ffe0ea'], ['sun', '#d8f3ff'], ['rainbow', '#e8f6ff'], ['rocket', '#e6e0ff'], ['crown', '#fff0f6'],
    ['cupcake', '#e8fff1'], ['butterfly', '#fff4e0'], ['cloud', '#cfe9ff'], ['gem', '#e6fffb'], ['carrot', '#fff1e0'], ['bunny', '#f1ecff'],
    ['icecream', '#e8f6ff'], ['umbrella', '#fff8d6'], ['house', '#e6ffe9'], ['apple', '#fff0f0'], ['fish', '#d9f6ff'], ['flower', '#f2ffe0'],
    ['moon', '#2c3166'], ['leaf', '#fffbe6'], ['balloon', '#e9f3ff'], ['music', '#fff0fb'], ['paw', '#eef9ff'], ['car', '#fff6d9']
  ];
  T.TOYS = [['bear', 'Teddy bear'], ['ball', 'Bouncy ball'], ['kite', 'Kite'], ['drum', 'Drum'], ['robot', 'Robot'], ['boat', 'Boat'],
    ['top', 'Spinning top'], ['blocks', 'Blocks'], ['rocket', 'Toy rocket'], ['duck', 'Rubber duck']];
})(window.TFW);
