// 雨后的水沟 (坚定的锡兵): the gutter after rain, at toy height. Rainwater runs along the foot of a
// granite kerb towards a dark drain mouth on the right; giant wet cobbles in front, puddles full of
// clearing sky, a leaf and a matchstick riding the current. Far off: the houses across the street,
// the foot of a lamp post and a child's rain boots on the pavement.
// The newspaper boat is two items at the same spot, both id 'boat' (el-paper-boat behind the
// passenger, el-paper-boat-front in front of his legs), so a scene moves both with one line; the
// passenger goes in the 'inBoat' cast layer between them.
// Far layers are written where they should look with the camera at the middle of the set;
// place() moves them into their own layer's coordinates.

const W = 3800, H = 2000;
const place = (depth, items) => ({
  depth,
  items: items.map((it) => ({
    ...it,
    x: it.x - (1 - depth) * (W / 2), y: it.y - (1 - depth) * (H / 2),
    ...(it.drift ? { drift: { ...it.drift, from: it.drift.from - (1 - depth) * (W / 2), to: it.drift.to - (1 - depth) * (W / 2) } } : {}),
  })),
});
const TOP = [0.5, 0];
const KERB = 960;               // top of the kerb
const WATER = 1600;             // the water surface
const BOAT = { x: 1500, y: WATER + 80 }; // the boat's anchor (bottom middle); a passenger's feet are 100 above it
const FEET = BOAT.y - 100;
const DRAIN = 3250;             // the middle of the drain mouth
const LEDGE = 1502;             // top of the stone ledge left of the drain
const STREET = 1900;            // feet on the cobbles in front


const boatMotion = { bob: { amp: 7, speed: 1.1 }, sway: { amp: 1.2, speed: 0.8 } };
const ripple = (x, y, w, speed, phase = 0) => ({ el: 'el-gutter-ripples', x, y, w, alpha: 0.8, drift: { speed, from: -600, to: W + 600 }, bob: { amp: 2, speed: 1.3, phase } });

export const set = {
  name: '雨后的水沟',
  size: [W, H],
  sky: [[0, '#8fa9c0'], [420, '#aec3d3'], [820, '#dbe3e6']],
  marks: {
    enterLeft: [-200, STREET],
    boatStart: [450, FEET],        // the boat (and the soldier in it) at the start of the stream
    boat: [BOAT.x, FEET],          // where the boat is drawn: the soldier stands in it here
    boatEnd: [2450, FEET],
    drain: [DRAIN, FEET],          // in the mouth of the drain
    ratLedge: [2790, LEDGE],       // the rat on the stone ledge beside the drain
    street: [1200, STREET],         // on the cobbles in front
    enterRight: [W + 200, STREET],
  },
  layers: [
    // the clearing sky: a patch of sun, clouds moving off
    place(0.2, [
      { el: 'el-gutter-sunbreak', x: 2700, y: 260, w: 1300, anchor: [0.5, 0.5], alpha: 0.55, pulse: { amp: 0.02, speed: 0.4, even: true } },
      { el: 'el-cloud', x: 700, y: 330, w: 760, alpha: 0.85, drift: { speed: 6, from: -800, to: 4600 } },
      { el: 'el-cloud', x: 2050, y: 200, w: 560, alpha: 0.7, flip: true, drift: { speed: 8, from: -800, to: 4600 } },
      { el: 'el-cloud', x: 3400, y: 380, w: 680, alpha: 0.8, drift: { speed: 5, from: -800, to: 4600 } },
    ]),
    // the houses across the street
    place(0.4, [
      { el: 'el-gutter-far-street', x: 700, y: 880, w: 2400, res: 0.5 },
      { el: 'el-gutter-far-street', x: 3100, y: 880, w: 2400, flip: true, res: 0.5 },
    ]),
    // the pavement, the lamp post's foot and a pair of boots
    place(0.75, [
      { el: 'el-gutter-pavement', x: W / 2 - 1200, y: 820, w: 2400, anchor: TOP, res: 0.5 },
      { el: 'el-gutter-pavement', x: W / 2 + 1200, y: 820, w: 2400, anchor: TOP, res: 0.5 },
      { el: 'el-gutter-lamppost', x: 820, y: 1000, w: 640, res: 0.6 },
      { el: 'el-gutter-boots', x: 2380, y: 1010, w: 760 },
    ]),
    // the kerb and the drain mouth
    place(0.95, [
      { el: 'el-gutter-kerb', x: W / 2, y: KERB, w: 4400, anchor: TOP, res: 0.5 },
      { el: 'el-gutter-snail', x: 2050, y: 1250, w: 180, rot: -8 },
      { el: 'el-gutter-drain', x: DRAIN, y: WATER + 160, w: 1300, res: 0.7 },
    ]),
    // the stream, the cobbles, things floating
    { depth: 1, items: [
      { el: 'el-gutter-water', x: W / 2, y: WATER - 16, w: 4400, anchor: TOP, res: 0.5 },
      ripple(300, 1640, 700, 60), ripple(1500, 1700, 900, 75, 1), ripple(2600, 1660, 600, 55, 2), ripple(3500, 1740, 800, 70, 3),
      { el: 'el-gutter-leaf', x: 2200, y: 1690, w: 240, drift: { speed: 45, from: -400, to: W + 400 }, bob: { amp: 5, speed: 1.2 }, sway: { amp: 4, speed: 0.9 } },
      { el: 'el-gutter-match', x: 600, y: 1730, w: 300, rot: -6, drift: { speed: 38, from: -400, to: W + 400 }, bob: { amp: 4, speed: 1.4, phase: 1 } },
      { el: 'el-gutter-drop', x: DRAIN - 280, y: 900, w: 30, alpha: 0.9, drift: { speed: 420, angle: 90, fromY: 760, toY: 1640 } },
      { el: 'el-gutter-drop', x: DRAIN + 210, y: 1200, w: 26, alpha: 0.9, drift: { speed: 380, angle: 90, fromY: 800, toY: 1640 } },
      { el: 'el-gutter-foam', x: DRAIN + 40, y: WATER + 60, w: 640, bob: { amp: 4, speed: 1.6 }, pulse: { amp: 0.03, speed: 1.1 } },
      { el: 'el-paper-boat', id: 'boat', x: BOAT.x, y: BOAT.y, w: 720, ...boatMotion },
      { el: 'el-gutter-cobbles', x: W / 2, y: 1790, w: 4400, anchor: TOP, res: 0.5 },
      { el: 'el-gutter-puddle', x: 1250, y: 1990, w: 560 },
      { el: 'el-gutter-puddle', x: 2900, y: 1960, w: 440, flip: true },
    ] },
    // whoever rides the boat stands here, between its back fold and its hull
    { actors: true, name: 'inBoat', depth: 1 },
    { depth: 1, items: [
      { el: 'el-paper-boat-front', id: 'boat', x: BOAT.x, y: BOAT.y, w: 720, ...boatMotion },
    ] },
    { actors: true, depth: 1 },
    // near: huge cobbles and weeds in the corners
    place(1.2, [
      { el: 'el-gutter-cobble-near', x: 150, y: 2290, w: 900 },
      { el: 'el-gutter-weed', x: 470, y: 2130, w: 300, sway: { amp: 2, speed: 0.9 } },
      { el: 'el-gutter-cobble-near', x: 3780, y: 2300, w: 820, flip: true },
    ]),
  ],
};
