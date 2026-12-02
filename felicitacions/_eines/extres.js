// Efectes compartits: neu, boira, gent, resplendor i gra (necessita main, off, offg, g, W, H)
// ---- capes noves ----
const FAR_SNOW = Array.from({length: 170}, (_, i) => { const r = mulberry32(900 + i); return {x: r() * W, y: r() * 1400, r: 0.8 + r() * 1.6, v: 18 + r() * 22, a: r() * 6.28}; });
const NEAR_SNOW = Array.from({length: 22}, (_, i) => { const r = mulberry32(1200 + i); return {x: r() * W, y: r() * H, r: 9 + r() * 10, v: 110 + r() * 60, a: r() * 6.28, d: 30 + r() * 30}; });
const CLOUDS = [[150, 260, 380, 60], [700, 150, 460, 70], [520, 560, 520, 55], [960, 420, 360, 50]];
const GRAIN = [0, 1, 2, 3].map(k => {
  const cv = document.createElement('canvas'); cv.width = 540; cv.height = 960;
  const c = cv.getContext('2d'), img = c.createImageData(540, 960), r = mulberry32(50 + k);
  for (let i = 0; i < img.data.length; i += 4) { const v = 128 + (r() - 0.5) * 90; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
  c.putImageData(img, 0, 0); return cv;
});

function clouds(t) {
  g.save(); g.filter = 'blur(28px)';
  for (const [x, y, w, h] of CLOUDS) {
    g.fillStyle = 'rgba(150,165,210,.10)';
    g.beginPath(); g.ellipse((x + t * 6) % (W + 400) - 200, y, w / 2, h / 2, 0, 0, 7); g.fill();
  }
  g.restore();
}
function farSnow(t) {
  g.fillStyle = 'rgba(235,240,255,.55)';
  for (const s of FAR_SNOW) {
    const y = (s.y + s.v * t) % 1450, x = (s.x + Math.sin(t * 0.6 + s.a) * 8 + W) % W;
    g.beginPath(); g.arc(x, y, s.r, 0, 7); g.fill();
  }
}
function mist(t) {
  const gr = g.createLinearGradient(0, 1040, 0, 1300);
  gr.addColorStop(0, 'rgba(170,185,225,0)'); gr.addColorStop(0.5, 'rgba(170,185,225,.16)'); gr.addColorStop(1, 'rgba(170,185,225,0)');
  g.fillStyle = gr; g.fillRect(-200, 1040, W + 400, 260);
  g.save(); g.filter = 'blur(20px)'; g.fillStyle = 'rgba(190,200,235,.10)';
  for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse((i * 380 + t * 10) % (W + 500) - 250, 1170 + i * 18, 260, 40, 0, 0, 7); g.fill(); }
  g.restore();
}
function snowGround(t) {
  // reflexos càlids a la neu i traces de petjades
  g.save(); g.globalCompositeOperation = 'screen';
  glow(X(1270), 1690, 180, `rgba(255,210,140,${0.18 * ease(clamp((t - 10) / 1.5))})`);
  for (const cx of [420, 568, 715, 857, 997]) glow(X(cx), 1662, 90, `rgba(255,200,120,${0.16 * ease(clamp((t - 2) / 3))})`);
  g.restore();
  g.fillStyle = 'rgba(120,135,175,.22)';
  for (let i = 0; i < 26; i++) {
    const x = -20 + i * 46, y = 1795 + Math.sin(i * 0.7) * 10 + (i % 2) * 9;
    g.beginPath(); g.ellipse(x, y, 7, 3.5, 0.1, 0, 7); g.fill();
  }
}
function person(x, y, h, ph, o) {
  const bob = Math.abs(Math.sin(ph)) * h * 0.02, sw = Math.sin(ph) * 0.32;
  g.fillStyle = 'rgba(40,50,90,.3)'; g.beginPath(); g.ellipse(x, y + 2, h * 0.26, h * 0.06, 0, 0, 7); g.fill();
  g.save(); g.translate(x, y - bob);
  g.strokeStyle = '#141828'; g.lineCap = 'round'; g.lineWidth = h * 0.1;
  const leg = h * 0.26;
  line([h * 0.04, -leg], [h * 0.04 + Math.sin(sw) * leg * 0.7, -2]); line([-h * 0.04, -leg], [-h * 0.04 - Math.sin(sw) * leg * 0.7, -2]);
  // abric
  g.fillStyle = o.c;
  g.beginPath(); g.moveTo(-h * 0.2, -leg + 4); g.quadraticCurveTo(-h * 0.19, -h * 0.62, -h * 0.15, -h * 0.74);
  g.quadraticCurveTo(0, -h * 0.8, h * 0.15, -h * 0.74); g.quadraticCurveTo(h * 0.19, -h * 0.62, h * 0.2, -leg + 4); g.closePath(); g.fill();
  // braços
  g.strokeStyle = o.c; g.lineWidth = h * 0.08;
  line([-h * 0.15, -h * 0.7], [-h * 0.19 - Math.sin(sw) * h * 0.06, -h * 0.45]); line([h * 0.15, -h * 0.7], [h * 0.19 + Math.sin(sw) * h * 0.06, -h * 0.45]);
  // cap
  g.fillStyle = '#e2b897'; g.beginPath(); g.arc(0, -h * 0.85, h * 0.1, 0, 7); g.fill();
  if (o.hat) { g.fillStyle = o.hat; g.beginPath(); g.arc(0, -h * 0.87, h * 0.105, Math.PI, 0); g.fill(); g.fillRect(-h * 0.105, -h * 0.88, h * 0.21, h * 0.03); }
  if (o.scarf) { g.fillStyle = o.scarf; g.fillRect(-h * 0.12, -h * 0.77, h * 0.24, h * 0.055); g.fillRect(h * 0.03, -h * 0.77, h * 0.055, h * 0.17); }
  // vora de llum càlida (la llum ve del monestir)
  g.strokeStyle = 'rgba(255,205,140,.55)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(-h * 0.15, -h * 0.74); g.quadraticCurveTo(0, -h * 0.8, h * 0.15, -h * 0.74); g.stroke();
  g.lineCap = 'butt'; g.restore();
}
function nearSnow(t) {
  g.save(); g.filter = 'blur(5px)'; g.fillStyle = 'rgba(255,255,255,.55)';
  for (const s of NEAR_SNOW) {
    const y = (s.y + s.v * t) % (H + 60) - 30, x = (s.x + Math.sin(t * 0.7 + s.a) * s.d + W) % W;
    g.beginPath(); g.arc(x, y, s.r, 0, 7); g.fill();
  }
  g.restore();
}


// resplendor, vel per al text, vinyeta i gra (es crida al final de cada fotograma)
function finish(t, veil) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  offg.setTransform(1, 0, 0, 1, 0, 0); offg.filter = 'none'; offg.clearRect(0, 0, W, H);
  offg.filter = 'blur(26px) brightness(1.05)'; offg.drawImage(main.canvas, 0, 0); offg.filter = 'none';
  g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.33; g.drawImage(off, 0, 0); g.restore();
  const v = g.createLinearGradient(0, 0, 0, veil || 820);
  v.addColorStop(0, 'rgba(5,10,30,.4)'); v.addColorStop(1, 'rgba(5,10,30,0)');
  g.fillStyle = v; g.fillRect(0, 0, W, veil || 820);
  const vg = g.createRadialGradient(540, 1100, 500, 540, 1100, 1250);
  vg.addColorStop(0, 'rgba(0,0,10,0)'); vg.addColorStop(1, 'rgba(0,0,10,.45)');
  g.fillStyle = vg; g.fillRect(0, 0, W, H);
}
function grain(t) {
  g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.09;
  g.drawImage(GRAIN[Math.floor(t * 30) % 4], 0, 0, W, H); g.restore();
}
function burstSparkles(x, y, t, t0, n, col) {
  const d = t - t0; if (d < 0 || d > 1.6) return;
  const r = mulberry32(Math.floor(t0 * 100));
  for (let i = 0; i < n; i++) {
    const ang = r() * 6.28, sp = 120 + r() * 220, rr = sp * ease(clamp(d / 1.2));
    g.globalAlpha = 1 - d / 1.6; sparkle(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr, 8 + r() * 10, col);
  }
  g.globalAlpha = 1;
}
