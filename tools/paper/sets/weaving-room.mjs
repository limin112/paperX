// 织布房 — the room the emperor gave the two swindlers. Two looms with their warp threads strung
// and not a thread of cloth on them (the joke), a work table, shelves of spools, a heap and a
// sack of the gold thread they kept for themselves, candles burning late into the night.
// Same kingdom as the great hall: plum plaster, dark timbers, gold. Elements: elements/palace.mjs.

const W = 3800, H = 2000, FLOOR = 1820;
// Positions below are where a thing should appear when the camera is at the middle of the set.
const CX = W / 2, CY = H / 2;
const at = (depth, items) => ({
  depth,
  items: items.map((it) => {
    const dx = CX * (1 - depth), dy = CY * (1 - depth);
    return { ...it, x: it.x - dx, y: it.y - dy, ...(it.drift ? { drift: { ...it.drift, from: it.drift.from - dx, to: it.drift.to - dx } } : {}) };
  }),
});
// a candle flame with its glow: (x, y) is the flame's foot
const flicker = (x, y, w, phase) => [
  { glow: { r: (w * 6) / 2, color: '#ffd76a' }, alpha: 0.5, x, y: y - w * 0.6, pulse: { amp: 0.04, speed: 2.3, phase, even: true }, flash: { speed: 3.1, min: 0.75, phase } },
  { el: 'el-flame', x, y, w, pulse: { amp: 0.07, speed: 5.3, phase }, flash: { speed: 6.7, min: 0.85, phase } },
];

const LOOM_L = 1150, LOOM_R = 2450, MID = 1800;
const CANDELABRA = FLOOR - 50;          // where the floor candelabra stands
const TABLE_TOP = FLOOR - 40 - 500 + 160;

export const set = {
  name: '织布房',
  size: [W, H],
  sky: '#a8768a',
  marks: {
    enterLeft: [-150, FLOOR],
    door: [370, FLOOR],
    loomLeft: [LOOM_L, FLOOR],   // in front of the left loom
    centre: [MID, FLOOR],
    loomRight: [LOOM_R, FLOOR],  // in front of the right loom
    table: [3200, FLOOR],        // by the work table and the gold
    enterRight: [3950, FLOOR],
  },
  layers: [
    // the walls: plaster and timber, the door, a night window, a shelf of spools
    at(0.85, [
      { el: 'el-workshop-wall', x: 800, y: -100, w: 2400, anchor: [0.5, 0], res: 0.55 },
      { el: 'el-workshop-wall', x: 3200, y: -100, w: 2400, anchor: [0.5, 0], res: 0.55 },
      { el: 'el-door-plank', x: 370, y: 1660, w: 600 },
      { el: 'el-window-workshop', x: MID, y: 1010, w: 560 },
      { el: 'el-banner-plum', x: 2950, y: 90, w: 260, anchor: [0.5, 0], sway: { amp: 0.3, speed: 0.4 } },
      { el: 'el-spool-shelf', x: 3420, y: 1180, w: 620 },
      { el: 'el-spool-shelf', x: 1000, y: 680, w: 480 },
    ]),
    // dyed skeins drying on a line under the beam
    at(0.9, [
      { el: 'el-skein-line', x: 2380, y: 40, w: 1000, anchor: [0.5, 0], sway: { amp: 0.3, speed: 0.5 } },
    ]),
    // the candelabra between the looms, the work table and its candle
    at(0.95, [
      ...flicker(MID, CANDELABRA - 860 + 56, 64, 0),
      ...flicker(MID - 130, CANDELABRA - 860 + 146, 60, 1.1),
      ...flicker(MID + 130, CANDELABRA - 860 + 146, 60, 2.3),
      { el: 'el-candelabra', x: MID, y: CANDELABRA, w: 400 },
      { el: 'el-work-table', x: 3330, y: FLOOR - 40, w: 1000 },
      { el: 'el-candlestick', x: 3560, y: TABLE_TOP + 4, w: 140 },
      ...flicker(3560, TABLE_TOP + 4 - 300 + 56, 64, 0.6),
    ]),
    // the floor, the two empty looms and their benches, the gold, a basket of yarn
    at(1, [
      { el: 'el-workshop-floor', x: 900, y: 1700, w: 2400, anchor: [0.5, 0], res: 0.55 },
      { el: 'el-workshop-floor', x: 2900, y: 1700, w: 2400, anchor: [0.5, 0], res: 0.55, flip: true },
      { el: 'el-loom-empty', x: LOOM_L, y: FLOOR - 20, w: 1000 },
      { el: 'el-loom-empty', x: LOOM_R, y: FLOOR - 20, w: 1000, flip: true },
      { el: 'el-loom-bench', x: LOOM_L + 40, y: FLOOR - 4, w: 480 },
      { el: 'el-loom-bench', x: LOOM_R - 40, y: FLOOR - 4, w: 480 },
      { el: 'el-yarn-basket', x: 720, y: FLOOR + 30, w: 320 },
      { el: 'el-gold-thread-pile', x: 3080, y: FLOOR + 40, w: 600 },
      { el: 'el-gold-sack', x: 3480, y: FLOOR + 50, w: 300 },
    ]),
    { actors: true, depth: 1 },
    // dark timber posts framing the picture
    at(1.2, [
      { el: 'el-beam-near', x: -150, y: -160, w: 520, anchor: [0, 0], res: 0.5 },
      { el: 'el-beam-near', x: W + 150, y: -160, w: 520, anchor: [0, 0], flip: true, res: 0.5 },
    ]),
  ],
};
