// 《冰雪女王》 places: the rose box between two attic roofs (summer), a snowy town square with
// children's sleds and the Snow Queen's big white sleigh, and the robbers' camp in a night forest.
// Shapes and colours only; the style file decides the look.
//   node tools/elements.mjs snowqueen [--style name]
import { C, blob, poly, rrect, ellipsePath, piece, flat, layer, ribbon, svg, rng } from '../kit.mjs';

const r1 = (v) => Math.round(v * 10) / 10;
const TAU = Math.PI * 2;
function mix(a, b, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
const halo = (cx, cy, rx, ry, color, n = 7, op = 0.12) =>
  Array.from({ length: n }, (_, i) => { const k = 1 - i / (n + 1.5); return flat(ellipsePath(cx, cy, rx * k, ry * k), color, { op }); });
const circles = (pts, color) => pts.map(([x, y, r]) => flat(ellipsePath(x, y, r), color));
const archRect = (x, y, w, h) => `M ${r1(x)} ${r1(y + h)} V ${r1(y + w / 2)} A ${r1(w / 2)} ${r1(w / 2)} 0 0 1 ${r1(x + w)} ${r1(y + w / 2)} V ${r1(y + h)} Z`;
// children cut to an outline (a roof plane, a basin)
let clipN = 0;
const clipped = (d, kids) => { const id = `cl${clipN++}`; return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${kids.flat(9).join('')}</g>`; };
const draw = (w, h, body) => { clipN = 0; return svg(w, h, body); };

// ---- shared colours ------------------------------------------------------------------------
const LEAF = '#5f8a4c', LEAF_DEEP = '#3f6838', LEAF_HI = '#8fb466';
const ROSE = '#e9738b', ROSE_DEEP = '#c4405a', ROSE_PALE = '#f7b8c4', ROSE_RED = '#d63c3f';
const COPPER = '#c98b4e', COPPER_HI = '#e8b47a', COPPER_LO = '#9c6534';
const LEAD = '#9aa6b5', LEAD_HI = '#c3ccd6', LEAD_LO = '#77839a';
const SNOW = '#eef3f9', SNOW_SH = '#b4c4dc', SNOW_LO = '#8fa3c3';
const ICE = '#cfe8f3', ICE_HI = '#f1fafd', ICE_DEEP = '#8fc3dc', ICE_BLUE = '#5f9fc4';

// ---- snow lying on things ------------------------------------------------------------------
function capPath(xa, xb, y, th, R, drip = 0.35) {
  const n = Math.max(2, Math.round((xb - xa) / 55));
  const top = [], bot = [];
  for (let i = 0; i <= n; i++) {
    const x = xa + ((xb - xa) * i) / n;
    top.push([x, y - th * (0.72 + 0.28 * R())]);
    const d = i > 0 && i < n && R() < drip ? th * (0.6 + R() * 0.6) : th * 0.2;
    bot.push([x, y + d]);
  }
  return blob([[xa - th * 0.3, y + th * 0.05], ...top, [xb + th * 0.3, y + th * 0.05], ...bot.reverse()], 0.85);
}
const slopeSnow = (pts, th) => ribbon(pts.map(([x, y]) => [x, y - th * 0.28]), th, th * 0.9);
const snowLayer = (list) => list.length ? [
  layer('s1', list.map(([d]) => flat(d, SNOW_SH))),
  layer('t', list.map(([d, th]) => flat(d, SNOW, { transform: `translate(0 ${r1(-th * 0.24)})` }))),
] : [];

// ---- roof tiles ----------------------------------------------------------------------------
// rows of round-ended tiles from y0 down to y1 between x0 and x1; lower rows first so each row
// laps over the one below it. cols: [body, shade, odd tile]
function tileRows(x0, x1, y0, y1, rowH, cols, seed) {
  const R = rng(seed), r = rowH * 0.5, out = [];
  const rows = Math.ceil((y1 - y0) / rowH) + 1;
  for (let i = rows - 1; i >= 0; i--) {
    const y = y0 + i * rowH, off = (i % 2) * r;
    const kids = [flat(rrect(x0 - 2 * r, y - rowH * 0.1, x1 - x0 + 4 * r, rowH * 0.62, 2), cols[0])];
    const odd = [];
    for (let x = x0 - 2 * r + off; x < x1 + 2 * r; x += 2 * r) {
      const odd1 = R() < 0.06;
      (odd1 ? odd : kids).push(flat(ellipsePath(x + r, y + rowH * 0.5, r * 0.98, r * 0.92), odd1 ? cols[2] : cols[0]));
    }
    out.push(layer('s2', kids));
    if (odd.length) out.push(layer('t', odd));
    out.push(layer('t', Array.from({ length: Math.ceil((x1 - x0) / (2 * r)) + 2 }, (_, k) => flat(rrect(x0 - r + off + k * 2 * r - 2, y + rowH * 0.15, 4, rowH * 0.42, 2), cols[1])), { op: 0.45 }));
  }
  return out;
}

// ============================================================================================
// 1. 屋顶上的玫瑰花箱 — summer, two attic roofs, the box of roses between the dormer windows
// ============================================================================================
const ROOF_A = { tile: '#d9785a', shade: '#b35a40', odd: '#e08466', ridge: '#a64a32', wall: '#f7eedd', wallLo: '#e6d6bd', trim: '#fbf7ee', shut: '#6c8756', shutLo: '#48633f', curtain: '#d4452d', brick: '#b8603f', brickLo: '#8f4630' };
const ROOF_B = { tile: '#7590ae', shade: '#55708f', odd: '#7f9ab8', ridge: '#4a6080', wall: '#f3dcc0', wallLo: '#dfc2a2', trim: '#fbf7ee', shut: '#3f6fa8', shutLo: '#2f5480', curtain: '#e5a82e', brick: '#a8573b', brickLo: '#7f3f2a' };

// an open window seen from outside on a sunny day: the casements swung out, a curtain inside,
// a pot of flowers on the sill. x, y = top-left of the opening.
function openWindow(x, y, w, h, pal) {
  const cx = x + w / 2;
  return [
    piece(rrect(x - 26, y - 26, w + 52, h + 44, 10), pal.trim, { f: 's1' }),
    layer('s2', [flat(rrect(x, y, w, h, 6), '#6f5a6a')]),
    layer('t', [flat(rrect(x, y, w, h * 0.22, 6), '#5d4a5a'), flat(rrect(x, y + h * 0.72, w, h * 0.28, 6), '#856a72'),
      flat(rrect(cx - w * 0.16, y + h * 0.3, w * 0.32, h * 0.22, 4), '#c9a26a'), flat(rrect(cx - w * 0.12, y + h * 0.33, w * 0.24, h * 0.16, 3), '#9fc0d6')]),
    // curtains tied back
    layer('s1', [
      flat(blob([[x, y], [x + w * 0.34, y], [x + w * 0.2, y + h * 0.42], [x + w * 0.1, y + h * 0.62], [x + w * 0.16, y + h], [x, y + h]], 0.5), pal.curtain),
      flat(blob([[x + w, y], [x + w * 0.66, y], [x + w * 0.8, y + h * 0.42], [x + w * 0.9, y + h * 0.62], [x + w * 0.84, y + h], [x + w, y + h]], 0.5), pal.curtain),
    ]),
    layer('t', [flat(rrect(x, y + h * 0.56, w * 0.16, h * 0.05, 4), C.goldPale), flat(rrect(x + w * 0.84, y + h * 0.56, w * 0.16, h * 0.05, 4), C.goldPale),
      ...Array.from({ length: 4 }, (_, i) => flat(ellipsePath(x + w * 0.06 + (i % 2) * w * 0.07, y + h * (0.12 + i * 0.1), 5), C.white)),
      ...Array.from({ length: 4 }, (_, i) => flat(ellipsePath(x + w * 0.94 - (i % 2) * w * 0.07, y + h * (0.12 + i * 0.1), 5), C.white))], { op: 0.8 }),
    // the casements, swung outwards
    ...[-1, 1].map((s) => {
      const ex = s < 0 ? x - 6 : x + w + 6, fx = ex + s * w * 0.42;
      return layer('s1', [
        flat(poly([[ex, y - 4], [fx, y + 22], [fx, y + h - 14], [ex, y + h + 4]]), pal.trim),
        flat(poly([[ex + s * 12, y + 12], [fx - s * 12, y + 32], [fx - s * 12, y + h * 0.46], [ex + s * 12, y + h * 0.46]]), '#a9cbe3'),
        flat(poly([[ex + s * 12, y + h * 0.5 + 6], [fx - s * 12, y + h * 0.5 + 10], [fx - s * 12, y + h - 26], [ex + s * 12, y + h - 8]]), '#a9cbe3'),
      ]);
    }),
    layer('t', [-1, 1].map((s) => { const ex = s < 0 ? x - 18 : x + w + 18; return flat(poly([[ex + s * 18, y + 40], [ex + s * w * 0.26, y + 50], [ex + s * w * 0.18, y + h * 0.4], [ex + s * 10, y + h * 0.36]]), '#ffffff'); }), { op: 0.4 }),
    // the sill and a pot of red flowers on it
    piece(rrect(x - 46, y + h + 2, w + 92, 30, 8), pal.trim, { f: 's2' }),
    piece(blob([[cx - 62, y + h - 70], [cx + 62, y + h - 70], [cx + 48, y + h + 4], [cx - 48, y + h + 4]], 0.3), '#c46a3e', { f: 's2' }),
    layer('t', [flat(rrect(cx - 68, y + h - 80, 136, 18, 6), '#d98452')]),
    layer('s1', circles([[cx - 50, y + h - 96, 30], [cx, y + h - 112, 34], [cx + 48, y + h - 94, 30], [cx - 24, y + h - 128, 24], [cx + 26, y + h - 130, 24]], LEAF)),
    layer('t', circles([[cx - 40, y + h - 120, 17], [cx + 10, y + h - 142, 18], [cx + 50, y + h - 116, 16], [cx - 8, y + h - 104, 13]], C.red)),
    layer('t', circles([[cx - 44, y + h - 124, 6], [cx + 6, y + h - 147, 6], [cx + 46, y + h - 120, 6]], C.coral)),
  ];
}

// a roof seen face-on from the gutter: tiles, a ridge, a dormer with an open window, a chimney.
// The gutter runs along the bottom (y = 1340). o.dx = the dormer's centre, o.cx = chimney x.
function atticRoof(pal, o) {
  const W = 1800, H = 1400, G = 1340, TOPY = 300;
  const plane = poly([[30, G], [250, TOPY], [W - 250, TOPY], [W - 30, G]]);
  const dx = o.dx, dw = 460;
  const out = [
    // the chimney behind the ridge
    piece(rrect(o.cx - 90, 60, 180, 300, 6), pal.brick, { f: 'p1' }),
    layer('t', Array.from({ length: 6 }, (_, i) => flat(rrect(o.cx - 90 + ((i % 2) * 40), 100 + i * 40, 120, 8, 3), pal.brickLo)), { op: 0.6 }),
    piece(rrect(o.cx - 112, 40, 224, 40, 8), mix(pal.brick, '#ffffff', 0.25), { f: 's1' }),
    piece(rrect(o.cx - 70, -4, 50, 60, 10), '#c97a4a', { f: 's2' }), piece(rrect(o.cx + 14, 6, 50, 50, 10), '#c97a4a', { f: 's2' }),
    // the roof plane
    piece(plane, pal.shade, { f: 'p0' }),
    clipped(plane, tileRows(30, W - 30, TOPY + 30, G, 74, [pal.tile, pal.shade, pal.odd], o.seed ?? 3)),
    // the ridge
    piece(rrect(220, TOPY - 34, W - 440, 64, 26), pal.ridge, { f: 'p1' }),
    layer('t', Array.from({ length: 14 }, (_, i) => flat(ellipsePath(260 + i * ((W - 520) / 13), TOPY - 6, 26, 22), mix(pal.ridge, '#ffffff', 0.15))), { op: 0.8 }),
    // a little round skylight on the other side of the roof
    piece(poly([[o.sky - 70, 560], [o.sky + 70, 560], [o.sky + 82, 700], [o.sky - 82, 700]]), pal.ridge, { f: 's1' }),
    layer('t', [flat(poly([[o.sky - 52, 576], [o.sky + 52, 576], [o.sky + 60, 684], [o.sky - 60, 684]]), '#7fa3c4'), flat(rrect(o.sky - 4, 576, 8, 108), pal.ridge),
      flat(poly([[o.sky - 40, 684], [o.sky - 8, 584], [o.sky + 6, 584], [o.sky - 22, 684]]), '#d8ebf6', { op: 0.7 })]),
    // the dormer: a little wall with its own pointed roof
    piece(rrect(dx - dw / 2, 720, dw, G - 720 + 10, 6), pal.wall, { f: 'p2' }),
    layer('t', [flat(rrect(dx - dw / 2, 720, 26, G - 720, 4), pal.wallLo), flat(rrect(dx + dw / 2 - 26, 720, 26, G - 720, 4), pal.wallLo)], { op: 0.8 }),
    piece(poly([[dx - dw / 2 - 70, 790], [dx, 520], [dx + dw / 2 + 70, 790]]), pal.ridge, { f: 'p1' }),
    piece(poly([[dx - dw / 2 - 40, 770], [dx, 548], [dx + dw / 2 + 40, 770]]), pal.tile, { f: 's1' }),
    layer('t', [flat(ellipsePath(dx, 680, 40), pal.trim), flat(ellipsePath(dx, 680, 28), '#a9cbe3'), flat(rrect(dx - 3, 652, 6, 56), pal.trim), flat(rrect(dx - 28, 677, 56, 6), pal.trim)]),
    ...openWindow(dx - 150, 860, 300, 370, pal),
    // shutters folded back against the dormer wall
    ...[-1, 1].map((s) => layer('s1', [flat(rrect(dx + s * (dw / 2 + 4) - (s < 0 ? 64 : 0), 846, 64, 400, 6), pal.shut)])),
    ...[-1, 1].map((s) => layer('t', Array.from({ length: 8 }, (_, i) => flat(rrect(dx + s * (dw / 2 + 4) - (s < 0 ? 64 : 0) + 10, 870 + i * 46, 44, 10, 4), pal.shutLo)), { op: 0.7 })),
    // the gutter along the bottom of the roof, with brackets
    piece(rrect(10, G - 30, W - 20, 64, 28), COPPER, { f: 'p1' }),
    layer('t', [flat(rrect(30, G - 22, W - 60, 12, 6), COPPER_HI), ...Array.from({ length: 9 }, (_, i) => flat(rrect(80 + i * 205, G - 30, 16, 64, 5), COPPER_LO))], { op: 0.85 }),
  ];
  return draw(W, H, out);
}

// the lead-covered ledge the children walk on, the gutter's lip and the cornice of the house
// front below it (2000 x 440; the walking surface is the top 90)
function gutterLedge() {
  const W = 2000, H = 440;
  return draw(W, H, [
    piece(rrect(0, 100, W, H - 100, 2), '#e9d6b8', { f: 'p0' }),
    layer('t', Array.from({ length: 6 }, (_, i) => flat(rrect(i * 340 + 30, 240, 280, 200, 10), '#e0c9a6')), { op: 0.6 }),
    // dentils under the cornice
    layer('s2', Array.from({ length: 50 }, (_, i) => flat(rrect(i * 40 + 6, 168, 26, 34, 3), '#f4e6cc'))),
    piece(rrect(-10, 128, W + 20, 46, 10), '#f7ecd6', { f: 's1' }),
    // the walking surface: lead sheets with standing seams
    piece(rrect(-10, 0, W + 20, 110, 8), LEAD, { f: 'p1' }),
    layer('t', [flat(rrect(0, 4, W, 14, 6), LEAD_HI), ...Array.from({ length: 10 }, (_, i) => flat(rrect(i * 210 + 90, 8, 10, 96, 5), LEAD_LO))], { op: 0.8 }),
    // a few tops of windows of the room below
    ...[250, 1000, 1750].map((x) => piece(archRect(x - 110, 290, 220, 200), '#fbf3e6', { f: 's1' })),
    layer('s2', [250, 1000, 1750].map((x) => flat(archRect(x - 86, 314, 172, 180), '#a9cbe3'))),
    layer('t', [250, 1000, 1750].map((x) => flat(rrect(x - 5, 314, 10, 130), '#fbf3e6'))),
  ]);
}

// a wooden planter box across the gutters: rose bushes in bloom, pea vines hanging over (720 x 460)
function rose(cx, cy, r, col, deep, s = 1) {
  return [
    flat(blob(Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * TAU + s; return [cx + Math.cos(a) * r * (0.95 + 0.08 * (i % 2)), cy + Math.sin(a) * r * (0.9 + 0.08 * (i % 2))]; }), 1), col),
  ];
}
const roseInner = (cx, cy, r, deep, pale) => [
  flat(`M ${r1(cx - r * 0.55)} ${r1(cy - r * 0.05)} A ${r1(r * 0.55)} ${r1(r * 0.5)} 0 1 0 ${r1(cx + r * 0.55)} ${r1(cy - r * 0.05)} A ${r1(r * 0.42)} ${r1(r * 0.36)} 0 1 1 ${r1(cx - r * 0.55)} ${r1(cy - r * 0.05)} Z`, deep),
  flat(ellipsePath(cx + r * 0.05, cy - r * 0.12, r * 0.3, r * 0.24), deep),
  flat(ellipsePath(cx - r * 0.25, cy - r * 0.4, r * 0.18, r * 0.1), pale, { op: 0.8 }),
];
function roses(list) { // [[x, y, r, kind]]
  const cols = { p: [ROSE, ROSE_DEEP, ROSE_PALE], r: [ROSE_RED, '#a52a35', '#f08a80'], w: ['#fbe3e6', '#e9a0ae', '#ffffff'] };
  return [
    layer('s1', list.flatMap(([x, y, r, k], i) => rose(x, y, r, cols[k ?? 'p'][0], 0, i))),
    layer('t', list.flatMap(([x, y, r, k]) => roseInner(x, y, r, cols[k ?? 'p'][1], cols[k ?? 'p'][2]))),
  ];
}
const leafAt = (x, y, len, ang, col) => flat(blob([[x, y], [x + len * 0.45, y - len * 0.22], [x + len, y], [x + len * 0.45, y + len * 0.22]], 0.9), col, { rot: ang, at: [x, y] });
function roseBox() {
  const W = 720, H = 460, R = rng(11);
  const leaves = Array.from({ length: 46 }, () => [70 + R() * 580, 120 + R() * 170, 34 + R() * 22, R() * 360]);
  return draw(W, H, [
    // the bush behind
    layer('p1', [flat(blob([[50, 300], [60, 200], [130, 130], [230, 90], [360, 70], [490, 92], [600, 140], [665, 215], [670, 300]], 0.9), LEAF_DEEP)]),
    layer('s1', leaves.slice(0, 24).map(([x, y, l, a]) => leafAt(x, y, l, a, LEAF))),
    layer('s2', leaves.slice(24).map(([x, y, l, a]) => leafAt(x, y + 20, l, a, LEAF_HI))),
    ...roses([[150, 190, 40, 'p'], [260, 140, 46, 'r'], [380, 120, 44, 'p'], [500, 150, 42, 'w'], [600, 210, 36, 'p'], [320, 230, 40, 'w'], [450, 236, 42, 'r'], [200, 262, 34, 'p'], [560, 280, 30, 'r']]),
    // buds
    layer('t', [[100, 240], [420, 70], [640, 260], [300, 80]].map(([x, y]) => flat(blob([[x, y - 22], [x + 12, y], [x, y + 12], [x - 12, y]], 0.8), ROSE_DEEP))),
    // the box
    piece(rrect(30, 290, 660, 160, 8), C.woodPale, { f: 'p2' }),
    layer('t', [flat(rrect(40, 336, 640, 8, 4), C.wood), flat(rrect(40, 386, 640, 8, 4), C.wood)], { op: 0.7 }),
    layer('s1', [flat(rrect(18, 280, 54, 176, 8), C.wood), flat(rrect(648, 280, 54, 176, 8), C.wood), flat(rrect(14, 276, 692, 30, 10), C.wood)]),
    layer('t', [[45, 320], [45, 420], [675, 320], [675, 420]].map(([x, y]) => flat(ellipsePath(x, y, 6), C.woodDeep))),
    // pea vines hanging over the front
    ...[[120, 300, 140], [330, 300, 110], [560, 300, 150]].map(([x, y, l], k) => {
      const pts = [[x, y], [x + 14, y + l * 0.4], [x - 10, y + l * 0.75], [x + 6, y + l]];
      return layer('t', [flat(ribbon(pts, 7, 4), LEAF_DEEP), ...pts.slice(1).map(([px, py], i) => leafAt(px, py, 30, i % 2 ? 30 : 150, LEAF_HI)),
        ...pts.slice(1).map(([px, py], i) => flat(ellipsePath(px + (i % 2 ? -14 : 14), py + 8, 9, 8), k === 1 ? '#f3c6dc' : C.white))]);
    }),
  ]);
}

// two thorny rose stems climbing from the box ends and meeting overhead (900 x 1000, base at the bottom)
function roseArch() {
  const W = 900, H = 1000, R = rng(23);
  const L = [[170, 1000], [120, 760], [110, 520], [170, 300], [300, 140], [450, 92]];
  const Rr = L.map(([x, y]) => [W - x, y]).reverse();
  const stem = [...L, ...Rr.slice(1)];
  const along = (pts, n) => Array.from({ length: n }, (_, i) => { const u = (i + 0.5) / n * (pts.length - 1), k = Math.floor(u), f = u - k; const a = pts[k], b = pts[Math.min(k + 1, pts.length - 1)]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; });
  const spots = along(stem, 48);
  const leaves = spots.flatMap(([x, y]) => [[x - 8, y + (R() - 0.5) * 20, 58 + R() * 16, 180 + R() * 90 - 45], [x + 8, y + (R() - 0.5) * 20, 58 + R() * 16, R() * 90 - 45], [x, y, 50, R() * 360]]);
  const bloom = along(stem.slice(1, -1), 17).map(([x, y], i) => [x + (R() - 0.5) * 50, y + (R() - 0.5) * 40, 36 + R() * 12, ['p', 'r', 'p', 'w'][i % 4]]);
  return draw(W, H, [
    layer('s1', [flat(ribbon(stem, 22, 22), C.woodDeep), flat(ribbon(stem.map(([x, y], i) => [x + 18 * Math.sin(i), y + 12]), 12, 12), '#6b4a2f')]),
    layer('t', spots.map(([x, y], i) => flat(poly([[x - 6, y], [x + (i % 2 ? 16 : -16), y - 10], [x + 6, y]]), C.woodDeep))),
    layer('s1', leaves.filter((_, i) => i % 3 === 2).map(([x, y, l, a]) => leafAt(x, y, l, a, LEAF_DEEP))),
    layer('s2', leaves.filter((_, i) => i % 3 === 1).map(([x, y, l, a]) => leafAt(x, y, l, a, LEAF))),
    layer('s1', leaves.filter((_, i) => i % 3 === 0).map(([x, y, l, a]) => leafAt(x, y, l, a, LEAF_HI))),
    ...roses(bloom),
    layer('t', along(stem.slice(1, -1), 9).map(([x, y], i) => flat(blob([[x + 30, y - 40], [x + 42, y - 18], [x + 30, y - 8], [x + 18, y - 18]], 0.8), ROSE_DEEP))),
  ]);
}

// a low wooden stool for a child to sit on (280 x 150; the seat top is ~125 above the floor when 280 wide)
function stool() {
  return draw(280, 150, [
    layer('s1', [flat(poly([[66, 36], [92, 36], [60, 146], [36, 146]]), C.wood), flat(poly([[188, 36], [214, 36], [244, 146], [220, 146]]), C.wood), flat(poly([[128, 36], [152, 36], [150, 138], [130, 138]]), C.woodDeep)]),
    piece(rrect(50, 96, 180, 14, 6), C.wood, { f: 's2' }),
    piece(ellipsePath(140, 36, 124, 24), C.woodDeep, { f: 's1' }),
    piece(ellipsePath(140, 26, 124, 24), '#c9874f', { f: 's1' }),
    layer('t', [flat(ellipsePath(140, 24, 92, 13), mix('#c9874f', '#ffffff', 0.22)), flat(ellipsePath(140, 24, 52, 6), '#c9874f')], { op: 0.8 }),
  ]);
}

// old-town roofs in the far summer haze: gables, chimneys, a spire (2600 x 800)
function townRoofsFar() {
  const W = 2600, H = 800, R = rng(5);
  const cols = ['#e6b8a2', '#d9a48e', '#c3cfdc', '#b5c3d4', '#ead2b4', '#d6c3d6'];
  const backs = [], fronts = [], dots = [];
  let x = -40;
  while (x < W) {
    const w = 160 + R() * 180, top = 260 + R() * 260, c = cols[Math.floor(R() * cols.length)];
    const kind = R();
    if (kind < 0.45) backs.push(flat(poly([[x, H], [x, top + 90], [x + w / 2, top], [x + w, top + 90], [x + w, H]]), c));
    else if (kind < 0.75) backs.push(flat(poly([[x, H], [x, top + 60], [x + w * 0.2, top + 60], [x + w * 0.2, top + 30], [x + w * 0.4, top + 30], [x + w * 0.4, top], [x + w * 0.6, top], [x + w * 0.6, top + 30], [x + w * 0.8, top + 30], [x + w * 0.8, top + 60], [x + w, top + 60], [x + w, H]]), c));
    else backs.push(flat(poly([[x, H], [x, top + 40], [x + w * 0.15, top], [x + w * 0.85, top], [x + w, top + 40], [x + w, H]]), c));
    if (R() < 0.5) backs.push(flat(rrect(x + w * 0.7, top - 40, 34, 90, 3), mix(c, '#8a5a50', 0.25)));
    for (let k = 0; k < 2; k++) dots.push(flat(rrect(x + w * (0.3 + k * 0.3) - 10, top + 140 + R() * 80, 20, 30, 4), mix(c, '#5a6a80', 0.35)));
    x += w * (0.7 + R() * 0.2);
  }
  // the church spire
  const sx = 1650;
  fronts.push(flat(rrect(sx - 70, 200, 140, 600, 4), '#d7c4b0'), flat(poly([[sx - 80, 210], [sx, -10], [sx + 80, 210]]), '#8fb0a8'), flat(ellipsePath(sx, -14, 12), C.goldPale));
  dots.push(flat(archRect(sx - 26, 290, 52, 90), '#a9928a'), flat(ellipsePath(sx, 460, 34), '#f5ecd8'));
  return draw(W, H, [layer('p1', backs), layer('s1', fronts), layer('t', dots, { op: 0.7 })]);
}

// nearer roofs of the old town: tiled roof faces, stepped gables, chimneys (2800 x 1000)
function townRoofsMid() {
  const W = 2800, H = 1000, R = rng(9), out = [];
  const pals = [ROOF_A, ROOF_B, { ...ROOF_A, tile: '#c9875e', shade: '#a86a46', odd: '#dba077', ridge: '#8f5433' }, { ...ROOF_B, tile: '#6f9a8e', shade: '#557d72', odd: '#86b0a3', ridge: '#44665c' }];
  const spots = [[60, 360, 560], [560, 470, 520], [1000, 300, 600], [1520, 430, 560], [2000, 330, 520], [2440, 420, 500]];
  spots.forEach(([x, top, w], i) => {
    const p = pals[i % pals.length], wallC = ['#f3dcc0', '#f7eedd', '#ecc9a8', '#e6dccb'][i % 4];
    const gableL = x - 30;
    // a stepped gable wall at the side
    out.push(piece(poly([[gableL, H], [gableL, top + 160], [gableL + 50, top + 160], [gableL + 50, top + 90], [gableL + 100, top + 90], [gableL + 100, top + 30], [gableL + 150, top + 30], [gableL + 150, H]]), wallC, { f: 'p1' }));
    const plane = poly([[x + 80, H], [x + 140, top], [x + w, top], [x + w + 40, H]]);
    out.push(piece(rrect(x + w * 0.62, top - 120, 90, 180, 4), p.brick, { f: 's1' }), piece(rrect(x + w * 0.62 - 14, top - 132, 118, 28, 6), mix(p.brick, '#ffffff', 0.2), { f: 't' }));
    out.push(piece(plane, p.shade, { f: 'p2' }));
    out.push(clipped(plane, tileRows(x + 60, x + w + 60, top + 20, H, 52, [p.tile, p.shade, p.odd], 40 + i)));
    out.push(piece(rrect(x + 120, top - 22, w - 100, 42, 18), p.ridge, { f: 's2' }));
    // a little dormer
    const dx = x + w * 0.4, dy = top + 200 + R() * 80;
    out.push(piece(rrect(dx - 60, dy, 120, 150, 6), wallC, { f: 's1' }), piece(poly([[dx - 82, dy + 12], [dx, dy - 70], [dx + 82, dy + 12]]), p.ridge, { f: 's2' }));
    out.push(layer('t', [flat(archRect(dx - 34, dy + 30, 68, 100), '#6f86a3'), flat(rrect(dx - 3, dy + 34, 6, 96), C.white)]));
  });
  return draw(W, H, out);
}

// a pot of red geraniums for the corners of the ledge (300 x 340)
function flowerPot() {
  const R = rng(4);
  const lv = Array.from({ length: 12 }, () => [40 + R() * 220, 70 + R() * 130, 46 + R() * 20]);
  return draw(300, 340, [
    layer('s1', lv.map(([x, y, r]) => flat(ellipsePath(x, y, r, r * 0.86), LEAF))),
    layer('t', lv.slice(0, 7).map(([x, y, r]) => flat(ellipsePath(x + 4, y + 4, r * 0.55, r * 0.45), LEAF_DEEP)), { op: 0.5 }),
    layer('s2', [[90, 60, 40], [180, 44, 44], [240, 100, 36], [60, 140, 30], [150, 120, 34]].flatMap(([x, y, r]) => Array.from({ length: 6 }, (_, i) => flat(ellipsePath(x + Math.cos(i) * r * 0.5, y + Math.sin(i) * r * 0.5, r * 0.42), i % 2 ? C.red : '#e5503a')))),
    piece(blob([[50, 210], [250, 210], [222, 336], [78, 336]], 0.25), '#c46a3e', { f: 'p1' }),
    piece(rrect(36, 196, 228, 38, 10), '#d98452', { f: 's1' }),
  ]);
}

// three swallows (360 x 160)
function swallows() {
  const bird = (x, y, s, a) => flat(blob([[x - 60 * s, y - 14 * s], [x - 20 * s, y - 4 * s], [x, y - 10 * s], [x + 16 * s, y - 4 * s], [x + 60 * s, y - 22 * s], [x + 22 * s, y + 6 * s], [x + 10 * s, y + 14 * s], [x + 4 * s, y + 30 * s], [x - 2 * s, y + 16 * s], [x - 8 * s, y + 30 * s], [x - 12 * s, y + 14 * s], [x - 24 * s, y + 6 * s]], 0.4), '#33405e', { rot: a, at: [x, y] });
  return draw(360, 160, [layer('s2', [bird(90, 60, 1, -8), bird(240, 40, 0.8, 6), bird(290, 120, 0.65, -4)])]);
}

// a little butterfly (140 x 110)
function butterfly() {
  return draw(140, 110, [
    layer('s2', [flat(ellipsePath(46, 40, 34, 28), '#f4c23a', { rot: -20, at: [46, 40] }), flat(ellipsePath(94, 40, 34, 28), '#f4c23a', { rot: 20, at: [94, 40] }),
      flat(ellipsePath(52, 76, 22, 18), '#e9a02a'), flat(ellipsePath(88, 76, 22, 18), '#e9a02a')]),
    layer('t', [flat(ellipsePath(42, 36, 9), C.white), flat(ellipsePath(98, 36, 9), C.white), flat(rrect(66, 28, 8, 64, 4), C.inkSoft),
      flat(ribbon([[68, 30], [58, 8]], 3), C.inkSoft), flat(ribbon([[72, 30], [82, 8]], 3), C.inkSoft)]),
  ]);
}

// ============================================================================================
// 2. 下雪的广场 — a winter town square in the snow: houses round it, a frozen fountain, sleds,
//    a market stall, and the Snow Queen's big white sleigh
// ============================================================================================
const SLATE = '#4e5d7a', SLATE_HI = '#66779a';
const DAYGLASS = '#8fb0cc', DAYGLASS_HI = '#dcebf5', WARM = '#f6c45a', WARM_HI = '#fde7a6';

// a far snowy town: roofs with snow on top, a church tower and a dome, all in pale cold haze (2600 x 800)
function snowTownFar() {
  const W = 2600, H = 800, R = rng(17);
  const cols = ['#a9b8cc', '#9aaac0', '#b6c1d2', '#a6b2c8', '#b9b6cc'];
  const backs = [], caps = [], dots = [];
  let x = -40;
  while (x < W) {
    const w = 150 + R() * 170, top = 300 + R() * 240, c = cols[Math.floor(R() * cols.length)];
    if (R() < 0.6) { backs.push(flat(poly([[x, H], [x, top + 90], [x + w / 2, top], [x + w, top + 90], [x + w, H]]), c)); caps.push(flat(ribbon([[x - 6, top + 96], [x + w / 2, top - 4], [x + w + 6, top + 96]], 26, 26), SNOW)); }
    else { backs.push(flat(poly([[x, H], [x, top + 30], [x + w, top + 30], [x + w, H]]), c)); caps.push(flat(rrect(x - 8, top + 10, w + 16, 34, 14), SNOW)); }
    if (R() < 0.5) { backs.push(flat(rrect(x + w * 0.7, top - 20, 30, 80, 3), mix(c, '#4e5d7a', 0.3))); caps.push(flat(rrect(x + w * 0.7 - 5, top - 30, 40, 16, 8), SNOW)); }
    for (let k = 0; k < 2; k++) dots.push(flat(rrect(x + w * (0.3 + k * 0.3) - 10, top + 140 + R() * 90, 20, 30, 4), R() < 0.3 ? '#f1d9a0' : mix(c, '#3a4a66', 0.3)));
    x += w * (0.7 + R() * 0.2);
  }
  // church tower with a pointed spire, and a dome further on
  const sx = 900;
  const tower = [flat(rrect(sx - 80, 150, 160, 650, 4), '#b3bccb'), flat(poly([[sx - 92, 170], [sx, -40], [sx + 92, 170]]), '#7d93ad'), flat(ellipsePath(1900, 330, 150, 140), '#8ea3bc'), flat(rrect(1750, 330, 300, 470, 4), '#b8c2d2')];
  caps.push(flat(ribbon([[sx - 70, 150], [sx - 20, 40], [sx, -20]], 20, 10), SNOW), flat(blob([[1752, 330], [1790, 240], [1900, 192], [2010, 240], [2048, 330], [1900, 300]], 0.8), SNOW));
  dots.push(flat(ellipsePath(sx, 300, 40), '#eef0f2'), flat(archRect(sx - 26, 400, 52, 90), '#7d8aa0'));
  return draw(W, H, [layer('p1', tower), layer('p2', backs), layer('t', caps), layer('t', dots, { op: 0.75 })]);
}

// one window of a winter day: pale glass with a glint, or warm light inside; snow on the sill
function dayWin(x, y, w, h, pal, lit, R, arch = false) {
  const shape = (ax, ay, aw, ah) => (arch ? archRect(ax, ay, aw, ah) : rrect(ax, ay, aw, ah, 5));
  const out = [piece(shape(x - 14, y - 14, w + 28, h + 26), pal.trim, { f: 's1' })];
  if (lit) out.push(layer('s2', [flat(shape(x, y, w, h), '#f2a24c'), flat(ellipsePath(x + w / 2, y + h * 0.56, w * 0.4, h * 0.36), WARM), flat(ellipsePath(x + w / 2, y + h * 0.5, w * 0.2, h * 0.14), WARM_HI)]));
  else out.push(layer('s2', [flat(shape(x, y, w, h), DAYGLASS)]), layer('t', [flat(poly([[x + w * 0.15, y + h], [x + w * 0.6, y + 4], [x + w * 0.82, y + 4], [x + w * 0.37, y + h]]), DAYGLASS_HI, { op: 0.55 })]));
  out.push(layer('t', [flat(rrect(x + w / 2 - 5, y, 10, h), pal.trim), flat(rrect(x, y + h * 0.45 - 5, w, 10), pal.trim)]));
  out.push(piece(rrect(x - 26, y + h + 6, w + 52, 22, 6), pal.trim, { f: 's2' }));
  out.push(...snowLayer([[capPath(x - 30, x + w + 30, y + h + 8, 26, R, 0.4), 26]]));
  if (pal.shut && !arch) out.push(layer('s2', [flat(rrect(x - 14 - w * 0.42, y - 8, w * 0.42, h + 16, 4), pal.shut), flat(rrect(x + w + 14, y - 8, w * 0.42, h + 16, 4), pal.shut)]));
  return out;
}

// a snowy town house front in daylight. top: 'step' | 'point' | 'bell'
function dayHouse(x0, base, w, wallH, top, topH, pal, seed, o = {}) {
  const R = rng(seed), x1 = x0 + w, yT = base - wallH, cx = x0 + w / 2, out = [], snows = [];
  let outline;
  if (top === 'step') {
    const n = 4, apex = w * 0.14, run = (w / 2 - apex) / (n - 1), rise = topH / n, left = [[x0, yT]];
    for (let i = 0; i < n - 1; i++) {
      left.push([x0 + i * run, yT - (i + 1) * rise], [x0 + (i + 1) * run, yT - (i + 1) * rise]);
      snows.push([capPath(x0 + i * run - 6, x0 + (i + 1) * run + 6, yT - (i + 1) * rise, 30, R, 0.3), 30], [capPath(x1 - (i + 1) * run - 6, x1 - i * run + 6, yT - (i + 1) * rise, 30, R, 0.3), 30]);
    }
    left.push([cx - apex, yT - n * rise]);
    snows.push([capPath(cx - apex - 8, cx + apex + 8, yT - n * rise, 34, R, 0.3), 34]);
    outline = poly([[x0, base], ...left, ...left.slice().reverse().map(([x, y]) => [2 * cx - x, y]), [x1, base]]);
  } else if (top === 'point') {
    outline = poly([[x0, base], [x0, yT], [cx, yT - topH], [x1, yT], [x1, base]]);
  } else {
    const h = topH;
    outline = blob([[x0, base], [x0, yT], [x0 + w * 0.06, yT - h * 0.2], [x0 + w * 0.22, yT - h * 0.42], [x0 + w * 0.3, yT - h * 0.8], [cx, yT - h], [x1 - w * 0.3, yT - h * 0.8], [x1 - w * 0.22, yT - h * 0.42], [x1 - w * 0.06, yT - h * 0.2], [x1, yT], [x1, base]], 0.35);
    snows.push([slopeSnow([[x0 + w * 0.26, yT - h * 0.66], [x0 + w * 0.34, yT - h * 0.9], [cx, yT - h - 4], [x1 - w * 0.34, yT - h * 0.9], [x1 - w * 0.26, yT - h * 0.66]], 34), 34]);
  }
  if (top === 'point') {
    // a roof seen end-on: dark slate eaves with deep snow along them
    out.push(piece(poly([[x0 - 40, yT + 30], [cx, yT - topH - 30], [x1 + 40, yT + 30], [x1 + 10, yT + 40], [cx, yT - topH + 20], [x0 - 10, yT + 40]]), SLATE, { f: 'p1' }));
    snows.push([slopeSnow([[x0 - 46, yT + 22], [cx, yT - topH - 42], [x1 + 46, yT + 22]], 46), 46]);
  }
  out.unshift(piece(outline, pal.wall, { f: 'p1' }));
  if (o.chimney) { out.unshift(piece(rrect(o.chimney - 40, yT - topH - 40, 80, topH * 0.8, 4), '#9d6a58', { f: 'p2' })); snows.push([capPath(o.chimney - 50, o.chimney + 50, yT - topH - 36, 26, R, 0), 26]); }
  // a band between the storeys
  out.push(piece(rrect(x0 - 6, base - wallH * 0.52, w + 12, 26, 4), pal.trim, { f: 's2' }));
  snows.push([capPath(x0 - 10, x1 + 10, base - wallH * 0.52 + 2, 22, R, 0.3), 22]);
  // windows: two rows, and one in the gable
  const cols = o.cols ?? 2, ww = o.ww ?? 120, wh = o.wh ?? 170;
  for (let r = 0; r < 2; r++) for (let c = 0; c < cols; c++) {
    const wx = x0 + (w * (c + 0.5)) / cols - ww / 2, wy = r === 0 ? yT + wallH * 0.1 : base - wallH * 0.42;
    if (r === 1 && o.door != null && Math.abs(wx + ww / 2 - (x0 + w * o.door)) < ww) continue;
    out.push(...dayWin(wx, wy, ww, wh, pal, R() < (o.lit ?? 0.25), R));
  }
  out.push(...dayWin(cx - 50, yT - topH * 0.55, 100, 130, pal, R() < 0.3, R, true));
  if (o.door != null) {
    const dx = x0 + w * o.door, dw = 150, dh = 270;
    out.push(piece(archRect(dx - dw / 2 - 20, base - dh - 20, dw + 40, dh + 20), pal.trim, { f: 's1' }), piece(archRect(dx - dw / 2, base - dh, dw, dh), pal.door, { f: 's2' }));
    out.push(layer('t', [flat(ellipsePath(dx + dw * 0.3, base - dh * 0.45, 9), C.goldPale), flat(rrect(dx - dw / 2 + 20, base - dh * 0.75, dw - 40, 8, 3), mix(pal.door, '#000000', 0.2))]));
    if (o.wreath) out.push(layer('s1', Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * TAU; return flat(ellipsePath(dx + Math.cos(a) * 30, base - dh * 0.7 + Math.sin(a) * 30, 14, 10), '#3f6b45'); })), layer('t', circles([[dx - 20, base - dh * 0.7 - 20, 7], [dx + 22, base - dh * 0.7 + 10, 7]], C.red)));
  }
  if (o.sign) out.push(piece(rrect(x0 + w * 0.72 - 6, base - wallH * 0.62, 12, 80), '#2c2f42', { f: 't' }), piece(rrect(x0 + w * 0.72, base - wallH * 0.6, 120, 90, 10), o.sign, { f: 's1' }), layer('t', [flat(ellipsePath(x0 + w * 0.72 + 60, base - wallH * 0.6 + 45, 22), C.goldPale)]));
  out.push(...snowLayer(snows));
  return out;
}

// a row of snowy houses round the square (3200 x 1500)
const DP = [
  { wall: '#9fb9cc', trim: '#f4f1ea', door: '#a8301f', shut: '#55718e' },
  { wall: '#d8a7a0', trim: '#f7f0e6', door: '#2f6f72', shut: null },
  { wall: '#e6cd92', trim: '#f7f2e4', door: '#3a5270', shut: '#2f6f72' },
  { wall: '#b4a8cc', trim: '#f4f0f6', door: '#d9a441', shut: null },
  { wall: '#a6c6b4', trim: '#f4f4ec', door: '#a8301f', shut: '#a8301f' },
];
function squareHouses() {
  const W = 3200, H = 1500, B = 1500;
  return draw(W, H, [
    ...dayHouse(20, B, 560, 980, 'step', 380, DP[0], 1, { door: 0.5, wreath: true, chimney: 430 }),
    ...dayHouse(600, B, 620, 1080, 'bell', 300, DP[1], 2, { door: 0.25, sign: C.red, lit: 0.5 }),
    ...dayHouse(1240, B, 700, 900, 'point', 380, DP[2], 3, { cols: 3, door: 0.5, chimney: 1760 }),
    ...dayHouse(1960, B, 560, 1040, 'step', 340, DP[3], 4, { door: 0.7, lit: 0.4 }),
    ...dayHouse(2540, B, 640, 940, 'bell', 360, DP[4], 5, { door: 0.3, wreath: true, chimney: 3050 }),
  ]);
}

// the snowy square underfoot: snow with cobbles peeping through, sled tracks and footprints (2000 x 560)
function squareGround() {
  const W = 2000, H = 560, R = rng(29);
  const stones = [];
  for (const [px, py, n] of [[260, 250, 10], [880, 420, 14], [1500, 220, 9], [1720, 470, 8]]) for (let i = 0; i < n; i++) stones.push(flat(ellipsePath(px + (R() - 0.5) * 300, py + (R() - 0.5) * 110, 26 + R() * 10, 15 + R() * 5), R() < 0.5 ? '#97a3b8' : '#a9b3c5'));
  const prints = [];
  for (let i = 0; i < 14; i++) { const x = 140 + i * 130, y = 330 + Math.sin(i * 0.8) * 40 + (i % 2) * 22; prints.push(flat(ellipsePath(x, y, 13, 7), SNOW_SH)); }
  return draw(W, H, [
    piece(blob([[-20, 30], [300, 10], [700, 26], [1100, 6], [1500, 24], [2020, 12], [2020, H], [-20, H]], 0.6), '#dfe7f1', { f: 'p0' }),
    layer('t', stones, { op: 0.9 }),
    layer('t', [flat(blob([[100, 330], [400, 270], [700, 300], [600, 360], [300, 380]], 0.9), SNOW), flat(blob([[1100, 300], [1400, 340], [1800, 300], [1700, 380], [1300, 390]], 0.9), SNOW)]),
    piece(blob([[-20, 40], [320, 18], [680, 40], [1080, 16], [1520, 36], [2020, 20], [2020, 120], [1600, 150], [1000, 110], [500, 150], [-20, 120]], 0.7), SNOW, { f: 's1' }),
    layer('t', [flat(ribbon([[-20, 470], [500, 430], [1100, 470], [2020, 420]], 10), SNOW_SH), flat(ribbon([[-20, 510], [500, 470], [1100, 510], [2020, 460]], 10), SNOW_SH)], { op: 0.55 }),
    layer('t', prints, { op: 0.6 }),
  ]);
}

// a frozen fountain: a round stone basin iced over, a fish on a column whose spout froze mid-splash (820 x 900)
function frozenFountain() {
  const W = 820, H = 900, R = rng(31), cx = 410;
  const icicles = (xa, xb, y, n, len) => Array.from({ length: n }, (_, i) => { const x = xa + ((xb - xa) * (i + 0.5)) / n, l = len * (0.4 + R() * 0.8); return flat(poly([[x - 10, y], [x + 10, y], [x + 1, y + l], [x - 1, y + l]]), ICE); });
  return draw(W, H, [
    // the column and upper bowl
    piece(rrect(cx - 46, 360, 92, 320, 10), C.stone, { f: 'p1' }),
    layer('t', [flat(rrect(cx - 34, 370, 18, 300, 8), C.stonePale)], { op: 0.7 }),
    piece(blob([[cx - 190, 340], [cx + 190, 340], [cx + 140, 410], [cx - 140, 410]], 0.5), C.stone, { f: 'p2' }),
    piece(ellipsePath(cx, 338, 196, 30), C.stonePale, { f: 's1' }),
    layer('s2', icicles(cx - 170, cx + 170, 360, 11, 90)),
    // the fish standing on its tail, its spout frozen into a fan of ice
    piece(blob([[cx - 40, 330], [cx - 64, 250], [cx - 50, 170], [cx - 10, 120], [cx + 40, 150], [cx + 56, 230], [cx + 36, 330]], 0.8), '#9fb0bc', { f: 's1' }),
    piece(blob([[cx - 50, 330], [cx - 90, 360], [cx, 350], [cx + 90, 360], [cx + 46, 330]], 0.7), '#8a9aa8', { f: 's2' }),
    layer('t', [flat(ellipsePath(cx + 14, 180, 14), C.white), flat(ellipsePath(cx + 17, 182, 7), C.ink), flat(ellipsePath(cx - 4, 130, 18, 12), '#8a9aa8'),
      ...[0, 1, 2].map((i) => flat(ribbon([[cx - 36, 252 + i * 28], [cx - 6, 240 + i * 28], [cx + 26, 252 + i * 28]], 6), '#8a9aa8')),
    ]),
    piece(blob([[cx - 10, 118], [cx - 80, 40], [cx - 30, 70], [cx, 6], [cx + 30, 70], [cx + 84, 36], [cx + 14, 118]], 0.6), ICE, { f: 's1' }),
    layer('t', [flat(blob([[cx - 4, 110], [cx - 16, 50], [cx, 20], [cx + 10, 60]], 0.7), ICE_HI)]),
    // the big basin
    piece(blob([[30, 660], [80, 620], [cx, 604], [W - 80, 620], [W - 30, 660], [W - 40, 860], [cx, 884], [40, 860]], 0.4), C.stone, { f: 'p1' }),
    layer('t', [flat(rrect(70, 720, W - 140, 16, 8), C.stoneDeep), flat(rrect(70, 810, W - 140, 16, 8), C.stoneDeep)], { op: 0.5 }),
    piece(ellipsePath(cx, 640, 384, 46), C.stonePale, { f: 's1' }),
    piece(ellipsePath(cx, 646, 340, 30), ICE, { f: 't' }),
    layer('t', [flat(ellipsePath(cx - 100, 642, 90, 10), ICE_HI), flat(ellipsePath(cx + 160, 650, 40, 6), ICE_HI)], { op: 0.8 }),
    layer('s2', icicles(60, W - 60, 676, 18, 70)),
    ...snowLayer([[capPath(50, 330, 616, 36, R, 0.3), 36], [capPath(520, W - 50, 616, 36, R, 0.3), 36], [capPath(cx - 190, cx - 60, 328, 26, R, 0.2), 26], [capPath(cx + 70, cx + 190, 328, 26, R, 0.2), 26], [capPath(cx - 36, cx + 30, 124, 18, R, 0), 18]]),
  ]);
}

// a child's sled facing left, its rope lying in front (460 x 240)
function sled(col, colLo) {
  return () => draw(460, 240, [
    layer('s2', [flat(ribbon([[78, 160], [46, 196], [14, 222], [-10, 230]], 8, 6), '#c9a76a'), flat(ellipsePath(20, 226, 26, 10), '#c9a76a')]),
    layer('s1', [160, 270, 380].map((x) => flat(poly([[x - 14, 150], [x + 14, 150], [x + 10, 204], [x - 10, 204]]), C.woodDeep))),
    piece(rrect(96, 112, 350, 52, 16), col, { f: 's1' }),
    layer('t', [flat(rrect(108, 134, 326, 6, 3), colLo), flat(rrect(116, 118, 316, 8, 4), mix(col, '#ffffff', 0.25)), ...[150, 260, 370].map((x) => flat(ellipsePath(x, 150, 6), C.goldPale))]),
    layer('s1', [flat(ribbon([[446, 208], [300, 212], [150, 210], [88, 200], [56, 170], [58, 136], [86, 120], [108, 134]], 18, 12), '#3a3f55')]),
    ...snowLayer([[capPath(130, 300, 114, 20, rng(3), 0.2), 20]]),
  ]);
}

// the Snow Queen's sleigh: big, white, swan-necked, icy trim, a white fur rug; facing left (1100 x 760)
function snowSleigh() {
  const W = 1100, H = 760, NAVY = '#3c4a86', NAVY_HI = '#56649e', R = rng(41);
  const flakeAt = (x, y, r) => [0, 60, 120].map((a) => flat(ribbon([[x - Math.cos(a * Math.PI / 180) * r, y - Math.sin(a * Math.PI / 180) * r], [x + Math.cos(a * Math.PI / 180) * r, y + Math.sin(a * Math.PI / 180) * r]], r * 0.22), ICE_BLUE));
  return draw(W, H, [
    // the runners and their posts
    layer('s1', [260, 520, 800].map((x) => flat(rrect(x - 16, 560, 32, 150, 8), '#8fa8c4'))),
    piece(ribbon([[1080, 712], [900, 720], [400, 720], [200, 712], [110, 690], [62, 640], [64, 590], [100, 568], [136, 586], [132, 620]], 26, 16), '#b9cde0', { f: 'p1' }),
    layer('t', [flat(ribbon([[1060, 704], [600, 712], [220, 704]], 6), '#e8f2fa')]),
    // the seat back, deep blue, rising at the back
    piece(blob([[600, 300], [700, 150], [860, 70], [990, 60], [1060, 120], [1070, 300], [1000, 420], [700, 440]], 0.8), NAVY, { f: 'p2' }),
    layer('t', [flat(blob([[720, 260], [800, 140], [920, 100], [1000, 120], [1010, 260], [900, 330]], 0.8), NAVY_HI)], { op: 0.7 }),
    // the body: a deep white shell sweeping forward into the swan's neck
    piece(blob([[1050, 200], [1080, 330], [1040, 480], [930, 590], [640, 620], [360, 620], [210, 580], [150, 480], [150, 360], [210, 300], [420, 300], [640, 270], [860, 210]], 0.85), C.white, { f: 'p1' }),
    layer('t', [flat(blob([[300, 560], [600, 590], [900, 560], [1000, 480], [930, 570], [640, 606], [360, 604], [230, 560]], 0.8), '#dbe7f2')]),
    layer('s2', [flat(ribbon([[230, 318], [420, 312], [640, 284], [860, 222], [1050, 206]], 24, 18), ICE_DEEP)]),
    // the high back of the sleigh curling over at the top, like a wave
    piece(ribbon([[960, 480], [1050, 360], [1080, 220], [1050, 90], [980, 40], [910, 60], [900, 120], [950, 140], [980, 110]], 84, 30), C.white, { f: 'p2' }),
    layer('t', [flat(ribbon([[1046, 380], [1070, 230], [1044, 110], [990, 66], [940, 84]], 16, 8), ICE_DEEP), flat(ellipsePath(966, 116, 14), ICE_BLUE)]),
    // the neck and head of the swan at the front
    piece(ribbon([[220, 360], [160, 300], [110, 220], [120, 140], [170, 96], [226, 104], [240, 150], [210, 180]], 74, 40), C.white, { f: 'p2' }),
    piece(blob([[222, 108], [268, 116], [300, 134], [262, 140], [230, 150]], 0.6), C.gold, { f: 't' }),
    layer('t', [flat(ellipsePath(196, 126, 9), NAVY), flat(ellipsePath(194, 123, 3), C.white)]),
    // icy trim along the rim, scrolls and a snowflake on the side
    layer('t', [flat(ribbon([[300, 500], [380, 440], [470, 450], [470, 510], [420, 520]], 16, 8), ICE_DEEP), flat(ribbon([[980, 470], [900, 420], [810, 440], [810, 500], [860, 506]], 16, 8), ICE_DEEP), ...flakeAt(640, 470, 70), flat(ellipsePath(640, 470, 18), ICE_HI)]),
    // a white fur rug hanging over the side, edged in ice blue
    piece(blob([[440, 296], [600, 274], [750, 296], [770, 380], [748, 430], [700, 420], [650, 440], [600, 422], [548, 442], [496, 422], [452, 430], [430, 380]], 0.7), ICE_DEEP, { f: 's1' }),
    piece(blob([[440, 290], [600, 268], [750, 290], [766, 370], [744, 414], [700, 404], [650, 424], [600, 406], [548, 426], [496, 406], [452, 414], [432, 370]], 0.7), '#f6f8fb', { f: 's1' }),
    layer('t', [flat(blob([[470, 300], [600, 284], [730, 300], [700, 330], [600, 316], [490, 330]], 0.8), '#e3eaf3')], { op: 0.8 }),
    // icicles under the body
    layer('s2', Array.from({ length: 16 }, (_, i) => { const x = 260 + i * 46, y = 604 + Math.sin(i * 0.5) * 6, l = 26 + R() * 40; return flat(poly([[x - 9, y], [x + 9, y], [x, y + l]]), ICE); })),
  ]);
}

// a snowman with a bucket hat and a red scarf (300 x 420)
function snowman() {
  return draw(300, 420, [
    layer('s1', [flat(ribbon([[90, 220], [40, 180], [10, 150]], 8, 4), C.woodDeep), flat(ribbon([[210, 220], [260, 190], [292, 196]], 8, 4), C.woodDeep), flat(ribbon([[40, 180], [30, 150]], 5, 3), C.woodDeep)]),
    piece(ellipsePath(150, 330, 120, 88), SNOW, { f: 'p1' }),
    piece(ellipsePath(150, 210, 86, 70), SNOW, { f: 'p2' }),
    piece(ellipsePath(150, 112, 66, 58), SNOW, { f: 'p1' }),
    layer('t', [flat(ellipsePath(170, 350, 90, 56), SNOW_SH), flat(ellipsePath(172, 226, 60, 42), SNOW_SH)], { op: 0.35 }),
    piece(blob([[86, 160], [214, 160], [214, 186], [150, 196], [86, 186]], 0.6), C.red, { f: 's1' }),
    piece(rrect(170, 176, 34, 90, 10), C.red, { f: 's2' }),
    layer('t', [flat(rrect(172, 250, 30, 8, 3), C.goldPale), flat(rrect(100, 168, 12, 22, 3), C.goldPale), flat(rrect(140, 168, 12, 24, 3), C.goldPale)]),
    piece(poly([[104, 64], [112, 8], [188, 8], [196, 64]]), '#55718e', { f: 's1' }),
    piece(rrect(92, 56, 116, 18, 8), '#3a5270', { f: 's2' }),
    layer('t', [flat(ellipsePath(126, 108, 9), C.ink), flat(ellipsePath(174, 108, 9), C.ink), flat(ellipsePath(129, 105, 3), C.white), flat(ellipsePath(177, 105, 3), C.white),
      flat(poly([[146, 120], [196, 132], [146, 134]]), C.coral), flat(ellipsePath(112, 124, 10, 7), C.blush, { op: 0.6 }), flat(ellipsePath(188, 124, 10, 7), C.blush, { op: 0.6 }),
      ...[[150, 230], [150, 268], [150, 310]].map(([x, y]) => flat(ellipsePath(x, y, 8), C.ink))]),
  ]);
}

// a bare tree with snow along its branches (700 x 1200)
function bareTree(seed = 51) {
  const W = 700, H = 1200, R = rng(seed), wood = [], snow = [];
  const branch = (x, y, ang, len, wid, depth) => {
    const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len, mx = (x + ex) / 2 + (R() - 0.5) * len * 0.2, my = (y + ey) / 2 + (R() - 0.5) * len * 0.2;
    wood.push(flat(ribbon([[x, y], [mx, my], [ex, ey]], wid, wid * 0.62), '#5e5058'));
    if (Math.abs(Math.cos(ang)) > 0.25 && depth > 0) snow.push(flat(ribbon([[x, y - wid * 0.42], [mx, my - wid * 0.5], [ex, ey - wid * 0.3]], Math.max(10, wid * 0.55), Math.max(6, wid * 0.3)), SNOW));
    if (depth <= 0) return;
    const n = depth > 2 ? 2 : 2 + (R() < 0.5 ? 1 : 0);
    for (let i = 0; i < n; i++) branch(ex, ey, ang + (i - (n - 1) / 2) * (0.6 + R() * 0.3), len * (0.66 + R() * 0.12), wid * 0.64, depth - 1);
  };
  wood.push(flat(blob([[270, H], [300, 900], [318, 640], [382, 640], [400, 900], [440, H]], 0.4), '#5e5058'));
  branch(350, 660, -Math.PI / 2 - 0.08, 250, 70, 4);
  branch(336, 820, -Math.PI / 2 - 0.95, 210, 48, 3);
  branch(366, 760, -Math.PI / 2 + 0.9, 230, 48, 3);
  return draw(W, H, [layer('p1', wood), layer('t', snow), ...snowLayer([[capPath(240, 460, H - 4, 40, R, 0), 40]])]);
}

// a little market stall with a striped awning: gingerbread, apples, roast chestnuts (760 x 860)
function stall() {
  const W = 760, H = 860, R = rng(61), cx = 380;
  const scal = Array.from({ length: 8 }, (_, i) => { const x = 60 + i * 80; return [x, x + 80]; });
  return draw(W, H, [
    layer('s1', [flat(rrect(70, 250, 28, 600, 8), C.woodDeep), flat(rrect(662, 250, 28, 600, 8), C.woodDeep)]),
    piece(rrect(90, 300, 580, 300, 6), '#e9d8bd', { f: 'p0' }),
    layer('t', Array.from({ length: 6 }, (_, i) => flat(rrect(100 + i * 96, 310, 8, 280, 3), '#d9c4a2')), { op: 0.8 }),
    // shelf with gingerbread hearts
    piece(rrect(110, 400, 540, 18, 4), C.wood, { f: 's2' }),
    layer('s2', [180, 290, 400, 510, 610].map((x) => flat(blob([[x, 392], [x - 34, 352], [x - 18, 334], [x, 344], [x + 18, 334], [x + 34, 352]], 0.6), '#b8743e'))),
    layer('t', [180, 290, 400, 510, 610].flatMap((x, i) => [flat(ellipsePath(x, 360, 6), i % 2 ? C.red : C.white), flat(rrect(x - 3, 320, 6, 18, 2), C.goldPale)])),
    // the counter: baskets of apples and a pan of chestnuts over a brazier glow
    piece(rrect(60, 560, 640, 60, 8), C.woodPale, { f: 's1' }),
    piece(rrect(80, 610, 600, 240, 6), C.wood, { f: 'p1' }),
    layer('t', [flat(rrect(90, 680, 580, 10, 4), C.woodDeep), flat(rrect(90, 760, 580, 10, 4), C.woodDeep)], { op: 0.6 }),
    piece(blob([[130, 560], [140, 510], [300, 510], [310, 560]], 0.4), '#c9a76a', { f: 's2' }),
    layer('s2', circles([[160, 500, 26], [210, 494, 28], [262, 500, 26], [186, 470, 24], [238, 468, 24]], C.red)),
    layer('t', circles([[152, 490, 7], [204, 484, 7], [256, 490, 7]], '#f08a80')),
    ...halo(540, 520, 150, 90, WARM, 8, 0.08),
    piece(ellipsePath(540, 540, 120, 26), '#2c2f42', { f: 's1' }),
    layer('t', Array.from({ length: 12 }, () => flat(ellipsePath(460 + R() * 160, 528 + R() * 14, 13, 10), '#7a4a2c'))),
    // the awning, striped, scalloped, snow on top
    piece(poly([[30, 260], [110, 120], [650, 120], [730, 260]]), C.white, { f: 'p2' }),
    clipped(poly([[30, 260], [110, 120], [650, 120], [730, 260]]), [layer('t', Array.from({ length: 9 }, (_, i) => flat(poly([[30 + i * 80, 260], [100 + i * 64, 120], [132 + i * 64, 120], [70 + i * 80, 260]]), C.red)))]),
    layer('s2', scal.map(([a, b], i) => flat(`M ${a} 256 H ${b} V 262 A 40 36 0 0 1 ${a} 262 Z`, i % 2 ? C.white : C.red))),
    ...snowLayer([[slopeSnow([[24, 264], [110, 118], [380, 108], [650, 118], [736, 264]], 30), 30]]),
    // a sign hanging under the awning
    layer('t', [flat(rrect(cx - 4, 270, 8, 26), '#2c2f42')]),
    piece(rrect(cx - 80, 290, 160, 54, 12), '#2f6f72', { f: 's2' }),
    layer('t', [flat(ellipsePath(cx - 40, 317, 14), C.goldPale), flat(blob([[cx + 30, 334], [cx + 10, 312], [cx + 20, 304], [cx + 30, 312], [cx + 40, 304], [cx + 50, 312]], 0.6), C.goldPale)]),
  ]);
}

// the glimmer the sleigh leaves behind it: a few stars of frost (500 x 300)
function frostTrail() {
  const R = rng(71);
  const star = (x, y, r) => flat(blob([[x, y - r], [x + r * 0.22, y - r * 0.22], [x + r, y], [x + r * 0.22, y + r * 0.22], [x, y + r], [x - r * 0.22, y + r * 0.22], [x - r, y], [x - r * 0.22, y - r * 0.22]], 0.2), ICE_HI);
  return draw(500, 300, [layer('t', Array.from({ length: 12 }, () => star(20 + R() * 460, 20 + R() * 260, 8 + R() * 18)))]);
}

// ============================================================================================
// 3. 强盗的营地 — a ruined tower in a night forest, a big campfire, the robbers' loot, a post to
//    tie the reindeer to, a perch of wood pigeons. Fun-scary: dark and cosy, nothing grim.
// ============================================================================================
const PINE = '#1f3a3c', PINE_LO = '#16292c', PINE_HI = '#2e5250', PINE_FAR = '#22314a', PINE_FAR2 = '#2a3b56';
const RSTONE = '#5d6579', RSTONE_LO = '#454c5f', RSTONE_HI = '#737b90', RSTONE_DARK = '#30333f';
const EARTH = '#2f2a2c', EARTH_HI = '#4a3a33', EMBER = '#f08a3c', FLAME = '#f6b13c', FLAME_HI = '#fde7a6', FLAME_RED = '#e0582f';
const IVY = '#3c5a3e', IVY_HI = '#56794f';

// a row of far pines under the moon (2800 x 900)
function pinesFar() {
  const W = 2800, H = 900, R = rng(81), back = [], front = [];
  const tree = (x, base, h, w, col) => {
    const n = 5, right = [];
    for (let i = 1; i <= n; i++) { const y = base - h + (h * i) / n, hw = (w / 2) * (i / n); right.push([x + hw, y], [x + hw * 0.5, y - h * 0.03]); }
    right.pop();
    const left = right.map(([px, py]) => [2 * x - px, py]).reverse();
    return flat(poly([[x - 8, base + 60], ...left, [x, base - h], ...right, [x + 8, base + 60]]), col);
  };
  for (let x = -40; x < W + 60; x += 70 + R() * 60) back.push(tree(x, H - 120 - R() * 60, 380 + R() * 220, 170 + R() * 60, PINE_FAR));
  for (let x = 0; x < W + 60; x += 110 + R() * 80) front.push(tree(x, H - 20, 300 + R() * 260, 200 + R() * 80, PINE_FAR2));
  return draw(W, H, [layer('p1', back), layer('p2', [...front, flat(rrect(-20, H - 60, W + 40, 60), PINE_FAR2)])]);
}

// one dark pine with stacked tiers and a moonlit edge on each (560 x 1300)
function pine(seed = 83) {
  const W = 560, H = 1300, R = rng(seed), cx = 280, tiers = [];
  const n = 6;
  for (let i = 0; i < n; i++) {
    const top = 40 + i * 170, bot = top + 300 + i * 12, hw = 90 + i * 34;
    const pts = [[cx + (R() - 0.5) * 10, top], [cx + hw * 0.55, top + (bot - top) * 0.6], [cx + hw, bot - 10], [cx + hw * 0.6, bot - 26], [cx + hw * 0.3, bot], [cx, bot - 18], [cx - hw * 0.3, bot], [cx - hw * 0.6, bot - 26], [cx - hw, bot - 10], [cx - hw * 0.55, top + (bot - top) * 0.6]];
    tiers.push([poly(pts), pts]);
  }
  return draw(W, H, [
    piece(rrect(cx - 30, 1000, 60, 300, 10), '#2a2224', { f: 'p1' }),
    ...tiers.flatMap(([d, pts], i) => [
      piece(d, i % 2 ? PINE : PINE_LO, { f: i % 2 ? 'p1' : 'p2' }),
      layer('t', [flat(ribbon([pts[0], pts[1], pts[2]], 10, 4), PINE_HI)], { op: 0.8 }),
    ]),
  ]);
}

// the ruined tower: round-shouldered stone, a broken top, an arched doorway (about 360 x 700 at the
// bottom centre), a lit slit window, ivy (1300 x 1700)
function ruinTower() {
  const W = 1300, H = 1700, R = rng(87), cx = 650;
  const top = [[180, H], [170, 520], [210, 360], [300, 300], [360, 210], [420, 250], [500, 160], [560, 190], [620, 120], [700, 180], [760, 140], [820, 240], [900, 260], [960, 380], [1080, 420], [1120, 600], [1130, H]];
  const blocks = [];
  for (let y = 300; y < H; y += 70) for (let x = 180 + ((y / 70) % 2) * 60; x < 1130; x += 120 + R() * 30) if (R() < 0.55) blocks.push(flat(rrect(x, y + 6, 96 + R() * 20, 52, 10), R() < 0.5 ? RSTONE_LO : RSTONE_HI));
  const ivy = [];
  for (const [x0, y0, len] of [[230, 420, 700], [1060, 600, 600], [560, 230, 300]]) for (let i = 0; i < len / 26; i++) { const y = y0 + i * 26, x = x0 + Math.sin(i * 0.7) * 30; ivy.push(leafAt(x, y, 44, (i % 2 ? 20 : 160) + R() * 30, i % 3 ? IVY : IVY_HI)); }
  const dx = cx, dw = 360, dh = 700;
  return draw(W, H, [
    piece(blob(top, 0.15), RSTONE, { f: 'p1' }),
    clipped(blob(top, 0.15), [layer('t', blocks, { op: 0.7 })]),
    // the doorway: a stone arch, the dark inside, a faint warm glow deep in
    piece(archRect(dx - dw / 2 - 50, H - dh - 50, dw + 100, dh + 50), RSTONE_HI, { f: 's1' }),
    layer('t', Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (1 + i / 8), r = dw / 2 + 25; return flat(rrect(dx + Math.cos(a) * r - 24, H - dh + dw / 2 + Math.sin(a) * r - 18, 48, 36, 8), RSTONE_LO); })),
    piece(archRect(dx - dw / 2, H - dh, dw, dh), RSTONE_DARK, { f: 's2' }),
    ...halo(dx, H - 200, dw * 0.46, 260, '#c9783c', 12, 0.07),
    // a slit window with light, and a round one up top
    piece(archRect(820, 560, 80, 200), RSTONE_DARK, { f: 's2' }),
    layer('t', [flat(archRect(834, 576, 52, 172), FLAME), flat(ellipsePath(860, 690, 16, 40), FLAME_HI)]),
    piece(ellipsePath(420, 560, 56), RSTONE_DARK, { f: 's2' }),
    layer('t', [flat(ellipsePath(420, 560, 38), '#3b3540'), flat(ribbon([[384, 560], [456, 560]], 8), RSTONE_LO), flat(ribbon([[420, 524], [420, 596]], 8), RSTONE_LO)]),
    // ivy, and moss along the broken top
    layer('s2', ivy),
    layer('t', [flat(ribbon(top.slice(2, 15).map(([x, y]) => [x, y + 10]), 16, 16), '#4f6a4a')], { op: 0.8 }),
    // fallen stones at the foot
    layer('s1', [flat(rrect(60, H - 80, 150, 80, 22), RSTONE_LO), flat(rrect(1090, H - 110, 170, 110, 26), RSTONE), flat(rrect(1180, H - 170, 100, 70, 20), RSTONE_HI)]),
  ]);
}

// a broken stretch of castle wall with an empty arched window (1600 x 800)
function ruinWall() {
  const W = 1600, H = 800, R = rng(89);
  const out = blob([[0, H], [0, 260], [120, 220], [200, 300], [320, 180], [460, 230], [520, 120], [640, 160], [760, 300], [900, 280], [1000, 380], [1160, 340], [1300, 420], [1440, 400], [1600, 480], [1600, H]], 0.15);
  const blocks = [];
  for (let y = 160; y < H; y += 60) for (let x = ((y / 60) % 2) * 50; x < W; x += 100 + R() * 30) if (R() < 0.5) blocks.push(flat(rrect(x, y + 6, 80, 44, 8), R() < 0.6 ? '#3b4152' : '#52596c'));
  return draw(W, H, [
    piece(out, '#474e60', { f: 'p1' }),
    clipped(out, [layer('t', blocks, { op: 0.6 })]),
    piece(archRect(380, 360, 200, 300), '#262a36', { f: 's2' }),
    piece(archRect(1080, 470, 160, 240), '#262a36', { f: 's2' }),
    layer('t', [flat(ribbon([[0, 262], [120, 222], [200, 302], [320, 182], [460, 232], [520, 122], [640, 162], [760, 302]], 14), '#4a6646')], { op: 0.8 }),
  ]);
}

// the forest floor at night: dark earth, roots, tufts, a trodden ring round the fire (2000 x 560)
function forestFloor() {
  const W = 2000, H = 560, R = rng(91);
  const tufts = Array.from({ length: 18 }, () => { const x = R() * W, y = 60 + R() * 440, h = 30 + R() * 30; return flat(poly([[x - 26, y], [x - 16, y - h], [x - 6, y - 4], [x, y - h * 1.2], [x + 8, y - 4], [x + 18, y - h * 0.9], [x + 26, y]]), R() < 0.5 ? '#2c4636' : '#355440'); });
  const pebbles = Array.from({ length: 22 }, () => flat(ellipsePath(R() * W, 80 + R() * 460, 10 + R() * 12, 7 + R() * 6), R() < 0.5 ? '#45414a' : '#514b52'));
  return draw(W, H, [
    piece(blob([[-20, 30], [400, 10], [900, 30], [1400, 8], [2020, 24], [2020, H], [-20, H]], 0.6), EARTH, { f: 'p0' }),
    layer('t', [flat(ellipsePath(1000, 260, 620, 150), EARTH_HI)], { op: 0.55 }),
    layer('t', [flat(ellipsePath(1000, 250, 420, 100), '#5a4436')], { op: 0.45 }),
    layer('t', pebbles, { op: 0.9 }),
    layer('s2', [flat(ribbon([[-20, 120], [160, 90], [300, 130], [420, 110]], 22, 10), '#3a2c2a'), flat(ribbon([[2020, 160], [1820, 120], [1700, 150], [1600, 136]], 22, 10), '#3a2c2a')]),
    layer('s1', tufts),
  ]);
}

// the campfire: a ring of stones, crossed logs, glowing embers (560 x 300). Flames are separate.
function campfire() {
  const W = 560, H = 300, R = rng(93), cx = 280;
  const ring = Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (0.04 + (i / 10) * 0.92), x = cx - Math.cos(a) * 240, y = 236 + Math.sin(a) * 34; return flat(ellipsePath(x, y, 40 + R() * 10, 30 + R() * 6), i % 2 ? RSTONE : RSTONE_HI); });
  return draw(W, H, [
    layer('t', [flat(ellipsePath(cx, 220, 220, 40), '#e07a3a')], { op: 0.55 }),
    piece(ribbon([[90, 250], [300, 160], [470, 110]], 50, 42), C.wood, { f: 's1' }),
    piece(ribbon([[470, 250], [260, 160], [90, 110]], 50, 42), C.woodDeep, { f: 's1' }),
    piece(ribbon([[150, 230], [280, 140], [420, 230]], 46, 40), '#7a4c30', { f: 's1' }),
    layer('t', [flat(ellipsePath(470, 110, 22), C.woodPale), flat(ellipsePath(90, 110, 22), C.woodPale), flat(ellipsePath(470, 110, 12), C.wood), flat(ellipsePath(90, 110, 12), C.wood)]),
    layer('t', Array.from({ length: 14 }, () => flat(ellipsePath(160 + R() * 240, 196 + R() * 40, 14 + R() * 10, 8 + R() * 5), R() < 0.5 ? EMBER : FLAME))),
    layer('s2', ring),
  ]);
}

// flames, made to flicker and breathe on their own (380 x 480, base at the bottom)
function flames(seed) {
  return () => {
    const W = 380, H = 480, cx = 190, R = rng(seed);
    const tongue = (x, base, h, w, lean) => blob([[x - w / 2, base], [x - w * 0.42, base - h * 0.4], [x - w * 0.1 + lean * 0.5, base - h * 0.75], [x + lean, base - h], [x + w * 0.16 + lean * 0.3, base - h * 0.6], [x + w * 0.42, base - h * 0.35], [x + w / 2, base]], 0.75);
    return draw(W, H, [
      layer('p1', [flat(tongue(cx, 470, 440, 320, -30), FLAME_RED), flat(tongue(cx - 100, 470, 260, 150, -40), FLAME_RED), flat(tongue(cx + 110, 470, 300, 150, 40), FLAME_RED)]),
      layer('s1', [flat(tongue(cx, 470, 360, 240, 20 * (R() - 0.5)), C.amber), flat(tongue(cx + 60, 470, 250, 120, 30), C.amber)]),
      layer('s2', [flat(tongue(cx - 10, 470, 230, 150, -10), FLAME_HI)]),
    ]);
  };
}

// sparks: a scatter of little embers, made to rise and fade (260 x 420)
function sparks(seed) {
  return () => {
    const R = rng(seed);
    return draw(260, 420, [layer('t', Array.from({ length: 12 }, () => { const x = 30 + R() * 200, y = 30 + R() * 360, r = 4 + R() * 6; return flat(ellipsePath(x, y, r, r * 1.3), R() < 0.5 ? FLAME_HI : C.amber); }))]);
  };
}

// a soft warm glow to lay behind the fire (1600 x 1100)
const fireGlow = () => draw(1600, 1100, [...halo(800, 550, 796, 546, '#f29a4a', 30, 0.022), ...halo(800, 600, 400, 280, '#ffc56a', 16, 0.03)]); // no paper edges, so the rings melt together

// a cooking pot on an iron tripod; it stands over the fire (520 x 620)
function campPot() {
  const W = 520, H = 620, cx = 260;
  return draw(W, H, [
    layer('s1', [flat(ribbon([[cx, 40], [40, 610]], 16, 18), '#2c2f42'), flat(ribbon([[cx, 40], [480, 610]], 16, 18), '#2c2f42'), flat(ribbon([[cx, 40], [cx + 30, 610]], 14, 16), '#1e2030')]),
    piece(ellipsePath(cx, 40, 20), '#4d5373', { f: 't' }),
    layer('t', [flat(ribbon([[cx, 40], [cx, 210]], 6), '#4d5373'), flat(ribbon([[cx - 90, 250], [cx - 40, 200], [cx + 40, 200], [cx + 90, 250]], 7), '#4d5373')]),
    piece(blob([[cx - 120, 250], [cx + 120, 250], [cx + 130, 330], [cx + 90, 400], [cx, 420], [cx - 90, 400], [cx - 130, 330]], 0.8), '#2c2f42', { f: 'p1' }),
    piece(ellipsePath(cx, 250, 126, 22), '#4d5373', { f: 's1' }),
    layer('t', [flat(ellipsePath(cx, 252, 108, 15), '#9a6a3a'), flat(ellipsePath(cx - 30, 250, 20, 8), '#c79560'), flat(ellipsePath(cx + 40, 254, 16, 6), '#c79560'),
      flat(blob([[cx - 100, 300], [cx - 80, 280], [cx - 70, 360], [cx - 96, 360]], 0.7), '#4d5373')]),
  ]);
}

// stacked barrels and a little keg (580 x 480)
function barrels() {
  const barrel = (x, y, w, h, col) => [
    piece(blob([[x - w * 0.44, y], [x + w * 0.44, y], [x + w / 2, y + h / 2], [x + w * 0.44, y + h], [x - w * 0.44, y + h], [x - w / 2, y + h / 2]], 0.7), col, { f: 'p1' }),
    layer('t', [flat(ribbon([[x - w * 0.47, y + h * 0.2], [x, y + h * 0.24], [x + w * 0.47, y + h * 0.2]], 14), '#2c2f42'), flat(ribbon([[x - w * 0.47, y + h * 0.8], [x, y + h * 0.84], [x + w * 0.47, y + h * 0.8]], 14), '#2c2f42'),
      ...[-0.25, 0, 0.25].map((k) => flat(rrect(x + w * k - 3, y + 6, 6, h - 12, 3), mix(col, '#000000', 0.25)))], { op: 0.85 }),
    piece(ellipsePath(x, y + 4, w * 0.42, w * 0.08), mix(col, '#ffffff', 0.15), { f: 't' }),
  ];
  return draw(580, 480, [
    ...barrel(170, 170, 250, 300, '#7a4c30'),
    ...barrel(400, 200, 230, 270, '#8a5c3b'),
    ...barrel(300, 20, 180, 170, '#6a4128'),
    layer('t', [flat(rrect(300 - 8, 90, 16, 28, 5), C.goldPale)]),
  ]);
}

// the robbers' sacks, bulging and patched, a spill of coins and a goblet (560 x 380)
function sacks() {
  const R = rng(97);
  const sack = (x, y, w, h, col) => [
    piece(blob([[x - w * 0.5, y], [x - w * 0.45, y - h * 0.6], [x - w * 0.16, y - h * 0.86], [x - w * 0.2, y - h], [x + w * 0.2, y - h], [x + w * 0.16, y - h * 0.86], [x + w * 0.45, y - h * 0.6], [x + w * 0.5, y]], 0.8), col, { f: 'p1' }),
    layer('t', [flat(ribbon([[x - w * 0.18, y - h * 0.86], [x + w * 0.18, y - h * 0.86]], 12), '#5a3a26'), flat(rrect(x - w * 0.1, y - h * 0.45, w * 0.24, h * 0.22, 6), mix(col, '#000000', 0.18))]),
  ];
  return draw(560, 380, [
    ...sack(170, 370, 250, 300, '#b48a5a'),
    ...sack(380, 375, 220, 240, '#9c7650'),
    layer('s2', Array.from({ length: 14 }, () => flat(ellipsePath(270 + R() * 200, 350 + R() * 22, 16, 8), R() < 0.5 ? C.gold : C.goldPale))),
    piece(blob([[480, 370], [470, 300], [440, 280], [520, 280], [500, 300], [490, 370]], 0.5), C.gold, { f: 's2' }),
    layer('t', [flat(ellipsePath(482, 284, 40, 10), '#b98a2a'), flat(ellipsePath(476, 316, 7), C.red)]),
  ]);
}

// a post driven into the ground, a rope coiled round it, the loose end lying in a loop (260 x 580)
function tetherPost() {
  const W = 260, H = 580, cx = 110;
  return draw(W, H, [
    piece(blob([[cx - 40, H - 10], [cx - 36, 60], [cx - 20, 30], [cx + 24, 34], [cx + 36, 60], [cx + 40, H - 10]], 0.3), C.wood, { f: 'p1' }),
    layer('t', [flat(rrect(cx - 22, 70, 10, 460, 5), C.woodPale), flat(rrect(cx + 10, 120, 6, 200, 3), C.woodDeep)], { op: 0.7 }),
    piece(ellipsePath(cx, 40, 34, 12), C.woodPale, { f: 't' }),
    layer('s1', [0, 1, 2, 3].map((i) => flat(ribbon([[cx - 46, 200 + i * 26], [cx, 212 + i * 26], [cx + 46, 200 + i * 26]], 18), i % 2 ? '#c9a76a' : '#b8955a'))),
    layer('s2', [flat(ribbon([[cx + 40, 300], [cx + 70, 420], [cx + 60, 520], [cx + 110, 560], [190, 540], [210, 500], [170, 490], [150, 530], [200, 566], [250, 560]], 12, 10), '#c9a76a')]),
    piece(ellipsePath(cx, H - 8, 70, 12), '#26211f', { f: 't' }),
  ]);
}

// a perch for wood pigeons: two poles with laths across (780 x 700). Put el-pigeon on the laths
// (at y 210 and 430 of the drawing, between x 90 and 690).
function pigeonPerch() {
  return draw(780, 700, [
    layer('s1', [flat(rrect(70, 120, 30, 580, 10), C.woodDeep), flat(rrect(680, 160, 30, 540, 10), C.woodDeep)]),
    piece(ribbon([[40, 214], [390, 226], [740, 212]], 20), C.wood, { f: 's1' }),
    piece(ribbon([[40, 434], [390, 444], [740, 432]], 20), C.wood, { f: 's1' }),
    layer('t', [flat(ribbon([[180, 226], [200, 300], [190, 330]], 6, 2), '#d8d2c4'), flat(ribbon([[520, 446], [530, 500]], 5, 2), '#d8d2c4')], { op: 0.7 }),
  ]);
}

// a wood pigeon, round and sleepy-eyed, sitting (150 x 130)
function pigeon() {
  return draw(150, 130, [
    piece(blob([[20, 96], [30, 60], [70, 40], [120, 52], [140, 86], [118, 112], [60, 116]], 0.9), '#8d96ab', { f: 's1' }),
    piece(blob([[50, 70], [100, 62], [126, 92], [80, 104], [48, 94]], 0.8), '#727c94', { f: 's2' }),
    piece(blob([[4, 96], [24, 84], [34, 100], [14, 112]], 0.6), '#5d6580', { f: 't' }),
    piece(ellipsePath(110, 40, 26, 24), '#9aa3b6', { f: 's1' }),
    layer('t', [flat(ellipsePath(116, 70, 16, 10), '#8fa7a0'), flat(ellipsePath(116, 36, 5), C.ink), flat(ellipsePath(117, 34, 2), C.white), flat(poly([[134, 40], [148, 46], [134, 48]]), '#e6a46b'),
      flat(ribbon([[80, 114], [78, 126]], 4), '#d9845a'), flat(ribbon([[100, 114], [100, 126]], 4), '#d9845a')]),
  ]);
}

// the robbers' washing: a sagging rope of patched shirts, socks and a hat (1300 x 420)
function ragLine() {
  const W = 1300, H = 420;
  const sag = (u) => [20 + u * 1260, 40 + Math.sin(u * Math.PI) * 120];
  const hang = (u, w, h, col, kind) => {
    const [x, y] = sag(u);
    if (kind === 'shirt') return [piece(poly([[x - w / 2, y], [x + w / 2, y], [x + w / 2 + 30, y + 50], [x + w / 2 - 6, y + 70], [x + w / 2 - 10, y + h], [x - w / 2 + 10, y + h], [x - w / 2 + 6, y + 70], [x - w / 2 - 30, y + 50]]), col, { f: 's1' }), layer('t', [flat(rrect(x - 20, y + h * 0.5, 40, 36, 6), mix(col, '#ffffff', 0.3))])];
    if (kind === 'sock') return [piece(blob([[x - 16, y], [x + 16, y], [x + 16, y + h - 30], [x + 40, y + h - 10], [x + 30, y + h], [x - 16, y + h]], 0.4), col, { f: 's2' }), layer('t', [flat(rrect(x - 16, y + 30, 32, 10), C.white), flat(rrect(x - 16, y + 60, 32, 10), C.white)])];
    return [piece(blob([[x - w / 2, y + h], [x - w * 0.3, y + 20], [x + w * 0.3, y + 10], [x + w / 2, y + h]], 0.6), col, { f: 's1' }), piece(rrect(x - w * 0.7, y + h - 16, w * 1.4, 24, 10), col, { f: 's2' }), layer('t', [flat(ribbon([[x - w * 0.35, y + h - 40], [x + w * 0.35, y + h - 44]], 12), C.red)])];
  };
  return draw(W, H, [
    layer('t', [flat(ribbon(Array.from({ length: 21 }, (_, i) => sag(i / 20)), 8), '#a68a62')]),
    ...hang(0.14, 160, 200, '#7a3b4a', 'shirt'),
    ...hang(0.3, 0, 130, '#3a5270', 'sock'),
    ...hang(0.48, 140, 110, '#3f3a3a', 'hat'),
    ...hang(0.64, 170, 210, '#55704a', 'shirt'),
    ...hang(0.8, 0, 120, C.mustard, 'sock'),
    layer('t', [0.12, 0.17, 0.3, 0.62, 0.67, 0.8].map((u) => { const [x, y] = sag(u); return flat(rrect(x - 5, y - 14, 10, 28, 3), C.woodPale); })),
  ]);
}

// a little owl on a stump of branch, to blink in the dark (200 x 240)
function owl() {
  return draw(200, 240, [
    piece(ribbon([[0, 214], [100, 206], [200, 214]], 26, 22), '#3a2c2a', { f: 's1' }),
    piece(blob([[50, 200], [40, 120], [56, 60], [70, 30], [100, 50], [130, 30], [144, 60], [160, 120], [150, 200]], 0.8), '#7a6352', { f: 'p1' }),
    piece(blob([[70, 196], [62, 130], [100, 110], [138, 130], [130, 196]], 0.8), '#b39a7c', { f: 's2' }),
    layer('t', [flat(ellipsePath(78, 96, 26), '#efe2c2'), flat(ellipsePath(122, 96, 26), '#efe2c2'), flat(ellipsePath(80, 98, 13), C.ink), flat(ellipsePath(120, 98, 13), C.ink), flat(ellipsePath(83, 94, 4), C.white), flat(ellipsePath(123, 94, 4), C.white),
      flat(poly([[92, 116], [108, 116], [100, 132]]), C.mustard), ...[[84, 160], [100, 170], [116, 160], [92, 182], [108, 182]].map(([x, y]) => flat(`M ${x - 8} ${y} Q ${x} ${y + 8} ${x + 8} ${y} Z`, '#8d7458'))]),
  ]);
}

export const files = {
  // rooftop roses (summer)
  'el-attic-roof-red': () => atticRoof(ROOF_A, { dx: 1150, cx: 520, sky: 520, seed: 3 }),
  'el-attic-roof-slate': () => atticRoof(ROOF_B, { dx: 650, cx: 1300, sky: 1300, seed: 8 }),
  'el-gutter-ledge': gutterLedge,
  'el-rose-box': roseBox,
  'el-rose-arch': roseArch,
  'el-stool': stool,
  'el-town-roofs-far': townRoofsFar,
  'el-town-roofs-mid': townRoofsMid,
  'el-geranium-pot': flowerPot,
  'el-swallows': swallows,
  'el-butterfly': butterfly,
  // snowy square (winter)
  'el-snow-town-far': snowTownFar,
  'el-square-houses': squareHouses,
  'el-square-ground': squareGround,
  'el-frozen-fountain': frozenFountain,
  'el-sled-red': sled(C.red, C.redDeep),
  'el-sled-green': sled('#4f8a6a', '#2f5e48'),
  'el-snow-sleigh': snowSleigh,
  'el-snowman': snowman,
  'el-bare-tree-snow': () => bareTree(51),
  'el-market-stall': stall,
  'el-frost-trail': frostTrail,
  // robbers' camp (night forest)
  'el-pines-far': pinesFar,
  'el-pine-dark': () => pine(83),
  'el-pine-dark-2': () => pine(85),
  'el-ruin-tower': ruinTower,
  'el-ruin-wall': ruinWall,
  'el-forest-floor': forestFloor,
  'el-campfire': campfire,
  'el-campfire-flame': flames(101),
  'el-campfire-flame-2': flames(103),
  'el-sparks': sparks(105),
  'el-sparks-2': sparks(107),
  'el-fire-glow': fireGlow,
  'el-camp-pot': campPot,
  'el-loot-barrels': barrels,
  'el-loot-sacks': sacks,
  'el-tether-post': tetherPost,
  'el-pigeon-perch': pigeonPerch,
  'el-pigeon': pigeon,
  'el-rag-line': ragLine,
  'el-owl': owl,
};
