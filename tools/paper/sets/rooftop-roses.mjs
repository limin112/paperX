// 屋顶上的玫瑰花箱 (《冰雪女王》 opening) — a summer day high over the old town. Two attic roofs
// lean so close that their gutters almost touch; between the two dormer windows a wooden box of
// roses sits across the gutters, its stems climbing into an arch, with a little stool on each side
// where Gerda and Kai sit. Everybody stands on the lead ledge along the gutters (FLOOR).
// Items are written where they should appear with the camera at the middle of the set;
// place() moves them into their layer's own coordinates so the parallax works out.
const W = 3600, H = 2000, LEDGE = 1720, FLOOR = 1785;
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
const TOP = [0.5, 0];

const marks = {
  enterLeft: [-250, FLOOR],
  windowLeft: [1000, FLOOR],     // under the dormer window in the red roof
  stoolLeft: [1380, FLOOR],      // the left stool; its seat is ~120 above the floor
  roseBox: [1800, FLOOR],        // in front of the rose box
  centre: [1800, FLOOR],
  stoolRight: [2220, FLOOR],     // the right stool; seat ~120 above the floor
  windowRight: [2600, FLOOR],    // under the other dormer window (the slate roof)
  enterRight: [3850, FLOOR],
};

export const set = {
  name: '屋顶上的玫瑰花箱',
  size: [W, H],
  sky: [[0, '#86bfe4'], [700, '#a9d3ec'], [1300, '#d4ebf2'], [H, '#f3ecd6']],
  marks,
  layers: [
    // the sun and summer clouds
    place(0.08, [
      { el: 'el-sun', x: 520, y: 230, w: 320, anchor: [0.5, 0.5], pulse: { amp: 0.015, speed: 0.8, even: true } },
      { el: 'el-cloud', x: 1500, y: 260, w: 520, anchor: [0.5, 0.5], drift: { speed: 9, from: -500, to: 4100 } },
      { el: 'el-cloud-wisp', x: 2600, y: 150, w: 620, anchor: [0.5, 0.5], alpha: 0.9, drift: { speed: 6, from: -500, to: 4100 } },
      { el: 'el-cloud', x: 3300, y: 420, w: 400, anchor: [0.5, 0.5], flip: true, drift: { speed: 11, from: -500, to: 4100 } },
    ]),
    // the far town in the haze, swallows over it
    place(0.25, [
      { el: 'el-town-roofs-far', x: 1100, y: 1120, w: 2600 },
      { el: 'el-town-roofs-far', x: 3300, y: 1150, w: 2600, flip: true },
      { el: 'el-swallows', x: 1800, y: 380, w: 260, anchor: [0.5, 0.5], drift: { speed: 70, from: -400, to: 4000 }, bob: { amp: 20, speed: 1.1 } },
    ]),
    // nearer roofs and chimneys
    place(0.55, [
      { el: 'el-town-roofs-mid', x: 800, y: 1640, w: 2400 },
      { el: 'el-town-roofs-mid', x: 2900, y: 1660, w: 2400, flip: true },
    ]),
    // the two attic roofs, the ledge, the rose box and the stools
    { depth: 1, items: [
      { el: 'el-attic-roof-red', x: 900, y: LEDGE + 50, w: 1800 },
      { el: 'el-attic-roof-slate', x: 2700, y: LEDGE + 50, w: 1800 },
      { el: 'el-gutter-ledge', x: 1000, y: LEDGE, w: 2000, anchor: TOP },
      { el: 'el-gutter-ledge', x: 2900, y: LEDGE, w: 2000, anchor: TOP, flip: true },
      { el: 'el-rose-arch', x: 1800, y: FLOOR - 120, w: 760, sway: { amp: 0.6, speed: 0.5 } },
      { el: 'el-rose-box', x: 1800, y: FLOOR + 20, w: 600 },
      { el: 'el-stool', x: 1380, y: FLOOR + 10, w: 260 },
      { el: 'el-stool', x: 2220, y: FLOOR + 10, w: 260, flip: true },
      { el: 'el-butterfly', x: 1700, y: 1150, w: 80, anchor: [0.5, 0.5], drift: { speed: 30, from: 1300, to: 2400 }, bob: { amp: 40, speed: 2.1 } },
    ] },
    { actors: true, depth: 1 },
    // near: pots of geraniums on the ledge corners, a butterfly passing close
    place(1.2, [
      { el: 'el-geranium-pot', x: 120, y: 2080, w: 360 },
      { el: 'el-geranium-pot', x: 3480, y: 2090, w: 400, flip: true },
      { el: 'el-butterfly', x: 600, y: 900, w: 110, anchor: [0.5, 0.5], flip: true, drift: { speed: 45, from: -300, to: 4300 }, bob: { amp: 60, speed: 1.6, phase: 1 } },
    ]),
  ],
};
