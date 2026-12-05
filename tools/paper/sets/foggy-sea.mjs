// 起雾的海面: the night sea under a thick fog. The prince's ship has lost the shore; the moon is only a smudge.
// Named things a film can change: 'ship' (move it: the prince on deck has to `go` the same way at the same time),
// 'fog' (every fog bank: hide it with a `dur` and the fog lifts), 'moon' and 'moonPath' (hidden behind the fog
// until shown). Built from the night-sea elements; far layers are written where they should appear when the camera
// looks at the middle of the set, and place() moves them into their own layer's coordinates.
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
const SHIP = { x: 2750, w: 1300 }, sk = SHIP.w / 900;
const onShip = (sx, sy, x = SHIP.x) => [x + (sx - 450) * sk, WATER + (sy - 742) * sk];
const calm = (phase) => ({ amp: 6, speed: 0.7, phase });
const SHIP_HOME = 2000;   // where the song brings the ship: near her (its hull clear of her), the shore beyond

const marks = {
  centre: [1800, FRONT],
  surface: [1050, FRONT],          // where she comes up to sing, waterline at her waist
  whale: [720, FRONT + 40],        // the whale girl, a little nearer and to the left
  below: [1050, 1900],             // under the water, out of sight
  belowWhale: [720, 1950],
  shipDeck: onShip(520, 598),      // the prince on deck, ship where the place starts it
  shipHome: [SHIP_HOME, WATER],    // the ship's spot once the song has brought it in
  deckHome: onShip(520, 598, SHIP_HOME),
  enterLeft: [180, FRONT],
  enterRight: [3420, FRONT],
  sky: [1800, 360],
};

// a fog bank: a row of soft round glows, pale and see-through, drifting slowly so the picture never quite holds still.
// Each glow has no edge, so overlapping rows read as mist rather than as shapes.
const fog = (x, y, w, alpha, speed, r = 420) => {
  const n = Math.max(2, Math.round(w / (r * 0.8)));
  return Array.from({ length: n }, (_, i) => ({
    id: 'fog', glow: { r: r * (0.85 + 0.3 * ((i * 37) % 7) / 7), color: '#8f9cb8', blend: 'screen' },
    x: x - w / 2 + (i + 0.5) * (w / n), y: y + (((i * 53) % 5) - 2) * r * 0.08, alpha,
    drift: { speed, from: -1600, to: 5200 },
  }));
};

export const set = {
  name: '起雾的海面',
  size: [W, H],
  sky: [[0, '#1a2033'], [420, '#262e45'], [HORIZON - 40, '#46526c'], [HORIZON + 200, '#2c3a57'], [H, '#1d2944']],
  marks,
  layers: [
    // a few stars, and the moon behind the fog
    place(0.15, [
      { el: 'el-stars-night', x: 520, y: 300, w: 320, alpha: 0.5 }, { el: 'el-stars-night', x: 2350, y: 190, w: 280, flip: true, alpha: 0.5 },
      { el: 'el-twinkle', x: 1650, y: 420, w: 39, anchor: [0.5, 0.5], pulse: { amp: 0.22, speed: 1.6, phase: 2 } },
      { el: 'el-twinkle', x: 3000, y: 160, w: 42, anchor: [0.5, 0.5], pulse: { amp: 0.2, speed: 2.4, phase: 1 } },
    ]),
    place(0.3, [
      { el: 'el-moon', id: 'moon', x: 1050, y: 330, w: 300, anchor: [0.5, 0.5] },
      { el: 'el-island-far', x: 380, y: HORIZON + 8, w: 1100 },
      { el: 'el-sea-night-far', x: 1800, y: HORIZON - 30, w: 4400, anchor: [0.5, 0] },
      { el: 'el-moon-path', id: 'moonPath', x: 1050, y: HORIZON + 6, w: 260, anchor: [0.5, 0], alpha: 0.9 },
      ...fog(600, HORIZON + 120, 2600, 0.85, 5), ...fog(2900, HORIZON + 90, 2400, 0.8, 4),
      ...fog(1700, 520, 2200, 0.55, 3),
    ]),
    place(0.6, [
      { el: 'el-sea-night-mid', x: 1800, y: 960, w: 4400, anchor: [0.5, 0], bob: calm(0.4) },
      ...fog(300, 1020, 2300, 0.7, 7), ...fog(2500, 1000, 2600, 0.75, 6),
    ]),
    // the ship and the sea she rides on
    { depth: 1, items: [
      { el: 'el-ship', id: 'ship', x: SHIP.x, y: WATER, w: SHIP.w, anchor: [0.5, 742 / 860], bob: { amp: 8, speed: 0.7, phase: 1 }, sway: { amp: 1.6, speed: 0.5 } },
      ...fog(SHIP.x, 760, 1900, 0.32, 4, 380),
      { el: 'el-sea-night-main', x: 1800, y: WATER - 80, w: 4400, anchor: [0.5, 0], bob: calm(1) },
      { el: 'el-moon-path', id: 'moonPath', x: 1050, y: WATER - 10, w: 760, anchor: [0.5, 0], alpha: 0.9, bob: calm(1) },
      ...fog(3300, 1150, 2400, 0.55, 9), ...fog(400, 1180, 2000, 0.5, 8),
    ] },
    { actors: true, depth: 1 },
    // the nearest swell in front of the cast; a thin low fog over it, below the faces
    place(1.1, [
      { el: 'el-sea-night-near', x: 1800, y: FRONT - 70, w: 4800, anchor: [0.5, 0], bob: { amp: 9, speed: 0.7, phase: 2 } },
      { el: 'el-moon-path', id: 'moonPath', x: 1050, y: FRONT - 10, w: 1100, anchor: [0.5, 0], alpha: 0.75, bob: { amp: 9, speed: 0.7, phase: 2 } },
      ...fog(2400, FRONT + 160, 2600, 0.35, 12), ...fog(-200, FRONT + 190, 2200, 0.3, 10),
    ]),
  ],
};
