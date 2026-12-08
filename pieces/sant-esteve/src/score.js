  // ================= BON SANT ESTEVE: the arc (G major; the Christmas video was in D) =================
  // the night's last chord -> dawn swells -> the bells ring -> a swish through the window -> the carol in G -> each chair its note
  // -> fuller -> silence with glasses up -> the toast: the loudest hit, a glass clink -> warm chord and bells
  const T = TIMELINE, cu = T.cues, R = RNG('score');
  const each = (t0, t1, step, fn) => { for (let k = 0; t0 + k * step < t1 - 1e-6; k++) fn(t0 + k * step, k); };
  const bell = (t, n, vel, pan = 0) => { chime(t, [nz(n), nz(n) * 2.76, nz(n) * 5.4], vel, pan); };
  const cel = (t, n, vel, pan = 0, send = 0.35) => { pluck(t, nz(n), vel, pan, 0.7, 5200, send); pluck(t, nz(n) * 2, vel * 0.3, -pan, 0.4, 7000, send * 0.6); };

  to = 'm';
  // the night before: the Christmas video's last chord, quiet
  pad(0.0, 2.6, ['D3', 'A3', 'Fs4'], 0.025, { cut: 900, att: 0.4, rel: 0.6, send: 0.5 });
  // dawn: G swells up, a rising line
  pad(2.0, 5.2, ['G2', 'D3', 'B3', 'D4'], 0.02, { cut: 700, att: 0.2, swellTo: 0.045, swellAt: 5.0, rel: 0.2, send: 0.5 });
  ['G4', 'A4', 'B4', 'D5', 'E5', 'G5'].forEach((n, i) => cel(2.25 + i * BEAT, n, 0.03 + i * 0.004, -0.4 + i * 0.16, 0.45));
  // the bells of the monastery: a peal on the eighths
  each(cu.bells, cu.bells + 3.0, E8, (t, k) => bell(t, ['G5', 'D5', 'B5', 'G5', 'E5', 'D5'][k % 6], 0.06 - k * 0.0012, k % 2 ? 0.3 : -0.3));
  drone(cu.bells, cu.in + 0.05, nz('G2'), 0.05, { att: 0.3, rel: 0.1 });
  riser(cu.dive + 1.0, cu.in - 0.02, 0.012);
  // inside: the carol in G, four bars G Em C D (the last ends before the silence)
  const CH = [['G2', 'D3', 'B3'], ['E2', 'B2', 'G3'], ['C3', 'G3', 'E4'], ['D3', 'A3', 'Fs4']], BS = ['G1', 'E1', 'C2', 'D2'];
  const MEL = [['B4', 'A4', 'G4', 'D5'], ['E5', 'D5', 'B4', 'G4'], ['C5', 'E5', 'G5', 'E5'], ['D5', 'Fs5', 'A5', null]];
  const MEL2 = [['D5', 'B4', 'G5', 'D5'], ['E5', 'G5', 'B5', 'G5'], ['E5', 'G5', 'C6', 'G5'], ['Fs5', 'A5', 'D6', null]];
  const BARS = [[8.0, 0, 2.0], [10.0, 1, 2.0], [12.0, 2, 2.0], [14.0, 3, 2.5]];
  BARS.forEach(([tb, c, len], bi) => {
    const last = bi === 3, peak = tb >= 12.0;
    pad(tb, tb + len + (last ? -0.05 : 0.05), CH[c], peak ? 0.04 : 0.03, { cut: peak ? 1500 : 1100, att: 0.08, rel: last ? 0.04 : 0.15, send: last ? 0.05 : 0.35 });
    each(tb, tb + len, BEAT, (t, k) => {
      const n = (peak ? MEL2 : MEL)[c][k % 4]; if (n && t < 16.0) cel(t, n, peak ? 0.07 : 0.058, Math.sin(k + bi) * 0.25, 0.35);
      if (t < 16.25) bass(t, nz(BS[c]) * (k % 2 ? 2 : 1), 0.16);
    });
    each(tb, tb + len, peak ? E16 : E8, (t, k) => { if (t < 16.25) noiseHit(t, 0.03, 'highpass', 9000, 0.8, (peak ? 0.016 : 0.011) * (k % 2 ? 0.6 : 1), k % 2 ? 0.35 : -0.35, 0); });
    if (peak) each(tb, tb + len, BEAT, (t, k) => { if (k % 2 === 0 && t < 16.0) sub(t, 0.05); });
  });
  // every chair that fills has its own note
  cu.sit.forEach((t, i) => cel(t, ['G5', 'B5', 'D6', 'E6', 'G6', 'B6'][i], 0.035, -0.5 + i * 0.2, 0.3));
  // 16.5-17.5: silence (everything above ends dry before it)
  // the toast: the stab and the sub on the hit, glasses clink, then a warm flat chord and the bells
  ['G2', 'D3', 'G3', 'B3', 'D4', 'G4', 'B4'].forEach((n, i) => pluck(cu.hit + i * 0.006, nz(n), 0.36, (i - 3) * 0.14, 0.8, 5600, 0.4));
  pad(cu.hit, cu.hit + 0.4, ['G2', 'D3', 'G3', 'B3', 'D4', 'G4'], 0.5, { cut: 3800, att: 0.008, rel: 0.35, send: 0.3 });
  sub(cu.hit, 0.35);
  pad(cu.hit + 0.2, 23.6, ['G2', 'D3', 'G3', 'B3', 'D4'], 0.045, { cut: 1100, att: 0.3, rel: 2.0, send: 0.55 });
  drone(cu.hit + 0.2, 23.6, nz('G1'), 0.06, { att: 0.2, rel: 2.0 });
  [[cu.title, 'G5', 0.08], [cu.sign, 'D5', 0.07], [cu.place, 'B5', 0.065]].forEach(([t, n, v], i) => bell(t, n, v, (i - 1) * 0.3));
  each(cu.out, cu.out + 2.0, E8, (t, k) => bell(t, ['G5', 'D5', 'B5', 'G5'][k % 4], 0.035 - k * 0.003, k % 2 ? 0.4 : -0.4));

  to = 's';
  chime(cu.hit, [2637, 3951, 5274], 0.12, 0);              // the glasses clink
  chime(cu.hit + 0.05, [2793, 4186], 0.08, 0.3);
  sweep(cu.dive + 1.5, cu.in - 0.02, 0.012, 800, 3200, 0); // the swish through the window
  noiseHit(cu.tray + 1.0, 0.08, 'lowpass', 700, 0.8, 0.05, 0.2); // the dish set down
