// The sea witch's cave: rock walls, stalactites, a cave mouth onto the open sea, twisting weed,
// a bubbling cauldron, shelves and ledges of glowing potions, a shell throne, an anglerfish with
// a lantern and a few curious little cave creatures. Fun, not scary.
// Shapes and colours only; the style file decides the look.
//   node tools/elements.mjs cave [--style name]
import { C, blob, poly, rrect, ellipsePath, piece, flat, flatStrip, layer, ribbon, svg, rng } from '../kit.mjs';

// cave colours: deep violets for rock, sea-green weed, a teal opening, bright potions
const ROCK_FAR = '#3a2c57', ROCK_FAR_HI = '#46376a', ROCK_FAR_LO = '#2f2449';
const ROCK = '#4b3a6c', ROCK_HI = '#62528a', ROCK_LO = '#382a56';
const NEAR = '#1f1631', NEAR_HI = '#2b2042', NEAR_RIM = '#3d2d5e';
const FLOOR = '#45355f', FLOOR_HI = '#5a4878', FLOOR_LO = '#33274a';
const WEED = '#2f8a78', WEED_HI = '#5bb596', WEED_DEEP = '#22655f';
const OPEN = '#2f7f93', OPEN_PALE = '#7cc9c8', OPEN_DEEP = '#245f78';
const GREEN = '#6fd39a', GREEN_PALE = '#c2f5d6', PINK = '#f394b8', BLUE = '#86d8ee', VIOLET = '#b996ea', GLOW = '#ffd76a';
const SHELL = '#f5b3a1', SHELL_DEEP = '#dc7f72', SHELL_PALE = '#fbd6c8', PEARL = '#f7efe1';
const POT = '#3d3458', POT_HI = '#5e5389', POT_DEEP = '#2a2340';
const DARK = '#1a1226', TEAL_LIGHT = '#7fe3d2';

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
const circles = (pts, color) => pts.map(([x, y, r]) => flat(ellipsePath(x, y, r), color));
// mix two #rrggbb colours: t = 0 gives a, 1 gives b
function mix(a, b, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
// a soft glow: rings of thin colour, each a little smaller, so the middle is the brightest
const halo = (cx, cy, rx, ry, color, n = 7, op = 0.12) =>
  Array.from({ length: n }, (_, i) => { const k = 1 - i / (n + 1.5); return flat(ellipsePath(cx, cy, rx * k, ry * k), color, { op }); });
// a rough round rock
function rock(cx, cy, rx, ry, R, n = 9, j = 0.14) {
  const pts = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU + R() * 0.3, k = 1 - j + R() * j * 2; pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
  return blob(pts, 0.9);
}
// four-pointed sparkle
const star4 = (cx, cy, r) => poly(Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * TAU - Math.PI / 2, k = i % 2 ? r * 0.3 : r; return [cx + Math.cos(a) * k, cy + Math.sin(a) * k]; }));
const spiral = (cx, cy, r0, turns, rot = 0, dir = 1) => Array.from({ length: Math.round(turns * 10) + 1 }, (_, i) => {
  const t = i / 10, a = ((rot + dir * t * 360) * Math.PI) / 180, r = r0 * (1 - t / (turns + 0.35));
  return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
});
// a point on a polyline at fraction t of its points
const along = (pts) => (t) => {
  const f = Math.min(pts.length - 1.0001, Math.max(0, t * (pts.length - 1))), i = Math.floor(f), u = f - i;
  return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u];
};
// a line that winds to either side of the path f(t): a vine, a twisting weed
function wiggle(f, n, amp, waves, ph = 0, grow = 0.5) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, [x, y] = f(t), [xa, ya] = f(Math.max(0, t - 0.01)), [xb, yb] = f(Math.min(1, t + 0.01));
    const dx = xb - xa, dy = yb - ya, l = Math.hypot(dx, dy) || 1, a = amp * Math.sin(t * waves * TAU + ph) * (1 - grow + grow * Math.sin(Math.PI * Math.min(1, t * 1.6)));
    pts.push([x - (dy / l) * a, y + (dx / l) * a]);
  }
  return pts;
}
// leaves along a vine: alternate sides, pointing along it
function leaves(pts, every, len, wid, colors, skip = 1) {
  const out = [];
  for (let i = skip; i < pts.length - 1; i += every) {
    const [x, y] = pts[i], [x2, y2] = pts[i + 1], a = Math.atan2(y2 - y, x2 - x), s = (i / every) % 2 ? 1 : -1;
    const b = a + s * 0.9, cx = x + Math.cos(b) * len * 0.55, cy = y + Math.sin(b) * len * 0.55;
    out.push(flat(ellipsePath(cx, cy, len * 0.55, wid), colors[(i / every) % colors.length | 0], { rot: (b * 180) / Math.PI, at: [cx, cy] }));
  }
  return out;
}
// an arch outline from bottom-left, up over the top, to bottom-right
function archLine(cx, yb, w, h, n = 120) {
  const rx = w / 2, ry = Math.min(h * 0.5, rx * 1.15), side = h - ry;
  const A = Math.PI * Math.sqrt((rx * rx + ry * ry) / 2), total = 2 * side + A, pts = [];
  for (let i = 0; i <= n; i++) {
    const s = (i / n) * total;
    if (s < side) pts.push([cx - rx, yb - s]);
    else if (s < side + A) { const a = Math.PI + ((s - side) / A) * Math.PI; pts.push([cx + Math.cos(a) * rx, yb - side + Math.sin(a) * ry]); }
    else pts.push([cx + rx, yb - side + (s - side - A)]);
  }
  return pts;
}
// the part of an ellipse below the line y = yl
const ellipseBelow = (cx, cy, rx, ry, yl) => poly(Array.from({ length: 41 }, (_, i) => { const a = (i / 40) * TAU; return [cx + Math.cos(a) * rx, Math.max(cy + Math.sin(a) * ry, yl)]; }));

// ---- glass bottles --------------------------------------------------------------
// a glass bottle standing on (x, by) at scale s; the glass is a pale tint of what it holds
function bottle(kind, x, by, s, liq, extra = []) {
  const glass = mix(liq, '#ffffff', 0.62), shine = (pts, w) => flat(ribbon(pts, w * s, w * s * 0.4), '#ffffff', { op: 0.75 });
  const cork = (y, w, h) => layer('t', [flat(rrect(x - (w * s) / 2, y - h * s, w * s, h * s + 4, 5 * s), C.woodPale)]);
  if (kind === 'round') {
    const r = 44 * s, cy = by - r, nt = cy - r - 34 * s;
    return [
      layer('s1', [flat(rrect(x - 11 * s, nt, 22 * s, 50 * s, 6 * s), glass), flat(ellipsePath(x, cy, r), glass)]),
      layer('t', [flat(ellipseBelow(x, cy, r - 7 * s, r - 7 * s, cy - 6 * s), liq), ...circles([[x + 12 * s, cy + 14 * s, 5 * s], [x - 8 * s, cy + 4 * s, 3.5 * s]], mix(liq, '#ffffff', 0.7)), ...extra]),
      shine([[x - r * 0.62, cy + r * 0.1], [x - r * 0.55, cy - r * 0.4], [x - r * 0.2, cy - r * 0.66]], 8),
      cork(nt + 2, 28, 20),
    ];
  }
  if (kind === 'tall') {
    const w = 54 * s, h = 120 * s, top = by - h, nt = top - 36 * s;
    return [
      layer('s1', [flat(rrect(x - 10 * s, nt, 20 * s, 50 * s, 6 * s), glass), flat(rrect(x - w / 2, top, w, h, 22 * s), glass)]),
      layer('t', [flat(rrect(x - w / 2 + 6 * s, top + h * 0.3, w - 12 * s, h * 0.7 - 6 * s, 16 * s), liq), ...extra]),
      shine([[x - w * 0.28, top + 20 * s], [x - w * 0.3, top + h * 0.5], [x - w * 0.26, top + h * 0.8]], 7),
      cork(nt + 2, 26, 22),
    ];
  }
  if (kind === 'jar') {
    const w = 96 * s, h = 100 * s, top = by - h;
    return [
      layer('s1', [flat(rrect(x - w / 2, top, w, h, 24 * s), glass)]),
      layer('t', [flat(rrect(x - w / 2 + 7 * s, top + h * 0.28, w - 14 * s, h * 0.72 - 7 * s, 18 * s), liq), ...extra]),
      shine([[x - w * 0.34, top + 22 * s], [x - w * 0.36, top + h * 0.55]], 8),
      layer('s2', [flat(rrect(x - w / 2 - 6 * s, top - 18 * s, w + 12 * s, 26 * s, 9 * s), C.gold)]),
      layer('t', [flat(ellipsePath(x, top - 24 * s, 11 * s, 9 * s), C.goldPale)]),
    ];
  }
  if (kind === 'vial') {
    const w = 24 * s, h = 82 * s, top = by - h;
    return [
      layer('s1', [flat(rrect(x - w / 2, top, w, h, 12 * s), glass)]),
      layer('t', [flat(rrect(x - w / 2 + 4 * s, top + h * 0.35, w - 8 * s, h * 0.65 - 4 * s, 8 * s), liq)]),
      cork(top + 2, 20, 16),
    ];
  }
  if (kind === 'pear') {
    const cy = by - 44 * s;
    return [
      layer('s1', [flat(blob([[x, by - 146 * s], [x + 14 * s, by - 104 * s], [x + 50 * s, by - 58 * s], [x + 46 * s, by - 10 * s], [x, by], [x - 46 * s, by - 10 * s], [x - 50 * s, by - 58 * s], [x - 14 * s, by - 104 * s]], 0.7), glass)]),
      layer('t', [flat(ellipseBelow(x, cy, 40 * s, 38 * s, cy - 14 * s), liq), ...extra]),
      shine([[x - 34 * s, cy + 4 * s], [x - 28 * s, cy - 30 * s], [x - 10 * s, by - 100 * s]], 7),
      cork(by - 134 * s, 22, 18),
    ];
  }
  // flask: a cone with a narrow neck
  const top = by - 130 * s;
  return [
    layer('s1', [flat(blob([[x - 13 * s, top], [x + 13 * s, top], [x + 13 * s, top + 44 * s], [x + 58 * s, by - 16 * s], [x + 50 * s, by], [x - 50 * s, by], [x - 58 * s, by - 16 * s], [x - 13 * s, top + 44 * s]], 0.35), glass)]),
    layer('t', [flat(blob([[x - 30 * s, by - 60 * s], [x + 30 * s, by - 60 * s], [x + 50 * s, by - 18 * s], [x + 42 * s, by - 6 * s], [x - 42 * s, by - 6 * s], [x - 50 * s, by - 18 * s]], 0.4), liq), ...extra]),
    shine([[x - 7 * s, top + 50 * s], [x - 30 * s, by - 50 * s]], 7),
    cork(top + 2, 28, 20),
  ];
}

// ---- back wall: flowstone curtains and boulders, a few glowing specks (2400 x 1900) --------
// No sheet behind them: the set's background colour (about ROCK_FAR) shows between.
// Two copies side by side, the second flipped, join without a seam.
function caveWall() {
  const R = rng(5), W = 2400, H = 1900;
  const drapes = [], drapesLo = [], stones = [], specks = [];
  for (let x = 60; x < W; x += 230 + R() * 150) {
    const w = 200 + R() * 200, h = 700 + R() * 600, k = R() < 0.5;
    (k ? drapes : drapesLo).push(flat(blob([[x - w / 2, -40], [x + w / 2, -40], [x + w * 0.46, h * 0.4], [x + w * 0.5, h * 0.75], [x + w * 0.28, h], [x, h + 30], [x - w * 0.3, h * 0.95], [x - w * 0.5, h * 0.7], [x - w * 0.42, h * 0.35]], 0.85), k ? ROCK_FAR_HI : ROCK_FAR_LO));
  }
  for (let x = -60; x < W + 100; x += 220 + R() * 160) stones.push(flat(rock(x, 1560 + R() * 160, 170 + R() * 110, 150 + R() * 80, R), R() < 0.5 ? ROCK_FAR_HI : ROCK_FAR_LO));
  for (let c = 0; c < 9; c++) {
    const cx = 120 + R() * 2160, cy = 300 + R() * 1100;
    for (let i = 0; i < 7; i++) specks.push([cx + (R() - 0.5) * 120, cy + (R() - 0.5) * 80, 3 + R() * 5]);
  }
  return svg(W, H, [
    layer('p1', drapesLo),
    layer('p2', drapes),
    layer('p3', stones),
    layer('t', circles(specks, TEAL_LIGHT), { op: 0.55 }),
  ]);
}

// ---- stalactites hanging from the ceiling (2000 x 700) ------------------------------------
function stalactites(seed, base, hi, drops) {
  return () => {
    const R = rng(seed), cones = [], streaks = [], tips = [];
    for (let x = 10; x < 2000;) {
      const w = 70 + R() * 130, len = 100 + R() * R() * 520, cx = x + w / 2;
      cones.push(flat(blob([[cx - w / 2, 40], [cx + w / 2, 40], [cx + w * 0.26, 60 + len * 0.45], [cx + w * 0.08, 60 + len * 0.86], [cx, 60 + len], [cx - w * 0.1, 60 + len * 0.86], [cx - w * 0.28, 60 + len * 0.45]], 0.85), base));
      streaks.push(flat(ribbon([[cx - w * 0.26, 80], [cx - w * 0.16, 60 + len * 0.45], [cx - w * 0.04, 60 + len * 0.82]], w * 0.13, 3), hi));
      if (drops && len > 260 && R() < 0.7) tips.push(flat(`M ${r1(cx)} ${r1(len + 62)} Q ${r1(cx + 11)} ${r1(len + 86)} ${r1(cx + 10)} ${r1(len + 94)} A 10 10 0 1 1 ${r1(cx - 10)} ${r1(len + 94)} Q ${r1(cx - 11)} ${r1(len + 86)} ${r1(cx)} ${r1(len + 62)} Z`, TEAL_LIGHT));
      x += w * 0.62 + R() * 70;
    }
    const top = [[-40, -40], [2040, -40]];
    for (let x = 2040; x >= -40; x -= 80) top.push([x, 70 + R() * 50]);
    return svg(2000, 700, [
      layer('p1', cones),
      piece(blob(top, 0.7), base, { f: 'p2' }),
      layer('t', streaks, { op: 0.8 }),
      layer('t', tips),
    ]);
  };
}

// ---- the cave mouth: an arch of rock onto the open sea, weed twisting round it (1200 x 1500) --
function caveMouth() {
  const R = rng(23), cx = 600, yb = 1500, w = 600, h = 1060;
  const edge = archLine(cx, yb + 40, w, h + 40);
  const hole = blob(edge.filter((_, i) => i % 6 === 0).map(([x, y], i) => [x + (R() - 0.5) * 18, y + (R() - 0.5) * 14]), 0.7);
  const top = yb - h;
  // outside: light from above, rays, far hills and kelp, little fish
  const rays = [0, 1, 2, 3].map((i) => { const x = cx - 220 + i * 140; return flat(poly([[x, top - 10], [x + 60, top - 10], [x + 150, yb], [x + 40, yb]]), OPEN_PALE); });
  const hills = blob([[cx - w / 2 - 20, yb + 40], [cx - w / 2 - 20, yb - 150], [cx - 160, yb - 190], [cx - 40, yb - 140], [cx + 90, yb - 210], [cx + w / 2 + 20, yb - 160], [cx + w / 2 + 20, yb + 40]], 0.8);
  const kelp = [[cx - 220, 520], [cx - 170, 380], [cx + 150, 600], [cx + 220, 420]].map(([x, hgt], i) => flat(ribbon(wiggle((t) => [x, yb - 140 - t * hgt], 14, 16, 1.5, i), 22, 8), OPEN_DEEP));
  const fish = [[cx - 90, top + 300, 1.2], [cx - 30, top + 330, 0.9], [cx + 30, top + 290, 1]].flatMap(([x, y, s]) => [
    flat(blob([[x - 26 * s, y], [x - 44 * s, y - 14 * s], [x - 40 * s, y], [x - 44 * s, y + 14 * s]], 0.6), OPEN_PALE),
    flat(blob([[x - 30 * s, y], [x - 8 * s, y - 13 * s], [x + 18 * s, y - 11 * s], [x + 30 * s, y], [x + 18 * s, y + 11 * s], [x - 8 * s, y + 12 * s]], 0.95), OPEN_PALE),
  ]);
  // boulders round the rim of the arch
  const rim = [];
  for (let i = 2; i < edge.length - 2; i += 7) { const [x, y] = edge[i]; rim.push([x + (x < cx ? -14 : 14), y, 52 + R() * 30, i]); }
  const rimStones = rim.map(([x, y, r, i]) => flat(rock(x, y, r * 1.05, r * 0.9, R), i % 2 ? ROCK_HI : ROCK));
  // two strands of weed twisting together round the arch, with leaves; a few fronds hang inside
  const path = along(archLine(cx, yb + 40, w + 90, h + 80));
  const vineA = wiggle(path, 60, 34, 9, 0, 0), vineB = wiggle(path, 60, 34, 9, Math.PI, 0);
  const hang = [-150, -60, 40, 130, 200].map((dx, i) => {
    const x = cx + dx, y0 = top + 40 + Math.abs(dx) * 0.35, L = 110 + (i % 3) * 50;
    return flat(ribbon([[x, y0], [x + 14, y0 + L * 0.4], [x - 10, y0 + L * 0.75], [x + 6, y0 + L]], 16, 5), i % 2 ? WEED : WEED_HI);
  });
  return svg(1200, 1500, [
    piece(blob([[30, 1540], [0, 1100], [50, 700], [170, 380], [370, 210], [600, 160], [840, 220], [1030, 390], [1150, 700], [1200, 1100], [1170, 1540]], 0.85), ROCK, { f: 'p1' }),
    layer('t', circles([[160, 900, 6], [190, 930, 4], [1040, 820, 6], [1010, 860, 4], [300, 330, 5], [900, 360, 5]], TEAL_LIGHT), { op: 0.6 }),
    piece(hole, OPEN, { f: 'p0' }),
    layer('t', [flat(ellipsePath(cx, top + 220, w * 0.44, 240), OPEN_PALE)], { op: 0.45 }),
    layer('t', rays, { op: 0.22 }),
    layer('s1', kelp, { op: 0.9 }),
    layer('t', fish, { op: 0.8 }),
    piece(hills, OPEN_DEEP, { f: 's2' }),
    layer('p2', rimStones),
    layer('t', hang),
    layer('s1', [flat(ribbon(vineB, 22, 22), WEED_DEEP)]),
    layer('s2', [flat(ribbon(vineA, 26, 26), WEED)]),
    layer('t', leaves(vineA, 3, 54, 14, [WEED_HI, WEED])),
    layer('t', leaves(vineB, 4, 46, 12, [WEED, WEED_HI], 2)),
  ]);
}

// ---- twisting weed: two strands wound like a rope, curling at the tips (380 x 1100) -------------
function twistWeed() {
  const f = (t) => [190, 1090 - t * 900];
  const a = wiggle(f, 30, 58, 2.6, 0, 0.6), b = wiggle(f, 30, 58, 2.6, Math.PI, 0.6);
  const tipA = a[a.length - 1], tipB = b[b.length - 1];
  return svg(380, 1100, [
    layer('p1', [flat(ribbon(b, 30, 12), WEED_DEEP), flat(ribbon(spiral(tipB[0] - 26, tipB[1] - 6, 28, 1.3, 0, -1), 12, 4), WEED_DEEP)]),
    layer('t', leaves(b, 4, 60, 14, [WEED_DEEP, WEED], 2)),
    layer('p2', [flat(ribbon(a, 34, 14), WEED), flat(ribbon(spiral(tipA[0] + 28, tipA[1] - 4, 30, 1.3, 180, 1), 14, 4), WEED)]),
    layer('t', leaves(a, 4, 64, 15, [WEED_HI, WEED], 1)),
    layer('t', circles([[a[8][0], a[8][1], 9], [a[16][0], a[16][1], 8], [a[23][0], a[23][1], 7]], C.mustard)),
  ]);
}

// ---- a dark rock pillar for the near edge of the picture, weed wound round it (900 x 2200) -----
// Its rough edge faces right; flip it for the right side.
function rockPillar() {
  const R = rng(41);
  const E = [[520, -40], [430, 260], [520, 560], [440, 900], [520, 1250], [580, 1650], [650, 2000], [720, 2240]];
  const body = blob([[-60, -40], ...E, [-60, 2240]], 0.8);
  const facets = [[180, 400, 150, 220], [300, 1050, 160, 260], [420, 1750, 220, 240], [140, 1500, 120, 180]].map(([x, y, rx, ry]) => flat(rock(x, y, rx, ry, R), NEAR_HI));
  const rimLine = ribbon(E.map(([x, y]) => [x - 16, y]), 16, 16);
  const vine = wiggle(along(E.map(([x, y]) => [x - 50, y])), 70, 70, 6, 0.5, 0);
  const vine2 = wiggle(along(E.map(([x, y]) => [x - 50, y])), 70, 70, 6, 0.5 + Math.PI, 0);
  const fronds = [[470, 600], [500, 1270], [560, 1660]].flatMap(([x, y], i) => [0, 1, 2].map((k) => flat(ribbon([[x, y], [x + 40 + k * 20, y + 60 + k * 30], [x + 20 + k * 30, y + 140 + k * 40], [x + 50 + k * 26, y + 200 + k * 50]], 20, 5), k % 2 ? WEED_DEEP : '#1d4f4c')));
  return svg(900, 2200, [
    piece(body, NEAR, { f: 'p1' }),
    layer('s1', facets, { op: 0.9 }),
    layer('t', [flat(rimLine, NEAR_RIM)], { op: 0.9 }),
    layer('t', circles([[300, 300, 10], [320, 330, 7], [280, 340, 6], [260, 1200, 9], [290, 1230, 6], [200, 1820, 11], [230, 1850, 7]], NEAR_RIM)),
    layer('s2', fronds),
    layer('s1', [flat(ribbon(vine2, 24, 20), '#1d4f4c')]),
    layer('s2', [flat(ribbon(vine, 28, 22), WEED_DEEP)]),
    layer('t', leaves(vine, 4, 64, 15, [WEED_DEEP, '#2b7a6c'])),
  ]);
}

// ---- dark boulders for the bottom corners, close to the lens (1400 x 520) ------------------
function nearRocks() {
  const R = rng(57);
  const weeds = [];
  for (let i = 0; i < 9; i++) {
    const x = 120 + i * 140 + (R() - 0.5) * 60, hgt = 150 + R() * 160, s = (R() - 0.5) * 60;
    weeds.push(flat(ribbon([[x, 520], [x + s * 0.3 + 12, 520 - hgt * 0.4], [x + s * 0.7 - 10, 520 - hgt * 0.75], [x + s, 520 - hgt]], 26, 6), i % 2 ? WEED_DEEP : '#1d4f4c'));
  }
  return svg(1400, 520, [
    layer('p1', [flat(rock(260, 400, 280, 200, R), NEAR), flat(rock(760, 440, 340, 170, R), NEAR), flat(rock(1180, 420, 240, 190, R), NEAR)]),
    layer('t', [flat(ribbon([[80, 300], [200, 230], [360, 240]], 14, 6), NEAR_RIM), flat(ribbon([[520, 320], [700, 280], [900, 300]], 14, 6), NEAR_RIM), flat(ribbon([[1020, 300], [1160, 250], [1300, 280]], 14, 6), NEAR_RIM)], { op: 0.9 }),
    layer('s1', weeds),
  ]);
}

// ---- the cave floor: a band of rock and sand, pebbles (2000 x 440); top edge about y 40 -------
function caveFloor() {
  const R = rng(17), top = [];
  for (let x = -40; x <= 2040; x += 100) top.push([x, 36 + Math.sin(x * 0.006) * 10 + R() * 12]);
  const patches = [], pebbles = [];
  for (let i = 0; i < 9; i++) patches.push(flat(ellipsePath(100 + i * 230 + R() * 60, 110 + R() * 160, 120 + R() * 90, 22 + R() * 14), FLOOR_HI));
  for (let i = 0; i < 26; i++) pebbles.push([60 + R() * 1880, 90 + R() * 300, 10 + R() * 22, R()]);
  return svg(2000, 440, [
    piece(blob([[-40, 480], ...top, [2040, 480]], 0.8), FLOOR, { f: 'p1' }),
    layer('s1', patches, { op: 0.7 }),
    layer('t', [flat(ribbon(top.map(([x, y]) => [x, y + 10]), 10, 10), FLOOR_HI)], { op: 0.8 }),
    layer('t', pebbles.map(([x, y, r, k]) => flat(ellipsePath(x, y, r * 1.3, r * 0.8), k < 0.5 ? FLOOR_LO : ROCK_HI))),
  ]);
}

// ---- the big cauldron, bubbling green, glowing stones under it (680 x 620) ------------------
function cauldron() {
  const cx = 340;
  const drip = (x, y, w, L) => flat(blob([[x - w, y - 8], [x + w, y - 8], [x + w * 0.8, y + L * 0.6], [x + w * 0.55, y + L], [x, y + L + w * 0.5], [x - w * 0.55, y + L], [x - w * 0.8, y + L * 0.6]], 0.8), GREEN);
  return svg(680, 620, [
    // a bed of glowing stones
    layer('t', halo(cx, 594, 300, 46, GLOW, 6, 0.08)),
    layer('s1', [[190, 592, 50, 26, C.coral], [282, 600, 56, 24, C.amber], [392, 598, 54, 26, C.coral], [486, 590, 46, 24, C.amber], [340, 578, 42, 22, GLOW], [130, 600, 34, 18, C.red], [548, 602, 34, 18, C.red]].map(([x, y, rx, ry, c]) => flat(ellipsePath(x, y, rx, ry), c))),
    layer('t', circles([[270, 592, 8], [380, 590, 7], [480, 584, 6], [196, 586, 6]], C.goldPale)),
    // three stubby feet
    layer('p0', [flat(rrect(150, 470, 64, 120, 26), POT_DEEP), flat(rrect(466, 470, 64, 120, 26), POT_DEEP), flat(rrect(310, 500, 60, 92, 26), POT_DEEP)]),
    // handles
    layer('s2', [flat(ellipsePath(70, 300, 40) + ' ' + ellipsePath(70, 300, 22), POT_DEEP, { rule: 'evenodd' }), flat(ellipsePath(610, 300, 40) + ' ' + ellipsePath(610, 300, 22), POT_DEEP, { rule: 'evenodd' })]),
    // the pot
    piece(blob([[86, 250], [74, 350], [112, 455], [200, 530], [340, 556], [480, 530], [568, 455], [606, 350], [594, 250]], 0.9), POT, { f: 'p1' }),
    layer('t', [flat(ribbon([[134, 290], [124, 370], [160, 450], [228, 508]], 34, 10), POT_HI)], { op: 0.9 }),
    layer('t', [flat(ribbon([[190, 506], [270, 538], [340, 546], [410, 538], [490, 506]], 12, 12), C.coral)], { op: 0.55 }),
    layer('t', Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (0.15 + (i / 8) * 0.7); return flat(ellipsePath(cx - Math.cos(a) * 250, 300 + Math.sin(a) * 34, 9), C.gold); })),
    // the rim and the potion inside
    piece(ellipsePath(cx, 240, 292, 58), POT_HI, { f: 'p2' }),
    flat(ellipsePath(cx, 236, 262, 42), POT_DEEP),
    layer('s1', [flat(ellipsePath(cx, 242, 250, 34), GREEN), drip(196, 272, 20, 50), drip(250, 282, 14, 28), drip(452, 278, 18, 62), drip(520, 262, 13, 26)]),
    layer('t', [flat(ribbon(spiral(cx + 10, 242, 150, 1.1, 180, 1).map(([x, y]) => [x, 242 + (y - 242) * 0.22]), 12, 4), GREEN_PALE)], { op: 0.8 }),
    layer('s2', circles([[250, 230, 24], [372, 220, 32], [462, 238, 18], [318, 250, 14], [196, 244, 12]], GREEN_PALE)),
    layer('t', [[250, 230, 24], [372, 220, 32], [462, 238, 18]].map(([x, y, r]) => flat(ribbon([[x - r * 0.6, y], [x - r * 0.45, y - r * 0.5], [x, y - r * 0.68]], r * 0.22, 2), '#ffffff'))),
  ]);
}

// ---- bubbles and sparkles rising out of the cauldron (420 x 800) ------------------------------
function cauldronBubbles() {
  const b = [];
  for (let i = 0; i < 14; i++) { const y = 770 - i * 54, r = 30 - i * 1.5; b.push([210 + Math.sin(i * 1.3) * 80 * (0.4 + i / 20), y, Math.max(9, r), i % 3 === 1 ? PINK : GREEN_PALE]); }
  return svg(420, 800, [
    layer('t', [flat(ribbon(wiggle((t) => [200, 780 - t * 700], 20, 50, 1.4, 0, 0), 40, 6), GREEN_PALE), flat(ribbon(wiggle((t) => [230, 760 - t * 560], 16, 40, 1.2, 2, 0), 26, 4), GREEN_PALE)], { op: 0.3 }),
    layer('s1', b.map(([x, y, r, c]) => flat(ellipsePath(x, y, r), c)), { op: 0.9 }),
    layer('t', b.map(([x, y, r]) => flat(ribbon([[x - r * 0.6, y + r * 0.1], [x - r * 0.48, y - r * 0.42], [x - r * 0.05, y - r * 0.62]], Math.max(3, r * 0.2)), '#ffffff'))),
    layer('t', [flat(star4(90, 520, 22), GLOW), flat(star4(330, 380, 18), GLOW), flat(star4(120, 240, 14), C.goldPale), flat(star4(320, 120, 16), GLOW)]),
  ]);
}

// ---- soft glows to lay behind lights ----------------------------------------------------------
const glow = (w, h, color, n = 16, op = 0.045, core) => () => svg(w, h, [
  layer('t', halo(w / 2, h / 2, w / 2 - 4, h / 2 - 4, color, n, op)),
  core ? layer('t', halo(w / 2, h / 2, w * 0.3, h * 0.3, core, 10, 0.05)) : '',
]);

// ---- a hanging shelf of potion bottles (820 x 1220); the ropes reach up 600 to tie on above --------------------------------------------
function potionShelf() {
  const Y = 600;
  const plank = (y) => [piece(rrect(20, y, 780, 34, 12), C.wood, { f: 'p1' }), layer('t', [flat(rrect(28, y + 3, 764, 8, 4), C.woodPale)], { op: 0.8 })];
  const fishInJar = [flat(blob([[118, 516], [100, 506], [104, 516], [100, 526]], 0.6), C.coral), flat(ellipsePath(132, 516, 18, 11), C.mustard), flat(ellipsePath(140, 513, 3.5), C.ink)];
  return svg(820, 620 + Y, [
    layer('t', [flatStrip(`M 60 0 L 60 ${560 + Y} M 760 0 L 760 ${560 + Y}`, C.woodPale, 8)]),
    `<g transform="translate(0 ${Y})">`,
    ...plank(260),
    ...bottle('round', 124, 262, 0.9, GREEN), ...bottle('tall', 212, 262, 1, PINK), ...bottle('vial', 282, 262, 1, BLUE),
    ...bottle('jar', 368, 262, 0.9, C.amber), ...bottle('pear', 470, 262, 0.95, VIOLET), ...bottle('flask', 584, 262, 0.9, GREEN),
    ...bottle('vial', 650, 262, 0.9, PINK), ...bottle('round', 706, 262, 0.62, BLUE),
    // dried weed hanging under the top shelf
    layer('t', [180, 420, 640].map((x, i) => flat(ribbon([[x, 292], [x + 10, 330], [x - 6, 370], [x + 6, 400 - i * 10]], 14, 4), i % 2 ? WEED_HI : WEED))),
    ...plank(560),
    ...bottle('jar', 142, 562, 1.15, BLUE, fishInJar), ...bottle('tall', 262, 562, 1.1, C.amber), ...bottle('round', 364, 562, 1.05, PINK),
    ...bottle('flask', 486, 562, 1, VIOLET), ...bottle('pear', 598, 562, 0.9, GREEN), ...bottle('vial', 668, 562, 1, C.amber), ...bottle('vial', 708, 562, 0.8, GREEN),
    layer('t', circles([[60, 262, 12], [760, 262, 12], [60, 562, 12], [760, 562, 12]], C.woodPale)),
    '</g>',
  ]);
}

// ---- a rock ledge with jars on it (640 x 460) --------------------------------------------------
function jarLedge() {
  const pearls = circles([[150, 278, 11], [172, 282, 10], [192, 276, 11], [160, 258, 10], [184, 258, 9]], PEARL);
  return svg(640, 460, [
    piece(blob([[20, 330], [44, 300], [320, 292], [600, 300], [628, 334], [560, 380], [420, 420], [300, 452], [180, 414], [60, 372]], 0.8), ROCK_HI, { f: 'p1' }),
    layer('t', [flat(blob([[60, 360], [200, 380], [320, 380], [480, 372], [580, 350], [520, 400], [400, 428], [300, 446], [190, 418]], 0.8), ROCK)], { op: 0.9 }),
    ...bottle('jar', 172, 306, 1.3, BLUE, pearls), ...bottle('tall', 300, 306, 1.15, GREEN), ...bottle('round', 408, 306, 1.05, PINK),
    ...bottle('vial', 486, 306, 1.1, C.amber), ...bottle('vial', 528, 306, 0.85, VIOLET),
    layer('s2', [flat(blob([[40, 316], [90, 300], [120, 330], [110, 372], [96, 352], [88, 396], [74, 350], [58, 368], [56, 336]], 0.8), WEED), flat(blob([[560, 306], [610, 312], [620, 340], [604, 380], [592, 352], [582, 372], [572, 336]], 0.8), WEED_HI)]),
  ]);
}

// ---- an anglerfish with a lantern, facing right (480 x 340) -------------------------------------
function anglerfish() {
  const ANG = '#5c4b8e', ANG_DEEP = '#43356c', ANG_PALE = '#a596d6';
  const teeth = [[262, 226], [282, 232], [302, 234], [322, 231], [341, 222]].map(([x, y]) => flat(poly([[x - 7, y - 3], [x + 7, y - 3], [x, y + 11]]), C.white));
  return svg(480, 340, [
    // the lantern's glow sits behind everything
    layer('t', halo(420, 84, 74, 74, GLOW, 6, 0.13)),
    piece(blob([[82, 200], [20, 136], [8, 172], [28, 200], [8, 230], [20, 266]], 0.7), ANG_DEEP, { f: 'p0' }),
    layer('s1', [flat(blob([[150, 100], [168, 52], [198, 74], [214, 42], [242, 90]], 0.8), ANG_DEEP)]),
    piece(blob([[62, 200], [92, 122], [170, 82], [262, 84], [332, 122], [364, 192], [346, 262], [282, 314], [180, 322], [100, 290]], 0.9), ANG, { f: 'p1' }),
    layer('s2', [flat(blob([[92, 256], [180, 274], [290, 266], [348, 246], [332, 280], [280, 316], [180, 322], [110, 298]], 0.8), ANG_PALE)]),
    layer('t', circles([[130, 160, 9], [160, 130, 6], [118, 210, 6], [190, 160, 5]], ANG_PALE), { op: 0.6 }),
    // a big happy grin with a few little teeth
    layer('t', [flat('M 246 216 Q 300 304 364 204 Q 330 236 246 216 Z', DARK)]),
    layer('t', [flat(ellipsePath(314, 260, 24, 10), C.blush)]),
    ...teeth,
    layer('t', [flat(blob([[196, 214], [152, 244], [172, 266], [214, 238]], 0.9), ANG_DEEP)]),
    ...eye(282, 148, 28, [0.6, 0]),
    layer('t', [flat(ellipsePath(236, 196, 16, 9), C.blush)], { op: 0.7 }),
    // the lantern on its stalk
    layer('s1', [flat(ribbon([[240, 92], [262, 40], [320, 16], [386, 28], [418, 60]], 10, 6), ANG_DEEP)]),
    piece(ellipsePath(420, 84, 24), GLOW, { f: 's2' }),
    flat(ellipsePath(420, 84, 12), '#fff7d6'),
    flat(ellipsePath(412, 76, 5), '#ffffff'),
  ]);
}

// ---- the witch's shell throne (720 x 800); seat top about y 640 --------------------------------
function shellThrone() {
  const cx = 360, cy = 640, r = 330, rad = (d) => (d * Math.PI) / 180;
  const scallop = (R0) => {
    const rim = [];
    for (let i = 0; i <= 14; i++) { const a = rad(-165 + i * 10.7), k = i % 2 ? R0 * 0.92 : R0; rim.push([cx + Math.cos(a) * k, cy + Math.sin(a) * k]); }
    return blob([[cx - R0 * 0.34, cy + R0 * 0.06], ...rim, [cx + R0 * 0.34, cy + R0 * 0.06], [cx + R0 * 0.3, cy + R0 * 0.24], [cx - R0 * 0.3, cy + R0 * 0.24]], 0.55);
  };
  const ribs = [-150, -128, -106, -84, -62, -40].map((d) => flat(ribbon([[cx, cy - 30], [cx + Math.cos(rad(d)) * r * 0.5, cy + Math.sin(rad(d)) * r * 0.5], [cx + Math.cos(rad(d)) * r * 0.86, cy + Math.sin(rad(d)) * r * 0.86]], 4, 16), SHELL_DEEP));
  const conch = (x, s) => [piece(ellipsePath(x, 690, 66, 58), SHELL, { f: 's1' }), layer('t', [flat(ribbon(spiral(x, 690, 50, 1.6, s > 0 ? 200 : -20, s), 10, 3), SHELL_DEEP)])];
  return svg(720, 800, [
    piece(scallop(r), SHELL, { f: 'p1' }),
    layer('s1', [flat(scallop(r * 0.78), SHELL_PALE)]),
    layer('t', ribs, { op: 0.8 }),
    layer('t', Array.from({ length: 13 }, (_, i) => { const a = rad(-160 + i * 11.7); return flat(ellipsePath(cx + Math.cos(a) * r * 0.97, cy + Math.sin(a) * r * 0.97, 9), PEARL); })),
    layer('s2', [flat(star4(cx, cy - r - 30, 40), C.gold)]),
    layer('t', [flat(ellipsePath(cx, cy - r - 30, 12), C.goldPale)]),
    // the rock it stands on
    piece(blob([[100, 800], [120, 700], [360, 684], [600, 700], [620, 800]], 0.7), ROCK_HI, { f: 'p2' }),
    layer('t', circles([[150, 760, 8], [180, 772, 6], [560, 750, 8], [530, 770, 6]], PEARL)),
    // a fat teal cushion with gold tassels
    piece(blob([[150, 640], [220, 610], [360, 600], [500, 610], [570, 640], [540, 690], [360, 706], [180, 690]], 0.85), C.teal, { f: 'p3' }),
    layer('t', [flat(blob([[190, 630], [260, 614], [360, 608], [460, 614], [530, 630], [460, 640], [360, 644], [260, 640]], 0.9), C.tealPale)], { op: 0.8 }),
    layer('t', circles([[180, 696, 11], [270, 706, 11], [360, 710, 11], [450, 706, 11], [540, 696, 11]], C.gold)),
    ...conch(110, 1), ...conch(610, -1),
  ]);
}

// ---- a crack in the rock with polyps peeking out (360 x 300) -------------------------------------
function polypPeek() {
  const heads = [[110, 74, '#9fd8c0', [-0.6, 0.2]], [214, 44, '#f0a9cc', [0.2, 0.5]], [300, 88, '#c6b2f0', [0.6, 0.2]]];
  return svg(360, 300, [
    piece(blob([[0, 300], [30, 180], [120, 96], [240, 90], [330, 170], [360, 300]], 0.8), ROCK_HI, { f: 'p0' }),
    layer('t', [flat(ellipsePath(184, 200, 96, 60), DARK)]),
    // shy eyes in the dark
    ...[[132, 206], [154, 206], [214, 222], [234, 222]].flatMap(([x, y]) => [flat(ellipsePath(x, y, 8, 9), C.white), flat(ellipsePath(x + 2, y + 1, 4.5), C.ink)]),
    layer('s1', [flat(ribbon([[150, 200], [130, 150], [116, 100]], 22, 14), heads[0][2]), flat(ribbon([[196, 196], [208, 120], [214, 70]], 22, 14), heads[1][2]), flat(ribbon([[236, 202], [270, 150], [296, 112]], 22, 14), heads[2][2])]),
    ...heads.flatMap(([x, y, c, look]) => [
      layer('s2', [flat(ellipsePath(x, y, 30, 28), c)]),
      layer('t', Array.from({ length: 7 }, (_, i) => { const a = Math.PI * (1.05 + i * 0.15); return flat(ellipsePath(x + Math.cos(a) * 30, y + Math.sin(a) * 28, 7), c); })),
      ...eye(x, y + 2, 15, look),
    ]),
  ]);
}

// ---- a little octopus (300 x 260) ----------------------------------------------------------------
function babyOctopus() {
  const OCT = '#f29a6e', OCT_DEEP = '#d9714f', cx = 150;
  const tent = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((k) => {
    const s = Math.sign(k), bx = cx + k * 24, o = Math.abs(k);
    return flat(ribbon([[bx, 150], [bx + s * (10 + o * 8), 196], [bx + s * (30 + o * 16), 226], [bx + s * (52 + o * 16), 218], [bx + s * (48 + o * 14), 200]], 28, 9), Math.abs(k) > 2 ? OCT_DEEP : OCT);
  });
  return svg(300, 260, [
    layer('p0', tent),
    piece(blob([[cx - 84, 140], [cx - 80, 80], [cx - 40, 34], [cx, 26], [cx + 40, 34], [cx + 80, 80], [cx + 84, 140], [cx + 40, 168], [cx - 40, 168]], 0.9), OCT, { f: 'p1' }),
    layer('t', circles([[cx - 40, 62, 9], [cx - 14, 46, 6], [cx + 46, 58, 8], [cx + 30, 40, 5]], OCT_DEEP), { op: 0.6 }),
    ...eye(cx - 30, 106, 19, [0.3, 0.2]), ...eye(cx + 30, 106, 19, [0.3, 0.2]),
    flatStrip(`M ${cx - 10} 138 Q ${cx} 148 ${cx + 10} 138`, C.ink, 4),
    layer('t', [flat(ellipsePath(cx - 58, 134, 13, 8), C.blush), flat(ellipsePath(cx + 58, 134, 13, 8), C.blush)], { op: 0.75 }),
  ]);
}

// ---- glowing crystals (320 x 300) --------------------------------------------------------------
function crystals() {
  const R = rng(71);
  const one = (bx, by, w, h, ang, col, hi) => {
    const o = { rot: ang, at: [bx, by] };
    return [
      piece(poly([[bx - w / 2, by], [bx - w / 2, by - h], [bx, by - h - w * 0.8], [bx + w / 2, by - h], [bx + w / 2, by]]), col, { f: 's1', ...o }),
      layer('t', [flat(poly([[bx - w / 2 + 4, by], [bx - w / 2 + 4, by - h], [bx, by - h - w * 0.72], [bx, by]]), hi)], { op: 0.7, ...o }),
    ];
  };
  return svg(320, 300, [
    layer('t', halo(160, 180, 150, 120, TEAL_LIGHT, 5, 0.1)),
    ...one(110, 270, 46, 110, -24, '#a88be0', '#dccbff'),
    ...one(214, 270, 44, 100, 22, '#a88be0', '#dccbff'),
    ...one(160, 276, 58, 160, -4, '#5fd3c6', '#c4f6ee'),
    ...one(76, 280, 30, 50, -48, '#5fd3c6', '#c4f6ee'),
    ...one(252, 284, 30, 54, 44, '#5fd3c6', '#c4f6ee'),
    piece(rock(160, 284, 130, 30, R), ROCK_HI, { f: 's2' }),
  ]);
}

export const files = {
  'el-cave-wall': caveWall,
  'el-cave-stalactites': stalactites(3, ROCK, ROCK_HI, true),
  'el-cave-stalactites-dark': stalactites(11, NEAR, NEAR_RIM, false),
  'el-cave-mouth': caveMouth,
  'el-cave-floor': caveFloor,
  'el-cave-pillar': rockPillar,
  'el-cave-near-rocks': nearRocks,
  'el-twist-weed': twistWeed,
  'el-cauldron': cauldron,
  'el-cauldron-bubbles': cauldronBubbles,
  'el-potion-shelf': potionShelf,
  'el-jar-ledge': jarLedge,
  'el-anglerfish': anglerfish,
  'el-shell-throne': shellThrone,
  'el-polyp-peek': polypPeek,
  'el-baby-octopus': babyOctopus,
  'el-crystals': crystals,
  'el-glow-warm': glow(1400, 1000, '#f2a2c4', 16, 0.035, GLOW),
  'el-glow-green': glow(320, 320, GREEN, 12, 0.06),
  'el-glow-pink': glow(320, 320, PINK, 12, 0.06),
  'el-glow-blue': glow(320, 320, BLUE, 12, 0.06),
  'el-glow-teal': glow(600, 600, TEAL_LIGHT, 12, 0.04),
};
