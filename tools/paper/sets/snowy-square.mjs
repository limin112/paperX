// 下雪的广场 (《冰雪女王》) — a winter day in the town square, snow coming down. Houses round the
// square, a fountain frozen mid-splash in the middle, a gingerbread stall and a snowman on the
// left, children's sleds lying about (Kai's red one is its own item, id 'kaiSled', so a scene can
// tie it on and pull it away), and on the right the Snow Queen's big white sleigh (id 'sleigh')
// waiting at sleighStart; it sweeps out to sleighEnd past the left edge. Leave it out of a copy
// of this set for the square before she comes.
// Items are written where they should appear with the camera at the middle of the set;
// place() moves them into their layer's own coordinates so the parallax works out.
const W = 3800, H = 2000, FLOOR = 1790;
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
// falling snow: a grid of tiles moving together and wrapping round
function snow(el, tw, th, speed, angle, alpha) {
  const nx = Math.ceil((W + 2 * tw) / tw), ny = Math.ceil((H + 2 * th) / th);
  const from = -tw, fromY = -th, to = from + nx * tw, toY = fromY + ny * th;
  const out = [];
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) out.push({ el, x: from + (i + 0.5) * tw, y: fromY + (j + 0.5) * th, w: tw, anchor: [0.5, 0.5], alpha, drift: { speed, angle, from, to, fromY, toY } });
  return out;
}
const TOP = [0.5, 0];

const marks = {
  enterLeft: [-250, FLOOR],
  stall: [560, FLOOR],            // in front of the gingerbread stall
  kaiSled: [1250, FLOOR],         // Kai's red sled lies here (its rope points left)
  centre: [1900, FLOOR + 20],     // open snow in front of the frozen fountain
  sleighStart: [3250, FLOOR],     // where the big sleigh stands / sweeps in (its centre)
  sleighEnd: [-900, FLOOR],       // where it sweeps out, past the left edge
  enterRight: [4050, FLOOR],
};

export const set = {
  name: '下雪的广场',
  size: [W, H],
  sky: [[0, '#7a92b4'], [700, '#9db1cb'], [1300, '#c3cfdf'], [H, '#d9e1ec']],
  marks,
  layers: [
    // a low winter sky
    place(0.08, [
      { el: 'el-cloud-wisp', x: 700, y: 260, w: 900, anchor: [0.5, 0.5], alpha: 0.55, drift: { speed: 6, from: -800, to: 4600 } },
      { el: 'el-cloud-wisp', x: 2700, y: 160, w: 1100, anchor: [0.5, 0.5], alpha: 0.45, flip: true, drift: { speed: 5, from: -800, to: 4600 } },
    ]),
    // the far town under snow
    place(0.3, [
      { el: 'el-snow-town-far', x: 1200, y: 1300, w: 2600 },
      { el: 'el-snow-town-far', x: 3500, y: 1320, w: 2600, flip: true },
      ...snow('el-snowy-curtain', 1600, 1200, 30, 80, 0.5),
    ]),
    // the houses round the square
    place(0.6, [
      { el: 'el-square-houses', x: 1500, y: 1540, w: 3200 },
      { el: 'el-square-houses', x: 4800, y: 1540, w: 3200 },
      { el: 'el-snowy-drift-long', x: 900, y: 1560, w: 1600, alpha: 0.95 },
      { el: 'el-snowy-drift-long', x: 2700, y: 1560, w: 1600, alpha: 0.95 },
    ]),
    // the stall and the snowman on the near side of the houses
    place(0.85, [
      { el: 'el-market-stall', x: 520, y: 1640, w: 680 },
      { el: 'el-snowman', x: 960, y: 1660, w: 250 },
      ...snow('el-snowy-curtain', 1600, 1200, 46, 78, 0.75),
    ]),
    // the square: snow underfoot, the frozen fountain, a lamp, sleds and the sleigh
    { depth: 1, items: [
      { el: 'el-square-ground', x: 1000, y: 1520, w: 2000, anchor: TOP },
      { el: 'el-square-ground', x: 2950, y: 1520, w: 2000, anchor: TOP, flip: true },
      { el: 'el-snowy-drift', x: 1560, y: 1690, w: 420 },
      { el: 'el-frozen-fountain', x: 1900, y: 1700, w: 760 },
      { el: 'el-snowy-drift', x: 2260, y: 1700, w: 380, flip: true },
      { el: 'el-street-lamp', x: 2520, y: 1720, w: 290 },
      { el: 'el-sled-green', x: 620, y: 1850, w: 420, flip: true },
      { id: 'kaiSled', el: 'el-sled-red', x: 1250, y: FLOOR + 30, w: 450 },
      { el: 'el-frost-trail', x: 3600, y: 1560, w: 500, anchor: [0.5, 0.5], flash: { speed: 1.6, min: 0.3 } },
      { id: 'sleigh', el: 'el-snow-sleigh', x: 3250, y: FLOOR + 40, w: 1100 },
    ] },
    { actors: true, depth: 1 },
    // near: a bare tree on the left, a heap of snow on the right, big flakes
    place(1.2, [
      { el: 'el-bare-tree-snow', x: 60, y: 2160, w: 1100, sway: { amp: 0.4, speed: 0.4 } },
      { el: 'el-snowy-drift', x: 3700, y: 2110, w: 760, flip: true },
      ...snow('el-snowy-curtain-big', 2000, 1500, 70, 76, 0.85),
    ]),
  ],
};
