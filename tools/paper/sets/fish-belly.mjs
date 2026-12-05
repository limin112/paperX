// 鱼肚子里 (坚定的锡兵): inside the fish that swallowed the tin soldier. Dark and narrow but cosy:
// ivory ribs stand like an arched colonnade going back into the dark, soft rose and plum walls,
// daylight leaking through the gill slits, bubbles drifting up, a little fish that was swallowed
// too, and odds and ends lying about (a bottle, a coin, a button, a ring, a key).
// Elements: tools/paper/elements/toys.mjs (el-belly-*), sea.mjs (bubbles, little fish).
// Far layers are written where they should look with the camera at the middle of the set;
// place() moves them into their own layer's coordinates.

const W = 3600, H = 1900;
const place = (depth, items) => ({
  depth,
  items: items.map((it) => ({
    ...it,
    x: it.x - (1 - depth) * (W / 2), y: it.y - (1 - depth) * (H / 2),
    ...(it.drift ? { drift: { ...it.drift, from: it.drift.from - (1 - depth) * (W / 2), to: it.drift.to - (1 - depth) * (W / 2) } } : {}),
  })),
});
const TOP = [0.5, 0];
const FLOOR = 1650;
const arches = (el, x0, n, gap, w, base) => Array.from({ length: n }, (_, i) => ({ el, x: x0 + i * gap, y: base, w, res: 0.6 }));
const bubbles = (x, y, w, height, speed, phase) => ({ el: 'el-bubbles', x, y, w, alpha: 0.7, rise: { height, speed, phase } });


export const set = {
  name: '鱼肚子里',
  size: [W, H],
  sky: [[0, '#4a2742'], [900, '#653553'], [1900, '#4a2742']],
  marks: {
    enterLeft: [-200, FLOOR],
    soldierLie: [1450, FLOOR],          // the soft hollow where the soldier lies in the dark
    centre: [1900, FLOOR],
    buttonSeat: [2330, FLOOR - 40],     // sitting on the big button
    opening: [2900, FLOOR],             // under the gill light, where daylight comes in when the fish is opened
    enterRight: [W + 200, FLOOR],
  },
  layers: [
    // the far wall and the dark end of the tunnel
    place(0.45, [
      { el: 'el-belly-wall', x: 600, y: -60, w: 2400, anchor: TOP, res: 0.4 },
      { el: 'el-belly-wall', x: 3000, y: -60, w: 2400, anchor: TOP, flip: true, res: 0.4 },
      { glow: { r: (1800) / 2, color: '#ffcfb8' }, alpha: 0.35, x: 1800, y: 900, pulse: { amp: 0.03, speed: 0.5, even: true } },
      { glow: { r: (700) / 2, color: '#f394b8' }, alpha: 0.3, x: 700, y: 1000, pulse: { amp: 0.05, speed: 0.7, even: true } },
      { glow: { r: (800) / 2, color: '#7fe3d2' }, alpha: 0.3, x: 2500, y: 1050, pulse: { amp: 0.05, speed: 0.6, phase: 2, even: true } },
    ]),
    // the colonnade of ribs, smaller and dimmer further back
    place(0.6, [
      ...arches('el-belly-rib-arch-far', 200, 5, 800, 560, 1420),
      { el: 'el-belly-floor', x: W / 2, y: 1330, w: 4200, anchor: TOP, alpha: 0.5, res: 0.4 },
    ]),
    place(0.75, [
      ...arches('el-belly-rib-arch-mid', -150, 5, 1000, 760, 1520),
      { el: 'el-belly-floor', x: W / 2, y: 1440, w: 4200, anchor: TOP, alpha: 0.75, res: 0.4 },
      { el: 'el-fish-stripe', x: 900, y: 760, w: 220, anchor: [0.5, 0.5], drift: { speed: 40, from: -500, to: 4200 }, bob: { amp: 16, speed: 0.9 } },
    ]),
    // the near ribs, the spine overhead, daylight through the gills
    place(0.9, [
      { el: 'el-belly-shade', x: 900, y: -40, w: 2400, anchor: TOP, res: 0.3 },
      { el: 'el-belly-shade', x: 3300, y: -40, w: 2400, anchor: TOP, res: 0.3 },
      ...arches('el-belly-rib-arch', -250, 4, 1350, 1050, 1700),
      { el: 'el-belly-spine', x: 900, y: -70, w: 2400, anchor: TOP, res: 0.6 },
      { el: 'el-belly-spine', x: 3300, y: -70, w: 2400, anchor: TOP, res: 0.6 },
      { el: 'el-belly-gills', x: 2950, y: 60, w: 1300, anchor: [0.3, 0], alpha: 0.9, flash: { speed: 0.6, min: 0.8 }, res: 0.5 },
    ]),
    // the floor and the odds and ends lying on it
    { depth: 1, items: [
      { el: 'el-belly-floor', x: W / 2, y: FLOOR - 90, w: 4200, anchor: TOP, res: 0.5 },
      { glow: { r: (900) / 2, color: '#7fe3d2' }, alpha: 0.3, x: 2900, y: FLOOR - 40, pulse: { amp: 0.04, speed: 0.8, even: true } },
      { el: 'el-belly-bottle', x: 620, y: FLOOR + 40, w: 460, rot: -6 },
      { el: 'el-belly-coin', x: 1000, y: FLOOR + 10, w: 230, rot: 8 },
      { el: 'el-belly-button', x: 2330, y: FLOOR + 30, w: 400 },
      { el: 'el-belly-ring', x: 2700, y: FLOOR + 20, w: 200, rot: -10 },
      { el: 'el-belly-key', x: 3300, y: FLOOR + 60, w: 320, rot: 6 },
      bubbles(800, 1500, 240, 700, 0.12, 0),
      bubbles(1900, 1400, 200, 800, 0.1, 0.4),
      bubbles(3150, 1500, 260, 700, 0.13, 0.7),
    ] },
    { actors: true, depth: 1 },
    // near: big ribs at the edges, a few large soft bubbles
    place(1.2, [
      { el: 'el-belly-near-rib', x: -60, y: 2100, w: 650, res: 0.5 },
      { el: 'el-belly-near-rib', x: W + 60, y: 2100, w: 650, flip: true, res: 0.5 },
      { el: 'el-bubbles', x: 3300, y: 1300, w: 340, alpha: 0.35, rise: { height: 900, speed: 0.08, phase: 0.3 } },
    ]),
  ],
};
