// =====================================================================
//  ERAS, CAMERAS, BRIDGES. Every bridge is the star itself (hero-to-hero), a ray more each world.
// =====================================================================
const ERA_BG = ['#141c40', '#7c2f3c', '#d9a441', '#141c40'];
function pieceCam(era, t) {
  if (era === 1) return push(t, 8.0, 8.75, { z: 2.1, p: [CAGANER[0], CAGANER[1] - 80], to: [500, 980] }, 10.25, 10.9);   // the caganer close-up
  return null;
}
const BRIDGES = [
  { tc: 6.0, A: () => SP(520, 780, 100, 5), B: () => SP(540, 640, 90, 6) },
  { tc: 11.5, A: () => SP(540, 640, 90, 6), B: () => SP(540, 600, 95, 7) },
  { tc: 19.0, A: () => SP(540, 600, 95, 7), B: () => SP(685, 400, 120, 8) },
];
