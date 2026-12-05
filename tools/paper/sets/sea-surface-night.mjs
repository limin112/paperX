// 夜晚的海面: a calm moonlit sea, the prince's ship lit up for his birthday, a rock to rest on.
// Far layers are written where they should appear when the camera looks at the middle of the
// set; place() moves them into their own layer's coordinates so parallax works out.
const W = 3600, H = 1650, HORIZON = 860, WATER = 1130, FRONT = 1440;
const place = (depth, items) => ({
  depth,
  items: items.map((it) => ({
    ...it,
    x: it.x - (1 - depth) * (W / 2), y: it.y - (1 - depth) * (H / 2),
    ...(it.drift ? { drift: { ...it.drift, from: it.drift.from - (1 - depth) * (W / 2), to: it.drift.to - (1 - depth) * (W / 2) } } : {}),
  })),
});
// the ship: 1300 wide, its waterline (y 742 of 860 in the drawing) on the WATER line
const SHIP = { x: 2700, w: 1300 }, sk = SHIP.w / 900;
const onShip = (sx, sy) => [SHIP.x + (sx - 450) * sk, WATER + (sy - 742) * sk];
const calm = (phase) => ({ amp: 6, speed: 0.7, phase });

const marks = {
  centre: [1800, FRONT],
  surface: [1300, FRONT],          // in the moon's path, waterline at her waist
  peek: [2020, FRONT],             // close under the ship's stern, looking up
  rock: [720, 1190],               // top of the rock she sits on
  shipDeck: onShip(520, 598),      // the prince on deck
  shipBow: onShip(740, 588),
  enterLeft: [180, FRONT],
  enterRight: [3420, FRONT],
  sky: [1800, 360],
};

export const set = {
  name: '夜晚的海面',
  size: [W, H],
  sky: [[0, '#0f142a'], [420, '#19213f'], [HORIZON - 40, '#33436e'], [HORIZON + 200, '#22325a'], [H, '#182540']],
  marks,
  layers: [
    // stars, very far
    place(0.15, [
      { el: 'el-stars-night', x: 380, y: 360, w: 360 }, { el: 'el-stars-night', x: 820, y: 210, w: 300, flip: true },
      { el: 'el-stars-night', x: 1900, y: 250, w: 320 }, { el: 'el-stars-night', x: 2350, y: 170, w: 280, flip: true },
      { el: 'el-stars-night', x: 3300, y: 300, w: 340 },
      { el: 'el-twinkle', x: 620, y: 520, w: 49, anchor: [0.5, 0.5], pulse: { amp: 0.2, speed: 2.1 } },
      { el: 'el-twinkle', x: 1650, y: 520, w: 39, anchor: [0.5, 0.5], pulse: { amp: 0.22, speed: 1.6, phase: 2 } },
      { el: 'el-twinkle', x: 2150, y: 420, w: 44, anchor: [0.5, 0.5], pulse: { amp: 0.2, speed: 1.9, phase: 4 } },
      { el: 'el-twinkle', x: 3000, y: 120, w: 42, anchor: [0.5, 0.5], pulse: { amp: 0.2, speed: 2.4, phase: 1 } },
      { el: 'el-twinkle', x: 1200, y: 90, w: 33, anchor: [0.5, 0.5], pulse: { amp: 0.25, speed: 1.8, phase: 3 } },
      { el: 'el-cloud-wisp', x: 700, y: 700, w: 640, alpha: 0.28, drift: { speed: 6, from: -600, to: 4200 } },
      { el: 'el-cloud-wisp', x: 2900, y: 620, w: 520, alpha: 0.22, flip: true, drift: { speed: 4, from: -600, to: 4200 } },
    ]),
    // moon, far islands, the far sea and the moon's path where it starts
    place(0.3, [
      { el: 'el-moon', x: 1300, y: 330, w: 300, anchor: [0.5, 0.5] },
      { el: 'el-island-far', x: 420, y: HORIZON + 8, w: 1100 },
      { el: 'el-island-far', x: 3350, y: HORIZON + 8, w: 700, flip: true },
      { el: 'el-sea-night-far', x: 1800, y: HORIZON - 30, w: 4400, anchor: [0.5, 0] },
      { el: 'el-moon-path', x: 1300, y: HORIZON + 6, w: 260, anchor: [0.5, 0], alpha: 0.9 },
    ]),
    // the middle sea
    place(0.6, [
      { el: 'el-sea-night-mid', x: 1800, y: 960, w: 4400, anchor: [0.5, 0], bob: calm(0.4) },
      { el: 'el-moon-path', x: 1300, y: 990, w: 440, anchor: [0.5, 0], alpha: 0.9, bob: calm(0.4) },
    ]),
    // the ship, her party lights, the sea she rides on, the rock
    { depth: 1, items: [
      { el: 'el-firework', x: 2350, y: 330, w: 260, anchor: [0.5, 0.5], pulse: { amp: 0.1, speed: 1.3 } },
      { el: 'el-firework-2', x: 3250, y: 230, w: 220, anchor: [0.5, 0.5], pulse: { amp: 0.1, speed: 1.1, phase: 2 } },
      { el: 'el-ship', x: SHIP.x, y: WATER, w: SHIP.w, anchor: [0.5, 742 / 860], bob: { amp: 8, speed: 0.7, phase: 1 }, sway: { amp: 1.2, speed: 0.6 } },
      { el: 'el-lanterns', x: onShip(480, 470)[0], y: onShip(480, 470)[1], w: 760, anchor: [0.5, 0], bob: { amp: 8, speed: 0.7, phase: 1 } },
      { el: 'el-lanterns', x: onShip(720, 250)[0], y: onShip(720, 250)[1], w: 480, rot: 34, anchor: [0.5, 0], bob: { amp: 8, speed: 0.7, phase: 1 } },
      { el: 'el-sea-night-main', x: 1800, y: WATER - 80, w: 4400, anchor: [0.5, 0], bob: calm(1) },
      { el: 'el-moon-path', x: 1300, y: WATER - 10, w: 760, anchor: [0.5, 0], alpha: 0.9, bob: calm(1) },
      { el: 'el-rock-seat-night', x: 720, y: 1450, w: 560 },
    ] },
    { actors: true, depth: 1 },
    // the nearest swell, in front of the cast
    place(1.1, [
      { el: 'el-sea-night-near', x: 1800, y: FRONT - 70, w: 4800, anchor: [0.5, 0], bob: { amp: 9, speed: 0.7, phase: 2 } },
      { el: 'el-moon-path', x: 1300, y: FRONT - 10, w: 1100, anchor: [0.5, 0], alpha: 0.75, bob: { amp: 9, speed: 0.7, phase: 2 } },
    ]),
  ],
};
