// Sky elements: suns, moons, stars, clouds, weather. Shapes and colours only; the look
// comes from the active style (see ../styles/paper.mjs).
//   node tools/elements.mjs sky [--style paper]
import { C, blob, poly, rrect, ellipsePath, piece, flat, flatStrip, layer, ribbon, svg } from '../kit.mjs';

const r1 = (v) => Math.round(v * 10) / 10;
const rad = (a) => (a * Math.PI) / 180;
const at = (cx, cy, r, a) => [cx + r * Math.cos(rad(a)), cy + r * Math.sin(rad(a))];

// star outline: n points, outer radius R, inner radius r; k rounds the corners
const starPts = (cx, cy, R, r, n = 5, rot = -90) =>
  Array.from({ length: n * 2 }, (_, i) => at(cx, cy, i % 2 ? r : R, rot + (i * 180) / n));
const star = (cx, cy, R, r, n = 5, k = 0.3, rot = -90) => blob(starPts(cx, cy, R, r, n, rot), k);
// half ring (rainbow band / sunset bands), flat side down at cy
const arcBand = (cx, cy, R, r) =>
  `M ${r1(cx - R)} ${cy} A ${R} ${R} 0 0 1 ${r1(cx + R)} ${cy} L ${r1(cx + r)} ${cy} A ${r} ${r} 0 0 0 ${r1(cx - r)} ${cy} Z`;
const halfDisc = (cx, cy, R) => `M ${r1(cx - R)} ${cy} A ${R} ${R} 0 0 1 ${r1(cx + R)} ${cy} Z`;
// crescent opening to the right: outer radius R, inner arc radius R2 (> R)
const crescent = (cx, cy, R, R2) => `M ${cx} ${cy - R} A ${R} ${R} 0 1 0 ${cx} ${cy + R} A ${R2} ${R2} 0 0 1 ${cx} ${cy - R} Z`;
// teardrop, tip up
const drop = (cx, cy, s = 1) => {
  const q = (v) => r1(v);
  return `M ${q(cx)} ${q(cy - 64 * s)} C ${q(cx + 10 * s)} ${q(cy - 40 * s)} ${q(cx + 38 * s)} ${q(cy - 12 * s)} ${q(cx + 38 * s)} ${q(cy + 12 * s)} A ${q(38 * s)} ${q(38 * s)} 0 0 1 ${q(cx - 38 * s)} ${q(cy + 12 * s)} C ${q(cx - 38 * s)} ${q(cy - 12 * s)} ${q(cx - 10 * s)} ${q(cy - 40 * s)} ${q(cx)} ${q(cy - 64 * s)} Z`;
};
// a puffy cloud as a union of circles over a flat-bottomed body
const puffs = (list, color) => list.map(([x, y, r]) => flat(ellipsePath(x, y, r, r * 0.92), color));
// lit rims on the upper-left of puffs
const rims = (list, color) => list.map(([x, y, r]) => flat(crescent(x + r * 0.12, y + r * 0.12, r * 0.8, r * 0.8 * 1.05), color, { rot: 45, at: [x, y] }));
// a long thin lens (wisp)
const lens = (x0, x1, y, h, lift = 0) => {
  const w = x1 - x0;
  return blob([[x0, y], [x0 + w * 0.2, y - h * 0.42 - lift * 0.5], [x0 + w * 0.55, y - h * 0.55 - lift], [x0 + w * 0.85, y - h * 0.35 - lift * 0.5], [x1, y], [x0 + w * 0.7, y + h * 0.4], [x0 + w * 0.3, y + h * 0.42]], 0.9);
};

// ---- little faces ---------------------------------------------------------------
const cheeks = (cx, cy, dx, r) => layer('t', [-1, 1].map((s) => flat(ellipsePath(cx + s * dx, cy, r, r * 0.8), C.blush)), { op: 0.75 });
const dotEyes = (cx, cy, gap, r) => layer('t', [-1, 1].flatMap((s) => [
  flat(ellipsePath(cx + s * gap, cy, r, r * 1.18), C.ink),
  flat(ellipsePath(cx + s * gap - r * 0.32, cy - r * 0.42, r * 0.34), C.white),
]));
const shutEyes = (cx, cy, gap, w, width = 5, color = C.ink) => layer('t', [-1, 1].map((s) =>
  flatStrip(`M ${cx + s * gap - w} ${cy} Q ${cx + s * gap} ${cy + w * 0.75} ${cx + s * gap + w} ${cy}`, color, width)));
const smile = (cx, cy, w, color = C.lip) => layer('t', [flat(`M ${cx - w} ${cy - 3} Q ${cx} ${cy + w * 0.95} ${cx + w} ${cy - 3} Q ${cx} ${cy + w * 0.3} ${cx - w} ${cy - 3} Z`, color)]);

// ---- suns -------------------------------------------------------------------------
function sun(faced = true) {
  const cx = 200, cy = 200;
  const rays = [];
  for (let i = 0; i < 12; i++) {
    const a = i * 30 + 15, long = i % 2 === 0;
    const tip = at(cx, cy, long ? 186 : 160, a);
    rays.push(flat(blob([at(cx, cy, 104, a - 12), tip, at(cx, cy, 104, a + 12), at(cx, cy, 90, a)], 0.45), long ? C.amber : C.mustard));
  }
  return svg(400, 400, [
    layer('p0', rays),
    piece(ellipsePath(cx, cy, 116), C.mustard, { f: 'p1' }),
    layer('s1', [flat(ellipsePath(cx - 4, cy - 6, 98), C.amber)]),
    layer('t', [flat(blob([[cx - 70, cy - 30], [cx - 58, cy - 70], [cx - 20, cy - 88], [cx - 30, cy - 66], [cx - 54, cy - 44]], 1), C.goldPale)], { op: 0.85 }),
    ...(faced ? [cheeks(cx, cy + 34, 62, 18), dotEyes(cx, cy - 6, 38, 11), smile(cx, cy + 34, 24)]
      : [layer('t', [flat(ellipsePath(cx + 4, cy + 6, 62), C.mustard)], { op: 0.5 }), layer('t', [flat(ellipsePath(cx - 30, cy - 52, 9, 7), C.white)], { op: 0.8 })]),
  ]);
}

// a round, scallop-edged sun dozing off
function sunSleepy() {
  const cx = 200, cy = 200, n = 18;
  const scallop = Array.from({ length: n * 2 }, (_, i) => at(cx, cy, i % 2 ? 150 : 172, (i * 180) / n));
  return svg(400, 400, [
    piece(blob(scallop, 1), C.coral, { f: 'p0' }),
    piece(ellipsePath(cx, cy, 132), C.amber, { f: 'p1' }),
    layer('s1', [flat(ellipsePath(cx + 6, cy + 8, 110), C.mustard)], { op: 0.55 }),
    layer('t', [flat(blob([[cx - 88, cy - 18], [cx - 74, cy - 76], [cx - 30, cy - 104], [cx - 40, cy - 78], [cx - 70, cy - 40]], 1), C.goldPale)], { op: 0.9 }),
    cheeks(cx, cy + 34, 70, 20),
    shutEyes(cx, cy, 42, 20, 6),
    layer('t', [flat(ellipsePath(cx, cy + 46, 9, 11), C.lip)]),
  ]);
}

// setting sun: half disc sinking on a flat line, with two cloud streaks across it
function sunSet() {
  const cx = 240, cy = 262;
  return svg(480, 310, [
    piece(halfDisc(cx, cy, 200), C.coral, { f: 'p0' }),
    piece(halfDisc(cx, cy, 160), C.amber, { f: 'p1' }),
    piece(halfDisc(cx, cy, 112), C.goldPale, { f: 'p2' }),
    layer('s1', [flat(lens(40, 250, 150, 26), C.cream), flat(lens(270, 450, 206, 22), C.cream)]),
    layer('t', [flat(lens(110, 300, 236, 14), C.white), flat(lens(330, 410, 118, 12), C.white)], { op: 0.9 }),
  ]);
}

// ---- moons -----------------------------------------------------------------------
function moon() {
  const cx = 190, cy = 190;
  const craters = [[cx - 48, cy - 40, 26], [cx + 52, cy + 20, 34], [cx - 24, cy + 64, 18], [cx + 40, cy - 70, 13], [cx - 84, cy + 20, 11]];
  return svg(380, 380, [
    layer('p0', [flat(ellipsePath(cx, cy, 176), C.cream)], { op: 0.55 }),
    piece(ellipsePath(cx, cy, 140), C.goldPale, { f: 'p1' }),
    layer('s1', [flat(ellipsePath(cx - 10, cy - 12, 112), C.cream)], { op: 0.45 }),
    layer('t', [flat(ellipsePath(cx - 18, cy - 20, 70), C.cream)], { op: 0.4 }),
    layer('t', [flat(ellipsePath(cx - 72, cy - 70, 16, 11), C.white, { rot: -40, at: [cx - 72, cy - 70] })], { op: 0.75 }),
    layer('t', craters.map(([x, y, r]) => flat(ellipsePath(x, y, r, r * 0.9), C.gold)), { op: 0.42 }),
    layer('t', craters.map(([x, y, r]) => flat(ellipsePath(x - r * 0.22, y - r * 0.25, r * 0.55, r * 0.45), C.goldPale)), { op: 0.9 }),
  ]);
}

// sleepy crescent with a little star caught on its tip
function moonCrescent() {
  const cx = 214, cy = 200, R = 160, k = 2.1;
  const o = { rot: 10, at: [cx, cy] };
  return svg(320, 400, [
    piece(crescent(cx, cy, R, R * k), C.amber, { f: 'p0', ...o }),
    piece(crescent(cx - 8, cy, R - 10, (R - 10) * k), C.goldPale, { f: 'p1', ...o }),
    layer('t', [flat(crescent(cx - 8, cy, R - 10, (R - 10) * 1.12), C.cream)], { op: 0.95, rot: 18, at: [cx, cy] }),
    // face on the fat middle, looking right
    layer('t', [flat(ellipsePath(116, 236, 17, 13), C.blush)], { op: 0.8 }),
    layer('t', [flatStrip('M 104 196 Q 120 210 136 196', C.ink, 6)]),
    layer('t', [flat('M 118 250 Q 134 266 150 246 Q 134 256 118 250 Z', C.lip)]),
    piece(star(250, 46, 32, 15, 5, 0.3, -80), C.mustard, { f: 's2' }),
    layer('t', [flat(star(248, 44, 14, 6.5, 5, 0.3, -80), C.goldPale)]),
  ]);
}

// ---- stars -----------------------------------------------------------------------
function starBig(faced = true) {
  const cx = 180, cy = 190;
  return svg(360, 360, [
    piece(star(cx, cy, 170, 82), C.amber, { f: 'p0' }),
    piece(star(cx, cy + 2, 140, 66), C.mustard, { f: 'p1' }),
    layer('t', [flat(blob([[cx - 64, cy - 34], [cx - 22, cy - 46], [cx - 4, cy - 118], [cx - 2, cy - 76], [cx - 22, cy - 34]], 0.8), C.goldPale)], { op: 0.9 }),
    ...(faced ? [cheeks(cx, cy + 34, 48, 13), dotEyes(cx, cy + 6, 28, 9), smile(cx, cy + 34, 16)]
      : [layer('s1', [flat(star(cx + 2, cy + 8, 74, 36), C.amber)], { op: 0.7 }), layer('t', [flat(ellipsePath(cx - 30, cy - 60, 8, 6), C.white)], { op: 0.8 })]),
  ]);
}

// four-point twinkle with a glint
function twinkle() {
  const cx = 150, cy = 150;
  return svg(300, 300, [
    piece(star(cx, cy, 140, 34, 4, 0.75), C.goldPale, { f: 'p0' }),
    piece(star(cx, cy, 92, 22, 4, 0.75, -45), C.amber, { f: 's1', op: 0.85 }),
    layer('t', [flat(star(cx, cy, 70, 15, 4, 0.75), C.white)]),
    layer('t', [flat(ellipsePath(cx, cy, 16), C.white)]),
  ]);
}

// a small handful of stars, to sprinkle over a night sky
function stars() {
  const five = [[120, 120, 74], [318, 210, 50]], four = [[300, 70, 44], [80, 262, 36], [214, 270, 26]];
  const dots = [[210, 60, 8], [380, 120, 7], [40, 70, 6], [170, 200, 7], [390, 290, 6]];
  return svg(420, 320, [
    layer('p1', five.map(([x, y, R]) => flat(star(x, y, R, R * 0.5), C.mustard))),
    layer('s1', five.map(([x, y, R]) => flat(star(x, y + 1, R * 0.62, R * 0.3), C.amber))),
    layer('t', five.map(([x, y, R]) => flat(ellipsePath(x - R * 0.12, y - R * 0.12, R * 0.12), C.goldPale))),
    layer('s2', four.map(([x, y, R]) => flat(star(x, y, R, R * 0.24, 4, 0.75), C.goldPale))),
    layer('t', four.map(([x, y, R]) => flat(star(x, y, R * 0.5, R * 0.13, 4, 0.75), C.white))),
    layer('t', dots.map(([x, y, r]) => flat(ellipsePath(x, y, r), C.goldPale))),
  ]);
}

// shooting star with a ribbon tail
function starShooting() {
  const hx = 410, hy = 96;
  const tail = (dy, w, color) => flat(ribbon([[hx - 30, hy + 12 + dy * 0.4], [300, 150 + dy], [170, 212 + dy * 1.2], [40, 252 + dy * 1.4]], w, 4), color);
  return svg(520, 320, [
    layer('p0', [tail(-26, 40, C.goldPale), tail(24, 34, C.coral)]),
    layer('s1', [tail(0, 52, C.amber)]),
    layer('t', [tail(-2, 18, C.goldPale)]),
    piece(star(hx, hy, 78, 38, 5, 0.3, -70), C.mustard, { f: 'p1' }),
    layer('t', [flat(star(hx - 4, hy - 2, 40, 19, 5, 0.3, -70), C.goldPale)]),
  ]);
}

// ---- clouds ----------------------------------------------------------------------
const CUMULUS = [[110, 176, 64], [190, 124, 78], [290, 108, 92], [380, 150, 70], [430, 184, 46], [70, 196, 40]];
// soft scalloped underside, so the cloud never looks cut off flat
const BELLY = [[100, 212, 30], [170, 220, 34], [250, 222, 36], [330, 220, 34], [400, 210, 30]];
function cloud() {
  const base = [...puffs(CUMULUS, C.stonePale), ...puffs(BELLY, C.stonePale), flat(blob([[54, 222], [64, 160], [436, 160], [454, 222]], 0.6), C.stonePale)];
  const top = [...puffs(CUMULUS.map(([x, y, r]) => [x - 4, y - 10, r * 0.92]), C.white), ...puffs(BELLY.map(([x, y, r]) => [x - 2, y - 12, r * 0.92]), C.white), flat(blob([[66, 206], [74, 150], [428, 150], [440, 206]], 0.6), C.white)];
  return svg(500, 290, [
    layer('p0', base),
    layer('p1', top),
    layer('t', rims(CUMULUS.slice(1, 4).map(([x, y, r]) => [x - 4, y - 10, r * 0.92]), C.cream)),
  ]);
}

// long, low cloud bank: a flat capsule with a few low bumps on top (bump r <= 1.25 h)
const bank = (x0, x1, yb, h, bumps, color) => [
  flat(rrect(x0, yb - h, x1 - x0, h, h / 2), color),
  ...bumps.map(([t, r]) => flat(ellipsePath(x0 + (x1 - x0) * t, yb - h * 0.5 - r * 0.35, r, r * 0.75), color)),
];
function cloudWisp() {
  const back = [[0.3, 40], [0.56, 50], [0.78, 34]], front = [[0.2, 42], [0.42, 60], [0.66, 46], [0.84, 30]];
  return svg(660, 250, [
    layer('p0', bank(234, 634, 124, 42, back, C.stonePale)),
    layer('p2', bank(228, 622, 114, 38, back.map(([t, r]) => [t, r * 0.92]), C.cream)),
    layer('p0', bank(30, 500, 206, 50, front, C.stonePale)),
    layer('p1', bank(36, 488, 194, 44, front.map(([t, r]) => [t, r * 0.92]), C.white)),
  ]);
}

// heavy storm cloud dropping rain
const STORM = [[110, 150, 62], [190, 104, 76], [290, 92, 86], [376, 130, 68], [424, 166, 44], [66, 172, 40]];
const stormBody = () => {
  const base = [...puffs(STORM, C.smoke), flat(blob([[44, 212], [56, 140], [444, 140], [460, 212]], 0.6), C.smoke)];
  const top = [...puffs(STORM.map(([x, y, r]) => [x - 2, y - 12, r * 0.86]), C.slate), flat(blob([[68, 190], [80, 130], [422, 130], [436, 190]], 0.6), C.slate)];
  const hi = rims(STORM.slice(0, 4).map(([x, y, r]) => [x - 2, y - 12, r * 0.86]), C.sky);
  return [layer('p0', base), layer('p1', top), layer('t', hi, { op: 0.8 })];
};
function cloudRain() {
  const drops = [[110, 270, 0.5], [190, 304, 0.44], [262, 264, 0.52], [340, 306, 0.46], [410, 262, 0.42]];
  return svg(500, 360, [
    layer('s2', drops.map(([x, y, s]) => flat(drop(x, y, s), C.slate))),
    layer('t', drops.map(([x, y, s]) => flat(ellipsePath(x - 6 * s / 0.4, y + 2, 4, 6), C.tealPale))),
    ...stormBody(),
  ]);
}

// storm cloud with a bolt striking out from under it
function cloudStorm() {
  return svg(500, 470, [
    ...boltParts(0.8, 140, 112),
    ...stormBody(),
  ]);
}

// ---- rainbow -----------------------------------------------------------------------
function rainbow() {
  const cx = 320, cy = 300, bands = [C.red, C.coral, C.mustard, C.leaf, C.teal, C.slate, C.plum];
  const R0 = 262, bw = 26;
  const pieces = bands.map((c, i) => piece(arcBand(cx, cy, R0 - i * bw, R0 - (i + 1) * bw + 0.5), c, { f: i === 0 ? 'p0' : i % 2 ? 'p1' : 'p2' }));
  // a round little cloud hiding each foot of the bow (s = -1 left, 1 right)
  const endCloud = (x, s) => {
    const b = [[x - 58 * s, 300, 36], [x - 6 * s, 280, 50], [x + 46 * s, 296, 40], [x + 82 * s, 314, 26],
      [x - 74 * s, 324, 26], [x - 30 * s, 332, 32], [x + 18 * s, 334, 32], [x + 60 * s, 326, 28]];
    return [layer('s1', [...puffs(b, C.stonePale), flat(ellipsePath(x, 314, 86, 30), C.stonePale)]),
      layer('s2', [...puffs(b.map(([a, y, r]) => [a - 2, y - 8, r * 0.88]), C.white), flat(ellipsePath(x - 2, 306, 80, 26), C.white)])];
  };
  return svg(640, 400, [...pieces, ...endCloud(112, 1), ...endCloud(528, -1)]);
}

// ---- snow, rain, wind, lightning --------------------------------------------------
// One snowflake as stroke paths + dots, in three designs:
//   'branch' arms with two pairs of side branches;  'fern' arms with a V near the tip and short
//   spikes between the arms;  'dot' plain arms with one small branch pair and round dots at the tips.
function flake(cx, cy, L, design = 'branch') {
  let d = '';
  const dots = [];
  const seg = (p, q) => { d += ` M ${r1(p[0])} ${r1(p[1])} L ${r1(q[0])} ${r1(q[1])}`; };
  for (let i = 0; i < 6; i++) {
    const a = i * 60 - 90, tip = at(cx, cy, L, a);
    seg([cx, cy], tip);
    const branches = design === 'branch' ? [[0.5, 0.31, 50], [0.78, 0.21, 50]] : design === 'fern' ? [[0.6, 0.34, 40]] : [[0.55, 0.24, 60]];
    for (const [t, len, ang] of branches) {
      const bp = at(cx, cy, L * t, a);
      for (const sg of [-1, 1]) seg(bp, at(bp[0], bp[1], L * len, a + sg * ang));
    }
    if (design === 'fern') seg(at(cx, cy, L * 0.2, a + 30), at(cx, cy, L * 0.46, a + 30));
    if (design === 'dot') dots.push([...tip, L * 0.11]);
  }
  return { d, dots, cx, cy, L, design };
}
// draw flakes in three tiers: dark cut edge, blue body, white line on top
function flakes(list, extraDots = []) {
  const W = (f, k, min) => Math.max(min, f.L * k);
  const core = (f, k) => (f.design === 'fern' ? poly(Array.from({ length: 6 }, (_, i) => at(f.cx, f.cy, f.L * k * 1.15, i * 60 - 60))) : ellipsePath(f.cx, f.cy, f.L * k));
  return [
    layer('p0', [...list.flatMap((f) => [flatStrip(f.d, C.slate, W(f, 0.17, 9)), flat(core(f, 0.3), C.slate), ...f.dots.map(([x, y, r]) => flat(ellipsePath(x, y, r + W(f, 0.06, 3)), C.slate))]),
      ...extraDots.map(([x, y, r]) => flat(ellipsePath(x, y, r + 3), C.slate))]),
    layer('p1', [...list.flatMap((f) => [flatStrip(f.d, C.sky, W(f, 0.1, 5.5)), flat(core(f, 0.25), C.sky), ...f.dots.map(([x, y, r]) => flat(ellipsePath(x, y, r), C.sky))]),
      ...extraDots.map(([x, y, r]) => flat(ellipsePath(x, y, r), C.sky))]),
    layer('t', [...list.flatMap((f) => [flatStrip(f.d, C.white, W(f, 0.04, 2.6)), flat(ellipsePath(f.cx, f.cy, f.L * 0.12), C.white), ...f.dots.map(([x, y, r]) => flat(ellipsePath(x - r * 0.2, y - r * 0.2, r * 0.45), C.white))]),
      ...extraDots.map(([x, y, r]) => flat(ellipsePath(x - r * 0.2, y - r * 0.2, r * 0.45), C.white))]),
  ];
}
const snowflake = () => svg(380, 380, flakes([flake(190, 186, 150, 'branch')]));
const snowflake2 = () => svg(380, 380, flakes([flake(190, 186, 150, 'fern')]));
const snowflake3 = () => svg(380, 380, flakes([flake(190, 186, 140, 'dot')]));
// a few flakes of different sizes and designs, plus loose snow dots
function snowfall() {
  return svg(440, 360, flakes(
    [flake(120, 120, 82, 'branch'), flake(320, 100, 56, 'dot'), flake(270, 250, 66, 'fern'), flake(88, 270, 40, 'dot')],
    [[220, 52, 9], [390, 200, 8], [180, 190, 10], [400, 310, 7], [30, 160, 7], [190, 318, 8]],
  ));
}

function raindrop() {
  const cx = 110, cy = 170;
  return svg(220, 300, [
    piece(drop(cx, cy, 2.2), C.slate, { f: 'p0' }),
    piece(drop(cx + 6, cy + 8, 1.7), C.sky, { f: 's1', op: 0.8 }),
    layer('t', [flat(ribbon([[cx - 44, cy + 46], [cx - 52, cy + 10], [cx - 34, cy - 40]], 16, 8), C.white)], { op: 0.9 }),
    layer('t', [flat(ellipsePath(cx - 30, cy + 74, 9), C.white)], { op: 0.9 }),
  ]);
}

// slanting shower of drops
function rain() {
  const R = [[60, 80, 0.62], [160, 54, 0.5], [262, 96, 0.66], [110, 190, 0.56], [214, 214, 0.48], [314, 196, 0.58], [60, 290, 0.4], [170, 290, 0.44], [280, 290, 0.38]];
  return svg(360, 350, [
    layer('s1', R.map(([x, y, s]) => flat(drop(x, y, s), C.slate)), { rot: 14, at: [180, 160] }),
    layer('t', R.map(([x, y, s]) => flat(drop(x + 3 * s, y + 6 * s, s * 0.62), C.sky)), { rot: 14, at: [180, 160] }),
    layer('t', R.map(([x, y, s]) => flat(ellipsePath(x - 16 * s, y + 8 * s, 6 * s, 9 * s), C.white)), { rot: 14, at: [180, 160] }),
  ]);
}

// like kit ribbon(), but the width follows w(t), t = 0..1 along the line
function ribbonW(pts, w) {
  const smooth = [];
  const n = pts.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
    for (let s = 0; s < 8; s++) {
      const t = s / 8, t2 = t * t, t3 = t2 * t;
      smooth.push([0, 1].map((a) => 0.5 * (2 * p1[a] + (-p0[a] + p2[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t2 + (-p0[a] + 3 * p1[a] - 3 * p2[a] + p3[a]) * t3)));
    }
  }
  smooth.push(pts[n - 1]);
  const Lp = [], Rp = [];
  smooth.forEach((p, i) => {
    const a = smooth[Math.max(0, i - 1)], b = smooth[Math.min(smooth.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    const hw = w(i / (smooth.length - 1)) / 2;
    Lp.push([p[0] - (dy / l) * hw, p[1] + (dx / l) * hw]);
    Rp.push([p[0] + (dy / l) * hw, p[1] - (dx / l) * hw]);
  });
  return poly([...Lp, ...Rp.reverse()]);
}
// a gust line: thin at the tail, fullest before the curl, tapering into the curl's centre
const gust = (pts, max, tip, color) => {
  const prof = (t) => (t < 0.35 ? tip + (max - tip) * Math.sin((t / 0.35) * Math.PI / 2) : tip + (max - tip) * Math.cos(((t - 0.35) / 0.65) * Math.PI / 2));
  const end = pts[pts.length - 1], start = pts[0];
  return [flat(ribbonW(pts, prof), color), flat(ellipsePath(end[0], end[1], tip / 2), color), flat(ellipsePath(start[0], start[1], tip / 2), color)];
};
function wind() {
  const curl = (x0, x1, cyy, r0, turns, wave) => {
    const pts = [];
    for (let i = 0; i <= 6; i++) { const t = i / 6; pts.push([x0 + (x1 - x0) * t, cyy + r0 + Math.sin(t * Math.PI * 1.5) * wave]); }
    const steps = Math.round(turns * 14);
    for (let i = 1; i <= steps; i++) { const t = i / steps, a = 90 - t * turns * 360, r = r0 * (1 - 0.62 * t); pts.push(at(x1, cyy, r, a)); }
    return pts;
  };
  const a = curl(30, 360, 92, 54, 1.15, 10), b = curl(120, 400, 192, 34, 1.1, 8);
  return svg(520, 270, [
    layer('p0', gust(a, 40, 12, C.slate)),
    layer('s1', gust(a, 26, 6, C.sky)),
    layer('t', [flat(ribbonW(a.slice(3, 10), (t) => 4 + 7 * Math.sin(t * Math.PI)), C.white)], { op: 0.9 }),
    layer('p1', gust(b, 30, 10, C.teal)),
    layer('s2', gust(b, 18, 5, C.tealPale)),
    layer('t', [flat(ribbonW(b.slice(3, 10), (t) => 3 + 6 * Math.sin(t * Math.PI)), C.white)], { op: 0.9 }),
    layer('s1', [flatStrip('M 436 60 Q 466 48 500 60', C.sky, 14), flatStrip('M 22 214 Q 54 202 86 214', C.tealPale, 14)]),
  ]);
}

// the bolt, scaled by k and moved by (dx, dy) from its 260x420 home canvas
function boltParts(k = 1, dx = 0, dy = 0) {
  const m = (pts) => pts.map(([x, y]) => [dx + x * k, dy + y * k]);
  const bolt = [[86, 18], [222, 18], [164, 152], [232, 146], [64, 406], [114, 230], [36, 240]];
  const c = [130, 190];
  const mid = bolt.map(([x, y]) => [c[0] + (x - c[0]) * 0.84, c[1] + (y - c[1]) * 0.9]);
  const inner = bolt.map(([x, y]) => [c[0] + (x - c[0]) * 0.62 - 6, c[1] + (y - c[1]) * 0.8 - 4]);
  return [
    piece(blob(m(bolt), 0.12), C.amber, { f: 'p0' }),
    piece(blob(m(mid), 0.12), C.mustard, { f: 'p1' }),
    layer('t', [flat(blob(m(inner), 0.12), C.goldPale)], { op: 0.95 }),
  ];
}
const lightning = () => svg(260, 450, boltParts());

export const files = {
  'el-sun': () => sun(true),
  'el-sun-plain': () => sun(false),
  'el-sun-sleepy': sunSleepy,
  'el-sun-set': sunSet,
  'el-moon': moon,
  'el-moon-crescent': moonCrescent,
  'el-star': () => starBig(true),
  'el-star-plain': () => starBig(false),
  'el-twinkle': twinkle,
  'el-stars': stars,
  'el-star-shooting': starShooting,
  'el-cloud': cloud,
  'el-cloud-wisp': cloudWisp,
  'el-cloud-rain': cloudRain,
  'el-cloud-storm': cloudStorm,
  'el-rainbow': rainbow,
  'el-snowflake': snowflake,
  'el-snowflake-2': snowflake2,
  'el-snowflake-3': snowflake3,
  'el-snowfall': snowfall,
  'el-raindrop': raindrop,
  'el-rain': rain,
  'el-wind': wind,
  'el-lightning': lightning,
};
