// 海巫的洞穴 — the sea witch's cave. A cosy, glowing den rather than a frightening one:
// an arched mouth onto the open sea on the left, a big bubbling cauldron in the middle,
// shelves and ledges of glowing potions, a shell throne on the right, an anglerfish
// drifting by with its lantern, and little creatures peeking out of the rock.
// Elements come from tools/paper/elements (cave.mjs, sea.mjs) by name.

const W = 3600, H = 1900;
// Positions below are where a thing should appear when the camera is at the middle of the set.
// A layer at depth d moves d times as fast as the camera, so its items are shifted to match.
const CX = W / 2, CY = H / 2;
const at = (depth, items) => ({
  depth,
  items: items.map((it) => {
    const dx = CX * (1 - depth), dy = CY * (1 - depth);
    return { ...it, x: it.x - dx, y: it.y - dy, ...(it.drift ? { drift: { ...it.drift, from: it.drift.from - dx, to: it.drift.to - dx } } : {}) };
  }),
});

const FLOOR = 1660; // where feet stand

export const set = {
  name: '海巫的洞穴',
  size: [W, H],
  sky: [[0, '#21183a'], [600, '#34285b'], [1300, '#3a2c5e'], [1900, '#261b3c']], // the back wall's own colour shows here
  marks: {
    enterLeft: [330, FLOOR],
    doorway: [760, FLOOR],
    centre: [1300, FLOOR],
    cauldron: [1660, FLOOR], // beside the cauldron, stirring it
    shelf: [2560, FLOOR], // under the potion shelf
    witchSeat: [3150, FLOOR], // in front of the shell throne
  },
  layers: [
    // far: the back wall of the cave
    at(0.6, [
      { el: 'el-cave-wall', x: 560, y: -60, w: 2500, anchor: [0.5, 0], res: 0.45 },
      { el: 'el-cave-wall', x: 3040, y: -60, w: 2500, anchor: [0.5, 0], flip: true, res: 0.45 },
    ]),
    // middle: the cave mouth, stalactites, the potion shelf and the jar ledge
    at(0.8, [
      { glow: { r: (2000) / 2, color: '#ffc98a' }, alpha: 0.65, x: 2050, y: 1150, pulse: { amp: 0.03, speed: 0.9, even: true } },
      { el: 'el-cave-mouth', x: 760, y: 1720, w: 1150, res: 0.8 },
      { el: 'el-twist-weed', x: 1260, y: 1720, w: 330, sway: { amp: 2.5, speed: 0.7 } },
      { el: 'el-twist-weed', x: 260, y: 1720, w: 300, flip: true, sway: { amp: 2.5, speed: 0.6, phase: 2 } },
      { el: 'el-polyp-peek', x: 1110, y: 1680, w: 280 },
      { glow: { r: (260) / 2, color: '#6fd39a' }, alpha: 0.85, x: 1360, y: 930, pulse: { amp: 0.06, speed: 1.6, even: true } },
      { glow: { r: (220) / 2, color: '#f394b8' }, alpha: 0.85, x: 1500, y: 950, pulse: { amp: 0.06, speed: 1.3, phase: 1, even: true } },
      { el: 'el-jar-ledge', x: 1420, y: 1080, w: 560 },
      { glow: { r: (240) / 2, color: '#6fd39a' }, alpha: 0.85, x: 2380, y: 860, pulse: { amp: 0.07, speed: 1.5, even: true } },
      { glow: { r: (260) / 2, color: '#f394b8' }, alpha: 0.85, x: 2620, y: 860, pulse: { amp: 0.07, speed: 1.2, phase: 2, even: true } },
      { glow: { r: (280) / 2, color: '#86d8ee' }, alpha: 0.85, x: 2420, y: 1140, pulse: { amp: 0.06, speed: 1.7, phase: 1, even: true } },
      { glow: { r: (240) / 2, color: '#f394b8' }, alpha: 0.85, x: 2780, y: 1150, pulse: { amp: 0.07, speed: 1.4, phase: 3, even: true } },
      { el: 'el-potion-shelf', x: 2600, y: 1250, w: 760 }, // ropes run up to the ceiling
      { glow: { r: (420) / 2, color: '#7fe3d2' }, alpha: 0.7, x: 3420, y: 1520, pulse: { amp: 0.05, speed: 1.1, even: true } },
      { el: 'el-crystals', x: 3420, y: 1640, w: 300 },
      { el: 'el-cave-stalactites', x: 900, y: -20, w: 2000, anchor: [0.5, 0], res: 0.7 },
      { el: 'el-cave-stalactites', x: 2750, y: -20, w: 2000, anchor: [0.5, 0], flip: true, res: 0.7 },
    ]),
    // the anglerfish swims slowly across the upper cave with its lantern
    at(0.9, [
      { el: 'el-anglerfish', x: 1200, y: 640, w: 300, anchor: [0.5, 0.5], drift: { speed: 38, from: -600, to: 4200 }, bob: { amp: 18, speed: 0.8 } },
    ]),
    // the floor the cast stands on, the cauldron and the throne
    at(1, [
      { el: 'el-cave-floor', x: 800, y: 1570, w: 2100, anchor: [0.5, 0], res: 0.8 },
      { el: 'el-cave-floor', x: 2850, y: 1570, w: 2100, anchor: [0.5, 0], flip: true, res: 0.8 },
      { glow: { r: (1200) / 2, color: '#ffc98a' }, alpha: 0.75, x: 2050, y: 1350, pulse: { amp: 0.04, speed: 1.2, even: true } },
      { el: 'el-cauldron-bubbles', x: 2060, y: 1400, w: 300, rise: { height: 260, speed: 0.35 } },
      { el: 'el-cauldron-bubbles', x: 2000, y: 1380, w: 240, flip: true, alpha: 0.85, rise: { height: 300, speed: 0.3, phase: 0.5 } },
      { el: 'el-cauldron', x: 2050, y: 1700, w: 600 },
      { el: 'el-shell-throne', x: 3150, y: 1690, w: 780 },
      { el: 'el-coral-fan', x: 2780, y: 1680, w: 240 },
      { el: 'el-seaweed-bushy', x: 3480, y: 1690, w: 260, sway: { amp: 2, speed: 0.8 } },
      { el: 'el-baby-octopus', x: 2380, y: 1700, w: 190, bob: { amp: 4, speed: 1.4 } },
      { el: 'el-starfish', x: 1000, y: 1720, w: 90, rot: 12 },
      { el: 'el-shell', x: 2460, y: 1740, w: 100, rot: -8 },
    ]),
    { actors: true, depth: 1 },
    // near: dark rock and weed framing the picture
    at(1.25, [
      { el: 'el-cave-stalactites-dark', x: 700, y: -80, w: 2300, anchor: [0.5, 0], res: 0.6 },
      { el: 'el-cave-stalactites-dark', x: 2900, y: -80, w: 2300, anchor: [0.5, 0], flip: true, res: 0.6 },
      { el: 'el-cave-pillar', x: -260, y: -60, w: 800, anchor: [0, 0], res: 0.6 },
      { el: 'el-cave-pillar', x: 3860, y: -60, w: 800, anchor: [0, 0], flip: true, res: 0.6 },
      { el: 'el-cave-near-rocks', x: 150, y: 2010, w: 1000, res: 0.7 },
      { el: 'el-cave-near-rocks', x: 3500, y: 2010, w: 1000, flip: true, res: 0.7 },
    ]),
  ],
};
