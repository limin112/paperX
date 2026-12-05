// 强盗的营地 (《冰雪女王》) — the robbers' camp at night, deep in a pine forest. On the left a
// ruined tower with an arched doorway (ruinDoor); by it barrels of loot and a perch of sleepy wood
// pigeons; in the middle a big campfire with a pot on a tripod, sparks rising; the robbers'
// washing strung from the tower to a pine; sacks of loot; on the right a post with a rope where
// the reindeer is tied (the reindeer is a cast member: stand him just right of `tether`).
// Dark and cosy rather than frightening: warm firelight, a moon, an owl.
// Items are written where they should appear with the camera at the middle of the set;
// place() moves them into their layer's own coordinates so the parallax works out.
const W = 3800, H = 2000, FLOOR = 1760;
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
const TOP = [0.5, 0], MID = [0.5, 0.5];

// the perch: laths at these heights (drawing 780 x 700 placed 620 wide)
const PERCH = { x: 1500, y: FLOOR - 30, w: 620 }, pk = PERCH.w / 780;
const lath1 = PERCH.y - (700 - 206) * pk, lath2 = PERCH.y - (700 - 426) * pk;
const pigeon = (x, y, i, flip) => ({ el: 'el-pigeon', x, y, w: 135, flip, bob: { amp: 2.5, speed: 1.2 + (i % 3) * 0.3, phase: i * 1.7 } });

const marks = {
  enterLeft: [-250, FLOOR],
  ruinDoor: [700, FLOOR],         // in the tower's doorway
  perch: [1500, FLOOR + 20],      // under the pigeons' perch
  fire: [2000, FLOOR + 40],       // the campfire itself: stand beside it, about 350 either side
  centre: [2520, FLOOR + 20],
  tether: [3200, FLOOR],          // the post; the reindeer stands just to its right
  enterRight: [4050, FLOOR],
};

export const set = {
  name: '强盗的营地',
  size: [W, H],
  sky: [[0, '#111829'], [800, '#1c2843'], [1500, '#283753'], [H, '#2a3246']],
  marks,
  layers: [
    // moon and stars
    place(0.08, [
      { el: 'el-moon', x: 3080, y: 300, w: 300, anchor: MID },
      { el: 'el-stars', x: 450, y: 170, w: 220, anchor: MID }, { el: 'el-stars', x: 1500, y: 110, w: 190, anchor: MID, flip: true },
      { el: 'el-stars', x: 2350, y: 220, w: 200, anchor: MID }, { el: 'el-stars', x: 3550, y: 620, w: 180, anchor: MID, flip: true },
      { el: 'el-twinkle', x: 1000, y: 120, w: 46, anchor: MID, flash: { speed: 2.1, min: 0.4 } },
      { el: 'el-twinkle', x: 2700, y: 90, w: 40, anchor: MID, flash: { speed: 1.7, min: 0.4, phase: 2 } },
      { el: 'el-twinkle', x: 1900, y: 380, w: 36, anchor: MID, flash: { speed: 2.5, min: 0.35, phase: 4 } },
    ]),
    // the forest far off
    place(0.3, [
      { el: 'el-pines-far', x: 1300, y: 1450, w: 2800 },
      { el: 'el-pines-far', x: 3700, y: 1470, w: 2800, flip: true },
    ]),
    // a broken castle wall among the trees
    place(0.5, [
      { el: 'el-pine-dark-2', x: 1900, y: 1560, w: 440, alpha: 0.75 },
      { el: 'el-ruin-wall', x: 2700, y: 1580, w: 1500 },
      { el: 'el-pine-dark', x: 3600, y: 1560, w: 460, alpha: 0.75 },
    ]),
    // nearer pines
    place(0.75, [
      { el: 'el-pine-dark', x: 1280, y: 1660, w: 560 },
      { el: 'el-pine-dark-2', x: 3420, y: 1660, w: 600 },
    ]),
    // the camp
    { depth: 1, items: [
      { glow: { r: (2000) / 2, color: '#ffb060' }, alpha: 0.55, x: 2000, y: 1480, pulse: { amp: 0.03, speed: 2.3, even: true } },
      { el: 'el-forest-floor', x: 2000, y: 1560, w: 2000, anchor: TOP },
      { el: 'el-forest-floor', x: 50, y: 1560, w: 2000, anchor: TOP, flip: true },
      { el: 'el-forest-floor', x: 3950, y: 1560, w: 2000, anchor: TOP, flip: true },
      { el: 'el-pine-dark', x: 2480, y: FLOOR - 90, w: 620 },
      { el: 'el-ruin-tower', x: 700, y: FLOOR + 30, w: 1300 },
      { el: 'el-owl', x: 1110, y: 520, w: 130, bob: { amp: 2, speed: 0.9 } },
      { el: 'el-rag-line', x: 1790, y: 700, w: 1300, anchor: TOP, sway: { amp: 0.3, speed: 0.6 } },
      { el: 'el-pigeon-perch', x: PERCH.x, y: PERCH.y, w: PERCH.w },
      pigeon(PERCH.x - 210, lath1, 0), pigeon(PERCH.x - 40, lath1 + 4, 1, true), pigeon(PERCH.x + 170, lath1 + 2, 2),
      pigeon(PERCH.x - 150, lath2 + 2, 3, true), pigeon(PERCH.x + 60, lath2, 4), pigeon(PERCH.x + 220, lath2 + 4, 5, true),
      { el: 'el-loot-barrels', x: 1160, y: FLOOR + 10, w: 440 },
      { el: 'el-loot-sacks', x: 2860, y: FLOOR - 30, w: 500 },
      { el: 'el-tether-post', x: 3200, y: FLOOR + 20, w: 230 },
      { el: 'el-campfire', x: 2000, y: FLOOR + 50, w: 540 },
      { el: 'el-campfire-flame-2', x: 1990, y: FLOOR - 10, w: 320, flip: true, pulse: { amp: 0.05, speed: 3.1 }, flash: { speed: 4.3, min: 0.8 } },
      { el: 'el-camp-pot', x: 2000, y: FLOOR + 40, w: 470 },
      { el: 'el-campfire-flame', x: 2010, y: FLOOR - 4, w: 230, pulse: { amp: 0.06, speed: 3.7, phase: 1 }, flash: { speed: 5.1, min: 0.85, phase: 2 } },
      { el: 'el-sparks', x: 2000, y: 1500, w: 220, rise: { height: 520, speed: 0.35 } },
      { el: 'el-sparks-2', x: 1960, y: 1520, w: 200, rise: { height: 600, speed: 0.28, phase: 0.5 } },
    ] },
    { actors: true, depth: 1 },
    // near: dark bushes in the corners
    place(1.2, [
      { el: 'el-bush-night', x: 60, y: 2110, w: 760, sway: { amp: 0.8, speed: 0.6 } },
      { el: 'el-bush-night', x: 3760, y: 2120, w: 820, flip: true, sway: { amp: 0.8, speed: 0.5, phase: 1 } },
    ]),
  ],
};
