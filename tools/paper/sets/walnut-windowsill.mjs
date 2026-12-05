// 窗台上的胡桃壳摇篮：温暖室内，远处是白昼窗景，窗台承托所有近景。
// 摇篮保持 500 单位宽；marks 都留在壳口、花心和窗台的空处。
import { C } from '../kit.mjs';

const W = 3600, H = 2000, CX = W / 2, CY = H / 2;
const at = (depth, items) => ({
  depth,
  items: items.map((it) => {
    const dx = CX * (1 - depth), dy = CY * (1 - depth);
    return { ...it, x: it.x - dx, y: it.y - dy };
  }),
});
const FLOOR = 1660;

export const set = {
  name: '胡桃壳窗台',
  size: [W, H],
  sky: [[0, C.sand], [700, C.cream], [1400, '#efdfbf'], [2000, C.goldPale]],
  marks: {
    enterLeft: [-180, FLOOR],
    cradle: [1410, 1620],       // 壳口内，脚落在软衬上
    birthFlower: [2180, FLOOR], // 出生花的空花心前
    centre: [2760, FLOOR],      // 窗台中央的完整空地
    windowView: [2940, FLOOR],
    enterRight: [3780, FLOOR],
  },
  layers: [
    at(0.58, [
      { el: 'el-thumb-window-day', x: 1640, y: 40, w: 1120, anchor: [0.5, 0] },
      { el: 'el-cloud', x: 680, y: 330, w: 420, alpha: 0.65 },
      { el: 'el-cloud', x: 2690, y: 250, w: 350, alpha: 0.55 },
    ]),
    at(0.82, [
      { el: 'el-thumb-curtain', x: 180, y: -80, w: 560, anchor: [0.5, 0] },
      { el: 'el-thumb-curtain', x: 3380, y: -80, w: 560, anchor: [0.5, 0], flip: true },
      { el: 'el-thumb-potted-sprout', x: 560, y: 1370, w: 390 },
      { el: 'el-thumb-potted-sprout', x: 3130, y: 1370, w: 330, flip: true },
    ]),
    at(1, [
      { el: 'el-thumb-sill', x: 1800, y: 1710, w: 3300 },
      { el: 'el-thumb-birth-flower', x: 2180, y: 1690, w: 650 },
      { el: 'el-thumb-walnut-cradle', x: 1410, y: 1680, w: 500 },
    ]),
    { actors: true, depth: 1 },
    at(1.16, [
      { el: 'el-thumb-curtain', x: -20, y: -40, w: 500, anchor: [0, 0] },
      { el: 'el-thumb-curtain', x: 3620, y: -40, w: 500, anchor: [1, 0], flip: true },
    ]),
  ],
};
