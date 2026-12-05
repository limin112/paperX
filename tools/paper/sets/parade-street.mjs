// 游行的大街 — the parade street of 《皇帝的新装》: a bright festive day. A pink house with a
// balcony on the left, a mustard one on the right, rows of townhouses going back between them,
// bunting and banners across the street, crowds cheering behind a rope, and a wide clear road
// where the procession walks from left to right.
const W = 3800, H = 2000, BASE = 1600, FLOOR = 1880;
// Items are written where they should appear when the camera looks at the middle of the set;
// place() moves them into their layer's own coordinates so the parallax works out.
const place = (depth, items) => ({
  depth,
  items: items.map((it) => {
    const dx = (1 - depth) * (W / 2), dy = (1 - depth) * (H / 2);
    return {
      ...it, x: it.x - dx, y: it.y - dy,
      ...(it.drift ? { drift: { ...it.drift, ...(it.drift.to != null ? { from: it.drift.from - dx, to: it.drift.to - dx } : {}), ...(it.drift.toY != null ? { fromY: it.drift.fromY - dy, toY: it.drift.toY - dy } : {}) } } : {}),
    };
  }),
});
// confetti drifting down: a grid of tiles moving together and wrapping round
function fall(el, tw, th, speed, angle, alpha) {
  const nx = Math.ceil((W + 2 * tw) / tw), ny = Math.ceil((H + 2 * th) / th);
  const from = -tw, fromY = -th, to = from + nx * tw, toY = fromY + ny * th;
  const out = [];
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) out.push({ el, x: from + (i + 0.5) * tw, y: fromY + (j + 0.5) * th, w: tw, anchor: [0.5, 0.5], alpha, drift: { speed, angle, from, to, fromY, toY } });
  return out;
}
const flutter = (phase, amp = 1.2) => ({ amp, speed: 1.3, phase });

const marks = {
  enterLeft: [-300, FLOOR],
  paradeStart: [250, FLOOR],      // the procession comes in here
  centre: [1900, FLOOR],
  crowdFront: [2650, 1765],       // the little boy, at the front of the crowd on the kerb
  paradeEnd: [3550, FLOOR],
  enterRight: [4100, FLOOR],
  balcony: [450, 920],            // standing on the pink house's balcony (feet on its floor)
};

export const set = {
  name: '游行的大街',
  size: [W, H],
  sky: [[0, '#86bfe6'], [600, '#b5dbf0'], [1200, '#e6f0ea'], [H, '#f3ead6']],
  marks,
  layers: [
    // the sun and a few clouds
    place(0.1, [
      { el: 'el-sun', x: 2450, y: 160, w: 210, anchor: [0.5, 0.5], rot: 8 },
      { el: 'el-cloud', x: 700, y: 260, w: 380, drift: { speed: 8, from: -600, to: 4400 } },
      { el: 'el-cloud-wisp', x: 2100, y: 200, w: 460, drift: { speed: 6, from: -600, to: 4400 } },
      { el: 'el-cloud', x: 3700, y: 420, w: 300, flip: true, drift: { speed: 9, from: -600, to: 4400 } },
    ]),
    // the far town on the hill: towers and pennants
    place(0.3, [
      { el: 'el-parade-skyline', x: 900, y: 760, w: 2600 },
      { el: 'el-parade-skyline', x: 3200, y: 780, w: 2600, flip: true },
    ]),
    // the far row of houses
    place(0.5, [
      { el: 'el-parade-row-far', x: 500, y: 1180, w: 1450 },
      { el: 'el-parade-row-far', x: 1950, y: 1180, w: 1450, flip: true },
      { el: 'el-parade-row-far', x: 3400, y: 1180, w: 1450 },
    ]),
    // the middle row, flags on its roofs, bunting strung between
    place(0.72, [
      { el: 'el-parade-flag', x: 900, y: 600, w: 220, anchor: [0.07, 1], sway: flutter(0.5, 1.5) },
      { el: 'el-parade-flag', x: 2650, y: 560, w: 200, anchor: [0.07, 1], sway: flutter(2, 1.5) },
      { el: 'el-parade-row-mid', x: 1250, y: 1560, w: 2080 },
      { el: 'el-parade-row-mid', x: 3300, y: 1560, w: 2080, flip: true },
      { el: 'el-parade-bunting-2', x: 1900, y: 800, w: 1500, anchor: [0.5, 0], sway: flutter(2.5, 0.5) },
    ]),
    // the near houses, banners, bunting across the street; the crowd behind its rope; the road
    { depth: 1, items: [
      { el: 'el-parade-house-balcony', x: 450, y: BASE, w: 1000 },
      { el: 'el-parade-house-step', x: 3480, y: BASE, w: 960 },
      { el: 'el-parade-banner', x: 900, y: 640, w: 330, anchor: [0.03, 0.08], sway: flutter(0, 1.5) },
      { el: 'el-parade-banner-2', x: 3050, y: 620, w: 330, anchor: [0.03, 0.08], flip: true, sway: flutter(1.7, 1.5) },
      { el: 'el-parade-bunting', x: 1500, y: 420, w: 1250, anchor: [0.5, 0], sway: flutter(0.8, 0.6) },
      { el: 'el-parade-bunting-2', x: 2450, y: 440, w: 1250, anchor: [0.5, 0], flip: true, sway: flutter(2.2, 0.6) },
      { el: 'el-parade-street', x: 1000, y: BASE - 20, w: 2000, anchor: [0.5, 0] },
      { el: 'el-parade-street', x: 3000, y: BASE - 20, w: 2000, anchor: [0.5, 0] },
      { el: 'el-parade-crowd-back', x: 500, y: 1650, w: 1250 },
      { el: 'el-parade-crowd-back', x: 1700, y: 1650, w: 1250, flip: true },
      { el: 'el-parade-crowd-back', x: 2900, y: 1650, w: 1250 },
      { el: 'el-parade-crowd-back', x: 4000, y: 1650, w: 1250, flip: true },
      { el: 'el-parade-crowd', x: 150, y: 1705, w: 1280 },
      { el: 'el-parade-crowd-2', x: 1350, y: 1705, w: 1280 },
      { el: 'el-parade-crowd', x: 2550, y: 1705, w: 1280, flip: true },
      { el: 'el-parade-crowd-2', x: 3750, y: 1705, w: 1280, flip: true },
      { el: 'el-parade-rope', x: 800, y: 1735, w: 1600 },
      { el: 'el-parade-rope', x: 2400, y: 1735, w: 1600 },
      { el: 'el-parade-rope', x: 4000, y: 1735, w: 1600 },
      // a soft shade over the crowd so the procession in front of it stands out (multiply: white = no change)
      ...[300, 1250, 2200, 3150, 4100].map((x) => ({ glow: { r: 820, color: '#b4a9c6', blend: 'multiply' }, x, y: 1560, alpha: 0.55 })),
    ] },
    { actors: true, depth: 1 },
    // the balcony railing in front of whoever stands there
    { depth: 1, items: [{ el: 'el-parade-balcony-rail', x: 450, y: 920, w: 520, anchor: [0.5, 220 / 420] }] },
    // near: bunting across the lens, confetti drifting down
    place(1.2, [
      { el: 'el-parade-bunting', x: 900, y: -60, w: 2000, anchor: [0.5, 0], sway: flutter(0.3, 0.5) },
      { el: 'el-parade-bunting-2', x: 2900, y: -40, w: 2000, anchor: [0.5, 0], flip: true, sway: flutter(1.9, 0.5) },
      ...fall('el-parade-confetti', 1600, 1200, 34, 80, 0.75),
    ]),
  ],
};
