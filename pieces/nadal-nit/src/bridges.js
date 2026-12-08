// one stage, no bridges: a slow pull-back from the bell tower to the whole town over the first seven seconds
const ERA_BG = ['#09102a'];
function pieceCam(era, t) {
  const u = EZ.io(seg(t, 0, 7));
  if (u >= 1) return null;
  return camOf({ z: lerp(1.45, 1, u), p: [640, 1150], to: [640, 1150] });
}
const BRIDGES = [];
