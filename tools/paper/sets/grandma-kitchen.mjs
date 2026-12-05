// 除夕夜，奶奶的小厨房。全部道具取自现有元素库。
const W = 4000, H = 2200;
const TOP = [0.5, 0];
const place = (depth, items) => ({ depth, items: items.map((it) => ({ ...it, x: it.x - (1 - depth) * (W / 2), y: it.y - (1 - depth) * (H / 2) })) });

export const set = {
  name: '奶奶的小厨房',
  size: [W, H],
  sky: [[0, '#352c3e'], [1000, '#654137'], [2200, '#8b5b3d']],
  marks: {
    kitchen: [2250, 1480],
    hearth: [650, 1800],
    grandmother: [1570, 1810],
    girl: [1950, 1810],
    tableSide: [2450, 1810],
    dish: [2900, 1480],
    window: [3370, 1320],
    enterLeft: [-250, 1810],
    enterRight: [4300, 1810],
    gooseFloor: [3300, 1810],
  },
  layers: [
    place(0.6, [
      { el: 'el-window-night', x: 3370, y: 1320, w: 720, res: 0.7 },
      { el: 'el-snowfall', x: 3370, y: 800, w: 620, anchor: [0.5, 0.5], alpha: 0.75, drift: { speed: 35, from: 2950, to: 3790 }, res: 0.5 },
      { glow: { r: 700, color: '#efaa61' }, x: 900, y: 1200, alpha: 0.25 },
    ]),
    place(0.82, [
      { el: 'el-hearth-surround', x: 720, y: 1820, w: 2750, res: 0.65 },
      { el: 'el-hearth-clock', x: 720, y: 710, w: 300, res: 0.8 },
      { el: 'el-hut-beam', x: 50, y: 1800, w: 180, anchor: TOP, res: 0.5 },
      { el: 'el-hut-beam', x: 3950, y: 1800, w: 180, anchor: TOP, flip: true, res: 0.5 },
    ]),
    { depth: 1, items: [
      { el: 'el-hearth-floor', x: 2000, y: 1900, w: 4400, res: 0.6 },
      { el: 'el-hearth-grate', x: 720, y: 1700, w: 900, res: 0.7 },
      { el: 'el-hearth-sparks', x: 720, y: 1000, w: 260, drift: { speed: -55, from: 1200, to: 650 }, alpha: 0.8 },
      { el: 'el-vision-logs', x: 80, y: 1830, w: 380, res: 0.8 },
      { el: 'el-vision-table', x: 2900, y: 1810, w: 1140, sy: 0.6, res: 0.85 },
      { el: 'el-vision-kettle', x: 3410, y: 1543, w: 140, res: 0.9 },
      { el: 'el-vision-steam', x: 3410, y: 1403, w: 100, alpha: 0.55, bob: { amp: 12, speed: 0.7 } },
      { el: 'el-vision-candle', x: 2625, y: 1445, w: 42, pulse: { amp: 0.06, speed: 3 } },
      { el: 'el-vision-candle', x: 3085, y: 1445, w: 42, pulse: { amp: 0.06, speed: 2.7, phase: 1 } },
      { el: 'el-hearth-armchair', x: 4250, y: 1980, w: 900, flip: true, res: 0.6 },
    ] },
    { actors: true, depth: 1 },
    // 烤鹅在演员前面，下桌后完整走在地板上，不穿桌布。
    { depth: 1.02, items: [
      { glow: { r: 480, color: '#ffae55' }, x: 720, y: 1430, alpha: 0.5 },
      { el: 'el-hearth-fire', x: 720, y: 1630, w: 720, pulse: { amp: 0.035, speed: 2.4 }, res: 0.7 },
      { el: 'el-vision-fire', x: 720, y: 1600, w: 520, pulse: { amp: 0.04, speed: 3 }, res: 0.8 },
      { el: 'el-vision-goose', id: 'goose', x: 2900, y: 1533, w: 300, res: 0.9, sway: { amp: 3, speed: 7 }, bob: { amp: 26, speed: 9 } },
    ] },
  ],
};
