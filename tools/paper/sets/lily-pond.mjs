// 巨型睡莲池塘：镜头贴近水面，700 宽的叶片是可以站人的舞台。
// 远岸、波纹、浮叶、荷花与近景叶逐层推进；水位留给演员保持在同一水平面。
import { C } from '../kit.mjs';

const W = 3800, H = 2100, CX = W / 2, CY = H / 2;
const at = (depth, items) => ({
  depth,
  items: items.map((it) => {
    const dx = CX * (1 - depth), dy = CY * (1 - depth);
    return { ...it, x: it.x - dx, y: it.y - dy };
  }),
});
const WATER = 1630;

export const set = {
  name: '巨型睡莲池塘',
  size: [W, H],
  sky: [[0, C.sky], [650, C.tealPale], [1450, C.teal], [2100, C.tealDeep]],
  marks: {
    enterLeft: [-220, WATER - 30],
    leftLily: [1020, WATER],       // 700 宽浮叶的完整叶面
    centre: [1900, WATER],        // 主浮叶，叶片缺口留在右后方
    rightLily: [2860, WATER],
    lotusView: [3280, WATER],
    driftaway: [2460, WATER - 10], // 小叶梗断开后的水路
    enterRight: [4020, WATER - 30],
  },
  layers: [
    at(0.5, [
      { el: 'el-cloud', x: 600, y: 280, w: 430, alpha: 0.7 },
      { el: 'el-cloud', x: 2750, y: 210, w: 360, alpha: 0.6 },
      { el: 'el-sun-plain', x: 3140, y: 300, w: 230, alpha: 0.65 },
    ]),
    at(0.66, [
      { el: 'el-thumb-pond-bank', x: 900, y: 1510, w: 2500 },
      { el: 'el-thumb-pond-bank', x: 2950, y: 1510, w: 2500 },
    ]),
    at(0.78, [
      { el: 'el-thumb-pond-reeds', x: 330, y: 1540, w: 390 },
      { el: 'el-thumb-pond-reeds', x: 3480, y: 1540, w: 420, flip: true },
      { el: 'el-wave-far', x: 1900, y: 1530, w: 3200, alpha: 0.8 },
      { el: 'el-thumb-lily-pad', x: 730, y: 1570, w: 360, alpha: 0.8 },
      { el: 'el-thumb-lotus', x: 3230, y: 1590, w: 290, alpha: 0.85 },
    ]),
    at(0.9, [
      { el: 'el-wave-mid', x: 1900, y: 1710, w: 3700 },
      { el: 'el-thumb-water-ripple', x: 480, y: 1650, w: 440 },
      { el: 'el-thumb-water-ripple', x: 2440, y: 1680, w: 500 },
      { el: 'el-thumb-water-ripple', x: 3380, y: 1590, w: 380 },
      { el: 'el-fish-stripe', x: 760, y: 1510, w: 150, drift: { speed: 26, from: -300, to: 4100 } },
      { el: 'el-fish-stripe', x: 2460, y: 1560, w: 115, flip: true, alpha: 0.9, drift: { speed: -20, from: -300, to: 4100 } },
      { el: 'el-bubbles', x: 3560, y: 1510, w: 75, alpha: 0.65, bob: { amp: 16, speed: 0.6 } },
    ]),
    at(1, [
      { el: 'el-thumb-lily-pad', x: 1020, y: 1690, w: 700, bob: { amp: 9, speed: 0.55 } },
      { el: 'el-thumb-lily-pad', x: 1900, y: 1720, w: 700, bob: { amp: 10, speed: 0.5, phase: 1.2 } },
      { el: 'el-thumb-lily-pad', x: 2860, y: 1690, w: 700, flip: true, bob: { amp: 8, speed: 0.6, phase: 2.4 } },
      { el: 'el-thumb-lotus', x: 3280, y: 1700, w: 520 },
      { el: 'el-thumb-pond-reeds', x: 4040, y: 1770, w: 480, flip: true },
    ]),
    { actors: true, depth: 1 },
    at(1.18, [
      { el: 'el-thumb-water-ripple', x: 1460, y: 1890, w: 760, alpha: 0.65 },
      { el: 'el-thumb-pond-leaf-near', x: -120, y: 2180, w: 1250, anchor: [0, 1] },
      { el: 'el-thumb-pond-leaf-near', x: 3920, y: 2180, w: 1250, anchor: [1, 1], flip: true },
    ]),
  ],
};
