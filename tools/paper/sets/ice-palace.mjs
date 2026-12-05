// 冰宫 (冰雪女王): the Snow Queen's empty hall of ice under the northern lights. In the middle a
// frozen lake cracked into a thousand pieces (her "mirror of reason"), her crystal throne beyond
// it, and the ice pieces Kai lays out, trying to make the word. Deep blues, so the pale queen
// stands out against them. Far layers are written where they should look with the camera at the
// middle of the set; place() moves them into their own layer's coordinates.
const W = 3800, H = 2100, FLOOR = 1640;
const place = (depth, items) => ({
  depth,
  items: items.map((it) => ({
    ...it,
    x: it.x - (1 - depth) * (W / 2), y: it.y - (1 - depth) * (H / 2),
    ...(it.drift ? { drift: { ...it.drift, from: it.drift.from - (1 - depth) * (W / 2), to: it.drift.to - (1 - depth) * (W / 2), ...(it.drift.toY != null ? { fromY: it.drift.fromY - (1 - depth) * (H / 2), toY: it.drift.toY - (1 - depth) * (H / 2) } : {}) } } : {}),
  })),
});
const TOP = [0.5, 0], MID = [0.5, 0.5];
// a few snowflakes drifting down through the hall
const flakes = (n, y0, h, speed, w, alpha) => Array.from({ length: n }, (_, i) => ({
  el: i % 2 ? 'el-snowflake' : 'el-snowflake-2', x: 200 + ((i * 1370) % 3400), y: y0 + ((i * 577) % h), w, alpha, rot: (i * 37) % 60,
  drift: { speed, angle: 84, from: -300, to: W + 300, fromY: y0 - 100, toY: y0 + h },
}));

export const set = {
  name: '冰宫',
  size: [W, H],
  sky: [[0, '#0f1638'], [900, '#1a2350'], [FLOOR, '#2a3f78']],
  marks: {
    throne: [1900, 1180],        // the throne's seat, beyond the lake
    lake: [1900, 1760],          // the middle of the frozen lake
    kai: [1450, 1800],           // where Kai sits with his ice pieces
    gerda: [2500, 1820],         // where Gerda reaches him
    centre: [1900, 1900],
    enterLeft: [-200, 1880],
    enterRight: [W + 200, 1880],
  },
  layers: [
    // the northern lights over the open roof, and stars
    place(0.1, [
      { el: 'el-stars', x: 700, y: 520, w: 700, alpha: 0.7 }, { el: 'el-stars', x: 3000, y: 460, w: 640, flip: true, alpha: 0.7 },
      { el: 'el-aurora', x: 1200, y: 760, w: 2600, alpha: 0.9, sway: { amp: 0.6, speed: 0.15 }, flash: { speed: 0.35, min: 0.7 } },
      { el: 'el-aurora', x: 3000, y: 660, w: 2400, flip: true, alpha: 0.8, sway: { amp: 0.6, speed: 0.12, phase: 2 }, flash: { speed: 0.3, min: 0.7, phase: 1.5 } },
    ]),
    // far spires through the arches
    place(0.4, [-300, 1690, 3680].map((x) => ({ el: 'el-ice-spires-far', x, y: FLOOR - 60, w: 2000 }))),
    // the hall: arches, icicles, crystals along the back wall
    place(0.72, [
      ...[-280, 1710, 3700].map((x) => ({ el: 'el-ice-arches', x, y: FLOOR + 40, w: 2000 })),
      ...[-280, 1710, 3700].map((x) => ({ el: 'el-icicles', x, y: -60, w: 2000, anchor: TOP })),
      { el: 'el-ice-crystals', x: 560, y: FLOOR + 30, w: 420 },
      { el: 'el-ice-crystals', x: 3260, y: FLOOR + 30, w: 460, flip: true },
    ]),
    // the floor, the lake, the throne
    { depth: 1, items: [
      ...[900, 2890, 4880].map((x) => ({ el: 'el-ice-floor', x, y: H + 40, w: 2000 })),
      { glow: { r: (1500) / 2, color: '#e6f5fb' }, alpha: 0.35, x: 1900, y: 1000, pulse: { amp: 0.04, speed: 0.5, even: true } },
      { el: 'el-ice-throne', x: 1900, y: 1470, w: 760 },
      { el: 'el-frozen-lake', x: 1900, y: 2000, w: 2500 },
      { el: 'el-ice-pieces', x: 1380, y: 1930, w: 820 },
      { el: 'el-ice-crystals-dark', x: 700, y: 1800, w: 380 },
      { el: 'el-ice-crystals', x: 3150, y: 1820, w: 340, flip: true },
      { el: 'el-twinkle', x: 1640, y: 1700, w: 60, flash: { speed: 1.3, min: 0 } },
      { el: 'el-twinkle', x: 2300, y: 1820, w: 50, flash: { speed: 1.1, min: 0, phase: 2 } },
      { el: 'el-twinkle', x: 2120, y: 980, w: 70, flash: { speed: 0.9, min: 0, phase: 1 } },
    ] },
    { actors: true, depth: 1 },
    // near: dark crystals framing the corners, a few flakes
    place(1.18, [
      { el: 'el-ice-crystals-near', x: 160, y: H + 80, w: 640 },
      { el: 'el-ice-crystals-near', x: 3660, y: H + 80, w: 600, flip: true },
      ...flakes(10, -100, 2200, 30, 70, 0.8),
    ]),
  ],
};
