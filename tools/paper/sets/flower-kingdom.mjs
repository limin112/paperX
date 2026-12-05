// 南方花之国：明亮的天空、层层花丘、巨型花与透明蝶翼。
// 主花保留完整花心，花拱门和花瓣小径通向花王子；近景花叶只框住两侧。
import { C } from '../kit.mjs';

const W = 3800, H = 2100, CX = W / 2, CY = H / 2;
const at = (depth, items) => ({
  depth,
  items: items.map((it) => {
    const dx = CX * (1 - depth), dy = CY * (1 - depth);
    return { ...it, x: it.x - dx, y: it.y - dy };
  }),
});
const GROUND = 1740;

export const set = {
  name: '南方花之国',
  size: [W, H],
  sky: [[0, C.sky], [700, C.cream], [1350, C.goldPale], [2100, C.sage]],
  marks: {
    enterLeft: [-180, GROUND],
    petalPath: [640, GROUND],         // 落花铺成的小路
    flowerHeart: [1600, 1250],       // 主巨花的空花心
    centre: [2260, GROUND],          // 花径中央
    flowerArch: [2940, GROUND],      // 花拱门正前方
    princeView: [3500, GROUND],
    enterRight: [3980, GROUND],
  },
  layers: [
    at(0.48, [
      { el: 'el-cloud-wisp', x: 560, y: 300, w: 420, alpha: 0.65 },
      { el: 'el-cloud', x: 2640, y: 220, w: 380, alpha: 0.55 },
      { el: 'el-sun-plain', x: 3270, y: 300, w: 250, alpha: 0.7 },
    ]),
    at(0.64, [
      { el: 'el-thumb-flower-hills', x: 1000, y: 1450, w: 2500 },
      { el: 'el-thumb-flower-hills', x: 3100, y: 1450, w: 2500 },
      { el: 'el-thumb-butterfly-wings', x: 2440, y: 760, w: 380, alpha: 0.6, bob: { amp: 26, speed: 0.5 } },
      { el: 'el-thumb-butterfly-wings', x: 880, y: 920, w: 260, alpha: 0.45, bob: { amp: 20, speed: 0.42, phase: 2 } },
    ]),
    at(0.8, [
      { el: 'el-thumb-giant-flower', x: 420, y: 1600, w: 620, alpha: 0.9 },
      { el: 'el-thumb-giant-flower', x: 3420, y: 1600, w: 680, alpha: 0.9, flip: true },
      { el: 'el-thumb-flower-stem', x: 970, y: 1670, w: 380 },
      { el: 'el-thumb-flower-arch', x: 2940, y: 1680, w: 940 },
      { el: 'el-thumb-pollen', x: 2080, y: 1060, w: 180, alpha: 0.65, bob: { amp: 30, speed: 0.6 } },
    ]),
    at(1, [
      { el: 'el-thumb-petal-path', x: 1900, y: 1830, w: 3900 },
      { el: 'el-thumb-giant-flower', x: 1600, y: 1770, w: 900 },
      { el: 'el-thumb-giant-flower', x: 3660, y: 1760, w: 650, flip: true },
      { el: 'el-thumb-flower-stem', x: 2550, y: 1760, w: 360, flip: true },
      { el: 'el-thumb-pollen', x: 1260, y: 1310, w: 170, alpha: 0.75, bob: { amp: 34, speed: 0.45 } },
      { el: 'el-thumb-pollen', x: 2090, y: 1420, w: 150, alpha: 0.6, bob: { amp: 28, speed: 0.38, phase: 0.5 } },
    ]),
    { actors: true, depth: 1 },
    at(1.18, [
      // the drawing is a bottom-right corner piece: mirror it for the left corner
      { el: 'el-thumb-flower-near', x: -80, y: 2220, w: 1380, anchor: [0, 1], flip: true },
      { el: 'el-thumb-flower-near', x: 3880, y: 2220, w: 1380, anchor: [1, 1] },
      { el: 'el-thumb-butterfly-wings', x: 3300, y: 560, w: 440, alpha: 0.42, bob: { amp: 34, speed: 0.45, phase: 1.5 } },
    ]),
  ],
};
