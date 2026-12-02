// Utilitats compartides pels vídeos de felicitació (fan servir el context global `g`).
function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = x => 1 - Math.pow(1 - x, 3);
const easeInOut = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const easeOutBack = x => { const c1 = 1.2, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };

function hex(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function mix(a, b, f) {
  const A = hex(a), B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * f)).join(',')})`;
}
function poly(pts) {
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath(); g.fill();
}
function line(a, b) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
function glow(x, y, r, col) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, col); gr.addColorStop(1, col.replace(/[\d.]+\)$/, '0)'));
  g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
}
function sparkle(x, y, r, col) { // estrella de quatre puntes
  g.fillStyle = col; g.beginPath();
  for (let i = 0; i < 8; i++) {
    const ang = i * Math.PI / 4, rr = i % 2 ? r * 0.22 : r;
    const px = x + Math.sin(ang) * rr, py = y - Math.cos(ang) * rr;
    i ? g.lineTo(px, py) : g.moveTo(px, py);
  }
  g.closePath(); g.fill();
}
// Text que apareix i desapareix suaument, centrat, amb ombra per llegir-se bé.
function showText(t, t0, t1, lines, y, font, color, lh, opts = {}) {
  const fin = 0.9, fout = 0.7;
  if (t < t0 || t > t1 + fout) return;
  const a = Math.min(ease(clamp((t - t0) / fin)), 1 - clamp((t - t1) / fout));
  const dy = (1 - ease(clamp((t - t0) / fin))) * 24;
  g.save(); g.globalAlpha = a;
  g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = opts.shadow || 'rgba(0,0,20,.85)'; g.shadowBlur = 18; g.shadowOffsetY = 3;
  g.fillStyle = color;
  lines.forEach((l, i) => g.fillText(l, opts.x || 540, y + dy + i * lh));
  g.restore();
}
