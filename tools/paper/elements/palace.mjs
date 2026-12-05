// Palace interiors for two kingdoms.
//  - The pea princess's kingdom (bedroom): rose, cream and a soft night blue.
//  - The emperor's kingdom (throne hall, weaving room): plum, red and a lot of gold.
// Furniture, walls, floors, windows, curtains, candles, the mattress tower and its pea, the
// throne, the mirror, racks of clothes, the empty looms and their (supposedly) gold thread.
// Shapes and colours only; the style file decides the look. Drawn at world size (1 unit = 1
// world unit, characters are about 570 tall), so a set can place most of them with w = width.
//   node tools/elements.mjs palace [--style name]
import { C, blob, poly, rrect, ellipsePath, piece, flat, layer, ribbon, svg, rng } from '../kit.mjs';

// the pea princess's kingdom
const B = {
  wall: '#f5ddd3', stripe: '#efcfc5', flower: '#e3a1a3', panel: '#e9b5b3', panelIn: '#f4d2cb', trim: '#fbf1e4', base: '#c98386',
  rose: '#e7a1a4', roseDeep: '#c4727d', rosePale: '#f8d8d2',
  blue: '#93a8da', blueDeep: '#6a7fbd', bluePale: '#cbd6f1',
  night: '#2b3463', nightHi: '#3d4883', hill: '#222a52', hillHi: '#2f3866',
  floor: '#d2a172', floorLo: '#c08f62', floorJoint: '#a3734b',
  near: '#a95c70', nearDeep: '#7f3f55', nearHi: '#c47b8d',
};
// the emperor's kingdom
const E = {
  wall: '#7d4573', wallLo: '#653860', lattice: '#9a5e8a', frieze: '#b9393c', panel: '#5b2f54', panelIn: '#6d3a65',
  red: '#d03d36', redDeep: '#9f2b2b', redPale: '#ec8573',
  marble: '#f2e7d4', marbleLo: '#dfcfb4', marbleHi: '#fbf6ec',
  tile: '#a97a9d', tileLo: '#94668a',
  plaster: '#a8768a', plasterHi: '#b98a9c', plasterLo: '#946478', timber: '#6c442f', timberHi: '#8a5b3e', timberLo: '#55352a',
  plank: '#9c6b48', plankLo: '#8a5c3d', plankJoint: '#6b4530',
  near: '#4f2548', nearDeep: '#3a1934', nearHi: '#6c3a62',
};
const GOLD = C.gold, GOLD_PALE = C.goldPale, GOLD_DEEP = '#b98530';
const FLAME = C.amber, FLAME_CORE = '#fff4c9', GLOW = '#ffd76a';
const CANDLE = '#fbf1de', CANDLE_LO = '#ead8b8';

const r1 = (v) => Math.round(v * 10) / 10;
const TAU = Math.PI * 2;

// ---- helpers --------------------------------------------------------------------------------
function mix(a, b, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), Bc = p(b);
  return '#' + A.map((v, i) => Math.round(v + (Bc[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
const circles = (pts, color) => pts.map(([x, y, r]) => flat(ellipsePath(x, y, r), color));
const halo = (cx, cy, rx, ry, color, n = 7, op = 0.12) =>
  Array.from({ length: n }, (_, i) => { const k = 1 - i / (n + 1.5); return flat(ellipsePath(cx, cy, rx * k, ry * k), color, { op }); });
const star4 = (cx, cy, r) => poly(Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * TAU - Math.PI / 2, k = i % 2 ? r * 0.3 : r; return [cx + Math.cos(a) * k, cy + Math.sin(a) * k]; }));
// a rectangle with a round top: x, y = top-left of the box, h includes the arch
const archPath = (x, y, w, h) => { const r = w / 2; return `M ${r1(x)} ${r1(y + h)} V ${r1(y + r)} A ${r1(r)} ${r1(r)} 0 0 1 ${r1(x + w)} ${r1(y + r)} V ${r1(y + h)} Z`; };
const heart = (cx, cy, s) => `M ${r1(cx)} ${r1(cy + s * 0.85)} C ${r1(cx - s * 1.25)} ${r1(cy + s * 0.05)} ${r1(cx - s * 0.85)} ${r1(cy - s * 0.95)} ${r1(cx)} ${r1(cy - s * 0.35)} C ${r1(cx + s * 0.85)} ${r1(cy - s * 0.95)} ${r1(cx + s * 1.25)} ${r1(cy + s * 0.05)} ${r1(cx)} ${r1(cy + s * 0.85)} Z`;
// a ring: the inner ellipse winds the other way, so it is a hole under any fill rule
const ring = (cx, cy, rx, ry, w) => { const a = rx - w, b = ry - w; return ellipsePath(cx, cy, rx, ry) + ` M ${r1(cx - a)} ${r1(cy)} A ${r1(a)} ${r1(b)} 0 1 1 ${r1(cx + a)} ${r1(cy)} A ${r1(a)} ${r1(b)} 0 1 1 ${r1(cx - a)} ${r1(cy)} Z`; };
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
// a little flower of five dots
const flower5 = (cx, cy, r, petal, mid) => [
  ...Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * TAU - Math.PI / 2; return flat(ellipsePath(cx + Math.cos(a) * r, cy + Math.sin(a) * r, r * 0.72), petal); }),
  flat(ellipsePath(cx, cy, r * 0.6), mid),
];
// a crown: base band on y, points up to y - h
function crown(cx, y, w, h, gold = GOLD, pale = GOLD_PALE, jewel = E.red) {
  const x0 = cx - w / 2, pts = [[x0, y], [x0 - w * 0.04, y - h * 0.82], [cx - w * 0.25, y - h * 0.42], [cx, y - h], [cx + w * 0.25, y - h * 0.42], [x0 + w * 1.04, y - h * 0.82], [x0 + w, y]];
  return [
    piece(poly(pts), gold, { f: 's1' }),
    layer('t', [flat(rrect(x0 - w * 0.03, y - h * 0.24, w * 1.06, h * 0.3, h * 0.08), pale), ...circles([[x0 - w * 0.04, y - h * 0.86, h * 0.1], [cx, y - h * 1.04, h * 0.12], [x0 + w * 1.04, y - h * 0.86, h * 0.1]], pale)]),
    layer('t', [flat(ellipsePath(cx, y - h * 0.1, h * 0.09), jewel), flat(ellipsePath(cx - w * 0.28, y - h * 0.1, h * 0.065), C.teal), flat(ellipsePath(cx + w * 0.28, y - h * 0.1, h * 0.065), C.teal)]),
  ];
}

// ---- candles -------------------------------------------------------------------------------
// a candle standing in a cup at (cx, cupY), h tall; its flame (a separate element) sits on cupY - h - 8
const candle = (cx, cupY, h, w = 32) => [
  layer('s2', [flat(rrect(cx - w / 2, cupY - h, w, h + 6, w * 0.3), CANDLE)]),
  layer('t', [flat(blob([[cx - w / 2 + 2, cupY - h + 4], [cx - w * 0.1, cupY - h + 2], [cx - w * 0.14, cupY - h + h * 0.4], [cx - w * 0.3, cupY - h + h * 0.36], [cx - w / 2 + 2, cupY - h + h * 0.22]], 0.8), CANDLE_LO)], { op: 0.8 }),
  layer('t', [flat(ribbon([[cx, cupY - h + 2], [cx + 1, cupY - h - 10], [cx + 3, cupY - h - 16]], 4, 3), C.inkSoft)]),
];
// a flame (80 x 130): its base at the bottom of the drawing, so it flickers about its foot
function flameEl() {
  const cx = 40, by = 124;
  return svg(80, 130, [
    layer('t', halo(cx, by - 46, 38, 56, GLOW, 5, 0.12)),
    piece(blob([[cx, by - 112], [cx + 9, by - 74], [cx + 22, by - 36], [cx + 18, by - 10], [cx, by], [cx - 18, by - 10], [cx - 22, by - 36], [cx - 9, by - 74]], 0.85), FLAME, { f: 's1' }),
    layer('t', [flat(blob([[cx, by - 66], [cx + 11, by - 30], [cx + 8, by - 10], [cx, by - 5], [cx - 8, by - 10], [cx - 11, by - 30]], 0.85), FLAME_CORE)]),
  ]);
}
const glowEl = (w, h, color, n, op) => () => svg(w, h, [layer('t', halo(w / 2, h / 2, w / 2 - 4, h / 2 - 4, color, n, op))]);

// a brass candlestick with a handle (140 x 300); flame base at (70, 52)
function candlestick() {
  return svg(140, 300, [
    layer('s1', [flat(ring(112, 236, 24, 22, 9), GOLD_DEEP)]),
    piece(blob([[10, 290], [20, 262], [70, 248], [120, 262], [130, 290], [70, 298]], 0.8), GOLD, { f: 'p1' }),
    layer('t', [flat(ellipsePath(70, 262, 44, 9), GOLD_PALE)], { op: 0.8 }),
    piece(blob([[56, 252], [60, 200], [52, 186], [88, 186], [80, 200], [84, 252]], 0.7), GOLD, { f: 's1' }),
    ...candle(70, 168, 108, 36),
    piece(blob([[28, 168], [70, 160], [112, 168], [96, 186], [44, 186]], 0.8), GOLD, { f: 's2' }),
  ]);
}
// a wall sconce with two candles (320 x 360); flame bases at (60, 72) and (260, 72)
function sconce() {
  return svg(320, 360, [
    piece(blob([[160, 120], [196, 170], [204, 260], [180, 330], [160, 352], [140, 330], [116, 260], [124, 170]], 0.9), GOLD, { f: 'p1' }),
    layer('t', [flat(ellipsePath(160, 240, 22, 50), GOLD_PALE), flat(ellipsePath(160, 240, 10, 22), E.red)]),
    layer('s1', [flat(ribbon([[150, 280], [100, 290], [62, 260], [60, 200]], 18, 12), GOLD_DEEP), flat(ribbon([[170, 280], [220, 290], [258, 260], [260, 200]], 18, 12), GOLD_DEEP)]),
    ...candle(60, 180, 100), ...candle(260, 180, 100),
    layer('s2', [flat(blob([[24, 180], [60, 172], [96, 180], [82, 200], [38, 200]], 0.8), GOLD), flat(blob([[224, 180], [260, 172], [296, 180], [282, 200], [238, 200]], 0.8), GOLD)]),
  ]);
}
// a tall floor candelabra with three candles (400 x 860); flame bases at (200, 52), (70, 142), (330, 142)
function candelabra() {
  return svg(400, 860, [
    layer('s1', [flat(ribbon([[200, 780], [130, 820], [90, 856]], 26, 18), GOLD_DEEP), flat(ribbon([[200, 780], [270, 820], [310, 856]], 26, 18), GOLD_DEEP)]),
    piece(rrect(186, 230, 28, 570, 12), GOLD, { f: 'p1' }),
    layer('s2', [[200, 780, 40, 26], [200, 560, 30, 20], [200, 380, 26, 18]].map(([x, y, rx, ry]) => flat(ellipsePath(x, y, rx, ry), GOLD))),
    layer('s1', [flat(ribbon([[200, 300], [130, 320], [80, 290], [70, 240]], 18, 14), GOLD), flat(ribbon([[200, 300], [270, 320], [320, 290], [330, 240]], 18, 14), GOLD)]),
    ...candle(200, 140, 80, 34), ...candle(70, 230, 80, 32), ...candle(330, 230, 80, 32),
    layer('s2', [[200, 140], [70, 230], [330, 230]].map(([x, y]) => flat(blob([[x - 40, y], [x, y - 8], [x + 40, y], [x + 26, y + 22], [x - 26, y + 22]], 0.8), GOLD))),
    piece(rrect(190, 150, 20, 90, 8), GOLD, { f: 't' }),
  ]);
}

// ---- walls and floors ------------------------------------------------------------------------
// The bedroom wall (2400 x 1900): striped paper with little flowers, a rose wainscot, cornice,
// skirting. Copies side by side join without a seam.
function bedroomWall() {
  const W = 2400, H = 1900, RAIL = 1130, BASE = 1720;
  const stripes = [], flowers = [], panelsOut = [], panelsIn = [], dentils = [];
  for (let x = 0; x < W; x += 120) stripes.push(flat(rrect(x + 40, 100, 40, RAIL - 100, 0), B.stripe));
  for (let x = 0; x < W; x += 120) for (let y = 200; y < RAIL - 60; y += 170) flowers.push(...flower5(x, y + ((x / 120) % 2) * 85, 9, B.flower, GOLD_PALE));
  for (let x = 0; x < W; x += 300) { panelsOut.push(flat(rrect(x + 34, RAIL + 70, 232, BASE - RAIL - 130, 14), B.panel)); panelsIn.push(flat(rrect(x + 56, RAIL + 92, 188, BASE - RAIL - 174, 10), B.panelIn), ...flower5(x + 150, (RAIL + BASE) / 2 - 20, 10, B.rose, GOLD_PALE)); }
  for (let x = 10; x < W; x += 60) dentils.push(flat(rrect(x, 92, 34, 26, 4), B.trim));
  return svg(W, H, [
    piece(`M 0 0 H ${W} V ${H} H 0 Z`, B.wall, { f: 'p0' }),
    layer('t', stripes, { op: 0.9 }),
    layer('t', flowers, { op: 0.8 }),
    piece(rrect(-30, RAIL, W + 60, H - RAIL + 30, 0), B.rosePale, { f: 'p1' }),
    layer('s1', panelsOut),
    layer('t', panelsIn),
    piece(rrect(-30, RAIL - 20, W + 60, 40, 10), B.trim, { f: 's1' }),
    piece(rrect(-30, -20, W + 60, 100, 0), B.trim, { f: 'p2' }),
    layer('s2', [flat(rrect(-30, 84, W + 60, 14, 6), B.rose)]),
    layer('t', dentils),
    piece(rrect(-30, BASE, W + 60, H - BASE + 30, 0), B.base, { f: 'p3' }),
    layer('t', [flat(rrect(-30, BASE + 14, W + 60, 12, 5), B.rosePale)], { op: 0.55 }),
  ]);
}
// The great hall wall (2400 x 2000): plum with a gold lattice, a red frieze, dark panelling.
function hallWall() {
  const W = 2400, H = 2000, TOP = 190, RAIL = 1300, BASE = 1830;
  const lines = [], dots = [], panelsOut = [], panelsIn = [], ros = [];
  for (let x0 = -1400; x0 < W + 200; x0 += 200) {
    lines.push(flat(ribbon([[x0, TOP], [x0 + (RAIL - TOP), RAIL]], 8), E.lattice), flat(ribbon([[x0 + (RAIL - TOP), TOP], [x0, RAIL]], 8), E.lattice));
  }
  for (let x = 0; x <= W; x += 200) for (let y = TOP + 100; y < RAIL; y += 200) { dots.push(...circles([[x, y, 12]], GOLD)); dots.push(flat(star4(x + 100, y + 100, 26), GOLD_PALE)); }
  for (let x = 0; x < W; x += 400) { panelsOut.push(flat(rrect(x + 40, RAIL + 70, 320, BASE - RAIL - 130, 12), E.panel)); panelsIn.push(flat(rrect(x + 64, RAIL + 94, 272, BASE - RAIL - 178, 8), E.panelIn)); panelsIn.push(flat(ellipsePath(x + 200, (RAIL + BASE) / 2 - 20, 40, 52), E.wallLo)); ros.push(flat(ellipsePath(x + 200, (RAIL + BASE) / 2 - 20, 18, 24), GOLD)); }
  const fr = [];
  for (let x = 50; x < W; x += 100) fr.push(...flower5(x, 138, 11, GOLD, GOLD_PALE));
  return svg(W, H, [
    piece(`M 0 0 H ${W} V ${H} H 0 Z`, E.wall, { f: 'p0' }),
    layer('t', lines, { op: 0.85 }),
    layer('t', dots),
    piece(rrect(-30, -30, W + 60, 100, 0), E.marble, { f: 'p1' }),
    piece(rrect(-30, 90, W + 60, 96, 0), E.frieze, { f: 'p2' }),
    layer('t', fr),
    layer('s1', [flat(rrect(-30, 70, W + 60, 22, 6), GOLD), flat(rrect(-30, 184, W + 60, 18, 6), GOLD)]),
    piece(rrect(-30, RAIL, W + 60, H - RAIL + 30, 0), E.wallLo, { f: 'p1' }),
    layer('s1', panelsOut),
    layer('t', panelsIn),
    layer('t', ros),
    piece(rrect(-30, RAIL - 18, W + 60, 36, 10), GOLD, { f: 's1' }),
    piece(rrect(-30, BASE, W + 60, H - BASE + 30, 0), E.panel, { f: 'p3' }),
    layer('t', [flat(rrect(-30, BASE + 14, W + 60, 12, 5), GOLD)], { op: 0.7 }),
  ]);
}
// The weaving room wall (2400 x 1900): plaster between dark timbers, plank wainscot.
function workshopWall() {
  const W = 2400, H = 1900, BEAM = 120, RAIL = 1260, BASE = 1740, R = rng(31);
  const patches = [], planks = [], cracks = [];
  for (let i = 0; i < 14; i++) { const x = R() * W, y = 300 + R() * 800, w = 120 + R() * 220; patches.push(flat(blob([[x - w / 2, y], [x - w * 0.2, y - w * 0.22], [x + w * 0.3, y - w * 0.18], [x + w / 2, y + 6], [x + w * 0.2, y + w * 0.2], [x - w * 0.3, y + w * 0.16]], 0.9), R() < 0.5 ? E.plasterHi : E.plasterLo)); }
  for (let i = 0; i < 6; i++) { const x = R() * W, y = 350 + R() * 700; cracks.push(flat(ribbon([[x, y], [x + 18, y + 30], [x + 6, y + 60], [x + 24, y + 96]], 5, 2), E.plasterLo)); }
  for (let x = 0; x < W; x += 100) planks.push(flat(rrect(x + 3, RAIL + 30, 94, BASE - RAIL - 30, 6), (x / 100) % 2 ? '#86566c' : '#7a4c62'));
  const posts = [], braces = [];
  for (let x = 0; x <= W; x += 800) {
    posts.push(flat(rrect(x - 42, BEAM, 84, RAIL - BEAM + 20, 6), E.timber));
    if (x < W) braces.push(flat(ribbon([[x + 42, BEAM + 220], [x + 220, BEAM + 20]], 48), E.timber), flat(ribbon([[x + 758, BEAM + 220], [x + 580, BEAM + 20]], 48), E.timber));
  }
  return svg(W, H, [
    piece(`M 0 0 H ${W} V ${H} H 0 Z`, E.plaster, { f: 'p0' }),
    layer('t', patches, { op: 0.6 }),
    layer('t', cracks, { op: 0.7 }),
    layer('p2', braces),
    layer('p1', posts),
    layer('t', posts.length ? Array.from({ length: 4 }, (_, i) => flat(rrect(i * 800 - 30, BEAM + 40, 12, RAIL - BEAM - 80, 6), E.timberHi)) : [], { op: 0.7 }),
    piece(rrect(-30, -40, W + 60, BEAM + 70, 4), E.timber, { f: 'p3' }),
    layer('t', [flat(rrect(-30, BEAM + 8, W + 60, 12, 5), E.timberHi)], { op: 0.7 }),
    layer('t', Array.from({ length: 13 }, (_, i) => flat(ellipsePath(100 + i * 200, BEAM - 30, 9), E.timberLo))),
    layer('s1', planks),
    piece(rrect(-30, RAIL, W + 60, 40, 8), E.timber, { f: 's2' }),
    piece(rrect(-30, BASE, W + 60, H - BASE + 30, 0), E.timberLo, { f: 'p3' }),
  ]);
}
// wooden floor boards seen from the front (2400 x 560): rows get deeper towards us
const floorBoards = (seed, a, b, joint) => () => {
  const W = 2400, H = 560, R = rng(seed), boards = [], joints = [], knots = [];
  let y = 0, h = 40, i = 0;
  while (y < H) {
    boards.push(flat(rrect(-20, y, W + 40, h + 3, 0), i % 2 ? a : b));
    for (let x = R() * 300; x < W; x += 320 + R() * 420) { joints.push(flat(rrect(x, y + 4, 6, h - 6, 3), joint)); if (R() < 0.35) knots.push(flat(ellipsePath(x + 90 + R() * 80, y + h / 2, 12 + h * 0.08, 5 + h * 0.04), joint)); }
    y += h; h *= 1.17; i++;
  }
  return svg(W, H, [
    layer('p0', boards),
    layer('t', joints, { op: 0.7 }),
    layer('t', knots, { op: 0.45 }),
    layer('t', [flat(rrect(-20, 0, W + 40, 22, 0), '#3b2418')], { op: 0.22 }),
  ]);
};
// marble checker floor (2400 x 600)
function marbleFloor() {
  const W = 2400, H = 600, a = [], b = [], lines = [];
  let y = 0, h = 44, row = 0;
  while (y < H) {
    for (let x = -200, k = 0; x < W + 200; x += 200, k++) ((k + row) % 2 ? a : b).push(flat(rrect(x, y, 200, h + 2, 0), '#000'));
    lines.push(flat(rrect(-20, y - 2, W + 40, 4, 0), E.marbleLo));
    y += h; h *= 1.2; row++;
  }
  const recolor = (arr, c) => arr.map((s) => s.replace('fill="#000"', `fill="${c}"`));
  return svg(W, H, [
    layer('p0', recolor(a, E.marble)),
    layer('t', recolor(b, E.tile)),
    layer('t', lines, { op: 0.6 }),
    layer('t', [flat(rrect(-20, 0, W + 40, 24, 0), '#2a1426')], { op: 0.25 }),
  ]);
}

// ---- windows, curtains, doors ---------------------------------------------------------------
// an arched window. o: { w, h, frame, frameLo, sky: 'night' | 'morning' | 'day', bars: 'cross' | 'diamond', pot }
const windowArch = (o) => () => {
  const W = o.w, H = o.h, m = o.m ?? 40, sillH = 54, ox = m, oy = m, ow = W - 2 * m, oh = H - m - sillH - 10;
  const open = archPath(ox, oy, ow, oh), cx = W / 2, bottom = oy + oh;
  const sky = [];
  if (o.sky === 'night') {
    sky.push(flat(open, B.night));
    sky.push(...halo(cx + ow * 0.18, oy + ow * 0.42, ow * 0.5, ow * 0.5, B.nightHi, 5, 0.18));
    const R = rng(o.seed ?? 4);
    for (let i = 0; i < 12; i++) { const x = ox + 20 + R() * (ow - 40), y = oy + ow * 0.2 + R() * (oh * 0.6); sky.push(flat(i % 3 ? ellipsePath(x, y, 3 + R() * 3) : star4(x, y, 9 + R() * 8), i % 2 ? GOLD_PALE : C.white)); }
    const mx = cx + ow * 0.18, my = oy + ow * 0.42, mr = ow * 0.15;
    sky.push(flat(ellipsePath(mx, my, mr), GOLD_PALE), flat(ellipsePath(mx - mr * 0.45, my - mr * 0.25, mr * 0.92), B.night));
    sky.push(flat(blob([[ox - 10, bottom], [ox - 10, bottom - oh * 0.16], [ox + ow * 0.3, bottom - oh * 0.24], [ox + ow * 0.62, bottom - oh * 0.15], [ox + ow + 10, bottom - oh * 0.22], [ox + ow + 10, bottom]], 0.8), B.hillHi));
    sky.push(flat(blob([[ox - 10, bottom], [ox - 10, bottom - oh * 0.09], [ox + ow * 0.45, bottom - oh * 0.14], [ox + ow + 10, bottom - oh * 0.07], [ox + ow + 10, bottom]], 0.8), B.hill));
    sky.push(...circles([[ox + ow * 0.22, bottom - oh * 0.17, 5], [ox + ow * 0.3, bottom - oh * 0.19, 4], [ox + ow * 0.7, bottom - oh * 0.16, 5]], C.amber));
  } else if (o.sky === 'morning') {
    sky.push(flat(open, '#f6cdb2'));
    sky.push(flat(rrect(ox, oy + oh * 0.45, ow, oh * 0.55, 0), '#f9dcb8'));
    sky.push(flat(rrect(ox, oy + oh * 0.68, ow, oh * 0.32, 0), '#fbe7c6'));
    sky.push(...halo(cx - ow * 0.1, bottom - oh * 0.2, ow * 0.4, ow * 0.4, '#fff1c0', 5, 0.3));
    sky.push(flat(ellipsePath(cx - ow * 0.1, bottom - oh * 0.2, ow * 0.14), '#fbd36c'));
    sky.push(flat(blob([[ox + ow * 0.5, oy + oh * 0.4], [ox + ow * 0.62, oy + oh * 0.34], [ox + ow * 0.78, oy + oh * 0.36], [ox + ow * 0.86, oy + oh * 0.42], [ox + ow * 0.6, oy + oh * 0.44]], 0.9), C.white));
    sky.push(flat(blob([[ox - 10, bottom], [ox - 10, bottom - oh * 0.12], [ox + ow * 0.35, bottom - oh * 0.2], [ox + ow * 0.7, bottom - oh * 0.12], [ox + ow + 10, bottom - oh * 0.18], [ox + ow + 10, bottom]], 0.8), '#b5c792'));
  } else {
    sky.push(flat(open, '#bfdcec'));
    sky.push(flat(rrect(ox, oy + oh * 0.6, ow, oh * 0.4, 0), '#d6eaf0'));
    sky.push(flat(blob([[ox + ow * 0.08, oy + oh * 0.34], [ox + ow * 0.2, oy + oh * 0.27], [ox + ow * 0.38, oy + oh * 0.29], [ox + ow * 0.46, oy + oh * 0.35], [ox + ow * 0.2, oy + oh * 0.37]], 0.9), C.white));
    sky.push(flat(blob([[ox + ow * 0.55, oy + oh * 0.55], [ox + ow * 0.68, oy + oh * 0.49], [ox + ow * 0.86, oy + oh * 0.5], [ox + ow * 0.95, oy + oh * 0.56], [ox + ow * 0.7, oy + oh * 0.59]], 0.9), C.white));
    sky.push(flat(blob([[ox - 10, bottom], [ox - 10, bottom - oh * 0.1], [ox + ow * 0.3, bottom - oh * 0.16], [ox + ow * 0.66, bottom - oh * 0.1], [ox + ow + 10, bottom - oh * 0.15], [ox + ow + 10, bottom]], 0.8), '#9fbf86'));
  }
  // glazing bars
  const bars = [], bw = o.barW ?? 14;
  if (o.bars === 'diamond') {
    for (let k = -8; k <= 8; k++) { const x0 = cx + k * 90; bars.push(flat(ribbon([[x0, oy], [x0 + oh, oy + oh]], 6), o.bar ?? GOLD), flat(ribbon([[x0, oy], [x0 - oh, oy + oh]], 6), o.bar ?? GOLD)); }
  }
  bars.push(flat(rrect(cx - bw / 2, oy, bw, oh, 4), o.frame));
  for (const f of o.rows ?? [0.42, 0.7]) bars.push(flat(rrect(ox, oy + oh * f - bw / 2, ow, bw, 4), o.frame));
  const shine = [flat(ribbon([[ox + ow * 0.12, oy + oh * 0.75], [ox + ow * 0.4, oy + oh * 0.35]], 22), '#ffffff'), flat(ribbon([[ox + ow * 0.55, oy + oh * 0.9], [ox + ow * 0.86, oy + oh * 0.45]], 12), '#ffffff')];
  const clip = `<clipPath id="wcl${o.seed ?? 0}"><path d="${open}"/></clipPath>`;
  return svg(W, H, [
    piece(archPath(ox - m * 0.8, oy - m * 0.8, ow + m * 1.6, oh + m * 0.8), o.frame, { f: 'p1' }),
    piece(archPath(ox - m * 0.3, oy - m * 0.3, ow + m * 0.6, oh + m * 0.3), o.frameLo, { f: 's1' }),
    `<defs>${clip}</defs><g clip-path="url(#wcl${o.seed ?? 0})">`,
    layer('t', sky),
    layer('t', shine, { op: 0.12 }),
    layer('s2', bars),
    '</g>',
    o.keystone ? piece(poly([[cx - 34, oy - m * 0.9], [cx + 34, oy - m * 0.9], [cx + 24, oy + 20], [cx - 24, oy + 20]]), o.keystone, { f: 's1' }) : '',
    piece(rrect(ox - m * 1.1, bottom - 6, ow + m * 2.2, sillH, 12), o.frame, { f: 'p2' }),
    layer('t', [flat(rrect(ox - m * 1.1, bottom - 6, ow + m * 2.2, 14, 7), o.sillHi ?? C.white)], { op: 0.4 }),
    ...(o.pot ? potFlower(W - m * 2.2, bottom - 4, o.pot) : []),
  ]);
};
// a flower pot standing on (x, by)
function potFlower(x, by, kind) {
  const pot = kind === 'rose' ? B.roseDeep : '#b8693f';
  return [
    layer('s1', [flat(ribbon([[x, by - 60], [x - 14, by - 120], [x - 30, by - 150]], 8, 5), C.moss), flat(ribbon([[x, by - 60], [x + 12, by - 116], [x + 34, by - 138]], 8, 5), C.moss)]),
    layer('s2', [flat(ellipsePath(x - 24, by - 110, 24, 12), C.leaf, { rot: -30, at: [x - 24, by - 110] }), flat(ellipsePath(x + 26, by - 100, 22, 11), C.leaf, { rot: 30, at: [x + 26, by - 100] })]),
    layer('s1', [...flower5(x - 30, by - 156, 12, kind === 'rose' ? '#f07f95' : C.coral, GOLD_PALE), ...flower5(x + 36, by - 144, 11, kind === 'rose' ? '#f6b3c2' : C.amber, '#fff4d0'), ...flower5(x + 2, by - 176, 12, kind === 'rose' ? '#e9607e' : C.red, GOLD_PALE)]),
    piece(poly([[x - 40, by - 70], [x + 40, by - 70], [x + 30, by], [x - 30, by]]), pot, { f: 's2' }),
    layer('t', [flat(rrect(x - 46, by - 78, 92, 20, 6), mix(pot, '#ffffff', 0.25))]),
  ];
}
// a curtain tied back to the left (400 x 1300): hang it left of a window, flip it for the right
const tiedCurtain = (main, deep, pale, tie) => () => {
  const TIE = 720;
  const shape = blob([[40, 40], [200, 30], [360, 40], [320, 300], [230, 560], [150, TIE], [210, 900], [300, 1120], [360, 1290], [200, 1300], [20, 1290], [30, 1000], [60, TIE], [40, 400]], 0.6);
  const folds = [
    ribbon([[110, 60], [120, 300], [110, TIE - 20]], 16, 6), ribbon([[200, 60], [190, 320], [130, TIE - 10]], 14, 5), ribbon([[290, 60], [250, 300], [150, TIE - 20]], 12, 4),
    ribbon([[110, TIE + 30], [100, 1000], [90, 1280]], 6, 18), ribbon([[150, TIE + 30], [190, 1000], [210, 1280]], 6, 18), ribbon([[170, TIE + 50], [215, 1050], [265, 1270]], 4, 12),
  ];
  return svg(400, 1300, [
    piece(shape, main, { f: 'p1' }),
    layer('t', folds.map((d) => flat(d, deep)), { op: 0.55 }),
    layer('t', [flat(ribbon([[60, 80], [62, 400], [70, TIE - 30]], 10, 4), pale), flat(ribbon([[60, TIE + 40], [50, 1000], [44, 1270]], 4, 10), pale)], { op: 0.6 }),
    layer('s2', [flat(rrect(20, 18, 360, 34, 14), deep)]),
    layer('t', Array.from({ length: 7 }, (_, i) => flat(ring(50 + i * 50, 26, 15, 15, 6), GOLD))),
    piece(blob([[40, TIE - 30], [170, TIE - 40], [180, TIE + 24], [44, TIE + 30]], 0.7), tie, { f: 's1' }),
    layer('s2', [flat(ribbon([[110, TIE + 20], [100, TIE + 90]], 8), tie), flat(blob([[100, TIE + 90], [124, TIE + 150], [76, TIE + 150]], 0.6), tie)]),
    layer('t', [flat(ellipsePath(100, TIE + 92, 16, 14), GOLD_PALE)]),
  ]);
};
// a heavy curtain at the very front, on the left with a swag across the top corner (1000 x 2400); flip for the right
const nearDrape = (main, deep, hi, tie) => () => {
  const TIE = 1360;
  const fringe = (pts) => pts.map(([x, y], i) => flat(rrect(x - 6, y, 12, 34, 5), i % 2 ? GOLD : GOLD_PALE));
  const swagBottom = [];
  for (let i = 0; i <= 20; i++) { const t = i / 20, x = 300 + t * 680, y = 80 + Math.sin(t * Math.PI) * 300 * (1 - t * 0.3) + t * 40; swagBottom.push([x, y]); }
  return svg(1000, 2400, [
    // the hanging curtain, pinched in at the tie
    piece(blob([[-40, -40], [420, -40], [400, 400], [340, 900], [230, TIE], [330, 1700], [430, 2200], [470, 2420], [-40, 2420]], 0.6), main, { f: 'p1' }),
    layer('t', [ribbon([[90, 0], [100, 600], [110, TIE - 40]], 30, 10), ribbon([[220, 0], [220, 600], [180, TIE - 40]], 26, 8), ribbon([[330, 0], [300, 600], [220, TIE - 30]], 20, 6),
      ribbon([[100, TIE + 40], [110, 1900], [120, 2400]], 10, 40), ribbon([[200, TIE + 40], [280, 1900], [320, 2400]], 8, 30)].map((d) => flat(d, deep)), { op: 0.6 }),
    layer('t', [ribbon([[40, 0], [44, 700], [60, TIE - 40]], 18, 8), ribbon([[50, TIE + 40], [40, 2000], [30, 2400]], 8, 20)].map((d) => flat(d, hi)), { op: 0.5 }),
    // the swag across the corner
    piece(blob([[200, -40], [1000, -40], [1000, 60], ...swagBottom.slice().reverse(), [250, 200]], 0.5), main, { f: 'p2' }),
    layer('t', [flat(ribbon(swagBottom.map(([x, y]) => [x, y - 40]), 18, 10), deep), flat(ribbon(swagBottom.map(([x, y]) => [x - 20, y - 110]), 14, 6), deep)], { op: 0.55 }),
    layer('t', fringe(swagBottom.filter((_, i) => i % 1 === 0))),
    // the tie and its tassel
    piece(blob([[-20, TIE - 40], [260, TIE - 50], [270, TIE + 34], [-20, TIE + 44]], 0.7), tie, { f: 's1' }),
    layer('s2', [flat(ribbon([[220, TIE + 20], [230, TIE + 160]], 12), tie), flat(blob([[230, TIE + 150], [272, TIE + 280], [188, TIE + 280]], 0.6), tie)]),
    layer('t', [flat(ellipsePath(230, TIE + 160, 26, 22), GOLD_PALE), ...Array.from({ length: 6 }, (_, i) => flat(rrect(196 + i * 12, TIE + 260, 8, 40, 4), GOLD))]),
    layer('s2', [flat(ribbon([[980, 100], [984, 200]], 10), tie), flat(blob([[984, 190], [1010, 290], [958, 290]], 0.6), tie)]),
  ]);
};
// a panelled door in a moulded frame (600 x 1000); the doorway is about 900 tall
const doorPanel = (o) => () => {
  const W = 600, H = 1000;
  return svg(W, H, [
    piece(archPath(10, 10, W - 20, H - 10), o.frame, { f: 'p1' }),
    piece(archPath(50, 50, W - 100, H - 50), o.door, { f: 'p2' }),
    layer('t', [flat(ribbon([[W / 2, 60], [W / 2, H - 10]], 8), o.doorLo)]),
    layer('s1', [flat(rrect(90, 330, 170, 280, 18), o.doorLo), flat(rrect(340, 330, 170, 280, 18), o.doorLo), flat(rrect(90, 660, 170, 260, 18), o.doorLo), flat(rrect(340, 660, 170, 260, 18), o.doorLo)]),
    layer('t', [flat(rrect(108, 348, 134, 244, 12), o.doorHi), flat(rrect(358, 348, 134, 244, 12), o.doorHi), flat(rrect(108, 678, 134, 224, 12), o.doorHi), flat(rrect(358, 678, 134, 224, 12), o.doorHi)]),
    layer('s1', [flat(o.heart ? heart(W / 2, 180, 60) : ellipsePath(W / 2, 190, 80, 70), o.doorLo)]),
    layer('t', [flat(o.heart ? heart(W / 2, 182, 40) : ellipsePath(W / 2, 190, 56, 48), o.doorHi)]),
    layer('s2', circles([[W / 2 - 40, 640, 18], [W / 2 + 40, 640, 18]], GOLD)),
    layer('t', circles([[W / 2 - 44, 634, 6], [W / 2 + 36, 634, 6]], GOLD_PALE)),
  ]);
};
// a plank door in a stone arch (600 x 1000)
function plankDoor() {
  const W = 600, H = 1000, R = rng(8), stones = [];
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI + (i / 12) * Math.PI, cx = W / 2, cy = 300, rr = 270;
    stones.push(flat(ellipsePath(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 38, 34), i % 2 ? '#a99a94' : '#988883'));
  }
  for (let y = 320; y < H; y += 80) { stones.push(flat(rrect(0, y, 66, 70, 14), (y / 80) % 2 ? '#a99a94' : '#988883'), flat(rrect(W - 66, y + 30, 66, 70, 14), (y / 80) % 2 ? '#988883' : '#a99a94')); }
  const planks = [];
  for (let x = 60, k = 0; x < W - 60; x += 80, k++) planks.push(flat(rrect(x + 2, 40, 76, H, 6), k % 2 ? E.plank : E.plankLo));
  return svg(W, H, [
    layer('p1', stones),
    `<defs><clipPath id="pdc"><path d="${archPath(60, 30, W - 120, H - 30)}"/></clipPath></defs><g clip-path="url(#pdc)">`,
    layer('p2', planks),
    layer('t', Array.from({ length: 8 }, () => flat(ellipsePath(80 + R() * 440, 200 + R() * 700, 8, 4), E.plankJoint)), { op: 0.6 }),
    '</g>',
    layer('s1', [flat(rrect(60, 300, 380, 40, 10), C.inkSoft), flat(rrect(60, 760, 380, 40, 10), C.inkSoft)]),
    layer('t', circles([[90, 320, 7], [170, 320, 7], [250, 320, 7], [90, 780, 7], [170, 780, 7], [250, 780, 7]], C.grey)),
    layer('s2', [flat(ring(450, 560, 34, 34, 9), C.inkSoft), flat(ellipsePath(450, 524, 14), C.smoke)]),
  ]);
}

// ---- the pea princess's bedroom --------------------------------------------------------------
// the canopy over the bed (1300 x 1800): a crowned dome, a scalloped valance, a pale backdrop
// and two drapes sweeping out to the sides. The mattress tower stands in front of it.
function canopy() {
  const W = 1300, H = 1800, cx = W / 2, R = rng(17);
  const stars = [];
  for (let y = 460; y < H - 120; y += 150) for (let x = 300 + ((y / 150) % 2) * 70; x < 1020; x += 140) stars.push(flat(star4(x, y, 16), B.blue));
  const scallops = [], tass = [];
  for (let i = 0; i < 9; i++) { const x = cx - 360 + i * 90; scallops.push(flat(blob([[x, 300], [x + 90, 300], [x + 86, 340], [x + 45, 380], [x + 4, 340]], 0.8), B.blueDeep)); tass.push(flat(blob([[x + 45, 370], [x + 58, 410], [x + 32, 410]], 0.6), GOLD), flat(ellipsePath(x + 45, 372, 9), GOLD_PALE)); }
  const drape = (s) => {
    const X = (x) => cx + s * (x - cx);
    return blob([[X(cx - 320), 290], [X(cx - 200), 300], [X(cx - 240), 520], [X(cx - 380), 800], [X(cx - 400), 1100], [X(cx - 360), 1500], [X(cx - 330), H], [X(30), H], [X(10), 1400], [X(20), 900], [X(120), 520], [X(250), 330]], 0.6);
  };
  const folds = (s) => {
    const X = (x) => cx + s * (x - cx);
    return [ribbon([[X(320), 330], [X(180), 700], [X(130), 1200], [X(150), H]], 10, 24), ribbon([[X(400), 320], [X(270), 800], [X(220), 1300], [X(230), H]], 8, 20), ribbon([[X(250), 340], [X(90), 800], [X(70), 1300], [X(80), H]], 8, 16)];
  };
  return svg(W, H, [
    piece(rrect(cx - 380, 300, 760, H - 300, 10), B.bluePale, { f: 'p1' }),
    layer('t', stars, { op: 0.55 }),
    piece(drape(1), B.blue, { f: 'p2' }),
    piece(drape(-1), B.blue, { f: 'p3' }),
    layer('t', [...folds(1), ...folds(-1)].map((d) => flat(d, B.blueDeep)), { op: 0.5 }),
    layer('t', [flat(ribbon([[60, 1500], [44, 1700], [40, H]], 6, 14), B.bluePale), flat(ribbon([[W - 60, 1500], [W - 44, 1700], [W - 40, H]], 6, 14), B.bluePale)], { op: 0.5 }),
    // dome
    piece(blob([[cx - 380, 300], [cx - 330, 190], [cx - 180, 120], [cx, 104], [cx + 180, 120], [cx + 330, 190], [cx + 380, 300]], 0.8), B.blue, { f: 'p1' }),
    layer('t', [-2, -1, 0, 1, 2].map((k) => flat(ribbon([[cx + k * 60, 112], [cx + k * 130, 200], [cx + k * 170, 296]], 6, 16), B.blueDeep)), { op: 0.5 }),
    layer('s2', scallops),
    piece(rrect(cx - 400, 282, 800, 30, 12), GOLD, { f: 's1' }),
    layer('t', circles(Array.from({ length: 12 }, (_, i) => [cx - 370 + i * 67, 297, 7]), GOLD_PALE)),
    layer('t', tass),
    ...crown(cx, 120, 160, 110, GOLD, GOLD_PALE, B.roseDeep),
    layer('t', circles([[R() * 0 + cx - 220, 230, 8], [cx + 220, 230, 8], [cx, 200, 10]], GOLD_PALE)),
  ]);
}
// the bed itself, side on (1000 x 560): tall headboard on the left, footboard on the right.
// The mattresses sit on the side rail, at y 380.
function bedBase() {
  const W = 1000, H = 560;
  return svg(W, H, [
    // headboard
    piece(blob([[20, H - 70], [20, 120], [40, 60], [90, 30], [140, 60], [160, 120], [160, H - 70]], 0.5), B.roseDeep, { f: 'p1' }),
    layer('t', [flat(rrect(48, 150, 84, 300, 30), B.rose), flat(heart(90, 110, 30), B.rosePale)]),
    layer('s2', circles([[90, 22, 20]], GOLD)),
    // footboard
    piece(blob([[840, H - 70], [840, 250], [870, 214], [940, 214], [970, 250], [970, H - 70]], 0.5), B.roseDeep, { f: 'p1' }),
    layer('t', [flat(rrect(866, 270, 78, 180, 24), B.rose)]),
    layer('s2', circles([[905, 196, 18]], GOLD)),
    // side rail with a carved panel
    piece(rrect(120, 370, 760, 110, 18), B.roseDeep, { f: 'p2' }),
    layer('t', [flat(rrect(150, 392, 700, 66, 14), B.rose), ...[260, 500, 740].map((x) => flat(heart(x, 424, 18), B.rosePale)), ...[380, 620].flatMap((x) => flower5(x, 424, 9, B.rosePale, GOLD_PALE))]),
    layer('s1', [flat(rrect(120, 366, 760, 16, 6), GOLD)]),
    // stubby legs
    layer('s1', [[40, 470], [120, 470], [840, 470], [920, 470]].map(([x, y]) => flat(blob([[x, y], [x + 40, y], [x + 46, y + 40], [x + 34, y + 76], [x + 40, H], [x, H], [x + 6, y + 76], [x - 6, y + 40]], 0.7), B.roseDeep))),
    layer('t', circles([[60, 512, 14], [140, 512, 14], [860, 512, 14], [940, 512, 14]], GOLD)),
  ]);
}
// twenty mattresses (1100 x 1300), stacked a little crookedly on the bed; a pillow and a quilt on
// top. Bottom of the stack at the bottom of the drawing; top surface at about y 134.
const MAT = [
  ['#f4a7b9', '#fbe1e8', 'stripe'], ['#9fd3c7', '#e7f6f0', 'dots'], ['#f6d36b', '#e58f4a', 'zig'], ['#9cb8e6', '#ffffff', 'check'],
  ['#c6a6e0', '#f6e8ff', 'flower'], ['#f7b98b', '#fff1e0', 'wave'], ['#f3ead6', '#e99aa6', 'hearts'], ['#6fb3b0', '#d8f0ea', 'stripe'],
  ['#ef8a78', '#fde2d6', 'dots'], ['#b9cf94', '#f2f8e4', 'tuft'], ['#e9b949', '#fff3c8', 'check'], ['#d78fb3', '#fbe3ef', 'zig'],
  ['#88c4e8', '#f0faff', 'flower'], ['#f2c9a0', '#c97a5a', 'stripe'], ['#a9d18e', '#f4fbe8', 'wave'], ['#e7a0a0', '#ffffff', 'hearts'],
  ['#b3b8e8', '#f1f2ff', 'dots'], ['#ffd9a8', '#e58a6b', 'check'], ['#d6e6a8', '#7fb07a', 'flower'], ['#f0b6d0', '#ffffff', 'tuft'],
];
// each mattress sits a little off the one below; higher up they lean further, like a wobbly tower
const matX = (i) => 550 + Math.round((14 + i * 0.9) * Math.sin(i * 1.15) + 9 * Math.sin(i * 0.43 + 1) + i * i * 0.12);
function mattressStack() {
  const W = 1100, H = 1300, N = 20, mh = 58, body = [];
  for (let i = 0; i < N; i++) {
    const [col, acc, pat] = MAT[i];
    const w = 790 + ((i * 7) % 5) * 12 - (i > 15 ? 20 : 0);
    const cx = matX(i);
    const y1 = H - 4 - i * mh, y0 = y1 - mh - 4, x0 = cx - w / 2, x1 = cx + w / 2, my = (y0 + y1) / 2;
    const out = [];
    out.push(piece(blob([[x0 + 22, y0 + 3], [cx, y0 - 3], [x1 - 22, y0 + 3], [x1 + 3, my], [x1 - 22, y1], [cx, y1 + 2], [x0 + 22, y1], [x0 - 3, my]], 0.75), col, { f: ['p1', 'p2', 'p3'][i % 3] }));
    const ix0 = x0 + 34, ix1 = x1 - 34, iy0 = y0 + 12, iy1 = y1 - 10, k = [];
    if (pat === 'stripe') for (let x = ix0 + 6; x < ix1 - 10; x += 34) k.push(flat(rrect(x, iy0, 13, iy1 - iy0, 3), acc));
    if (pat === 'dots') for (let x = ix0 + 12, j = 0; x < ix1 - 6; x += 30, j++) k.push(flat(ellipsePath(x, j % 2 ? iy0 + 10 : iy1 - 10, 6.5), acc));
    if (pat === 'check') for (let x = ix0, j = 0; x < ix1 - 20; x += 28, j++) { k.push(flat(rrect(x, j % 2 ? iy0 : my - 2, 26, (iy1 - iy0) / 2, 2), acc)); }
    if (pat === 'zig') { const pts = []; for (let x = ix0, j = 0; x <= ix1; x += 24, j++) pts.push([x, j % 2 ? iy0 + 6 : iy1 - 6]); k.push(flat(ribbon(pts, 7), acc)); }
    if (pat === 'wave') { for (const yy of [iy0 + 7, iy1 - 7]) { const pts = []; for (let x = ix0; x <= ix1; x += 14) pts.push([x, yy + Math.sin(x / 18) * 5]); k.push(flat(ribbon(pts, 6), acc)); } }
    if (pat === 'flower') for (let x = ix0 + 30; x < ix1 - 10; x += 74) k.push(...flower5(x, my, 7, acc, GOLD_PALE));
    if (pat === 'hearts') for (let x = ix0 + 24; x < ix1 - 10; x += 56) k.push(flat(heart(x, my, 10), acc));
    if (pat === 'tuft') { k.push(flat(rrect(ix0, iy0 + 2, ix1 - ix0, 5, 2), acc), flat(rrect(ix0, iy1 - 7, ix1 - ix0, 5, 2), acc)); for (let x = ix0 + 30; x < ix1; x += 80) k.push(flat(ellipsePath(x, my, 6), mix(col, '#000000', 0.25))); }
    out.push(layer('t', k, { op: 0.9 }));
    // round ends a shade darker, and the seam piping
    out.push(layer('t', [flat(ellipsePath(x0 + 16, my, 18, mh * 0.42), mix(col, '#5a2a3a', 0.18)), flat(ellipsePath(x1 - 16, my, 18, mh * 0.42), mix(col, '#5a2a3a', 0.18))], { op: 0.7 }));
    body.push(...out);
  }
  // pillow and quilt on the top mattress
  const top = H - 4 - (N - 1) * mh - mh - 4, tcx = matX(19);
  const px = tcx - 300;
  body.push(piece(blob([[px - 110, top + 4], [px - 100, top - 50], [px, top - 70], [px + 100, top - 52], [px + 116, top + 4], [px, top + 12]], 0.85), C.white, { f: 'p1' }));
  body.push(layer('t', Array.from({ length: 9 }, (_, i) => flat(ellipsePath(px - 100 + i * 25, top - 54 - Math.sin((i / 8) * Math.PI) * 14, 10), '#f4d7de'))));
  body.push(layer('t', [flat(heart(px, top - 26, 16), '#f3b0c0')]));
  const qx = tcx + 140;
  body.push(piece(blob([[qx - 90, top + 2], [qx + 260, top - 6], [qx + 300, top + 40], [qx + 300, top + 190], [qx + 250, top + 210], [qx + 240, top + 30], [qx - 80, top + 16]], 0.6), B.blue, { f: 'p2' }));
  body.push(layer('t', [flat(star4(qx + 70, top + 4, 14), C.white), flat(star4(qx + 170, top + 2, 12), GOLD_PALE), flat(star4(qx + 272, top + 100, 14), C.white), flat(star4(qx + 270, top + 160, 10), GOLD_PALE), flat(rrect(qx + 246, top + 196, 50, 10, 4), B.bluePale)]));
  return svg(W, H, body);
}
// the pea (60 x 60), and the pea on a velvet cushion for the museum (320 x 220)
function pea() {
  return svg(60, 60, [
    piece(ellipsePath(30, 32, 22, 21), '#79b84a', { f: 's1' }),
    layer('t', [flat(ellipsePath(26, 27, 13, 12), '#9fd06a'), flat(ellipsePath(22, 22, 5, 4), '#e8f7c8')]),
  ]);
}
function peaCushion() {
  return svg(320, 220, [
    piece(blob([[20, 170], [40, 110], [160, 92], [280, 110], [300, 170], [160, 200]], 0.8), E.red, { f: 'p1' }),
    layer('t', [flat(blob([[60, 130], [160, 108], [260, 130], [160, 140]], 0.9), E.redPale)], { op: 0.5 }),
    layer('s1', [[20, 170], [300, 170], [40, 110], [280, 110]].map(([x, y]) => flat(blob([[x, y], [x + 12, y + 40], [x - 12, y + 40]], 0.6), GOLD))),
    layer('t', circles([[20, 170, 10], [300, 170, 10], [40, 110, 9], [280, 110, 9]], GOLD_PALE)),
    piece(ellipsePath(160, 100, 24, 23), '#79b84a', { f: 's1' }),
    layer('t', [flat(ellipsePath(156, 94, 14, 13), '#9fd06a'), flat(ellipsePath(151, 89, 5, 4), '#e8f7c8')]),
  ]);
}
// a tall ladder (420 x 1440), leaning left: its feet on the right at the bottom, its top on the left
function ladder() {
  const bl = [236, 1432], br = [396, 1432], tl = [36, 12], tr = [186, 12];
  const rungs = [];
  for (let i = 1; i <= 12; i++) { const t = i / 13.2; rungs.push(flat(ribbon([lerp(bl, tl, t), lerp(br, tr, t)], 20), C.woodPale)); }
  return svg(420, 1440, [
    layer('s1', rungs),
    piece(ribbon([bl, tl], 30, 26), C.wood, { f: 'p1' }),
    piece(ribbon([br, tr], 30, 26), C.wood, { f: 'p2' }),
    layer('t', [flat(ribbon([lerp(bl, tl, 0.02), lerp(bl, tl, 0.98)], 8), C.woodPale), flat(ribbon([lerp(br, tr, 0.02), lerp(br, tr, 0.98)], 8), C.woodPale)], { op: 0.6 }),
    // a bow tied near the top
    layer('s2', [flat(blob([[110, 92], [60, 60], [56, 110]], 0.7), B.roseDeep), flat(blob([[110, 92], [160, 66], [164, 116]], 0.7), B.roseDeep), flat(ribbon([[106, 96], [86, 150], [96, 180]], 10, 6), B.roseDeep), flat(ribbon([[114, 96], [130, 150], [122, 176]], 10, 6), B.roseDeep)]),
    layer('t', [flat(ellipsePath(110, 92, 14), B.rose)]),
  ]);
}
// a tall painted wardrobe (700 x 1180) with a hat box on top
function wardrobe() {
  const W = 700, H = 1180;
  return svg(W, H, [
    layer('s1', [[70, 1110], [600, 1110]].map(([x, y]) => flat(blob([[x, y], [x + 40, y], [x + 34, H], [x + 6, H]], 0.6), GOLD_DEEP))),
    piece(blob([[200, 250], [230, 170], [300, 120], [350, 100], [400, 120], [470, 170], [500, 250]], 0.7), B.blueDeep, { f: 'p1' }),
    layer('t', [flat(heart(350, 190, 34), B.rosePale)]),
    layer('s2', circles([[350, 92, 22]], GOLD)),
    piece(rrect(40, 240, 620, 880, 22), B.blue, { f: 'p2' }),
    layer('s1', [flat(rrect(20, 226, 660, 40, 14), B.blueDeep), flat(rrect(30, 1090, 640, 34, 12), B.blueDeep)]),
    layer('s1', [flat(rrect(74, 290, 266, 580, 20), B.bluePale), flat(rrect(360, 290, 266, 580, 20), B.bluePale)]),
    layer('t', [flat(ellipsePath(207, 560, 90, 200), B.blue), flat(ellipsePath(493, 560, 90, 200), B.blue)], { op: 0.55 }),
    layer('t', [...flower5(207, 470, 18, B.rose, GOLD_PALE), ...flower5(493, 470, 18, B.rose, GOLD_PALE), ...flower5(207, 640, 12, B.roseDeep, GOLD_PALE), ...flower5(493, 640, 12, B.roseDeep, GOLD_PALE)]),
    layer('t', [flat(ellipsePath(170, 540, 18, 9), C.leaf, { rot: -30, at: [170, 540] }), flat(ellipsePath(244, 540, 18, 9), C.leaf, { rot: 30, at: [244, 540] }), flat(ellipsePath(456, 540, 18, 9), C.leaf, { rot: -30, at: [456, 540] }), flat(ellipsePath(530, 540, 18, 9), C.leaf, { rot: 30, at: [530, 540] })]),
    layer('s1', [flat(rrect(74, 900, 552, 80, 14), B.bluePale), flat(rrect(74, 995, 552, 80, 14), B.bluePale)]),
    layer('s2', circles([[322, 590, 14], [378, 590, 14], [350, 940, 13], [350, 1035, 13]], GOLD)),
    // hat box on the left of the crest
    piece(rrect(60, 140, 140, 100, 14), B.rose, { f: 's1' }),
    layer('t', [...[80, 110, 140, 170].map((x) => flat(rrect(x, 152, 14, 86, 4), B.rosePale)), flat(rrect(52, 128, 156, 28, 10), B.roseDeep)]),
    layer('t', [flat(blob([[130, 128], [100, 100], [96, 130]], 0.7), GOLD), flat(blob([[130, 128], [160, 100], [164, 130]], 0.7), GOLD)]),
  ]);
}
// a bedside table (380 x 460) with a book and a cup; its top is at y 140
function nightstand() {
  return svg(380, 460, [
    layer('s1', [[60, 380], [300, 380]].map(([x, y]) => flat(ribbon([[x + 10, y], [x, y + 40], [x + 14, 456]], 22, 14), B.roseDeep))),
    piece(rrect(40, 160, 300, 230, 16), B.rose, { f: 'p1' }),
    layer('s1', [flat(rrect(66, 190, 248, 80, 12), B.rosePale), flat(rrect(66, 286, 248, 80, 12), B.rosePale)]),
    layer('s2', circles([[190, 230, 11], [190, 326, 11]], GOLD)),
    piece(rrect(10, 132, 360, 36, 14), B.roseDeep, { f: 's1' }),
    // a little book and a cup
    layer('s1', [flat(rrect(220, 94, 120, 38, 6), B.blue), flat(rrect(230, 62, 104, 34, 6), '#f3c66c')]),
    layer('t', [flat(rrect(226, 104, 110, 6, 3), C.white), flat(rrect(236, 72, 94, 5, 3), C.white)]),
    piece(blob([[262, 30], [306, 30], [300, 62], [268, 62]], 0.6), C.white, { f: 't' }),
  ]);
}
// an oval rug (1400 x 260)
function rugOval() {
  const cx = 700, cy = 130, fr = [];
  for (let i = 0; i < 14; i++) { const a = Math.PI * 0.62 + (i / 13) * Math.PI * 0.76; fr.push(flat(ribbon([[cx + Math.cos(a) * 680, cy + Math.sin(a) * 104], [cx + Math.cos(a) * 714, cy + Math.sin(a) * 112]], 6), C.cream)); fr.push(flat(ribbon([[cx - Math.cos(a) * 680, cy + Math.sin(a) * 104], [cx - Math.cos(a) * 714, cy + Math.sin(a) * 112]], 6), C.cream)); }
  const motif = [];
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; motif.push(flat(heart(cx + Math.cos(a) * 520, cy + Math.sin(a) * 70, 14), B.rose)); }
  return svg(1400, 260, [
    layer('t', fr),
    piece(ellipsePath(cx, cy, 680, 106), B.blueDeep, { f: 'p1' }),
    layer('s1', [flat(ellipsePath(cx, cy, 620, 90), B.blue)]),
    layer('t', motif),
    layer('s1', [flat(ellipsePath(cx, cy, 420, 56), B.bluePale)]),
    layer('t', [flat(ellipsePath(cx, cy, 300, 36), B.rosePale), ...flower5(cx, cy, 16, B.rose, GOLD_PALE), ...flower5(cx - 200, cy, 10, B.blue, GOLD_PALE), ...flower5(cx + 200, cy, 10, B.blue, GOLD_PALE)]),
  ]);
}
// a framed little painting (380 x 480): a castle on a hill in the sun, a bow above
function portrait() {
  return svg(380, 480, [
    layer('s2', [flat(ribbon([[190, 70], [150, 10], [120, 30]], 8), B.roseDeep), flat(ribbon([[190, 70], [230, 10], [260, 30]], 8), B.roseDeep)]),
    piece(ellipsePath(190, 280, 170, 190), GOLD, { f: 'p1' }),
    layer('t', circles(Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * TAU; return [190 + Math.cos(a) * 158, 280 + Math.sin(a) * 178, 8]; }), GOLD_PALE)),
    `<defs><clipPath id="ptc"><path d="${ellipsePath(190, 280, 132, 152)}"/></clipPath></defs><g clip-path="url(#ptc)">`,
    layer('t', [flat(ellipsePath(190, 280, 140, 160), '#cfe2ee'), flat(ellipsePath(260, 200, 30), '#f6cf63'),
      flat(blob([[40, 380], [90, 330], [200, 310], [320, 340], [340, 440], [40, 440]], 0.8), '#9cc07c'),
      flat(rrect(150, 240, 90, 90, 4), B.rosePale), flat(rrect(130, 210, 34, 120, 4), B.rose), flat(rrect(226, 210, 34, 120, 4), B.rose),
      flat(poly([[124, 214], [147, 170], [170, 214]]), B.blueDeep), flat(poly([[220, 214], [243, 170], [266, 214]]), B.blueDeep), flat(poly([[146, 244], [195, 200], [244, 244]]), B.blueDeep),
      flat(archPath(182, 290, 26, 40), B.roseDeep), flat(blob([[40, 450], [120, 380], [240, 400], [340, 380], [340, 460]], 0.8), '#7fae68')]),
    '</g>',
    layer('t', [flat(ring(190, 280, 136, 156, 8), GOLD_DEEP)]),
    layer('s2', [flat(blob([[190, 74], [160, 50], [160, 96]], 0.7), B.roseDeep), flat(blob([[190, 74], [220, 50], [220, 96]], 0.7), B.roseDeep), flat(ellipsePath(190, 74, 12), B.rose)]),
  ]);
}
// a pair of slippers (240 x 90)
function slippers() {
  const one = (x) => [piece(blob([[x, 80], [x + 10, 46], [x + 50, 30], [x + 96, 44], [x + 104, 80]], 0.8), B.rose, { f: 's1' }), layer('t', [flat(blob([[x + 50, 44], [x + 96, 48], [x + 100, 74], [x + 54, 70]], 0.8), B.roseDeep)], { op: 0.5 }), layer('s2', [flat(ellipsePath(x + 30, 44, 16), C.white)])];
  return svg(240, 90, [...one(10), ...one(126)]);
}

// ---- the emperor's great hall ----------------------------------------------------------------
// a marble pillar (380 x 2000) with a gold capital
function pillar() {
  const flutes = [];
  for (let x = 82; x < 300; x += 44) flutes.push(flat(rrect(x, 300, 18, 1360, 9), E.marbleLo));
  return svg(380, 2000, [
    piece(rrect(50, 260, 280, 1460, 6), E.marble, { f: 'p1' }),
    layer('t', flutes, { op: 0.8 }),
    layer('t', [flat(rrect(60, 280, 26, 1420, 12), E.marbleHi)], { op: 0.8 }),
    // capital
    piece(blob([[40, 270], [60, 200], [320, 200], [340, 270]], 0.4), GOLD, { f: 's1' }),
    layer('s2', [flat(ring(70, 196, 46, 42, 14), GOLD), flat(ring(310, 196, 46, 42, 14), GOLD), flat(ellipsePath(70, 196, 16), GOLD_DEEP), flat(ellipsePath(310, 196, 16), GOLD_DEEP)]),
    piece(rrect(0, 100, 380, 70, 8), E.marble, { f: 'p2' }),
    layer('s1', [flat(rrect(-10, 150, 400, 30, 8), GOLD), flat(rrect(-10, 70, 400, 34, 8), GOLD)]),
    layer('t', circles(Array.from({ length: 8 }, (_, i) => [30 + i * 46, 136, 9]), GOLD)),
    piece(rrect(-10, -40, 400, 112, 0), E.marble, { f: 'p3' }),
    // base
    piece(rrect(30, 1700, 320, 60, 18), GOLD, { f: 's1' }),
    piece(rrect(0, 1750, 380, 250, 8), E.marble, { f: 'p2' }),
    layer('t', [flat(rrect(30, 1790, 320, 170, 8), E.marbleLo)], { op: 0.7 }),
  ]);
}
// a banner hanging from a gold rod (340 x 1000), swallow-tailed, with a crown
const banner = (main, deep, trim) => () => {
  const shape = poly([[40, 40], [300, 40], [300, 900], [170, 800], [40, 900]]);
  return svg(340, 1000, [
    piece(shape, main, { f: 'p1' }),
    layer('t', [flat(poly([[40, 40], [80, 40], [80, 870], [40, 900]]), deep), flat(poly([[260, 40], [300, 40], [300, 900], [260, 870]]), deep)], { op: 0.8 }),
    layer('t', [flat(rrect(84, 40, 14, 800, 4), trim), flat(rrect(242, 40, 14, 800, 4), trim)]),
    ...crown(170, 380, 150, 110, trim, GOLD_PALE, deep),
    layer('t', [flat(ellipsePath(170, 470, 40, 14), trim), ...[170].map((x) => flat(star4(x, 560, 34), trim)), flat(star4(120, 640, 18), trim), flat(star4(220, 640, 18), trim)]),
    layer('s2', [[40, 900], [300, 900], [170, 800]].map(([x, y]) => flat(blob([[x, y], [x + 18, y + 70], [x - 18, y + 70]], 0.6), trim))),
    piece(rrect(10, 20, 320, 30, 14), GOLD_DEEP, { f: 's1' }),
    layer('s2', circles([[14, 35, 24], [326, 35, 24]], GOLD)),
  ]);
};
// a gold chandelier (900 x 1000) hanging from its chain; candles lit. Hang it with anchor [0.5, 0].
function chandelier() {
  const cx = 450, chain = [];
  for (let y = 0; y < 330; y += 36) chain.push(flat(ring(cx, y + 18, 12, 18, 5), GOLD_DEEP));
  const cups = [[110, 560], [270, 600], [450, 470], [630, 600], [790, 560]];
  const arms = cups.map(([x, y]) => flat(ribbon([[cx, 600], [cx + (x - cx) * 0.4, 660], [x + (x < cx ? 30 : -30) * 0.3, y + 40], [x, y + 10]], 16, 12), GOLD));
  const drops = [];
  for (let i = 0; i < 9; i++) { const x = cx - 240 + i * 60, y = 680 + Math.sin((i / 8) * Math.PI) * 50; drops.push(flat(ribbon([[x, y - 30], [x, y]], 3), GOLD_PALE), flat(blob([[x, y], [x + 11, y + 22], [x, y + 40], [x - 11, y + 22]], 0.8), '#e4f1f6')); }
  const fl = (x, y) => [flat(blob([[x, y - 66], [x + 13, y - 28], [x + 10, y - 6], [x, y], [x - 10, y - 6], [x - 13, y - 28]], 0.85), FLAME), flat(blob([[x, y - 36], [x + 6, y - 16], [x, y - 6], [x - 6, y - 16]], 0.85), FLAME_CORE)];
  return svg(900, 1000, [
    layer('t', halo(cx, 520, 440, 300, GLOW, 6, 0.06)),
    layer('t', chain),
    layer('t', drops),
    layer('s1', arms),
    piece(blob([[cx - 70, 420], [cx + 70, 420], [cx + 90, 560], [cx + 40, 680], [cx, 720], [cx - 40, 680], [cx - 90, 560]], 0.8), GOLD, { f: 'p1' }),
    layer('t', [flat(ellipsePath(cx - 26, 520, 16, 60), GOLD_PALE), flat(ellipsePath(cx, 600, 22), E.red)], { op: 0.8 }),
    piece(ellipsePath(cx, 410, 90, 22), GOLD_DEEP, { f: 's1' }),
    ...crown(cx, 400, 120, 70),
    ...cups.flatMap(([x, y]) => candle(x, y, 70, 28)),
    layer('s2', cups.map(([x, y]) => flat(blob([[x - 34, y], [x, y - 8], [x + 34, y], [x + 22, y + 22], [x - 22, y + 22]], 0.8), GOLD))),
    layer('t', cups.flatMap(([x, y]) => fl(x, y - 76))),
  ]);
}
// the throne (640 x 820): seat cushion top at y 520, i.e. 300 above its feet
function throne() {
  const W = 640, H = 820, cx = W / 2;
  const tufts = [];
  for (let y = 220; y < 480; y += 70) for (let x = 230 + ((y - 220) / 70 % 2) * 45; x <= 420; x += 90) tufts.push(flat(ellipsePath(x, y, 8), GOLD_PALE));
  return svg(W, H, [
    // legs
    layer('s1', [[170, 600], [470, 600]].map(([x, y]) => flat(ribbon([[x, y], [x - 16 * Math.sign(cx - x) * -1, y + 100], [x + 8 * Math.sign(cx - x), y + 190]], 40, 26), GOLD_DEEP))),
    layer('s2', circles([[178, 800, 22], [462, 800, 22]], GOLD)),
    // the back
    piece(archPath(130, 60, 380, 520), GOLD, { f: 'p1' }),
    piece(archPath(170, 100, 300, 460), E.red, { f: 'p2' }),
    layer('t', tufts),
    layer('t', [flat(ribbon([[190, 300], [200, 180], [260, 120]], 14, 6), E.redPale)], { op: 0.5 }),
    layer('s2', circles([[130, 270, 26], [510, 270, 26]], GOLD)),
    ...crown(cx, 92, 170, 120),
    // arms
    layer('s1', [flat(rrect(70, 420, 140, 44, 20), GOLD), flat(rrect(430, 420, 140, 44, 20), GOLD)]),
    layer('s2', [flat(ring(84, 446, 40, 40, 14), GOLD), flat(ring(556, 446, 40, 40, 14), GOLD), flat(ribbon([[96, 470], [110, 540], [140, 580]], 20, 14), GOLD), flat(ribbon([[544, 470], [530, 540], [500, 580]], 20, 14), GOLD)]),
    layer('t', [flat(ellipsePath(84, 446, 12), E.red), flat(ellipsePath(556, 446, 12), E.red)]),
    // seat
    piece(blob([[110, 540], [140, 506], [320, 496], [500, 506], [530, 540], [500, 572], [320, 580], [140, 572]], 0.85), E.red, { f: 'p3' }),
    layer('t', [flat(blob([[160, 520], [320, 508], [480, 520], [320, 530]], 0.9), E.redPale)], { op: 0.6 }),
    piece(blob([[140, 566], [500, 566], [490, 640], [440, 626], [380, 650], [320, 630], [260, 650], [200, 626], [150, 640]], 0.5), GOLD, { f: 's1' }),
    layer('t', [flat(ellipsePath(cx, 600, 20, 16), E.red), flat(ellipsePath(cx - 100, 596, 10), C.teal), flat(ellipsePath(cx + 100, 596, 10), C.teal)]),
    layer('t', [[120, 540], [520, 540]].flatMap(([x, y]) => [flat(blob([[x, y], [x + 14, y + 50], [x - 14, y + 50]], 0.6), GOLD), flat(ellipsePath(x, y, 10), GOLD_PALE)])),
  ]);
}
// the dais (1400 x 230): two steps with a red carpet down the front; the top step is at y 20
function dais() {
  const W = 1400, H = 230;
  return svg(W, H, [
    piece(rrect(0, 112, W, 118, 8), E.panel, { f: 'p1' }),
    layer('t', [flat(rrect(0, 112, W, 20, 6), E.tile)]),
    piece(rrect(170, 18, W - 340, 104, 8), E.panelIn, { f: 'p2' }),
    layer('t', [flat(rrect(170, 18, W - 340, 20, 6), E.tile)]),
    layer('s1', [flat(rrect(170, 36, W - 340, 10, 4), GOLD), flat(rrect(0, 130, W, 10, 4), GOLD)]),
    layer('t', [...[300, 470, 930, 1100].map((x) => flat(star4(x, 82, 22), GOLD)), ...[90, 280, 1120, 1310].map((x) => flat(star4(x, 182, 24), GOLD))]),
    piece(poly([[560, 18], [840, 18], [840, 112], [870, 112], [870, H], [530, H], [530, 112], [560, 112]]), E.red, { f: 's1' }),
    layer('t', [flat(rrect(574, 18, 10, 96, 4), GOLD), flat(rrect(816, 18, 10, 96, 4), GOLD), flat(rrect(544, 116, 10, 110, 4), GOLD), flat(rrect(846, 116, 10, 110, 4), GOLD)]),
  ]);
}
// a cloth of state behind the throne (1000 x 1500): a red hanging under a gold-fringed canopy
function clothOfState() {
  const W = 1000, H = 1500, cx = W / 2, sc = [], fr = [];
  for (let i = 0; i < 10; i++) { const x = 40 + i * 92; sc.push(flat(blob([[x, 210], [x + 92, 210], [x + 88, 250], [x + 46, 290], [x + 4, 250]], 0.8), E.panelIn)); fr.push(flat(blob([[x + 46, 280], [x + 58, 320], [x + 34, 320]], 0.6), GOLD)); }
  const motif = [];
  for (let y = 420; y < H - 60; y += 170) for (let x = 200 + ((y - 420) / 170 % 2) * 100; x < 820; x += 200) motif.push(flat(star4(x, y, 26), GOLD));
  return svg(W, H, [
    piece(rrect(90, 200, 820, H - 200, 6), '#8e2433', { f: 'p1' }),
    layer('t', motif, { op: 0.6 }),
    layer('t', [flat(rrect(110, 200, 24, H - 200, 6), GOLD), flat(rrect(866, 200, 24, H - 200, 6), GOLD)]),
    piece(blob([[20, 220], [60, 100], [cx, 40], [W - 60, 100], [W - 20, 220]], 0.6), E.panel, { f: 'p2' }),
    layer('s2', sc),
    layer('t', fr),
    piece(rrect(10, 196, W - 20, 30, 12), GOLD, { f: 's1' }),
    ...crown(cx, 70, 200, 120),
  ]);
}
// a long red carpet runner (2400 x 150) to lay along the floor
function carpetRunner() {
  const W = 2400, H = 150, dots = [];
  for (let x = 40; x < W; x += 80) dots.push(flat(star4(x, 75, 14), GOLD));
  return svg(W, H, [
    piece(rrect(0, 10, W, 130, 6), E.red, { f: 'p1' }),
    layer('t', [flat(rrect(0, 24, W, 10, 4), GOLD), flat(rrect(0, 116, W, 10, 4), GOLD)]),
    layer('t', dots, { op: 0.8 }),
  ]);
}
// a tall standing mirror (600 x 1240), oval glass in a gold frame on a stand
function mirrorStand() {
  const W = 600, H = 1240, cx = W / 2, cy = 600;
  const beads = [];
  for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; beads.push([cx + Math.cos(a) * 236, cy + Math.sin(a) * 446, 10]); }
  return svg(W, H, [
    layer('s1', [flat(ribbon([[60, 1230], [90, 1180], [140, 1170], [cx, 1190], [460, 1170], [510, 1180], [540, 1230]], 28, 28), GOLD_DEEP)]),
    layer('p2', [flat(rrect(50, 560, 34, 640, 14), GOLD_DEEP), flat(rrect(516, 560, 34, 640, 14), GOLD_DEEP)]),
    layer('s2', circles([[67, 560, 24], [533, 560, 24], [67, 620, 20], [533, 620, 20]], GOLD)),
    piece(ellipsePath(cx, cy, 250, 460), GOLD, { f: 'p1' }),
    layer('t', circles(beads, GOLD_PALE)),
    piece(ellipsePath(cx, cy, 206, 412), '#cfe0e6', { f: 's1' }),
    layer('t', [flat(ellipsePath(cx + 40, cy + 60, 160, 330), '#bcd2db'), flat(ribbon([[cx - 150, cy + 120], [cx - 40, cy - 300]], 46, 30), '#f1f8fa'), flat(ribbon([[cx - 90, cy + 260], [cx + 40, cy - 100]], 18, 12), '#f1f8fa'), flat(ribbon([[cx + 70, cy + 330], [cx + 160, cy + 120]], 12, 8), '#f1f8fa')], { op: 0.85 }),
    piece(blob([[cx - 120, 160], [cx - 60, 100], [cx, 60], [cx + 60, 100], [cx + 120, 160], [cx, 150]], 0.7), GOLD, { f: 's2' }),
    ...crown(cx, 110, 120, 80),
    layer('s2', [flat(blob([[cx - 70, cy + 430], [cx, cy + 500], [cx + 70, cy + 430], [cx, cy + 450]], 0.7), GOLD)]),
  ]);
}
// a garment on a hanger. kind: coat | dress | cape | shirt | vest | gown. top = the rail's y
function garment(kind, cx, top, w, a, b, R) {
  const hook = [flat(ribbon([[cx, top + 30], [cx, top + 6], [cx + 10, top - 6], [cx + 20, top + 4]], 6), GOLD_DEEP), flat(ribbon([[cx - w * 0.4, top + 54], [cx, top + 28], [cx + w * 0.4, top + 54]], 8), C.woodPale)];
  const s = top + 40, out = [layer('t', hook)];
  const f = ['p1', 'p2', 'p3'][Math.floor(R() * 3)];
  if (kind === 'coat') {
    out.push(piece(blob([[cx - w * 0.42, s + 14], [cx - w * 0.1, s], [cx + w * 0.1, s], [cx + w * 0.42, s + 14], [cx + w * 0.56, s + 470], [cx, s + 490], [cx - w * 0.56, s + 470]], 0.4), a, { f }));
    out.push(layer('t', [flat(poly([[cx - w * 0.12, s], [cx + w * 0.12, s], [cx, s + 150]]), b), flat(ribbon([[cx - w * 0.44, s + 30], [cx - w * 0.5, s + 300]], 30, 34), mix(a, '#000000', 0.15)), flat(ribbon([[cx + w * 0.44, s + 30], [cx + w * 0.5, s + 300]], 30, 34), mix(a, '#000000', 0.15)), flat(rrect(cx - w * 0.56, s + 440, w * 1.12, 30, 10), b)]));
    out.push(layer('t', circles([[cx, s + 190, 9], [cx, s + 250, 9], [cx, s + 310, 9], [cx, s + 370, 9]], GOLD)));
  } else if (kind === 'dress' || kind === 'gown') {
    const L = kind === 'gown' ? 540 : 420;
    out.push(piece(blob([[cx - w * 0.3, s + 10], [cx, s + 4], [cx + w * 0.3, s + 10], [cx + w * 0.26, s + 150], [cx + w * 0.8, s + L], [cx, s + L + 20], [cx - w * 0.8, s + L]], 0.45), a, { f }));
    const hem = []; for (let i = 0; i < 9; i++) { const x = cx - w * 0.78 + i * w * 0.195; hem.push(flat(ellipsePath(x, s + L + 2, w * 0.11, 16), b)); }
    out.push(layer('t', [...hem, flat(rrect(cx - w * 0.3, s + 140, w * 0.6, 22, 8), b), flat(blob([[cx, s + 150], [cx - 40, s + 126], [cx - 44, s + 176]], 0.7), b), flat(blob([[cx, s + 150], [cx + 40, s + 126], [cx + 44, s + 176]], 0.7), b)]));
    if (kind === 'gown') out.push(layer('t', Array.from({ length: 6 }, (_, i) => flat(star4(cx - w * 0.4 + (i % 3) * w * 0.4, s + 260 + Math.floor(i / 3) * 140, 14), GOLD_PALE))));
  } else if (kind === 'cape') {
    out.push(piece(blob([[cx - w * 0.22, s + 4], [cx + w * 0.22, s + 4], [cx + w * 0.8, s + 440], [cx, s + 470], [cx - w * 0.8, s + 440]], 0.5), a, { f }));
    const erm = [flat(ribbon([[cx - w * 0.3, s + 30], [cx - w * 0.12, s + 46], [cx + w * 0.12, s + 46], [cx + w * 0.3, s + 30]], 26), C.white)];
    for (let i = 0; i < 8; i++) erm.push(flat(rrect(cx - w * 0.82 + i * w * 0.23, s + 430 - Math.sin((i / 7) * Math.PI) * -24, w * 0.2, 36, 12), C.white));
    out.push(layer('s2', erm));
    out.push(layer('t', [[-0.5, 450], [-0.18, 468], [0.18, 468], [0.5, 450]].map(([k, y]) => flat(rrect(cx + k * w - 3, s + y - 8, 7, 14, 3), C.ink))));
  } else if (kind === 'shirt') {
    out.push(piece(blob([[cx - w * 0.5, s + 20], [cx, s + 4], [cx + w * 0.5, s + 20], [cx + w * 0.62, s + 120], [cx + w * 0.46, s + 150], [cx + w * 0.4, s + 330], [cx - w * 0.4, s + 330], [cx - w * 0.46, s + 150], [cx - w * 0.62, s + 120]], 0.5), a, { f }));
    out.push(layer('s2', Array.from({ length: 4 }, (_, i) => flat(blob([[cx - 40, s + 20 + i * 36], [cx + 40, s + 20 + i * 36], [cx + 30, s + 60 + i * 36], [cx, s + 70 + i * 36], [cx - 30, s + 60 + i * 36]], 0.8), b))));
    out.push(piece(rrect(cx - w * 0.36, s + 300, w * 0.72, 260, 20), mix(a, '#000000', 0.08), { f: 's1' }));
    out.push(layer('t', Array.from({ length: 4 }, (_, i) => flat(rrect(cx - w * 0.3 + i * w * 0.18, s + 310, w * 0.08, 240, 6), b))));
  } else {
    out.push(piece(blob([[cx - w * 0.4, s + 10], [cx - w * 0.12, s + 4], [cx, s + 120], [cx + w * 0.12, s + 4], [cx + w * 0.4, s + 10], [cx + w * 0.44, s + 340], [cx + w * 0.1, s + 360], [cx, s + 390], [cx - w * 0.1, s + 360], [cx - w * 0.44, s + 340]], 0.4), a, { f }));
    out.push(layer('t', Array.from({ length: 5 }, (_, i) => flat(rrect(cx - w * 0.36 + i * w * 0.18, s + 40, w * 0.07, 300, 5), b))));
    out.push(layer('t', circles([[cx, s + 170, 8], [cx, s + 230, 8], [cx, s + 290, 8]], GOLD)));
  }
  return out;
}
const RACK_COLORS = [[E.red, GOLD_PALE], ['#6c8fd0', C.white], [C.mustard, E.redDeep], ['#7fbf9a', GOLD_PALE], ['#e58fb0', C.white], [C.plum, GOLD], ['#f0d9a8', E.red], [C.teal, GOLD_PALE], ['#9a7ad0', '#f6e8ff'], [C.coral, C.cream]];
// a clothes rail crowded with clothes (1100 x 960)
const clothesRack = (seed, kinds) => () => {
  const W = 1100, H = 960, RAIL = 110, R = rng(seed), n = kinds.length, step = 900 / n, gs = [];
  kinds.forEach((k, i) => { const [a, b] = RACK_COLORS[(seed * 3 + i * 7) % RACK_COLORS.length]; gs.push(...garment(k, 110 + step * (i + 0.5) + (R() - 0.5) * 20, RAIL, step * 1.35, a, b, R)); });
  return svg(W, H, [
    layer('s1', [flat(ribbon([[70, 900], [30, 930], [20, 958]], 22, 14), GOLD_DEEP), flat(ribbon([[70, 900], [120, 930], [140, 958]], 22, 14), GOLD_DEEP), flat(ribbon([[1030, 900], [980, 930], [960, 958]], 22, 14), GOLD_DEEP), flat(ribbon([[1030, 900], [1070, 930], [1080, 958]], 22, 14), GOLD_DEEP)]),
    layer('p2', [flat(rrect(56, RAIL - 20, 28, 820, 12), GOLD_DEEP), flat(rrect(1016, RAIL - 20, 28, 820, 12), GOLD_DEEP)]),
    piece(rrect(50, RAIL - 12, 1000, 24, 12), GOLD, { f: 's1' }),
    layer('s2', circles([[70, RAIL - 30, 26], [1030, RAIL - 30, 26]], GOLD)),
    ...gs,
  ]);
};
// a hat stand with hats (360 x 900)
function hatStand() {
  const W = 360, H = 900;
  return svg(W, H, [
    layer('s1', [flat(ribbon([[180, 820], [100, 870], [70, 898]], 24, 16), C.woodDeep), flat(ribbon([[180, 820], [260, 870], [290, 898]], 24, 16), C.woodDeep)]),
    piece(rrect(166, 120, 28, 720, 12), C.wood, { f: 'p1' }),
    layer('s1', [flat(ribbon([[180, 260], [110, 230], [80, 190]], 14, 10), C.wood), flat(ribbon([[180, 300], [250, 270], [280, 230]], 14, 10), C.wood), flat(ribbon([[180, 460], [100, 440], [70, 400]], 14, 10), C.wood)]),
    layer('s2', circles([[180, 110, 22]], GOLD)),
    // a feathered cap, a tall hat, a beret
    piece(blob([[30, 196], [60, 140], [110, 128], [150, 150], [160, 200]], 0.7), E.red, { f: 's1' }),
    layer('s2', [flat(ribbon([[120, 140], [150, 70], [200, 30], [190, 80], [140, 150]], 14, 6), '#7fbf9a'), flat(rrect(20, 186, 150, 20, 8), GOLD)]),
    piece(rrect(220, 120, 110, 120, 10), C.ink, { f: 's1' }),
    layer('s2', [flat(rrect(196, 228, 160, 20, 8), C.ink), flat(rrect(220, 200, 110, 22, 4), C.plum)]),
    layer('t', [flat(star4(274, 211, 12), GOLD)]),
    piece(blob([[20, 400], [50, 350], [110, 340], [140, 380], [120, 410]], 0.8), '#6c8fd0', { f: 's1' }),
    layer('t', [flat(ellipsePath(80, 340, 12), C.white)]),
    // a long scarf dangling
    layer('s2', [flat(ribbon([[180, 300], [200, 380], [190, 480], [210, 560]], 40, 34), C.mustard)]),
    layer('t', [0, 1, 2].map((i) => flat(rrect(186 + i * 10, 560, 6, 40, 3), C.mustard))),
  ]);
}
// an open trunk overflowing with clothes (620 x 460)
function clothesTrunk() {
  return svg(620, 460, [
    piece(blob([[60, 210], [80, 60], [310, 20], [540, 60], [560, 210]], 0.5), E.redDeep, { f: 'p1' }),
    layer('t', [flat(blob([[90, 200], [104, 80], [310, 46], [516, 80], [530, 200]], 0.5), E.panelIn)]),
    layer('s1', [flat(ribbon([[150, 230], [120, 300], [90, 380], [60, 440]], 50, 40), '#6c8fd0'), flat(ribbon([[460, 220], [500, 300], [540, 360], [570, 420]], 44, 32), '#e58fb0')]),
    layer('s2', [flat(blob([[180, 250], [240, 170], [310, 150], [380, 170], [450, 240]], 0.8), C.mustard), flat(blob([[220, 240], [270, 190], [320, 200], [340, 240]], 0.8), '#7fbf9a')]),
    layer('t', Array.from({ length: 6 }, (_, i) => flat(ellipsePath(240 + i * 30, 180 + Math.abs(i - 2.5) * 10, 18, 12), C.white))),
    piece(rrect(40, 240, 540, 200, 20), E.red, { f: 'p2' }),
    layer('s1', [flat(rrect(40, 236, 540, 26, 10), GOLD), flat(rrect(40, 420, 540, 22, 10), GOLD), flat(rrect(110, 236, 26, 206, 8), GOLD), flat(rrect(484, 236, 26, 206, 8), GOLD)]),
    layer('s2', [flat(rrect(282, 300, 56, 64, 10), GOLD)]),
    layer('t', [flat(ellipsePath(310, 326, 9), C.inkSoft)]),
  ]);
}

// ---- the weaving room -----------------------------------------------------------------------
// an empty loom (1000 x 1150): beams, warp threads, a harness, treadles. No cloth at all.
function loomEmpty() {
  const W = 1000, H = 1150, warp = [];
  for (let x = 230; x <= 770; x += 20) warp.push(flat(rrect(x - 2, 200, 4.5, 560, 2), x % 40 ? '#f4dc96' : '#f9edc4'));
  return svg(W, H, [
    // back posts and the side frame
    layer('p1', [flat(rrect(110, 40, 60, 1110, 10), C.wood), flat(rrect(830, 40, 60, 1110, 10), C.wood)]),
    layer('s1', [flat(rrect(80, 640, 840, 40, 10), C.woodDeep), flat(rrect(80, 1050, 840, 40, 10), C.woodDeep)]),
    // treadles
    layer('s1', [0, 1, 2, 3].map((i) => flat(ribbon([[300 + i * 120, 990], [380 + i * 120, 1110]], 26), C.woodPale))),
    // top beam
    piece(rrect(60, 60, 880, 70, 18), C.woodDeep, { f: 'p2' }),
    layer('t', [flat(rrect(70, 66, 860, 12, 6), C.woodPale)], { op: 0.5 }),
    // warp beam (a roller) with the warp wound on it, and the threads coming down
    piece(rrect(180, 150, 640, 60, 30), C.wood, { f: 's1' }),
    layer('t', [flat(rrect(220, 158, 560, 44, 18), '#f1d27a')]),
    layer('t', warp),
    // harness hanging on cords
    layer('t', [flat(rrect(280, 130, 6, 300, 3), C.inkSoft), flat(rrect(714, 130, 6, 300, 3), C.inkSoft)]),
    layer('s2', [flat(rrect(200, 420, 600, 26, 10), C.woodPale), flat(rrect(200, 500, 600, 26, 10), C.woodPale)]),
    layer('t', Array.from({ length: 28 }, (_, i) => flat(rrect(230 + i * 20 - 1, 446, 3, 54, 1), '#8c6a4c'))),
    // the beater swinging in front
    layer('s1', [flat(rrect(170, 400, 34, 330, 10), C.wood), flat(rrect(796, 400, 34, 330, 10), C.wood), flat(rrect(170, 620, 660, 34, 12), C.wood)]),
    // breast beam at the front: where the cloth should be. Nothing there.
    piece(rrect(150, 740, 700, 56, 26), C.woodDeep, { f: 'p3' }),
    layer('t', [flat(rrect(160, 746, 680, 12, 6), C.woodPale)], { op: 0.5 }),
    // front posts and the ratchet wheel
    piece(rrect(70, 520, 70, 630, 12), C.wood, { f: 'p1' }),
    piece(rrect(860, 520, 70, 630, 12), C.wood, { f: 'p2' }),
    layer('s2', [flat(ring(895, 770, 70, 70, 22), C.woodDeep)]),
    layer('t', [0, 1, 2, 3].map((i) => flat(ribbon([[895 + Math.cos(i * 0.785) * 56, 770 + Math.sin(i * 0.785) * 56], [895 - Math.cos(i * 0.785) * 56, 770 - Math.sin(i * 0.785) * 56]], 10), C.woodDeep)).concat([flat(ellipsePath(895, 770, 16), C.woodPale)])),
    // a shuttle resting on the beam, still full of thread
    piece(blob([[430, 742], [480, 722], [580, 722], [630, 742], [580, 752], [480, 752]], 0.7), C.woodPale, { f: 's1' }),
    layer('t', [flat(rrect(492, 728, 76, 16, 7), '#f1d27a')]),
  ]);
}
// a bench (520 x 260)
function bench() {
  return svg(520, 260, [
    layer('s1', [[60, 120], [430, 120]].map(([x, y]) => flat(blob([[x, y], [x + 34, y], [x + 40, 258], [x - 6, 258]], 0.5), C.woodDeep))),
    layer('t', [flat(rrect(60, 200, 400, 18, 6), C.woodDeep)]),
    piece(rrect(20, 92, 480, 44, 14), C.wood, { f: 'p1' }),
    layer('t', [flat(rrect(30, 98, 460, 10, 5), C.woodPale)], { op: 0.6 }),
  ]);
}
// a spool (cx, by) of height h
function spool(cx, by, h, w, thread) {
  const lines = [];
  for (let y = by - h + 14; y < by - 8; y += 10) lines.push(flat(rrect(cx - w / 2 + 2, y, w - 4, 3, 1.5), mix(thread, '#000000', 0.2)));
  return [
    layer('s1', [flat(ellipsePath(cx, by - 4, w / 2 + 10, 9), C.woodPale)]),
    piece(rrect(cx - w / 2, by - h, w, h - 2, 6), thread, { f: 's2' }),
    layer('t', lines, { op: 0.6 }),
    layer('t', [flat(rrect(cx - w / 2 + 6, by - h + 6, 8, h - 14, 4), mix(thread, '#ffffff', 0.4))], { op: 0.7 }),
    layer('s2', [flat(ellipsePath(cx, by - h, w / 2 + 10, 9), C.woodPale)]),
    layer('t', [flat(ellipsePath(cx, by - h, 6, 3), C.woodDeep)]),
  ];
}
// a wall shelf of spools (680 x 620)
function spoolShelf() {
  const cols = [GOLD, E.red, '#6c8fd0', C.plum, '#7fbf9a', C.mustard, '#e58fb0', GOLD_PALE, C.teal, C.coral];
  const row = (y, n, off) => Array.from({ length: n }, (_, i) => spool(80 + i * 86 + off, y, 74 + (i % 3) * 10, 46, cols[(i * 3 + off) % cols.length])).flat();
  const brk = (x, y) => flat(blob([[x, y], [x + 30, y], [x + 30, y + 80], [x, y + 30]], 0.4), C.woodDeep);
  return svg(680, 620, [
    layer('s1', [brk(40, 270), brk(610, 270), brk(40, 560), brk(610, 560)]),
    ...row(250, 7, 0),
    piece(rrect(10, 248, 660, 28, 8), C.wood, { f: 'p1' }),
    ...row(540, 7, 20),
    piece(rrect(10, 538, 660, 28, 8), C.wood, { f: 'p2' }),
    // skeins hung on pegs at the top
    layer('s1', [flat(rrect(30, 30, 620, 20, 8), C.woodDeep)]),
    layer('s2', [[110, GOLD], [250, E.red], [390, C.teal], [530, GOLD_PALE]].map(([x, c]) => flat(blob([[x - 26, 50], [x + 26, 50], [x + 34, 120], [x + 14, 150], [x - 14, 150], [x - 34, 120]], 0.8), c))),
    layer('t', [110, 250, 390, 530].map((x) => flat(ribbon([[x - 14, 60], [x + 10, 100], [x - 8, 140]], 6), '#00000022'))),
  ]);
}
// a heap of shining gold thread (640 x 340): skeins, spools, sparkles
function goldPile() {
  const R = rng(23), sk = [], cols = [GOLD, C.amber, GOLD_PALE, GOLD_DEEP];
  for (let i = 0; i < 16; i++) {
    const row = i < 7 ? 0 : i < 12 ? 1 : 2, x = 110 + (i - [0, 7, 12][row]) * [70, 84, 100][row] + row * 70 + (R() - 0.5) * 20, y = 300 - row * 66 + (R() - 0.5) * 14;
    const a = (R() - 0.5) * 50;
    sk.push(flat(ring(x, y, 52, 30, 16), cols[i % 4], { rule: 'evenodd', rot: a, at: [x, y] }));
  }
  const tw = sk.map((_, i) => { const x = 110 + i * 30, y = 260; return ''; });
  return svg(640, 340, [
    layer('t', halo(320, 230, 320, 110, GLOW, 5, 0.1)),
    piece(blob([[20, 330], [90, 240], [220, 170], [320, 150], [430, 170], [560, 240], [620, 330]], 0.8), GOLD_DEEP, { f: 'p1' }),
    layer('s1', sk.slice(0, 7)),
    layer('s2', sk.slice(7, 12)),
    layer('s1', sk.slice(12)),
    ...spool(500, 320, 70, 50, GOLD), ...spool(150, 326, 60, 44, C.amber),
    layer('t', [[200, 160, 18], [420, 140, 22], [320, 100, 26], [540, 220, 16], [90, 250, 14]].map(([x, y, r]) => flat(star4(x, y, r), '#fffbe6'))),
    tw.join(''),
  ]);
}
// a bulging sack, tied, gold peeping out (340 x 400)
function goldSack() {
  return svg(340, 400, [
    piece(blob([[60, 390], [20, 300], [40, 180], [110, 120], [130, 90], [210, 90], [230, 120], [300, 180], [320, 300], [280, 390]], 0.85), '#c9a46a', { f: 'p1' }),
    layer('t', [flat(ribbon([[90, 200], [80, 300], [100, 380]], 10, 4), '#a8844f'), flat(ribbon([[250, 200], [262, 300], [240, 380]], 10, 4), '#a8844f')], { op: 0.6 }),
    layer('s2', [flat(rrect(110, 100, 120, 26, 10), E.redDeep)]),
    layer('s1', [flat(blob([[130, 96], [150, 30], [190, 20], [214, 60], [210, 96]], 0.8), '#c9a46a')]),
    layer('t', [flat(ring(170, 52, 26, 16, 9), GOLD, { rule: 'evenodd' }), flat(ring(196, 40, 22, 14, 8), C.amber, { rule: 'evenodd' })]),
    layer('t', [flat(star4(150, 26, 16), '#fffbe6'), flat(star4(230, 50, 12), '#fffbe6')]),
    // a coin dropped beside it
    layer('s2', [flat(ellipsePath(300, 384, 26, 12), GOLD)]),
    layer('t', [flat(ellipsePath(300, 381, 16, 6), GOLD_PALE)]),
  ]);
}
// a work table (1000 x 500) with scissors, a tape measure, a pincushion and an empty hanger; top at y 160
function workTable() {
  return svg(1000, 500, [
    layer('s1', [[70, 230], [880, 230]].map(([x, y]) => flat(blob([[x, y], [x + 50, y], [x + 40, y + 70], [x + 56, y + 120], [x + 40, 500], [x + 10, 500], [x - 6, y + 120], [x + 10, y + 70]], 0.6), C.woodDeep))),
    piece(rrect(40, 190, 920, 60, 10), C.wood, { f: 'p1' }),
    piece(rrect(0, 150, 1000, 48, 14), C.woodPale, { f: 'p2' }),
    // scissors
    layer('s2', [flat(ring(180, 136, 26, 18, 8), E.red, { rule: 'evenodd' }), flat(ring(236, 140, 26, 18, 8), E.red, { rule: 'evenodd' }), flat(poly([[250, 132], [360, 118], [368, 126], [256, 146]]), C.grey), flat(poly([[250, 146], [362, 140], [364, 150], [254, 152]]), C.stone)]),
    // a curl of tape measure
    layer('s1', [flat(ring(470, 128, 34, 22, 12), C.mustard, { rule: 'evenodd' }), flat(ribbon([[500, 140], [560, 148], [620, 146]], 14), C.mustard)]),
    layer('t', Array.from({ length: 6 }, (_, i) => flat(rrect(520 + i * 16, 142, 3, 8, 1), C.ink))),
    // pincushion
    piece(ellipsePath(700, 124, 42, 28), E.red, { f: 's1' }),
    layer('t', [flat(rrect(696, 92, 8, 16, 3), C.leaf), ...[[680, 104], [712, 100], [724, 116]].flatMap(([x, y]) => [flat(rrect(x - 1.5, y - 26, 3, 26, 1), C.grey), flat(ellipsePath(x, y - 28, 6), x > 700 ? GOLD : C.white)])]),
    // an empty hanger, lying on the table
    layer('s1', [flat(ribbon([[790, 146], [860, 116], [930, 146]], 9), C.woodPale), flat(ribbon([[860, 118], [860, 98], [872, 90], [880, 100]], 5), GOLD_DEEP)]),
  ]);
}
// a basket of yarn (360 x 280)
function yarnBasket() {
  const weave = [];
  for (let x = 50; x < 320; x += 30) weave.push(flat(rrect(x, 150, 14, 120, 6), '#b88a52'));
  return svg(360, 280, [
    layer('s1', [[110, 120, E.red], [180, 100, GOLD], [250, 124, '#6c8fd0'], [150, 140, C.plum], [220, 140, '#7fbf9a']].map(([x, y, c]) => flat(ellipsePath(x, y, 46), c))),
    layer('t', [[110, 120], [180, 100], [250, 124]].map(([x, y]) => flat(ribbon([[x - 30, y - 10], [x, y - 24], [x + 30, y - 6]], 5), '#ffffff')), { op: 0.35 }),
    layer('t', [flat(ribbon([[250, 140], [300, 200], [330, 270]], 6), '#6c8fd0')]),
    piece(blob([[30, 150], [330, 150], [310, 270], [50, 270]], 0.4), '#d1a466', { f: 'p1' }),
    layer('t', weave, { op: 0.6 }),
    layer('s2', [flat(rrect(20, 140, 320, 26, 12), '#b88a52')]),
  ]);
}
// a line strung across the room with dyed skeins drying on it (1400 x 380)
function skeinLine() {
  const pt = (t) => [t * 1400, 40 + Math.sin(t * Math.PI) * 60];
  const cols = [GOLD, E.red, C.teal, C.plum, C.mustard, '#e58fb0', '#6c8fd0', GOLD_PALE, C.coral];
  const sk = [];
  for (let i = 0; i < 9; i++) {
    const [x, y] = pt(0.07 + i * 0.107), L = 180 + (i % 3) * 50, c = cols[i];
    sk.push(piece(blob([[x - 18, y], [x + 18, y], [x + 30, y + L * 0.5], [x + 18, y + L], [x - 18, y + L], [x - 30, y + L * 0.5]], 0.8), c, { f: ['s1', 's2'][i % 2] }));
    sk.push(layer('t', [flat(ribbon([[x - 10, y + 10], [x + 12, y + L * 0.4], [x - 8, y + L * 0.8]], 7, 4), mix(c, '#000000', 0.2))], { op: 0.6 }));
  }
  return svg(1400, 380, [
    layer('s1', [flat(ribbon(Array.from({ length: 21 }, (_, i) => pt(i / 20)), 8), C.woodDeep)]),
    ...sk,
  ]);
}
// a dark timber post and beam corner for the very front (520 x 2400); flip for the right
function nearBeam() {
  return svg(520, 2400, [
    piece(rrect(0, -40, 220, 2480, 8), E.timberLo, { f: 'p1' }),
    layer('t', [flat(rrect(170, 0, 18, 2400, 8), E.timber)], { op: 0.8 }),
    piece(rrect(-40, 60, 560, 130, 10), E.timberLo, { f: 'p2' }),
    piece(ribbon([[200, 190], [480, 190], [210, 560]], 70, 20), E.timberLo, { f: 's1' }),
    layer('t', circles([[110, 120, 14], [330, 120, 14], [110, 900, 12], [110, 1500, 12]], E.timber)),
  ]);
}

export const files = {
  // shared
  'el-flame': flameEl,
  'el-candle-glow': glowEl(420, 420, GLOW, 10, 0.06),
  'el-window-glow': glowEl(900, 1200, '#fff1c8', 10, 0.05),
  'el-candlestick': candlestick,
  'el-sconce': sconce,
  'el-candelabra': candelabra,
  // the pea princess's bedroom
  'el-bedroom-wall': bedroomWall,
  'el-bedroom-floor': floorBoards(13, B.floor, B.floorLo, B.floorJoint),
  'el-window-night': windowArch({ w: 640, h: 1040, frame: B.trim, frameLo: B.rosePale, sky: 'night', pot: 'rose', seed: 4 }),
  'el-window-morning': windowArch({ w: 640, h: 1040, frame: B.trim, frameLo: B.rosePale, sky: 'morning', pot: 'rose', seed: 5 }),
  'el-curtain-rose': tiedCurtain(B.rose, B.roseDeep, B.rosePale, GOLD),
  'el-canopy': canopy,
  'el-bed-base': bedBase,
  'el-mattress-stack': mattressStack,
  'el-pea': pea,
  'el-pea-cushion': peaCushion,
  'el-ladder-tall': ladder,
  'el-wardrobe': wardrobe,
  'el-nightstand': nightstand,
  'el-rug-oval': rugOval,
  'el-door-rose': doorPanel({ frame: B.trim, door: B.rose, doorLo: B.roseDeep, doorHi: B.rosePale, heart: true }),
  'el-portrait': portrait,
  'el-slippers': slippers,
  'el-drape-near-rose': nearDrape(B.near, B.nearDeep, B.nearHi, GOLD),
  // the emperor's great hall
  'el-hall-wall': hallWall,
  'el-marble-floor': marbleFloor,
  'el-pillar': pillar,
  'el-banner-red': banner(E.red, E.redDeep, GOLD),
  'el-banner-plum': banner(C.plum, C.plumDeep, GOLD),
  'el-window-day': windowArch({ w: 620, h: 1200, frame: E.marble, frameLo: E.marbleLo, sky: 'day', bars: 'diamond', bar: GOLD, rows: [0.5], keystone: GOLD, seed: 6 }),
  'el-chandelier': chandelier,
  'el-throne': throne,
  'el-dais': dais,
  'el-cloth-of-state': clothOfState,
  'el-carpet-runner': carpetRunner,
  'el-mirror-stand': mirrorStand,
  'el-clothes-rack': clothesRack(1, ['coat', 'dress', 'cape', 'vest', 'gown', 'shirt', 'coat']),
  'el-clothes-rack-2': clothesRack(2, ['gown', 'coat', 'shirt', 'cape', 'dress', 'vest', 'coat', 'dress']),
  'el-hat-stand': hatStand,
  'el-clothes-trunk': clothesTrunk,
  'el-drape-near-plum': nearDrape(E.near, E.nearDeep, E.nearHi, GOLD),
  'el-curtain-red': tiedCurtain(E.red, E.redDeep, E.redPale, GOLD),
  // the weaving room
  'el-workshop-wall': workshopWall,
  'el-workshop-floor': floorBoards(29, E.plank, E.plankLo, E.plankJoint),
  'el-window-workshop': windowArch({ w: 560, h: 720, frame: C.woodDeep, frameLo: C.wood, sky: 'night', sillHi: C.woodPale, rows: [0.5], seed: 7 }),
  'el-door-plank': plankDoor,
  'el-loom-empty': loomEmpty,
  'el-loom-bench': bench,
  'el-spool-shelf': spoolShelf,
  'el-gold-thread-pile': goldPile,
  'el-gold-sack': goldSack,
  'el-work-table': workTable,
  'el-yarn-basket': yarnBasket,
  'el-skein-line': skeinLine,
  'el-beam-near': nearBeam,
};
