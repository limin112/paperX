// 暴风雨的海: the storm that wrecks the prince's ship. Dark sky, lightning, rain, tall waves,
// the ship heeling over with a snapped mast, a broken spar floating where she saves him.
// Far layers are written where they should appear when the camera looks at the middle of the
// set; place() moves them into their own layer's coordinates so parallax works out.
const W = 3800, H = 1700, HORIZON = 800, WATER = 1180, FRONT = 1500;
const place = (depth, items) => ({
  depth,
  items: items.map((it) => ({
    ...it,
    x: it.x - (1 - depth) * (W / 2), y: it.y - (1 - depth) * (H / 2),
    ...(it.drift ? { drift: { ...it.drift, from: it.drift.from - (1 - depth) * (W / 2), to: it.drift.to - (1 - depth) * (W / 2) } } : {}),
  })),
});
// the ship: 1300 wide, waterline (y 700 of 820 in the drawing) on the WATER line, heeled over
const SHIP = { x: 2750, w: 1300, rot: -9 }, sk = SHIP.w / 1000;
const onShip = (sx, sy) => {
  const dx = (sx - 500) * sk, dy = (sy - 700) * sk, a = (SHIP.rot * Math.PI) / 180;
  return [Math.round(SHIP.x + dx * Math.cos(a) - dy * Math.sin(a)), Math.round(WATER + dx * Math.sin(a) + dy * Math.cos(a))];
};
const heave = { amp: 20, speed: 1.1, phase: 0.5 }, roll = { amp: 4, speed: 0.9 };
const rough = (amp, phase) => ({ amp, speed: 1.1, phase });
// rain: sheets in a grid, falling steeply and blowing to the right; the grid wraps round in
// x and y so it never runs out (it covers y0 .. y0 + (rows - 1) * h at any moment)
const rain = (y0, w, n, rows, speed, alpha, angle = 72) => {
  const h = w * (1000 / 1200);
  return Array.from({ length: n * rows }, (_, i) => ({
    el: 'el-rain-streaks', x: -w + (i % n) * w + (Math.floor(i / n) % 2) * w * 0.5, y: y0 + Math.floor(i / n) * h, w, anchor: [0.5, 0], alpha,
    drift: { speed, angle, from: -w * 1.5, to: -w * 1.5 + n * w, fromY: y0 - h, toY: y0 - h + rows * h },
  }));
};

const marks = {
  centre: [1780, FRONT],
  rescue: [1250, FRONT],           // she holds him up beside the floating spar
  overboard: [2250, FRONT],        // where he falls from the ship into the sea
  wreck: onShip(560, 560),         // on the tilting deck
  shore: [300, FRONT],             // towards the dark headland: the way to land
  enterLeft: [180, FRONT],
  enterRight: [3620, FRONT],
  sky: [1900, 350],
};

export const set = {
  name: '暴风雨的海',
  size: [W, H],
  sky: [[0, '#141826'], [380, '#232a3d'], [HORIZON - 20, '#46536d'], [HORIZON + 200, '#2c3b50'], [H, '#1d2a3a']],
  marks,
  layers: [
    // the storm overhead: a low ceiling of cloud, lightning flickering out of it
    place(0.15, [
      { el: 'el-lightning', x: 760, y: 700, w: 170, flash: { speed: 0.55, min: 0, sharp: true } },
      { el: 'el-lightning', x: 3150, y: 640, w: 140, flip: true, flash: { speed: 0.4, min: 0, sharp: true, phase: 2.2 } },
      { el: 'el-cloud-bank', x: 700, y: -40, w: 2400, anchor: [0.5, 0] },
      { el: 'el-cloud-bank', x: 3050, y: -70, w: 2400, anchor: [0.5, 0], flip: true },
      { el: 'el-cloud-storm', x: 1900, y: 620, w: 520, alpha: 0.9, drift: { speed: 14, from: -800, to: 4600 } },
      { el: 'el-cloud-rain', x: 300, y: 560, w: 460, alpha: 0.85, drift: { speed: 10, from: -800, to: 4600 } },
      { el: 'el-cloud-rain', x: 3300, y: 600, w: 420, alpha: 0.8, flip: true, drift: { speed: 12, from: -800, to: 4600 } },
    ]),
    // far sea and the dark headland
    place(0.3, [
      { el: 'el-island-far', x: 380, y: HORIZON + 14, w: 1200 },
      { el: 'el-sea-storm-far', x: 1900, y: HORIZON - 60, w: 4800, anchor: [0.5, 0], bob: rough(6, 0) },
      ...rain(-300, 1200, 5, 3, 280, 0.35),
    ]),
    // middle waves, a breaker far off
    place(0.6, [
      { el: 'el-wave-curl', x: 520, y: 1010, w: 440, flip: true, bob: rough(10, 0.8) },
      { el: 'el-sea-storm-mid', x: 1900, y: 1000 - 150, w: 4800, anchor: [0.5, 0], bob: rough(12, 0.6) },
    ]),
    // the ship, the big breaker beside her, the sea she rides on
    { depth: 1, items: [
      { el: 'el-ship-storm', x: SHIP.x, y: WATER, w: SHIP.w, rot: SHIP.rot, anchor: [0.5, 700 / 820], bob: heave, sway: roll },
      { el: 'el-wave-curl', x: 1620, y: WATER + 110, w: 860, bob: rough(16, 1.2) },
      { el: 'el-spray', x: 3220, y: WATER - 50, w: 420, bob: heave, pulse: { amp: 0.06, speed: 2.2 } },
      { el: 'el-sea-storm-main', x: 1900, y: WATER + 40 - 140, w: 4800, anchor: [0.5, 0], bob: rough(14, 1.6) },
    ] },
    { actors: true, depth: 1 },
    // the broken spar he clings to: in front of the cast, behind the nearest waves
    { depth: 1, items: [{ el: 'el-spar', x: 1150, y: FRONT + 10, w: 560, rot: -5, bob: rough(14, 2.4), sway: { amp: 3, speed: 1 } }] },
    // the nearest waves, spray off their tops, rain across the lens
    place(1.12, [
      { el: 'el-sea-storm-near', x: 1900, y: FRONT + 30 - 170, w: 5200, anchor: [0.5, 0], bob: rough(14, 2.4) },
    ]),
    place(1.3, rain(-700, 1500, 5, 3, 450, 0.3)),
  ],
};
