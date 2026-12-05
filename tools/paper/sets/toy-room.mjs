// 夜里的玩具房 (坚定的锡兵): the tabletop at night, seen at toy height. A paper castle with a
// looking-glass lake, wax swans and little paper trees (the paper dancer stands in its doorway),
// the snuff box the goblin pops out of, the box of tin soldiers, blocks, a drum, a ball and a top.
// Behind: wallpaper with sprigs as big as toys, a huge lamp, a stack of huge books, and the tall
// moonlit window whose sill the soldier later falls from. Elements: tools/paper/elements/toys.mjs.
// Far layers are written where they should look with the camera at the middle of the set;
// place() moves them into their own layer's coordinates.

const W = 4000, H = 2200;
const place = (depth, items) => ({
  depth,
  items: items.map((it) => ({
    ...it,
    x: it.x - (1 - depth) * (W / 2), y: it.y - (1 - depth) * (H / 2),
    ...(it.drift ? { drift: { ...it.drift, from: it.drift.from - (1 - depth) * (W / 2), to: it.drift.to - (1 - depth) * (W / 2) } } : {}),
  })),
});
const TOP = [0.5, 0];
const TABLE = 1680;           // the far edge of the tabletop
const FLOOR = 1800;           // where feet stand on the table
const SILL = 1240;            // the top of the window sill
const CASTLE = { x: 1700, base: 1795, w: 1400 }; // its doorway sill is 30 above its base
const SNUFF = 2620;
const WIN = 3150;


export const set = {
  name: '夜里的玩具房',
  size: [W, H],
  sky: '#3a3e69',
  marks: {
    enterLeft: [-200, FLOOR],
    soldierBox: [380, FLOOR + 10],        // in front of the box of tin soldiers
    castleDoor: [CASTLE.x, CASTLE.base - 30], // the dancer on one leg in the doorway
    centre: [2080, FLOOR + 10],
    snuffBox: [SNUFF, FLOOR - 4],          // the box's foot: the goblin springs up from here
    table: [3230, FLOOR + 10],            // open tabletop below the window
    windowSill: [3420, SILL + 6],          // on the sill, against the moonlit glass
    enterRight: [W + 200, FLOOR],
  },
  layers: [
    // the wall and the big window with the moon
    place(0.8, [
      { el: 'el-toyroom-wall', x: 1000, y: -260, w: 2400, anchor: TOP, res: 0.5 },
      { el: 'el-toyroom-wall', x: 3400, y: -260, w: 2400, anchor: TOP, res: 0.5 },
      { el: 'el-toyroom-window', x: WIN, y: SILL + 200, w: 1900, res: 0.6 },
      { glow: { r: (900) / 2, color: '#cfd8f2' }, alpha: 0.4, x: WIN + 420, y: 220, pulse: { amp: 0.03, speed: 0.6, even: true } },
      { el: 'el-twinkle', x: WIN - 620, y: 160, w: 60, anchor: [0.5, 0.5], flash: { speed: 1.3, min: 0.2 } },
      { el: 'el-twinkle', x: WIN + 80, y: 420, w: 44, anchor: [0.5, 0.5], flash: { speed: 1.7, min: 0.2, phase: 2 } },
      { el: 'el-twinkle', x: WIN + 780, y: 600, w: 50, anchor: [0.5, 0.5], flash: { speed: 1.1, min: 0.2, phase: 4 } },
    ]),
    // giant things at the back of the table: the lamp, the books; the curtain; the moonbeam
    place(0.88, [
      { el: 'el-giant-books', x: 250, y: TABLE + 30, w: 1500, res: 0.6 },
      { el: 'el-toyroom-curtain', x: 2150, y: -120, w: 620, anchor: TOP, res: 0.6, sway: { amp: 0.4, speed: 0.4 } },
      { el: 'el-giant-lamp', x: 2520, y: TABLE + 30, w: 1150, res: 0.6 },
      { el: 'el-toyroom-moonbeam', x: 2500, y: 120, w: 1500, anchor: TOP, alpha: 0.7, res: 0.4, pulse: { amp: 0.01, speed: 0.5, even: true } },
    ]),
    // the box of tin soldiers stands a little back on the table
    place(0.95, [
      { el: 'el-toy-soldier-box', x: 470, y: FLOOR - 30, w: 1100, res: 0.8 },
    ]),
    // the sill, the tabletop and everything standing on it
    { depth: 1, items: [
      { el: 'el-toyroom-sill', x: WIN, y: SILL - 40, w: 2400, anchor: TOP, res: 0.6 },
      { el: 'el-toyroom-table', x: W / 2, y: TABLE, w: 4400, anchor: TOP, res: 0.5 },
      { el: 'el-toyroom-moonpool', x: 2900, y: 1800, w: 1500, anchor: [0.5, 0.5], alpha: 0.6 },
      { el: 'el-toy-castle', x: CASTLE.x, y: CASTLE.base, w: CASTLE.w, res: 0.8 },
      { el: 'el-toy-tree-cone', x: 1110, y: 1790, w: 230 },
      { el: 'el-toy-tree-round', x: 2330, y: 1800, w: 250 },
      { el: 'el-toy-lake', x: 820, y: 1960, w: 920 },
      { el: 'el-toy-tree-round', x: 1300, y: 1950, w: 280 },
      { el: 'el-toy-swan', x: 700, y: 1880, w: 170, bob: { amp: 3, speed: 0.9 } },
      { el: 'el-toy-swan', x: 940, y: 1900, w: 140, flip: true, bob: { amp: 3, speed: 0.8, phase: 2 } },
      { el: 'el-toy-snuffbox', x: SNUFF, y: FLOOR, w: 400 },
      { el: 'el-toy-drum', x: 2960, y: FLOOR - 10, w: 330 },
      { el: 'el-toy-blocks', x: 3700, y: FLOOR, w: 500 },
      { el: 'el-toy-top', x: 3440, y: 1910, w: 230 },
      { el: 'el-toy-ball', x: 4020, y: 1830, w: 300 },
    ] },
    { actors: true, depth: 1 },
    // near: a giant pencil lying across the front, the curtain's edge on the right
    place(1.15, [
      { el: 'el-giant-pencil', x: 700, y: 2190, w: 1800, rot: -2, res: 0.7 },
      { el: 'el-toyroom-curtain', x: W + 300, y: -200, w: 760, anchor: TOP, flip: true, res: 0.5, sway: { amp: 0.3, speed: 0.35, phase: 1 } },
    ]),
  ],
};
