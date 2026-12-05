// 篝火舞会：夜里林间的一片空地，正中一堆比人还高的篝火，火星往上飘，天上放烟花。
// 两个角色层：back 在火后面（后排），默认层在火前面（前排），大家看上去是围着火站成一圈。
const W = 3800, H = 2000, FX = 1900;
const BACK = 1610, FIRE = 1720, FRONT = 1840;
const at = (depth, items) => ({
  depth,
  items: items.map((it) => {
    const dx = (W / 2) * (1 - depth), dy = (H / 2) * (1 - depth);
    return { ...it, x: it.x - dx, y: it.y - dy };
  }),
});
const MID = [0.5, 0.5], TOP = [0.5, 0];
const burst = (id, el, x, y, w, phase) => ({ id, el, x, y, w, anchor: MID, pulse: { amp: 0.09, speed: 1.2, phase } });

export const set = {
  name: '篝火舞会',
  size: [W, H],
  sky: [[0, '#0b1229'], [600, '#16213f'], [1200, '#2a3456'], [H, '#2b2a3c']],
  marks: {
    fire: [FX, FIRE],
    backRow: [FX, BACK],
    frontRow: [FX, FRONT],
    centre: [FX, FRONT],
    sky: [FX, 520],
    enterLeft: [-260, FRONT],
    enterRight: [W + 260, FRONT],
  },
  layers: [
    at(0.08, [
      { el: 'el-stars-night', x: 420, y: 260, w: 380 },
      { el: 'el-stars-night', x: 1200, y: 160, w: 320, flip: true },
      { el: 'el-stars-night', x: 2050, y: 230, w: 360 },
      { el: 'el-stars-night', x: 2850, y: 150, w: 330, flip: true },
      { el: 'el-stars-night', x: 3500, y: 300, w: 300 },
      { el: 'el-moon', x: 3150, y: 330, w: 260, anchor: MID },
      { el: 'el-twinkle', x: 820, y: 420, w: 44, anchor: MID, flash: { speed: 2.1, min: 0.4 } },
      { el: 'el-twinkle', x: 2500, y: 120, w: 40, anchor: MID, flash: { speed: 1.7, min: 0.4, phase: 2 } },
      { el: 'el-twinkle', x: 1650, y: 380, w: 36, anchor: MID, flash: { speed: 2.5, min: 0.35, phase: 4 } },
    ]),
    at(0.2, [
      burst('fw1', 'el-firework', 1150, 430, 760, 0),
      burst('fw2', 'el-firework-2', 2650, 380, 720, 1.3),
      burst('fw3', 'el-firework', 1900, 330, 860, 2.1),
    ]),
    at(0.3, [
      { el: 'el-pines-far', x: 900, y: 1420, w: 2800 },
      { el: 'el-pines-far', x: 3100, y: 1440, w: 2800, flip: true },
    ]),
    at(0.6, [
      { el: 'el-pine-dark', x: 380, y: 1560, w: 620, alpha: 0.8 },
      { el: 'el-pine-dark-2', x: 3450, y: 1560, w: 640, alpha: 0.8 },
    ]),
    at(0.9, [
      { el: 'el-lanterns', x: 1000, y: 820, w: 1100, anchor: TOP, sway: { amp: 0.8, speed: 0.55 } },
      { el: 'el-lanterns', x: 2800, y: 820, w: 1100, anchor: TOP, sway: { amp: 0.8, speed: 0.5, phase: 2 }, flip: true },
    ]),
    { depth: 1, items: [
      { glow: { r: 2600 / 2, color: '#ffae5c' }, alpha: 0.5, x: FX, y: 1450, pulse: { amp: 0.03, speed: 2.3, even: true } },
      { el: 'el-forest-floor', x: FX, y: 1500, w: 2200, anchor: TOP },
      { el: 'el-forest-floor', x: 0, y: 1500, w: 2200, anchor: TOP, flip: true },
      { el: 'el-forest-floor', x: W, y: 1500, w: 2200, anchor: TOP, flip: true },
    ] },
    { actors: true, name: 'back', depth: 1 },
    { depth: 1, items: [
      { glow: { r: 1300 / 2, color: '#ffc26e' }, alpha: 0.45, x: FX, y: FIRE - 260, pulse: { amp: 0.05, speed: 2.9, even: true }, flash: { speed: 3.7, min: 0.75 } },
      { el: 'el-campfire', x: FX, y: FIRE + 60, w: 820 },
      { el: 'el-campfire-flame-2', x: FX - 20, y: FIRE - 10, w: 520, flip: true, pulse: { amp: 0.05, speed: 3.1 }, flash: { speed: 4.3, min: 0.8 } },
      { el: 'el-campfire-flame', x: FX + 30, y: FIRE, w: 380, pulse: { amp: 0.06, speed: 3.7, phase: 1 }, flash: { speed: 5.1, min: 0.85, phase: 2 } },
      { el: 'el-sparks', x: FX, y: FIRE - 420, w: 300, rise: { height: 700, speed: 0.35 } },
      { el: 'el-sparks-2', x: FX - 60, y: FIRE - 380, w: 280, rise: { height: 800, speed: 0.28, phase: 0.5 } },
      { el: 'el-sparks', x: FX + 90, y: FIRE - 400, w: 240, rise: { height: 760, speed: 0.31, phase: 0.2 } },
    ] },
    { actors: true, depth: 1 },
  ],
};
