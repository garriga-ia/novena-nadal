// Escena de la plaça del Monestir de Ripoll, de nit i nevant.
// Necessita les globals g, W, H i comu.js.
// Coordenades de la foto de referència (façana del monestir) -> llenç
const K = 0.713;
const X = px => 200 + (px - 330) * K;
const Y = py => 1650 - (1100 - py) * K;
const P = (px, py) => [X(px), Y(py)];

const rnd = mulberry32(7);
const STARS = Array.from({length: 150}, () => ({x: rnd() * W, y: rnd() * 1050, r: 0.8 + rnd() * 2.2, p: rnd() * 6.28, s: 0.6 + rnd() * 1.4}));
const SNOW = Array.from({length: 230}, () => ({x: rnd() * W, y: rnd() * H, r: 1.6 + rnd() * 4.2, v: 45 + rnd() * 70, a: rnd() * 6.28, d: 10 + rnd() * 25}));

// Finestres que s'encenen una a una (temps d'encesa)
const HOUSES = [];
(function () {
  const r = mulberry32(21);
  // cases al vessant esquerre i dret
  const rows = [[0, 250, 1205, 1335, 6], [860, 1080, 1170, 1300, 5]];
  for (const [x0, x1, y0, y1, n] of rows) {
    for (let i = 0; i < n; i++) {
      const w = 46 + r() * 30, h = 40 + r() * 30;
      const x = x0 + (x1 - x0 - w) * (i / (n - 1)) + (r() - 0.5) * 10;
      const y = y0 + r() * (y1 - y0 - h);
      HOUSES.push({x, y, w, h, on: 7.5 + r() * 5, roof: 14 + r() * 8});
    }
  }
})();
const TREE_LIGHTS = (function () {
  const r = mulberry32(5), out = [];
  for (let i = 0; i < 70; i++) {
    const f = 0.08 + r() * 0.9;            // 0 = punta, 1 = base
    const yy = Y(430) + f * (Y(1085) - Y(430));
    const half = 18 + f * 105;
    out.push({x: X(1270) + (r() * 2 - 1) * half * 0.85, y: yy, p: r() * 6.28, on: 10 + r() * 1.6, col: r() < 0.25 ? '#ffd27a' : '#fff4d6'});
  }
  return out;
})();

function sky(t) {
  const gr = g.createLinearGradient(0, 0, 0, 1300);
  gr.addColorStop(0, '#08112a'); gr.addColorStop(0.55, '#16264f'); gr.addColorStop(1, '#3b4b7d');
  g.fillStyle = gr; g.fillRect(-200, -200, W + 400, 1600);
  for (const s of STARS) {
    const a = 0.45 + 0.55 * Math.sin(t * s.s + s.p) ** 2;
    g.fillStyle = `rgba(255,250,235,${a})`;
    g.beginPath(); g.arc(s.x, s.y, s.r, 0, 7); g.fill();
  }
}

function mountains(t) {
  // serralada llunyana nevada
  g.fillStyle = '#2a3a63';
  poly([[-200, 1150], [-40, 1010], [120, 1060], [260, 980], [420, 1040], [560, 990], [720, 1050], [880, 960], [1060, 1030], [1280, 990], [1280, 1400], [-200, 1400]]);
  g.fillStyle = 'rgba(220,230,248,.55)';
  poly([[-40, 1010], [-5, 1040], [-60, 1050]]); poly([[260, 980], [300, 1010], [230, 1012]]);
  poly([[560, 990], [595, 1015], [530, 1016]]);
  // muntanya principal amb l'antena
  g.fillStyle = '#1b2848';
  g.beginPath(); g.moveTo(-200, 1250);
  g.bezierCurveTo(0, 1120, 160, 960, 300, 930);
  g.bezierCurveTo(450, 960, 620, 1080, 760, 1120);
  g.bezierCurveTo(880, 1080, 960, 1040, 1080, 1060);
  g.lineTo(1300, 1100); g.lineTo(1300, 1500); g.lineTo(-200, 1500); g.closePath(); g.fill();
  // neu suau a la carena
  g.strokeStyle = 'rgba(215,226,245,.35)'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(170, 990); g.bezierCurveTo(230, 950, 270, 935, 300, 930); g.bezierCurveTo(360, 942, 420, 965, 470, 990); g.stroke();
  // antena
  g.strokeStyle = '#4a5878'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(300, 932); g.lineTo(300, 862); g.stroke();
  g.lineWidth = 2; g.beginPath(); g.moveTo(290, 905); g.lineTo(310, 905); g.moveTo(293, 885); g.lineTo(307, 885); g.stroke();
  const blink = 0.35 + 0.65 * Math.max(0, Math.sin(t * 2.2));
  glow(300, 860, 16, `rgba(255,70,60,${0.5 * blink})`);
  g.fillStyle = `rgba(255,90,80,${blink})`; g.beginPath(); g.arc(300, 860, 4, 0, 7); g.fill();
}

function houses(t) {
  for (const h of HOUSES) {
    g.fillStyle = '#2b2f4a';
    g.fillRect(h.x, h.y, h.w, h.h);
    g.fillStyle = '#3a2f3a';
    poly([[h.x - 5, h.y], [h.x + h.w / 2, h.y - h.roof], [h.x + h.w + 5, h.y]]);
    g.fillStyle = 'rgba(235,240,250,.7)';
    poly([[h.x - 5, h.y], [h.x + h.w / 2, h.y - h.roof], [h.x + h.w + 5, h.y], [h.x + h.w / 2, h.y - h.roof + 6]]);
    const on = ease(clamp((t - h.on) / 0.6));
    const cols = Math.max(1, Math.round(h.w / 26));
    for (let i = 0; i < cols; i++) {
      const wx = h.x + 8 + i * ((h.w - 16) / cols) + 2, wy = h.y + 12;
      g.fillStyle = '#1a1c2c'; g.fillRect(wx, wy, 11, 15);
      if (on > 0) { g.fillStyle = `rgba(255,205,120,${on})`; g.fillRect(wx, wy, 11, 15); glow(wx + 5, wy + 7, 22, `rgba(255,190,100,${0.35 * on})`); }
    }
  }
}

function archPath(x0, y0, x1, y1) {
  const r = (x1 - x0) / 2;
  g.beginPath(); g.moveTo(x0, y1); g.lineTo(x0, y0 + r); g.arc(x0 + r, y0 + r, r, Math.PI, 0); g.lineTo(x1, y1); g.closePath();
}
function win(px0, py0, px1, py1, fill) { // finestra romànica (coordenades de foto)
  archPath(X(px0), Y(py0), X(px1), Y(py1)); g.fillStyle = fill || '#2a2033'; g.fill();
}
function frieze(px0, px1, py, n) { // arcuacions llombardes
  g.strokeStyle = 'rgba(90,60,40,.55)'; g.lineWidth = 2;
  const w = (X(px1) - X(px0)) / n;
  g.beginPath();
  for (let i = 0; i < n; i++) { const x = X(px0) + i * w; g.moveTo(x, Y(py)); g.arc(x + w / 2, Y(py), w / 2, Math.PI, 0); }
  g.stroke();
}
function stone(lit, y0, y1) {
  const gr = g.createLinearGradient(0, y1, 0, y0);
  gr.addColorStop(0, mix('#4b3f4c', '#f2c690', lit));
  gr.addColorStop(1, mix('#3a3346', '#b9875a', lit));
  return gr;
}

function monastery(t) {
  const lit = ease(clamp((t - 1.2) / 3.2));
  // --- torre esquerra (teulada piramidal)
  g.fillStyle = stone(lit, Y(470), Y(830));
  g.fillRect(X(338), Y(478), X(600) - X(338), Y(830) - Y(478)); texRect(X(338), Y(478), X(600) - X(338), Y(830) - Y(478), 0.55);
  g.fillStyle = mix('#2c3040', '#45506a', lit);
  poly([P(343, 480), P(470, 392), P(597, 480)]);
  g.fillStyle = 'rgba(236,242,252,.85)';                 // neu a la teulada
  poly([P(390, 448), P(470, 392), P(550, 448), P(520, 440), P(470, 410), P(420, 442)]);
  g.strokeStyle = mix('#5a4a40', '#d8b27a', lit); g.lineWidth = 4;
  line(P(470, 392), P(470, 362)); line(P(460, 372), P(480, 372));
  for (let i = 0; i < 6; i++) win(382 + i * 30, 497, 400 + i * 30, 560);
  frieze(345, 595, 575, 10); frieze(345, 595, 728, 10);
  win(410, 597, 434, 665); win(508, 597, 532, 665);
  win(415, 757, 433, 810); win(512, 757, 530, 810);

  // --- cos central amb frontó
  g.fillStyle = stone(lit, Y(660), Y(830));
  g.beginPath(); g.moveTo(...P(598, 830)); g.lineTo(...P(598, 702)); g.lineTo(...P(712, 662)); g.lineTo(...P(800, 702)); g.lineTo(...P(800, 830)); g.closePath(); g.fill(); g.save(); g.clip(); texRect(X(598), Y(660), X(800) - X(598), Y(830) - Y(660), 0.5); g.restore();
  g.strokeStyle = 'rgba(240,246,255,.85)'; g.lineWidth = 6;
  line(P(596, 700), P(712, 660)); line(P(712, 660), P(802, 700));
  g.strokeStyle = mix('#5a4a40', '#d8b27a', lit); g.lineWidth = 4;
  line(P(712, 660), P(712, 615)); line(P(700, 630), P(724, 630));
  win(692, 748, 732, 828, lit > 0.5 ? `rgba(255,214,140,${0.5 + 0.4 * lit})` : '#2a2033');

  // --- campanar
  g.fillStyle = stone(lit, Y(140), Y(830));
  g.fillRect(X(795), Y(140), X(1078) - X(795), Y(830) - Y(140)); texRect(X(795), Y(140), X(1078) - X(795), Y(830) - Y(140), 0.55);
  for (let i = 0; i < 6; i++) {        // merlets
    const x0 = 798 + i * 47.5;
    g.fillStyle = stone(lit, Y(95), Y(140));
    g.fillRect(X(x0), Y(98), 28 * K, Y(140) - Y(98));
    g.fillStyle = 'rgba(240,246,255,.9)'; g.fillRect(X(x0), Y(98) - 4, 28 * K, 5);
  }
  frieze(800, 1074, 188, 12); frieze(800, 1074, 335, 12); frieze(800, 1074, 442, 12); frieze(800, 1074, 592, 12); frieze(800, 1074, 738, 12);
  const bel = '#231a2b';
  for (const yy of [[240, 305], [352, 420]]) {
    win(880, yy[0], 905, yy[1], bel); win(908, yy[0], 933, yy[1], bel);
    win(972, yy[0], 997, yy[1], bel); win(1000, yy[0], 1025, yy[1], bel);
  }
  win(885, 462, 922, 552, bel); win(985, 462, 1020, 552, bel);
  win(888, 612, 918, 686, bel); win(988, 612, 1015, 686, bel);
  win(896, 772, 914, 824, bel); win(994, 772, 1012, 824, bel);

  // --- porxo de cinc arcs
  g.fillStyle = stone(lit, Y(870), Y(1100));
  g.fillRect(X(330), Y(870), X(1112) - X(330), Y(1100) - Y(870)); texRect(X(330), Y(870), X(1112) - X(330), Y(1100) - Y(870), 0.45);
  g.fillStyle = mix('#262a38', '#3d4458', lit);
  poly([P(322, 822), P(1114, 822), P(1120, 872), P(316, 872)]);
  g.fillStyle = 'rgba(240,246,255,.92)';
  poly([P(318, 818), P(1118, 818), P(1114, 834), P(322, 834)]);
  const inside = ease(clamp((t - 2) / 3));
  for (const cx of [420, 568, 715, 857, 997]) {
    archPath(X(cx - 60), Y(902), X(cx + 60), Y(1100));
    const gr = g.createLinearGradient(0, Y(902), 0, Y(1100));
    gr.addColorStop(0, mix('#1c1a28', '#ffd58a', inside)); gr.addColorStop(1, mix('#1c1a28', '#c8843f', inside));
    g.fillStyle = gr; g.fill();
    g.strokeStyle = 'rgba(80,55,40,.6)'; g.lineWidth = 3; g.stroke();
  }
  // la portada esculpida, intuïda dins de l'arc central
  g.save(); archPath(X(665), Y(925), X(765), Y(1100)); g.clip();
  g.fillStyle = `rgba(120,80,50,${0.55 * inside})`; g.fillRect(X(665), Y(925), 100 * K, 175 * K);
  g.strokeStyle = `rgba(255,220,160,${0.35 * inside})`; g.lineWidth = 1.5;
  for (let i = 0; i < 9; i++) { const yy = Y(940) + i * 12; line([X(668), yy], [X(762), yy]); }
  for (let i = 0; i < 7; i++) { const xx = X(675) + i * 12; line([xx, Y(940)], [xx, Y(1095)]); }
  g.fillStyle = `rgba(60,35,25,${0.7 * inside})`; archPath(X(700), Y(1015), X(730), Y(1100)); g.fill();
  g.restore();
  // columnes del porxo amb un fil de llum
  g.strokeStyle = `rgba(255,230,180,${0.35 * lit})`; g.lineWidth = 2;
  for (const cx of [494, 641, 786, 927]) line(P(cx, 960), P(cx, 1098));
  // focus que il·luminen la façana des de terra
  g.save(); g.globalCompositeOperation = 'screen';
  for (const fx of [470, 712, 936]) {
    const gr = g.createLinearGradient(0, Y(1100), 0, Y(150));
    gr.addColorStop(0, `rgba(255,200,120,${0.2 * lit})`); gr.addColorStop(0.85, 'rgba(255,200,120,0)');
    g.fillStyle = gr; poly([[X(fx) - 30, Y(1100)], [X(fx) + 30, Y(1100)], [X(fx) + 90, Y(fx === 470 ? 480 : 150)], [X(fx) - 90, Y(fx === 470 ? 480 : 150)]]);
  }
  g.restore();
  glow(X(715), Y(1060), 380, `rgba(255,190,110,${0.18 * inside})`);
}

function sideBuildings(t) {
  const lit = ease(clamp((t - 1.2) / 3.2));
  // façanes del fons (tapen els buits entre edificis)
  g.fillStyle = '#2a2d45'; g.fillRect(-20, Y(800), W + 40, Y(1100) - Y(800));
  g.fillStyle = 'rgba(236,242,252,.8)'; g.fillRect(-20, Y(800) - 4, W + 40, 6);
  for (const [xx, on] of [[290, 8.6], [1135, 9.3], [1175, 11.3]]) {
    const o = ease(clamp((t - on) / 0.6));
    g.fillStyle = mix('#1a1c2c', '#ffcf7e', o); g.fillRect(X(xx), Y(880), 16, 24);
  }
  // edifici de pedra a l'esquerra
  g.fillStyle = mix('#3b3446', '#9c8466', lit);
  g.fillRect(-20, Y(640), X(255) + 20, Y(1100) - Y(640)); texRect(-20, Y(640), X(255) + 20, Y(1100) - Y(640), 0.5);
  g.fillStyle = 'rgba(240,246,255,.9)'; g.fillRect(-20, Y(640) - 5, X(255) + 20, 7);
  const on1 = ease(clamp((t - 8.2) / 0.6));
  win(120, 790, 190, 870, mix('#221c2c', '#ffcf7e', on1));
  // ajuntament a la dreta
  const ax = X(1370);
  g.fillStyle = mix('#463848', '#d8946a', lit);
  g.fillRect(ax, Y(640), W - ax + 40, Y(1100) - Y(640));
  g.fillStyle = mix('#2e2836', '#7a4a3a', lit);
  poly([[ax - 12, Y(645)], [W + 40, Y(645)], [W + 40, Y(618)], [ax + 4, Y(618)]]);
  g.fillStyle = 'rgba(240,246,255,.9)'; g.fillRect(ax - 8, Y(618) - 5, W - ax + 50, 7);
  const ons = [9.0, 9.6, 10.3, 11.0, 11.6, 12.2];
  let k = 0;
  for (const yy of [760, 885]) for (const xx of [1440, 1590, 1760]) {
    const on = ease(clamp((t - ons[k++]) / 0.6));
    g.fillStyle = mix('#1e1a28', '#ffcf7e', on);
    g.fillRect(X(xx), Y(yy), 40 * K, 70 * K);
    if (on) glow(X(xx) + 14, Y(yy) + 25, 40, `rgba(255,190,100,${0.3 * on})`);
  }
  for (let i = 0; i < 9; i++) {
    const x = ax + 10 + i * 18, y = Y(645) + 8 + Math.sin(i * 1.7) * 3, on = ease(clamp((t - 9.5 - i * 0.05) / 0.5));
    if (on) { glow(x, y, 12, `rgba(255,220,140,${0.5 * on})`); g.fillStyle = `rgba(255,240,200,${on})`; g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); }
  }
  // galeria superior
  for (let i = 0; i < 7; i++) { g.fillStyle = mix('#1e1a28', '#ffd894', ease(clamp((t - 12.6 - i * 0.08) / 0.6))); g.fillRect(X(1460 + i * 75), Y(668), 55 * K, 30 * K); }
}

function tree(t) {
  const cx = X(1270), top = Y(425), base = Y(1085);
  g.fillStyle = '#4a3020'; g.fillRect(cx - 9, base - 8, 18, 30);
  const tiers = 6;
  for (let i = 0; i < tiers; i++) {
    const f0 = i / tiers, f1 = (i + 1.25) / tiers;
    const y0 = top + f0 * (base - top), y1 = Math.min(base, top + f1 * (base - top));
    const w1 = 22 + Math.min(1, f1) * 108;
    g.fillStyle = i % 2 ? '#1d4632' : '#22503a';
    poly([[cx, y0 - 6], [cx + w1, y1], [cx - w1, y1]]);
    g.fillStyle = 'rgba(236,242,252,.8)';
    poly([[cx - w1 * 0.92, y1 - 4], [cx - w1 * 0.4, y1 - 14], [cx, y1 - 8], [cx + w1 * 0.45, y1 - 15], [cx + w1 * 0.92, y1 - 4], [cx + w1, y1], [cx - w1, y1]]);
  }
  for (const l of TREE_LIGHTS) {
    const on = ease(clamp((t - l.on) / 0.5));
    if (!on) continue;
    const a = on * (0.55 + 0.45 * Math.sin(t * 2.4 + l.p) ** 2);
    glow(l.x, l.y, 14, `rgba(255,220,140,${0.45 * a})`);
    g.globalAlpha = a; g.fillStyle = l.col; g.beginPath(); g.arc(l.x, l.y, 3.4, 0, 7); g.fill(); g.globalAlpha = 1;
  }
}

function ground(t) {
  const gr = g.createLinearGradient(0, Y(1100), 0, H);
  gr.addColorStop(0, '#c9d2e6'); gr.addColorStop(1, '#8e9bbb');
  g.fillStyle = gr; g.fillRect(-200, Y(1100), W + 400, H);
  const inside = ease(clamp((t - 2) / 3));
  glow(X(715), Y(1100) + 30, 420, `rgba(255,200,130,${0.22 * inside})`);
  for (const [bx, r] of [[X(680), 66], [X(1365), 66]]) {
    const by = 1745;
    g.fillStyle = '#244a34'; g.beginPath(); g.ellipse(bx, by, r, r * 0.92, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(240,245,252,.95)'; g.beginPath(); g.ellipse(bx, by - r * 0.45, r * 0.82, r * 0.42, 0, Math.PI, 0); g.fill();
    g.fillStyle = 'rgba(60,70,100,.25)'; g.beginPath(); g.ellipse(bx + 10, by + r * 0.95, r * 1.1, 14, 0, 0, 7); g.fill();
    for (let i = 0; i < 14; i++) {
      const ang = i * 2.4, rr = r * (0.3 + (i % 5) * 0.13), lx = bx + Math.cos(ang) * rr, ly = by + Math.sin(ang) * rr * 0.8 + 8;
      const on = ease(clamp((t - 10.6 - i * 0.03) / 0.5)) * (0.6 + 0.4 * Math.sin(t * 2 + i) ** 2);
      if (on > 0.02) { glow(lx, ly, 12, `rgba(255,215,140,${0.45 * on})`); g.fillStyle = `rgba(255,240,200,${on})`; g.beginPath(); g.arc(lx, ly, 2.4, 0, 7); g.fill(); }
    }
  }
}

// estrella que travessa el cel i s'atura sobre el campanar
function starPos(u) {
  const p0 = [70, 230], p1 = [430, 90], p2 = [X(936), 845];
  const a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, cc = u * u;
  return [a * p0[0] + b * p1[0] + cc * p2[0], a * p0[1] + b * p1[1] + cc * p2[1]];
}
function bethlehem(t) {
  const T0 = 3.6, T1 = 10.4;
  if (t < T0 - 0.8) return;
  const appear = ease(clamp((t - (T0 - 0.8)) / 0.8));
  const u = easeInOut(clamp((t - T0) / (T1 - T0)));
  for (let k = 1; k <= 26; k++) {   // estela
    const uu = easeInOut(clamp((t - k * 0.06 - T0) / (T1 - T0)));
    if (uu >= u || uu <= 0) continue;
    const [x, y] = starPos(uu);
    g.fillStyle = `rgba(255,232,170,${0.5 * (1 - k / 27) * appear})`;
    g.beginPath(); g.arc(x, y, 5 * (1 - k / 30), 0, 7); g.fill();
  }
  const [x, y] = starPos(u);
  const pulse = 1 + 0.07 * Math.sin(t * 2.2);
  glow(x, y, 120 * pulse, `rgba(255,214,130,${0.35 * appear})`);
  glow(x, y, 50 * pulse, `rgba(255,240,200,${0.7 * appear})`);
  g.save(); g.translate(x, y); g.rotate(t * 0.15); g.globalAlpha = appear;
  sparkle(0, 0, 34 * pulse, '#fff6dc'); g.rotate(Math.PI / 4); sparkle(0, 0, 18 * pulse, '#ffe2a0');
  g.restore();
  if (t > T1) { // raig suau cap al campanar
    const a = 0.18 * ease(clamp((t - T1) / 1.2));
    const gr = g.createLinearGradient(x, y, x, Y(140));
    gr.addColorStop(0, `rgba(255,230,170,${a})`); gr.addColorStop(1, 'rgba(255,230,170,0)');
    g.fillStyle = gr; poly([[x - 6, y], [x + 6, y], [x + 70, Y(140)], [x - 70, Y(140)]]);
  }
}

function snow(t) {
  for (const s of SNOW) {
    const y = (s.y + s.v * t) % (H + 20) - 10;
    const x = (s.x + Math.sin(t * 0.8 + s.a) * s.d + W) % W;
    g.fillStyle = `rgba(255,255,255,${0.35 + s.r / 10})`;
    g.beginPath(); g.arc(x, y, s.r, 0, 7); g.fill();
  }
}

