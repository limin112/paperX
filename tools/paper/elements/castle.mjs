// Palace and castle outsides: the seaside palace, its marble stairs and terrace wall, cypress
// trees, a castle gate for rainy nights. Shapes and colours only.   node tools/elements.mjs castle
import { C, blob, poly, rrect, ellipsePath, piece, flat, flatStrip, layer, ribbon, svg, rng } from '../kit.mjs';

// warm sandstone and pale marble (the palette has stone greys, not these)
const SANDSTONE = '#efdcc0', SANDSTONE_DEEP = '#d9bf9a', MARBLE = '#f6f0e6', MARBLE_SHADE = '#ddd3c4', ROOF = '#3f8f8c', ROOF_DEEP = '#2c6f6e';
const arch = (x, y, w, h) => `M ${x} ${y + h} V ${y + w / 2} A ${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} V ${y + h} Z`;
const dome = (cx, base, rx, ry) => blob([[cx - rx, base], [cx - rx * 0.92, base - ry * 0.55], [cx - rx * 0.55, base - ry * 0.92], [cx, base - ry], [cx + rx * 0.55, base - ry * 0.92], [cx + rx * 0.92, base - ry * 0.55], [cx + rx, base]], 0.9);
const flag = (x, y, color, s = 1) => [
  flat(rrect(x - 3 * s, y - 80 * s, 6 * s, 84 * s, 3), C.woodDeep),
  flat(blob([[x + 2 * s, y - 78 * s], [x + 60 * s, y - 70 * s], [x + 44 * s, y - 58 * s], [x + 62 * s, y - 46 * s], [x + 2 * s, y - 48 * s]], 0.5), color),
];

// ---- the seaside palace (1800 x 1300), seen across the beach ------------------------------
function seasidePalace() {
  const winRow = (x0, n, gap, y, w, h) => Array.from({ length: n }, (_, i) => flat(arch(x0 + i * gap, y, w, h), C.slate));
  const winGlass = (x0, n, gap, y, w, h) => Array.from({ length: n }, (_, i) => flat(arch(x0 + i * gap + 8, y + 8, w - 16, h - 12), C.sky));
  const tower = (cx, top, w) => [
    piece(rrect(cx - w / 2, top, w, 1300 - top, 4), SANDSTONE, { f: 'p1' }),
    piece(dome(cx, top + 6, w / 2 + 26, 170), ROOF, { f: 's1' }),
    layer('t', [
      flat(rrect(cx - w / 2 - 14, top - 6, w + 28, 26, 8), C.goldPale),
      flat(ribbon([[cx - w / 2 - 20, top + 2], [cx, top - 30], [cx + w / 2 + 20, top + 2]], 8), ROOF_DEEP),
      ...winRow(cx - 38, 1, 0, top + 110, 76, 150), ...winRow(cx - 38, 1, 0, top + 380, 76, 150),
      flat(rrect(cx - 4, top - 230, 8, 70, 3), C.gold), flat(ellipsePath(cx, top - 236, 14), C.gold),
    ]),
    layer('t', [...winGlass(cx - 38, 1, 0, top + 110, 76, 150), ...winGlass(cx - 38, 1, 0, top + 380, 76, 150)], { op: 0.9 }),
    layer('t', flag(cx, top - 236, C.red, 1.1)),
  ];
  return svg(1800, 1300, [
    // low wings
    piece(rrect(40, 820, 1720, 480, 6), SANDSTONE_DEEP, { f: 'p0' }),
    layer('t', [...winRow(90, 3, 120, 900, 70, 130), ...winRow(1470, 3, 120, 900, 70, 130)]),
    layer('t', [...winGlass(90, 3, 120, 900, 70, 130), ...winGlass(1470, 3, 120, 900, 70, 130)], { op: 0.9 }),
    piece(rrect(30, 800, 1740, 34, 10), C.goldPale, { f: 's2' }),
    // the main hall and its dome
    piece(rrect(470, 560, 860, 740, 6), SANDSTONE, { f: 'p1' }),
    piece(dome(900, 566, 300, 330), ROOF, { f: 'p2' }),
    layer('t', [
      ...[-200, -100, 0, 100, 200].map((dx) => flat(ribbon([[900 + dx * 0.4, 250], [900 + dx * 0.9, 420], [900 + dx * 1.3, 566]], 10, 14), ROOF_DEEP)),
      flat(rrect(560, 540, 680, 34, 10), C.goldPale),
      flat(rrect(894, 160, 12, 90, 4), C.gold), flat(ellipsePath(900, 150, 20), C.gold),
    ]),
    layer('s1', [...winRow(540, 6, 124, 640, 90, 200), ...winRow(540, 6, 124, 900, 90, 170)]),
    layer('t', [...winGlass(540, 6, 124, 640, 90, 200), ...winGlass(540, 6, 124, 900, 90, 170)], { op: 0.9 }),
    // big doorway and balcony
    piece(arch(810, 1080, 180, 220), C.woodDeep, { f: 's2' }),
    layer('t', [flat(arch(826, 1096, 148, 204), C.wood), flat(rrect(560, 860, 680, 22, 8), C.white), ...Array.from({ length: 12 }, (_, i) => flat(rrect(574 + i * 56, 820, 12, 40, 4), C.white))]),
    // towers
    ...tower(330, 300, 230), ...tower(1470, 300, 230),
    // striped awnings over the wing windows
    layer('t', [...[90, 210, 330, 1470, 1590, 1710].map((x) => flat(poly([[x - 6, 892], [x + 76, 892], [x + 86, 930], [x - 16, 930]]), C.coral))]),
  ]);
}

// ---- wide marble stairs from the beach up to the terrace (1200 x 760) ------------------------
function palaceStairs() {
  const n = 10, top = 60, bot = 740, wTop = 620, wBot = 1000, cx = 600;
  const steps = [];
  for (let i = 0; i < n; i++) {
    const y0 = top + ((bot - top) * i) / n, y1 = top + ((bot - top) * (i + 1)) / n;
    const w0 = wTop + ((wBot - wTop) * i) / n, w1 = wTop + ((wBot - wTop) * (i + 1)) / n;
    const mid = y0 + (y1 - y0) * 0.42;
    steps.push(flat(poly([[cx - w0 / 2, y0], [cx + w0 / 2, y0], [cx + w1 / 2, mid], [cx - w1 / 2, mid]]), MARBLE));
    steps.push(flat(poly([[cx - w1 / 2, mid], [cx + w1 / 2, mid], [cx + w1 / 2, y1], [cx - w1 / 2, y1]]), MARBLE_SHADE));
  }
  const side = (s) => {
    const xt = cx + s * (wTop / 2 + 10), xb = cx + s * (wBot / 2 + 10);
    return [
      flat(poly([[xt, top - 60], [xt + s * 70, top - 60], [xb + s * 90, bot - 40], [xb + s * 90, bot + 10], [xb - s * 4, bot + 10], [xt - s * 4, top]]), MARBLE_SHADE),
    ];
  };
  const posts = [-1, 1].flatMap((s) => {
    const x = cx + s * (wBot / 2 + 50);
    return [flat(rrect(x - 40, bot - 210, 80, 220, 6), MARBLE), flat(rrect(x - 50, bot - 226, 100, 26, 8), MARBLE_SHADE)];
  });
  const urns = [-1, 1].flatMap((s) => {
    const x = cx + s * (wBot / 2 + 50), y = bot - 226;
    return [flat(blob([[x - 30, y], [x - 46, y - 50], [x - 28, y - 84], [x + 28, y - 84], [x + 46, y - 50], [x + 30, y]], 0.9), C.coral), flat(blob([[x - 34, y - 86], [x - 50, y - 140], [x - 10, y - 120], [x, y - 160], [x + 14, y - 118], [x + 52, y - 136], [x + 34, y - 86]], 0.8), C.leaf)];
  });
  return svg(1200, 760, [
    layer('p0', side(-1).concat(side(1))),
    layer('p1', steps),
    layer('s1', posts),
    layer('s2', urns),
  ]);
}

// ---- terrace wall with a balustrade, tiles along x (period 200), 2000 x 560 -----------------
function terraceWall() {
  const blocks = [];
  for (let row = 0; row < 6; row++) for (let i = -1; i < 11; i++) {
    const x = i * 200 + (row % 2) * 100, y = 210 + row * 58;
    blocks.push(flat(rrect(x + 4, y + 4, 192, 50, 8), row % 2 ? SANDSTONE : '#f2e3cb'));
  }
  const balusters = [];
  for (let x = 25; x < 2000; x += 50) balusters.push(flat(blob([[x - 10, 176], [x - 14, 140], [x - 8, 110], [x - 12, 84], [x + 12, 84], [x + 8, 110], [x + 14, 140], [x + 10, 176]], 0.8), MARBLE));
  return svg(2000, 560, [
    piece(rrect(-20, 190, 2040, 380, 0), SANDSTONE_DEEP, { f: 'p0' }),
    layer('p1', blocks),
    layer('s1', balusters),
    layer('s2', [flat(rrect(-20, 50, 2040, 36, 12), MARBLE), flat(rrect(-20, 172, 2040, 30, 8), MARBLE_SHADE)]),
  ]);
}

// ---- a tall cypress tree (300 x 1000) -------------------------------------------------------
function cypress() {
  return svg(300, 1000, [
    piece(rrect(138, 880, 24, 110, 8), C.woodDeep, { f: 's1' }),
    piece(blob([[150, 30], [190, 160], [222, 380], [236, 620], [220, 820], [150, 900], [80, 820], [64, 620], [78, 380], [110, 160]], 0.9), C.mossDeep, { f: 'p0' }),
    piece(blob([[160, 90], [192, 240], [206, 460], [204, 680], [176, 840], [150, 860], [140, 680], [138, 460], [142, 240]], 0.9), C.moss, { f: 'p1' }),
  ]);
}

// ---- a square end pillar for the terrace wall, with an urn on top (220 x 760) -----------------
function terracePost() {
  return svg(220, 760, [
    piece(rrect(40, 170, 140, 580, 6), SANDSTONE_DEEP, { f: 'p0' }),
    layer('p1', [flat(rrect(48, 180, 124, 562, 4), SANDSTONE), ...[0, 1, 2, 3, 4, 5].map((i) => flat(rrect(48, 250 + i * 82, 124, 6, 3), SANDSTONE_DEEP))]),
    piece(rrect(24, 140, 172, 44, 10), MARBLE, { f: 's1' }),
    layer('s2', [
      flat(blob([[80, 140], [62, 92], [84, 56], [136, 56], [158, 92], [140, 140]], 0.9), C.coral),
      flat(blob([[76, 58], [52, 0], [96, 24], [110, -10], [126, 22], [168, 0], [144, 58]], 0.8), C.leaf),
    ]),
  ]);
}


// ---- the castle gate on a rainy night (night stone, warm lamplight) -------------------------
const NSTONE = '#5d6579', NSTONE_DEEP = '#454c5f', NSTONE_DARK = '#353a4a', NSTONE_PALE = '#737b90', NROOF = '#3b3654', WARM = '#f6c45a', WARM_PALE = '#fbe3a0';
const crenels = (x0, x1, y, w, gap, h, color) => { const out = []; for (let x = x0; x + w <= x1 + 0.1; x += w + gap) out.push(flat(rrect(x, y - h, w, h + 8, 4), color)); return out; };
const stoneRows = (x0, x1, y0, y1, bw, bh, color, seed) => {
  const R = rng(seed), out = [];
  for (let y = y0, row = 0; y < y1; y += bh, row++) for (let x = x0 - (row % 2) * bw / 2; x < x1; x += bw) {
    const a = Math.max(x, x0), b = Math.min(x + bw, x1);
    if (b - a > 20 && R() < 0.55) out.push(flat(rrect(a + 5, y + 5, b - a - 10, bh - 10, 8), color));
  }
  return out;
};
const litWindow = (x, y, w, h) => [flat(arch(x, y, w, h), NSTONE_DARK), flat(arch(x + 7, y + 7, w - 14, h - 10), WARM)];

// the gatehouse: two round towers and an arched gateway (1600 x 1760; doorway 560 x 800, bottom centre); the doorway is open
// (warm passage) — lay el-gate-doors over it to shut it
function gatehouse() {
  const tower = (cx, w, top) => [
    piece(rrect(cx - w / 2, top, w, 1500 - top, 6), NSTONE, { f: 'p1' }),
    layer('t', stoneRows(cx - w / 2, cx + w / 2, top + 60, 1480, 120, 70, NSTONE_PALE, cx | 0), { op: 0.55 }),
    piece(poly([[cx - w / 2 - 40, top + 4], [cx, top - 330], [cx + w / 2 + 40, top + 4]]), NROOF, { f: 's1' }),
    layer('t', [...litWindow(cx - 34, top + 120, 68, 120), ...litWindow(cx - 34, top + 420, 68, 120), flat(rrect(cx - 4, top - 410, 8, 90, 3), C.woodDeep), flat(blob([[cx + 3, top - 406], [cx + 70, top - 396], [cx + 54, top - 380], [cx + 72, top - 364], [cx + 3, top - 368]], 0.5), C.red)]),
  ];
  return svg(1600, 1760, [`<g transform="translate(0 260)">`,
    // the wall between the towers
    piece(rrect(300, 360, 1000, 1140, 4), NSTONE_DEEP, { f: 'p0' }),
    layer('s1', crenels(300, 1300, 370, 90, 50, 80, NSTONE_DEEP)),
    layer('t', stoneRows(300, 1300, 380, 1480, 140, 76, NSTONE, 7), { op: 0.7 }),
    // the gateway: a deep arch, warm light in the passage
    piece(arch(470, 640, 660, 860), NSTONE_DARK, { f: 'p2' }),
    piece(arch(520, 700, 560, 800), '#7a5a3c', { f: 's2' }),
    layer('t', [flat(arch(560, 760, 480, 740), WARM_PALE), flat(rrect(560, 1300, 480, 200, 0), WARM)], { op: 0.95 }),
    // the arch stones
    layer('s1', Array.from({ length: 11 }, (_, i) => {
      const a = Math.PI * (1 - i / 10), r0 = 330, r1 = 400, cx = 800, cy = 970;
      const p = (r, d) => [cx + Math.cos(a + d) * r, cy - Math.sin(a + d) * r];
      return flat(poly([p(r0, -0.12), p(r1, -0.12), p(r1, 0.12), p(r0, 0.12)]), i % 2 ? NSTONE_PALE : NSTONE);
    })),
    // a coat of arms over the gate: a pea-green shield with a crown
    piece(blob([[740, 470], [860, 470], [858, 560], [800, 610], [742, 560]], 0.7), C.moss, { f: 's2' }),
    layer('t', [flat(ellipsePath(800, 530, 22), C.leaf), flat(poly([[760, 470], [770, 432], [790, 456], [800, 424], [810, 456], [830, 432], [840, 470]]), C.gold)]),
    ...tower(170, 330, 220), ...tower(1430, 330, 220),
  `</g>`]);
}

// the two gate doors, shut (560 x 800, sized to the gatehouse doorway)
function gateDoors() {
  const leaf = (x0, s) => [
    flat(poly([[x0, 800], ...Array.from({ length: 13 }, (_, i) => { const a = (Math.PI / 2) * (i / 12); return [x0 + s * (280 - 280 * Math.cos(a)), 280 - 280 * Math.sin(a)]; }), [x0 + s * 280, 800]]), C.wood),
    ...[0, 1, 2, 3].map((i) => flat(rrect(Math.min(x0 + s * 30, x0 + s * 260), 120 + i * 170, 230, 14, 6), C.woodDeep)),
  ];
  return svg(560, 800, [
    layer('p1', [...leaf(0, 1), ...leaf(560, -1)]),
    layer('t', [
      flat(rrect(276, 0, 8, 800, 3), C.woodDeep),
      ...[[60, 220], [60, 560], [500, 220], [500, 560]].map(([x, y]) => flat(rrect(x - 50, y - 18, 100, 36, 10), C.inkSoft)),
      ...[230, 330].map((x) => flat(ellipsePath(x, 470, 22), C.gold)),
      ...[230, 330].map((x) => flat(ellipsePath(x, 470, 12), C.woodDeep)),
    ]),
  ]);
}

// the light that spills out when the doors open, for the cobbles in front (900 x 300)
function gateGlow() {
  return svg(900, 300, [
    layer('p0', [0.25, 0.45, 0.7, 1].map((k) => flat(ellipsePath(450, 150, 430 * k, 130 * k), WARM_PALE)), { op: 0.35 }),
  ]);
}

// castle wall with battlements, tiles along x (period 250), 2000 x 900
function castleWallNight() {
  const slits = [];
  for (let x = 110; x < 2000; x += 500) slits.push(...litWindow(x, 300, 36, 90));
  return svg(2000, 900, [
    piece(rrect(-20, 130, 2040, 790, 0), NSTONE_DEEP, { f: 'p0' }),
    layer('s1', crenels(-35, 2035, 140, 140, 110, 90, NSTONE_DEEP)),
    layer('t', stoneRows(0, 2000, 150, 900, 250, 80, NSTONE, 3), { op: 0.55 }),
    layer('t', slits),
  ]);
}

// a far tower against the night sky (500 x 1600)
function towerFar() {
  return svg(500, 1600, [
    piece(rrect(110, 380, 280, 1220, 4), NSTONE_DEEP, { f: 'p0' }),
    piece(poly([[80, 390], [250, 20], [420, 390]]), NROOF, { f: 'p1' }),
    layer('t', [...litWindow(220, 520, 60, 100), ...litWindow(220, 900, 60, 100), flat(rrect(70, 380, 360, 26, 8), NSTONE)]),
  ]);
}

// a wall lantern (260 x 420)
function wallLantern() {
  return svg(260, 420, [
    piece(ribbon([[60, 120], [100, 110], [130, 116]], 12), C.inkSoft, { f: 'p0' }),
    piece(poly([[96, 130], [164, 130], [176, 160], [84, 160]]), C.inkSoft, { f: 's1' }),
    piece(rrect(96, 160, 68, 100, 8), WARM, { f: 's2' }),
    layer('t', [flat(rrect(92, 256, 76, 16, 6), C.inkSoft), flat(rrect(127, 160, 6, 100, 2), C.inkSoft), flat(ellipsePath(130, 214, 14, 22), C.white)]),
  ]);
}

// wet cobbles at night, tiles along x (period 200), 2000 x 420
function cobblesWet() {
  const R = rng(13), stones = [];
  for (let row = 0; row < 7; row++) {
    const y = 40 + row * 56, h = 40 + row * 3, w = 70 + row * 12;
    for (let x = -(row % 2) * w / 2; x < 2000; x += w + 8) {
      const xx = Math.max(0, x), ww = Math.min(x + w, 2000) - xx;
      if (ww < 16) continue;
      stones.push(flat(rrect(xx + 2, y, ww - 4, h, 14), R() < 0.3 ? NSTONE_PALE : NSTONE));
    }
  }
  return svg(2000, 420, [
    piece(rrect(-20, 20, 2040, 420, 0), NSTONE_DARK, { f: 'p0' }),
    layer('p1', stones),
  ]);
}

// a puddle with rain rings (420 x 110)
function puddle() {
  return svg(420, 110, [
    piece(ellipsePath(210, 60, 190, 38), '#2f3a52', { f: 'p0' }),
    piece(ellipsePath(200, 56, 150, 24), '#4d5f80', { f: 's1' }),
    layer('t', [flat(ribbon([[120, 50], [160, 44], [200, 50]], 5, 3), WARM_PALE), flat(ribbon([[240, 64], [290, 58], [320, 64]], 4, 2), C.sky)], { op: 0.8 }),
  ]);
}

// a dark wet bush for the foreground (560 x 420)
function bushNight() {
  return svg(560, 420, [
    piece(blob([[20, 410], [40, 280], [120, 170], [230, 120], [330, 150], [420, 110], [510, 200], [540, 410]], 0.9), '#243042', { f: 'p0' }),
    piece(blob([[90, 410], [110, 300], [190, 220], [290, 210], [380, 190], [470, 270], [480, 410]], 0.9), '#2e3c50', { f: 'p1' }),
    layer('t', [[180, 260], [300, 240], [400, 260], [240, 320]].map(([x, y]) => flat(ellipsePath(x, y, 7, 10), C.sky)), { op: 0.6 }),
  ]);
}

export const files = {
  'el-terrace-post': terracePost,
  'el-seaside-palace': seasidePalace,
  'el-palace-stairs': palaceStairs,
  'el-terrace-wall': terraceWall,
  'el-cypress': cypress,
  'el-gatehouse': gatehouse,
  'el-gate-doors': gateDoors,
  'el-gate-glow': gateGlow,
  'el-castle-wall-night': castleWallNight,
  'el-tower-far': towerFar,
  'el-wall-lantern': wallLantern,
  'el-cobbles-wet': cobblesWet,
  'el-puddle': puddle,
  'el-bush-night': bushNight,
};
