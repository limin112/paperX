// The Snow Queen's palace: halls of ice under the northern lights, a frozen lake cracked into a
// thousand pieces, her crystal throne, the ice pieces Kai lays out. Deep blues so the pale queen
// stands out. Shapes and colours only.   node tools/elements.mjs ice
import { C, blob, poly, rrect, ellipsePath, piece, flat, flatStrip, layer, ribbon, svg, rng } from '../kit.mjs';

// deep blue ice; the palette has nothing this cold
const NIGHT = '#1a2350', ICE_DARK = '#1f3766', ICE_DEEP = '#2b4f86', ICE = '#4f80b8', ICE_MID = '#7aa9d6', ICE_PALE = '#bcdcf0', ICE_GLOW = '#e6f5fb';
const LAKE = '#3a6aa2', LAKE_B = '#4577ad', LAKE_C = '#33609a', LAKE_LINE = '#a9d2ec';
const AURORA_G = '#7fe0c0', AURORA_T = '#5cc8d8', AURORA_P = '#d39be0';
const TAU = Math.PI * 2;

// ---- northern lights: three wavy veils (2400 x 700) ---------------------------------------------
function aurora() {
  const veil = (y0, amp, w0, w1, ph, color) => {
    const pts = [];
    for (let x = -40; x <= 2440; x += 120) pts.push([x, y0 + amp * Math.sin(x / 380 + ph) + amp * 0.4 * Math.sin(x / 170 + ph * 2)]);
    return flat(ribbon(pts, w0, w1), color);
  };
  const curtains = [];
  for (let x = 60; x < 2400; x += 70) {
    const y = 330 + 90 * Math.sin(x / 380 + 1) + 36 * Math.sin(x / 170 + 2);
    curtains.push(flat(rrect(x, y - 40, 18, 150 + 60 * Math.sin(x / 90), 9), AURORA_G));
  }
  return svg(2400, 700, [
    layer('p0', [veil(250, 90, 140, 60, 0.4, AURORA_T)], { op: 0.55 }),
    layer('p1', curtains, { op: 0.35 }),
    layer('p2', [veil(330, 90, 110, 40, 1, AURORA_G)], { op: 0.6 }),
    layer('s1', [veil(170, 70, 60, 20, 2.2, AURORA_P)], { op: 0.5 }),
  ]);
}

// ---- far ice spires seen through the arches, tiles along x (period 400), 2000 x 900 -------------
function spiresFar() {
  const shapes = [], lights = [];
  const unit = [[60, 420, 70], [150, 700, 90], [250, 520, 64], [330, 300, 56]]; // [x, height, width]
  for (let k = 0; k < 5; k++) for (const [x, h, w] of unit) {
    const cx = k * 400 + x;
    shapes.push(flat(poly([[cx - w / 2, 900], [cx - w / 2, 900 - h * 0.7], [cx, 900 - h], [cx + w / 2, 900 - h * 0.7], [cx + w / 2, 900]]), ICE_DEEP));
    lights.push(flat(poly([[cx, 900 - h + 20], [cx + w / 2 - 6, 900 - h * 0.7], [cx + w / 2 - 6, 900], [cx + 4, 900]]), ICE));
  }
  return svg(2000, 900, [
    piece(poly([[-20, 920], [-20, 760], ...Array.from({ length: 21 }, (_, i) => [i * 100, 740 + 30 * Math.sin((TAU * i * 100) / 400)]), [2020, 760], [2020, 920]]), ICE_DARK, { f: 'p0' }),
    layer('p1', shapes),
    layer('s1', lights, { op: 0.7 }),
  ]);
}

// ---- the hall: tall pointed arches on ice columns, tiles along x (period 500), 2000 x 1600 --------
function iceArches() {
  const cols = [], ribs = [], hi = [], caps = [];
  for (let k = 0; k < 4; k++) {
    const cx = 250 + k * 500;
    cols.push(flat(rrect(cx - 70, 560, 140, 1060, 18), ICE));
    hi.push(flat(rrect(cx - 50, 600, 34, 980, 14), ICE_MID));
    caps.push(flat(rrect(cx - 92, 540, 184, 46, 16), ICE_PALE), flat(rrect(cx - 92, 1560, 184, 50, 16), ICE_PALE));
  }
  // the wall above the arches: a band with pointed openings between the columns
  const band = [[-20, -20], [2020, -20], [2020, 560]];
  for (let k = 4; k >= -1; k--) {
    const a = 250 + k * 500 + 70, b = 250 + (k - 1) * 500 - 70, m = (a + b) / 2;
    band.push([a, 560], [a - 30, 330], [m, 130], [b + 30, 330], [b, 560]);
  }
  band.push([-20, 560]);
  for (let k = -1; k < 4; k++) {
    const a = 250 + k * 500 + 70, b = a + 360, m = (a + b) / 2;
    ribs.push(flat(ribbon([[a, 560], [a + 26, 330], [m, 128], [b - 26, 330], [b, 560]], 26, 26), ICE_PALE));
  }
  return svg(2000, 1640, [
    piece(poly(band), ICE_DEEP, { f: 'p0' }),
    layer('p1', cols),
    layer('s1', ribs),
    layer('s2', caps),
    layer('t', hi, { op: 0.8 }),
  ]);
}

// ---- a row of icicles to hang under the hall's top edge, tiles along x (period 200), 2000 x 360 ---
function icicles() {
  const R = rng(5);
  const unit = Array.from({ length: 6 }, (_, i) => [i * 33 + 10 + R() * 10, 80 + R() * 240, 18 + R() * 16]);
  const back = [], front = [];
  for (let k = 0; k < 10; k++) unit.forEach(([x, h, w], i) => {
    const cx = k * 200 + x;
    (i % 2 ? front : back).push(flat(poly([[cx - w / 2, 0], [cx + w / 2, 0], [cx + 2, h], [cx - 2, h]]), i % 2 ? ICE_PALE : ICE_MID));
  });
  return svg(2000, 360, [
    piece(rrect(-20, -20, 2040, 46, 0), ICE_PALE, { f: 'p0' }),
    layer('p1', back),
    layer('s1', front),
  ]);
}

// ---- the icy floor with soft drifts, tiles along x (period 500), 2000 x 700 -----------------------
function iceFloor() {
  const top = (x) => 80 + 18 * Math.sin((TAU * x) / 500) + 8 * Math.sin((TAU * x) / 250 + 1);
  const edge = [];
  for (let x = -20; x <= 2020; x += 10) edge.push([x, top(x)]);
  const R = rng(19), glints = [];
  for (let i = 0; i < 28; i++) {
    const x = 40 + R() * 1920, y = 180 + R() * 480, w = 50 + R() * 80;
    glints.push(flat(ribbon([[x, y], [x + w, y - 4]], 6, 2), ICE_PALE));
  }
  return svg(2000, 700, [
    piece(poly([[2020, 720], [-20, 720], ...edge]), ICE_MID, { f: 'p0' }),
    piece(poly([[2020, 720], [-20, 720], ...edge.map(([x, y]) => [x, y + 40])]), ICE, { f: 'p1' }),
    layer('t', glints, { op: 0.6 }),
  ]);
}

// ---- the frozen lake: a flat oval of ice cracked into a mosaic (2400 x 640) -----------------------
function frozenLake() {
  const cx = 1200, cy = 330, rx = 1120, ry = 270;
  const R = rng(23);
  // crack points wander a little, so the pieces look broken rather than ruled
  const jit = new Map();
  const at = (r, a) => {
    const key = `${r.toFixed(2)}:${(((a % TAU) + TAU) % TAU).toFixed(2)}`;
    if (!jit.has(key)) jit.set(key, r === 0 || r > 0.89 ? [0, 0] : [(R() - 0.5) * 0.07, (R() - 0.5) * 0.12]);
    const [dr, da] = jit.get(key);
    return [cx + Math.cos(a + da) * rx * (r + dr), cy + Math.sin(a + da) * ry * (r + dr)];
  };
  const tiles = [];
  const rings = [0, 0.22, 0.42, 0.6, 0.76, 0.9];
  for (let i = 0; i < rings.length - 1; i++) {
    const n = 5 + i * 5 + Math.floor(R() * 3), off = R();
    for (let j = 0; j < n; j++) {
      const a0 = ((j + off) / n) * TAU, a1 = ((j + 1 + off) / n) * TAU;
      const pts = i === 0 ? [at(0, 0), at(rings[1], a0), at(rings[1], a1)] : [at(rings[i], a0), at(rings[i + 1], a0), at(rings[i + 1], a1), at(rings[i], a1)];
      const c = pts.reduce((s, p) => [s[0] + p[0] / pts.length, s[1] + p[1] / pts.length], [0, 0]);
      const shrink = pts.map(([x, y]) => [c[0] + (x - c[0]) * 0.9, c[1] + (y - c[1]) * 0.86]);
      tiles.push(flat(poly(shrink), [LAKE, LAKE_B, LAKE_C][Math.floor(R() * 3)]));
    }
  }
  const shine = [[-0.5, -0.4, 300], [0.2, -0.55, 220], [0.5, 0.1, 260]].map(([u, v, w]) => {
    const [x, y] = [cx + u * rx * 0.7, cy + v * ry * 0.7];
    return flat(ribbon([[x - w / 2, y + 10], [x + w / 2, y - 10]], 10, 4), ICE_GLOW);
  });
  return svg(2400, 640, [
    piece(ellipsePath(cx, cy + 14, rx + 60, ry + 40), ICE_PALE, { f: 'p0' }),
    piece(ellipsePath(cx, cy, rx, ry), LAKE_LINE, { f: 'p1' }),
    layer('s1', tiles),
    layer('t', shine, { op: 0.7 }),
  ]);
}

// ---- the Snow Queen's throne: a fan of crystal shards (760 x 1000) -------------------------------
function iceThrone() {
  const shards = [];
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (0.18 + (i / 8) * 0.64), len = 560 + 200 * Math.sin((i / 8) * Math.PI), w = 70;
    const bx = 380 + Math.cos(a) * 60, by = 620, tx = 380 + Math.cos(a) * len * 0.75, ty = by - Math.sin(a) * len;
    const nx = -Math.sin(a) * w / 2, ny = -Math.cos(a) * w / 2;
    shards.push({ i, pts: [[bx - nx, by + ny], [tx - nx * 0.5, ty + ny * 0.5 + 40], [tx, ty], [tx + nx * 0.5, ty - ny * 0.5 + 40], [bx + nx, by - ny]] });
  }
  return svg(760, 1000, [
    layer('p0', shards.map(({ pts }) => flat(poly(pts.map(([x, y]) => [x + (x - 380) * 0.12, y - 10])), ICE_DEEP))),
    layer('p1', shards.map(({ pts, i }) => flat(poly(pts), i % 2 ? ICE : ICE_MID))),
    layer('t', shards.map(({ pts }) => flat(poly([pts[1], pts[2], [(pts[2][0] + pts[4][0]) / 2, (pts[2][1] + pts[4][1]) / 2]]), ICE_GLOW)), { op: 0.7 }),
    // seat and steps
    piece(blob([[190, 640], [570, 640], [600, 720], [160, 720]], 0.5), ICE_PALE, { f: 's1' }),
    piece(rrect(220, 700, 320, 120, 18), ICE_MID, { f: 's2' }),
    piece(rrect(140, 820, 480, 80, 18), ICE, { f: 'p2' }),
    piece(rrect(80, 890, 600, 90, 20), ICE_DEEP, { f: 'p3' }),
    layer('t', [flat(rrect(250, 720, 260, 14, 7), ICE_GLOW), flat(rrect(170, 834, 420, 12, 6), ICE_PALE), flat(rrect(110, 904, 540, 12, 6), ICE_MID)]),
  ]);
}

// ---- the flat ice pieces Kai lays out into a word (720 x 220) -------------------------------------
function icePieces() {
  const R = rng(31), out = [];
  const shapes = [
    (x, y, s) => [[x, y - 30 * s], [x + 40 * s, y], [x, y + 30 * s], [x - 40 * s, y]],
    (x, y, s) => [[x - 36 * s, y + 26 * s], [x, y - 34 * s], [x + 36 * s, y + 26 * s]],
    (x, y, s) => [[x - 34 * s, y - 22 * s], [x + 34 * s, y - 22 * s], [x + 34 * s, y + 22 * s], [x - 34 * s, y + 22 * s]],
  ];
  // a row of laid pieces (the word he cannot finish) and a loose heap beside it
  for (let i = 0; i < 7; i++) out.push({ pts: shapes[i % 3](80 + i * 78, 80 + (R() - 0.5) * 8, 0.9), c: i % 2 ? ICE_PALE : ICE_GLOW });
  for (let i = 0; i < 9; i++) out.push({ pts: shapes[i % 3](200 + R() * 420, 150 + R() * 50, 0.6 + R() * 0.3), c: [ICE_MID, ICE_PALE, ICE_GLOW][i % 3] });
  return svg(720, 220, [
    layer('s1', out.map(({ pts }) => flat(poly(pts.map(([x, y]) => [x + 4, y + 6])), ICE_DEEP)), { op: 0.6 }),
    layer('s2', out.map(({ pts, c }) => flat(poly(pts), c))),
  ]);
}

// ---- a cluster of standing crystals (520 x 560) -------------------------------------------------
function crystal(cx, base, h, w, lean) {
  const tx = cx + lean, ty = base - h;
  return { body: [[cx - w / 2, base], [cx - w / 2 + lean * 0.8, ty + w * 0.6], [tx, ty], [cx + w / 2 + lean * 0.8, ty + w * 0.6], [cx + w / 2, base]], face: [[tx, ty], [cx + w / 2 + lean * 0.8, ty + w * 0.6], [cx + w / 2, base], [cx + lean * 0.2, base]] };
}
function crystalCluster(dark = false) {
  const list = [[260, 540, 440, 110, 10], [170, 540, 300, 90, -60], [360, 540, 330, 96, 60], [100, 540, 170, 70, -50], [440, 540, 200, 72, 40]].map(([cx, b, h, w, l]) => crystal(cx, b, h, w, l));
  const [c0, c1, c2] = dark ? [ICE_DARK, ICE_DEEP, ICE] : [ICE, ICE_MID, ICE_GLOW];
  return svg(520, 560, [
    layer('p0', list.slice(1).map((k) => flat(poly(k.body), c0))),
    layer('p1', [flat(poly(list[0].body), c0)]),
    layer('s1', list.map((k) => flat(poly(k.face), c1))),
    layer('t', list.map((k) => flat(ribbon([k.body[2], [k.body[2][0] * 0.7 + k.body[4][0] * 0.3, k.body[2][1] * 0.6 + k.body[4][1] * 0.4]], 8, 2), c2)), { op: 0.8 }),
  ]);
}

// ---- big dark crystals for the foreground (760 x 1200) ------------------------------------------
function crystalsNear() {
  const list = [[300, 1200, 1100, 220, 60], [520, 1200, 760, 170, 120], [120, 1200, 640, 150, -70], [640, 1200, 420, 130, 90]].map(([cx, b, h, w, l]) => crystal(cx, b, h, w, l));
  return svg(760, 1200, [
    layer('p0', list.slice(1).map((k) => flat(poly(k.body), '#182d58'))),
    layer('p1', [flat(poly(list[0].body), '#182d58')]),
    layer('s1', list.map((k) => flat(poly(k.face), ICE_DARK))),
    layer('t', list.map((k) => flat(ribbon([k.body[2], [k.body[2][0] * 0.75 + k.body[4][0] * 0.25, k.body[2][1] * 0.6 + k.body[4][1] * 0.4]], 10, 3), ICE_DEEP))),
  ]);
}

// ---- a soft cold light (600 x 600), for over the throne and the lake ------------------------------
function iceGlow() {
  return svg(600, 600, [layer('p0', [1, 0.8, 0.6, 0.42, 0.26].map((k) => flat(ellipsePath(300, 300, 290 * k), ICE_GLOW)), { op: 0.12 })]);
}

export const files = {
  'el-aurora': aurora,
  'el-ice-spires-far': spiresFar,
  'el-ice-arches': iceArches,
  'el-icicles': icicles,
  'el-ice-floor': iceFloor,
  'el-frozen-lake': frozenLake,
  'el-ice-throne': iceThrone,
  'el-ice-pieces': icePieces,
  'el-ice-crystals': () => crystalCluster(false),
  'el-ice-crystals-dark': () => crystalCluster(true),
  'el-ice-crystals-near': crystalsNear,
  'el-ice-glow': iceGlow,
};
