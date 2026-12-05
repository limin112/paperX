// 老婆婆的小屋：剖开的温暖内景，门、窗、木地板与暖炉都可入戏。
const W = 3600, H = 1900;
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
  name: '老婆婆的小屋',
  size: [W, H],
  sky: [[0, '#7d8f91'], [700, '#a6a58e'], [1500, '#c6ad82'], [1900, '#8c765d']],
  marks: {
    enterLeft: [430, FLOOR],
    doorway: [1600, FLOOR],
    window: [2150, FLOOR],
    centre: [1880, FLOOR],
    hearth: [2910, FLOOR],
    basket: [3350, FLOOR],
  },
  layers: [
    at(0.6, [
      { el: 'el-cloud', x: 600, y: 260, w: 500, alpha: 0.35, drift: { speed: 7, from: -400, to: 4000 } },
      { el: 'el-farm-hill', x: 400, y: 1330, w: 1600, alpha: 0.5 },
      { el: 'el-farm-hill', x: 3200, y: 1330, w: 1600, flip: true, alpha: 0.5 },
    ]),
    at(0.84, [
      { el: 'el-hut-cottage', x: 1800, y: FLOOR, w: 1600 },
      { el: 'el-glow-warm', x: 2860, y: 1260, w: 1300, anchor: [0.5, 0.5], alpha: 0.24, pulse: { amp: 0.025, speed: 0.7 }, res: 0.45 },
    ]),
    at(1, [
      { el: 'el-hut-interior-floor', x: 1800, y: FLOOR, w: 4200, anchor: [0.5, 0] },
      { el: 'el-hut-window', x: 2090, y: 1300, w: 440 },
      { el: 'el-hut-hearth', x: 2890, y: FLOOR, w: 720 },
      { el: 'el-hut-woodpile', x: 2470, y: FLOOR, w: 380 },
      { el: 'el-hut-basket', x: 3290, y: FLOOR, w: 260 },
    ]),
    { actors: true, depth: 1 },
    at(1.2, [
      { el: 'el-hut-beam', x: -40, y: -100, w: 220, anchor: [0, 0], alpha: 0.9, res: 0.6 },
      { el: 'el-hut-beam', x: 3640, y: -100, w: 220, anchor: [1, 0], flip: true, alpha: 0.9, res: 0.6 },
      { el: 'el-hut-interior-floor', x: 120, y: 2100, w: 900, anchor: [0.5, 0] },
      { el: 'el-hut-interior-floor', x: 3500, y: 2100, w: 900, anchor: [0.5, 0] },
    ]),
  ],
};
