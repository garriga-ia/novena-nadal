// =====================================================================
//  SCENE — Ripoll on Christmas night, one stage (1080x1920 world). The night lights up, step by step.
// =====================================================================
const CU = TIMELINE.cues;
const on = (t0, d = 0.3) => EZ.o2(ev(t0, d));
const mixC = (a, b, f) => (f <= 0 ? a : f >= 1 ? b : mixHex(a, b, f));
// night -> dawn -> day (Sant Esteve morning). DAYK 0..1, NIGHT = 1 - DAYK
const DAYK = () => EZ.io(seg(TT, CU.dawn0, CU.dawn1)), NIGHT = () => 1 - DAYK();
const toHex = (c) => (c[0] === '#' ? c : '#' + c.match(/\d+/g).slice(0, 3).map((v) => (+v).toString(16).padStart(2, '0')).join(''));
const tri = (n, d, y, k) => (k < 0.5 ? toHex(mixC(n, d, k * 2)) : toHex(mixC(d, y, (k - 0.5) * 2)));
const HN = () => toHex(mixC(PAL.houseN, '#8c8298', DAYK()));
// the falling star's path: a curve from the top right, across the sky, onto the bell tower
const STAR_END = [637, 822];
function starPath(u) { const a = [1010, 270], c = [80, 330], b = STAR_END, v = 1 - u; return [v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], v * v * a[1] + 2 * v * u * c[1] + u * u * b[1]]; }
const fallU = (t) => EZ.io(seg(t, CU.fall, CU.land));
// a window: dark until t0, then it warms up with a glow
function win(x, y, w, h, t0, o = {}) {
  const f = o.always ? 1 : t0 == null ? 0 : NIGHT();
  if (f > 0) glow(x + w / 2, y + h / 2, Math.max(w, h) * 1.6, PAL.glow, 0.28 * f);
  (o.arch ? arch : box)(x, y, w, h, mixC(o.dark ?? toHex(mixC(PAL.litD, '#7088ae', DAYK())), o.lit ?? PAL.lit, f));
}
function lombard(x0, x1, y, c) {
  const n = Math.max(3, Math.round((x1 - x0) / 24)), w = (x1 - x0) / n;
  ctx.strokeStyle = c; ctx.lineWidth = 2.5; ctx.beginPath();
  for (let i = 0; i < n; i++) ctx.arc(x0 + w * i + w / 2, y, w / 2, Math.PI, 0, true);
  ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
}
function creu(x, y, s, c) { box(x - 3 * s, y - 34 * s, 6 * s, 34 * s, c); box(x - 11 * s, y - 26 * s, 22 * s, 6 * s, c); }
// ---- the sky, the mountains, the upper town
function sky() {
  const k = DAYK();
  shape(rect(-200, -200, W + 400, H + 400), null, { grad: [tri(PAL.sky0, '#3a4a86', '#6f9fd2', k), tri(PAL.sky1, '#8a7aa8', '#93b8e0', k), tri(PAL.sky2, '#e7a59a', '#bcd4ec', k), tri('#2a3b6a', '#f6cf9e', '#dfeaf4', k)] });
  starfield(Math.round(140 * NIGHT()), 'sf', 1000);
  // the sun rises behind the mountains on the right
  const su = EZ.o2(seg(TT, CU.dawn0 + 0.5, CU.dawn1 + 1.0)), sy = lerp(1120, 760, su);
  if (su > 0) { glow(860, sy, 420, '#ffd9a0', 0.45 * su); disc(860, sy, 62, '#fff3d4'); }
}
function mountains() {
  shape([[-200, 1300], [-200, 1080], [100, 960], [285, 905], [470, 950], [700, 1060], [760, 1100], [-200, 1300]], toHex(mixC(PAL.mtnNear, '#7f92bb', DAYK())));
  shape([[300, 1300], [600, 1080], [900, 940], [1100, 1000], [1300, 1060], [1300, 1300]], toHex(mixC(PAL.mtnFar, '#a7b6d4', DAYK())));
  shape([[-200, 1450], [-200, 1120], [200, 1060], [500, 1080], [760, 1100], [1000, 1050], [1300, 1080], [1300, 1450]], toHex(mixC(PAL.mtnNear, '#7f92bb', DAYK())));
  // the ridge line and the antenna on the hill
  ctx.strokeStyle = PAL.ridge; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(145, 970); ctx.quadraticCurveTo(285, 885, 465, 970); ctx.stroke();
  box(282, 830, 5, 78, '#4c5680'); [848, 868].forEach((y) => box(272, y, 25, 3, '#4c5680'));
  disc(284, 828, 5, (F % 24) < 12 ? '#e04848' : '#7a3040');
}
// little houses on the hillside: [x, y, w, h, lightTime]
const UPPER = [
  [-10, 1215, 90, 70, 3.0], [70, 1195, 84, 72, 3.25], [20, 1265, 100, 70, 3.5], [120, 1250, 70, 64, 3.6], [150, 1300, 60, 50, 3.75],
  [915, 1180, 90, 70, CU.llum], [1000, 1170, 86, 72, CU.llum + 0.12], [930, 1250, 100, 64, CU.llum + 0.25], [1030, 1240, 70, 70, CU.llum + 0.36],
];
function upperTown() {
  UPPER.forEach(([x, y, w, h, t], i) => {
    box(x, y, w, h, HN());
    shape([[x - 8, y + 4], [x + w / 2, y - h * 0.38], [x + w + 8, y + 4]], toHex(mixC('#3b3a52', '#6e6a80', DAYK())));
    shape([[x - 8, y + 2], [x + w / 2, y - h * 0.38], [x + w + 8, y + 2], [x + w + 4, y + 6], [x + w / 2, y - h * 0.3], [x - 4, y + 6]], PAL.snowS);
    const n = w > 80 ? 3 : 2, ww = 13, gap = (w - n * ww) / (n + 1);
    for (let k = 0; k < n; k++) win(x + gap + k * (ww + gap), y + h * 0.35, ww, 18, t + k * 0.08);
  });
}
// ---- the monastery: dusk stone until the star lands, then it lights from the portico up
const monF = (y) => NIGHT();
function stoneC(y) { return mixC('#d2ad84', PAL.stone, monF(y)); }
function stoneLC(y) { return mixC('#e4c49c', PAL.stoneL, monF(y)); }
function monastery() {
  const lf = monF(1200);
  glow(470, 1300, 700, PAL.glow, 0.18 * lf);
  // the small tower
  const sx = 182, sw = 198, sy = 1205;
  shape(rect(sx, sy, sw, 260), null, { grad: [stoneC(sy), stoneLC(1465)] });
  shape([[sx - 10, sy + 2], [sx + sw / 2, 1140], [sx + sw + 10, sy + 2]], PAL.roof);
  shape([[sx - 12, sy + 2], [sx + sw / 2, 1136], [sx + sw + 12, sy + 2], [sx + sw + 6, sy + 6], [sx + sw / 2, 1146], [sx - 6, sy + 6]], PAL.snow);
  creu(sx + sw / 2, 1138, 1, mixC('#8a7550', PAL.gold, lf));
  for (let i = 0; i < 6; i++) win(sx + 30 + i * 25, 1214, 13, 52, null, { arch: true, dark: PAL.hole });
  lombard(sx + 4, sx + sw - 4, 1280, mixC('#a8845a', PAL.line, monF(1280)));
  [0, 1].forEach((k) => win(sx + 56 + k * 74, 1295, 18, 52, null, { arch: true, dark: PAL.hole }));
  lombard(sx + 4, sx + sw - 4, 1392, mixC('#a8845a', PAL.line, monF(1392)));
  [0, 1].forEach((k) => win(sx + 58 + k * 74, 1416, 14, 40, null, { arch: true, dark: PAL.hole }));
  // the gable between the towers
  shape([[380, 1465], [380, 1368], [455, 1336], [530, 1368], [530, 1465]], null, { grad: [stoneLC(1340), stoneLC(1465)] });
  shape([[376, 1370], [455, 1332], [534, 1370], [534, 1376], [455, 1342], [376, 1376]], PAL.snow);
  creu(455, 1334, 0.9, mixC('#8a7550', PAL.gold, monF(1340)));
  win(440, 1405, 30, 60, CU.land + 0.6, { arch: true });
  // the big bell tower: crenellations, Lombard bands, twin windows above, single arches below
  const tx = 530, tw = 215, ty = 945;
  for (let i = 0; i < 6; i++) { const mx = tx + 4 + i * (tw - 30) / 5; box(mx, 908, 22, 40, stoneC(910)); box(mx - 1, 906, 24, 6, PAL.snow); }
  shape(rect(tx, ty, tw, 520), null, { grad: [stoneC(ty), stoneLC(1465)] });
  [985, 1095, 1170, 1285, 1395].forEach((y) => lombard(tx + 4, tx + tw - 4, y, mixC('#a8845a', PAL.line, monF(y))));
  [1020, 1108].forEach((y) => [0, 1].forEach((k) => [0, 1].forEach((j) => win(tx + 62 + k * 70 + j * 22 - 22, y, 17, 46, null, { arch: true, dark: PAL.hole }))));
  [0, 1].forEach((k) => win(tx + 66 + k * 70, 1192, 26, 66, null, { arch: true, dark: PAL.hole }));
  [0, 1].forEach((k) => win(tx + 70 + k * 70, 1305, 20, 54, null, { arch: true, dark: PAL.hole }));
  [0, 1].forEach((k) => win(tx + 74 + k * 70, 1424, 12, 38, null, { arch: true, dark: PAL.hole }));
  // the portico along the base: five arches, lit one by one on the eighths
  box(160, 1458, 626, 10, PAL.snow);
  box(165, 1466, 616, 36, mixC('#3d3a48', '#5c5664', lf));
  shape(rect(170, 1502, 606, 178), null, { grad: [stoneC(1500), stoneLC(1680)] });
  for (let i = 0; i < 5; i++) {
    const f = NIGHT(), x = 195 + i * 114;
    if (f > 0) glow(x + 46, 1610, 130, PAL.glow, 0.3 * f);
    arch(x - 4, 1522, 100, 158, mixC('#9a7a58', PAL.line, f));
    shape((() => { const P = []; for (let k = 0; k <= 16; k++) { const a = Math.PI + k / 16 * Math.PI; P.push([x + 46 + Math.cos(a) * 46, 1572 + Math.sin(a) * 46]); } P.push([x + 92, 1680], [x, 1680]); return P; })(), null, { grad: [mixC('#7a6450', '#ffe1a0', f), mixC('#4a3a34', '#e9a85a', f)] });
  }
}
// ---- the houses in front, the fir, the square
function houses() {
  // left: a house with an arched lit door
  shape(rect(-20, 1325, 140, 355), null, { grad: [PAL.house1, '#8a7658'] });
  box(-24, 1318, 148, 10, PAL.snow);
  win(14, 1440, 56, 64, 4.0, { arch: true });
  win(30, 1360, 24, 30, 8.25);
  box(118, 1455, 60, 225, HN()); win(148, 1510, 16, 22, CU.llum + 0.5); win(148, 1560, 16, 22, CU.llum + 0.6);
  // right: a tall house with a chimney and smoke
  shape(rect(965, 1310, 140, 370), null, { grad: [PAL.house2, '#c27f52'] });
  shape([[955, 1315], [1100, 1315], [1100, 1300], [975, 1300]], PAL.brick);
  box(952, 1296, 150, 8, PAL.snow);
  box(1040, 1250, 30, 52, PAL.brick); box(1036, 1246, 38, 8, PAL.snow);
  for (let i = 0; i < 3; i++) { const u = mod(TT * 0.35 + i / 3, 1); disc(1055 + Math.sin(u * 6 + i) * 14, 1240 - u * 160, 10 + u * 18, `rgba(200,205,225,${0.28 * (1 - u)})`); }
  win(1028, 1340, 40, 26, CU.llum + 0.2); win(1028, 1420, 40, 70, 0, { always: true }); win(1028, 1530, 40, 70, CU.llum + 0.4);
  box(780, 1490, 110, 190, PAL.house4); win(800, 1515, 22, 30, CU.llum + 0.15); win(800, 1590, 22, 30, 4.25); win(840, 1515, 22, 30, CU.llum + 0.3);
}
function fir(x, base, top) {
  const hgt = base - top;
  box(x - 12, base - 30, 24, 40, '#3a2a20');
  for (let l = 0; l < 4; l++) {
    const y0 = top + hgt * (l * 0.22), y1 = top + hgt * (0.34 + l * 0.22), half = 50 + l * 50;
    shape([[x, y0], [x + half, y1], [x - half, y1]], l % 2 ? PAL.firD : PAL.fir);
    shape([[x - half, y1], [x - half * 0.5, y1 - 14], [x, y1 - 4], [x + half * 0.5, y1 - 14], [x + half, y1], [x, y1 + 2]], PAL.snowS);
  }
  // the lights switch on in a spiral from the bottom
  const R = RNG('fir');
  for (let i = 0; i < 60; i++) {
    const v = R.f(), y = top + 40 + v * (hgt - 70), half = (y - top) / hgt * 210, xx = x + R.r(-half * 0.85, half * 0.85);
    const f = NIGHT(); if (f <= 0.01) continue;
    const tw = 0.7 + 0.3 * Math.sin(TT * 4 + i * 2.3);
    glow(xx, y, 16, '#ffe9a0', 0.5 * f * tw); disc(xx, y, 3.4, `rgba(255,240,190,${f})`);
  }
  if (NIGHT() > 0.02) { const f = NIGHT(); glow(x, top - 6, 40, PAL.glow, 0.6 * f); sparkle(x, top - 6, 18 * f, '#ffe7a3'); }
}
function walkers() {   // a parent and a child cross the square, holding hands
  const u = seg(TT, CU.walk, CU.walk + 11), x = lerp(-80, 1160, u), y = 1790;
  if (u <= 0 || u >= 1) return;
  const step = Math.sin(TT * 7), bob = Math.abs(step) * 4;
  const fig = (fx, s, scarf) => {
    shape([[fx - 4 * s + step * 8 * s, y], [fx - 2 * s, y - 50 * s], [fx + 2 * s, y - 50 * s], [fx + 4 * s - step * 8 * s, y]], '#1a1d33');
    shape([[fx - 22 * s, y - 40 * s - bob], [fx - 16 * s, y - 110 * s - bob], [fx + 16 * s, y - 110 * s - bob], [fx + 22 * s, y - 40 * s - bob]], '#232744');
    box(fx - 18 * s, y - 112 * s - bob, 36 * s, 12 * s, scarf);
    disc(fx, y - 130 * s - bob, 17 * s, '#232744');
  };
  fig(x, 1.15, '#b23a3a'); fig(x - 58, 0.75, '#3f7a8a');
  ctx.strokeStyle = '#232744'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - 18, 1715 - bob); ctx.lineTo(x - 48, 1735 - bob); ctx.stroke();
}
function square() {
  shape(rect(-200, 1680, W + 400, 400), null, { grad: [PAL.snowS, '#dfe3ef', PAL.snow] });
  [[443, 1790], [965, 1790]].forEach(([x, y]) => {
    ctx.fillStyle = 'rgba(80,90,130,0.35)'; ctx.beginPath(); ctx.ellipse(x, y + 62, 80, 14, 0, 0, TAU); ctx.fill();
    disc(x, y, 70, PAL.bush);
    shape((() => { const P = []; for (let k = 0; k <= 16; k++) { const a = Math.PI + k / 16 * Math.PI; P.push([x + Math.cos(a) * 66, y - 18 + Math.sin(a) * 52]); } P.push([x + 60, y - 22], [x - 60, y - 22]); return P; })(), PAL.snow);
  });
}
// ---- the star of the night before fades into the morning; the bells ring
function theStar() { const k = NIGHT(); if (k > 0.01) star(STAR_END[0], STAR_END[1], 46 * (0.6 + 0.4 * k), { k: Math.min(1, k * 1.3), halo: k }); }
function bells() {
  const ringing = (TT >= CU.bells && TT < CU.bells + 3) || TT >= CU.out;
  [0, 1].forEach((k) => {
    const x = 530 + 66 + k * 70 + 13, y = 1200, a = ringing ? Math.sin(TT * 9 + k * 1.6) * 0.55 : 0;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    shape([[-5, 0], [5, 0], [11, 26], [16, 40], [-16, 40], [-11, 26]], '#b08a3a'); disc(0, 42, 4, '#6a5020');
    ctx.restore();
  });
}
// ---- the text outside
function textsOut() {
  caption(['L\u2019endemà de Nadal…'], CX, 470, 88, CU.dawn0 + 0.3, CU.dawn1 + 0.6);
  const f = () => {
    const k = springMove(CU.title, 0, 1, SPRING.heavy);
    if (k > 0.01) { ctx.save(); ctx.translate(CX, 400); ctx.scale(0.85 + 0.15 * k, 0.85 + 0.15 * k); serifText('Bon', 0, -150, 130, { gold: true, alpha: clamp(k * 1.4), shadow: 'rgba(30,25,60,0.65)' }); serifText('Sant Esteve!', 0, 0, 150, { gold: true, alpha: clamp(k * 1.4), shadow: 'rgba(30,25,60,0.65)' }); ctx.restore();
      [[-400, -230, 20], [-250, -300, 14], [380, -250, 18], [420, -40, 14], [-430, 10, 12]].forEach(([dx, dy, s], i) => sparkle(CX + dx, 400 + dy, s * k * (0.7 + 0.3 * Math.sin(TT * 3 + i)), '#ffe7a3')); }
    serifText('dels amics del Bon dia', CX, 530, 70, { shadow: 'rgba(20,25,60,0.75)', alpha: ev(CU.sign, 0.6), dy: (1 - EZ.o3(ev(CU.sign, 0.8))) * 20 });
    serifText('· Ripoll ·', CX, 625, 64, { italic: true, weight: 600, color: '#fff1c8', shadow: 'rgba(20,25,60,0.8)', alpha: ev(CU.place, 0.6) });
  };
  if (DEFER) DEFER.push(f); else f();
}
function sceneRipoll() {
  sky(); mountains(); upperTown(); monastery(); bells(); houses(); fir(890, 1680, 1160); square(); if (TT >= CU.out) walkers(); theStar();
  snow(Math.round(70 + 80 * NIGHT()), 'snowA', { r: 4.5, speed: 60 });
  textsOut();
}
