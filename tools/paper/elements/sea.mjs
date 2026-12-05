// Ocean scenery: waves, fish, seaweed, coral, shells, a rock to sit on, a ship and
// the sea king's palace. Shapes and colours only; the style file decides the look.
//   node tools/elements.mjs sea [--style name]
import { C, blob, poly, rrect, ellipsePath, piece, flat, flatStrip, layer, ribbon, svg, rng } from '../kit.mjs';

// The palette has no true sea blue or shell pink.
const SEA = '#4f94ab', SEA_DEEP = '#2d6a86', SEA_PALE = '#a3d0d6', PINK = '#f3b1a0', BUBBLE = '#dcf0f0';

const r1 = (v) => Math.round(v * 10) / 10;
const TAU = Math.PI * 2;

// ---- helpers ------------------------------------------------------------------
// a cute eye: white, dark pupil, a highlight
function eye(x, y, r, look = [0.25, 0], f = 't') {
  const px = x + look[0] * r * 0.4, py = y + look[1] * r * 0.4, pr = r * 0.62;
  return [
    layer(f, [flat(ellipsePath(x, y, r, r * 1.08), C.white)]),
    flat(ellipsePath(px, py, pr, pr * 1.06), C.ink),
    flat(ellipsePath(px - pr * 0.34, py - pr * 0.38, pr * 0.32), '#fff', { op: 0.92 }),
  ];
}
// the part of an ellipse between two vertical-ish curves x1 + bend(y), x2 + bend(y)
function band(cx, cy, rx, ry, x1, x2, bend = 0) {
  const L = [], R = [];
  for (let i = 0; i <= 40; i++) {
    const y = cy - ry + (2 * ry * i) / 40, u = (y - cy) / ry;
    const half = rx * Math.sqrt(Math.max(0, 1 - u * u));
    const b = bend * (1 - u * u);
    const a = Math.max(cx - half, x1 + b), c = Math.min(cx + half, x2 + b);
    if (c > a) { L.push([a, y]); R.push([c, y]); }
  }
  return poly([...L, ...R.reverse()]);
}
const circles = (pts, color) => pts.map(([x, y, r]) => flat(ellipsePath(x, y, r), color));
// little fish facing right: [x, y, scale, body colour, fin colour] each; one filter for all bodies
function tinyFish(list) {
  return [
    layer('s1', list.flatMap(([x, y, s, color, fin]) => [
      flat(blob([[x - 26 * s, y], [x - 46 * s, y - 16 * s], [x - 42 * s, y], [x - 46 * s, y + 16 * s]], 0.6), fin),
      flat(blob([[x - 30 * s, y], [x - 8 * s, y - 15 * s], [x + 18 * s, y - 13 * s], [x + 32 * s, y], [x + 18 * s, y + 13 * s], [x - 8 * s, y + 14 * s]], 0.95), color),
    ])),
    layer('t', list.map(([x, y, s]) => flat(ribbon([[x - 18 * s, y + 2 * s], [x + 4 * s, y + 4 * s], [x + 24 * s, y + 2 * s]], 4 * s), C.white))),
    ...list.flatMap(([x, y, s]) => [
      flat(ellipsePath(x + 15 * s, y - 3 * s, 5.8 * s), C.white), flat(ellipsePath(x + 16.5 * s, y - 3 * s, 3.6 * s), C.ink),
      flat(ellipsePath(x + 15.4 * s, y - 4.4 * s, 1.3 * s), '#fff'),
    ]),
  ];
}

// ---- tileable wave strips (2000 wide; period divides 2000) ------------------------
// A wave line as a function of s (in periods): points bunch up at the crest (s = k + 0.5)
// so crests are pointed and troughs wide, and `lean` pushes each crest forward (right).
// x(s + 1) = x(s) + period, so a strip 2000 wide with period | 2000 tiles seamlessly.
const wave = (period, amp, { q = 0.6, lean = 0.4, phase = 0 } = {}) => (s) => {
  const hgt = amp * (0.5 - 0.5 * Math.cos(TAU * s));
  return [period * (s + phase + (q * Math.sin(TAU * s)) / TAU) + lean * hgt, hgt];
};
function sea(h, base, W, period) {
  const p = [];
  for (let s = -2; s <= 2000 / period + 2; s += 1 / 64) { const [x, y] = W(s); p.push([x, base - y]); }
  return poly([[2000 + 3 * period, h + 40], [-3 * period, h + 40], ...p]);
}
// a cap of foam over each crest: the top follows the wave, the bottom drips in scallops;
// a little roll of foam hangs off the front of the crest
function foamCaps(period, base, W, { from = 0.36, to = 0.6, thick = 22, drips = 3, roll = 0 } = {}) {
  const out = [];
  for (let k = -1; k <= 2000 / period + 1; k++) {
    const top = [], bot = [];
    for (let i = 0; i <= 30; i++) {
      const u = i / 30, [x, y] = W(k + from + (to - from) * u);
      top.push([x, base - y - 3]);
      const d = thick * Math.pow(Math.sin(Math.PI * u), 0.6) * (0.5 + 0.5 * Math.abs(Math.sin(Math.PI * drips * u)));
      bot.push([x - d * 0.3, base - y + d]);
    }
    out.push(flat(blob([...top, ...bot.reverse()], 0.5), C.white));
    if (roll) {
      const [x, y] = W(k + to - 0.01);
      out.push(flat(ellipsePath(x + roll * 0.5, base - y + roll * 0.9, roll, roll * 0.9), C.white));
      out.push(flat(ellipsePath(x + roll * 1.9, base - y + roll * 1.4, roll * 0.45), C.white));
    }
  }
  return out;
}
// short glints on the water, repeated every period so the strip still tiles
function glints(period, base, W, color, w, rows) {
  const out = [];
  for (let k = -1; k <= 2000 / period; k++) {
    for (const [s, dy, len] of rows) {
      const [x, y] = W(k + s), yy = base - y + dy;
      out.push(flatStrip(`M ${r1(x - len / 2)} ${r1(yy)} Q ${r1(x)} ${r1(yy - 7)} ${r1(x + len / 2)} ${r1(yy)}`, color, w));
    }
  }
  return out;
}

function waveFar() {
  const h = 200, P = 250, back = wave(P, 36, { q: 0.5, lean: 0.3, phase: 0.5 }), front = wave(P, 34, { q: 0.45, lean: 0.4 });
  return svg(2000, h, [
    piece(sea(h, 74, back, P), C.sky, { f: 'p0' }),
    piece(sea(h, 108, front, P), SEA_PALE, { f: 'p1' }),
    layer('t', glints(P, 108, front, C.white, 5, [[0, 26, 50], [0.3, 60, 36], [0.75, 86, 44]]), { op: 0.75 }),
  ]);
}
function waveMid() {
  const h = 260, P = 400, back = wave(P, 56, { q: 0.45, lean: 0.4, phase: 0.45 }), front = wave(P, 62, { q: 0.5, lean: 0.55 });
  return svg(2000, h, [
    piece(sea(h, 96, back, P), C.tealPale, { f: 'p0' }),
    piece(sea(h, 140, front, P), SEA, { f: 'p1' }),
    layer('s1', foamCaps(P, 140, front, { from: 0.3, to: 0.6, thick: 18, drips: 2, roll: 11 })),
    layer('t', glints(P, 140, front, SEA_PALE, 6, [[0, 40, 90], [0.3, 82, 60], [0.8, 104, 70]]), { op: 0.85 }),
  ]);
}
function waveNear() {
  const h = 320, P = 500, back = wave(P, 78, { q: 0.5, lean: 0.45, phase: 0.5 }), front = wave(P, 96, { q: 0.55, lean: 0.7 });
  return svg(2000, h, [
    piece(sea(h, 116, back, P), SEA, { f: 'p0' }),
    layer('s2', foamCaps(P, 116, back, { from: 0.34, to: 0.6, thick: 14, drips: 2, roll: 8 }), { op: 0.92 }),
    piece(sea(h, 166, front, P), SEA_DEEP, { f: 'p1' }),
    layer('p2', foamCaps(P, 166, front, { from: 0.24, to: 0.62, thick: 30, drips: 3, roll: 18 })),
    layer('t', glints(P, 166, front, SEA, 7, [[0, 50, 120], [0.28, 100, 80], [0.78, 126, 96]])),
  ]);
}

// ---- a big curling wave (920 x 720), breaking to the right -----------------------
// The lip hangs over open air: under it the page shows through, like a cut-out.
function waveCurl() {
  const back = [[14, 690], [60, 652], [170, 616], [292, 566], [392, 486], [462, 392], [512, 290], [566, 196], [640, 128], [730, 96], [812, 112], [866, 162], [886, 232], [870, 296], [830, 334], [784, 342]];
  const inner = [[792, 318], [822, 280], [826, 228], [800, 188], [752, 172], [704, 188], [672, 232], [662, 296], [676, 380], [726, 462], [800, 540], [870, 590], [898, 640], [900, 690]];
  const body = blob([...back, ...inner], 0.8);
  // the tube under the lip: dark, with lighter water spiralling into it
  const tube = blob([[784, 352], [800, 316], [826, 280], [832, 226], [804, 182], [752, 164], [700, 182], [664, 230], [654, 296], [670, 348], [720, 366], [760, 360]], 0.9);
  const sp = (r0, r1, a0, a1, n = 26) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = a0 + (a1 - a0) * t, r = r0 + (r1 - r0) * t; return [752 + Math.cos(a) * r, 270 + Math.sin(a) * r * 1.05]; });
  const swirl = ribbon(sp(78, 8, Math.PI * 0.95, Math.PI * 3.2), 34, 4);
  const swirlHi = ribbon(sp(70, 14, Math.PI * 1.15, Math.PI * 2.9), 9, 2);
  // the inside of the curl, lit
  const face = ribbon([[660, 340], [658, 392], [700, 470], [770, 548], [846, 600]], 22, 40);
  const stripes = [
    ribbon([[60, 666], [220, 620], [360, 552], [460, 448], [520, 340], [584, 236], [660, 162], [740, 136]], 20, 12),
    ribbon([[130, 680], [280, 646], [410, 574], [500, 476], [560, 380]], 16, 6),
    ribbon([[320, 680], [450, 640], [560, 560], [610, 470]], 12, 4),
  ];
  // foam lip along the crest, its top edge bubbled, droplets falling off the tip
  const lipPts = [[540, 238], [600, 160], [680, 112], [760, 100], [830, 126], [872, 184], [878, 250], [852, 304], [810, 330]];
  const lip = ribbon(lipPts, 18, 30);
  const puffs = [[566, 200, 13], [606, 152, 16], [652, 120, 17], [702, 100, 18], [752, 92, 18], [800, 100, 17], [846, 128, 16], [878, 172, 15], [892, 222, 14], [884, 272, 13]].map(([x, y, r]) => [x, y, r]);
  const drop = (x, y, r) => flat(`M ${x} ${y - r * 2.2} Q ${x + r * 1.1} ${y - r * 0.4} ${x + r} ${y} A ${r} ${r} 0 1 1 ${x - r} ${y} Q ${x - r * 1.1} ${y - r * 0.4} ${x} ${y - r * 2.2} Z`, C.white);
  const claws = [[852, 310, 1.9], [818, 336, 2.3], [878, 262, 1.4]].map(([x, y, a]) => {
    const dx = Math.cos(a), dy = Math.sin(a);
    return blob([[x - dy * 16, y + dx * 16], [x + dx * 26 - dy * 14, y + dy * 26 + dx * 14], [x + dx * 44 - dy * 4, y + dy * 44 + dx * 4], [x + dx * 40 + dy * 10, y + dy * 40 - dx * 10], [x + dy * 16, y - dx * 16]], 1);
  });
  const droplets = [drop(800, 392, 8), drop(840, 420, 6), drop(896, 352, 7), drop(870, 466, 5)];
  const spray = circles([[904, 300, 7], [882, 76, 9], [846, 54, 6], [790, 48, 8], [906, 128, 6], [730, 52, 5]], C.white);
  // the sea the wave rises out of: a wavy band with a ragged bottom edge
  const wv = (x, y0, a, k, ph) => y0 + a * Math.sin(x * k + ph) + a * 0.5 * Math.sin(x * k * 2.3 + ph * 1.7);
  const water = [];
  for (let x = 0; x <= 920; x += 20) water.push([x, wv(x, 648, 10, 0.02, 0.4)]);
  for (let x = 920; x >= 0; x -= 20) water.push([x, wv(x, 696, 9, 0.035, 1.3)]);
  const splash = [[700, 650, 44], [772, 638, 38], [840, 630, 34], [628, 660, 30], [888, 650, 24], [570, 664, 20]].map(([x, y, r]) => flat(ellipsePath(x, y, r, r * 0.78), C.white));
  return svg(920, 720, [
    piece(tube, C.tealDeep, { f: 'p0' }),
    piece(body, SEA_DEEP, { f: 'p1' }),
    layer('s1', [flat(swirl, SEA)]),
    layer('t', [flat(swirlHi, SEA_PALE)]),
    layer('p2', stripes.map((d, i) => flat(d, i === 0 ? SEA : C.tealDeep))),
    piece(face, SEA, { f: 'p3' }),
    layer('p1', [flat(lip, C.white), ...circles(puffs, C.white), ...claws.map((d) => flat(d, C.white))]),
    layer('t', [...droplets, ...spray]),
    piece(blob(water, 0.7), SEA, { f: 'p2' }),
    layer('t', [flat(ribbon([[40, 678], [160, 672], [260, 680]], 6), SEA_PALE), flat(ribbon([[330, 684], [450, 676], [540, 684]], 6), SEA_PALE)], { op: 0.9 }),
    layer('s2', splash),
  ]);
}
// ---- fish (all face right) ---------------------------------------------------------
function fishStripe() {
  const cx = 190, cy = 140, rx = 112, ry = 86;
  return svg(380, 280, [
    // tail and fins
    piece(blob([[96, 140], [40, 84], [26, 104], [44, 140], [26, 178], [40, 196]], 0.8), C.coral, { f: 'p0' }),
    layer('s1', [flat(blob([[150, 62], [190, 26], [236, 44], [250, 70]], 0.9), C.coral), flat(blob([[160, 214], [200, 254], [236, 226]], 0.9), C.coral)]),
    piece(ellipsePath(cx, cy, rx, ry), C.mustard, { f: 'p1' }),
    layer('s2', [flat(band(cx, cy, rx - 3, ry - 3, 160, 196, -14), C.white), flat(band(cx, cy, rx - 3, ry - 3, 240, 266, -10), C.white)]),
    layer('t', [flat(band(cx, cy, rx - 3, ry - 3, 104, 118, -10), C.white)]),
    // side fin
    layer('t', [flat(blob([[200, 168], [176, 196], [196, 206], [214, 182]], 0.9), C.coral)]),
    ...eye(262, 120, 18, [0.6, 0]),
    flatStrip('M 282 166 Q 290 172 298 164', C.ink, 4),
    layer('t', [flat(ellipsePath(270, 156, 9, 6), C.blush)], { op: 0.7 }),
  ]);
}
function fishLong() {
  const body = blob([[60, 116], [130, 80], [250, 66], [360, 78], [430, 108], [440, 124], [372, 150], [250, 160], [130, 152]], 0.9);
  return svg(500, 220, [
    piece(blob([[78, 116], [24, 66], [40, 116], [24, 168]], 0.6), C.slateDeep, { f: 'p0' }),
    layer('s1', [flat(blob([[190, 74], [250, 30], [300, 34], [310, 72]], 0.8), C.slateDeep), flat(blob([[220, 154], [254, 192], [290, 156]], 0.8), C.slateDeep)]),
    piece(body, C.slate, { f: 'p1' }),
    piece(blob([[80, 122], [180, 130], [300, 132], [410, 122], [372, 150], [250, 158], [130, 150]], 0.9), C.sky, { f: 's2' }),
    layer('t', [flat(ribbon([[84, 112], [200, 106], [320, 104], [410, 112]], 10, 6), C.goldPale)]),
    layer('t', [flat(blob([[300, 124], [270, 148], [290, 152], [318, 134]], 0.9), C.slateDeep)]),
    ...eye(392, 100, 13, [0.6, 0]),
    flatStrip('M 422 124 Q 430 128 436 122', C.ink, 3.5),
  ]);
}
function fishPuffer() {
  const cx = 170, cy = 160, r = 108;
  const spikes = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU + 0.1;
    if (Math.cos(a) > 0.75) continue;
    const x = cx + Math.cos(a) * (r - 6), y = cy + Math.sin(a) * (r - 6), dx = Math.cos(a), dy = Math.sin(a);
    spikes.push(flat(poly([[x - dy * 10, y + dx * 10], [x + dx * 26, y + dy * 26], [x + dy * 10, y - dx * 10]]), C.gold));
  }
  const spots = circles([[110, 110, 10], [150, 84, 8], [96, 160, 7], [130, 140, 6], [196, 98, 7]], C.gold);
  return svg(340, 330, [
    piece(blob([[70, 160], [26, 118], [18, 160], [26, 204]], 0.7), C.gold, { f: 'p0' }),
    layer('s1', spikes),
    piece(ellipsePath(cx, cy, r, r * 0.96), C.goldPale, { f: 'p1' }),
    layer('s2', [flat(blob([[80, 200], [170, 232], [262, 200], [250, 236], [170, 262], [96, 236]], 0.9), C.cream)]),
    layer('t', spots),
    layer('t', [flat(blob([[150, 158], [120, 190], [146, 196], [170, 172]], 0.9), C.mustard)]),
    ...eye(222, 132, 24, [0.5, 0]),
    layer('t', [flat(ellipsePath(272, 178, 11, 13), C.coral)]),
    layer('t', [flat(ellipsePath(232, 186, 13, 8), C.blush)], { op: 0.7 }),
  ]);
}
function fishSchool() {
  const fish = [[110, 90, 1.1], [220, 70, 1], [330, 100, 1.15], [160, 160, 1.2], [280, 170, 1.05], [400, 160, 0.95], [210, 240, 1], [340, 240, 1.1], [450, 230, 0.9]];
  return svg(540, 320, tinyFish(fish.map(([x, y, s], i) => [x, y, s, i % 3 === 1 ? C.sky : C.tealPale, i % 3 === 1 ? C.slate : C.teal])));
}
// ---- seaweed ------------------------------------------------------------------------
function seaweedKelp() {
  const stalks = [
    [[150, 690], [130, 560], [170, 430], [130, 300], [166, 170], [150, 70]],
    [[196, 690], [216, 580], [186, 470], [226, 360], [206, 250]],
  ];
  const blades = [], floats = [];
  const along = (pts, every, col) => {
    for (let i = 1; i < pts.length; i++) {
      const [x, y] = pts[i], s = i % 2 ? 1 : -1;
      blades.push(flat(blob([[x, y + 4], [x + s * 30, y - 10], [x + s * 74, y - 46], [x + s * 112, y - 108], [x + s * 70, y - 84], [x + s * 30, y - 50], [x + s * 4, y - 20]], 0.9), col[i % 2]));
      if (i % every === 0) floats.push(flat(ellipsePath(x + s * 6, y - 2, 11, 13), C.mustard));
    }
  };
  along(stalks[0], 2, [C.moss, C.leaf]); along(stalks[1], 3, [C.mossDeep, C.moss]);
  return svg(360, 720, [
    piece(ribbon(stalks[1], 22, 12), C.mossDeep, { f: 'p0' }),
    piece(ribbon(stalks[0], 28, 14), C.moss, { f: 'p1' }),
    layer('s1', blades),
    layer('t', floats),
  ]);
}
function seaweedBushy() {
  const R = rng(31);
  const backs = [], fronts = [];
  for (let i = 0; i < 11; i++) {
    const x = 60 + i * 26 + (R() - 0.5) * 10, hgt = 180 + R() * 170 - Math.abs(i - 5) * 18, sway = (R() - 0.5) * 60;
    const pts = [[x, 410], [x + sway * 0.3 + 14, 410 - hgt * 0.35], [x + sway * 0.6 - 14, 410 - hgt * 0.7], [x + sway, 410 - hgt]];
    (i % 2 ? fronts : backs).push(flat(ribbon(pts, 30, 8), i % 2 ? C.leaf : C.mossDeep));
  }
  return svg(400, 440, [
    layer('p0', backs),
    layer('p1', fronts),
    layer('t', circles([[120, 230, 6], [244, 190, 5], [300, 260, 6], [170, 150, 5]], C.sage)),
  ]);
}
function seaweedBranch() {
  const stems = [], leaves = [];
  const leaf = (x, y, a, s) => leaves.push(flat(ellipsePath(x, y, 11 * s, 20 * s), C.mauve, { rot: (a * 180) / Math.PI + 90, at: [x, y] }));
  const grow = (x, y, a, len, w, depth) => {
    const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
    const mx = (x + x2) / 2 + Math.sin(a) * len * 0.12, my = (y + y2) / 2 - Math.cos(a) * len * 0.12;
    stems.push(flat(ribbon([[x, y], [mx, my], [x2, y2]], w, w * 0.72), C.plum));
    if (depth < 3) { leaf(mx + Math.cos(a - 1.2) * 16, my + Math.sin(a - 1.2) * 16, a - 0.9, 0.8); leaf(mx + Math.cos(a + 1.2) * 16, my + Math.sin(a + 1.2) * 16, a + 0.9, 0.8); }
    if (depth === 0) { leaf(x2 + Math.cos(a) * 14, y2 + Math.sin(a) * 14, a, 1.2); return; }
    grow(x2, y2, a - 0.44, len * 0.76, w * 0.72, depth - 1);
    grow(x2, y2, a + 0.4, len * 0.72, w * 0.72, depth - 1);
  };
  grow(190, 490, -Math.PI / 2, 120, 30, 3);
  return svg(380, 520, [layer('p0', stems), layer('s1', leaves)]);
}
// ---- coral ---------------------------------------------------------------------------
function coralBranch() {
  const R = rng(9);
  const arms = [], tips = [];
  const grow = (x, y, a, len, w, depth) => {
    const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
    arms.push(flat(ribbon([[x, y], [(x + x2) / 2 + (R() - 0.5) * 12, (y + y2) / 2], [x2, y2]], w, w * 0.85), C.coral));
    tips.push(flat(ellipsePath(x2, y2, w * 0.45), C.coral));
    if (depth === 0) return;
    const n = depth > 1 ? 2 : 1 + (R() > 0.4);
    for (let i = 0; i < n; i++) grow(x2, y2, a + (i === 0 ? -0.5 : 0.48) + (R() - 0.5) * 0.3, len * (0.68 + R() * 0.1), w * 0.8, depth - 1);
  };
  grow(210, 400, -Math.PI / 2 - 0.5, 90, 40, 3);
  grow(210, 400, -Math.PI / 2 + 0.45, 100, 40, 3);
  grow(210, 400, -Math.PI / 2, 120, 44, 2);
  return svg(420, 430, [
    layer('p1', [...arms, ...tips]),
    layer('t', circles([[210, 300, 5], [160, 250, 4], [260, 240, 5], [130, 180, 4], [300, 170, 4], [210, 190, 5], [100, 260, 4], [330, 250, 4]], PINK)),
    piece(blob([[150, 410], [180, 380], [240, 380], [272, 410]], 0.8), C.redDeep, { f: 's1' }),
  ]);
}
function coralFan() {
  const cx = 210, by = 390;
  const outline = [];
  for (let i = 0; i <= 12; i++) { const a = Math.PI + (i / 12) * Math.PI, r = 170 + (i % 2 ? 12 : -6); outline.push([cx + Math.cos(a) * r * 1.05, by - 50 + Math.sin(a) * r]); }
  const veins = [], arcs = [];
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI * 1.1 + (i / 8) * Math.PI * 0.8;
    veins.push(flatStrip(`M ${cx} ${by - 30} Q ${r1(cx + Math.cos(a) * 80)} ${r1(by - 50 + Math.sin(a) * 80)} ${r1(cx + Math.cos(a) * 158)} ${r1(by - 50 + Math.sin(a) * 150)}`, C.plum, 5));
  }
  for (const r of [60, 100, 136]) arcs.push(flatStrip(`M ${r1(cx - r * 1.02)} ${r1(by - 50 - r * 0.25)} Q ${cx} ${r1(by - 50 - r * 1.35)} ${r1(cx + r * 1.02)} ${r1(by - 50 - r * 0.25)}`, C.plum, 3.5));
  return svg(420, 420, [
    piece(blob([...outline, [cx + 40, by - 40], [cx + 16, by], [cx - 16, by], [cx - 40, by - 40]], 0.9), C.mauve, { f: 'p0' }),
    layer('t', [...veins, ...arcs], { op: 0.8 }),
    layer('t', circles([[cx - 120, by - 150, 6], [cx - 40, by - 200, 5], [cx + 70, by - 186, 6], [cx + 130, by - 120, 5], [cx - 70, by - 110, 4], [cx + 30, by - 120, 5]], PINK)),
    piece(rrect(cx - 18, by - 46, 36, 56, 10), C.plum, { f: 's1' }),
  ]);
}
function coralBrain() {
  const cx = 190, by = 262, rx = 164, ry = 160;
  const dome = blob([[cx - rx, by], [cx - rx + 4, by - ry * 0.5], [cx - rx * 0.66, by - ry * 0.88], [cx, by - ry], [cx + rx * 0.66, by - ry * 0.88], [cx + rx - 4, by - ry * 0.5], [cx + rx, by], [cx + rx * 0.5, by + 10], [cx - rx * 0.5, by + 10]], 0.85);
  // maze grooves: the zero line of a wavy field, traced cell by cell (marching squares),
  // gives winding channels that never cross
  const w = TAU / 64;
  const f = (x, y) => Math.sin(x * w + 2.6 * Math.sin(y * w * 0.8)) + Math.sin(y * w * 1.1 + 2.6 * Math.sin(x * w * 0.75 + 1)) + 0.25 * Math.sin((x + y) * w * 1.7);
  const inside = (x, y) => ((x - cx) / (rx - 20)) ** 2 + ((y - by) / (ry - 20)) ** 2 < 1 && y < by - 16;
  const g = 5;
  let d = '';
  for (let y = by - ry; y < by; y += g) for (let x = cx - rx; x < cx + rx; x += g) {
    if (!inside(x + g / 2, y + g / 2)) continue;
    const c = [[x, y], [x + g, y], [x + g, y + g], [x, y + g]], v = c.map(([px, py]) => f(px, py));
    const hits = [];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      if (v[i] > 0 !== v[j] > 0) { const t = v[i] / (v[i] - v[j]); hits.push([c[i][0] + (c[j][0] - c[i][0]) * t, c[i][1] + (c[j][1] - c[i][1]) * t]); }
    }
    for (let i = 0; i + 1 < hits.length; i += 2) d += `M ${r1(hits[i][0])} ${r1(hits[i][1])} L ${r1(hits[i + 1][0])} ${r1(hits[i + 1][1])} `;
  }
  const paths = [d];
  return svg(380, 300, [
    piece(dome, C.coral, { f: 'p0' }),
    layer('t', paths.map((p) => flatStrip(p, C.redDeep, 7)), { op: 0.75 }),
    layer('t', [flat(ellipsePath(cx - 82, by - 118, 30, 13), PINK, { rot: -36, at: [cx - 82, by - 118] })], { op: 0.75 }),
    layer('s1', [flat(blob([[cx - rx - 14, by + 22], [cx - rx + 30, by + 2], [cx + rx - 30, by + 2], [cx + rx + 14, by + 22]], 0.6), C.redDeep)]),
  ]);
}
// ---- shell, starfish, bubbles --------------------------------------------------------
function shell() {
  const hx = 150, hy = 236, ribs = 7, a0 = Math.PI * 1.2, span = Math.PI * 0.6, R = 196;
  const edge = [];
  for (let i = 0; i <= ribs; i++) {
    const a = a0 + (i / ribs) * span;
    edge.push([hx + Math.cos(a) * R * 0.93, hy + Math.sin(a) * R * 0.93]);
    if (i < ribs) { const b = a + span / ribs / 2; edge.push([hx + Math.cos(b) * R, hy + Math.sin(b) * R]); }
  }
  const lines = [];
  for (let i = 1; i < ribs; i++) {
    const a = a0 + (i / ribs) * span;
    lines.push(flat(ribbon([[hx + Math.cos(a) * 34, hy - 22 + Math.sin(a) * 20], [hx + Math.cos(a) * 100, hy + Math.sin(a) * 100], [hx + Math.cos(a) * 170, hy + Math.sin(a) * 170]], 3, 11), C.coral));
  }
  return svg(300, 280, [
    piece(blob([[hx, hy - 4], [hx - 54, hy - 22], [hx - 60, hy - 58], [hx, hy - 44], [hx + 60, hy - 58], [hx + 54, hy - 22]], 0.4), C.coral, { f: 'p0' }),
    piece(blob([...edge, [hx + 26, hy - 30], [hx, hy - 14], [hx - 26, hy - 30]], 0.75), PINK, { f: 'p1' }),
    layer('t', lines, { op: 0.75 }),
  ]);
}
function starfish() {
  const cx = 150, cy = 152, pts = [];
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i / 10) * TAU, r = i % 2 ? 50 : 118; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  const dots = [];
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i / 5) * TAU;
    for (const r of [44, 70, 92]) dots.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, r > 80 ? 5 : 7]);
  }
  return svg(300, 300, [
    piece(blob(pts, 0.55), C.coral, { f: 'p0', rot: 8, at: [cx, cy] }),
    layer('t', circles([...dots, [cx, cy, 9]], C.goldPale), { rot: 8, at: [cx, cy] }),
  ]);
}
function bubbles() {
  const b = [[150, 380, 34], [196, 300, 22], [122, 240, 28], [178, 170, 16], [140, 110, 22], [192, 60, 12], [96, 330, 14], [220, 220, 10]];
  return svg(300, 440, [
    layer('s1', circles(b, BUBBLE), { op: 0.9 }),
    layer('t', b.map(([x, y, r]) => flat(ribbon([[x - r * 0.62, y + r * 0.1], [x - r * 0.5, y - r * 0.45], [x - r * 0.05, y - r * 0.64]], Math.max(3, r * 0.2)), C.white))),
    ...b.filter(([, , r]) => r > 15).map(([x, y, r]) => flat(ellipsePath(x + r * 0.42, y + r * 0.42, r * 0.12), C.white)),
  ]);
}

// ---- a rock to sit on (640 x 440): flat top from x 150 to 470 at y 150 ---------------
// the same rock in daylight or by night (cool blue-grey, dark weed)
const ROCK_DAY = { deep: C.stoneDeep, body: C.stone, pale: C.stonePale, leaf: C.leaf, moss: C.moss, mossDeep: C.mossDeep, white: C.white, star: C.coral };
const ROCK_NIGHT = { deep: '#3b4866', body: '#56658a', pale: '#7586a8', leaf: '#4f7f7a', moss: '#3d6466', mossDeep: '#2c4c52', white: '#c9d6ec', star: '#c86a62' };
function rockSeat(K = ROCK_DAY) {
  return svg(640, 440, [
    piece(blob([[30, 420], [56, 330], [110, 230], [150, 160], [300, 140], [470, 156], [540, 230], [590, 320], [612, 420]], 0.8), K.deep, { f: 'p0' }),
    piece(blob([[66, 420], [90, 320], [140, 210], [176, 164], [300, 154], [450, 166], [500, 230], [552, 320], [570, 420]], 0.8), K.body, { f: 'p1' }),
    piece(blob([[150, 168], [186, 136], [300, 128], [430, 134], [474, 160], [440, 182], [300, 188], [180, 182]], 0.9), K.pale, { f: 's1' }),
    layer('t', [
      flat(blob([[120, 290], [160, 270], [190, 300], [150, 318]]), K.pale),
      flat(blob([[400, 260], [450, 250], [470, 280], [420, 290]]), K.deep),
      flat(blob([[260, 330], [320, 320], [340, 350], [280, 360]]), K.pale),
    ], { op: 0.8 }),
    // moss and weed hanging off the edge
    layer('s2', [
      flat(blob([[430, 160], [470, 150], [496, 190], [500, 240], [484, 226], [478, 262], [462, 222], [446, 236], [444, 196]], 0.8), K.leaf),
      flat(blob([[172, 166], [150, 176], [136, 214], [148, 236], [158, 210], [170, 230], [178, 192]], 0.8), K.moss),
    ]),
    layer('s1', [
      ...[[70, 26, 120, -14], [100, 22, 160, 10], [128, 18, 100, 22], [500, 24, 140, -16], [532, 28, 180, 8], [566, 20, 110, 20]].map(([x, w, hgt, sway], i) =>
        flat(ribbon([[x, 432], [x + sway * 0.4 + 10, 432 - hgt * 0.4], [x + sway * 0.8 - 8, 432 - hgt * 0.75], [x + sway, 432 - hgt]], w, 6), i % 3 === 1 ? K.mossDeep : K.moss)),
    ]),
    layer('t', circles([[230, 250, 9], [250, 270, 6], [212, 272, 7], [380, 340, 8], [400, 356, 5]], K.white), { op: 0.8 }),
    layer('t', [flat(blob([[540, 300], [552, 280], [566, 300], [586, 304], [570, 318], [574, 338], [554, 326], [536, 338], [540, 318], [524, 304]], 0.6), K.star)]),
  ]);
}

// ---- the prince's ship (900 x 900) --------------------------------------------------
function ship() {
  const deck = 600;
  const hull = blob([[92, 556], [260, 588], [480, deck], [700, 588], [820, 540], [852, 526], [806, 660], [700, 760], [450, 792], [220, 772], [120, 680]], 0.6);
  const sail = (x, y0, y1, w0, w1, bulge, color) =>
    flat(`M ${x - w0 / 2} ${y0} Q ${x} ${y0 - 14} ${x + w0 / 2} ${y0} Q ${x + w1 / 2 + bulge} ${(y0 + y1) / 2} ${x + w1 / 2} ${y1} Q ${x} ${y1 + 22} ${x - w1 / 2} ${y1} Q ${x - w0 / 2 + bulge * 0.6} ${(y0 + y1) / 2} ${x - w0 / 2} ${y0} Z`, color);
  const masts = [[380, 120], [600, 170]];
  const bunting = [];
  for (let i = 1; i <= 6; i++) {
    const t = i / 7, x = (1 - t) * (1 - t) * 384 + 2 * t * (1 - t) * 240 + t * t * 110, y = (1 - t) * (1 - t) * 118 + 2 * t * (1 - t) * 300 + t * t * 400;
    bunting.push(flat(poly([[x - 12, y - 8], [x + 12, y + 8], [x - 10, y + 26]]), [C.red, C.mustard, C.teal][i % 3]));
  }
  const wv = (x, y0, a, k, ph) => y0 + a * Math.sin(x * k + ph) + a * 0.45 * Math.sin(x * k * 2.2 + ph * 1.6);
  const water = [];
  for (let x = 20; x <= 880; x += 20) water.push([x, wv(x, 742, 9, 0.022, 0.6)]);
  for (let x = 880; x >= 20; x -= 20) water.push([x, wv(x, 824, 7, 0.04, 2.1)]);
  const flag = (x, y, color, s = 1) => flat(`M ${x} ${y} Q ${x + 40 * s} ${y - 12} ${x + 84 * s} ${y + 6} Q ${x + 50 * s} ${y + 14} ${x + 74 * s} ${y + 34} Q ${x + 34 * s} ${y + 22} ${x} ${y + 34} Z`, color);
  return svg(900, 860, [
    // rigging behind the sails
    layer('t', [flatStrip(`M 380 130 L 150 478 M 380 130 L 600 180 M 600 180 L 860 500 M 380 140 L 252 590 M 600 190 L 772 560 M 600 180 L 880 470`, C.woodDeep, 3.5)], { op: 0.85 }),
    // a line of little flags from the main mast to the stern
    flatStrip('M 384 118 Q 240 300 110 400', C.woodDeep, 3),
    layer('t', bunting),
    layer('p0', masts.map(([x, top]) => flat(rrect(x - 11, top, 22, deck - top + 10, 8), C.woodDeep))),
    // bowsprit and jib
    layer('s1', [flat(ribbon([[760, 560], [880, 470]], 16, 10), C.woodDeep)]),
    piece(`M 612 200 Q 700 330 860 488 Q 740 494 618 492 Q 650 360 612 200 Z`, C.cream, { f: 'p2' }),
    // square sails, two per mast
    layer('p1', [
      sail(380, 170, 330, 190, 230, 26, C.white), sail(380, 350, 520, 236, 280, 30, C.white),
      sail(600, 220, 360, 170, 206, 24, C.white), sail(600, 380, 520, 212, 250, 28, C.white),
    ]),
    layer('t', [flat(rrect(270, 342, 220, 12, 5), C.woodDeep), flat(rrect(500, 372, 200, 12, 5), C.woodDeep), flat(rrect(280, 164, 200, 12, 5), C.woodDeep), flat(rrect(510, 214, 180, 12, 5), C.woodDeep)]),
    layer('t', [flat(poly(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 17 : 42; return [380 + r * Math.cos(a), 436 + r * Math.sin(a)]; })), C.mustard), flat(poly([[600, 420], [628, 452], [600, 484], [572, 452]]), C.red)], { op: 0.9 }),
    // flags
    layer('s1', [flag(391, 92, C.red), flag(611, 140, C.mustard), flag(110, 404, C.teal, -1)]),
    layer('t', [flat(rrect(372, 88, 18, 36, 3), C.woodDeep), flat(rrect(592, 136, 18, 38, 3), C.woodDeep), flat(rrect(104, 398, 10, 84, 3), C.woodDeep)]),
    // the cabin at the stern
    piece(rrect(110, 486, 170, 96, 10), C.woodPale, { f: 's2' }),
    layer('t', [flat(rrect(100, 476, 190, 18, 6), C.woodDeep), flat(rrect(134, 512, 34, 40, 6), C.amber), flat(rrect(186, 512, 34, 40, 6), C.amber), flat(rrect(238, 512, 26, 40, 6), C.amber)]),
    // hull
    piece(hull, C.wood, { f: 'p3' }),
    layer('t', [
      flat(ribbon([[100, 566], [260, 598], [480, deck + 10], [700, 598], [832, 540]], 14), C.gold),
      flat(ribbon([[150, 700], [300, 742], [450, 752], [620, 740], [760, 676]], 18), C.redDeep),
    ]),
    layer('t', [360, 450, 540, 630].map((x) => flat(ellipsePath(x, 662, 17), C.goldPale))),
    ...[360, 450, 540, 630].map((x) => flat(ellipsePath(x, 662, 10), C.woodDeep)),
    // the sea she sits in: a wavy band over the bottom of the hull, foam at the bow
    piece(blob(water, 0.7), SEA, { f: 'p1' }),
    layer('t', [flat(ribbon([[120, 772], [240, 764], [360, 774]], 7), SEA_PALE), flat(ribbon([[470, 790], [590, 782], [700, 792]], 7), SEA_PALE), flat(ribbon([[260, 810], [380, 804], [480, 812]], 6), SEA_PALE)], { op: 0.9 }),
    layer('s2', [...circles([[812, 716, 22], [846, 728, 16], [776, 728, 16], [878, 740, 10]], C.white), ...circles([[70, 744, 12], [96, 750, 8]], C.white)]),
  ]);
}

// ---- the sea king's palace (1200 x 1000) ---------------------------------------------
function palace() {
  const arch = (cx, yb, w, h) => `M ${cx - w / 2} ${yb} V ${yb - h + w / 2} A ${w / 2} ${w / 2} 0 0 1 ${cx + w / 2} ${yb - h + w / 2} V ${yb} Z`;
  const win = (cx, yb, w, h) => [layer('t', [flat(arch(cx, yb + 6, w + 14, h + 14), C.tealDeep)]), flat(arch(cx, yb, w, h), C.amber), flat(arch(cx - w * 0.12, yb - h * 0.25, w * 0.32, h * 0.5), C.goldPale, { op: 0.8 })];
  const pearls = (x0, x1, y, r = 7) => { const k = []; const n = Math.round((x1 - x0) / (r * 2.6)); for (let i = 0; i <= n; i++) k.push(flat(ellipsePath(x0 + ((x1 - x0) * i) / n, y, r), C.white)); return k; };
  // a scallop shell standing on its hinge at (cx, yb): the roof of a tower
  const scallop = (cx, yb, R, n = 7) => {
    const a0 = Math.PI * 1.06, span = Math.PI * 0.88, edge = [], ribs = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (i / n) * span;
      edge.push([cx + Math.cos(a) * R * 0.92, yb + Math.sin(a) * R * 0.92]);
      if (i < n) { const b = a + span / n / 2; edge.push([cx + Math.cos(b) * R, yb + Math.sin(b) * R]); }
      if (i > 0 && i < n) ribs.push(flatStrip(`M ${cx} ${yb - 6} L ${r1(cx + Math.cos(a) * R * 0.86)} ${r1(yb + Math.sin(a) * R * 0.86)}`, C.coral, Math.max(4, R * 0.05)));
    }
    return { shape: blob([...edge, [cx + R * 0.3, yb + 4], [cx - R * 0.3, yb + 4]], 0.7), ribs };
  };
  // a slim gold spire with a pearl on top
  const spire = (cx, y, h, r) => [layer('t', [flat(ribbon([[cx, y], [cx, y - h]], 9, 5), C.gold)]), layer('s2', [flat(ellipsePath(cx, y - h - r * 0.7, r), C.white)]), flat(ellipsePath(cx - r * 0.35, y - h - r, r * 0.3), '#fff', { op: 0.9 })];
  const tower = (x0, x1, top, R, wall, shellColor) => {
    const cx = (x0 + x1) / 2, sh = scallop(cx, top - 4, R);
    return [
      piece(rrect(x0, top, x1 - x0, 950 - top, 10), wall, { f: 'big' }),
      ...spire(cx, top - R + 10, 46, 14),
      piece(sh.shape, shellColor, { f: 'big' }),
      layer('t', sh.ribs, { op: 0.8 }),
      layer('s1', [flat(rrect(x0 - 14, top - 10, x1 - x0 + 28, 24, 10), C.cream)]),
      layer('t', pearls(x0 - 8, x1 + 8, top + 2, 6)),
    ];
  };
  const shellOver = (cx, y, s) => {
    const k = [];
    for (let i = 0; i < 5; i++) { const a = Math.PI * 1.15 + (i / 4) * Math.PI * 0.7; k.push(flat(ellipsePath(cx + Math.cos(a) * 40 * s, y + Math.sin(a) * 40 * s, 18 * s, 26 * s), PINK, { rot: (a * 180) / Math.PI + 90, at: [cx + Math.cos(a) * 40 * s, y + Math.sin(a) * 40 * s] })); }
    return k;
  };
  // weed climbing a wall: a wavy ribbon with leaves
  const climb = (x, y0, hgt, sway, w, color) => {
    const p = [0, 0.25, 0.5, 0.75, 1].map((t, i) => [x + (i % 2 ? sway : -sway) * t, y0 - hgt * t]);
    return flat(ribbon(p, w, 6), color);
  };
  const coral = (x, y, s, color) => [
    flat(ribbon([[x, y], [x - 4 * s, y - 50 * s], [x - 22 * s, y - 84 * s]], 20 * s, 12 * s), color),
    flat(ribbon([[x - 3 * s, y - 40 * s], [x + 22 * s, y - 70 * s], [x + 26 * s, y - 104 * s]], 15 * s, 10 * s), color),
    flat(ribbon([[x - 8 * s, y - 62 * s], [x - 40 * s, y - 70 * s], [x - 50 * s, y - 96 * s]], 12 * s, 8 * s), color),
    ...circles([[x - 22 * s, y - 84 * s, 7 * s], [x + 26 * s, y - 104 * s, 6 * s], [x - 50 * s, y - 96 * s, 5 * s]], color),
  ];
  const big = scallop(600, 404, 250, 11);
  return svg(1200, 1000, [
    // the outer towers
    ...tower(80, 200, 560, 106, C.tealPale, PINK),
    ...tower(1000, 1120, 560, 106, C.tealPale, PINK),
    ...win(140, 760, 44, 90), ...win(1060, 760, 44, 90),
    // the inner towers
    ...tower(230, 380, 400, 130, PINK, C.goldPale),
    ...tower(820, 970, 400, 130, PINK, C.goldPale),
    ...win(305, 580, 56, 110), ...win(895, 580, 56, 110), ...win(305, 790, 56, 110), ...win(895, 790, 56, 110),
    // the great hall, crowned with a giant pearl in an open shell
    piece(big.shape, PINK, { f: 'p1' }),
    layer('t', big.ribs, { op: 0.8 }),
    piece(ellipsePath(600, 262, 124), C.cream, { f: 'p3' }),
    layer('t', [flat(ellipsePath(600, 262, 122) + ' ' + ellipsePath(578, 240, 96), SEA_PALE, { rule: 'evenodd' })], { op: 0.6 }),
    layer('t', [flat(ellipsePath(552, 206, 34, 20), C.white, { rot: -38, at: [552, 206] }), flat(ellipsePath(520, 250, 8), C.white)]),
    piece(rrect(400, 390, 400, 560, 12), C.tealPale, { f: 'p2' }),
    layer('s1', [flat(rrect(384, 380, 432, 30, 12), PINK)]),
    layer('t', pearls(392, 808, 396, 8)),
    ...win(480, 600, 64, 130), ...win(720, 600, 64, 130), ...win(600, 560, 70, 120),
    // round window like a porthole above the door
    layer('s2', [flat(ellipsePath(600, 640, 42), C.gold)]),
    flat(ellipsePath(600, 640, 30), C.amber),
    // door with a shell over it
    layer('s1', [flat(arch(600, 950, 150, 220), PINK)]),
    flat(arch(600, 950, 116, 190), C.tealDeep),
    layer('s2', shellOver(600, 760, 1.3)),
    layer('t', [flat(ellipsePath(600, 742, 12), C.white)]),
    // pearl strings across the hall
    layer('t', [flatStrip('M 410 450 Q 505 520 600 450 Q 695 520 790 450', C.white, 4)], { op: 0.8 }),
    layer('t', circles([[410, 450, 9], [600, 450, 9], [790, 450, 9], [505, 485, 7], [695, 485, 7]], C.white)),
    // steps and a base
    layer('s1', [flat(rrect(40, 940, 1120, 40, 12), C.stonePale)]),
    layer('t', [flat(rrect(500, 920, 200, 26, 8), C.stone)]),
    // weed and coral growing up the walls
    layer('s2', [
      climb(96, 950, 260, 16, 26, C.moss), climb(124, 950, 180, 12, 20, C.leaf),
      climb(250, 950, 330, 18, 28, C.leaf), climb(366, 950, 220, 14, 22, C.moss),
      climb(838, 950, 240, 14, 22, C.moss), climb(950, 950, 340, 18, 28, C.leaf),
      climb(1080, 950, 200, 14, 22, C.leaf), climb(1106, 950, 280, 16, 26, C.moss),
      climb(420, 950, 160, 12, 20, C.moss), climb(782, 950, 170, 12, 20, C.moss),
    ]),
    layer('s1', [...coral(470, 950, 1, C.coral), ...coral(735, 950, 1.1, C.coral), ...coral(190, 950, 0.9, C.mauve), ...coral(1010, 950, 0.85, C.mauve)]),
    layer('t', [
      flat(blob([[340, 690], [348, 672], [356, 690], [376, 692], [360, 704], [366, 722], [348, 712], [330, 722], [336, 704], [320, 692]], 0.6), C.mustard),
      flat(blob([[1040, 660], [1048, 642], [1056, 660], [1076, 662], [1060, 674], [1066, 692], [1048, 682], [1030, 692], [1036, 674], [1020, 662]], 0.6), C.coral),
    ]),
    // bubbles and a few fish swimming by
    layer('t', circles([[1150, 300, 14], [1130, 250, 9], [1160, 200, 11], [1140, 150, 6], [44, 380, 10], [64, 330, 7], [40, 280, 12], [470, 120, 8], [490, 84, 5], [760, 150, 7]], BUBBLE), { op: 0.9 }),
    ...tinyFish([[110, 160, 1.1, C.mustard, C.coral], [180, 210, 0.9, C.goldPale, C.mustard], [1000, 120, 1.2, C.sky, C.slate], [1070, 170, 0.9, C.tealPale, C.teal]]),
  ]);
}
// ---- jellyfish & seahorse ------------------------------------------------------------
function jellyfish() {
  const cx = 160;
  const bellBot = [];
  for (let i = 0; i <= 8; i++) { const x = cx - 120 + i * 30; bellBot.push([x, 190 + (i % 2 ? 16 : 0)]); }
  const bell = blob([[cx - 120, 190], [cx - 116, 120], [cx - 70, 60], [cx, 42], [cx + 70, 60], [cx + 116, 120], [cx + 120, 190], ...bellBot.slice(1, -1).reverse()], 0.8);
  const tent = [-84, -42, 0, 42, 84].map((dx, i) => {
    const x = cx + dx, s = i % 2 ? 1 : -1;
    return flat(ribbon([[x, 196], [x + s * 18, 260], [x - s * 14, 320], [x + s * 16, 380], [x, 430]], 12, 4), i % 2 ? C.mauve : C.plum);
  });
  const arms = [-24, 24].map((dx, i) => flat(ribbon([[cx + dx, 196], [cx + dx + (i ? 20 : -20), 250], [cx + dx, 300], [cx + dx + (i ? 14 : -14), 350]], 26, 8), PINK));
  return svg(320, 460, [
    layer('p0', tent),
    layer('s1', arms),
    piece(bell, C.mauve, { f: 'p1' }),
    layer('s2', [flat(blob([[cx - 96, 186], [cx - 100, 130], [cx - 64, 80], [cx, 62], [cx + 64, 80], [cx + 100, 130], [cx + 96, 186]], 0.85), PINK)]),
    layer('t', [flat(ellipsePath(cx - 62, 96, 16, 9), C.white, { rot: -38, at: [cx - 62, 96] }), flat(ellipsePath(cx - 84, 120, 5), C.white)], { op: 0.8 }),
    ...eye(cx - 36, 140, 14, [0, 0.2]), ...eye(cx + 36, 140, 14, [0, 0.2]),
    flatStrip(`M ${cx - 12} 166 Q ${cx} 176 ${cx + 12} 166`, C.ink, 4),
    layer('t', [flat(ellipsePath(cx - 66, 164, 12, 7), C.blush), flat(ellipsePath(cx + 66, 164, 12, 7), C.blush)], { op: 0.7 }),
  ]);
}
function seahorse() {
  const ridges = [];
  for (let i = 0; i < 5; i++) { const y = 186 + i * 34; ridges.push(flatStrip(`M ${170 + (i === 0 ? 6 : 0)} ${y} Q ${196} ${y + 6} ${212 - Math.abs(i - 2) * 6} ${y - 4}`, C.goldPale, 7)); }
  return svg(320, 480, [
    // tail
    piece(ribbon([[150, 320], [168, 380], [160, 430], [120, 446], [96, 420], [110, 394], [134, 402]], 48, 12), C.mustard, { f: 'p0' }),
    // dorsal fin
    piece(blob([[112, 220], [70, 196], [56, 240], [66, 290], [112, 290]], 0.8), C.coral, { f: 's1' }),
    layer('t', [flatStrip('M 106 230 L 72 214 M 106 252 L 64 248 M 106 274 L 70 282', C.red, 4)], { op: 0.6 }),
    // body
    piece(blob([[124, 140], [180, 146], [222, 200], [226, 280], [200, 336], [150, 352], [116, 316], [104, 240]], 0.9), C.mustard, { f: 'p1' }),
    layer('t', ridges),
    // head and snout
    piece(blob([[118, 150], [112, 96], [150, 60], [200, 64], [226, 96], [272, 108], [278, 132], [228, 138], [204, 160], [160, 170]], 0.8), C.mustard, { f: 'p2' }),
    layer('t', [flat(poly([[138, 64], [146, 30], [160, 60], [168, 34], [178, 62], [194, 44], [196, 70]]), C.coral)]),
    ...eye(180, 104, 16, [0.5, 0]),
    layer('t', [flat(ellipsePath(200, 140, 10, 6), C.blush)], { op: 0.7 }),
  ]);
}

// ---- the sea floor and the mermaid's garden ---------------------------------------
// Colours for deep water: far things fade into the water, near things go dark.
const FAR_ROCK = '#5d93a6', FAR_ROCK_DEEP = '#4a8096', NEAR_WEED = '#1f4f57', NEAR_WEED_DEEP = '#173d48', SAND_DEEP = '#c9b089';

// sandy floor, tiles along x (period 500): a wavy top, ripples, pebbles
function sandFloor() {
  const top = (x) => 90 + 16 * Math.sin((TAU * x) / 500) + 8 * Math.sin((TAU * x) / 250 + 1);
  const pts = [];
  for (let x = -20; x <= 2020; x += 10) pts.push([x, top(x)]);
  const R = rng(77);
  const ripples = [], pebbles = [];
  for (let row = 0; row < 4; row++) {
    for (let i = 0; i < 8; i++) {
      const x = i * 250 + (row % 2) * 125 + 30, y = 150 + row * 52 + R() * 10, w = 90 + R() * 60;
      if (x + w > 1990) continue;
      ripples.push(flat(ribbon([[x, y], [x + w * 0.5, y - 7], [x + w, y]], 7, 4), C.sand));
    }
  }
  for (let i = 0; i < 16; i++) {
    const x = 60 + i * 120 + R() * 50, y = 140 + R() * 190, r = 8 + R() * 12;
    pebbles.push(flat(blob([[x - r, y], [x, y - r * 0.7], [x + r, y], [x, y + r * 0.6]], 1), i % 3 ? C.stonePale : C.stone));
  }
  return svg(2000, 380, [
    piece(poly([[2020, 400], [-20, 400], ...pts]), SAND_DEEP, { f: 'p0' }),
    piece(poly([[2020, 400], [-20, 400], ...pts.map(([x, y]) => [x, y + 26])]), C.sand, { f: 'p1' }),
    layer('t', ripples, { op: 0.9 }),
    layer('s1', pebbles),
  ]);
}

// far rock ridge, faded into the water, tiles along x (period 1000)
function ridgeFar() {
  const peaks = (x, k) => 210 - k * (80 * Math.pow(Math.sin((Math.PI * x) / 1000), 2) + 60 * Math.pow(Math.sin((Math.PI * (x + 330)) / 500), 4) + 30 * Math.sin((TAU * x) / 200 + 2) * 0.5);
  const back = [], front = [];
  for (let x = -20; x <= 2020; x += 10) { back.push([x, peaks(x + 300, 1.2) - 20]); front.push([x, peaks(x, 1)]); }
  // an arch in each period
  const arches = [300, 1300].map((x) => flat(blob([[x - 70, 260], [x - 60, 200], [x, 170], [x + 60, 200], [x + 70, 260]], 0.9), C.tealPale));
  return svg(2000, 440, [
    piece(poly([[2020, 460], [-20, 460], ...back]), FAR_ROCK, { f: 'p0' }),
    piece(poly([[2020, 460], [-20, 460], ...front]), FAR_ROCK_DEEP, { f: 'p1' }),
    layer('s1', arches, { op: 0.55 }),
  ]);
}

// slanted beams of light falling from the surface (use with item alpha)
function lightRays() {
  const beams = [[80, 110, 420, 260], [330, 60, 700, 360], [560, 140, 900, 230], [800, 80, 1100, 280]];
  return svg(1400, 1500, [
    layer('p0', beams.map(([x0, w0, x1, w1], i) => flat(poly([[x0, 0], [x0 + w0, 0], [x1 + w1, 1480], [x1, 1480]]), i % 2 ? C.white : C.goldPale))),
  ]);
}

// a dark clump of weed for the foreground
function weedNear() {
  const R = rng(5);
  const back = [], front = [];
  for (let i = 0; i < 9; i++) {
    const x = 80 + i * 55 + (R() - 0.5) * 20, h = 420 + R() * 420 - Math.abs(i - 4) * 50, s = (R() - 0.5) * 120;
    const pts = [[x, 900], [x + s * 0.25 + 22, 900 - h * 0.3], [x + s * 0.55 - 22, 900 - h * 0.6], [x + s * 0.8 + 12, 900 - h * 0.85], [x + s, 900 - h]];
    (i % 2 ? front : back).push(flat(ribbon(pts, 54, 10), i % 2 ? NEAR_WEED : NEAR_WEED_DEEP));
  }
  const kelp = [[470, 900], [440, 720], [500, 560], [450, 380], [490, 220], [460, 80]];
  const blades = kelp.slice(1).map(([x, y], i) => { const s = i % 2 ? 1 : -1; return flat(blob([[x, y + 6], [x + s * 50, y - 20], [x + s * 120, y - 80], [x + s * 60, y - 70], [x + s * 6, y - 30]], 0.9), NEAR_WEED); });
  return svg(640, 920, [
    layer('p0', back),
    piece(ribbon(kelp, 36, 16), NEAR_WEED_DEEP, { f: 'p2' }),
    layer('s1', blades),
    layer('p1', front),
  ]);
}

// a heap of big rocks for the middle distance, with coral and weed on it
function rockCluster() {
  return svg(1200, 640, [
    piece(blob([[40, 620], [90, 430], [210, 300], [330, 280], [420, 330], [470, 200], [600, 130], [740, 170], [800, 300], [900, 270], [1030, 330], [1120, 470], [1160, 620]], 0.8), C.stoneDeep, { f: 'p0' }),
    piece(blob([[110, 620], [150, 460], [240, 350], [340, 330], [420, 380], [500, 250], [610, 180], [720, 210], [770, 320], [720, 620]], 0.8), C.stone, { f: 'p1' }),
    piece(blob([[760, 620], [800, 400], [900, 320], [1020, 370], [1100, 500], [1120, 620]], 0.8), C.stone, { f: 'p2' }),
    layer('s1', [
      flat(blob([[520, 270], [600, 200], [690, 220], [640, 260], [560, 290]], 0.9), C.stonePale),
      flat(blob([[880, 360], [950, 340], [1000, 380], [920, 390]], 0.9), C.stonePale),
      flat(blob([[200, 400], [260, 370], [320, 390], [250, 420]], 0.9), C.stonePale),
    ], { op: 0.9 }),
    layer('s2', [
      ...[[180, 70, 160], [230, 60, 230], [700, 70, 200], [1060, 60, 180], [1100, 54, 120]].map(([x, w, h], i) =>
        flat(ribbon([[x, 630], [x + 20, 630 - h * 0.4], [x - 16, 630 - h * 0.75], [x + 12, 630 - h]], w * 0.45, 8), i % 2 ? C.moss : C.mossDeep)),
    ]),
    layer('s1', [flat(blob([[600, 136], [586, 96], [606, 60], [620, 100], [640, 70], [650, 112], [672, 90], [664, 140]], 0.7), C.coral)]),
    layer('t', circles([[380, 470, 10], [420, 500, 7], [940, 470, 9], [600, 400, 8]], C.stonePale), { op: 0.7 }),
  ]);
}

// the mermaid's own round flower bed: red flowers set like a sun (seen from the side)
function sunGarden() {
  const cx = 360, cy = 190;
  const flower = (x, y, r, petal, heart) => [
    ...[0, 1, 2, 3, 4].map((k) => { const a = (k / 5) * TAU - Math.PI / 2; return flat(ellipsePath(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.5, r * 0.5, r * 0.42), petal); }),
    flat(ellipsePath(x, y, r * 0.34), heart),
  ];
  const ring = [];
  for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; ring.push([cx + Math.cos(a) * 250, cy + Math.sin(a) * 52 - 18]); }
  ring.sort((p, q) => p[1] - q[1]);
  const R = rng(11);
  return svg(720, 290, [
    piece(ellipsePath(cx, cy + 22, 330, 80), SAND_DEEP, { f: 'p0' }),
    piece(ellipsePath(cx, cy + 8, 300, 66), C.sand, { f: 'p1' }),
    // the sun in the middle: a big round bloom with rays of little red buds
    layer('s1', [
      ...Array.from({ length: 14 }, (_, k) => { const a = (k / 14) * TAU; const x = cx + Math.cos(a) * 150, y = cy - 30 + Math.sin(a) * 34; return flat(blob([[x, y + 22], [x - 14, y - 6], [x, y - 22], [x + 14, y - 6]], 0.9), C.leaf); }),
    ]),
    layer('s2', ring.map(([x, y]) => flat(ribbon([[x, y + 30], [x + (R() - 0.5) * 16, y - 10]], 10, 6), C.moss))),
    layer('s1', ring.flatMap(([x, y], i) => flower(x, y - 16, 30, i % 2 ? C.red : C.coral, C.goldPale))),
    piece(ellipsePath(cx, cy - 46, 74, 64), C.red, { f: 's2' }),
    layer('t', [
      ...Array.from({ length: 10 }, (_, k) => { const a = (k / 10) * TAU; return flat(ellipsePath(cx + Math.cos(a) * 46, cy - 46 + Math.sin(a) * 40, 13, 11), C.coral); }),
      flat(ellipsePath(cx, cy - 46, 26, 22), C.amber),
    ]),
  ]);
}

// a sea anemone with a happy little face
function anemone() {
  const arms = [];
  for (let i = 0; i < 9; i++) {
    const x = 60 + i * 20, sway = (i - 4) * 9;
    arms.push(flat(ribbon([[x, 170], [x + sway * 0.4, 110], [x + sway, 50 + Math.abs(i - 4) * 8]], 20, 13), i % 2 ? C.mauve : '#d48fb8'));
  }
  return svg(280, 270, [
    layer('p0', arms),
    layer('t', arms.map((_, i) => { const x = 60 + i * 20 + (i - 4) * 9; return flat(ellipsePath(x, 50 + Math.abs(i - 4) * 8, 9), PINK); })),
    piece(blob([[60, 250], [70, 170], [140, 150], [210, 170], [220, 250]], 0.9), C.plum, { f: 'p1' }),
    ...eye(118, 202, 11, [0.2, 0]), ...eye(162, 202, 11, [0.2, 0]),
    flatStrip('M 128 226 Q 140 236 152 226', C.ink, 3.5),
  ]);
}

// an open clam holding a pearl
function pearlClam() {
  // the top shell stands open behind: a scalloped fan
  const fan = [];
  for (let k = 0; k <= 8; k++) { const a = Math.PI * (1 - k / 8); fan.push([170 + Math.cos(a) * 150, 200 - Math.sin(a) * 150]); if (k < 8) { const b = Math.PI * (1 - (k + 0.5) / 8); fan.push([170 + Math.cos(b) * 136, 200 - Math.sin(b) * 136]); } }
  const ribs = Array.from({ length: 7 }, (_, k) => { const a = Math.PI * (0.875 - (k / 6) * 0.75); return flat(ribbon([[170, 196], [170 + Math.cos(a) * 128, 196 - Math.sin(a) * 128]], 9, 4), '#d98aa0'); });
  return svg(340, 300, [
    piece(blob([[20, 206], ...fan, [320, 206], [170, 214]], 0.7), '#e9a3b4', { f: 'p0' }),
    layer('t', ribs, { op: 0.8 }),
    piece(blob([[24, 212], [170, 200], [316, 212], [282, 266], [170, 286], [58, 266]], 0.9), '#f2c0c8', { f: 'p1' }),
    piece(ellipsePath(170, 196, 44), C.white, { f: 's1' }),
    layer('t', [flat(ellipsePath(156, 180, 13), '#fff')], { op: 0.9 }),
  ]);
}

export const files = {
  'el-wave-far': waveFar,
  'el-wave-mid': waveMid,
  'el-wave-near': waveNear,
  'el-wave-curl': waveCurl,
  'el-fish-stripe': fishStripe,
  'el-fish-long': fishLong,
  'el-fish-puffer': fishPuffer,
  'el-fish-school': fishSchool,
  'el-seaweed-kelp': seaweedKelp,
  'el-seaweed-bushy': seaweedBushy,
  'el-seaweed-branch': seaweedBranch,
  'el-coral-branch': coralBranch,
  'el-coral-fan': coralFan,
  'el-coral-brain': coralBrain,
  'el-shell': shell,
  'el-starfish': starfish,
  'el-bubbles': bubbles,
  'el-rock-seat': () => rockSeat(ROCK_DAY),
  'el-rock-seat-night': () => rockSeat(ROCK_NIGHT),
  'el-ship': ship,
  'el-palace': palace,
  'el-jellyfish': jellyfish,
  'el-seahorse': seahorse,
  'el-sand-floor': sandFloor,
  'el-ridge-far': ridgeFar,
  'el-light-rays': lightRays,
  'el-weed-near': weedNear,
  'el-rock-cluster': rockCluster,
  'el-sun-garden': sunGarden,
  'el-anemone': anemone,
  'el-pearl-clam': pearlClam,
};
