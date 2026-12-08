// no morphs: a dive into the lit window (5.5-8.0), a cut inside, a cut back out on the toast and a pull-back (18.0-20.0)
const ERA_BG = ['#09102a', '#efdcb8', '#bcd4ec'];
const DIVE_P = [1048, 1455], DIVE_Z = 34;
function pieceCam(era, t) {
  if (era === 0 && t >= TIMELINE.cues.dive) {
    const u = seg(t, TIMELINE.cues.dive, TIMELINE.cues.in);
    return camOf({ z: Math.exp(Math.log(DIVE_Z) * EZ.i3(u)), p: DIVE_P, to: [lerp(DIVE_P[0], 540, EZ.io(u)), lerp(DIVE_P[1], 960, EZ.io(u))] });
  }
  if (era === 2) {
    const u = seg(t, TIMELINE.cues.out, TIMELINE.cues.out + 2.0); if (u >= 1) return null;
    return camOf({ z: Math.exp(Math.log(DIVE_Z) * (1 - EZ.o3(u))), p: DIVE_P, to: [lerp(540, DIVE_P[0], EZ.io(u)), lerp(960, DIVE_P[1], EZ.io(u))] });
  }
  return null;
}
const BRIDGES = [];
