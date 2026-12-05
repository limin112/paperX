// 养鸭场：暖色天空下的缓坡农场。鸭舍、水槽和木篱笆围出中央空地。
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
  name: '养鸭场',
  size: [W, H],
  sky: [[0, '#b8d5d5'], [520, '#d7dfc2'], [1100, '#eed9aa'], [1900, '#d9bd83']],
  marks: {
    enterLeft: [260, FLOOR],
    duckHouse: [2650, FLOOR],
    trough: [1920, FLOOR],
    centre: [1420, FLOOR],
    fence: [3260, FLOOR],
    enterRight: [3820, FLOOR],
  },
  layers: [
    at(0.55, [
      { el: 'el-sun', x: 2760, y: 330, w: 300, anchor: [0.5, 0.5], res: 0.7 },
      { el: 'el-cloud', x: 920, y: 360, w: 520, alpha: 0.85, drift: { speed: 12, from: -500, to: 3900 } },
      { el: 'el-cloud', x: 2250, y: 540, w: 380, alpha: 0.65, drift: { speed: 9, from: -500, to: 3900 } },
    ]),
    at(0.7, [
      { el: 'el-farm-hill', x: 700, y: 1260, w: 1900 },
      { el: 'el-farm-hill', x: 2600, y: 1230, w: 1800, flip: true },
    ]),
    at(0.86, [
      { el: 'el-farm-fence', x: 620, y: 1570, w: 620, alpha: 0.62 },
      { el: 'el-farm-fence', x: 1240, y: 1570, w: 620, alpha: 0.62 },
      { el: 'el-farm-fence', x: 1860, y: 1570, w: 620, alpha: 0.62 },
      { el: 'el-farm-fence', x: 2480, y: 1570, w: 620, alpha: 0.62 },
      { el: 'el-farm-fence', x: 3100, y: 1570, w: 620, alpha: 0.62 },
    ]),
    at(1, [
      { el: 'el-farm-ground', x: 850, y: FLOOR, w: 2500, anchor: [0.5, 0] },
      { el: 'el-farm-ground', x: 2750, y: FLOOR, w: 2500, anchor: [0.5, 0] },
      { el: 'el-farm-duck-house', x: 2700, y: FLOOR, w: 800 },
      { el: 'el-farm-trough', x: 1940, y: FLOOR, w: 470 },
      { el: 'el-farm-fence', x: 340, y: FLOOR, w: 600 },
      { el: 'el-farm-fence', x: 960, y: FLOOR, w: 600 },
      { el: 'el-farm-fence', x: 3360, y: FLOOR, w: 600, flip: true },
    ]),
    { actors: true, depth: 1 },
    at(1.2, [
      { el: 'el-farm-foreground', x: 360, y: 1740, w: 760, sway: { amp: 0.5, speed: 0.55 } },
      { el: 'el-farm-foreground', x: 3210, y: 1730, w: 820, flip: true, sway: { amp: 0.5, speed: 0.5, phase: 2 } },
      { el: 'el-farm-ground', x: 120, y: 2030, w: 900, anchor: [0.5, 0], alpha: 0.95 },
      { el: 'el-farm-ground', x: 3500, y: 2030, w: 900, anchor: [0.5, 0], alpha: 0.95 },
    ]),
  ],
};
