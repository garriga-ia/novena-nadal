// Textura de pedra (necessita `main`, `g` i comu.js)
// ---- textura de carreus de pedra (patró que es repeteix) ----
const TEX_PAT = (function () {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
  const c = cv.getContext('2d'), r = mulberry32(3);
  c.fillStyle = '#808080'; c.fillRect(0, 0, 256, 256);
  let y = 0;
  while (y < 256) {
    const h = 9 + Math.floor(r() * 6); let x = -Math.floor(r() * 20);
    while (x < 256) {
      const w = 16 + Math.floor(r() * 26), v = 105 + Math.floor(r() * 50);
      c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(x + 1, y + 1, w - 2, h - 2);
      for (let k = 0; k < 6; k++) { const q = v + (r() * 30 - 15); c.fillStyle = `rgba(${q},${q},${q},.6)`; c.fillRect(x + 1 + r() * (w - 4), y + 1 + r() * (h - 4), 2 + r() * 4, 1 + r() * 2); }
      x += w;
    }
    c.fillStyle = 'rgb(70,70,70)'; c.fillRect(0, y, 256, 1);
    y += h;
  }
  return main.createPattern(cv, 'repeat');
})();
function texRect(x, y, w, h, a) {
  g.save(); g.globalAlpha = a; g.globalCompositeOperation = 'overlay'; g.fillStyle = TEX_PAT; g.fillRect(x, y, w, h); g.restore();
}
