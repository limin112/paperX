// 火炉 (坚定的锡兵): the fireplace in the same house as the toy room (the same wallpaper, warm in the
// firelight), seen at toy height from the floor. A tiled surround with a brass-rimmed opening, an
// iron fire basket with logs, flames, sparks and a warm glow; on the mantel a clock, two candles,
// a china dog and a vase of flowers; on the floor the fire irons, a log basket and a braided rug.
// Elements: tools/paper/elements/toys.mjs (el-hearth-*), palace.mjs (candlestick, flame, glow).
// Note: the fire is drawn behind the cast, so a figure at `hearth` stands in front of the flames.
// Far layers are written where they should look with the camera at the middle of the set;
// place() moves them into their own layer's coordinates.

const W = 3800, H = 2200;
const place = (depth, items) => ({
  depth,
  items: items.map((it) => ({
    ...it,
    x: it.x - (1 - depth) * (W / 2), y: it.y - (1 - depth) * (H / 2),
    ...(it.drift ? { drift: { ...it.drift, from: it.drift.from - (1 - depth) * (W / 2), to: it.drift.to - (1 - depth) * (W / 2) } } : {}),
  })),
});
const TOP = [0.5, 0];
const FX = 1900;              // the middle of the fireplace
const BASE = 2000;            // the foot of the surround, where the floor begins
const MANTEL = BASE - 1480 + 100; // the top of the mantel shelf (580)
const OPEN_BOTTOM = BASE - 60;    // the floor of the firebox (1900)
const LOGS = OPEN_BOTTOM - 370;   // the top of the logs on the grate (1530)
const STONE = 1992;           // the top of the raised hearth stone
const FLOOR = 2140;

// a candle on the mantel with its flame and glow; x is the candlestick's middle
const candle = (x, phase) => {
  const w = 150, k = w / 140, top = MANTEL - 300 * k, fy = top + 52 * k;
  return [
    { el: 'el-candlestick', x, y: MANTEL + 2, w },
    { glow: { r: (360) / 2, color: '#ffd76a' }, alpha: 0.5, x, y: fy - 40, pulse: { amp: 0.04, speed: 2.3, phase, even: true }, flash: { speed: 3.1, min: 0.75, phase } },
    { el: 'el-flame', x, y: fy, w: 56, pulse: { amp: 0.07, speed: 5.3, phase }, flash: { speed: 6.7, min: 0.85, phase } },
  ];
};
const flame = (x, w, speed, phase) => ({ el: 'el-flame', x, y: LOGS + 30, w, pulse: { amp: 0.1, speed, phase }, flash: { speed: speed * 1.3, min: 0.75, phase } });
const sparks = (x, phase, speed = 0.45) => ({ el: 'el-hearth-sparks', x, y: LOGS - 40, w: 150, rise: { height: 380, speed, phase } });


export const set = {
  name: '火炉',
  size: [W, H],
  sky: '#c9806a',
  marks: {
    enterLeft: [-200, FLOOR],
    tools: [880, FLOOR],                // beside the fire irons
    rug: [1450, FLOOR + 20],            // on the braided rug
    hearthFront: [FX, STONE + 6],       // on the hearth stone, right in front of the fire
    hearth: [FX, LOGS - 110],           // in the fire, standing on the logs (cast layer 'inFire')
    mantel: [2300, MANTEL + 2],         // up on the mantelpiece, between the clock and a candle
    centre: [2750, FLOOR + 10],
    enterRight: [W + 200, FLOOR],
  },
  layers: [
    // the wall: the toy room's wallpaper, warm in the firelight
    place(0.85, [
      { el: 'el-toyroom-wall-warm', x: 700, y: -300, w: 2400, anchor: TOP, res: 0.5 },
      { el: 'el-toyroom-wall-warm', x: 3100, y: -300, w: 2400, anchor: TOP, res: 0.5 },
      { glow: { r: (3600) / 2, color: '#ffb766' }, alpha: 0.3, x: FX, y: 1300, pulse: { amp: 0.02, speed: 1.1, even: true }, flash: { speed: 2.1, min: 0.8 } },
    ]),
    // the fireplace, the floor, the fire
    { depth: 1, items: [
      { el: 'el-hearth-floor', x: W / 2, y: BASE - 10, w: 4400, anchor: TOP, res: 0.5 },
      { el: 'el-hearth-surround', x: FX, y: BASE, w: 2800, res: 0.7 },
      { glow: { r: (1100) / 2, color: '#ffb766' }, alpha: 0.33, x: FX, y: LOGS - 60, pulse: { amp: 0.04, speed: 1.7, even: true }, flash: { speed: 2.9, min: 0.75 } },
      { el: 'el-hearth-fire', x: FX, y: LOGS + 110, w: 700, pulse: { amp: 0.05, speed: 3.1 }, flash: { speed: 4.3, min: 0.85 } },
    ] },
    // whoever is IN the fire (the soldier, the dancer) stands here: behind the grate and the front flames
    { actors: true, name: 'inFire', depth: 1 },
    { depth: 1, items: [
      { el: 'el-hearth-fire', x: FX + 20, y: LOGS + 90, w: 360, alpha: 0.85, pulse: { amp: 0.06, speed: 3.6, phase: 0.7 }, flash: { speed: 4.9, min: 0.8, phase: 0.5 } },
      { el: 'el-hearth-fire', x: FX - 200, y: LOGS + 90, w: 380, flip: true, pulse: { amp: 0.08, speed: 3.9, phase: 1 }, flash: { speed: 5.1, min: 0.8, phase: 1 } },
      { el: 'el-hearth-fire', x: FX + 230, y: LOGS + 90, w: 420, pulse: { amp: 0.07, speed: 3.5, phase: 2 }, flash: { speed: 4.7, min: 0.8, phase: 2 } },
      sparks(FX - 120, 0), sparks(FX + 90, 0.35, 0.5), sparks(FX + 10, 0.7, 0.4),
      { el: 'el-hearth-grate', x: FX, y: OPEN_BOTTOM, w: 1000 },
      flame(FX - 260, 70, 5.7, 0.4), flame(FX + 300, 60, 6.3, 1.7),
      { el: 'el-hearth-stone', x: FX, y: STONE - 20, w: 2300, anchor: TOP },
      // on the mantel
      { el: 'el-hearth-dog', x: 880, y: MANTEL + 4, w: 260 },
      ...candle(1420, 0.3),
      { el: 'el-hearth-clock', x: FX, y: MANTEL + 4, w: 380 },
      ...candle(2700, 1.9),
      { el: 'el-hearth-vase', x: 3080, y: MANTEL + 4, w: 220 },
      // on the floor
      { el: 'el-hearth-tools', x: 560, y: FLOOR - 40, w: 470 },
      { el: 'el-hearth-logs', x: 3330, y: FLOOR - 20, w: 600 },
      { el: 'el-hearth-rug', x: 1650, y: 2330, w: 2000 },
    ] },
    { actors: true, depth: 1 },
    // near: the arm of a big armchair in the left corner
    place(1.2, [
      { el: 'el-hearth-armchair', x: -220, y: 2440, w: 1100, res: 0.5 },
    ]),
  ],
};
