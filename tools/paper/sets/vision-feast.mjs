// 幻象：烤鹅和圣诞树 — the second and third matches: a laid table with a roast goose (a knife and
// a fork stuck in its back, as in the tale) and a tall Christmas tree full of candles and little
// pictures. A warm glowing picture with soft edges and a clear (transparent) sky, made to be laid
// over the snowy street's wall (visionWall). The goose is its own element, so a scene can walk it.
import { TABLE, TREE } from '../elements/street.mjs';

const W = 1200, H = 900;
const T = { x: 440, y: 830, w: 560 }, tk = T.w / TABLE.w;                  // the table
const R = { x: 930, y: 820, w: 470 }, rk = R.w / TREE.w;                   // the tree
const onTable = ([x, y]) => [T.x + (x - TABLE.w / 2) * tk, T.y - (TABLE.h - y) * tk];
const onTree = ([x, y]) => [R.x + (x - TREE.w / 2) * rk, R.y - (TREE.h - y) * rk];
const dish = onTable(TABLE.dish);
const flame = ([x, y], i, k) => ({ el: 'el-vision-candle', x, y, w: 70 * k * 1.1, anchor: [0.5, 0.9], pulse: { amp: 0.09, speed: 5 + (i % 4) * 1.3, phase: i * 1.7 }, flash: { speed: 7 + (i % 3), min: 0.75, phase: i } });

export const set = {
  name: '幻象：烤鹅和圣诞树',
  size: [W, H],
  sky: 'rgba(0,0,0,0)',
  marks: {
    centre: [600, 850],
    goose: dish.map(Math.round),   // where the goose sits on its dish
    table: [T.x, 860],
    tree: [R.x, 850],
  },
  layers: [
    { depth: 1, items: [
      { el: 'el-vision-glow', x: W / 2, y: H / 2, w: W, anchor: [0.5, 0.5], flash: { speed: 1.1, min: 0.9 } },
      { glow: { r: (820) / 2, color: '#ffd98a' }, alpha: 0.25, x: R.x, y: R.y - 340, flash: { speed: 2.3, min: 0.75 } },
      { el: 'el-vision-tree', x: R.x, y: R.y, w: R.w },
      ...TREE.candles.map((c, i) => flame(onTree(c), i, rk)),
      { el: 'el-vision-presents', x: R.x + 10, y: R.y + 30, w: 280 },
      { el: 'el-vision-table', x: T.x, y: T.y, w: T.w },
      ...TABLE.candles.map((c, i) => flame(onTable(c), i + 20, tk)),
      { el: 'el-vision-goose', x: dish[0], y: dish[1] + 6, w: 290, anchor: [0.5, 0.88] },
      { el: 'el-vision-steam', x: dish[0] - 20, y: dish[1] - 120, w: 80, alpha: 0.8, rise: { height: 60, speed: 0.3 } },
    ] },
    { actors: true, depth: 1 },
  ],
};
