// 皇宫大殿 — the great hall of the emperor who loves new clothes. A throne on a two-step dais
// under a red cloth of state, a tall standing mirror, rails crowded with coats and gowns, a
// trunk spilling over, marble pillars hung with banners, tall bright windows, chandeliers and
// a long red carpet. Plum, red and gold. Elements: tools/paper/elements/palace.mjs.

const W = 3800, H = 2100, FLOOR = 1900;
// Positions below are where a thing should appear when the camera is at the middle of the set.
const CX = W / 2, CY = H / 2;
const at = (depth, items) => ({
  depth,
  items: items.map((it) => {
    const dx = CX * (1 - depth), dy = CY * (1 - depth);
    return { ...it, x: it.x - dx, y: it.y - dy, ...(it.drift ? { drift: { ...it.drift, from: it.drift.from - dx, to: it.drift.to - dx } } : {}) };
  }),
});

const THRONE = 1900;
const STEP = FLOOR - 60 - 230 + 20; // top of the dais, where the throne's feet stand
const SEAT = STEP - 300;            // the throne's cushion

export const set = {
  name: '皇宫大殿',
  size: [W, H],
  sky: '#7d4573',
  marks: {
    enterLeft: [-150, FLOOR],
    mirror: [1170, FLOOR],      // in front of the mirror, admiring oneself (mirror on the left)
    centre: [1480, FLOOR],
    dais: [THRONE, FLOOR],      // at the foot of the dais steps
    throne: [THRONE, SEAT + 6], // on the throne
    racks: [2700, FLOOR],       // in front of the clothes rails
    trunk: [3420, FLOOR],
    enterRight: [3950, FLOOR],
  },
  layers: [
    // the walls, two tall windows, the cloth of state behind the throne
    at(0.8, [
      { el: 'el-hall-wall', x: 950, y: -100, w: 2400, anchor: [0.5, 0], res: 0.55 },
      { el: 'el-hall-wall', x: 2850, y: -100, w: 2400, anchor: [0.5, 0], res: 0.55 },
      { glow: { r: (1000) / 2, color: '#fff1c8' }, alpha: 0.35, x: 720, y: 700 },
      { glow: { r: (1000) / 2, color: '#fff1c8' }, alpha: 0.35, x: 3080, y: 700 },
      { el: 'el-window-day', x: 720, y: 1290, w: 620, res: 0.8 },
      { el: 'el-window-day', x: 3080, y: 1290, w: 620, res: 0.8 },
      { el: 'el-cloth-of-state', x: THRONE, y: 1760, w: 1000, res: 0.7 },
    ]),
    // marble pillars with banners
    at(0.88, [
      { el: 'el-pillar', x: 200, y: 1790, w: 380, res: 0.6 },
      { el: 'el-pillar', x: 1260, y: 1790, w: 380, res: 0.6 },
      { el: 'el-pillar', x: 2540, y: 1790, w: 380, res: 0.6 },
      { el: 'el-pillar', x: 3600, y: 1790, w: 380, res: 0.6 },
      { el: 'el-banner-red', x: 1260, y: 260, w: 300, anchor: [0.5, 0], sway: { amp: 0.4, speed: 0.4 } },
      { el: 'el-banner-red', x: 2540, y: 260, w: 300, anchor: [0.5, 0], sway: { amp: 0.4, speed: 0.37, phase: 1.3 } },
      { el: 'el-banner-plum', x: 200, y: 260, w: 300, anchor: [0.5, 0], sway: { amp: 0.4, speed: 0.42, phase: 2.2 } },
      { el: 'el-banner-plum', x: 3600, y: 260, w: 300, anchor: [0.5, 0], sway: { amp: 0.4, speed: 0.39, phase: 0.7 } },
    ]),
    // chandeliers hanging from the ceiling
    at(0.92, [
      { glow: { r: (1100) / 2, color: '#ffd76a' }, alpha: 0.4, x: 1000, y: 620, flash: { speed: 2.1, min: 0.8 } },
      { glow: { r: (1100) / 2, color: '#ffd76a' }, alpha: 0.4, x: 2800, y: 620, flash: { speed: 1.9, min: 0.8, phase: 1.4 } },
      { el: 'el-chandelier', x: 1000, y: -110, w: 720, anchor: [0.5, 0], sway: { amp: 0.6, speed: 0.5 } },
      { el: 'el-chandelier', x: 2800, y: -110, w: 720, anchor: [0.5, 0], sway: { amp: 0.6, speed: 0.45, phase: 2 } },
    ]),
    // more clothes at the back, a hat stand
    at(0.95, [
      { el: 'el-clothes-rack-2', x: 3260, y: 1820, w: 1050 },
      { el: 'el-clothes-rack', x: 260, y: 1820, w: 1000 },
      { el: 'el-hat-stand', x: 3720, y: 1830, w: 340 },
    ]),
    // the floor, the carpet, the dais and the throne, the mirror, the front rail and the trunk
    at(1, [
      { el: 'el-marble-floor', x: 950, y: 1700, w: 2400, anchor: [0.5, 0], res: 0.55 },
      { el: 'el-marble-floor', x: 2850, y: 1700, w: 2400, anchor: [0.5, 0], res: 0.55 },
      { el: 'el-carpet-runner', x: 950, y: FLOOR + 30, w: 2400, anchor: [0.5, 0.5], res: 0.6 },
      { el: 'el-carpet-runner', x: 2850, y: FLOOR + 30, w: 2400, anchor: [0.5, 0.5], res: 0.6 },
      { el: 'el-dais', x: THRONE, y: FLOOR - 60, w: 1400 },
      { el: 'el-throne', x: THRONE, y: STEP + 4, w: 640 },
      { el: 'el-mirror-stand', x: 860, y: FLOOR - 30, w: 600 },
      { el: 'el-clothes-rack', x: 2860, y: FLOOR - 30, w: 1100 },
      { el: 'el-clothes-trunk', x: 3460, y: FLOOR + 40, w: 560 },
    ]),
    { actors: true, depth: 1 },
    // heavy curtains framing the picture
    at(1.2, [
      { el: 'el-drape-near-plum', x: -260, y: -160, w: 1000, anchor: [0, 0], res: 0.5, sway: { amp: 0.3, speed: 0.35 } },
      { el: 'el-drape-near-plum', x: W + 260, y: -160, w: 1000, anchor: [0, 0], flip: true, res: 0.5, sway: { amp: 0.3, speed: 0.3, phase: 1.5 } },
    ]),
  ],
};
