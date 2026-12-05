// 雪夜的港口：雪街直接接入石阶与夜海。全部使用库中现成元素。
const W = 3600, H = 2000;
const place = (depth, items) => ({
  depth,
  items: items.map((it) => ({
    ...it,
    x: it.x - (1 - depth) * W / 2,
    y: it.y - (1 - depth) * H / 2,
    ...(it.drift ? { drift: { ...it.drift, from: it.drift.from - (1 - depth) * W / 2, to: it.drift.to - (1 - depth) * W / 2 } } : {}),
  })),
});
const snow = (el, tw, th, speed, angle, alpha) => {
  const nx = Math.ceil((W + 2 * tw) / tw), ny = Math.ceil((H + 2 * th) / th);
  const from = -tw, fromY = -th, to = from + nx * tw, toY = fromY + ny * th;
  const out = [];
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) out.push({ el, x: from + (i + 0.5) * tw, y: fromY + (j + 0.5) * th, w: tw, anchor: [0.5, 0.5], alpha, drift: { speed, angle, from, to, fromY, toY } });
  return out;
};
const calm = (phase) => ({ amp: 7, speed: 0.65, phase });

export const set = {
  name: '雪夜的港口',
  size: [W, H],
  sky: [[0, '#10162c'], [480, '#1b2442'], [960, '#314269'], [1300, '#24365c'], [H, '#172640']],
  marks: {
    harbourView: [1820, 1170],
    steps: [1560, 1570],
    water: [2180, 1820],
    exchange: [1870, 1380],
    pearlRest: [1870, 1580],
    matchLight: [1600, 1440],
    lamp: [1050, 1690],
    ship: [2900, 1290],
    enterLeft: [-250, 1690],
    enterRight: [3850, 1690],
    sky: [2250, 220],
  },
  layers: [
    place(0.12, [
      { el: 'el-moon', x: 2270, y: 250, w: 300, anchor: [0.5, 0.5] },
      { el: 'el-stars-night', x: 600, y: 260, w: 330, anchor: [0.5, 0.5] },
      { el: 'el-stars-night', x: 1500, y: 160, w: 260, anchor: [0.5, 0.5], flip: true },
      { el: 'el-stars-night', x: 3150, y: 310, w: 320, anchor: [0.5, 0.5] },
      { el: 'el-twinkle', x: 1050, y: 140, w: 46, anchor: [0.5, 0.5], flash: { speed: 1.8, min: 0.45 } },
      { el: 'el-twinkle', x: 2770, y: 430, w: 38, anchor: [0.5, 0.5], flash: { speed: 2.2, min: 0.4, phase: 2 } },
    ]),
    place(0.32, [
      { el: 'el-snowy-skyline', x: 650, y: 1010, w: 2300, alpha: 0.8 },
      { el: 'el-island-far', x: 3200, y: 1050, w: 850, flip: true, alpha: 0.8 },
      { el: 'el-sea-night-far', x: 1800, y: 1020, w: 4400, anchor: [0.5, 0] },
      { el: 'el-moon-path', x: 2270, y: 1024, w: 240, anchor: [0.5, 0], alpha: 0.8 },
    ]),
    place(0.58, [
      { el: 'el-snowy-row', x: 500, y: 1630, w: 1700, alpha: 0.75 },
      { el: 'el-sea-night-mid', x: 1800, y: 1190, w: 4400, anchor: [0.5, 0], bob: calm(0.5) },
      { el: 'el-moon-path', x: 2270, y: 1195, w: 400, anchor: [0.5, 0], bob: calm(0.5) },
    ]),
    { depth: 1, items: [
      { el: 'el-snowy-house-feast', x: 240, y: 1690, w: 940 },
      { el: 'el-snowy-house-step', x: 1040, y: 1690, w: 800 },
      { el: 'el-snowy-corner', x: 1370, y: 1690, w: 260, flip: true },
      { el: 'el-snowy-street', x: 650, y: 1640, w: 2000, anchor: [0.5, 0] },
      { el: 'el-snowy-drift-long', x: 1260, y: 1680, w: 1100 },
      { el: 'el-palace-stairs', x: 1740, y: 1980, w: 1120 },
      { el: 'el-snowy-cap', x: 1740, y: 1360, w: 580, alpha: 0.9 },
      { el: 'el-snowy-drift', x: 1510, y: 1910, w: 390 },
      { el: 'el-street-lamp-glow', x: 1110, y: 1040, w: 760, anchor: [0.5, 0.5], alpha: 0.45, pulse: { amp: 0.03, speed: 1.1, even: true } },
      { el: 'el-street-lamp', x: 1110, y: 1770, w: 320 },
      { el: 'el-street-light-pool', x: 1110, y: 1740, w: 900, alpha: 0.65 },
      { el: 'el-pearl-clam', id: 'pearl', x: 1870, y: 1580, w: 280, pulse: { amp: 0.035, speed: 1.3, even: true } },
      { el: 'el-sea-night-main', x: 1750, y: 1620, w: 4400, anchor: [0, 0], bob: calm(1.2) },
      { el: 'el-moon-path', x: 2270, y: 1625, w: 700, anchor: [0.5, 0], alpha: 0.85, bob: calm(1.2) },
    ] },
    // 小雪花在角色后面，不遮挡眼睛。
    place(0.95, snow('el-snowy-curtain', 1600, 1200, 42, 78, 0.55)),
    { actors: true, depth: 1 },
    // 火柴的实体火苗：站在身体正前方、双手的高度。
    { depth: 1.05, items: [
      { el: 'el-vision-fire-small', id: 'match-fire', x: 1600, y: 1480, w: 90, anchor: [0.5, 1] },
    ] },
    // 最前的一道浪：挡住水中角色的下半身，只露腰以上。
    place(1.12, [
      { el: 'el-sea-night-near', x: 1940, y: 1560, w: 4800, anchor: [0, 0], bob: { amp: 9, speed: 0.7, phase: 2 } },
      { el: 'el-moon-path', x: 2270, y: 1565, w: 980, anchor: [0.5, 0], alpha: 0.75, bob: { amp: 9, speed: 0.7, phase: 2 } },
    ]),
  ],
};
