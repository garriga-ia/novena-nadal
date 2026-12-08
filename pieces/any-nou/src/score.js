  // ================= BON ANY NOU: the arc (A major; Nadal was in D, Sant Esteve in G) =================
  // quiet night -> people gather, a festive build -> twelve bell strokes, each grape a rising note -> silence
  // -> the hit: 2026 turns 2027, the loudest chord, sub and a firework boom -> a festive groove with pops -> warm chord and bells
  const T = TIMELINE, cu = T.cues, R = RNG('score');
  const each = (t0, t1, step, fn) => { for (let k = 0; t0 + k * step < t1 - 1e-6; k++) fn(t0 + k * step, k); };
  const bell = (t, n, vel, pan = 0) => { chime(t, [nz(n), nz(n) * 2.76, nz(n) * 5.4], vel, pan); };
  const cel = (t, n, vel, pan = 0, send = 0.35) => { pluck(t, nz(n), vel, pan, 0.7, 5200, send); pluck(t, nz(n) * 2, vel * 0.3, -pan, 0.4, 7000, send * 0.6); };

  to = 'm';
  // the night: a soft low pad
  pad(0.0, 2.3, ['A2', 'E3', 'Cs4'], 0.022, { type: 'triangle', cut: 700, att: 0.8, rel: 0.4, send: 0.5 });
  // people gather: a light festive build, A then D then E
  const B1 = [[2.0, ['A2', 'E3', 'Cs4'], 'A1'], [3.0, ['D3', 'A3', 'Fs4'], 'D2'], [4.0, ['E3', 'B3', 'Gs4'], 'E2']];
  B1.forEach(([tb, ch, b], i) => {
    const len = i === 2 ? 0.75 : 1.0;
    pad(tb, tb + len, ch, 0.03, { cut: 1100, att: 0.08, rel: 0.12, send: 0.35 });
    each(tb, tb + len, BEAT, (t, k) => bass(t, nz(b) * (k % 2 ? 2 : 1), 0.14));
    each(tb, tb + len, E8, (t, k) => noiseHit(t, 0.03, 'highpass', 9000, 0.8, 0.01 * (k % 2 ? 0.6 : 1), k % 2 ? 0.35 : -0.35, 0));
  });
  ['A4', 'Cs5', 'E5', 'A5'].forEach((n, i) => cel(cu.year + i * E8, n, 0.04, -0.3 + i * 0.2, 0.4));
  // the twelve strokes: a deep bell each, and a rising note for each grape over a held drone
  drone(cu.bells, 10.5, nz('A1'), 0.05, { att: 0.3, rel: 0.2 });
  const UP = ['A4', 'B4', 'Cs5', 'D5', 'E5', 'Fs5', 'Gs5', 'A5', 'B5', 'Cs6', 'D6', 'E6'];
  cu.strokes.forEach((t, k) => {
    chime(t, [nz('A3'), nz('A3') * 2.76, nz('A3') * 5.4], 0.075 + k * 0.003, 0);   // the monastery bell
    cel(t + 0.02, UP[k], 0.045 + k * 0.002, -0.5 + k * 0.09, 0.25);
    if (k >= 8) noiseHit(t, 0.03, 'highpass', 9000, 0.8, 0.012, 0, 0);
  });
  pad(8.75, 10.3, ['E3', 'B3', 'Gs4'], 0.025, { cut: 1200, att: 0.3, swellTo: 0.04, swellAt: 10.2, rel: 0.08, send: 0.1 });
  // 10.75-12.0: silence
  // the hit: 2027 — stab, sub, the firework boom, then a bright groove I-V-vi-IV
  ['A2', 'E3', 'A3', 'Cs4', 'E4', 'A4', 'Cs5'].forEach((n, i) => pluck(cu.hit + i * 0.006, nz(n), 0.36, (i - 3) * 0.14, 0.8, 5600, 0.4));
  pad(cu.hit, cu.hit + 0.4, ['A2', 'E3', 'A3', 'Cs4', 'E4', 'A4'], 0.5, { cut: 3800, att: 0.008, rel: 0.35, send: 0.3 });
  sub(cu.hit, 0.35);
  bell(cu.hit, 'A5', 0.18, 0);
  const CH = [['A2', 'E3', 'Cs4'], ['E2', 'B2', 'Gs3'], ['Fs2', 'Cs3', 'A3'], ['D3', 'A3', 'Fs4']], BS = ['A1', 'E1', 'Fs1', 'D2'];
  const MEL = [['E5', 'Cs5', 'A5', 'E5'], ['Gs5', 'E5', 'B5', 'Gs5'], ['A5', 'Fs5', 'Cs6', 'A5'], ['Fs5', 'A5', 'D6', 'A5']];
  [[12.5, 0], [13.5, 1], [14.5, 2], [15.5, 3]].forEach(([tb, c]) => {
    pad(tb, tb + 1.05, CH[c], 0.06, { cut: 1500, att: 0.05, rel: 0.15, send: 0.35 });
    each(tb, tb + 1.0, BEAT, (t, k) => { bass(t, nz(BS[c]) * (k % 2 ? 2 : 1), 0.22); if (k % 2 === 0) sub(t, 0.08); });
    each(tb, tb + 1.0, E8, (t, k) => cel(t, MEL[c][k % 4], 0.085, Math.sin(k + c) * 0.3, 0.3));
    each(tb, tb + 1.0, E16, (t, k) => noiseHit(t, 0.03, 'highpass', 9000, 0.8, 0.014 * (k % 2 ? 0.6 : 1), k % 2 ? 0.35 : -0.35, 0));
  });
  // the goodbye: warm A chord, bells on the title, the signature, the place, a falling line
  pad(16.5, 23.6, ['A2', 'E3', 'A3', 'Cs4', 'E4'], 0.015, { cut: 900, att: 0.5, rel: 2.0, send: 0.55 });
  drone(16.5, 23.6, nz('A1'), 0.02, { att: 0.4, rel: 2.0 });
  [[cu.title, 'A5', 0.06], [cu.sign, 'E5', 0.05], [cu.place, 'Cs6', 0.045]].forEach(([t, n, v], i) => bell(t, n, v, (i - 1) * 0.3));
  [[20.5, 'E6'], [21.0, 'Cs6'], [21.5, 'A5'], [22.0, 'E5'], [22.5, 'A4']].forEach(([t, n], i) => cel(t, n, 0.03 - i * 0.003, (i - 2) * 0.2, 0.5));

  // ================= SFX =================
  to = 's';
  // each firework: a launch whistle, then a boom and crackle (the first trio sits on the hit)
  FW.forEach(([t, x, y, c, s], i) => {
    const pan = (x - 540) / 540 * 0.7, big = t === cu.hit;
    if (!big) sweep(t - 0.45, t - 0.02, 0.006, 900, 2600, pan);
    noiseHit(t, big ? 0.6 : 0.4, 'lowpass', big ? 300 : 450, 0.7, (big ? 0.22 : t > 17 ? 0.03 : 0.1) * s, pan, 0.3);
    each(t + 0.25, t + 1.2, 0.07, (tc, k) => { if (R.f() < 0.6) noiseHit(tc + R.f() * 0.05, 0.02, 'highpass', 6000, 1, 0.006 * s, pan + R.n(0.3), 0.3); });
  });
  each(0, 10.5, 1.0, (t) => noiseHit(t + R.f() * 0.5, 0.6, 'lowpass', 500, 0.5, 0.003, R.n(0.5)));   // faint wind
