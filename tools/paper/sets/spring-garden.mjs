// 春天的花园池塘：开花灌木围着中央平静水面，为未来的倒影留白。
const W = 3800, H = 2000;
const CX = W / 2, CY = H / 2;
const at = (depth, items) => ({
  depth,
  items: items.map((it) => {
    const dx = CX * (1 - depth), dy = CY * (1 - depth);
    return { ...it, x: it.x - dx, y: it.y - dy, ...(it.drift ? { drift: { ...it.drift, from: it.drift.from - dx, to: it.drift.to - dx } } : {}) };
  }),
});
const FLOOR = 1680;
export const set = {
  name: '春天的花园池塘',
  size: [W, H],
  sky: [[0, '#b7d7dc'], [550, '#d5e3d3'], [1150, '#eee5c5'], [2000, '#d6d7a7']],
  marks: {
    enterLeft: [330, FLOOR],
    blossom: [760, FLOOR],
    waterEdge: [1260, FLOOR - 180],
    reflection: [1900, FLOOR - 180],
    farBank: [2850, FLOOR],
    enterRight: [3560, FLOOR],
  },
  layers: [
    at(0.55, [
      { el: 'el-sun', x: 2900, y: 310, w: 280, anchor: [0.5, 0.5], res: 0.7 },
      { el: 'el-cloud', x: 900, y: 350, w: 520, alpha: 0.8, drift: { speed: 10, from: -500, to: 4200 } },
      { el: 'el-cloud', x: 2200, y: 480, w: 400, alpha: 0.65, drift: { speed: 8, from: -500, to: 4200 } },
    ]),
    at(0.72, [
      { el: 'el-farm-hill', x: 750, y: 1270, w: 1900, alpha: 0.82 },
      { el: 'el-farm-hill', x: 2900, y: 1260, w: 1900, flip: true, alpha: 0.82 },
      { el: 'el-garden-blossom', x: 420, y: 1530, w: 480, alpha: 0.7, sway: { amp: 0.7, speed: 0.5 } },
      { el: 'el-garden-blossom', x: 3340, y: 1530, w: 480, flip: true, alpha: 0.7, sway: { amp: 0.7, speed: 0.55, phase: 2 } },
    ]),
    at(1, [
      { el: 'el-garden-bank', x: 800, y: FLOOR, w: 2700, anchor: [0.5, 0] },
      { el: 'el-garden-bank', x: 3000, y: FLOOR, w: 2700, anchor: [0.5, 0] },
      { el: 'el-garden-pond', x: 1900, y: FLOOR - 180, w: 1400, anchor: [0.5, 0] },
      { el: 'el-garden-lily', x: 2570, y: 1810, w: 240, bob: { amp: 4, speed: 0.45 } },
      { el: 'el-garden-lily', x: 2310, y: 1890, w: 180, flip: true, bob: { amp: 3, speed: 0.4, phase: 2 } },
      { el: 'el-garden-blossom', x: 690, y: FLOOR, w: 580, sway: { amp: 0.8, speed: 0.55 } },
      { el: 'el-garden-blossom', x: 3190, y: FLOOR, w: 600, flip: true, sway: { amp: 0.8, speed: 0.5, phase: 2 } },
    ]),
    { actors: true, depth: 1 },
    at(1.2, [
      { el: 'el-garden-blossom', x: 80, y: 2080, w: 650, sway: { amp: 0.9, speed: 0.45 } },
      { el: 'el-garden-blossom', x: 3740, y: 2080, w: 650, flip: true, sway: { amp: 0.9, speed: 0.5, phase: 1.5 } },
    ]),
  ],
};
