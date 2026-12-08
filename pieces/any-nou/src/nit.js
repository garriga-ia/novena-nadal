// =====================================================================
//  NIT DE CAP D'ANY — the crowd, the grapes, the year, the fireworks, the text. On top of src/ripoll.js (always night).
// =====================================================================
const strokeN = () => CU.strokes.filter((t) => TT >= t - 1e-6).length;   // how many bell strokes so far
// ---- the crowd in the square: they walk in, wait, jump on the hit
const CROWD = [   // final x, scale, coat, scarf, from (-1 left / 1 right), delay, kind
  [150, 1.0, '#232744', '#b23a3a', -1, 0.0, 'a'], [240, 0.7, '#2c3150', '#d9a441', -1, 0.2, 'c'], [330, 1.05, '#1f2440', '#3f7a8a', -1, 0.45, 'a'],
  [560, 0.95, '#262a48', '#c8763f', 1, 0.3, 'a'], [650, 0.72, '#2a2e4c', '#4f7a4f', 1, 0.55, 'c'], [740, 1.0, '#202542', '#8a5a8a', 1, 0.1, 'a'],
  [830, 1.1, '#1d2240', '#b23a3a', 1, 0.7, 'a'], [460, 0.9, '#252946', '#3f6f8a', -1, 0.8, 'a'],
];
function person(x, y, s, coat, scarf, cupUp, jump, key) {
  y -= jump;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shape([[-8, 0], [-6, -46], [6, -46], [8, 0]], '#14172a');
  shape([[-24, -36], [-18, -112], [18, -112], [24, -36]], coat);
  box(-19, -114, 38, 12, scarf);
  disc(0, -132, 17, coat);
  shape([[-17, -136], [0, -160], [17, -136]], scarf);   // a wool hat
  if (cupUp > 0) { const hx = 26, hy = lerp(-70, -170, cupUp); ctx.strokeStyle = coat; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(16, -100); ctx.lineTo(hx, hy); ctx.stroke(); shape([[hx - 6, hy - 26], [hx + 6, hy - 26], [hx + 4, hy - 4], [hx - 4, hy - 4]], 'rgba(240,215,140,0.95)'); }
  ctx.restore();
}
function crowd() {
  CROWD.forEach(([fx, s, coat, scarf, from, dl, kind], i) => {
    const u = EZ.o2(seg(TT, CU.gather + dl, CU.gather + dl + 2.2)), x = lerp(from < 0 ? -120 : W + 120, fx, u);
    const walking = u > 0 && u < 1, bob = walking ? Math.abs(Math.sin(TT * 8 + i)) * 4 : 0;
    const party = TT >= CU.hit, jump = party ? Math.max(0, Math.sin((TT - CU.hit) * 7 + i * 1.3)) * 30 * Math.exp(-Math.max(0, TT - CU.hit - 3) * 0.6) : 0;
    const cup = TT >= CU.hit - 0.05 ? 1 : TT >= CU.quiet ? 0.4 : 0;
    person(x, 1835 - bob, s, coat, scarf, cup, jump, 'c' + i);
  });
}
// ---- the grapes: one per stroke, in a row
function grapes() {
  const n = strokeN(), fade = 1 - ev(CU.hit + 0.4, 0.5); if (n === 0 || fade <= 0) return;
  const f = () => {
    ctx.save(); ctx.globalAlpha = fade;
    for (let k = 0; k < n; k++) {
      const x = 155 + k * 70, y = 700, p = popS(CU.strokes[k]), r = 25 * p;
      if (r <= 0.5) continue;
      glow(x, y, 50, '#c8e07a', 0.25 * Math.exp(-(TT - CU.strokes[k]) * 3));
      disc(x, y, r, '#8fb84a'); disc(x - r * 0.3, y - r * 0.35, r * 0.28, 'rgba(255,255,255,0.55)');
      box(x - 1.5, y - r - 8, 3, 9, '#5a6a2a');
      serifText(String(k + 1), x, y + 62, 30, { weight: 600, color: '#dfe6f4', alpha: p > 0 ? 1 : 0 });
    }
    ctx.restore();
  };
  if (DEFER) DEFER.push(f); else f();
}
// ---- the year: 2026, the last digit flips to 7 on the hit
function year() {
  const a = Math.min(ev(CU.year, 0.6), 1 - ev(CU.title - 0.4, 0.4)); if (a <= 0) return;
  const f = () => {
    const size = 170, y = 560;
    ctx.save(); ctx.font = `700 ${size}px ${SERIF}`; const wAll = ctx.measureText('2027').width, w3 = ctx.measureText('202').width; ctx.restore();
    const x0 = CX - wAll / 2, dx = x0 + w3 + (wAll - w3) / 2, pump = TT >= CU.hit ? 1 + 0.18 * Math.exp(-(TT - CU.hit) * 4) : 1;
    ctx.save(); ctx.translate(CX, y - size * 0.35); ctx.scale(pump, pump); ctx.translate(-CX, -(y - size * 0.35));
    serifText('202', x0 + w3 / 2, y, size, { gold: true, alpha: a });
    const u = seg(TT, CU.hit - 0.06, CU.hit + 0.2), first = u < 0.5, sy = first ? 1 - u * 2 : (u - 0.5) * 2;
    ctx.save(); ctx.translate(dx, y - size * 0.35); ctx.scale(1, Math.max(0.02, sy)); serifText(first ? '6' : '7', 0, size * 0.35, size, { gold: true, alpha: a }); ctx.restore();
    ctx.restore();
  };
  if (DEFER) DEFER.push(f); else f();
}
// ---- fireworks: [time, x, y, colour, size]
const FW = (() => {
  const L = [[12.0, 540, 820, '#ffd76a', 1.3], [12.0, 250, 940, '#e85a6a', 1.0], [12.0, 840, 900, '#7ad0a0', 1.0]];
  const cols = ['#ffd76a', '#e85a6a', '#7ad0ff', '#c89af0', '#7ad0a0', '#ffffff'], R = RNG('fw');
  for (let t = 12.5; t < 17.0; t += 0.5) L.push([t, R.r(180, 900), R.r(780, 1050), cols[Math.floor(R.f() * 6)], R.r(0.7, 1.1)]);
  for (let t = 17.5; t < 22.5; t += 1.0) L.push([t, R.r(180, 900), R.r(820, 1050), cols[Math.floor(R.f() * 6)], R.r(0.6, 0.85)]);
  return L;
})();
function fireworks() {
  FW.forEach(([t, x, y, c, s], i) => {
    const up = 0.45, v = TT - t;
    if (v < -up || v > 2.2) return;
    if (v < 0) { const u = 1 + v / up, ry = lerp(1500, y, EZ.o2(u)); disc(x, ry, 5, '#fff3d4'); for (let k = 1; k < 8; k++) disc(x + Math.sin(k + i) * 2, ry + k * 14, 4 * (1 - k / 8), `rgba(255,220,160,${0.5 * (1 - k / 8)})`); return; }
    const R = RNG('fwp', i), n = 44, fade = Math.max(0, 1 - v / 2.0), rr = 230 * s * EZ.o3(Math.min(1, v / 0.9));
    glow(x, y, 300 * s, c, 0.3 * Math.exp(-v * 3));
    for (let k = 0; k < n; k++) {
      const a = k / n * TAU + R.n(0.05), d = rr * (0.75 + R.f() * 0.35), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d + 60 * v * v;
      const tw = (F + k) % 4 === 0 && v > 1 ? 0.3 : 1;
      ctx.fillStyle = c; ctx.globalAlpha = fade * tw; ctx.beginPath(); ctx.arc(px, py, 4.5 * s, 0, TAU); ctx.fill();
      ctx.globalAlpha = fade * 0.35; ctx.strokeStyle = c; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * d * 0.7, y + Math.sin(a) * d * 0.7 + 40 * v * v); ctx.lineTo(px, py); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  });
}
function textsNit() {
  caption(["Nit de Cap d'Any"], CX, 370, 84, CU.cap, CU.title - 0.4);
  const f = () => {
    const k = springMove(CU.title, 0, 1, SPRING.heavy);
    if (k > 0.01) { ctx.save(); ctx.translate(CX, 410); ctx.scale(0.85 + 0.15 * k, 0.85 + 0.15 * k); serifText('Bon Any Nou!', 0, 0, 140, { gold: true, alpha: clamp(k * 1.4) }); serifText('2027', 0, 125, 96, { gold: true, alpha: clamp(k * 1.4) }); ctx.restore(); }
    serifText('dels amics del Bon dia', CX, 650, 70, { alpha: ev(CU.sign, 0.6), dy: (1 - EZ.o3(ev(CU.sign, 0.8))) * 20 });
    serifText('· Ripoll ·', CX, 735, 64, { italic: true, weight: 600, color: '#f6d58c', alpha: ev(CU.place, 0.6) });
  };
  if (DEFER) DEFER.push(f); else f();
}
function sceneAnyNou() {
  sky();
  fireworks();
  mountains(); upperTown(); monastery(); bells(); houses(); fir(890, 1680, 1160); square();
  crowd();
  theStar();
  snow(90, 'snowA', { r: 4, speed: 50 });
  grapes(); year(); textsNit();
}
