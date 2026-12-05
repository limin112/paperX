// 秋麦茬地与田鼠洞：金色远景、900 高的麦茬、留出收割小径与洞口。
// 近景麦束只围住画面两侧，中央和洞前保持可走动的空地。
import { C } from '../kit.mjs';

const W = 3800, H = 2000, CX = W / 2, CY = H / 2;
const at = (depth, items) => ({
  depth,
  items: items.map((it) => {
    const dx = CX * (1 - depth), dy = CY * (1 - depth);
    return { ...it, x: it.x - dx, y: it.y - dy };
  }),
});
const GROUND = 1690;

export const set = {
  name: '秋日麦茬地',
  size: [W, H],
  sky: [[0, C.sky], [700, C.sky], [1300, C.goldPale], [2000, C.sand]],
  marks: {
    enterLeft: [-180, GROUND],
    stubble: [560, GROUND],          // 高麦茬之间的小块空地
    centre: [1450, GROUND],          // 田埂与麦茬交界
    fieldPath: [2240, GROUND],       // 通向田鼠洞的小径
    mouseDoor: [2950, GROUND + 10],  // 洞前，不堵住黑色拱口
    wheatStack: [3520, GROUND],
    enterRight: [3980, GROUND],
  },
  layers: [
    at(0.48, [
      { el: 'el-cloud', x: 620, y: 260, w: 480, alpha: 0.8 },
      { el: 'el-cloud-wisp', x: 2700, y: 340, w: 430, alpha: 0.65 },
      { el: 'el-sun-plain', x: 3190, y: 280, w: 240, alpha: 0.75 },
      { el: 'el-thumb-fallen-leaf', x: 1180, y: 760, w: 130, alpha: 0.75, drift: { speed: 34, from: -300, to: 4100 }, bob: { amp: 28, speed: 0.7 } },
      { el: 'el-thumb-fallen-leaf', x: 2860, y: 980, w: 100, alpha: 0.65, drift: { speed: -26, from: -300, to: 4100 }, bob: { amp: 22, speed: 0.55, phase: 2 } },
    ]),
    at(0.64, [
      { el: 'el-thumb-field-far', x: 900, y: 1380, w: 2500 },
      { el: 'el-thumb-field-far', x: 3000, y: 1380, w: 2500 },
    ]),
    at(0.78, [
      { el: 'el-thumb-stubble-band', x: 700, y: 1640, w: 2100, alpha: 0.85 },
      { el: 'el-thumb-stubble-band', x: 2750, y: 1640, w: 2100, alpha: 0.85 },
    ]),
    at(0.9, [
      { el: 'el-thumb-wheat-stubble', x: 250, y: 1710, w: 350, alpha: 0.9 },
      { el: 'el-thumb-wheat-stubble', x: 1110, y: 1710, w: 330, alpha: 0.9, flip: true },
      { el: 'el-thumb-wheat-stubble', x: 2150, y: 1710, w: 340, alpha: 0.9 },
      { el: 'el-thumb-wheat-stubble', x: 3670, y: 1710, w: 360, alpha: 0.9, flip: true },
    ]),
    at(1, [
      { el: 'el-thumb-field-ground', x: 1900, y: 1770, w: 4000 },
      { el: 'el-thumb-wheat-stubble', x: 560, y: 1720, w: 380 },
      { el: 'el-thumb-wheat-stubble', x: 1780, y: 1720, w: 340, flip: true },
      { el: 'el-thumb-wheat-stubble', x: 2470, y: 1720, w: 350 },
      { el: 'el-thumb-mouse-hole', x: 2950, y: 1710, w: 780 },
      { el: 'el-thumb-wheat-bundle', x: 3520, y: 1720, w: 490 },
    ]),
    { actors: true, depth: 1 },
    at(1.16, [
      { el: 'el-thumb-field-near', x: -40, y: 2100, w: 1700, anchor: [0, 1] },
      { el: 'el-thumb-field-near', x: 3840, y: 2100, w: 1700, anchor: [1, 1], flip: true },
      { el: 'el-thumb-wheat-stubble', x: 3270, y: 1940, w: 300, alpha: 0.95 },
    ]),
  ],
};
