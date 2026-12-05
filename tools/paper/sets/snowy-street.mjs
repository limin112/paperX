// 雪夜的街角 — New Year's Eve, a snowy street corner at night (《卖火柴的小女孩》).
// Left: two tall houses, the second with a big warm window where a family sits at a roast.
// The middle: the nook where that house juts out past its neighbour; she sits there, and the
// bare wall beside her (visionWall) is where her visions light up. Right: a street lamp and the
// street running on, people far away, rooftops and stars. Snow falls over everything.
const W = 3600, H = 2000, BASE = 1650, FLOOR = 1790;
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
// falling snow: a grid of tiles, all moving together and wrapping round
function snow(el, tw, th, speed, angle, alpha) {
  const nx = Math.ceil((W + 2 * tw) / tw), ny = Math.ceil((H + 2 * th) / th);
  const from = -tw, fromY = -th, to = from + nx * tw, toY = fromY + ny * th;
  const out = [];
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) out.push({ el, x: from + (i + 0.5) * tw, y: fromY + (j + 0.5) * th, w: tw, anchor: [0.5, 0.5], alpha, drift: { speed, angle, from, to, fromY, toY } });
  return out;
}

const marks = {
  enterLeft: [-250, FLOOR],
  window: [1050, FLOOR],          // in front of the family's lit window, looking in
  corner: [1800, 1730],           // where she sits, in the nook beside the jutting wall (feet)
  visionWall: [2250, 1230],       // the middle of the bare wall where the visions light up (about 900 x 700 clear)
  centre: [1950, FLOOR],
  lamp: [3000, FLOOR],            // under the street lamp
  enterRight: [3850, FLOOR],
  sky: [2650, 230],               // open sky over the rooftops, for the falling star
};

export const set = {
  name: '雪夜的街角',
  size: [W, H],
  sky: [[0, '#141a33'], [500, '#1f2847'], [1100, '#2f3d63'], [H, '#2a3658']],
  marks,
  layers: [
    // stars and the moon
    place(0.1, [
      { el: 'el-moon-crescent', x: 3330, y: 250, w: 200, anchor: [0.5, 0.5], rot: -10 },
      { el: 'el-stars', x: 330, y: 95, w: 190, anchor: [0.5, 0.5] }, { el: 'el-stars', x: 1250, y: 90, w: 170, anchor: [0.5, 0.5], flip: true },
      { el: 'el-stars', x: 2200, y: 95, w: 180, anchor: [0.5, 0.5] }, { el: 'el-stars', x: 2950, y: 330, w: 220, anchor: [0.5, 0.5], flip: true },
      { el: 'el-stars', x: 3480, y: 520, w: 180, anchor: [0.5, 0.5] },
      { el: 'el-twinkle', x: 820, y: 90, w: 48, anchor: [0.5, 0.5], flash: { speed: 2.1, min: 0.45 } },
      { el: 'el-twinkle', x: 1750, y: 60, w: 40, anchor: [0.5, 0.5], flash: { speed: 1.7, min: 0.4, phase: 2 } },
      { el: 'el-twinkle', x: 2650, y: 130, w: 50, anchor: [0.5, 0.5], flash: { speed: 2.4, min: 0.4, phase: 4 } },
      { el: 'el-twinkle', x: 3150, y: 520, w: 44, anchor: [0.5, 0.5], flash: { speed: 1.9, min: 0.45, phase: 1 } },
    ]),
    // far rooftops
    place(0.3, [
      { el: 'el-snowy-skyline', x: 1300, y: 820, w: 2600 },
      { el: 'el-snowy-skyline', x: 3700, y: 820, w: 2600, flip: true },
    ]),
    // the street running on beyond the lamp: a row of houses, people walking far away
    place(0.6, [
      { el: 'el-snowy-row', x: 3650, y: 1640, w: 1750 },
      { el: 'el-snowy-drift-long', x: 3500, y: 1650, w: 1400, alpha: 0.9 },
      { el: 'el-snowy-folk', x: 3300, y: 1640, w: 300, drift: { speed: 22, from: 2800, to: 4500 } },
      { glow: { r: (500) / 2, color: '#ffd98a' }, alpha: 0.27, x: 3000, y: 1640 },
      { el: 'el-snowy-curtain', ...{ x: 3300, y: 900, w: 1600, anchor: [0.5, 0.5], alpha: 0.5 } },
    ]),
    // far snow, small flakes
    place(0.8, snow('el-snowy-curtain', 1600, 1200, 46, 78, 0.75)),
    // the houses, the nook, the pavement and the lamp
    { depth: 1, items: [
      { el: 'el-snowy-house-plain', x: 2420, y: BASE, w: 1440 },
      { el: 'el-street-shade', x: 1740, y: BASE - 60, w: 420, anchor: [0, 1], alpha: 0.9 },
      { el: 'el-snowy-corner', x: 1610, y: BASE, w: 260 },
      { el: 'el-snowy-house-step', x: 260, y: BASE, w: 800 },
      { el: 'el-snowy-house-feast', x: 1050, y: BASE, w: 940 },
      { glow: { r: (900) / 2, color: '#ffd98a' }, alpha: 0.35, x: 1040, y: 1230, flash: { speed: 1.3, min: 0.8 } },
      { el: 'el-snowy-drift', x: 1680, y: 1700, w: 420 },
      { el: 'el-snowy-drift', x: 3420, y: 1700, w: 360, flip: true },
      { el: 'el-snowy-street', x: 1000, y: BASE - 20, w: 2000, anchor: [0.5, 0] },
      { el: 'el-snowy-street', x: 3000, y: BASE - 20, w: 2000, anchor: [0.5, 0] },
      { glow: { r: (800) / 2, color: '#ffd98a' }, alpha: 0.36, x: 1050, y: 1700 },
      { glow: { r: (1000) / 2, color: '#ffd98a' }, alpha: 0.45, x: 3150, y: 1790, pulse: { amp: 0.02, speed: 1.1, even: true } },
      { glow: { r: (900) / 2, color: '#ffd98a' }, alpha: 0.5, x: 3150, y: 860, pulse: { amp: 0.025, speed: 1.4, even: true } },
      { el: 'el-street-lamp', x: 3150, y: 1810, w: 320 },
    ] },
    { actors: true, depth: 1 },
    // near: a snowy fence in shadow at the left, a heap of snow at the right, big flakes
    place(1.2, [
      { el: 'el-snowy-fence', x: 150, y: 2140, w: 760 },
      { el: 'el-snowy-drift', x: 3600, y: 2080, w: 700, flip: true },
      ...snow('el-snowy-curtain-big', 2000, 1500, 70, 76, 0.85),
    ]),
  ],
};
