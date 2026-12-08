// =====================================================================
//  styles/nit/kit.js — a flat vector winter night, measured from the user's reference (Ripoll, Christmas):
//  crisp flat shapes, no outlines, soft vertical gradients on the sky and the lit stone, warm glows around lights,
//  falling snow, a four-pointed golden star with a halo, serif type (white, or gold with a glow for the title).
//  Motion on 1s with smooth easing. Built on kit/core.js. Needs nothing from the head but W, H, SAFE.
// =====================================================================
const PAL = {
  sky0: '#09102a', sky1: '#122148', sky2: '#1c2c57', mtnFar: '#2a3a62', mtnNear: '#19264a', ridge: '#5a6a9a',
  stoneD: '#6e5f63', stoneDL: '#7e6e70', stone: '#c99867', stoneL: '#e0b17f', stoneHi: '#f0c891', line: '#a8743e', hole: '#2a1f32',
  glow: '#ffd98a', lit: '#ffcf78', litD: '#3a3040', roof: '#444f6a', snow: '#e6eaf4', snowS: '#c7cde0',
  fir: '#2f5f3f', firD: '#24493a', bush: '#244933', gold: '#f2c45a', goldD: '#c8902e', white: '#fbf8f1',
  house1: '#9b8465', house2: '#dd9965', house3: '#b99a7a', house4: '#8a7f86', houseN: '#2c2a3e', brick: '#a8644a',
};
const SERIF = '"Playfair Display", "Lora", Georgia, "EB Garamond", "Liberation Serif", serif';
// ---- shapes: crisp polygons, optional vertical gradient, optional soft shadow
function shape(P, fill, o = {}) {
  ctx.save();
  ctx.beginPath(); P.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
  if (o.shadow) { ctx.shadowColor = o.shadow; ctx.shadowBlur = o.sb ?? 20; ctx.shadowOffsetY = o.sy ?? 0; }
  if (o.grad) { const bb = bbox(P); const g = ctx.createLinearGradient(0, bb.y0, 0, bb.y1); o.grad.forEach((c, i) => g.addColorStop(i / (o.grad.length - 1), c)); ctx.fillStyle = g; }
  else ctx.fillStyle = fill;
  ctx.fill(); ctx.restore();
}
const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const box = (x, y, w, h, fill, o) => shape(rect(x, y, w, h), fill, o);
function arch(x, y, w, h, fill, o = {}) { const r = w / 2, P = []; for (let i = 0; i <= 16; i++) { const a = Math.PI + i / 16 * Math.PI; P.push([x + r + Math.cos(a) * r, y + r + Math.sin(a) * r]); } P.push([x + w, y + h], [x, y + h]); shape(P, fill, o); }
function disc(x, y, r, fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
// a soft radial glow (additive feel without a blend mode: plain alpha)
function glow(x, y, r, c = PAL.glow, a = 0.5) {
  if (a <= 0.003) return;
  const [cr, cg, cb] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${cr},${cg},${cb},${a})`); g.addColorStop(0.4, `rgba(${cr},${cg},${cb},${a * 0.35})`); g.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
}
// a four-pointed star (the hero): long vertical points, short diagonal glints, a halo
function star(x, y, r, o = {}) {
  const k = o.k ?? 1; if (k <= 0.01) return; r *= k;
  glow(x, y, r * 3.2, PAL.glow, 0.32 * (o.halo ?? 1));
  glow(x, y, r * 1.2, '#fff4d6', 0.55 * (o.halo ?? 1));
  const tw = 1 + 0.06 * Math.sin(TT * 5 + (o.ph ?? 0));
  const pts = (R, n, rot, f) => { const P = []; for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, rr = i % 2 ? R * f : R; P.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); } return P; };
  shape(pts(r * 0.55 * tw, 4, Math.PI / 4, 0.18), '#f7e2a8');
  const P = pts(r * tw, 4, -Math.PI / 2, 0.16).map(([px, py]) => [px, y + (py - y) * 1.0]);
  shape(P.map(([px, py], i) => (i % 4 === 2 ? [x + (px - x) * 0.8, py] : [px, py])), PAL.white);
  disc(x, y, r * 0.12, '#fffdf4');
}
// small four-pointed sparkles (title decoration, idle twinkle)
function sparkle(x, y, s, c = '#f3dca0') { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x, y, x + s * 0.5, y); ctx.quadraticCurveTo(x, y, x, y + s); ctx.quadraticCurveTo(x, y, x - s * 0.5, y); ctx.quadraticCurveTo(x, y, x, y - s); ctx.fill(); }
// ---- type
function serifText(str, x, y, size, o = {}) {
  const a = o.alpha ?? 1; if (a <= 0.003) return 0;
  ctx.save();
  ctx.font = `${o.italic ? 'italic ' : ''}${o.weight ?? 700} ${size}px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  const w = ctx.measureText(str).width;
  ctx.globalAlpha = a;
  if (o.gold) {
    ctx.shadowColor = o.shadow ?? 'rgba(255,200,90,0.75)'; ctx.shadowBlur = size * (o.shadow ? 0.12 : 0.35); if (o.shadow) ctx.shadowOffsetY = size * 0.03;
    const g = ctx.createLinearGradient(0, y - size * 0.8, 0, y + size * 0.1); g.addColorStop(0, '#ffe7a3'); g.addColorStop(0.55, PAL.gold); g.addColorStop(1, PAL.goldD);
    ctx.fillStyle = g;
  } else { ctx.shadowColor = o.shadow ?? 'rgba(0,0,20,0.5)'; ctx.shadowBlur = size * 0.15; ctx.fillStyle = o.color ?? PAL.white; }
  ctx.translate(x, y + (o.dy ?? 0)); ctx.fillText(str, 0, 0);
  ctx.restore();
  return w;
}
// a caption that rises in and fades (o.t0 = start, o.t1 = end); lines = [str, ...]
function caption(lines, cx, y, size, t0, t1, o = {}) {
  const a = Math.min(ev(t0, 0.6), 1 - ev(t1 - 0.5, 0.5)); if (a <= 0) return;
  const f = () => lines.forEach((s, i) => serifText(s, cx, y + i * size * 1.2, size, { ...o, alpha: a, dy: (1 - EZ.o3(ev(t0, 0.8))) * 24 }));
  if (DEFER) DEFER.push(f); else f();
}
// ---- falling snow, deterministic, drawn in screen space
function snow(n, key, o = {}) {
  const S = RNG('snow', key), sp = o.speed ?? 60;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = o.c ?? 'rgba(255,255,255,0.85)'; ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const x0 = S.r(0, W), yb = S.r(0, H), v = sp * (0.5 + S.f()), r = (o.r ?? 4) * (0.4 + S.f() * 0.9);
    const y = mod(yb + TT * v, H + 20) - 10, x = x0 + Math.sin(TT * 0.9 + i * 1.7) * 18;
    ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU);
  }
  ctx.fill(); ctx.restore();
}
function starfield(n, key, y1 = 1100) {
  const S = RNG('sf', key); ctx.fillStyle = '#ffffff';
  for (let i = 0; i < n; i++) { const x = S.r(0, W), y = S.r(0, y1), r = S.r(0.6, 2.0), tw = 0.55 + 0.45 * Math.sin(TT * S.r(1, 3) + i); ctx.globalAlpha = tw * S.r(0.4, 1); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
  ctx.globalAlpha = 1;
}

// =====================================================================
//  STYLE hooks (kit/morph.js). This look is one fixed stage: no morphs are expected; the hooks stay simple.
// =====================================================================
const STYLE = {
  name: 'nit',
  paper: '#09102a',
  backdrop(c) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = c; ctx.fillRect(0, 0, W, H); ctx.restore(); },
  window(P, key, src) { ctx.save(); ctx.beginPath(); P.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.clip(); ctx.drawImage(src, 0, 0); ctx.restore(); },
  blob(P, c) { shape(P, c); },
  hero(x, y, r) { star(x, y, r); },
  heroColor: '#fbf8f1',
  post() {},
  ones: true,
};
