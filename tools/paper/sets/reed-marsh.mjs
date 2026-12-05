// 芦苇沼泽：远芦、浅水和近景高芦苇围出几块可以站立的草洲。
const W = 3800, H = 2000;
const CX = W / 2, CY = H / 2;
const at = (depth, items) => ({
  depth,
  items: items.map((it) => {
    const dx = CX * (1 - depth), dy = CY * (1 - depth);
    return { ...it, x: it.x - dx, y: it.y - dy, ...(it.drift ? { drift: { ...it.drift, from: it.drift.from - dx, to: it.drift.to - dx } } : {}) };
  }),
});
const FLOOR = 1710;
export const set = {
  name: '芦苇沼泽',
  size: [W, H],
  sky: [[0, '#aebfc4'], [620, '#c9d2c3'], [1250, '#ded9b8'], [2000, '#b6b78c']],
  marks: {
    enterLeft: [330, FLOOR],
    reedPass: [1010, FLOOR],
    centre: [1840, FLOOR],
    farBank: [2700, FLOOR],
    enterRight: [3530, FLOOR],
  },
  layers: [
    at(0.55, [
      { el: 'el-cloud', x: 850, y: 340, w: 580, alpha: 0.72, drift: { speed: 10, from: -500, to: 4200 } },
      { el: 'el-cloud', x: 2500, y: 470, w: 440, alpha: 0.58, drift: { speed: 8, from: -500, to: 4200 } },
    ]),
    at(0.72, [
      { el: 'el-ridge-far', x: -1800, y: 1340, w: 2600, alpha: 0.5 },
      { el: 'el-ridge-far', x: 800, y: 1340, w: 2600, alpha: 0.5 },
      { el: 'el-ridge-far', x: 3400, y: 1340, w: 2600, alpha: 0.5 },
      { el: 'el-marsh-ground', x: 1900, y: 1450, w: 4400, anchor: [0.5, 0], alpha: 0.72 },
    ]),
    at(0.86, [
      { el: 'el-marsh-reeds-far', x: 280, y: 1510, w: 820, alpha: 0.58, sway: { amp: 1, speed: 0.45 } },
      { el: 'el-marsh-reeds-far', x: 1080, y: 1530, w: 760, alpha: 0.5, sway: { amp: 1, speed: 0.5, phase: 1 } },
      { el: 'el-marsh-reeds-far', x: 2740, y: 1510, w: 780, flip: true, alpha: 0.52, sway: { amp: 1, speed: 0.48, phase: 2 } },
      { el: 'el-marsh-reeds-far', x: 3540, y: 1500, w: 840, alpha: 0.58, sway: { amp: 1, speed: 0.42, phase: 3 } },
    ]),
    at(1, [
      { el: 'el-marsh-ground', x: 800, y: FLOOR, w: 2600, anchor: [0.5, 0] },
      { el: 'el-marsh-ground', x: 3000, y: FLOOR, w: 2600, anchor: [0.5, 0] },
      { el: 'el-marsh-water', x: 1900, y: FLOOR + 90, w: 2900, alpha: 0.88 },
      { el: 'el-marsh-reeds', x: 670, y: FLOOR, w: 560, alpha: 0.94, sway: { amp: 1.3, speed: 0.55 } },
      { el: 'el-marsh-reeds', x: 3180, y: FLOOR, w: 570, flip: true, alpha: 0.94, sway: { amp: 1.2, speed: 0.5, phase: 2 } },
    ]),
    { actors: true, depth: 1 },
    // 900×1200 的元素以 w=900 放置，实际高 1200；只轻摆，不遮站位。
    at(1.2, [
      { el: 'el-marsh-reeds', x: 90, y: 2030, w: 900, sway: { amp: 1.2, speed: 0.4 } },
      { el: 'el-marsh-reeds', x: 3740, y: 2020, w: 900, flip: true, sway: { amp: 1.1, speed: 0.45, phase: 2 } },
    ]),
  ],
};
