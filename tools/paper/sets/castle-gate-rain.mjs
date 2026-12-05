// 雨夜的城堡大门 (豌豆公主): a stormy night, rain slanting down, and a soaked girl knocking at the
// castle gate. The gate doors are their own item (el-gate-doors) so a scene can take them away
// to show the gate open; the passage behind them is lit.
// Far layers are written where they should look with the camera at the middle of the set;
// place() moves them into their own layer's coordinates.
const W = 3800, H = 2000, GROUND = 1700;
const place = (depth, items) => ({
  depth,
  items: items.map((it) => ({
    ...it,
    x: it.x - (1 - depth) * (W / 2), y: it.y - (1 - depth) * (H / 2),
    ...(it.drift ? { drift: { ...it.drift, from: it.drift.from - (1 - depth) * (W / 2), to: it.drift.to - (1 - depth) * (W / 2) } } : {}),
  })),
});
const TOP = [0.5, 0];
// sheets of rain in a grid, falling steeply and blowing a little to the right; the grid wraps
// round in x and y so it never runs out (it covers y0 .. y0 + (rows - 1) * h at any moment)
const rain = (y0, w, n, rows, speed, alpha, angle = 76) => {
  const h = w * (1000 / 1200);
  return Array.from({ length: n * rows }, (_, i) => ({
    el: 'el-rain-streaks', x: -w + (i % n) * w + (Math.floor(i / n) % 2) * w * 0.5, y: y0 + Math.floor(i / n) * h, w, anchor: TOP, alpha,
    drift: { speed, angle, from: -w * 1.5, to: -w * 1.5 + n * w, fromY: y0 - h, toY: y0 - h + rows * h },
  }));
};
const GATE = { x: 1900, w: 1500 }, k = GATE.w / 1600; // the doorway is 560 x 800 drawing units at the bottom centre

export const set = {
  name: '雨夜的城堡大门',
  size: [W, H],
  sky: [[0, '#151a2b'], [900, '#2a3450'], [GROUND, '#3b4866']],
  marks: {
    doorstep: [GATE.x, GROUND + 40],        // right in front of the doors (knocking)
    gateway: [GATE.x, GROUND - 10],         // inside the doorway, when the doors are away
    centre: [1350, GROUND + 80],
    lanternLeft: [GATE.x - 560, GROUND + 60],
    lanternRight: [GATE.x + 560, GROUND + 60],
    enterLeft: [-200, GROUND + 80],
    enterRight: [W + 200, GROUND + 80],
  },
  layers: [
    // storm sky
    place(0.12, [
      { el: 'el-cloud-bank', x: 900, y: -60, w: 2600, anchor: TOP },
      { el: 'el-cloud-bank', x: 3100, y: -90, w: 2600, anchor: TOP, flip: true },
      { el: 'el-lightning', x: 620, y: 760, w: 160, flash: { speed: 0.6, min: 0, sharp: true } },
      { el: 'el-lightning', x: 3250, y: 700, w: 130, flip: true, flash: { speed: 0.45, min: 0, sharp: true, phase: 2.5 } },
      { el: 'el-cloud-rain', x: 2900, y: 520, w: 460, alpha: 0.6, drift: { speed: 12, from: -600, to: 4400 } },
    ]),
    // far towers behind the walls
    place(0.45, [
      { el: 'el-tower-far', x: 380, y: 1450, w: 420, alpha: 0.6 },
      { el: 'el-tower-far', x: 1050, y: 1400, w: 360, alpha: 0.5 },
      { el: 'el-tower-far', x: 2850, y: 1420, w: 380, alpha: 0.5 },
      { el: 'el-tower-far', x: 3500, y: 1450, w: 440, alpha: 0.6 },
      ...rain(-500, 1300, 5, 3, 260, 0.25),
    ]),
    // the curtain walls on either side of the gate
    place(0.85, [
      { el: 'el-castle-wall-night', x: 750, y: GROUND + 20, w: 2000 },
      { el: 'el-castle-wall-night', x: 3050, y: GROUND + 20, w: 2000 },
    ]),
    // the gate, the cobbles, lanterns and puddles
    { depth: 1, items: [
      { el: 'el-cobbles-wet', x: 900, y: H + 20, w: 2000 },
      { el: 'el-cobbles-wet', x: 2890, y: H + 20, w: 2000 },
      { el: 'el-cobbles-wet', x: 4880, y: H + 20, w: 2000 },
      { el: 'el-gatehouse', x: GATE.x, y: GROUND, w: GATE.w },
      { el: 'el-gate-doors', x: GATE.x, y: GROUND, w: 560 * k },
      { el: 'el-wall-lantern', x: GATE.x - 560, y: GROUND - 420, w: 230, flash: { speed: 3, min: 0.85 } },
      { el: 'el-wall-lantern', x: GATE.x + 560, y: GROUND - 420, w: 230, flip: true, flash: { speed: 2.6, min: 0.85, phase: 1 } },
      { el: 'el-puddle', x: 1250, y: 1870, w: 420 },
      { el: 'el-puddle', x: 2600, y: 1930, w: 520, flip: true },
      { el: 'el-puddle', x: 3350, y: 1830, w: 320 },
    ] },
    { actors: true, depth: 1 },
    // near: wet bushes in the corners, rain across the lens
    place(1.15, [
      { el: 'el-bush-night', x: 80, y: 2080, w: 640, sway: { amp: 1, speed: 0.7 } },
      { el: 'el-bush-night', x: 3760, y: 2090, w: 700, flip: true, sway: { amp: 1, speed: 0.6, phase: 1 } },
    ]),
    place(1.3, rain(-700, 1500, 5, 3, 420, 0.3)),
  ],
};
