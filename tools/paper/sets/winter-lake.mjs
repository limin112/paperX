// 结冰的湖：干净的蓝白雪岸，中央冰面有清楚裂纹，落雪很轻。
const W = 3800, H = 2000;
const CX = W / 2, CY = H / 2;
const at = (depth, items) => ({
  depth,
  items: items.map((it) => {
    const dx = CX * (1 - depth), dy = CY * (1 - depth);
    return { ...it, x: it.x - dx, y: it.y - dy, ...(it.drift ? { drift: { ...it.drift, from: it.drift.from - dx, to: it.drift.to - dx } } : {}) };
  }),
});
const FLOOR = 1560;
export const set = {
  name: '结冰的湖',
  size: [W, H],
  sky: [[0, '#839caf'], [520, '#a8bfcc'], [1150, '#ccd9dd'], [2000, '#e4e9e6']],
  marks: {
    enterLeft: [380, FLOOR],
    snowBank: [840, FLOOR],
    iceEdge: [1110, FLOOR],
    iceCentre: [1900, FLOOR],
    farBank: [3040, FLOOR],
    enterRight: [3560, FLOOR],
  },
  layers: [
    at(0.55, [
      { el: 'el-cloud', x: 900, y: 330, w: 620, alpha: 0.62, drift: { speed: 11, from: -500, to: 4200 } },
      { el: 'el-cloud', x: 2680, y: 440, w: 520, alpha: 0.55, drift: { speed: 8, from: -500, to: 4200 } },
    ]),
    at(0.72, [
      { el: 'el-ridge-far', x: -1850, y: 1320, w: 2800, alpha: 0.55 },
      { el: 'el-ridge-far', x: 950, y: 1320, w: 2800, alpha: 0.55 },
      { el: 'el-ridge-far', x: 3750, y: 1320, w: 2800, alpha: 0.55 },
      { el: 'el-snowfall', x: 260, y: 120, w: 330, alpha: 0.5, drift: { speed: 16, from: -600, to: 4200 }, res: 0.6 },
      { el: 'el-snowfall', x: 780, y: 420, w: 240, alpha: 0.42, drift: { speed: 12, from: -600, to: 4200 }, res: 0.6 },
      { el: 'el-snowfall', x: 1320, y: 60, w: 280, alpha: 0.46, drift: { speed: 18, from: -600, to: 4200 }, res: 0.6 },
      { el: 'el-snowfall', x: 1900, y: 350, w: 220, alpha: 0.4, drift: { speed: 14, from: -600, to: 4200 }, res: 0.6 },
      { el: 'el-snowfall', x: 2460, y: 120, w: 300, alpha: 0.48, drift: { speed: 16, from: -600, to: 4200 }, res: 0.6 },
      { el: 'el-snowfall', x: 3020, y: 440, w: 250, alpha: 0.42, drift: { speed: 12, from: -600, to: 4200 }, res: 0.6 },
      { el: 'el-snowfall', x: 3540, y: 180, w: 320, alpha: 0.5, drift: { speed: 18, from: -600, to: 4200 }, res: 0.6 },
    ]),
    at(0.96, [
      { el: 'el-winter-ice', x: 1900, y: FLOOR, w: 2400, anchor: [0.5, 0] },
    ]),
    at(1, [
      { el: 'el-winter-bank', x: 250, y: FLOOR, w: 1500, anchor: [0.5, 0] },
      { el: 'el-winter-bank', x: 3550, y: FLOOR, w: 1500, anchor: [0.5, 0] },
      { el: 'el-winter-snow-drift', x: 760, y: FLOOR + 40, w: 700, alpha: 0.96 },
      { el: 'el-winter-snow-drift', x: 3080, y: FLOOR + 40, w: 700, flip: true, alpha: 0.96 },
    ]),
    { actors: true, depth: 1 },
    at(1.2, [
      { el: 'el-winter-snow-drift', x: 40, y: 2080, w: 1000 },
      { el: 'el-winter-snow-drift', x: 3780, y: 2080, w: 1000, flip: true },
    ]),
  ],
};
