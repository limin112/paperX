// 鼹鼠的温暖地道：土色拱顶、悬垂根须和柔和暖光。
// 右侧角落铺着干草燕巢，燕子可以卧下；中央与巢前都留出救援站位。
import { C } from '../kit.mjs';

const W = 3600, H = 2000, CX = W / 2, CY = H / 2;
const at = (depth, items) => ({
  depth,
  items: items.map((it) => {
    const dx = CX * (1 - depth), dy = CY * (1 - depth);
    return { ...it, x: it.x - dx, y: it.y - dy };
  }),
});
const FLOOR = 1680;

export const set = {
  name: '鼹鼠的温暖地道',
  size: [W, H],
  sky: [[0, C.woodDeep], [650, C.wood], [1500, C.tan], [2000, C.woodPale]],
  marks: {
    enterLeft: [-180, FLOOR],
    rootDoor: [560, FLOOR],          // 入口根须旁
    centre: [1450, FLOOR],          // 完整、温暖的地道中央
    rescue: [1850, FLOOR],          // 靠近燕巢的空地
    swallowCorner: [2300, 1480],    // 巢内，可卧下
    nestView: [2650, FLOOR],
    enterRight: [3780, FLOOR],
  },
  layers: [
    at(0.58, [
      { el: 'el-thumb-tunnel-wall', x: 1800, y: -100, w: 3300, anchor: [0.5, 0] },
    ]),
    at(0.78, [
      { el: 'el-glow-warm', x: 2740, y: 1110, w: 1450, anchor: [0.5, 0.5], alpha: 0.42, pulse: { amp: 0.04, speed: 0.7, even: true }, res: 0.4 },
      { el: 'el-thumb-hanging-roots', x: 520, y: -40, w: 450, anchor: [0.5, 0] },
      { el: 'el-thumb-hanging-roots', x: 1180, y: -60, w: 330, anchor: [0.5, 0], flip: true },
      { el: 'el-thumb-hanging-roots', x: 2150, y: -80, w: 390, anchor: [0.5, 0] },
      { el: 'el-thumb-hanging-roots', x: 3310, y: -40, w: 400, anchor: [0.5, 0], flip: true },
    ]),
    at(1, [
      { el: 'el-thumb-tunnel-floor', x: 1800, y: 1780, w: 3800 },
      { el: 'el-thumb-moss-mat', x: 880, y: 1730, w: 560, alpha: 0.85 },
      { el: 'el-thumb-moss-mat', x: 2260, y: 1640, w: 920 },
      { el: 'el-thumb-swallow-nest', x: 2300, y: 1580, w: 700 },
    ]),
    { actors: true, depth: 1 },
    at(1.18, [
      { el: 'el-thumb-roots-near', x: 160, y: -70, w: 1450, anchor: [0, 0] },
      { el: 'el-thumb-roots-near', x: 3440, y: -70, w: 1450, anchor: [1, 0], flip: true },
      { el: 'el-thumb-earth-near', x: -60, y: 2030, w: 1350, anchor: [0, 1] },
      { el: 'el-thumb-earth-near', x: 3660, y: 2030, w: 1350, anchor: [1, 1], flip: true },
    ]),
  ],
};
