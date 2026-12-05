// 坚定的锡兵 — everything the four tin-soldier places need, seen at TOY height (the tin soldier is
// about 570 world units tall, so a toy block is ~250 and a real book is ~2000).
//  - toy room at night: wallpaper, the big moonlit window and its sill, the table, the paper
//    castle with its looking-glass lake, wax swans and little paper trees, the snuff box, the box of
//    tin soldiers, blocks, ball, drum, spinning top, and giant things (lamp, books, pencil).
//  - the gutter after rain: kerb, drain mouth, stream, giant cobbles, the newspaper boat, a leaf,
//    a matchstick, a lamp-post foot and a pair of boots far off.
//  - inside the fish: soft walls, rib arches, the spine, swallowed odds and ends, gill light.
//  - the fireplace: the tiled surround and mantel, grate, fire, sparks, clock, figurines, rug, tools.
// Shapes and colours only; the style file decides the look. Drawn at world size.
//   node tools/elements.mjs toys [--style name]
import { C, blob, poly, rrect, ellipsePath, piece, flat, layer, ribbon, svg, rng } from '../kit.mjs';

const r1 = (v) => Math.round(v * 10) / 10;
const TAU = Math.PI * 2;

// ---- colours that are not in C ----------------------------------------------------------------
// the toy room at night
const N = {
  wall: '#454a7a', wallLo: '#3a3e69', pat: '#565c91', patHi: '#6a71a6', wains: '#383c64', wainsIn: '#41466f', rail: '#5b6196',
  glass: '#243056', glassHi: '#33427a', glassLo: '#1c2546', roofs: '#1a2140', roofsHi: '#262f55',
  frame: '#e9e4d6', frameLo: '#bdb8b0', moon: '#f6efc9', moonGlow: '#cfd8f2', beam: '#dfe6fb',
  curtain: '#5a4f8a', curtainLo: '#463d72', curtainHi: '#6e63a0',
};
const WOOD = '#b98353', WOOD_HI = '#cd9866', WOOD_LO = '#94643e', WOOD_EDGE = '#734a2d', WOOD_DARK = '#4e3221';
// the paper castle
const K = { wall: '#f7ecd9', wallLo: '#ead7bd', pink: '#f1c9c0', pinkLo: '#e0aaa2', roof: '#7d93cf', roofLo: '#5f74b4', roofHi: '#a3b4e2', door: '#6e3f5c', doorLo: '#56304a', lit: '#ffd77a' };
// the tin soldiers (match the soldier's sheet)
const S = { coat: '#e04b35', coatLo: '#b8352a', shako: '#25305a', trouser: '#2f4f96', belt: '#fbf6ee', gold: '#d9a33e', skin: '#f6d5bb', cheek: '#ec7a66', tin: '#b9bcc6' };
// the snuff box (match the goblin's sheet)
const SNUFF = { shell: '#7b4a2b', shellLo: '#5d3620', spot: '#a2683a', spotDeep: '#4b2a18', velvet: '#b3302a', rim: '#ddab45', rimLo: '#b48530' };
const SWAN = '#fbf8f0', SWAN_LO = '#e6e1d6', BEAK = '#ec8a3c';
const BRASS = '#b18a43', BRASS_HI = '#d0ad62', BRASS_LO = '#87652d';

// ---- helpers ----------------------------------------------------------------------------------
function mix(a, b, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
const circles = (pts, color) => pts.map(([x, y, r]) => flat(ellipsePath(x, y, r), color));
const halo = (cx, cy, rx, ry, color, n = 7, op = 0.12) =>
  Array.from({ length: n }, (_, i) => { const k = 1 - i / (n + 1.5); return flat(ellipsePath(cx, cy, rx * k, ry * k), color, { op }); });
const ring = (cx, cy, rx, ry, w) => { const a = rx - w, b = ry - w; return ellipsePath(cx, cy, rx, ry) + ` M ${r1(cx - a)} ${r1(cy)} A ${r1(a)} ${r1(b)} 0 1 1 ${r1(cx + a)} ${r1(cy)} A ${r1(a)} ${r1(b)} 0 1 1 ${r1(cx - a)} ${r1(cy)} Z`; };
const archPath = (x, y, w, h) => { const r = w / 2; return `M ${r1(x)} ${r1(y + h)} V ${r1(y + r)} A ${r1(r)} ${r1(r)} 0 0 1 ${r1(x + w)} ${r1(y + r)} V ${r1(y + h)} Z`; };
const star = (cx, cy, R, r, n = 5, rot = -Math.PI / 2) => poly(Array.from({ length: n * 2 }, (_, i) => { const a = rot + (i / (n * 2)) * TAU, k = i % 2 ? r : R; return [cx + Math.cos(a) * k, cy + Math.sin(a) * k]; }));
const star4 = (cx, cy, r) => star(cx, cy, r, r * 0.3, 4);
const heart = (cx, cy, s) => `M ${r1(cx)} ${r1(cy + s * 0.85)} C ${r1(cx - s * 1.25)} ${r1(cy + s * 0.05)} ${r1(cx - s * 0.85)} ${r1(cy - s * 0.95)} ${r1(cx)} ${r1(cy - s * 0.35)} C ${r1(cx + s * 0.85)} ${r1(cy - s * 0.95)} ${r1(cx + s * 1.25)} ${r1(cy + s * 0.05)} ${r1(cx)} ${r1(cy + s * 0.85)} Z`;
const moonC = (cx, cy, r, bg) => [flat(ellipsePath(cx, cy, r), C.goldPale), flat(ellipsePath(cx + r * 0.42, cy - r * 0.22, r * 0.86), bg)];
const glowEl = (w, h, color, n, op) => () => svg(w, h, [layer('t', halo(w / 2, h / 2, w / 2 - 4, h / 2 - 4, color, n, op))]);
// a bumpy band (moss, grass, foam): bumps of radius ~r along a line from x0 to x1 at y
const bumps = (x0, x1, y, r, R, up = 1) => {
  const pts = [[x0, y + r * 0.6]];
  for (let x = x0; x <= x1; x += r * 1.2) pts.push([x, y - up * r * (0.5 + R() * 0.6)]);
  pts.push([x1, y + r * 0.6]);
  return blob(pts, 0.9);
};

// =================================================================================================
// THE TOY ROOM AT NIGHT
// =================================================================================================

// Wallpaper (2400 x 2000): big sprigs and stripes (at toy height a motif is the size of a toy),
// a dado rail and panelled wainscot. Copies side by side join. `warm` is the same paper lit by fire.
const roomWall = (warm) => () => {
  const W = 2400, H = 2000, RAIL = 1250;
  const P = warm
    ? { wall: '#c9806a', pat: '#d6927a', patHi: '#e6ad8c', wains: '#8a4c45', wainsIn: '#9a5850', rail: '#e2a77f', sprig: '#efc08f', leaf: '#b48b63' }
    : { wall: N.wall, pat: N.pat, patHi: N.patHi, wains: N.wains, wainsIn: N.wainsIn, rail: N.rail, sprig: '#8189c0', leaf: '#5f6b9c' };
  const stripes = [], sprigs = [], leaves = [], panels = [], panelsIn = [];
  for (let x = 0; x < W; x += 300) stripes.push(flat(rrect(x + 120, -20, 60, RAIL + 20, 0), P.pat));
  for (let x = 0; x < W; x += 300) for (let y = 180, j = 0; y < RAIL - 80; y += 340, j++) {
    const cx = x + (j % 2 ? 0 : 150) + 0, cy = y;
    leaves.push(flat(blob([[cx, cy + 40], [cx - 52, cy + 10], [cx - 74, cy - 30], [cx - 30, cy - 10]], 0.9), P.leaf), flat(blob([[cx, cy + 40], [cx + 52, cy + 10], [cx + 74, cy - 30], [cx + 30, cy - 10]], 0.9), P.leaf));
    sprigs.push(...[0, 1, 2, 3, 4].map((i) => { const a = (i / 5) * TAU - Math.PI / 2; return flat(ellipsePath(cx + Math.cos(a) * 22, cy - 26 + Math.sin(a) * 22, 17), P.sprig); }), flat(ellipsePath(cx, cy - 26, 13), P.patHi));
  }
  for (let x = 0; x < W; x += 600) { panels.push(flat(rrect(x + 60, RAIL + 110, 480, H - RAIL - 160, 22), P.wainsIn)); panelsIn.push(flat(rrect(x + 96, RAIL + 146, 408, H - RAIL - 232, 16), P.wains)); }
  return svg(W, H, [
    piece(`M 0 0 H ${W} V ${H} H 0 Z`, P.wall, { f: 'p0' }),
    layer('t', stripes, { op: 0.7 }),
    layer('t', leaves, { op: 0.75 }),
    layer('t', sprigs, { op: 0.8 }),
    piece(rrect(-30, RAIL, W + 60, H - RAIL + 30, 0), P.wains, { f: 'p1' }),
    layer('s1', panels),
    layer('t', panelsIn),
    piece(rrect(-30, RAIL - 30, W + 60, 56, 12), P.rail, { f: 's1' }),
  ]);
};

// The lower part of the huge window (1900 x 1700): two casements of big panes, a night sky with a
// full moon, the roofs and chimneys across the street. The sill is its own element.
function toyWindow() {
  const W = 1900, H = 1700, F = 70, ox = F, oy = 0, ow = W - 2 * F, oh = H - 40;
  const open = rrect(ox, oy - 40, ow, oh + 40, 0);
  const R = rng(17), sky = [];
  sky.push(flat(open, N.glass));
  sky.push(flat(rrect(ox, oy + oh * 0.45, ow, oh * 0.6, 0), mix(N.glass, N.glassHi, 0.5)));
  sky.push(flat(rrect(ox, oy + oh * 0.68, ow, oh * 0.4, 0), N.glassHi));
  const mx = ox + ow * 0.66, my = oy + oh * 0.28, mr = 150;
  sky.push(...halo(mx, my, 520, 520, N.moonGlow, 7, 0.07));
  for (let i = 0; i < 22; i++) { const x = ox + 30 + R() * (ow - 60), y = oy + 40 + R() * (oh * 0.5); if (Math.hypot(x - mx, y - my) < 260) continue; sky.push(flat(i % 3 ? ellipsePath(x, y, 4 + R() * 4) : star4(x, y, 12 + R() * 10), i % 2 ? C.goldPale : C.white)); }
  sky.push(flat(ellipsePath(mx, my, mr), N.moon));
  sky.push(...circles([[mx - 50, my - 30, 26], [mx + 40, my + 40, 34], [mx + 60, my - 60, 16]], '#e9dfb4'));
  // roofs across the street
  const base = oy + oh, roofs = [];
  const houses = [[-20, 380, 1060, 'g'], [340, 300, 900, 'f'], [620, 420, 1000, 'g'], [1000, 360, 1120, 'f'], [1330, 460, 980, 'g'], [1700, 300, 1080, 'f']];
  for (const [x, w, top, kind] of houses) {
    const y = base - (oh - (top - 380)) * 0.35;
    if (kind === 'g') roofs.push(flat(poly([[x, base + 10], [x, y], [x + w / 2, y - w * 0.42], [x + w, y], [x + w, base + 10]]), N.roofs));
    else roofs.push(flat(poly([[x, base + 10], [x, y - 40], [x + w, y - 40], [x + w, base + 10]]), N.roofs));
    roofs.push(flat(rrect(x + w * 0.66, y - w * 0.5, 50, 140, 4), N.roofs));
  }
  const lights = [];
  for (const [x, w, top] of houses) { const y = base - (oh - (top - 380)) * 0.35; for (let k = 0; k < 2; k++) if (R() < 0.7) lights.push(flat(rrect(x + w * (0.22 + k * 0.36), y + 60 + R() * 30, 46, 64, 6), R() < 0.5 ? C.amber : C.goldPale)); }
  const bars = [], bw = 46;
  bars.push(flat(rrect(W / 2 - 40, -40, 80, H, 6), N.frame));
  bars.push(flat(rrect(ox + ow * 0.25 - bw / 2, -40, bw, oh + 40, 4), N.frame), flat(rrect(ox + ow * 0.75 - bw / 2, -40, bw, oh + 40, 4), N.frame));
  bars.push(flat(rrect(ox, oy + oh * 0.36, ow, bw, 4), N.frame));
  const shine = [flat(ribbon([[ox + ow * 0.06, oy + oh * 0.9], [ox + ow * 0.2, oy + oh * 0.5]], 40), '#ffffff'), flat(ribbon([[ox + ow * 0.56, oy + oh * 0.95], [ox + ow * 0.7, oy + oh * 0.6]], 24), '#ffffff')];
  return svg(W, H, [
    piece(rrect(0, -60, W, H + 60, 0), N.frame, { f: 'p1' }),
    piece(rrect(F * 0.5, -60, W - F, H + 20, 0), N.frameLo, { f: 's1' }),
    `<defs><clipPath id="twin"><path d="${open}"/></clipPath></defs><g clip-path="url(#twin)">`,
    layer('t', sky),
    layer('t', roofs),
    layer('t', lights, { op: 0.9 }),
    layer('t', shine, { op: 0.1 }),
    layer('s2', bars),
    '</g>',
    layer('t', [flat(rrect(W / 2 - 14, oy + oh * 0.55, 28, 120, 10), BRASS_HI), flat(ellipsePath(W / 2, oy + oh * 0.55, 22), BRASS)]),
  ]);
}
// the window sill (2400 x 640): a painted ledge with a rounded nose, its top surface at y 40, and the
// panelled wall below it down to the table
function toySill() {
  const panels = [], inner = [];
  for (let x = 40; x < 2400; x += 470) { panels.push(flat(rrect(x, 230, 400, 300, 18), N.wainsIn)); inner.push(flat(rrect(x + 30, 260, 340, 240, 12), N.wains)); }
  return svg(2400, 640, [
    piece(rrect(30, 100, 2340, 560, 0), N.wains, { f: 'p0' }),
    layer('s1', panels),
    layer('t', inner),
    piece(rrect(40, 60, 2320, 120, 4), N.frameLo, { f: 'p1' }),
    layer('t', [flat(rrect(40, 150, 2320, 30, 4), '#8f8a96')], { op: 0.5 }),
    piece(rrect(0, 20, 2400, 70, 22), N.frame, { f: 'p2' }),
    layer('t', [flat(rrect(20, 26, 2360, 10, 5), '#ffffff')], { op: 0.5 }),
  ]);
}
// a heavy night curtain (620 x 2100), hung from the top
function toyCurtain() {
  const folds = [], hi = [];
  for (let i = 0; i < 5; i++) { const x = 60 + i * 120; folds.push(flat(ribbon([[x, 0], [x + 8, 900], [x - 6, 1500], [x + 10, 2080]], 46, 60), N.curtainLo)); hi.push(flat(ribbon([[x + 52, 0], [x + 60, 900], [x + 48, 1500], [x + 62, 2080]], 16, 22), N.curtainHi)); }
  return svg(620, 2100, [
    piece(blob([[0, 0], [620, 0], [600, 700], [560, 1400], [600, 2090], [300, 2070], [10, 2090], [40, 1400], [10, 700]], 0.4), N.curtain, { f: 'p1' }),
    layer('t', folds, { op: 0.8 }),
    layer('t', hi, { op: 0.6 }),
    piece(blob([[0, 1000], [620, 960], [600, 1060], [20, 1100]], 0.8), C.gold, { f: 's1' }),
    layer('t', [flat(ellipsePath(300, 1040, 60, 50), C.goldPale), flat(ribbon([[300, 1080], [290, 1220], [306, 1300]], 22, 34), C.gold)]),
  ]);
}
// a shaft of moonlight from the window down onto the table (1400 x 1800)
function moonbeam() {
  const shafts = [];
  for (let i = 0; i < 4; i++) { const k = i * 0.06; shafts.push(flat(poly([[900 + i * 30, 0], [1380 - i * 30, 0], [700 - i * 20, 1800], [-10 + i * 60, 1800]]), N.beam, { op: 0.1 + k * 0.3 })); }
  return svg(1400, 1800, [layer('t', shafts)]);
}
// the tabletop (4400 x 600): its surface from y 0 to 270 (feet stand near y 120), the front edge,
// then the apron in shadow. One long piece, so there is no seam.
function toyTable() {
  const W = 4400, R = rng(5), grain = [];
  for (let i = 0; i < 46; i++) { const x = R() * W, y = 14 + R() * 240, l = 160 + R() * 380; grain.push(flat(ribbon([[x, y], [x + l * 0.5, y + (R() - 0.5) * 8], [x + l, y + (R() - 0.5) * 10]], 6 + R() * 6, 3), R() < 0.5 ? WOOD_LO : WOOD_HI)); }
  const knots = [[420, 150], [1480, 90], [2050, 200], [3100, 120], [3900, 210]].map(([x, y]) => flat(ring(x, y, 34, 12, 6), WOOD_LO));
  return svg(W, 600, [
    piece(rrect(-20, 0, W + 40, 600, 0), WOOD, { f: 'p0' }),
    layer('t', [flat(rrect(-20, 0, W + 40, 70, 0), mix(WOOD, N.wall, 0.35))], { op: 0.8 }),
    layer('t', grain, { op: 0.55 }),
    layer('t', knots, { op: 0.5 }),
    piece(rrect(-20, 262, W + 40, 120, 30), WOOD_HI, { f: 'p1' }),
    layer('t', [flat(rrect(-20, 272, W + 40, 14, 7), '#e7b886')], { op: 0.6 }),
    piece(rrect(-20, 372, W + 40, 260, 0), WOOD_EDGE, { f: 'p2' }),
    layer('t', [flat(rrect(-20, 380, W + 40, 40, 0), WOOD_DARK)], { op: 0.5 }),
  ]);
}

// ---- the paper castle (1400 x 1460): the open doorway is centred at x 700, its sill at y 1430 --
function paperCastle() {
  const W = 1400, BASE = 1430;
  const cone = (cx, y, w, h) => poly([[cx - w / 2, y], [cx, y - h], [cx + w / 2, y]]);
  const tower = (x0, x1, top, roofH) => {
    const cx = (x0 + x1) / 2, w = x1 - x0;
    return [
      piece(rrect(x0, top, w, BASE - top, 4), K.wall, { f: 'p1' }),
      layer('t', [flat(rrect(x0, top, w * 0.22, BASE - top, 0), K.wallLo)], { op: 0.8 }),
      layer('t', Array.from({ length: 6 }, (_, i) => flat(rrect(x0 + 20 + (i % 2) * (w * 0.45), top + 160 + i * 150, w * 0.32, 60, 10), K.pink)), { op: 0.7 }),
      piece(rrect(x0 - 26, top - 30, w + 52, 54, 10), K.pinkLo, { f: 's1' }),
      piece(cone(cx, top - 20, w + 70, roofH), K.roof, { f: 'p2' }),
      layer('t', [flat(poly([[cx - (w + 70) / 2, top - 20], [cx, top - 20 - roofH], [cx - (w + 70) * 0.18, top - 20]]), K.roofLo)], { op: 0.8 }),
      layer('t', Array.from({ length: 5 }, (_, i) => { const t = 0.18 + i * 0.15, yy = top - 20 - roofH * (1 - t), hw = ((w + 70) / 2) * (1 - t) * 0.92; return flat(ribbon([[cx - hw, yy + 18], [cx, yy + 26], [cx + hw, yy + 18]], 10), K.roofHi); }), { op: 0.6 }),
      layer('t', [flat(rrect(cx - 5, top - 20 - roofH - 90, 10, 96, 4), C.woodDeep), flat(blob([[cx + 4, top - 20 - roofH - 88], [cx + 90, top - 20 - roofH - 74], [cx + 64, top - 20 - roofH - 58], [cx + 92, top - 20 - roofH - 40], [cx + 4, top - 20 - roofH - 44]], 0.5), C.red), flat(ellipsePath(cx, top - 20 - roofH - 92, 12), C.gold)]),
      layer('s2', [flat(archPath(cx - 44, top + 120, 88, 170), K.door), flat(archPath(cx - 44, top + 430, 88, 170), K.door)]),
      layer('t', [flat(archPath(cx - 32, top + 134, 64, 150), K.lit), flat(archPath(cx - 32, top + 444, 64, 150), K.lit), flat(rrect(cx - 4, top + 134, 8, 150, 3), K.door), flat(rrect(cx - 4, top + 444, 8, 150, 3), K.door)]),
    ];
  };
  const keep = [260, 1140], KT = 560, merlons = [];
  for (let x = keep[0] - 10; x < keep[1]; x += 110) merlons.push(flat(rrect(x, KT - 70, 70, 90, 6), K.wall));
  const D = { x: 700, w: 400, h: 690 };
  const bricks = [];
  for (let row = 0; row < 7; row++) for (let i = 0; i < 6; i++) {
    const x = keep[0] + 30 + i * 150 + (row % 2) * 70, y = KT + 90 + row * 110;
    if (x > D.x - D.w / 2 - 120 && x < D.x + D.w / 2 + 20 && y > BASE - D.h - 60) continue;
    if (x + 80 > keep[1]) continue;
    bricks.push(flat(rrect(x, y, 80, 40, 8), K.pink));
  }
  return svg(W, 1460, [
    // the middle gatehouse turret behind
    piece(rrect(560, 300, 280, 300, 4), K.pink, { f: 'p1' }),
    piece(cone(700, 312, 360, 300), K.roof, { f: 'p3' }),
    layer('t', [flat(poly([[520, 312], [700, 12], [610, 312]]), K.roofLo)], { op: 0.8 }),
    layer('t', [flat(rrect(695, -78, 10, 96, 4), C.woodDeep), flat(blob([[704, -76], [800, -60], [770, -44], [800, -26], [704, -30]], 0.5), C.mustard), flat(ellipsePath(700, -80, 12), C.gold)], { transform: 'translate(0 90)' }),
    layer('s2', [flat(ellipsePath(700, 430, 56), K.door)]),
    layer('t', [flat(ellipsePath(700, 430, 42), K.lit), flat(rrect(696, 388, 8, 84, 3), K.door), flat(rrect(658, 426, 84, 8, 3), K.door)]),
    // the keep
    layer('p2', merlons),
    piece(rrect(keep[0], KT, keep[1] - keep[0], BASE - KT, 4), K.wall, { f: 'p2' }),
    layer('t', bricks, { op: 0.7 }),
    layer('t', [flat(rrect(keep[0], KT, keep[1] - keep[0], 20, 0), C.goldPale)], { op: 0.8 }),
    layer('s1', [flat(archPath(400, 640, 110, 200), K.door), flat(archPath(890, 640, 110, 200), K.door)]),
    layer('t', [flat(archPath(414, 654, 82, 176), K.lit), flat(archPath(904, 654, 82, 176), K.lit), flat(rrect(451, 654, 8, 176, 3), K.door), flat(rrect(941, 654, 8, 176, 3), K.door)]),
    layer('t', [flat(heart(700, 690, 46), C.red)]),
    // the doorway: an arch of pink stones round a dark opening, the two leaves folded back
    piece(archPath(D.x - D.w / 2 - 50, BASE - D.h - 50, D.w + 100, D.h + 50), K.pinkLo, { f: 's1' }),
    layer('t', Array.from({ length: 9 }, (_, i) => { const a = Math.PI + (i / 8) * Math.PI, r = D.w / 2 + 25; return flat(ellipsePath(D.x + Math.cos(a) * r, BASE - D.h + D.w / 2 + Math.sin(a) * r, 22, 22), K.pink); })),
    piece(archPath(D.x - D.w / 2, BASE - D.h, D.w, D.h), K.door, { f: 'p0' }),
    layer('t', [flat(archPath(D.x - D.w / 2 + 40, BASE - D.h + 60, D.w - 80, D.h - 60), K.doorLo)], { op: 0.7 }),
    layer('t', [...halo(D.x, BASE - D.h * 0.45, D.w * 0.4, D.h * 0.4, '#b5708a', 5, 0.12)]),
    piece(poly([[D.x - D.w / 2, BASE - D.h + 160], [D.x - D.w / 2 - 70, BASE - D.h + 200], [D.x - D.w / 2 - 70, BASE], [D.x - D.w / 2, BASE]]), K.roof, { f: 's2' }),
    piece(poly([[D.x + D.w / 2, BASE - D.h + 160], [D.x + D.w / 2 + 70, BASE - D.h + 200], [D.x + D.w / 2 + 70, BASE], [D.x + D.w / 2, BASE]]), K.roof, { f: 's2' }),
    // the two round towers
    ...tower(40, 330, 330, 340),
    ...tower(1070, 1360, 330, 340),
    // a step and a strip of gold paper along the foot
    piece(rrect(-10, BASE - 14, W + 20, 44, 10), K.pinkLo, { f: 's1' }),
    piece(rrect(D.x - D.w / 2 - 40, BASE - 8, D.w + 80, 36, 8), K.wall, { f: 's2' }),
  ]);
}
// a looking-glass lake (1000 x 300): a round mirror lying on the table, edged with moss
function mirrorLake() {
  const R = rng(23), cx = 500, cy = 150;
  return svg(1000, 300, [
    piece(bumps(10, 990, 150, 34, R), C.mossDeep, { f: 'p0', transform: 'translate(0 40)' }),
    piece(ellipsePath(cx, cy + 10, 470, 120), C.mossDeep, { f: 'p1' }),
    layer('t', Array.from({ length: 34 }, (_, i) => { const a = (i / 34) * TAU, x = cx + Math.cos(a) * 455, y = cy + 10 + Math.sin(a) * 112; return flat(ellipsePath(x, y, 34 + R() * 20, 20 + R() * 12), i % 3 ? C.moss : C.leaf); })),
    piece(ellipsePath(cx, cy + 4, 390, 86), '#c9ced6', { f: 's1' }),
    piece(ellipsePath(cx, cy + 4, 370, 76), '#9fb4d6', { f: 't' }),
    layer('t', [flat(ellipsePath(cx, cy + 4, 370, 76), '#7f96c6'), flat(ellipsePath(cx + 30, cy + 14, 330, 56), '#b8c8e6'), flat(ribbon([[cx - 250, cy + 10], [cx - 80, cy - 26]], 16, 6), '#ffffff'), flat(ribbon([[cx + 60, cy + 34], [cx + 230, cy + 6]], 10, 4), '#ffffff'), flat(ellipsePath(cx + 150, cy - 10, 40, 12), N.moon)], { op: 0.9 }),
    layer('t', Array.from({ length: 10 }, (_, i) => { const x = 60 + i * 96 + R() * 30, y = cy + 100 + R() * 30; return flat(ellipsePath(x, y, 10, 8), i % 2 ? C.coral : C.goldPale); })),
  ]);
}
// a little paper tree on a round foot (300 x 420)
const paperTree = (kind) => () => {
  const g = kind === 'round' ? [C.moss, C.leaf, C.mossDeep] : [C.mossDeep, C.moss, '#3c5536'];
  const crown = kind === 'round'
    ? [piece(ellipsePath(150, 170, 128, 150), g[0], { f: 'p1' }), layer('t', [flat(ellipsePath(110, 130, 60, 70), g[1]), flat(ellipsePath(190, 220, 50, 46), g[1])], { op: 0.8 }), layer('t', [[100, 220], [180, 120], [150, 270], [200, 190]].map(([x, y]) => flat(ellipsePath(x, y, 14), C.coral)))]
    : [piece(poly([[30, 300], [150, 20], [270, 300]]), g[0], { f: 'p1' }), piece(poly([[50, 230], [150, 10], [250, 230]]), g[1], { f: 's1' }), layer('t', [flat(poly([[150, 10], [90, 230], [150, 230]]), g[2])], { op: 0.5 })];
  return svg(300, 420, [
    piece(rrect(138, 230, 24, 160, 8), C.woodPale, { f: 's2' }),
    ...crown,
    piece(ellipsePath(150, 392, 80, 22), C.wood, { f: 's1' }),
    layer('t', [flat(ellipsePath(150, 386, 64, 12), C.woodPale)], { op: 0.8 }),
  ]);
};
// a wax swan (220 x 180), facing right
function waxSwan() {
  return svg(220, 180, [
    piece(blob([[20, 120], [40, 86], [90, 82], [150, 100], [180, 120], [160, 150], [70, 156], [24, 146]], 0.9), SWAN, { f: 's1' }),
    piece(ribbon([[150, 110], [168, 70], [156, 36], [170, 18], [186, 26]], 22, 18), SWAN, { f: 's2' }),
    layer('t', [flat(blob([[60, 104], [110, 92], [140, 112], [100, 128]], 0.9), SWAN_LO), flat(blob([[184, 18], [212, 28], [186, 36]], 0.6), BEAK), flat(ellipsePath(176, 24, 4.5), C.ink)]),
    layer('t', [flat(ellipsePath(100, 158, 90, 10), '#9fb4d6')], { op: 0.7 }),
  ]);
}

// ---- the snuff box (400 x 330): closed; the goblin's box is the same tortoiseshell --------------
function snuffBox() {
  const R = rng(41), spots = [];
  for (let i = 0; i < 26; i++) { const x = 50 + R() * 300, y = 160 + R() * 110; spots.push(flat(blob([[x - 15, y], [x - 4, y - 10 - R() * 6], [x + 13, y - 4], [x + 9, y + 8], [x - 7, y + 9]], 0.9), R() < 0.6 ? SNUFF.spot : SNUFF.spotDeep)); }
  const lidSpots = [];
  for (let i = 0; i < 8; i++) { const x = 50 + R() * 300, y = 92 + R() * 26; lidSpots.push(flat(ellipsePath(x, y, 16 + R() * 10, 7), R() < 0.5 ? SNUFF.spot : SNUFF.spotDeep)); }
  return svg(400, 330, [
    layer('s1', [flat(ellipsePath(60, 300, 26, 22), SNUFF.rimLo), flat(ellipsePath(340, 300, 26, 22), SNUFF.rimLo)]),
    piece(rrect(30, 130, 340, 168, 18), SNUFF.shell, { f: 'p1' }),
    layer('t', spots, { op: 0.9 }),
    layer('t', [flat(rrect(30, 268, 340, 30, 12), SNUFF.shellLo)], { op: 0.6 }),
    piece(rrect(22, 130, 356, 22, 10), SNUFF.rim, { f: 's2' }),
    piece(rrect(22, 280, 356, 22, 10), SNUFF.rim, { f: 's1' }),
    piece(blob([[14, 132], [30, 92], [110, 70], [200, 64], [290, 70], [370, 92], [386, 132]], 0.7), SNUFF.shell, { f: 'p2' }),
    layer('t', lidSpots, { op: 0.9 }),
    layer('t', [flat(ribbon([[60, 90], [200, 72], [340, 90]], 8, 8), mix(SNUFF.shell, '#ffffff', 0.25))], { op: 0.7 }),
    piece(rrect(8, 122, 384, 24, 10), SNUFF.rim, { f: 's2' }),
    // the clasp and a little painted rose on the front
    piece(rrect(180, 118, 40, 62, 10), SNUFF.rim, { f: 's1' }),
    layer('t', [flat(ellipsePath(200, 162, 9), SNUFF.rimLo), flat(ellipsePath(200, 226, 40, 32), C.cream), flat(ellipsePath(200, 226, 32, 24), mix(C.cream, SNUFF.rim, 0.3)), flat(ellipsePath(200, 224, 13), C.red), flat(ellipsePath(186, 238, 8, 5), C.moss), flat(ellipsePath(214, 238, 8, 5), C.moss)]),
  ]);
}

// ---- a box of tin soldiers (1240 x 820): a lid leans on its right, seven heads above the rim ----
function tinSoldier(cx, top, s = 1) {
  // a little soldier seen from the chest up: shako top at `top`, about 300*s tall
  const hy = top + 150 * s, hr = 62 * s;
  return [
    layer('s1', [flat(rrect(cx + 58 * s, top - 20 * s, 12 * s, 330 * s, 5), S.tin), flat(poly([[cx + 58 * s, top - 20 * s], [cx + 64 * s, top - 60 * s], [cx + 70 * s, top - 20 * s]]), S.tin), flat(rrect(cx + 54 * s, top + 160 * s, 20 * s, 170 * s, 6), C.wood)]),
    piece(blob([[cx - 66 * s, top + 330 * s], [cx - 70 * s, top + 250 * s], [cx - 40 * s, top + 214 * s], [cx + 40 * s, top + 214 * s], [cx + 70 * s, top + 250 * s], [cx + 66 * s, top + 330 * s]], 0.7), S.coat, { f: 's2' }),
    layer('t', [flat(ribbon([[cx - 38 * s, top + 222 * s], [cx + 30 * s, top + 320 * s]], 14 * s), S.belt), flat(ribbon([[cx + 38 * s, top + 222 * s], [cx - 30 * s, top + 320 * s]], 14 * s), S.belt), flat(ellipsePath(cx - 64 * s, top + 236 * s, 22 * s, 12 * s), S.gold), flat(ellipsePath(cx + 64 * s, top + 236 * s, 22 * s, 12 * s), S.gold), flat(ellipsePath(cx, top + 272 * s, 9 * s), S.gold)]),
    piece(ellipsePath(cx, hy, hr, hr * 0.94), S.skin, { f: 's1' }),
    layer('t', [flat(ellipsePath(cx - 22 * s, hy + 6 * s, 8 * s, 9 * s), C.ink), flat(ellipsePath(cx + 22 * s, hy + 6 * s, 8 * s, 9 * s), C.ink), flat(ellipsePath(cx - 38 * s, hy + 26 * s, 12 * s, 9 * s), S.cheek), flat(ellipsePath(cx + 38 * s, hy + 26 * s, 12 * s, 9 * s), S.cheek), flat(ellipsePath(cx - 20 * s, hy + 3 * s, 3 * s), '#ffffff'), flat(ellipsePath(cx + 24 * s, hy + 3 * s, 3 * s), '#ffffff')]),
    piece(blob([[cx - 50 * s, top + 108 * s], [cx - 46 * s, top + 8 * s], [cx, top], [cx + 46 * s, top + 8 * s], [cx + 50 * s, top + 108 * s]], 0.4), S.shako, { f: 's2' }),
    layer('t', [flat(rrect(cx - 52 * s, top + 92 * s, 104 * s, 18 * s, 6), C.ink), flat(rrect(cx - 48 * s, top + 70 * s, 96 * s, 10 * s, 4), S.gold), flat(star(cx, top + 44 * s, 20 * s, 9 * s, 8), S.gold), flat(ellipsePath(cx, top - 6 * s, 12 * s, 14 * s), S.belt)]),
  ];
}
function soldierBox() {
  // two rows: the back row peeks between the heads of the front row
  const W = 1600, RIM = 640, s = 1.8;
  const back = [250, 610, 970, 1330].flatMap((x) => tinSoldier(x, RIM - 600, s));
  const front = [100, 430, 760, 1090, 1420].flatMap((x, i) => tinSoldier(x, RIM - 470 + (i % 2) * 14, s));
  return svg(W, 1060, [
    piece(rrect(20, RIM - 120, 1460, 160, 8), '#c99a62', { f: 'p0' }),
    layer('t', [flat(rrect(20, RIM - 60, 1460, 100, 0), '#7a5638')], { op: 0.5 }),
    ...back,
    layer('t', [flat(rrect(0, 0, W, RIM, 0), '#3a3460')], { op: 0.18 }),
    ...front,
    piece(rrect(0, RIM, 1500, 410, 12), '#e0b67c', { f: 'p1' }),
    layer('t', [flat(rrect(0, RIM, 1500, 30, 10), '#f0cc96'), flat(rrect(0, RIM + 340, 1500, 70, 10), '#c99a62')], { op: 0.8 }),
    piece(rrect(420, RIM + 90, 660, 230, 18), C.cream, { f: 's1' }),
    layer('t', [flat(ring(750, RIM + 205, 300, 92, 12), C.red), ...[0, 1, 2, 3, 4].map((i) => flat(star(590 + i * 80, RIM + 205, 30, 13), i === 2 ? C.red : S.shako))]),
    // the lid leaning against the right end
    piece(poly([[1440, 1050], [1500, 470], [1590, 480], [1540, 1056]]), '#d4a86e', { f: 'p2' }),
    layer('t', [flat(poly([[1462, 1000], [1512, 530], [1536, 532], [1488, 1004]]), '#e8c48e')], { op: 0.8 }),
  ]);
}

// ---- toys ---------------------------------------------------------------------------------------
// three wooden blocks, two below and one on top (560 x 560); each face 250
function toyBlocks() {
  const block = (x, y, s, face, top, mark) => [
    piece(poly([[x, y], [x + 22, y - 30], [x + s + 22, y - 30], [x + s, y]]), top, { f: 's1' }),
    piece(poly([[x + s, y], [x + s + 22, y - 30], [x + s + 22, y + s - 30], [x + s, y + s]]), mix(face, '#000000', 0.25), { f: 's2' }),
    piece(rrect(x, y, s, s, 14), face, { f: 'p1' }),
    layer('t', [flat(rrect(x + 26, y + 26, s - 52, s - 52, 12), mix(face, '#ffffff', 0.35))]),
    layer('t', [mark(x + s / 2, y + s / 2)]),
  ];
  return svg(560, 560, [
    ...block(20, 300, 250, C.mustard, C.goldPale, (x, y) => flat(star(x, y, 76, 32), C.red)),
    ...block(276, 300, 250, C.teal, C.tealPale, (x, y) => flat(ellipsePath(x, y, 58), C.cream) + flat(ellipsePath(x + 26, y - 16, 50), mix(C.teal, '#ffffff', 0.35))),
    ...block(150, 50, 250, C.coral, '#f6b49c', (x, y) => flat(heart(x, y + 4, 62), C.white)),
  ]);
}
// a ball with curved stripes (340 x 340)
function toyBall() {
  const cx = 170, cy = 170, r = 160;
  const clip = `<clipPath id="tball"><path d="${ellipsePath(cx, cy, r)}"/></clipPath>`;
  return svg(340, 340, [
    piece(ellipsePath(cx, cy, r), C.cream, { f: 'p1' }),
    `<defs>${clip}</defs><g clip-path="url(#tball)">`,
    layer('t', [
      flat(ribbon([[20, -10], [110, 160], [60, 350]], 90, 90), C.red),
      flat(ribbon([[200, -10], [250, 170], [210, 350]], 80, 80), C.teal),
      flat(ribbon([[330, -10], [350, 170], [330, 350]], 60, 60), C.mustard),
      flat(ribbon([[-60, -10], [-10, 170], [-60, 350]], 70, 70), C.mustard),
    ]),
    layer('t', [flat(ellipsePath(cx, cy, r + 4) + ' ' + ellipsePath(cx - 26, cy - 30, r * 0.94), '#2b2440', { op: 0.18, rule: 'evenodd' })]),
    '</g>',
    layer('t', [flat(ellipsePath(cx - 64, cy - 72, 34, 20), '#ffffff')], { op: 0.45, transform: `rotate(-30 ${cx - 64} ${cy - 72})` }),
  ]);
}
// a drum with crossed sticks (420 x 440)
function toyDrum() {
  const zig = [];
  for (let i = 0; i < 6; i++) { const x0 = 40 + i * 58; zig.push(flat(ribbon([[x0, 170], [x0 + 29, 376], [x0 + 58, 170]], 8), C.goldPale)); }
  return svg(420, 440, [
    piece(rrect(30, 140, 360, 260, 30), C.red, { f: 'p1' }),
    layer('t', [flat(rrect(30, 140, 70, 260, 20), C.redDeep)], { op: 0.5 }),
    layer('t', zig),
    piece(rrect(20, 360, 380, 50, 22), S.shako, { f: 's1' }),
    piece(ellipsePath(210, 150, 190, 54), S.shako, { f: 's1' }),
    piece(ellipsePath(210, 146, 166, 40), C.cream, { f: 's2' }),
    layer('t', circles([[60, 384, 9], [150, 390, 9], [270, 390, 9], [360, 384, 9]], C.gold)),
    piece(ribbon([[90, 60], [270, 150]], 18, 14), C.woodPale, { f: 's2' }),
    piece(ribbon([[330, 50], [160, 146]], 18, 14), C.woodPale, { f: 's1' }),
    layer('t', [flat(ellipsePath(86, 58, 20), C.cream), flat(ellipsePath(334, 48, 20), C.cream)]),
  ]);
}
// a spinning top leaning a little (300 x 340)
function toyTop() {
  return svg(300, 340, ['<g transform="rotate(8 150 200)">',
    piece(ribbon([[150, 40], [150, 90]], 26, 22), C.woodPale, { f: 's2' }),
    piece(blob([[150, 330], [36, 190], [40, 120], [150, 90], [260, 120], [264, 190]], 0.8), C.plum, { f: 'p1' }),
    layer('t', [flat(ribbon([[46, 150], [150, 172], [254, 150]], 30), C.goldPale), flat(ribbon([[70, 220], [150, 240], [230, 220]], 22), C.mauve), flat(ellipsePath(150, 112, 92, 22), C.mauve)]),
    layer('t', [flat(ellipsePath(150, 36, 16), C.red)]),
  '</g>']);
}
// a wooden pull-along duck on wheels (460 x 420)
function toyDuck() {
  return svg(460, 420, [
    piece(blob([[40, 250], [60, 170], [160, 150], [250, 190], [330, 120], [380, 150], [370, 230], [320, 330], [120, 340], [50, 310]], 0.85), C.mustard, { f: 'p1' }),
    piece(ellipsePath(330, 110, 70, 66), C.mustard, { f: 's1' }),
    layer('t', [flat(blob([[390, 100], [450, 112], [392, 130]], 0.6), C.coral), flat(ellipsePath(344, 96, 11), C.ink), flat(ellipsePath(347, 92, 3.5), '#ffffff'), flat(ellipsePath(318, 128, 14, 10), C.blush)]),
    layer('t', [flat(blob([[120, 220], [220, 200], [270, 250], [210, 300], [130, 290]], 0.9), mix(C.mustard, C.coral, 0.35))]),
    piece(rrect(70, 330, 300, 30, 10), C.wood, { f: 's2' }),
    layer('s1', [flat(ellipsePath(120, 370, 44), C.red), flat(ellipsePath(320, 370, 44), C.red)]),
    layer('t', [flat(ellipsePath(120, 370, 14), C.cream), flat(ellipsePath(320, 370, 14), C.cream)]),
    layer('t', [flat(ribbon([[60, 350], [10, 380], [0, 420]], 6), C.ink)], { op: 0.6 }),
  ]);
}

// ---- giant things that sell the small scale ------------------------------------------------------
// the brass foot of a huge table lamp, its shade's fringe at the very top (1400 x 2200)
function giantLamp() {
  const fringe = [];
  for (let x = 40; x < 1360; x += 34) fringe.push(flat(rrect(x, 300, 20, 90, 10), '#e2c38d'));
  return svg(1400, 2200, [
    piece(poly([[0, 0], [1400, 0], [1340, 300], [60, 300]]), '#efe0bf', { f: 'p1' }),
    layer('t', [flat(poly([[0, 0], [380, 0], [330, 300], [60, 300]]), '#d6c39c')], { op: 0.7 }),
    layer('s2', fringe),
    piece(rrect(40, 280, 1320, 40, 14), C.gold, { f: 's1' }),
    piece(rrect(630, 320, 140, 1300, 30), BRASS, { f: 'p2' }),
    layer('t', [flat(rrect(650, 320, 34, 1300, 16), BRASS_HI)], { op: 0.7 }),
    piece(ellipsePath(700, 1060, 120, 70), BRASS, { f: 's1' }),
    piece(blob([[560, 1640], [600, 1560], [800, 1560], [840, 1640]], 0.7), BRASS_LO, { f: 's2' }),
    piece(blob([[120, 2190], [200, 1980], [440, 1720], [560, 1640], [840, 1640], [960, 1720], [1200, 1980], [1280, 2190]], 0.85), BRASS, { f: 'p1' }),
    layer('t', [flat(blob([[260, 2100], [420, 1860], [600, 1700], [640, 1720], [500, 1900], [340, 2120]], 0.9), BRASS_HI)], { op: 0.7 }),
    piece(rrect(80, 2140, 1240, 70, 30), BRASS_LO, { f: 's1' }),
  ]);
}
// a stack of four huge books, spines towards us (2200 x 1330)
function giantBooks() {
  const book = (x, y, w, h, cover, band, title) => [
    piece(rrect(x, y, w, h, 26), cover, { f: 'p1' }),
    layer('t', [flat(rrect(x + 160, y + 20, 34, h - 40, 10), band), flat(rrect(x + w - 194, y + 20, 34, h - 40, 10), band), flat(rrect(x + w * 0.38, y + h * 0.3, w * 0.24, h * 0.4, 14), title)]),
    layer('t', [flat(rrect(x + 10, y + 10, w - 20, 22, 10), mix(cover, '#ffffff', 0.25))], { op: 0.6 }),
  ];
  return svg(2200, 1330, [
    ...book(40, 1000, 2120, 320, C.plum, C.gold, C.goldPale),
    ...book(150, 680, 1900, 320, C.teal, C.goldPale, C.cream),
    ...book(80, 370, 2000, 310, '#b4553f', C.gold, C.goldPale),
    ...book(220, 90, 1760, 280, C.slate, C.goldPale, C.goldPale),
  ]);
}
// a long sharpened pencil lying in the foreground (1800 x 150)
function giantPencil() {
  return svg(1800, 150, [
    piece(poly([[1520, 20], [1790, 75], [1520, 130]]), '#f0d2a6', { f: 'p1' }),
    piece(poly([[1720, 60], [1790, 75], [1720, 90]]), C.inkSoft, { f: 't' }),
    piece(rrect(150, 20, 1390, 110, 6), C.mustard, { f: 'p2' }),
    layer('t', [flat(rrect(150, 20, 1390, 26, 6), C.goldPale), flat(rrect(150, 96, 1390, 34, 6), '#c98a22')], { op: 0.8 }),
    piece(rrect(40, 16, 140, 118, 8), '#b9bcc6', { f: 's1' }),
    layer('t', [flat(rrect(70, 16, 10, 118, 4), '#e5e7ec'), flat(rrect(120, 16, 10, 118, 4), '#8a8d96')]),
    piece(rrect(0, 20, 70, 110, 30), '#ee9a9a', { f: 's2' }),
  ]);
}

// =================================================================================================
// THE GUTTER AFTER RAIN
// =================================================================================================
const G = {
  far: '#b7c3cc', farLo: '#a2b0bb', farHi: '#cfd8de', farDoor: '#8d9cab', farWin: '#dfe7ec',
  pave: '#b5ada2', paveLo: '#9d958b', paveHi: '#cbc4b8',
  kerb: '#a9a8a2', kerbLo: '#8f908d', kerbHi: '#c9c7bf', kerbWet: '#72797d', kerbSpot: '#bdbab0',
  water: '#6d90aa', waterLo: '#557a96', waterHi: '#a8c4d6', waterPale: '#d4e2ea',
  hole: '#262a35', holeLo: '#1b1e27', iron: '#565d6a', ironHi: '#7a818d',
  cobble: '#a39a8d', cobbleLo: '#857d72', cobbleHi: '#bdb5a8', mortar: '#6d675f', sheen: '#dfe8ee',
  boat: '#f1ece0', boatLo: '#ddd5c4', boatPrint: '#9a958c', boatEdge: '#c9c0ac',
};

// the houses across the street (2400 x 820), small and pale with distance: gables, windows, doors.
// Copies side by side join.
function gutterFarStreet() {
  const W = 2400, B = 820, R = rng(53), houses = [], roofs = [], wins = [], doors = [];
  const cols = ['#c9d3da', '#d8d2cc', '#c4cfd8', '#d6d9d2', '#cdc8cf'];
  const roofCols = ['#97a6b4', '#a69a98', '#8fa0b0'];
  let x = -40, i = 0;
  while (x < W) {
    const w = 300 + R() * 160, h = 420 + R() * 200, top = B - h;
    if (x + w > W + 40) { /* last house reaches past the edge so the tiles meet */ }
    houses.push(flat(rrect(x, top, w, h + 20, 0), cols[i % cols.length]));
    if (i % 2) roofs.push(flat(poly([[x - 16, top + 4], [x + w / 2, top - w * 0.45], [x + w + 16, top + 4]]), roofCols[i % 3]));
    else roofs.push(flat(rrect(x - 12, top - 40, w + 24, 50, 8), roofCols[i % 3]), flat(rrect(x + w * 0.7, top - 120, 44, 90, 4), roofCols[(i + 1) % 3]));
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) wins.push(flat(rrect(x + w * (0.18 + c * 0.42), top + 60 + r * 150, w * 0.2, 96, 8), '#eef3f6'));
    doors.push(flat(archPath(x + w * 0.38, B - 170, w * 0.24, 170), '#9aa7b3'));
    x += w; i++;
  }
  return svg(W, 820, [
    layer('p0', houses),
    layer('t', roofs),
    layer('t', wins, { op: 0.85 }),
    layer('t', doors),
    layer('t', [flat(rrect(-20, B - 60, W + 40, 80, 0), '#dfe6ea')], { op: 0.6 }),
  ]);
}
// the pavement behind the kerb (2400 x 300), slabs seen almost edge on
function gutterPavement() {
  const W = 2400, slabs = [];
  for (let x = 0; x < W; x += 400) slabs.push(flat(rrect(x + 6, 20, 388, 120, 10), G.paveHi), flat(rrect(x + 210, 150, 388, 140, 10), G.pave));
  return svg(W, 300, [
    piece(rrect(-20, 0, W + 40, 300, 0), G.paveLo, { f: 'p0' }),
    layer('t', slabs),
  ]);
}
// the foot of a cast-iron lamp post (800 x 1800): its column runs up out of the picture
function lampPost() {
  const flutes = [];
  for (let i = 0; i < 4; i++) flutes.push(flat(rrect(324 + i * 42, 0, 16, 1200, 8), G.ironHi));
  return svg(800, 1800, [
    piece(rrect(300, -40, 200, 1300, 20), G.iron, { f: 'p1' }),
    layer('t', flutes, { op: 0.6 }),
    piece(rrect(270, 1160, 260, 70, 24), G.iron, { f: 's1' }),
    piece(blob([[150, 1700], [190, 1520], [270, 1300], [300, 1230], [500, 1230], [530, 1300], [610, 1520], [650, 1700]], 0.8), G.iron, { f: 'p2' }),
    layer('t', [flat(blob([[230, 1650], [290, 1420], [330, 1290], [356, 1300], [330, 1440], [282, 1660]], 0.9), G.ironHi)], { op: 0.6 }),
    piece(rrect(90, 1680, 620, 110, 30), mix(G.iron, '#000000', 0.15), { f: 's2' }),
    layer('t', circles([[200, 1730, 14], [400, 1730, 14], [600, 1730, 14]], G.ironHi)),
  ]);
}
// a pair of children's rain boots standing on the pavement (1100 x 760)
function rainBoots() {
  const boot = (x, col, lo) => [
    piece(blob([[x, 740], [x - 20, 640], [x + 10, 560], [x + 30, 120], [x + 60, 40], [x + 300, 40], [x + 320, 120], [x + 330, 470], [x + 400, 520], [x + 480, 600], [x + 480, 740]], 0.6), col, { f: 'p1' }),
    layer('t', [flat(rrect(x + 26, 40, 300, 60, 20), lo), flat(rrect(x - 20, 700, 500, 46, 18), C.inkSoft), flat(ribbon([[x + 70, 160], [x + 80, 560]], 26), mix(col, '#ffffff', 0.3))]),
  ];
  return svg(1100, 760, [...boot(70, C.red, C.redDeep), ...boot(560, mix(C.red, C.coral, 0.4), C.redDeep)]);
}
// the granite kerb (4400 x 720): a rounded lit top, a face of long blocks, moss in the joints, the
// wet stripe where the stream runs along its foot (from y 620). One long piece.
function gutterKerb() {
  const W = 4400, R = rng(61), joints = [], spots = [], moss = [];
  // big stone blocks in two courses, the joints staggered
  joints.push(flat(rrect(-20, 296, W + 40, 14, 7), G.kerbLo));
  for (let x = 180; x < W; x += 400) joints.push(flat(rrect(x - 7, 90, 14, 210, 6), G.kerbLo));
  for (let x = 380; x < W; x += 400) joints.push(flat(rrect(x - 7, 306, 14, 370, 6), G.kerbLo));
  for (const x of [380, 1180, 1980, 2780, 3580]) {
    moss.push(flat(bumps(x - 50, x + 50, 640, 18, R), C.moss), flat(bumps(x - 30, x + 30, 300 + R() * 200, 12, R), C.leaf));
  }
  for (let i = 0; i < 70; i++) { const x = R() * W, y = 110 + R() * 470; spots.push(flat(ellipsePath(x, y, 10 + R() * 22, 6 + R() * 12), R() < 0.5 ? G.kerbSpot : G.kerbLo)); }
  const stains = [], lichen = [];
  for (let i = 0; i < 28; i++) { const x = R() * W, y = 100 + R() * 60, l = 160 + R() * 320; stains.push(flat(ribbon([[x, y], [x + (R() - 0.5) * 16, y + l * 0.5], [x + (R() - 0.5) * 20, y + l]], 18 + R() * 26, 6), G.kerbLo)); }
  for (let i = 0; i < 18; i++) { const x = R() * W, y = 150 + R() * 380, r = 22 + R() * 26; lichen.push(flat(ring(x, y, r, r * 0.8, 9), R() < 0.5 ? C.sage : '#cdb86e'), flat(ellipsePath(x, y, r * 0.35), C.sage)); }
  return svg(W, 720, [
    piece(rrect(-20, 50, W + 40, 680, 0), G.kerb, { f: 'p0' }),
    layer('t', spots, { op: 0.75 }),
    layer('t', stains, { op: 0.5 }),
    layer('t', lichen, { op: 0.6 }),
    // a child's chalk drawings: a sun and a heart
    layer('t', [
      flat(ring(1560, 230, 70, 70, 14), '#f3efe6'),
      ...Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return flat(ribbon([[1560 + Math.cos(a) * 92, 230 + Math.sin(a) * 92], [1560 + Math.cos(a) * 138, 230 + Math.sin(a) * 138]], 12, 8), '#f3efe6'); }),
      flat(ribbon([[2960, 262], [2925, 226], [2888, 250], [2900, 300], [2960, 352], [3020, 300], [3032, 250], [2995, 226], [2960, 262]], 13, 13), '#f1b9b0'),
    ], { op: 0.75 }),
    layer('t', [flat(rrect(-20, 480, W + 40, 260, 0), G.kerbWet)], { op: 0.45 }),
    layer('t', [flat(rrect(-20, 580, W + 40, 160, 0), G.kerbWet)], { op: 0.7 }),
    layer('s1', joints),
    piece(rrect(-20, 0, W + 40, 100, 40), G.kerbHi, { f: 'p1' }),
    layer('t', [flat(rrect(-20, 12, W + 40, 16, 8), '#e4e2da')], { op: 0.6 }),
    layer('t', moss),
  ]);
}
// the drain mouth (1300 x 1300): a stone arch over a dark tunnel, its iron grate swung open on
// the left, a stone ledge at its foot on the left (top at y 1050). Water level is y 1140.
function drainMouth() {
  const cx = 700, top = 260, w = 900, base = 1180, R = rng(71);
  const stones = [];
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI + (i / 10) * Math.PI, r0 = w / 2, r1v = w / 2 + 150;
    const a0 = a - 0.14, a1 = a + 0.14, cy = top + w / 2;
    const P = (r, aa) => [cx + Math.cos(aa) * r, cy + Math.sin(aa) * r];
    stones.push(flat(poly([P(r0 + 6, a0 + 0.02), P(r1v, a0 + 0.02), P(r1v, a1 - 0.02), P(r0 + 6, a1 - 0.02)]), i % 2 ? G.kerbHi : G.kerb));
  }
  const bars = [];
  for (let i = 0; i < 6; i++) { const x = 30 + i * 56; bars.push(flat(rrect(x, 360 + i * 22, 22, 700 - i * 30, 10), G.iron)); }
  return svg(1300, 1300, [
    // the stone face around the arch
    piece(rrect(120, 140, 1160, 1160, 20), G.kerb, { f: 'p0' }),
    layer('t', Array.from({ length: 30 }, () => { const x = 140 + R() * 1120, y = 160 + R() * 1000; return flat(ellipsePath(x, y, 10 + R() * 20, 6 + R() * 10), R() < 0.5 ? G.kerbSpot : G.kerbLo); }), { op: 0.6 }),
    layer('t', [flat(rrect(120, 900, 1160, 400, 0), G.kerbWet)], { op: 0.5 }),
    // the dark tunnel, deeper towards the middle
    piece(archPath(cx - w / 2, top, w, base - top + 120), G.hole, { f: 'p1' }),
    layer('t', [flat(archPath(cx - w / 2 + 120, top + 160, w - 240, base - top), G.holeLo), flat(archPath(cx - w / 2 + 250, top + 330, w - 500, base - top), '#111319')]),
    layer('t', [flat(ribbon([[cx - 300, base - 30], [cx, base - 60], [cx + 300, base - 30]], 18, 10), G.waterLo)], { op: 0.8 }),
    layer('s1', stones),
    piece(rrect(cx - 60, top - 160, 120, 150, 14), G.kerbHi, { f: 's2' }),
    // drips of moss hanging from the arch
    layer('t', [flat(bumps(cx - 380, cx - 150, top + 120, 20, R, -1), C.moss), flat(bumps(cx + 180, cx + 360, top + 110, 16, R, -1), C.mossDeep), flat(bumps(180, 420, 160, 22, R), C.moss), flat(bumps(1000, 1240, 150, 20, R), C.leaf)]),
    // the grate, swung open against the wall on the left
    layer('s2', bars),
    layer('t', [flat(rrect(20, 380, 340, 26, 10), G.iron), flat(rrect(20, 820, 340, 26, 10), G.iron), flat(ellipsePath(250, 392, 14), G.ironHi), flat(ellipsePath(250, 832, 14), G.ironHi)]),
    // the ledge on the left
    piece(rrect(0, 1060, 440, 120, 10), G.kerbLo, { f: 'p2' }),
    piece(rrect(0, 1040, 450, 40, 14), G.kerbHi, { f: 's1' }),
    layer('t', [flat(rrect(0, 1130, 440, 50, 8), G.kerbWet), flat(rrect(214, 1080, 12, 90, 5), G.kerbWet), flat(bumps(20, 160, 1046, 16, R), C.moss), flat(bumps(330, 440, 1050, 12, R), C.leaf)]),
  ]);
}
// the stream (4400 x 380): grey-blue water with sky light on it, one long piece
function gutterWater() {
  const W = 4400, R = rng(81), streaks = [];
  for (let i = 0; i < 55; i++) { const x = R() * W, y = 30 + R() * 300, l = 120 + R() * 300; streaks.push(flat(ribbon([[x, y], [x + l * 0.5, y - 4], [x + l, y]], 8 + R() * 8, 3), R() < 0.6 ? G.waterHi : G.waterPale)); }
  return svg(W, 380, [
    piece(rrect(-20, 0, W + 40, 380, 0), G.water, { f: 'p0' }),
    layer('t', [flat(rrect(-20, 0, W + 40, 60, 0), G.waterLo), flat(rrect(-20, 300, W + 40, 80, 0), G.waterLo)], { op: 0.6 }),
    layer('t', streaks, { op: 0.7 }),
  ]);
}
// a few bright ripple strokes that drift with the current (900 x 120)
function gutterRipples() {
  return svg(900, 120, [layer('t', [
    flat(ribbon([[20, 60], [120, 50], [240, 60]], 10, 4), G.waterPale),
    flat(ribbon([[330, 90], [440, 80], [520, 88]], 8, 3), G.waterPale),
    flat(ribbon([[600, 40], [720, 30], [860, 42]], 12, 4), C.white),
  ])]);
}
// the newspaper boat (720 x 700), in two parts placed at the same spot: el-paper-boat is the
// middle fold (behind a passenger), el-paper-boat-front the hull (in front of the passenger's legs).
// The waterline is y 620; a passenger's feet go at y 600.
const printLines = (x0, x1, y0, y1, gap) => { const L = []; for (let y = y0; y < y1; y += gap) L.push(flat(rrect(x0, y, x1 - x0, 7, 3), G.boatPrint)); return L; };
function paperBoatSail() {
  const clip = `<clipPath id="pbsail"><path d="${poly([[360, 70], [560, 500], [160, 500]])}"/></clipPath>`;
  return svg(720, 700, [
    piece(poly([[360, 70], [560, 500], [160, 500]]), G.boat, { f: 'p1' }),
    `<defs>${clip}</defs><g clip-path="url(#pbsail)">`,
    layer('t', [flat(poly([[360, 70], [360, 500], [160, 500]]), G.boatLo)], { op: 0.8 }),
    layer('t', printLines(180, 540, 220, 500, 26), { op: 0.5 }),
    layer('t', [flat(rrect(260, 300, 90, 70, 6), G.boatPrint)], { op: 0.4 }),
    '</g>',
  ]);
}
function paperBoatFront() {
  const hull = blob([[0, 380], [120, 450], [360, 470], [600, 450], [720, 380], [580, 690], [140, 690]], 0.2);
  const clip = `<clipPath id="pbhull"><path d="${hull}"/></clipPath>`;
  return svg(720, 700, [
    piece(hull, G.boat, { f: 'p1' }),
    `<defs>${clip}</defs><g clip-path="url(#pbhull)">`,
    layer('t', [...printLines(60, 660, 500, 640, 28), flat(rrect(400, 500, 120, 60, 6), G.boatPrint)], { op: 0.45 }),
    layer('t', [flat(poly([[360, 460], [580, 700], [140, 700]]), G.boatLo)], { op: 0.5 }),
    layer('t', [flat(rrect(0, 612, 720, 120, 0), G.water)], { op: 0.95 }),
    '</g>',
    layer('t', [flat(ribbon([[2, 384], [120, 452], [360, 472], [600, 452], [718, 384]], 10), G.boatEdge)], { op: 0.8 }),
    layer('t', [flat(ribbon([[60, 626], [200, 616], [330, 626]], 10, 4), G.waterPale), flat(ribbon([[420, 630], [560, 618], [680, 628]], 10, 4), G.waterPale)]),
  ]);
}
// a floating leaf (280 x 130) and a matchstick (380 x 70)
function floatLeaf() {
  return svg(280, 130, [
    piece(blob([[20, 70], [90, 30], [190, 26], [262, 56], [190, 96], [90, 100]], 0.9), C.mustard, { f: 's1' }),
    layer('t', [flat(ribbon([[30, 68], [140, 62], [250, 58]], 6, 3), '#c27f22'), flat(ribbon([[110, 64], [150, 40]], 4, 2), '#c27f22'), flat(ribbon([[170, 60], [200, 84]], 4, 2), '#c27f22')]),
    layer('t', [flat(ellipsePath(140, 110, 120, 10), G.waterPale)], { op: 0.6 }),
  ]);
}
function floatMatch() {
  return svg(380, 70, [
    piece(rrect(20, 24, 300, 22, 6), '#e6c48c', { f: 's1' }),
    piece(ellipsePath(330, 35, 34, 26), C.red, { f: 's2' }),
    layer('t', [flat(ellipsePath(190, 58, 170, 8), G.waterPale)], { op: 0.6 }),
  ]);
}
// big wet cobbles of the road (4400 x 440): two rows, the back row smaller. One long piece.
function gutterCobbles() {
  const W = 4400, R = rng(91), stones = [], sheen = [];
  const rows = [[20, 150, 380], [190, 240, 520]];
  rows.forEach(([y, h, w], ri) => {
    for (let x = -(ri % 2) * w / 2; x < W; x += w) {
      const xx = x + 14, ww = w - 28;
      stones.push(flat(blob([[xx, y + h * 0.55], [xx + ww * 0.08, y + h * 0.1], [xx + ww * 0.5, y], [xx + ww * 0.92, y + h * 0.1], [xx + ww, y + h * 0.55], [xx + ww * 0.9, y + h], [xx + ww * 0.1, y + h]], 0.9), R() < 0.4 ? G.cobbleHi : G.cobble));
      sheen.push(flat(ribbon([[xx + ww * 0.2, y + h * 0.2], [xx + ww * 0.45, y + h * 0.1], [xx + ww * 0.7, y + h * 0.16]], 14, 6), G.sheen));
    }
  });
  return svg(W, 440, [
    piece(rrect(-20, 0, W + 40, 440, 0), G.mortar, { f: 'p0' }),
    layer('p1', stones),
    layer('t', sheen, { op: 0.5 }),
  ]);
}
// one huge cobble close to the lens with a tuft of grass (900 x 520)
function nearCobble() {
  const R = rng(97);
  return svg(900, 520, [
    piece(blob([[20, 520], [40, 200], [200, 60], [480, 30], [760, 80], [880, 260], [880, 520]], 0.9), G.cobbleLo, { f: 'p1' }),
    layer('t', [flat(ribbon([[200, 140], [420, 90], [640, 120]], 40, 16), G.sheen)], { op: 0.45 }),
    piece(bumps(0, 300, 470, 40, R), C.mossDeep, { f: 's1' }),
    layer('t', [flat(ribbon([[80, 470], [60, 300], [20, 200]], 18, 4), C.moss), flat(ribbon([[140, 470], [150, 280], [190, 170]], 18, 4), C.leaf), flat(ribbon([[200, 470], [250, 330], [320, 270]], 16, 4), C.moss)]),
  ]);
}
// a puddle with the clearing sky in it (640 x 130)
function gutterPuddle() {
  return svg(640, 130, [
    piece(ellipsePath(320, 66, 300, 50), G.waterLo, { f: 'p0' }),
    piece(ellipsePath(310, 62, 250, 36), '#9fbad0', { f: 's1' }),
    layer('t', [flat(ellipsePath(250, 58, 90, 16), C.white), flat(ellipsePath(380, 66, 70, 12), '#d8e6ef')], { op: 0.8 }),
  ]);
}
// a dandelion and grass growing in a crack (320 x 420)
function crackWeed() {
  return svg(320, 420, [
    layer('s1', [flat(ribbon([[160, 420], [150, 260], [170, 110]], 10, 6), C.moss)]),
    layer('t', [flat(ribbon([[150, 420], [80, 330], [30, 300]], 30, 4), C.mossDeep), flat(ribbon([[170, 420], [240, 330], [300, 310]], 30, 4), C.moss), flat(ribbon([[160, 420], [120, 340], [110, 260]], 24, 4), C.leaf)]),
    piece(ellipsePath(170, 100, 60), C.amber, { f: 's2' }),
    layer('t', Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * TAU; return flat(ellipsePath(170 + Math.cos(a) * 40, 100 + Math.sin(a) * 40, 16, 10), C.goldPale, { rot: (a * 180) / Math.PI, at: [170 + Math.cos(a) * 40, 100 + Math.sin(a) * 40] }); })),
  ]);
}
// foam and bubbles where the stream swirls into the drain (600 x 140)
function drainFoam() {
  const b = [[60, 90, 22], [110, 70, 30], [170, 96, 18], [230, 76, 26], [300, 92, 20], [360, 66, 32], [430, 90, 22], [500, 78, 26], [550, 98, 16], [140, 110, 14], [400, 112, 14]];
  return svg(600, 140, [
    layer('s1', [flat(ribbon([[20, 104], [200, 92], [400, 100], [580, 96]], 30, 20), '#e9f0f4')], { op: 0.8 }),
    layer('t', circles(b, '#f4f8fa'), { op: 0.9 }),
    layer('t', b.map(([x, y, r]) => flat(ellipsePath(x - r * 0.35, y - r * 0.35, r * 0.22), '#ffffff'))),
  ]);
}
// a little snail on its way up the kerb (260 x 190)
function snail() {
  return svg(260, 190, [
    piece(blob([[10, 170], [40, 140], [180, 140], [230, 110], [250, 120], [240, 160], [200, 182], [20, 184]], 0.8), '#d9c2a0', { f: 's1' }),
    layer('t', [flat(ribbon([[220, 118], [214, 70], [206, 50]], 8, 5), '#d9c2a0'), flat(ribbon([[236, 118], [246, 74], [252, 56]], 8, 5), '#d9c2a0'), flat(ellipsePath(206, 48, 8), C.inkSoft), flat(ellipsePath(252, 54, 8), C.inkSoft)]),
    piece(ellipsePath(110, 96, 86, 82), C.coral, { f: 's2' }),
    layer('t', [flat(ribbon([[110, 96], [140, 80], [150, 110], [110, 136], [70, 110], [80, 56], [130, 30], [180, 70]], 14, 10), C.redDeep)], { op: 0.7 }),
    layer('t', [flat(ellipsePath(232, 140, 6), C.blush)]),
  ]);
}
// a single drop of water (40 x 64)
function waterDrop() {
  return svg(40, 64, [piece(blob([[20, 4], [32, 34], [30, 52], [20, 60], [10, 52], [8, 34]], 0.9), G.waterPale, { f: 't' })]);
}

// =================================================================================================
// INSIDE THE FISH — cosy rather than gross: rose and plum walls, ivory ribs like a colonnade
// =================================================================================================
const F = {
  wall: '#6c3a5d', wallLo: '#58304d', wallHi: '#86506f', fold: '#7a4568', deep: '#4a2742',
  bone: '#f4e8d6', boneLo: '#e0c9b2', boneHi: '#fffaf0', boneShade: '#c99ea2',
  floor: '#cf8292', floorLo: '#b06478', floorHi: '#e8a5ad', pool: '#4f9a98', poolHi: '#86c4bd',
  speck: '#7fc9bf', light: '#ffe6c4',
};
// the soft back wall (2400 x 2000): plum with slow vertical folds and a few glowing specks
function bellyWall() {
  const W = 2400, H = 2000, R = rng(101), folds = [], hi = [], specks = [];
  for (let x = 60; x < W; x += 200) {
    const pts = [[x, -20], [x + 30, 500], [x - 20, 1000], [x + 20, 1500], [x, 2020]];
    folds.push(flat(ribbon(pts, 70, 90), F.wallLo));
    hi.push(flat(ribbon(pts.map(([a, b]) => [a + 70, b]), 26, 34), F.wallHi));
  }
  for (let i = 0; i < 40; i++) specks.push(flat(ellipsePath(R() * W, R() * H, 4 + R() * 7), R() < 0.6 ? F.speck : C.goldPale));
  return svg(W, H, [
    piece(`M 0 0 H ${W} V ${H} H 0 Z`, F.wall, { f: 'p0' }),
    layer('t', folds, { op: 0.6 }),
    layer('t', hi, { op: 0.35 }),
    layer('t', specks, { op: 0.7 }),
  ]);
}
// darkness gathering under the ceiling (2400 x 900): bands that fade downwards; copies join
function bellyShade() {
  return svg(2400, 900, [layer('t', Array.from({ length: 18 }, (_, i) => flat(rrect(-20, -20, 2440, 80 + i * 46, 0), F.deep, { op: 0.05 })))]);
}
// one pair of ribs meeting overhead, like an arch (1000 x 1600); copies at several depths make the
// colonnade
const ribArch = (t = 0) => () => {
  const tint = (c) => mix(c, F.wall, t);
  const rib = (side) => {
    const m = (x) => (side < 0 ? x : 1000 - x);
    const pts = [[m(70), 1600], [m(40), 1150], [m(90), 650], [m(250), 260], [m(470), 70]];
    return [
      piece(ribbon(pts, 96, 60), tint(F.bone), { f: 'p1' }),
      layer('t', [flat(ribbon(pts.map(([x, y]) => [x + side * -18, y + 6]), 22, 12), tint(F.boneShade))], { op: 0.55 }),
      layer('t', [flat(ribbon(pts.map(([x, y]) => [x + side * 24, y - 6]), 16, 8), tint(F.boneHi))], { op: 0.8 }),
    ];
  };
  return svg(1000, 1600, [
    ...rib(-1), ...rib(1),
    piece(blob([[400, 110], [420, 30], [500, 6], [580, 30], [600, 110], [500, 140]], 0.8), tint(F.boneLo), { f: 's1' }),
    layer('t', [flat(ellipsePath(500, 70, 34, 26), tint(F.bone))]),
  ]);
};
// the spine along the ceiling (2400 x 300): one long bone with gentle joints and little rounded
// spines on top; copies join
function bellySpine() {
  // the backbone overhead: a smooth beam of rounded, spool-shaped vertebrae in soft bone tones
  // (no points or bright ovals along the top, which read as a row of teeth)
  const W = 2400, bodies = [], waists = [], shine = [];
  for (let x = 0; x < W; x += 240) {
    bodies.push(flat(rrect(x + 34, 112, 192, 100, 46), F.boneLo));
    waists.push(flat(rrect(x + 218, 132, 44, 60, 20), F.boneShade));
    shine.push(flat(ribbon([[x + 70, 132], [x + 130, 124], [x + 190, 132]], 12, 6), F.bone));
  }
  return svg(W, 300, [
    piece(rrect(-20, 130, W + 40, 64, 32), F.boneShade, { f: 'p1' }),
    layer('s1', bodies),
    layer('t', waists, { op: 0.85 }),
    layer('t', shine, { op: 0.8 }),
  ]);
}
// the soft floor (4200 x 520): rounded rose folds along the top (feet stand near y 90), small
// teal pools. One long piece.
function bellyFloor() {
  const W = 4200, R = rng(107), top = [[-20, 520], [-20, 60]];
  for (let x = 0; x <= W; x += 180) top.push([x, 40 + Math.sin(x / 260) * 22 + R() * 10]);
  top.push([W + 20, 60], [W + 20, 520]);
  const folds = [], pools = [];
  for (let i = 0; i < 18; i++) { const x = R() * W, y = 170 + R() * 280; folds.push(flat(ribbon([[x - 200, y], [x, y - 20], [x + 200, y]], 30, 10), R() < 0.5 ? F.floorHi : F.floorLo)); }
  for (const [x, y, w] of [[600, 300, 260], [2300, 380, 320], [3500, 260, 220]]) pools.push(flat(ellipsePath(x, y, w, w * 0.16), F.pool), flat(ellipsePath(x - w * 0.2, y - 4, w * 0.4, w * 0.05), F.poolHi));
  return svg(W, 520, [
    piece(blob(top, 0.6), F.floor, { f: 'p0' }),
    layer('t', [flat(rrect(-20, 60, W + 40, 40, 20), F.floorHi)], { op: 0.5 }),
    layer('t', folds, { op: 0.6 }),
    layer('s1', pools),
  ]);
}
// a huge rib close to the lens (800 x 2300)
function nearRib() {
  const pts = [[700, 2300], [520, 1700], [380, 1000], [330, 500], [400, 0]];
  return svg(800, 2300, [
    piece(ribbon(pts, 220, 160), F.boneLo, { f: 'p1' }),
    layer('t', [flat(ribbon(pts.map(([x, y]) => [x + 50, y]), 50, 30), F.boneHi)], { op: 0.7 }),
    layer('t', [flat(ribbon(pts.map(([x, y]) => [x - 70, y]), 50, 40), F.boneShade)], { op: 0.6 }),
  ]);
}
// gill slits in the wall letting in daylight, with shafts falling down to the right (1400 x 1700)
function gillLight() {
  const slits = [], beams = [];
  for (let i = 0; i < 3; i++) {
    const x = 200 + i * 170, y = 80 + i * 30;
    slits.push(flat(ribbon([[x, y], [x + 60, y + 120], [x + 70, y + 260]], 34, 14), F.light));
    for (let k = 0; k < 3; k++) beams.push(flat(poly([[x + 20, y + 60], [x + 80, y + 120], [x + 760 + k * 60, 1700], [x + 480 - k * 40, 1700]]), F.light, { op: 0.07 }));
  }
  return svg(1400, 1700, [
    layer('t', beams),
    layer('t', halo(330, 180, 260, 200, F.light, 5, 0.1)),
    layer('s1', slits.map((d) => d), { op: 0.95 }),
  ]);
}
// swallowed odds and ends
function bellyButton() { // a big four-hole button lying flat (380 x 160)
  return svg(380, 160, [
    piece(ellipsePath(190, 96, 180, 58), '#3f7f9a', { f: 'p1' }),
    piece(ellipsePath(190, 80, 180, 58), '#5aa0bb', { f: 's1' }),
    layer('t', [flat(ring(190, 80, 140, 44, 12), '#3f7f9a'), ...circles([[160, 70, 13], [220, 70, 13], [160, 92, 13], [220, 92, 13]], '#2f5f74')]),
    layer('t', [flat(ribbon([[60, 64], [120, 42], [190, 36]], 10, 4), '#ffffff')], { op: 0.5 }),
  ]);
}
function bellyRing() { // a gold ring standing on its edge with a little red stone (240 x 260)
  return svg(240, 260, [
    piece(ring(120, 150, 100, 100, 26), C.gold, { f: 's1', rule: 'evenodd' }),
    layer('t', [flat(ribbon([[40, 130], [70, 70], [120, 52]], 10, 4), C.goldPale)], { op: 0.8 }),
    piece(blob([[86, 56], [120, 10], [154, 56], [120, 76]], 0.6), C.red, { f: 's2' }),
    layer('t', [flat(ellipsePath(110, 38, 8, 12), '#f7a08e')]),
  ]);
}
function bellyCoin() { // a coin leaning on its edge (260 x 280)
  return svg(260, 280, [
    piece(ellipsePath(140, 150, 108, 122), '#b98a2a', { f: 'p1' }),
    piece(ellipsePath(128, 146, 104, 120), C.amber, { f: 's1' }),
    layer('t', [flat(ring(128, 146, 84, 98, 8), C.gold), flat(star(128, 146, 44, 20), C.gold), flat(ribbon([[60, 110], [80, 60], [120, 40]], 10, 4), C.goldPale)]),
  ]);
}
function bellyBottle() { // a small corked bottle lying on its side (460 x 220)
  return svg(460, 220, [
    piece(blob([[30, 110], [44, 40], [200, 30], [290, 70], [370, 84], [370, 136], [290, 150], [200, 190], [44, 180]], 0.8), '#5fa58f', { f: 'p1' }),
    layer('t', [flat(ribbon([[70, 62], [180, 52], [260, 76]], 16, 6), '#c9ece0'), flat(ellipsePath(140, 120, 60, 40), C.goldPale)], { op: 0.6 }),
    piece(rrect(360, 88, 80, 44, 12), C.woodPale, { f: 's2' }),
    layer('t', [flat(rrect(110, 92, 90, 56, 8), C.cream), flat(heart(155, 120, 14), C.red)]),
  ]);
}
function bellyKey() { // an old key (360 x 140)
  return svg(360, 140, [
    piece(ring(70, 70, 56, 56, 18), C.gold, { f: 's1', rule: 'evenodd' }),
    piece(rrect(116, 58, 220, 24, 10), C.gold, { f: 's2' }),
    piece(poly([[280, 78], [280, 124], [304, 124], [304, 104], [320, 104], [320, 78]]), C.gold, { f: 't' }),
    layer('t', [flat(ribbon([[30, 56], [50, 26], [80, 18]], 8, 4), C.goldPale)], { op: 0.8 }),
  ]);
}

// =================================================================================================
// THE FIREPLACE (same house as the toy room)
// =================================================================================================
const HF = {
  plaster: '#f1e2c8', plasterLo: '#dcc6a4', tile: '#f3f0e8', cobalt: '#4f6fa8', cobaltLo: '#3b5688',
  mantel: '#7d4b31', mantelHi: '#a0673f', mantelLo: '#5a3422',
  soot: '#2a1d1c', sootLo: '#1d1414', brick: '#7a3a2c', brickLo: '#5b2a21', brickHi: '#93503a',
  iron: '#3a3236', ironHi: '#5c5257', brass: BRASS, brassHi: BRASS_HI,
  flameOut: '#e2533a', flame: '#f39a3c', flameIn: C.amber, flameCore: '#fff0b8', ember: '#ff8a3a',
  floor: '#a8693f', floorLo: '#8d5532', floorHi: '#bd7d4c',
};
// a blue-and-white tile (s x s) with a little four-petal flower
const tile = (x, y, sz) => [flat(rrect(x + 3, y + 3, sz - 6, sz - 6, 6), HF.tile)];
const tileMark = (x, y, sz) => {
  const cx = x + sz / 2, cy = y + sz / 2;
  return [
    ...[0, 1, 2, 3].map((k) => { const a = (k / 4) * TAU; return flat(ellipsePath(cx + Math.cos(a) * sz * 0.17, cy + Math.sin(a) * sz * 0.17, sz * 0.15, sz * 0.09), HF.cobalt, { rot: (a * 180) / Math.PI, at: [cx + Math.cos(a) * sz * 0.17, cy + Math.sin(a) * sz * 0.17] }); }),
    flat(ellipsePath(cx, cy, sz * 0.07), C.mustard),
    ...[[x + 6, y + 6], [x + sz - 6, y + 6], [x + 6, y + sz - 6], [x + sz - 6, y + sz - 6]].map(([a, b]) => flat(ellipsePath(a, b, sz * 0.09), HF.cobaltLo)),
  ];
};
// The fireplace (2800 x 1480): mantel shelf (top at y 100), tiled pillars and frieze, the opening
// from x 600 to 2200 and y 420 to 1420 with a sooty brick firebox, a stone plinth below.
function hearthSurround() {
  const tiles = [], marks = [], bricks = [];
  const tileBlock = (x0, y0, cols, rows, sz) => { for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { tiles.push(...tile(x0 + c * sz, y0 + r * sz, sz)); marks.push(...tileMark(x0 + c * sz, y0 + r * sz, sz)); } };
  tileBlock(190, 300, 4, 13, 80);
  tileBlock(2290, 300, 4, 13, 80);
  tileBlock(640, 270, 19, 1, 80);
  for (let r = 0; r < 12; r++) for (let x = 760 + (r % 2) * 60; x < 2040; x += 120) bricks.push(flat(rrect(x, 540 + r * 70, 112, 62, 8), r % 3 ? HF.brick : HF.brickHi));
  const open = blob([[600, 1440], [600, 560], [640, 450], [760, 420], [2040, 420], [2160, 450], [2200, 560], [2200, 1440]], 0.25);
  return svg(2800, 1480, [
    // the plaster front with its pillars
    piece(rrect(120, 220, 2560, 1220, 10), HF.plaster, { f: 'p0' }),
    layer('t', [flat(rrect(120, 220, 2560, 40, 0), HF.plasterLo)], { op: 0.6 }),
    layer('s1', tiles),
    layer('t', marks),
    // the opening: soot, the brick back, its glow
    piece(open, HF.soot, { f: 'p1' }),
    `<defs><clipPath id="hopen"><path d="${open}"/></clipPath></defs><g clip-path="url(#hopen)">`,
    layer('t', [flat(poly([[760, 520], [2040, 520], [2040, 1380], [760, 1380]]), HF.brickLo)]),
    layer('t', bricks, { op: 0.9 }),
    layer('t', [flat(poly([[600, 420], [760, 520], [760, 1380], [600, 1480]]), HF.sootLo), flat(poly([[2200, 420], [2040, 520], [2040, 1380], [2200, 1480]]), HF.sootLo)], { op: 0.9 }),
    layer('t', [flat(rrect(560, 400, 1680, 260, 0), HF.soot)], { op: 0.75 }),
    layer('t', halo(1400, 1300, 640, 360, HF.ember, 6, 0.08)),
    layer('t', [flat(poly([[760, 1380], [2040, 1380], [2200, 1480], [600, 1480]]), '#3a2622')]),
    '</g>',
    // a rim of brass round the opening
    layer('s2', [flat(ribbon([[602, 1420], [602, 560], [640, 452], [760, 422], [2040, 422], [2160, 452], [2198, 560], [2198, 1420]], 22), HF.brass)]),
    // the mantel shelf, its moulding and corbels
    layer('p2', [flat(rrect(150, 170, 2500, 60, 10), HF.mantelLo), flat(blob([[170, 230], [440, 230], [420, 290], [190, 290]], 0.6), HF.mantel), flat(blob([[2360, 230], [2630, 230], [2610, 290], [2380, 290]], 0.6), HF.mantel)]),
    piece(rrect(0, 96, 2800, 84, 18), HF.mantel, { f: 'p1' }),
    layer('t', [flat(rrect(10, 100, 2780, 16, 8), HF.mantelHi)], { op: 0.8 }),
    // the plinth stones
    piece(rrect(110, 1420, 520, 60, 8), HF.plasterLo, { f: 's1' }),
    piece(rrect(2170, 1420, 520, 60, 8), HF.plasterLo, { f: 's1' }),
  ]);
}
// the raised hearth stone in front of the opening (2300 x 160): top surface y 20 to 70
function hearthStone() {
  return svg(2300, 160, [
    piece(rrect(0, 60, 2300, 100, 8), '#b7a184', { f: 'p0' }),
    piece(rrect(0, 16, 2300, 60, 16), '#dcc9ab', { f: 'p1' }),
    layer('t', [600, 1150, 1700].map((x) => flat(rrect(x, 70, 10, 90, 4), '#9c876c'))),
  ]);
}
// the iron fire basket with andirons, logs and glowing coals (1000 x 560); logs lie at about y 190
function hearthGrate() {
  const bars = [];
  for (let x = 170; x <= 830; x += 60) bars.push(flat(rrect(x, 250, 20, 200, 8), HF.iron));
  return svg(1000, 560, [
    // coals and logs inside
    piece(blob([[160, 300], [220, 210], [500, 180], [780, 210], [840, 300]], 0.8), '#5a2a22', { f: 's1' }),
    layer('t', [[260, 250], [360, 230], [470, 260], [580, 236], [690, 252], [760, 270], [320, 280], [640, 286]].map(([x, y]) => flat(ellipsePath(x, y, 46, 26), HF.ember))),
    layer('t', [[260, 250], [470, 260], [690, 252]].map(([x, y]) => flat(ellipsePath(x, y, 22, 12), HF.flameCore))),
    piece(ribbon([[170, 200], [500, 150], [830, 190]], 74, 66), '#6d4127', { f: 'p1' }),
    layer('t', [flat(ellipsePath(170, 200, 34, 36), '#c99460'), flat(ring(170, 200, 22, 24, 6), '#8a5a36'), flat(ribbon([[220, 180], [500, 136], [790, 170]], 10, 6), '#8a5a36')]),
    piece(ribbon([[250, 140], [520, 100], [760, 150]], 64, 56), '#5d3820', { f: 's2' }),
    layer('t', [flat(ellipsePath(760, 150, 30, 32), '#c99460'), flat(ribbon([[300, 128], [520, 94], [720, 136]], 8, 5), '#8a5a36')]),
    // the basket
    layer('s1', bars),
    piece(rrect(140, 250, 720, 34, 14), HF.iron, { f: 's2' }),
    piece(rrect(140, 430, 720, 34, 14), HF.iron, { f: 's2' }),
    layer('s1', [flat(ribbon([[180, 460], [150, 540]], 26, 22), HF.iron), flat(ribbon([[820, 460], [850, 540]], 26, 22), HF.iron)]),
    // the andirons with brass knobs
    ...[70, 930].flatMap((x) => [
      piece(rrect(x - 20, 170, 40, 360, 14), HF.iron, { f: 's2' }),
      piece(blob([[x - 70, 556], [x - 40, 500], [x + 40, 500], [x + 70, 556]], 0.7), HF.iron, { f: 's1' }),
      piece(ellipsePath(x, 150, 46), HF.brass, { f: 's1' }),
      layer('t', [flat(ellipsePath(x - 14, 136, 14, 10), HF.brassHi)]),
    ]),
  ]);
}
// a cluster of flame tongues (900 x 900); its base along the bottom
function hearthFire() {
  const tongue = (cx, h, w, lean = 0) => blob([[cx - w / 2, 900], [cx - w * 0.5, 900 - h * 0.35], [cx - w * 0.2 + lean * 0.4, 900 - h * 0.7], [cx + lean, 900 - h], [cx + w * 0.3 + lean * 0.3, 900 - h * 0.6], [cx + w * 0.5, 900 - h * 0.3], [cx + w / 2, 900]], 0.8);
  return svg(900, 900, [
    piece(tongue(450, 860, 700, 30), HF.flameOut, { f: 'p1' }),
    layer('t', [flat(tongue(250, 620, 300, -40), HF.flameOut), flat(tongue(660, 680, 320, 50), HF.flameOut)]),
    piece(tongue(440, 680, 520, -20), HF.flame, { f: 's1' }),
    layer('t', [flat(tongue(300, 460, 220, -30), HF.flame), flat(tongue(610, 500, 240, 30), HF.flame)]),
    piece(tongue(450, 460, 340, 10), HF.flameIn, { f: 's2' }),
    layer('t', [flat(tongue(450, 260, 200, 0), HF.flameCore)]),
  ]);
}
// sparks (260 x 460)
function hearthSparks() {
  const pts = [[60, 420, 9], [130, 330, 7], [80, 240, 6], [170, 180, 8], [120, 90, 5], [210, 40, 6], [200, 290, 5]];
  return svg(260, 460, [layer('t', pts.map(([x, y, r]) => flat(star4(x, y, r * 2.2), r > 6 ? C.goldPale : C.amber)))]);
}
// a mantel clock (400 x 480)
function mantelClock() {
  const ticks = Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * TAU; return flat(ellipsePath(200 + Math.cos(a) * 96, 190 + Math.sin(a) * 96, i % 3 ? 5 : 9), C.ink); });
  return svg(400, 480, [
    piece(blob([[30, 460], [36, 200], [80, 70], [200, 20], [320, 70], [364, 200], [370, 460]], 0.6), HF.mantel, { f: 'p1' }),
    layer('t', [flat(blob([[40, 300], [50, 190], [90, 90], [130, 70], [90, 200], [80, 300]], 0.8), HF.mantelHi)], { op: 0.6 }),
    piece(ellipsePath(200, 190, 124), HF.brass, { f: 's1' }),
    piece(ellipsePath(200, 190, 108), C.cream, { f: 's2' }),
    layer('t', ticks),
    layer('t', [flat(ribbon([[200, 190], [200, 116]], 10, 6), C.ink), flat(ribbon([[200, 190], [252, 214]], 10, 6), C.ink), flat(ellipsePath(200, 190, 10), HF.brass)]),
    piece(rrect(140, 330, 120, 100, 14), HF.mantelLo, { f: 's1' }),
    layer('t', [flat(ribbon([[200, 334], [200, 396]], 4), HF.brass), flat(ellipsePath(200, 400, 18), HF.brassHi)]),
    piece(rrect(10, 448, 380, 32, 10), HF.brass, { f: 's2' }),
    piece(ellipsePath(200, 24, 26), HF.brass, { f: 't' }),
  ]);
}
// a porcelain dog figurine sitting on a little gold base (300 x 320)
function chinaDog() {
  return svg(300, 320, [
    piece(rrect(30, 270, 240, 44, 14), C.gold, { f: 's1' }),
    piece(blob([[80, 276], [70, 190], [100, 140], [170, 130], [210, 170], [220, 276]], 0.8), C.white, { f: 'p1' }),
    piece(ellipsePath(170, 106, 66, 58), C.white, { f: 's1' }),
    layer('t', [flat(blob([[110, 70], [90, 100], [96, 160], [124, 130], [130, 80]], 0.8), '#6c86b8'), flat(blob([[226, 70], [250, 100], [244, 160], [216, 130], [210, 80]], 0.8), '#6c86b8')]),
    layer('t', [flat(ellipsePath(150, 104, 9), C.ink), flat(ellipsePath(194, 104, 9), C.ink), flat(ellipsePath(172, 128, 12, 8), C.ink), flat(ellipsePath(132, 124, 12, 8), C.blush), flat(ellipsePath(212, 124, 12, 8), C.blush), flat(rrect(108, 156, 120, 16, 8), C.red), flat(ellipsePath(168, 176, 10), C.gold)]),
    layer('t', [flat(ellipsePath(120, 220, 26, 20), '#6c86b8'), flat(ellipsePath(190, 240, 16, 14), '#6c86b8')], { op: 0.8 }),
  ]);
}
// a little blue vase of flowers (260 x 440)
function flowerVase() {
  return svg(260, 440, [
    layer('t', [flat(ribbon([[130, 260], [100, 140], [70, 70]], 8, 5), C.moss), flat(ribbon([[130, 260], [140, 120], [150, 40]], 8, 5), C.moss), flat(ribbon([[130, 260], [180, 150], [210, 90]], 8, 5), C.moss)]),
    ...[[70, 70, C.coral], [150, 40, C.goldPale], [210, 90, C.mauve]].flatMap(([x, y, c]) => [layer('t', [0, 1, 2, 3, 4].map((i) => { const a = (i / 5) * TAU; return flat(ellipsePath(x + Math.cos(a) * 18, y + Math.sin(a) * 18, 16), c); })), layer('t', [flat(ellipsePath(x, y, 10), C.amber)])]),
    piece(blob([[90, 250], [170, 250], [160, 290], [210, 350], [190, 430], [70, 430], [50, 350], [100, 290]], 0.8), HF.cobalt, { f: 'p1' }),
    layer('t', [flat(ribbon([[60, 360], [130, 346], [200, 360]], 14), HF.tile), flat(ribbon([[80, 320], [90, 400]], 10, 6), '#8aa4d4')], { op: 0.8 }),
  ]);
}
// the fire irons on their stand (560 x 1260)
function fireTools() {
  return svg(560, 1260, [
    piece(ribbon([[150, 120], [140, 700], [130, 1080]], 18, 22), HF.iron, { f: 's2' }),
    piece(blob([[110, 1080], [160, 1060], [200, 1150], [120, 1160]], 0.6), HF.iron, { f: 's1' }),
    piece(ribbon([[400, 130], [410, 700], [420, 1080]], 18, 22), HF.iron, { f: 's2' }),
    layer('t', [flat(rrect(390, 1060, 60, 120, 20), HF.brass), ...Array.from({ length: 6 }, (_, i) => flat(ribbon([[396 + i * 10, 1170], [390 + i * 12, 1220]], 6, 3), '#4a3a30'))]),
    piece(rrect(265, 70, 30, 1080, 12), HF.brass, { f: 'p1' }),
    piece(rrect(110, 100, 340, 34, 14), HF.brass, { f: 's1' }),
    layer('t', [flat(ellipsePath(150, 110, 24), HF.brassHi), flat(ellipsePath(400, 110, 24), HF.brassHi), flat(ellipsePath(280, 50, 40), HF.brass)]),
    piece(blob([[120, 1250], [180, 1160], [380, 1160], [440, 1250]], 0.7), HF.brass, { f: 's1' }),
  ]);
}
// a braided oval rug (2400 x 380), seen low; its rings run red, mustard, teal, cream
function braidedRug() {
  const cols = ['#b8473a', C.mustard, C.teal, C.cream, '#b8473a', C.mustard, C.coral];
  return svg(2400, 380, [
    ...cols.map((c, i) => (i === 0 ? piece(ellipsePath(1200, 200, 1180, 175), c, { f: 'p1' }) : layer('t', [flat(ellipsePath(1200, 200 + i * 2, 1180 - i * 150, 175 - i * 23), c)]))),
    layer('t', Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * TAU; return flat(ellipsePath(1200 + Math.cos(a) * 1110, 200 + Math.sin(a) * 162, 20, 8), '#8f3329'); }), { op: 0.6 }),
  ]);
}
// warm floorboards (4400 x 420); one long piece
function hearthFloor() {
  const W = 4400, R = rng(131), boards = [];
  for (let r = 0; r < 4; r++) { const y = 10 + r * 100; for (let x = -(r % 2) * 300; x < W; x += 600 + R() * 300) boards.push(flat(rrect(x + 4, y, 590, 92, 8), R() < 0.4 ? HF.floorHi : HF.floor)); }
  return svg(W, 420, [
    piece(rrect(-20, 0, W + 40, 420, 0), HF.floorLo, { f: 'p0' }),
    layer('t', boards),
    layer('t', [flat(rrect(-20, 0, W + 40, 30, 0), '#6b3f25')], { op: 0.6 }),
  ]);
}
// the arm and front leg of a plum armchair, close to the lens (1200 x 1400)
function armchairNear() {
  return svg(1200, 1400, [
    piece(blob([[0, 300], [500, 280], [900, 340], [1080, 420], [1100, 560], [960, 640], [0, 640]], 0.7), C.plum, { f: 'p1' }),
    piece(ellipsePath(1000, 500, 170, 150), C.plum, { f: 's1' }),
    layer('t', [flat(ring(1000, 500, 110, 96, 26), C.plumDeep), flat(ribbon([[60, 340], [500, 320], [880, 380]], 26, 14), C.mauve)], { op: 0.8 }),
    piece(rrect(0, 620, 980, 420, 20), C.plumDeep, { f: 'p2' }),
    layer('t', [[200, 760], [440, 760], [680, 760], [320, 900], [560, 900], [800, 900]].map(([x, y]) => flat(ellipsePath(x, y, 18), C.gold))),
    piece(rrect(0, 1030, 1000, 70, 20), C.gold, { f: 's1' }),
    layer('t', Array.from({ length: 24 }, (_, i) => flat(rrect(i * 42, 1090, 26, 70, 12), C.goldPale))),
    piece(blob([[760, 1100], [900, 1100], [880, 1300], [840, 1400], [790, 1400], [770, 1300]], 0.7), HF.mantel, { f: 's2' }),
  ]);
}
// a wicker basket of logs (760 x 620)
function logBasket() {
  const weave = [];
  for (let r = 0; r < 6; r++) for (let x = 60 + (r % 2) * 50; x < 700; x += 100) weave.push(flat(ellipsePath(x, 330 + r * 46, 46, 18), r % 2 ? '#c89a5a' : '#b5864a'));
  return svg(760, 620, [
    piece(ribbon([[150, 300], [380, 40], [610, 300]], 30), '#a87a42', { f: 's1' }),
    ...[[220, 250], [380, 230], [530, 260], [300, 200], [460, 190]].flatMap(([x, y], i) => [piece(ellipsePath(x, y, 80, 70), i % 2 ? '#8a5a36' : '#7a4c2c', { f: 's2' }), layer('t', [flat(ellipsePath(x, y, 56, 48), '#d6a46a'), flat(ring(x, y, 34, 28, 6), '#b07c48')])]),
    piece(blob([[30, 300], [730, 300], [690, 600], [70, 600]], 0.3), '#b5864a', { f: 'p1' }),
    layer('t', weave),
    piece(rrect(20, 290, 720, 40, 18), '#c89a5a', { f: 's2' }),
  ]);
}

// =================================================================================================
export const files = {
  'el-toyroom-wall': roomWall(false),
  'el-toyroom-wall-warm': roomWall(true),
  'el-toyroom-window': toyWindow,
  'el-toyroom-sill': toySill,
  'el-toyroom-curtain': toyCurtain,
  'el-toyroom-moonbeam': moonbeam,
  'el-toyroom-moonglow': glowEl(800, 800, N.moonGlow, 8, 0.07),
  'el-toyroom-moonpool': glowEl(1200, 300, N.beam, 6, 0.08),
  'el-toyroom-table': toyTable,
  'el-toy-castle': paperCastle,
  'el-toy-lake': mirrorLake,
  'el-toy-tree-round': paperTree('round'),
  'el-toy-tree-cone': paperTree('cone'),
  'el-toy-swan': waxSwan,
  'el-toy-snuffbox': snuffBox,
  'el-toy-soldier-box': soldierBox,
  'el-toy-blocks': toyBlocks,
  'el-toy-ball': toyBall,
  'el-toy-drum': toyDrum,
  'el-toy-top': toyTop,
  'el-toy-duck': toyDuck,
  'el-giant-lamp': giantLamp,
  'el-giant-books': giantBooks,
  'el-giant-pencil': giantPencil,
  'el-gutter-far-street': gutterFarStreet,
  'el-gutter-pavement': gutterPavement,
  'el-gutter-lamppost': lampPost,
  'el-gutter-boots': rainBoots,
  'el-gutter-kerb': gutterKerb,
  'el-gutter-drain': drainMouth,
  'el-gutter-water': gutterWater,
  'el-gutter-ripples': gutterRipples,
  'el-paper-boat': paperBoatSail,
  'el-paper-boat-front': paperBoatFront,
  'el-gutter-leaf': floatLeaf,
  'el-gutter-match': floatMatch,
  'el-gutter-cobbles': gutterCobbles,
  'el-gutter-cobble-near': nearCobble,
  'el-gutter-puddle': gutterPuddle,
  'el-gutter-weed': crackWeed,
  'el-gutter-drop': waterDrop,
  'el-gutter-foam': drainFoam,
  'el-gutter-snail': snail,
  'el-belly-wall': bellyWall,
  'el-belly-rib-arch': ribArch(0),
  'el-belly-rib-arch-mid': ribArch(0.35),
  'el-belly-rib-arch-far': ribArch(0.62),
  'el-belly-shade': bellyShade,
  'el-belly-spine': bellySpine,
  'el-belly-floor': bellyFloor,
  'el-belly-near-rib': nearRib,
  'el-belly-gills': gillLight,
  'el-belly-glow': glowEl(1000, 1000, '#ffcfb8', 10, 0.05),
  'el-belly-button': bellyButton,
  'el-belly-ring': bellyRing,
  'el-belly-coin': bellyCoin,
  'el-belly-bottle': bellyBottle,
  'el-belly-key': bellyKey,
  'el-hearth-surround': hearthSurround,
  'el-hearth-stone': hearthStone,
  'el-hearth-grate': hearthGrate,
  'el-hearth-fire': hearthFire,
  'el-hearth-sparks': hearthSparks,
  'el-hearth-glow': glowEl(1600, 1200, '#ffb766', 10, 0.06),
  'el-hearth-clock': mantelClock,
  'el-hearth-dog': chinaDog,
  'el-hearth-vase': flowerVase,
  'el-hearth-tools': fireTools,
  'el-hearth-rug': braidedRug,
  'el-hearth-floor': hearthFloor,
  'el-hearth-armchair': armchairNear,
  'el-hearth-logs': logBasket,
  'el-gutter-sunbreak': glowEl(900, 900, '#fff3c4', 8, 0.1),
};
