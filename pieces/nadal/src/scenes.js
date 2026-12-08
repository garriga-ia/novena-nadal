// =====================================================================
//  SCENES — Bon Nadal des de Ripoll. World coords 1080x1920, on 2s (TT), deterministic (RNG keys only).
//  Orange is the star's alone: no orange props anywhere else.
// =====================================================================
const XM = {   // the piece's extra colours (PAL is the style's)
  stone: '#d9c4a0', stoneD: '#b89f78', stoneN: '#8f8aa6', roofN: '#4a4f7a', lit: '#ffd76a', dark: '#1c2550',
  mtn: '#3a4a85', mtnD: '#2e3b6e', river: '#3f6fb0', cork: '#8a5a3a', corkD: '#5e3a22', moss: '#4f9a52',
  foil: '#c9d3dc', red: '#c23b3b', redD: '#962a2a', burgundy: '#7c2f3c', straw: '#e8c46a',
};
// falling snow in a box, deterministic
function snowfall(n, key, x0, y0, x1, y1, o = {}) {
  const S = RNG('snow', key), sp = o.speed ?? 70;
  ctx.fillStyle = o.c ?? 'rgba(255,255,255,0.9)'; ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const x = S.r(x0, x1), yb = S.r(0, y1 - y0), v = sp * (0.6 + S.f() * 0.8), r = (o.r ?? 5) * (0.5 + S.f() * 0.8);
    const y = y0 + mod(yb + TT * v, y1 - y0), xx = x + Math.sin(TT * 1.3 + i) * 14;
    ctx.moveTo(xx + r, y); ctx.arc(xx, y, r, 0, TAU);
  }
  ctx.fill();
}
function twinkleStars(n, key, x0, y0, x1, y1) {
  const S = RNG('tw', key);
  for (let i = 0; i < n; i++) { const x = S.r(x0, x1), y = S.r(y0, y1), s = S.r(4, 11); sparkle(x, y, s * (0.55 + 0.45 * ((B + i) % 3 ? 1 : 0.4))); }
}
function cloud(x, y, s, c, key) {
  [[0, 0, 90, 46], [-70, 16, 60, 34], [72, 14, 64, 36], [20, -30, 56, 40]].forEach(([dx, dy, rx, ry], i) =>
    cut(ellipsePts(x + dx * s, y + dy * s, rx * s, ry * s, 0, 24), c, { key: key + i, sb: 8, sy: 5, shade: false }));
}
function smoke(x, y, s, key) {
  for (let i = 0; i < 2; i++) { const P = []; for (let k = 0; k <= 12; k++) P.push([x + i * 16 + Math.sin(k * 0.8 + i + TT * 3) * 10 * s, y - k * 12 * s]); ink(P, { w: 6 * s, color: 'rgba(230,235,250,0.55)', amt: 0.8, key: key + i }); }
}
// an arched opening (round top), w x h, top-left x, y
const archPts = (x, y, w, h) => { const r = w / 2, P = []; for (let i = 0; i <= 10; i++) { const a = Math.PI + i / 10 * Math.PI; P.push([x + r + Math.cos(a) * r, y + r + Math.sin(a) * r]); } P.push([x + w, y + h], [x, y + h]); return P; };
// a house with a snowy roof; lit = 0..1 per window pair
function house(x, y, w, h, c, key, o = {}) {
  cut(rect(x, y, w, h, 3), c, { key: key + 'w', pat: o.pat });
  const rh = o.rh ?? 90;
  cut([[x - 22, y + 8], [x + w / 2, y - rh], [x + w + 22, y + 8]], XM.roofN, { key: key + 'r' });
  cut([[x - 26, y + 2], [x + w / 2, y - rh - 8], [x + w + 26, y + 2], [x + w + 14, y + 16], [x + w * 0.7, y - rh * 0.3], [x + w / 2, y - rh + 18], [x + w * 0.25, y - rh * 0.25], [x - 14, y + 18]], PAL.snow, { key: key + 's', sb: 6, sy: 4 });
  if (o.chimney) { cut(rect(x + w * 0.7, y - rh * 0.8, 34, 70, 2), PAL.brick, { key: key + 'ch' }); cut(rect(x + w * 0.7 - 6, y - rh * 0.8 - 12, 46, 18, 6), PAL.snow, { key: key + 'chs', sb: 4 }); smoke(x + w * 0.7 + 10, y - rh * 0.8 - 20, 1, key + 'sm'); }
  const ws = o.windows ?? [[0.3, 0.35], [0.7, 0.35]];
  ws.forEach(([fx, fy], i) => {
    const on = typeof o.lit === 'function' ? o.lit(i) : (o.lit ?? 0), wx = x + w * fx - 30, wy = y + h * fy - 34;
    if (on > 0) { ctx.save(); ctx.globalAlpha = 0.35 * on; ctx.fillStyle = XM.lit; ctx.beginPath(); ctx.ellipse(wx + 30, wy + 34, 70, 70, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    cut(rect(wx, wy, 60, 68, 4), on > 0.5 ? XM.lit : XM.dark, { key: key + 'win' + i, sb: 4, sy: 3, pat: pat.gingham('rgba(120,70,20,0.0)', 4) });
    ink([[wx + 30, wy + 2], [wx + 30, wy + 66]], { w: 4, color: PAL.woodD, amt: 0.3, key: key + 'm' + i });
    ink([[wx + 2, wy + 34], [wx + 58, wy + 34]], { w: 4, color: PAL.woodD, amt: 0.3, key: key + 'n' + i });
  });
  if (o.door) cut(archPts(x + w / 2 - 34, y + h - 120, 68, 120), PAL.woodD, { key: key + 'd', pat: pat.stripes('rgba(0,0,0,0.12)', 4, 17) });
}
// ---- the monastery of Santa Maria de Ripoll, as in the user's reference: the big crenellated bell tower with
// Lombard bands and twin windows, the small tower with a hipped roof and an arcade of narrow arches, the gable
// with its cross between them, and the lit portico of five arches along the base. lit: 0 (dusk) .. 1 (floodlit)
function lombard(x0, x1, y, key, c) { const n = Math.max(3, Math.round((x1 - x0) / 26)), w = (x1 - x0) / n, P = []; for (let i = 0; i < n; i++) for (let k = 0; k <= 6; k++) { const a = Math.PI - k / 6 * Math.PI; P.push([x0 + w * i + w / 2 + Math.cos(a) * w / 2, y - Math.sin(a) * w * 0.45]); } ink(P, { w: 3, color: c, amt: 0.3, key }); }
function creu(x, y, s, c, key) { ink([[x, y], [x, y - 44 * s]], { w: 6 * s, color: c, amt: 0.2, key: key + 'v' }); ink([[x - 14 * s, y - 32 * s], [x + 14 * s, y - 32 * s]], { w: 6 * s, color: c, amt: 0.2, key: key + 'h' }); }
function monestir(lit) {
  const st = mixHex('#6e5f63', '#e2b97e', lit), stL = mixHex('#7e6e70', '#f0cc92', lit), ln = mixHex('#4e4248', '#a8743e', lit), hole = '#2a1f2e', glow = mixHex('#3a3040', '#ffd98a', lit);
  if (lit > 0) { ctx.save(); const g = ctx.createRadialGradient(560, 1050, 60, 560, 1050, 520); g.addColorStop(0, `rgba(255,200,110,${0.32 * lit})`); g.addColorStop(1, 'rgba(255,200,110,0)'); ctx.fillStyle = g; ctx.fillRect(0, 500, W, 1100); ctx.restore(); }
  // the small tower (left): hipped roof, a cross, an arcade of narrow arches, two windows
  const lx = 250, lw = 180, ly = 860;
  cut([[lx - 16, ly + 4], [lx + lw / 2, ly - 70], [lx + lw + 16, ly + 4]], '#4a5070', { key: 'mTr', sb: 6 });
  cut([[lx - 18, ly], [lx + lw / 2, ly - 76], [lx + lw + 18, ly], [lx + lw, ly + 6], [lx + lw / 2, ly - 50], [lx, ly + 6]], PAL.snow, { key: 'mTrs', sb: 4 });
  creu(lx + lw / 2, ly - 74, 1, '#c9a24a', 'mTc');
  cut(rect(lx, ly, lw, 430, 2), st, { key: 'mT', crayon: ln, crAl: 0.2 });
  for (let i = 0; i < 6; i++) cut(archPts(lx + 16 + i * 26.5, ly + 26, 16, 62), hole, { key: 'mTa' + i, shadow: false, tear: 0.4 });
  lombard(lx + 6, lx + lw - 6, ly + 120, 'mTl1', ln);
  [0, 1].forEach((k) => cut(archPts(lx + 38 + k * 76, ly + 160, 28, 74), hole, { key: 'mTw' + k, shadow: false, tear: 0.4 }));
  lombard(lx + 6, lx + lw - 6, ly + 280, 'mTl2', ln);
  [0, 1].forEach((k) => cut(archPts(lx + 42 + k * 72, ly + 312, 20, 50), hole, { key: 'mTv' + k, shadow: false, tear: 0.4 }));
  // the gable between the towers, its cross and door
  cut([[lx + lw, 1290], [lx + lw, 1080], [lx + lw + 75, 1020], [lx + lw + 150, 1080], [lx + lw + 150, 1290]], stL, { key: 'mG' });
  cut([[lx + lw - 4, 1084], [lx + lw + 75, 1014], [lx + lw + 154, 1084], [lx + lw + 146, 1092], [lx + lw + 75, 1036], [lx + lw + 4, 1092]], PAL.snow, { key: 'mGs', sb: 3 });
  creu(lx + lw + 75, 1016, 0.9, '#c9a24a', 'mGc');
  cut(archPts(lx + lw + 52, 1160, 46, 90), glow, { key: 'mGd', shadow: false, tear: 0.4 });
  // the big bell tower (right): crenellations, Lombard bands, twin windows above, single arches below
  const tx = 580, tw = 210, ty = 560;
  for (let i = 0; i < 6; i++) { const mx = tx + 6 + i * (tw - 30) / 5; cut(rect(mx, ty - 44, 24, 48, 1), st, { key: 'mMer' + i, sb: 4 }); cut(rect(mx - 2, ty - 50, 28, 12, 3), PAL.snow, { key: 'mMs' + i, sb: 2, shade: false }); }
  cut(rect(tx, ty, tw, 730, 2), st, { key: 'mC', crayon: ln, crAl: 0.2 });
  const bands = [ty + 40, ty + 170, ty + 300, ty + 450, ty + 590];
  bands.forEach((y, i) => lombard(tx + 6, tx + tw - 6, y, 'mCl' + i, ln));
  [ty + 70, ty + 200].forEach((y, l) => [0, 1].forEach((k) => [0, 1].forEach((j) => cut(archPts(tx + 30 + k * 96 + j * 30, y, 26, 74), hole, { key: 'mCw' + l + k + j, shadow: false, tear: 0.4 }))));
  [0, 1].forEach((k) => cut(archPts(tx + 44 + k * 90, ty + 326, 34, 100), hole, { key: 'mCs' + k, shadow: false, tear: 0.4 }));
  [0, 1].forEach((k) => cut(archPts(tx + 48 + k * 90, ty + 476, 28, 84), hole, { key: 'mCt' + k, shadow: false, tear: 0.4 }));
  [0, 1].forEach((k) => cut(archPts(tx + 54 + k * 90, ty + 620, 20, 54), hole, { key: 'mCu' + k, shadow: false, tear: 0.4 }));
  // the portico along the base: five lit arches
  cut(rect(220, 1180, 590, 130, 2), stL, { key: 'mP', sb: 10 });
  cut(rect(212, 1170, 606, 16, 3), PAL.snow, { key: 'mPs', sb: 3, shade: false });
  for (let i = 0; i < 5; i++) cut(archPts(240 + i * 114, 1206, 92, 104), glow, { key: 'mPa' + i, shadow: false, tear: 0.4 });
}
function avet(x, y, s, key, lights) {   // a snowy fir with fairy lights
  cut(rect(x - 14 * s, y - 20 * s, 28 * s, 50 * s, 2), PAL.woodD, { key: key + 't' });
  [[0, 220, 120], [-90, 170, 96], [-170, 120, 72], [-240, 80, 50]].forEach(([dy, w, h], i) => {
    cut([[x - w * s / 2, y + (dy - 10) * s], [x, y + (dy - h - 70) * s], [x + w * s / 2, y + (dy - 10) * s]], i % 2 ? PAL.greenD : '#2f6b3c', { key: key + i, sb: 6 });
    cut([[x - w * s / 2 + 6, y + (dy - 12) * s], [x - w * s / 4, y + (dy - 30) * s], [x, y + (dy - 16) * s], [x + w * s / 4, y + (dy - 30) * s], [x + w * s / 2 - 6, y + (dy - 12) * s], [x, y + (dy - 4) * s]], PAL.snow, { key: key + 's' + i, sb: 2, shade: false });
  });
  if (lights) { const R = RNG('avl', key); for (let i = 0; i < 26; i++) { const yy = R.r(-300, -20) * s, half = (110 * (1 + yy / (330 * s))) * s; if (half < 4) continue; const on = (B + i) % 3 !== 0; dot(x + R.r(-half, half), y + yy, on ? 6 : 4, on ? '#ffe9a0' : '#a89a6a'); } }
}
// ---- 1 & 4: Ripoll on Christmas night. end = the callback: every window lit, the star on the bell tower
const HOUSES = [
  [-20, 1180, 230, 350, PAL.brick, { chimney: true, door: true }],
  [860, 1200, 240, 330, PAL.sky, { chimney: true, door: true }],
];
function sceneRipoll(end) {
  cut(rect(-30, -30, W + 60, H + 60, 0), PAL.night, { key: 'skyR', shadow: false, tear: 0, shade: false, pat: pat.dots('rgba(255,230,180,0.07)', 3, 64) });
  twinkleStars(34, 'skyst', 40, 200, 1040, 900);
  // the mountains around Ripoll, snow on the tops
  cut([[-40, 1180], [-40, 900], [120, 800], [300, 700], [470, 790], [640, 860], [820, 720], [1000, 840], [1120, 780], [1120, 1180]], XM.mtn, { key: 'mtnB', sb: 10, crayon: XM.mtnD, crAl: 0.3 });
  [[300, 700], [820, 720]].forEach(([px, py], i) => cut([[px - 70, py + 60], [px, py], [px + 74, py + 64], [px + 40, py + 50], [px + 14, py + 74], [px - 20, py + 50]], PAL.snow, { key: 'cap' + i, sb: 4, sy: 3 }));
  cut([[-40, 1220], [-40, 1060], [200, 980], [420, 1060], [700, 990], [940, 1050], [1120, 1000], [1120, 1220]], XM.mtnD, { key: 'mtnF', sb: 10, pat: pat.dots('rgba(255,255,255,0.10)', 3, 30) });
  // the monastery: church and bell tower
  ink([[300, 700], [300, 560]], { w: 5, color: '#5a6090', amt: 0.2, key: 'antena' }); [600, 620, 640].forEach((y, i) => ink([[288, y], [312, y]], { w: 3, color: '#5a6090', amt: 0.2, key: 'ant' + i }));
  if (B % 3) dot(300, 556, 7, '#e05050');
  monestir(end ? 1 : ev(4.5, 1.0));
  // the sleeping star behind its cloud, then it wakes and glides down (bridge point: 520, 780, r 100, 5 rays)
  let sx, sy, sr, mood = 'smile', rays = end ? 8 : 5;
  if (!end) {
    sx = springTrack([[0, 270], [2.0, 420], [3.0, 760], [4.0, 520]], SPRING.smooth);
    sy = springTrack([[0, 560], [2.0, 470], [3.0, 600], [4.0, 780]], SPRING.smooth);
    sr = springTrack([[0, 70], [2.0, 86], [4.0, 100]], SPRING.heavy);
    mood = TT < TIMELINE.cues.wake ? 'focus' : TT < 4.25 ? 'wow' : 'happy';
    if (TT >= TIMELINE.cues.glide) for (let k = 1; k <= 6; k++) {   // a sparkle trail on the path behind it
      const tb = TT - k * 0.12, s = (q) => springTrack(q, SPRING.smooth);
      const sv = TT; TT = tb; const px = s([[0, 270], [2.0, 420], [3.0, 760], [4.0, 520]]), py = s([[0, 560], [2.0, 470], [3.0, 600], [4.0, 780]]); TT = sv;
      if (Math.hypot(px - sx, py - sy) > 20) sparkle(px, py, 16 - k * 2, '#ffe9a8');
    }
  } else { sx = 685; sy = 400; sr = 120; mood = TT < 20.5 ? 'wow' : 'happy'; }
  if (!end || TT >= 19) spark(sx, sy, sr, { rays, mood, key: 'hero', s: end ? 1 : 1 });
  if (!end) cloud(250, 640, 1.25 - 0.25 * ev(TIMELINE.cues.wake, 1.0), '#d8dff0', 'cl1');
  cloud(900, 520, 0.8, '#c4cce4', 'cl2');
  cut(rect(-30, 1300, W + 60, 240, 0), '#e8eef6', { key: 'placa', tear: 1.2, sy: -3, pat: pat.dots('rgba(160,190,220,0.3)', 3, 26) });
  // the town: snowy roofs, windows lighting up one by one
  HOUSES.forEach(([x, y, w, h, c, o], i) => house(x, y, w, h, c, 'h' + i, { ...o, lit: (k) => (end ? 1 : popS(TIMELINE.cues.lights[(i + k * 2) % 5] + k * 0.25) > 0 ? 1 : 0) }));
  avet(160, 1500, 0.95, 'av1', end || TT > 4.5); avet(930, 1500, 0.9, 'av2', end || TT > 4.75);
  [300, 440, 640, 780].forEach((x, i) => { cut(ellipsePts(x, 1450, 34, 30, 0, 18), PAL.greenD, { key: 'bola' + i, sb: 5 }); cut(ellipsePts(x, 1430, 32, 12, 0, 14), PAL.snow, { key: 'bolas' + i, sb: 2, shade: false }); });
  cat(120, 1138, 0.6, PAL.charcoal, 'catR');
  // the river Ter and a stone bridge, snow on the bank
  cut(rect(-30, 1530, W + 60, 170, 0), XM.river, { key: 'ter', tear: 0, shadow: false, pat: pat.stripes('rgba(255,255,255,0.16)', 4, 26, 0.08) });
  for (let i = 0; i < 6; i++) { const yy = 1570 + i * 22, xx = mod(i * 190 + TT * 40, W + 200) - 100; ink([[xx, yy], [xx + 70, yy]], { w: 4, color: 'rgba(255,255,255,0.45)', amt: 0.4, key: 'rip' + i }); }
  cut([[560, 1530], [1120, 1530], [1120, 1620], [1010, 1620], [960, 1560], [880, 1560], [840, 1620], [760, 1620], [710, 1560], [640, 1560], [600, 1620], [560, 1620]], XM.stoneD, { key: 'pont', sb: 8 });
  cut(rect(-30, 1690, W + 60, 300, 0), PAL.snow, { key: 'bank', tear: 2, sy: -4, pat: pat.dots('rgba(160,190,220,0.25)', 3, 28) });
  snowfall(70, 'sR', -20, 180, W + 20, 1700, { r: 6 });
  if (!end) { yearTag('Nit de Nadal'); capStrip('un estel baixa a Ripoll'); }
  else {
    const f = () => {
      tag('Bon Nadal!', 470, 1250, 130, { rot: -0.03, s: springMove(TIMELINE.cues.bon, 0, 1, SPRING.playful), frac: ev(TIMELINE.cues.bon + 0.2, 0.9) });
      tag('dels amics del Bon dia', CX, 1440, 54, { rot: 0.015, tape: false, s: popS(TIMELINE.cues.sign), frac: ev(TIMELINE.cues.sign + 0.2, 0.9) });
    };
    if (DEFER) DEFER.push(f); else f();
  }
}

// ---- small pessebre figures (cut paper, ~120px tall)
function figura(x, y, s, robe, hood, key, o = {}) {   // a robed figure: cone body, head, hood
  cut([[x - 46 * s, y], [x - 22 * s, y - 120 * s], [x + 22 * s, y - 120 * s], [x + 46 * s, y]], robe, { key: key + 'b', sb: 6, pat: o.pat });
  cut(ellipsePts(x, y - 140 * s, 26 * s, 28 * s, 0, 18), o.skin ?? PAL.skin1, { key: key + 'h', sb: 4 });
  if (hood) cut([[x - 34 * s, y - 120 * s], [x - 30 * s, y - 160 * s], [x, y - 178 * s], [x + 30 * s, y - 160 * s], [x + 34 * s, y - 120 * s], [x + 22 * s, y - 134 * s], [x, y - 166 * s], [x - 22 * s, y - 134 * s]], hood, { key: key + 'hd', sb: 3 });
  face(x, y - 138 * s, s * 0.42, o.mood ?? 'smile');
  if (o.staff) ink([[x + 40 * s, y], [x + 50 * s, y - 190 * s], [x + 66 * s, y - 204 * s]], { w: 6 * s, color: PAL.woodD, amt: 0.4, key: key + 'st' });
}
function ovella(x, y, s, key, tilt = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
  [[-12, 4], [8, -6], [26, 4], [6, 10], [-6, -8]].forEach(([dx, dy], i) => cut(ellipsePts(dx * s, dy * s - 30 * s, 24 * s, 20 * s, 0, 16), '#fbfbf4', { key: key + i, sb: 4, sy: 3, shade: false }));
  cut(ellipsePts(-34 * s, -34 * s, 13 * s, 15 * s, 0, 14), PAL.charcoal, { key: key + 'cap', sb: 3 });
  dot(-38 * s, -36 * s, 2.4 * s, '#fff');
  [[-14, 0], [18, 0]].forEach(([dx], i) => ink([[dx * s, -14 * s], [dx * s, 4 * s]], { w: 5 * s, color: PAL.charcoal, amt: 0.2, key: key + 'l' + i }));
  ctx.restore();
}
function caganer(x, y, s, key) {   // the Catalan pessebre's cheeky figure, crouched behind a bush
  cut(ellipsePts(x + 22 * s, y - 34 * s, 30 * s, 24 * s, 0, 18), '#f0c8a8', { key: key + 'cul', sb: 4 });
  cut([[x - 30 * s, y - 70 * s], [x + 20 * s, y - 70 * s], [x + 24 * s, y - 20 * s], [x - 34 * s, y - 14 * s]], '#fbfbf4', { key: key + 'cam', sb: 5 });
  cut([[x - 40 * s, y - 20 * s], [x + 30 * s, y - 22 * s], [x + 34 * s, y], [x - 44 * s, y]], PAL.charcoal, { key: key + 'pa', sb: 4 });
  cut(ellipsePts(x - 6 * s, y - 100 * s, 26 * s, 28 * s, 0, 18), PAL.skin1, { key: key + 'h', sb: 4 });
  cut([[x - 30 * s, y - 112 * s], [x - 22 * s, y - 136 * s], [x + 14 * s, y - 140 * s], [x + 44 * s, y - 128 * s], [x + 50 * s, y - 108 * s], [x + 30 * s, y - 118 * s], [x + 18 * s, y - 112 * s]], XM.red, { key: key + 'bar', sb: 4 });   // the barretina
  face(x - 8 * s, y - 98 * s, s * 0.4, 'happy');
  cut([[x + 30 * s, y - 4 * s], [x + 44 * s, y - 14 * s], [x + 58 * s, y - 4 * s], [x + 50 * s, y + 2 * s]], '#6b3f22', { key: key + 'c', sb: 2, sy: 1 });
}
function arbust(x, y, s, key) { [[0, 0, 60], [-46, 14, 42], [46, 14, 44], [0, -34, 40]].forEach(([dx, dy, r], i) => cut(ellipsePts(x + dx * s, y + dy * s, r * s, r * 0.8 * s, 0, 18), i % 2 ? PAL.green : PAL.greenD, { key: key + i, sb: 5 })); }
function llums(y, key, x0 = -20, x1 = W + 20) {   // a string of fairy lights, twinkling on 2s
  const P = []; for (let x = x0; x <= x1; x += 30) P.push([x, y + Math.sin((x - x0) / (x1 - x0) * Math.PI * 3) * 30 + 20]);
  ink(P, { w: 3, color: '#2c3a2c', amt: 0.6, key: key + 'w' });
  const cols = [PAL.yellow, PAL.pink, PAL.mint, PAL.blue, '#ffffff'];
  for (let i = 2; i < P.length; i += 3) { const on = (B + i) % 4 !== 0, [px, py] = P[i]; if (on) { ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = cols[i % 5]; ctx.beginPath(); ctx.arc(px, py + 16, 22, 0, TAU); ctx.fill(); ctx.restore(); } cut(ellipsePts(px, py + 16, 9, 14, 0, 12), on ? cols[i % 5] : '#8a8590', { key: key + i, sb: 3, sy: 2, grain: false, shade: false }); }
}
// ---- 2: the pessebre at home (the star on its wire above the stable: 540, 640, r 90, 6 rays)
const CAGANER = [800, 1330];
function scenePessebre() {
  cut(rect(-30, -30, W + 60, H + 60, 0), XM.burgundy, { key: 'wallP', shadow: false, tear: 0, shade: false, pat: pat.dots('rgba(255,220,200,0.12)', 5, 56) });
  llums(240, 'llP');
  // the painted sky backdrop, taped to the wall
  cut(rect(40, 440, 1000, 780, 4), '#3d5a9e', { key: 'tela', pat: (bb) => twinkleStars(22, 'telast', bb.x0 + 20, bb.y0 + 20, bb.x1 - 20, bb.y0 + 420), sb: 14 });
  [[90, 440], [990, 440]].forEach(([x, y], i) => cut(rect(x - 34, y - 14, 68, 30, 2), 'rgba(240,230,190,0.8)', { key: 'cel' + i, shadow: false, grain: 0.3, shade: false }));
  // cork mountains
  cut([[-40, 1240], [-40, 760], [80, 700], [180, 800], [260, 740], [360, 900], [380, 1240]], XM.cork, { key: 'suroL', crayon: XM.corkD, crAl: 0.5, crPer: 30, pat: pat.dots('rgba(60,30,10,0.25)', 4, 22) });
  cut([[700, 1240], [720, 880], [820, 760], [900, 820], [1000, 720], [1120, 780], [1120, 1240]], XM.cork, { key: 'suroR', crayon: XM.corkD, crAl: 0.5, crPer: 30, pat: pat.dots('rgba(60,30,10,0.25)', 4, 22) });
  [[80, 700], [1000, 720]].forEach(([x, y], i) => cut([[x - 50, y + 40], [x, y], [x + 54, y + 44], [x, y + 30]], '#fbfbf4', { key: 'farina' + i, sb: 3, shade: false }));
  // the stable: a cork cave with Mary, Joseph and the child
  cut([[330, 1240], [340, 900], [420, 800], [540, 770], [660, 800], [740, 900], [750, 1240]], XM.corkD, { key: 'cova', crayon: '#3e2614', crAl: 0.5 });
  cut([[390, 1240], [400, 960], [460, 880], [540, 860], [620, 880], [680, 960], [690, 1240]], '#2a1c14', { key: 'covaIn', sb: 4, sy: -3, shadow: false });
  ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = XM.lit; ctx.beginPath(); ctx.ellipse(540, 1130, 140, 110, 0, 0, TAU); ctx.fill(); ctx.restore();
  figura(445, 1225, 1.0, PAL.blue, PAL.sky, 'maria');
  figura(640, 1225, 1.05, PAL.wood, PAL.woodD, 'josep', { staff: true, skin: PAL.skin2 });
  cut([[500, 1210], [510, 1170], [570, 1170], [580, 1210]], PAL.woodL, { key: 'menjadora', sb: 4 });
  cut(ellipsePts(540, 1166, 30, 18, 0, 16), XM.straw, { key: 'palla', sb: 2, crayon: '#c9a040' });
  cut(ellipsePts(540, 1156, 20, 16, 0, 16), PAL.skin1, { key: 'nen', sb: 2 });
  face(540, 1156, 0.3, 'happy');
  // the star on its wire
  ink([[540, 300], [540, 600]], { w: 2, color: 'rgba(240,240,240,0.7)', amt: 0.2, key: 'fil' });
  spark(540, 640, 90, { rays: 6, mood: TT < 9.5 ? 'smile' : TT < 10.5 ? 'wow' : 'happy', key: 'hero' });
  // moss, the foil river, sheep, the shepherd, the caganer
  cut([[-40, 1210], [300, 1190], [700, 1220], [1120, 1196], [1120, 2000], [-40, 2000]], XM.moss, { key: 'molsa', sy: -4, pat: pat.dots('rgba(30,80,30,0.35)', 4, 18), crayon: PAL.greenD, crAl: 0.35 });
  cut([[-40, 1420], [160, 1380], [360, 1440], [520, 1520], [700, 1580], [900, 1560], [1120, 1600], [1120, 1690], [880, 1650], [680, 1670], [480, 1620], [320, 1530], [150, 1480], [-40, 1510]], XM.foil, { key: 'riu', sb: 4, pat: pat.stripes('rgba(255,255,255,0.55)', 6, 30, 0.6) });
  cut([[340, 1430], [470, 1450], [480, 1520], [450, 1500], [360, 1484], [330, 1500]], PAL.woodL, { key: 'pontet', sb: 6, pat: pat.stripes('rgba(90,50,20,0.25)', 4, 18, 1.4) });
  arbust(110, 1300, 0.9, 'arb1');
  figura(250, 1400, 1.0, PAL.green, null, 'pastor', { staff: true, skin: PAL.skin2 });
  ovella(140, 1470, 1.2, 'ov1');
  ovella(430, 1350, 1.1, 'ov2');
  const knock = ev(TIMELINE.cues.sheep, 0.35);
  ovella(680 + 30 * knock, 1400 + 10 * knock, 1.1, 'ov3', -1.2 * EZ.back(knock));
  arbust(870, 1300, 1.0, 'arb2');
  caganer(CAGANER[0], CAGANER[1], 1.3, 'cag');
  // the cat's paw, from the right edge, knocks over a sheep
  const pw = ev(TIMELINE.cues.sheep - 0.5, 0.5) * (1 - ev(TIMELINE.cues.sheep + 0.6, 0.4));
  if (pw > 0) { cut(capsulePts(W + 60, 1460, W + 60 - 330 * pw, 1420, 80), PAL.charcoal, { key: 'pota' }); [[-20, -26], [6, -30], [26, -18]].forEach(([dx, dy], i) => cut(ellipsePts(W + 60 - 330 * pw + dx - 24, 1420 + dy + 20, 12, 9, 0, 10), PAL.pinkL, { key: 'coix' + i, shadow: false })); }
  // a tangerine and a candle on the table edge
  cut(ellipsePts(160, 1640, 50, 44, 0, 20), PAL.mustard, { key: 'mandarina', crayon: '#b88020' });
  cut(rect(900, 1560, 50, 120, 6), '#fbfbf4', { key: 'espelma' });
  const fl = 1 + 0.12 * Math.sin(TT * 9);
  cut(ellipsePts(925, 1540, 12 * fl, 24 * fl, 0, 14), PAL.yellow, { key: 'flama', shadow: false, sb: 2 });
  yearTag('El pessebre');
  capStrip('amb caganer i tot!');
}

// ---- 3: caga tió. Kids beat on the 8th grid, sticks up and held at the silence, the blanket flies on the hit.
// stick angle for a kid: up = raised, dn = on the log. Hits on quarters 12.5-14.5, eighths 14.5-16.5.
function stickAng(up, dn, i) {
  const cu = TIMELINE.cues;
  if (TT >= cu.gift) return up + Math.sin(TT * 8 + i) * 0.15;          // joy: waving
  if (TT >= cu.raise) return up;                                          // held up: the silence
  if (TT < cu.hits0) return lerp(up, dn, 0.35);
  const step = TT < 14.5 ? BEAT : E8, k = Math.floor((TT - cu.hits0) / step);
  if (step === BEAT ? false : (k + i) % 3 === 2) return up;               // not every kid on every eighth
  const ph = mod(TT - cu.hits0 - i * (step === BEAT ? BEAT / 3 : 0), step) / step;
  return lerp(dn, up, ph < 0.2 ? 0 : EZ.o2((ph - 0.2) / 0.8));
}
function nena(x, y, s, hair, shirt, key, hand0, up, dn, i, o = {}) {
  person(x, y, s, { key, hair, shirt, skin: o.skin ?? PAL.skin1, mood: TT >= TIMELINE.cues.gift ? 'happy' : TT >= TIMELINE.cues.raise ? 'wow' : 'smile', shirtPat: o.pat });
  if (o.pony) cut(capsulePts(x + o.pony * 70 * s, y - 180 * s, x + o.pony * 110 * s, y - 90 * s, 44 * s), hair, { key: key + 'cua', sb: 4 });
  const a = stickAng(up, dn, i), [hx, hy] = hand0;
  ink([[x + Math.sign(hx - x) * 80 * s, y + 40 * s], [hx, hy]], { w: 30 * s, color: shirt, amt: 0.4, key: key + 'arm' });
  cut(capsulePts(hx, hy, hx + Math.cos(a) * 300 * s, hy + Math.sin(a) * 300 * s, 24 * s), PAL.woodL, { key: key + 'pal', crayon: PAL.woodD, crAl: 0.4, sb: 5 });
  cut(ellipsePts(hx, hy, 24 * s, 22 * s, 0, 14), o.skin ?? PAL.skin1, { key: key + 'ma', sb: 3 });
}
function tio(x, y, open) {   // the log: front end at (x, y), body to the right
  const L = 430, R0 = 105, hit = TIMELINE.cues.gift, sq = TT >= TIMELINE.cues.hits0 && TT < TIMELINE.cues.raise ? 1 - 0.04 * Math.exp(-mod(TT - TIMELINE.cues.hits0, E8) * 12) : 1;
  ink([[x + 60, y + 70], [x + 40, y + 170]], { w: 16, color: PAL.woodD, amt: 0.4, key: 'potaA' });
  ink([[x + 330, y + 70], [x + 350, y + 170]], { w: 16, color: PAL.woodD, amt: 0.4, key: 'potaB' });
  cut(capsulePts(x, y, x + L, y, R0 * 2 * sq, 10), PAL.wood, { key: 'tronc', crayon: PAL.woodD, crAl: 0.55, crPer: 26, pat: pat.lines('rgba(90,45,15,0.25)', 22) });
  cut(ellipsePts(x, y, 84, R0 * sq, 0, 30), PAL.woodL, { key: 'cap', sb: 6 });
  [70, 50, 30].forEach((r, i) => ink(ellipsePts(x, y, r * 0.8, r * sq, 0, 24), { closed: true, w: 3, color: 'rgba(120,70,30,0.6)', amt: 0.6, key: 'anell' + i }));
  face(x, y + 6, 1.15, TT >= hit ? 'happy' : TT >= TIMELINE.cues.raise ? 'wow' : 'smile');
  // the barretina
  cut([[x - 70, y - 70], [x - 40, y - 120], [x + 40, y - 130], [x + 120, y - 100], [x + 170, y - 120], [x + 190, y - 90], [x + 110, y - 66], [x + 30, y - 76]], XM.red, { key: 'barT', sb: 5, crayon: XM.redD, crAl: 0.4 });
  // the blanket: flies up and away on the hit
  const fly = ev(hit, 0.6), fx = x + 110 + 380 * EZ.o2(fly), fy = y - 150 - 700 * EZ.o2(fly);
  if (fly < 1) { ctx.save(); ctx.translate(fx, fy); ctx.rotate(0.9 * fly); cut([[0, 30], [140, -6], [300, 10], [330, 160], [300, 230], [200, 200], [100, 236], [10, 190]], XM.red, { key: 'manta', pat: pat.gingham('rgba(255,255,255,0.55)', 16) }); ctx.restore(); }
}
function regal(x, y, w, h, c, rib, key, s) {
  if (s <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(rect(-w / 2, -h, w, h, 4), c, { key: key + 'b', pat: pat.dots('rgba(255,255,255,0.35)', 4, 22) });
  cut(rect(-10, -h, 20, h, 2), rib, { key: key + 'v', shadow: false });
  cut(ellipsePts(-20, -h - 10, 24, 14, -0.4, 14), rib, { key: key + 'l1', sb: 3 }); cut(ellipsePts(20, -h - 10, 24, 14, 0.4, 14), rib, { key: key + 'l2', sb: 3 });
  ctx.restore();
}
function torro(x, y, s, key, c = '#f3e3c0') { if (s <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.15); cut(rect(-70, -34, 140, 34, 4), c, { key: key, pat: pat.dots('rgba(150,100,50,0.4)', 4, 14) }); ctx.restore(); }
function flordeNadal(x, y, s, key) {
  cut([[x - 56 * s, y], [x + 56 * s, y], [x + 42 * s, y + 100 * s], [x - 42 * s, y + 100 * s]], PAL.teal, { key: key + 'p', pat: pat.stripes('rgba(255,255,255,0.18)', 8, 26) });
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.36, L = (i % 2 ? 110 : 140) * s, cx = x + Math.cos(a) * L * 0.55, cy = y - 30 * s + Math.sin(a) * L * 0.55; cut(rot(ellipsePts(cx, cy, L * 0.5, 22 * s, 0, 16), cx, cy, a), i % 2 ? PAL.greenD : XM.red, { key: key + 'f' + i, sb: 5 }); }
  dot(x, y - 40 * s, 10 * s, PAL.yellow);
}
function confetti(t0, key) {
  const u = TT - t0; if (u < 0 || u > 1.6) return;
  const R = RNG('conf', key), cols = [PAL.yellow, PAL.pink, PAL.mint, PAL.blue, PAL.purple, '#ffffff'];
  for (let i = 0; i < 46; i++) {
    const a = -Math.PI / 2 + R.n(1.3), v = R.r(500, 1100), x = 560 + Math.cos(a) * v * u, y = 1120 + Math.sin(a) * v * u + 700 * u * u, sz = R.r(10, 18);
    ctx.save(); ctx.translate(x, y); ctx.rotate(R.r(0, TAU) + u * R.n(8)); ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(-sz / 2, -sz / 4, sz, sz / 2); ctx.restore();
  }
}
function sceneTio() {
  const cu = TIMELINE.cues;
  cut(rect(-30, -30, W + 60, H + 60, 0), PAL.mustard, { key: 'wallT', shadow: false, tear: 0, shade: false, pat: pat.stripes('rgba(255,255,255,0.16)', 26, 70) });
  llums(250, 'llT');
  // the window: snow outside
  cut(rect(80, 430, 330, 400, 6), PAL.woodD, { key: 'finT' });
  cut(rect(104, 454, 282, 352, 2), PAL.night, { key: 'vidreT', shadow: false, pat: (bb) => { twinkleStars(10, 'fst', bb.x0, bb.y0, bb.x1, bb.y1); snowfall(24, 'fsn', bb.x0, bb.y0, bb.x1, bb.y1, { r: 5, speed: 60 }); } });
  ink([[245, 456], [245, 804]], { w: 10, color: PAL.woodD, amt: 0.3, key: 'mainel' });
  cut(rect(60, 820, 370, 30, 4), PAL.wood, { key: 'ampit' });
  cat(250, 806, 0.7, PAL.charcoal, 'catT');
  flordeNadal(880, 760, 0.75, 'fdn');
  cut(rect(780, 830, 220, 26, 4), PAL.woodD, { key: 'prest' });
  // the floor
  cut(rect(-30, 1180, W + 60, 900, 0), PAL.wood, { key: 'terra', tear: 0, sy: -6, pat: pat.grainWood('rgba(120,60,20,0.2)') });
  cut(ellipsePts(540, 1420, 470, 150, 0, 40), XM.red, { key: 'catifa', sy: 3, pat: pat.gingham('rgba(255,255,255,0.4)', 18) });
  // the star above (540, 600, r 95, 7 rays)
  spark(540, 600, 95, { rays: 7, mood: TT >= cu.gift ? 'happy' : TT >= cu.raise ? 'wow' : 'smile', key: 'hero', s: 1 + 0.15 * Math.exp(-Math.max(0, TT - cu.gift) * 5) * (TT >= cu.gift ? 1 : 0) });
  // the back kid, then the tió, then the gifts, then the front kids
  nena(840, 980, 0.62, '#5a3424', PAL.purple, 'n2', [730, 1000], -1.3, -2.8, 2, { pony: 1 });
  tio(330, 1120);
  const g = (k) => popS(cu.gift + 0.08 * k);
  regal(420, 1320, 150, 120, PAL.blue, PAL.yellow, 'rg1', g(0));
  regal(620, 1330, 120, 150, PAL.green, PAL.pink, 'rg2', g(1));
  regal(780, 1300, 110, 90, PAL.purple, PAL.mint, 'rg3', g(2));
  torro(520, 1372, g(3), 'tr1'); torro(700, 1380, g(4), 'tr2', '#7a4a2a');
  confetti(cu.gift, 'cf');
  nena(170, 1340, 0.8, '#2b211d', PAL.teal, 'n1', [320, 1240], -1.9, -0.55, 0, { pat: pat.stripes('rgba(255,255,255,0.3)', 10, 30) });
  nena(920, 1350, 0.8, '#a8662e', PAL.pink, 'n3', [770, 1250], -1.25, -2.6, 1, { pony: -1, skin: PAL.skin2 });
  yearTag('Caga tió!');
  capStrip('caga torrons, que són més bons!');
}
