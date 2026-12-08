// =====================================================================
//  INTERIOR — the family table on Sant Esteve (8.0-18.0). Flat, no outlines, no cartoon faces: people are silhouettes.
// =====================================================================
const SEATS = [   // x, sweater, hair, scale, hair style
  [165, '#b23a3a', '#9a9aa0', 1.0, 'short'], [315, '#3f6f8a', '#2b211d', 0.78, 'pony'], [465, '#d9a441', '#6b4a2a', 1.0, 'long'],
  [615, '#4f7a4f', '#2b211d', 1.05, 'short'], [765, '#8a5a8a', '#b07a3a', 0.8, 'bun'], [915, '#c8763f', '#3a2a20', 1.0, 'long'],
];
const TABLE_Y = 1300;
function wallAndWindow() {
  shape(rect(-200, -200, W + 400, 1480), null, { grad: ['#e9d3ac', '#efdcb8', '#e6c99a'] });
  shape(rect(-200, 1270, W + 400, 700), null, { grad: ['#b98a5a', '#a87a4c'] });   // wainscot
  for (let x = -20; x < W; x += 90) box(x, 1270, 4, 700, 'rgba(90,55,25,0.25)');
  // the window: Ripoll in the morning sun, the bell tower in the distance, snow falling
  const wx = 680, wy = 600, ww = 290, wh = 380;
  box(wx - 16, wy - 16, ww + 32, wh + 32, '#f6efe0');
  ctx.save(); ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
  shape(rect(wx, wy, ww, wh), null, { grad: ['#7fa9d6', '#bcd4ec', '#e4eef6'] });
  shape([[wx, wy + 260], [wx + 90, wy + 200], [wx + 200, wy + 240], [wx + ww, wy + 190], [wx + ww, wy + wh], [wx, wy + wh]], '#a7b6d4');
  box(wx + 150, wy + 120, 52, 200, '#d6b48c'); for (let i = 0; i < 5; i++) box(wx + 151 + i * 10.5, wy + 110, 6, 12, '#d6b48c');
  [0, 1].forEach((k) => arch(wx + 160 + k * 20, wy + 150, 10, 24, '#6e5a4a'));
  box(wx, wy + 300, ww, 80, '#eef2f8');
  const S = RNG('wsnow'); ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 40; i++) { const x = wx + S.r(0, ww), y = wy + mod(S.r(0, wh) + TT * 40 * (0.6 + S.f()), wh); disc(x + Math.sin(TT + i) * 6, y, S.r(1.5, 3.5), '#ffffff'); }
  ctx.restore();
  box(wx + ww / 2 - 6, wy, 12, wh, '#f6efe0'); box(wx, wy + wh / 2 - 6, ww, 12, '#f6efe0');
  box(wx - 30, wy + wh + 14, ww + 60, 20, '#e8dcc4');
  // a poinsettia on the sill
  const px = wx + ww - 50, py = wy + wh + 14;
  shape([[px - 34, py], [px + 34, py], [px + 26, py - 50], [px - 26, py - 50]], '#c0504a');
  for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + (i - 3.5) * 0.4, cx = px + Math.cos(a) * 44, cy = py - 70 + Math.sin(a) * 34; ctx.save(); ctx.translate(cx, cy); ctx.rotate(a); shape([[-34, 0], [0, -11], [34, 0], [0, 11]], i % 2 ? '#2f5f3f' : '#c23b3b'); ctx.restore(); }
  // a garland along the top with red bows
  ctx.strokeStyle = '#2f5f3f'; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath();
  for (let x = -40; x <= W + 40; x += 20) { const y = 250 + Math.sin((x + 40) / (W + 80) * Math.PI * 3) * 40 + 40; x === -40 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
  [100, 460, 820].forEach((x) => { const y = 250 + Math.sin((x + 40) / (W + 80) * Math.PI * 3) * 40 + 40; shape([[x, y], [x - 30, y - 18], [x - 30, y + 18]], '#c23b3b'); shape([[x, y], [x + 30, y - 18], [x + 30, y + 18]], '#c23b3b'); disc(x, y, 8, '#962a2a'); });
  // a framed picture on the left: the monastery, in a gold frame
  box(110, 640, 250, 300, '#b8903a'); box(126, 656, 218, 268, '#efe6d2');
  box(220, 720, 50, 160, '#c99867'); box(160, 800, 60, 80, '#c99867'); for (let i = 0; i < 4; i++) box(222 + i * 13, 710, 8, 12, '#c99867');
  box(140, 880, 190, 40, '#dfe3ef');
}
function lamp() {
  box(538, -40, 4, 1000, '#3a3030');
  glow(540, 1150, 520, '#ffd98a', 0.22);
  shape([[470, 1060], [610, 1060], [580, 990], [500, 990]], '#2f5f3f');
  disc(540, 1062, 14, '#fff3d4');
}
// a seated person: torso and head, no face; o.arm: 0 = down, 1 = glass raised
function sitter(x, sweater, hair, s, style, k, arm, key) {
  if (k <= 0.01) return;
  const dy = (1 - k) * -300, y = TABLE_Y + dy;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shape([[-62, 0], [-52, -150], [52, -150], [62, 0]], sweater);
  box(-14, -170, 28, 24, '#e0b08c');
  if (style === 'long') shape([[-44, -200], [44, -200], [52, -130], [-52, -130]], hair);
  disc(0, -205, 42, '#e8bb95');
  if (style === 'short') shape([[-44, -212], [-36, -246], [0, -254], [36, -246], [44, -212], [30, -228], [-30, -228]], hair);
  else { shape([[-46, -205], [-40, -240], [0, -256], [40, -240], [46, -205], [30, -232], [-30, -232]], hair); }
  if (style === 'pony') shape([[34, -236], [70, -220], [60, -170], [40, -200]], hair);
  if (style === 'bun') disc(0, -262, 22, hair);
  if (arm > 0) {   // the arm up with a glass of cava
    const ax = 50, ay = -120, hx = lerp(70, 60, arm), hy = lerp(-60, -250, arm);
    ctx.strokeStyle = sweater; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(hx, hy); ctx.stroke();
    disc(hx, hy, 14, '#e8bb95');
    shape([[hx - 9, hy - 60], [hx + 9, hy - 60], [hx + 6, hy - 22], [hx - 6, hy - 22]], 'rgba(240,215,140,0.9)');
    box(hx - 1.5, hy - 22, 3, 16, 'rgba(255,255,255,0.8)');
  }
  ctx.restore();
}
function plate(x, k) {
  if (k <= 0.01) return;
  ctx.save(); ctx.translate(x, TABLE_Y + 14); ctx.scale(k, k);
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(0, 0, 56, 15, 0, 0, TAU); ctx.fill();
  [-24, 0, 24].forEach((dx, i) => { shape(rect(dx - 10, -14, 20, 18), '#f3e2bf'); box(dx - 6, -14, 5, 3, '#c78b4a'); box(dx + 2, -10, 4, 3, '#b8743a'); });
  ctx.restore();
}
function tray() {   // the dish of canelons, carried in from the right and set in the middle
  const u = EZ.io(seg(TT, CU.tray, CU.tray + 1.0)); if (TT < CU.tray) return;
  const x = lerp(1250, 540, u), y = lerp(1120, TABLE_Y - 4, u);
  if (u < 1) { ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 34; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + 120, y + 10); ctx.lineTo(x + 420, y + 120); ctx.stroke(); disc(x + 120, y + 6, 20, '#e8bb95'); }
  ctx.fillStyle = '#e9e2d6'; ctx.beginPath(); ctx.ellipse(x, y, 140, 34, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#e2a65a'; ctx.beginPath(); ctx.ellipse(x, y - 4, 118, 24, 0, 0, TAU); ctx.fill();
  const R = RNG('gratin'); for (let i = 0; i < 30; i++) { const a = R.r(0, TAU), d = R.f(); disc(x + Math.cos(a) * 105 * d, y - 4 + Math.sin(a) * 20 * d, R.r(3, 7), i % 2 ? '#b8743a' : '#f6e0a8'); }
  for (let i = 0; i < 3; i++) { const P = []; for (let k = 0; k <= 10; k++) P.push([x - 50 + i * 50 + Math.sin(k * 0.8 + TT * 3 + i) * 8, y - 30 - k * 14]); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); P.forEach(([a, b], j) => (j ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.stroke(); }
}
function tioCorner() {   // the tió from Christmas, resting in the corner with its blanket (a callback)
  const x = 150, y = 1760;
  box(x - 60, y, 10, 50, '#5a3a22'); box(x + 60, y, 10, 50, '#5a3a22');
  shape(rect(x - 110, y - 70, 230, 90), '#9a6a3e');
  ctx.fillStyle = '#d8b07c'; ctx.beginPath(); ctx.ellipse(x - 110, y - 25, 30, 45, 0, 0, TAU); ctx.fill();
  shape([[x - 130, y - 70], [x - 80, y - 100], [x - 40, y - 76], [x - 20, y - 96], [x - 10, y - 72]], '#c23b3b');
  shape([[x - 40, y - 74], [x + 130, y - 74], [x + 136, y + 10], [x - 30, y + 10]], '#b23a3a');
  for (let i = 0; i < 6; i++) box(x - 30 + i * 28, y - 74, 10, 84, 'rgba(255,255,255,0.35)');
}
function sceneInterior() {
  wallAndWindow();
  lamp();
  // chair backs, then the people who sit down on the beat, then the table
  SEATS.forEach(([x]) => { shape(rect(x - 50, 1040, 100, 260), '#8a5a3a'); box(x - 40, 1060, 80, 20, '#a8744a'); });
  const raise = (i) => (TT >= CU.raise ? EZ.o3(ev(CU.raise - 0.25 + i * 0.03, 0.4)) : 0);
  const clink = TT >= CU.hit ? Math.exp(-(TT - CU.hit) * 10) : 0;
  SEATS.forEach(([x, sw, hr, s, st], i) => sitter(x, sw, hr, s, st, springMove(CU.sit[i], 0, 1, SPRING.smooth), raise(i) * (1 + 0.08 * clink), 'p' + i));
  shape(rect(-30, TABLE_Y, W + 60, 250), null, { grad: ['#fbf8f1', '#eee7da'] });
  box(-30, TABLE_Y + 120, W + 60, 40, '#c23b3b');
  box(-30, TABLE_Y + 250, W + 60, 6, '#d8d0c0');
  [[60, 1550], [1000, 1550]].forEach(([x, y]) => box(x, y, 26, 300, '#6a4428'));
  shape(rect(-200, 1850, W + 400, 300), '#8a5c3a');
  SEATS.forEach(([x], i) => plate(x, popS(CU.sit[i] + 0.25)));
  tray();
  tioCorner();
  // the toast: sparkles from every glass
  if (TT >= CU.hit) {
    const v = TT - CU.hit, R = RNG('clink');
    SEATS.forEach(([x, , , s], i) => { const gx = x + 60 * s, gy = TABLE_Y - 290 * s; for (let k = 0; k < 6; k++) { const a = R.r(0, TAU), d = 20 + EZ.o3(v / 0.5) * R.r(40, 90); sparkle(gx + Math.cos(a) * d, gy + Math.sin(a) * d, 12 * (1 - v / 0.5), '#ffe7a3'); } });
    glow(540, 1000, 600, '#ffe7a3', 0.35 * Math.exp(-v * 5));
  }
  // the window frame we dove through, flying past at the start
  const op = 1 - ev(CU.in, 0.35);
  if (op > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = op; ctx.fillStyle = PAL.lit; ctx.fillRect(0, 0, W, H); const g = 1 + ev(CU.in, 0.35) * 3; ctx.fillStyle = '#f6efe0'; ctx.fillRect(540 - 70 * g, 0, 140 * g, H); ctx.fillRect(0, 960 - 70 * g, W, 140 * g); ctx.restore(); }
  caption(['…i canelons per dinar!'], CX, 430, 80, CU.menja, CU.taula - 0.2, { color: '#6b2a22', shadow: 'rgba(255,245,225,0.6)' });
  caption(['Que no hi falti', 'ningú a taula'], CX, 400, 84, CU.taula, CU.raise - 0.1, { color: '#6b2a22', shadow: 'rgba(255,245,225,0.6)' });
}
