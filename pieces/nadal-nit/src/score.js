  // ================= BON NADAL: the arc =================
  // quiet night -> the star falls (a shimmer) -> each light has its note (windows, the portico's five arches, the fir)
  // -> a carol-like melody over D Bm G A, fuller on "llum" -> dead silence -> the loudest hit on Bon Nadal -> a warm chord, bells
  const T = TIMELINE, cu = T.cues, R = RNG('score');
  const each = (t0, t1, step, fn) => { for (let k = 0; t0 + k * step < t1 - 1e-6; k++) fn(t0 + k * step, k); };
  const bell = (t, n, vel, pan = 0) => { chime(t, [nz(n), nz(n) * 2.76, nz(n) * 5.4], vel, pan); };
  const cel = (t, n, vel, pan = 0, send = 0.35) => { pluck(t, nz(n), vel, pan, 0.7, 5200, send); pluck(t, nz(n) * 2, vel * 0.3, -pan, 0.4, 7000, send * 0.6); };

  // ================= MUSIC =================
  to = 'm';
  // night: a soft low pad, nearly nothing
  pad(0.0, 5.1, ['D3', 'A3'], 0.02, { type: 'triangle', cut: 600, att: 1.2, rel: 0.3, send: 0.5 });
  // the star falls: twinkles that descend with it
  each(cu.fall, cu.land, E8, (t, k) => cel(t, ['A6', 'Fs6', 'E6', 'D6', 'B5', 'A5'][k % 6], 0.02 + k * 0.0015, 0.5 - k * 0.08, 0.5));
  // the upper town's windows: one high note each
  [[3.0, 'D6'], [3.25, 'A5'], [3.5, 'Fs6'], [3.6, 'E6'], [3.75, 'A6'], [4.0, 'D6']].forEach(([t, n], i) => cel(t, n, 0.03, -0.4 + i * 0.15, 0.4));
  // the landing: a bell; the portico's arches rise on the eighths
  bell(cu.land, 'D5', 0.12, 0);
  ['D5', 'E5', 'Fs5', 'A5', 'B5'].forEach((n, i) => cel(cu.land + i * E8, n, 0.05, -0.4 + i * 0.2));
  pad(5.0, 9.1, ['D3', 'A3', 'Fs4'], 0.03, { cut: 900, att: 0.6, rel: 0.2, send: 0.45 });
  drone(5.0, 16.3, nz('D2'), 0.05, { att: 0.8, rel: 0.25 });
  // the fir: a sixteenth-note arpeggio that climbs as its lights climb
  each(cu.fir, cu.fir + 1.5, E16, (t, k) => cel(t, ['D5', 'Fs5', 'A5', 'D6'][k % 4] , 0.018 + k * 0.001, Math.sin(k) * 0.4, 0.3));
  // the carol: four bars, D Bm G A, melody on quarters, a sleigh shimmer on the eighths; fuller from 12.5
  const CH = [['D3', 'A3', 'Fs4'], ['B2', 'Fs3', 'D4'], ['G2', 'D3', 'B3'], ['A2', 'E3', 'Cs4']], BS = ['D2', 'B1', 'G1', 'A1'];
  const MEL = [['Fs5', 'E5', 'D5', 'A4'], ['B4', 'D5', 'Fs5', 'E5'], ['D5', 'B4', 'G5', 'Fs5'], ['E5', 'Cs5', 'A5', null]];
  const MEL2 = [['A5', 'Fs5', 'D5', 'Fs5'], ['B5', 'Fs5', 'D5', 'Fs5'], ['G5', 'D5', 'B5', 'A5'], ['E5', 'A5', 'Cs6', null]];
  // bars: 9-11 D, 11-12.5 Bm (shortened bar into the peak), 12.5-14.5 G, 14.5-16.5 A
  const BARS = [[9.0, 0], [11.0, 1], [12.5, 2], [14.5, 3]];
  BARS.forEach(([tb, c], bi) => {
    const len = bi === 1 ? 1.5 : 2.0, last = bi === 3, peak = tb >= 12.5;
    pad(tb, tb + len + (last ? -0.05 : 0.05), CH[c], peak ? 0.04 : 0.032, { cut: peak ? 1500 : 1100, att: 0.08, rel: last ? 0.04 : 0.15, send: last ? 0.05 : 0.35 });
    each(tb, tb + len, BEAT, (t, k) => {
      const n = (peak ? MEL2 : MEL)[c][k]; if (n && !(last && t > 16.0)) cel(t, n, peak ? 0.075 : 0.06, Math.sin(k + bi) * 0.25, last && t >= 16.0 ? 0.03 : 0.35);
      bass(t, nz(BS[c]) * (k % 2 ? 2 : 1), 0.16);
    });
    each(tb, tb + len, peak ? E16 : E8, (t, k) => { if (!(last && t >= 16.25)) noiseHit(t, 0.03, 'highpass', 9000, 0.8, (peak ? 0.016 : 0.012) * (k % 2 ? 0.6 : 1), k % 2 ? 0.35 : -0.35, 0); });
    if (peak) each(tb, tb + len, BEAT, (t, k) => { if (k % 2 === 0) sub(t, 0.05); });
  });
  // "llum": a cascade as every window lights
  ['D6', 'A5', 'Fs6', 'D6', 'A6', 'Fs6', 'D7'].forEach((n, i) => cel(cu.llum + i * E16, n, 0.03, -0.5 + i * 0.16, 0.3));
  // 16.5-17.5: silence (everything above ends dry before it)
  // Bon Nadal: the stab and the sub on the hit, a bell, then a flat warm chord and bells on the signature
  ['D3', 'A3', 'D4', 'Fs4', 'A4', 'D5', 'Fs5'].forEach((n, i) => pluck(cu.hit + i * 0.006, nz(n), 0.36, (i - 3) * 0.14, 0.8, 5600, 0.4));
  pad(cu.hit, cu.hit + 0.4, ['D3', 'A3', 'D4', 'Fs4', 'A4', 'D5'], 0.5, { cut: 3800, att: 0.008, rel: 0.35, send: 0.3 });
  sub(cu.hit, 0.35);
  bell(cu.hit, 'D6', 0.2, 0);
  pad(cu.hit + 0.2, 23.6, ['D3', 'A3', 'D4', 'Fs4', 'A4'], 0.045, { cut: 1100, att: 0.3, rel: 2.0, send: 0.55 });
  drone(cu.hit + 0.2, 23.6, nz('D2'), 0.06, { att: 0.2, rel: 2.0 });
  bell(cu.sign, 'A5', 0.08, -0.3);
  bell(cu.place, 'Fs5', 0.07, 0.3);
  [[20.5, 'D6'], [21.0, 'A5'], [21.5, 'Fs5'], [22.0, 'E5'], [22.5, 'D5']].forEach(([t, n], i) => cel(t, n, 0.03 - i * 0.003, (i - 2) * 0.2, 0.5));

  // ================= SFX =================
  to = 's';
  sweep(cu.fall, cu.land - 0.05, 0.012, 2500, 600, 0.2);      // the star's fall: a soft swish
  noiseHit(cu.land, 0.25, 'bandpass', 4000, 1.5, 0.02, 0, 0.4); // its landing
  each(0, 16.4, 1.0, (t) => noiseHit(t + R.f() * 0.5, 0.6, 'lowpass', 500, 0.5, 0.003, R.n(0.5)));   // faint wind
