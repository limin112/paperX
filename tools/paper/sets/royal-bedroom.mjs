// 王宫卧室 — the bedroom where the pea princess spends her terrible night. One bed piled with
// twenty mattresses of every pattern, so tall a ladder leans against it; a tiny pea at the very
// bottom. Rose-and-cream striped walls, a night window with a crescent moon, a blue canopy,
// candles, a wardrobe, a rug. Elements: tools/paper/elements/palace.mjs.

const W = 4000, H = 2200, FLOOR = 1980;
// Positions below are where a thing should appear when the camera is at the middle of the set.
// A layer at depth d moves d times as fast as the camera, so its items are shifted to match.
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
  { glow: { r: (w * 5) / 2, color: '#ffd76a' }, alpha: 0.5, x, y: y - w * 0.6, pulse: { amp: 0.04, speed: 2.3, phase, even: true }, flash: { speed: 3.1, min: 0.75, phase } },
  { el: 'el-flame', x, y, w, pulse: { amp: 0.07, speed: 5.3, phase }, flash: { speed: 6.7, min: 0.85, phase } },
];

const BED = 1450;                  // the middle of the bed
const RAIL = FLOOR - 20 - 180;     // the bed's side rail, where the bottom mattress lies
const LADDER = 2054;

export const set = {
  name: '王宫卧室',
  size: [W, H],
  sky: '#f5ddd3',
  marks: {
    enterLeft: [-150, FLOOR],
    door: [430, FLOOR],
    bedSide: [880, FLOOR],                 // beside the head of the bed
    bedTop: [1500, RAIL + 6 - 1300 + 132], // on the top mattress (a character lies or sits here)
    ladderMid: [2067, FLOOR - 10 - 654],   // halfway up the ladder, feet on a rung
    ladderFoot: [2300, FLOOR],
    centre: [2860, FLOOR],
    window: [3060, FLOOR],
    enterRight: [4150, FLOOR],
  },
  layers: [
    // the walls: striped paper, a door, the night window, a little painting, a sconce
    at(0.88, [
      { el: 'el-bedroom-wall', x: 900, y: -100, w: 2400, anchor: [0.5, 0], res: 0.6 },
      { el: 'el-bedroom-wall', x: 3100, y: -100, w: 2400, anchor: [0.5, 0], res: 0.6 },
      { el: 'el-door-rose', x: 430, y: 1792, w: 600 },
      { el: 'el-portrait', x: 2420, y: 1040, w: 360 },
      { glow: { r: (900) / 2, color: '#fff1c8' }, alpha: 0.25, x: 3060, y: 780 },
      { el: 'el-window-night', x: 3060, y: 1330, w: 640 },
      { el: 'el-curtain-rose', x: 2770, y: 1560, w: 400, sway: { amp: 0.5, speed: 0.5 } },
      { el: 'el-curtain-rose', x: 3350, y: 1560, w: 400, flip: true, sway: { amp: 0.5, speed: 0.45, phase: 2 } },
    ]),
    // the canopy behind the bed, the wardrobe, the bedside table and its candle
    at(0.95, [
      { el: 'el-canopy', x: BED, y: 1860, w: 1300, res: 0.7 },
      { el: 'el-wardrobe', x: 3720, y: 1850, w: 700 },
      { el: 'el-nightstand', x: 2440, y: 1840, w: 380 },
      { el: 'el-candlestick', x: 2350, y: 1840 - 460 + 140 + 4, w: 140 },
      ...flicker(2350, 1840 - 460 + 140 + 4 - 300 + 56, 64, 0.8),
    ]),
    // the floor, the rug, the bed and its tower of mattresses, the ladder
    at(1, [
      { el: 'el-bedroom-floor', x: 900, y: 1740, w: 2400, anchor: [0.5, 0], res: 0.6 },
      { el: 'el-bedroom-floor', x: 3100, y: 1740, w: 2400, anchor: [0.5, 0], res: 0.6, flip: true },
      { el: 'el-rug-oval', x: 2800, y: FLOOR + 140, w: 1500 },
      { el: 'el-bed-base', x: BED, y: FLOOR - 20, w: 1000 },
      { el: 'el-mattress-stack', x: BED, y: RAIL + 6, w: 1100, sway: { amp: 0.25, speed: 0.55 } },
      { el: 'el-pea', x: BED - 372, y: RAIL + 10, w: 46 },
      { el: 'el-ladder-tall', x: LADDER, y: FLOOR - 10, w: 420 },
      { el: 'el-slippers', x: 2420, y: FLOOR + 30, w: 200 },
    ]),
    { actors: true, depth: 1 },
    // heavy curtains framing the picture
    at(1.2, [
      { el: 'el-drape-near-rose', x: -260, y: -160, w: 1000, anchor: [0, 0], res: 0.5, sway: { amp: 0.3, speed: 0.35 } },
      { el: 'el-drape-near-rose', x: W + 260, y: -160, w: 1000, anchor: [0, 0], flip: true, res: 0.5, sway: { amp: 0.3, speed: 0.3, phase: 1.5 } },
    ]),
  ],
};
