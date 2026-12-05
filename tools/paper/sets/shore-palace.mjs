// 沙滩和王宫台阶: the morning she brings the prince ashore, and later climbs to his palace.
// Left: the calm sea rolling onto the sand. Right: marble stairs up to the terrace and the
// seaside palace behind it. Far layers are written where they should look with the camera at
// the middle of the set; place() moves them into their own layer's coordinates.
const W = 3800, H = 2000, HORIZON = 1000;
const place = (depth, items) => ({
  depth,
  items: items.map((it) => ({
    ...it,
    x: it.x - (1 - depth) * (W / 2), y: it.y - (1 - depth) * (H / 2),
    ...(it.drift ? { drift: { ...it.drift, from: it.drift.from - (1 - depth) * (W / 2), to: it.drift.to - (1 - depth) * (W / 2) } } : {}),
  })),
});
const TOP = [0.5, 0];

export const set = {
  name: '沙滩和王宫台阶',
  size: [W, H],
  // early morning: pale blue overhead, peach at the horizon
  sky: [[0, '#9fc6da'], [520, '#cfe0e0'], [880, '#f8dcc0'], [HORIZON, '#fbe6c8']],
  marks: {
    shoreline: [760, 1640],     // where the sea leaves her (and him) on the sand
    rock: [1380, 1510],         // the flat top of the rock by the water
    centre: [1900, 1800],
    stairsFoot: [2900, 1800],
    stairsTop: [2900, 1130],    // on the terrace, at the head of the stairs
    terrace: [3450, 1110],
    enterLeft: [-200, 1760],
    enterRight: [4000, 1110],
  },
  layers: [
    // sky: the sun just up out of the sea, a few clouds
    place(0.15, [
      { el: 'el-sun-set', x: 1250, y: HORIZON + 8, w: 420 },
      { el: 'el-cloud', x: 600, y: 520, w: 420, alpha: 0.95, drift: { speed: 6, from: -600, to: 4400 } },
      { el: 'el-cloud', x: 2350, y: 380, w: 520, flip: true, drift: { speed: 5, from: -600, to: 4400 } },
      { el: 'el-cloud-wisp', x: 1700, y: 700, w: 460, alpha: 0.7, drift: { speed: 8, from: -600, to: 4400 } },
    ]),
    // the open sea from the horizon down
    place(0.3, [-130, 1860, 3850].map((x) => ({ el: 'el-sea-calm', x, y: HORIZON - 30, w: 2000, anchor: TOP }))),
    place(0.6, [-130, 1860, 3850].map((x) => ({ el: 'el-sea-calm', x: x + 600, y: HORIZON + 130, w: 2000, anchor: TOP }))),
    // the palace on its terrace, cypress trees, breakers rolling in
    place(0.78, [
      { el: 'el-cypress', x: 2330, y: 1330, w: 220 },
      { el: 'el-seaside-palace', x: 3150, y: 1330, w: 1500 },
      { el: 'el-cypress', x: 3990, y: 1330, w: 240 },
      { el: 'el-breaker', x: 700, y: 1500, w: 1500, bob: { amp: 10, speed: 0.6 } },
      { el: 'el-breaker', x: 1950, y: 1470, w: 1100, flip: true, bob: { amp: 8, speed: 0.6, phase: 1.6 } },
    ]),
    // the beach, the stairs and terrace wall, the waterline
    { depth: 1, items: [
      { el: 'el-terrace-wall', x: 3300, y: 1620, w: 2000 },
      { el: 'el-terrace-wall', x: 5290, y: 1620, w: 2000 },
      { el: 'el-terrace-post', x: 2330, y: 1640, w: 220 },
      { el: 'el-beach', x: 1900, y: 2080, w: 4200 },
      { el: 'el-surf', x: 900, y: 1395, w: 2600, anchor: TOP, bob: { amp: 12, speed: 0.6 } },
      { el: 'el-surf', x: -450, y: 1410, w: 1600, anchor: TOP, bob: { amp: 10, speed: 0.6, phase: 2 } },
      { el: 'el-palace-stairs', x: 2900, y: 1790, w: 1080 },
      { el: 'el-rock-seat', x: 1380, y: 1730, w: 520 },
      { el: 'el-dune-grass', x: 2330, y: 1790, w: 300, sway: { amp: 2, speed: 0.8 } },
      { el: 'el-dune-grass', x: 3400, y: 1700, w: 360, flip: true, sway: { amp: 2, speed: 0.7, phase: 1 } },
      { el: 'el-shell', x: 1000, y: 1830, w: 110 },
      { el: 'el-starfish', x: 1700, y: 1900, w: 100, rot: -14 },
      { el: 'el-shell', x: 2300, y: 1930, w: 90, flip: true },
    ] },
    { actors: true, depth: 1 },
    // near: dune grass in the corners
    place(1.15, [
      { el: 'el-dune-grass', x: 120, y: 2060, w: 520, sway: { amp: 1.5, speed: 0.6 } },
      { el: 'el-dune-grass', x: 3700, y: 2070, w: 560, flip: true, sway: { amp: 1.5, speed: 0.55, phase: 2 } },
    ]),
  ],
};
