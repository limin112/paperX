// Town streets. A snowy street corner at night (《卖火柴的小女孩》), a bright festive parade
// street (《皇帝的新装》), and the warm visions the match girl sees: a big iron stove, and a
// feast with a roast goose and a candle-lit Christmas tree.
// Shapes and colours only; the style file decides the look.
//   node tools/elements.mjs street [--style name]
import { C, blob, poly, rrect, ellipsePath, piece, flat, layer, ribbon, svg, rng } from '../kit.mjs';

const r1 = (v) => Math.round(v * 10) / 10;
const TAU = Math.PI * 2;

// mix two #rrggbb colours: t = 0 gives a, 1 gives b
function mix(a, b, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
// a soft glow: one ellipse filled with a radial gradient, brightest in the middle and fading to
// nothing at the rim (as bright in the middle as the n thin rings of opacity op it replaces)
let haloId = 0;
const halo = (cx, cy, rx, ry, color, n = 7, op = 0.12) => {
  const id = `st-halo-${haloId++}`, peak = (1 - Math.pow(1 - op, n)).toFixed(3);
  return [
    `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${peak}"/><stop offset="0.45" stop-color="${color}" stop-opacity="${(peak * 0.55).toFixed(3)}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient></defs>`,
    flat(ellipsePath(cx, cy, rx, ry), `url(#${id})`),
  ];
};
const circles = (pts, color) => pts.map(([x, y, r]) => flat(ellipsePath(x, y, r), color));
// a rectangle with a round top (doors, arched windows)
const archRect = (x, y, w, h) => `M ${r1(x)} ${r1(y + h)} V ${r1(y + w / 2)} A ${r1(w / 2)} ${r1(w / 2)} 0 0 1 ${r1(x + w)} ${r1(y + w / 2)} V ${r1(y + h)} Z`;
// points along a cubic curve
const bez = (p0, p1, p2, p3, n = 12) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n, u = 1 - t;
  return [0, 1].map((a) => u * u * u * p0[a] + 3 * u * u * t * p1[a] + 3 * u * t * t * p2[a] + t * t * t * p3[a]);
});
const rot = (x, y, cx, cy, deg) => { const a = (deg * Math.PI) / 180, dx = x - cx, dy = y - cy; return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)]; };

// ---- colours ------------------------------------------------------------------------------
const SNOW = '#eaf0f8', SNOW_SH = '#a7b8d6', SNOW_LO = '#7f91b6';
const LIT = '#ffd47c', LIT_HI = '#fff1c4', LIT_LO = '#f2a24c', LIT_DEEP = '#d9783a';
const IRON = '#2c2f42', IRON_HI = '#4d5373', IRON_LO = '#1e2030';
const BRASS = '#e0aa3e', BRASS_HI = '#f8dc8a', BRASS_LO = '#b07a26';
const NIGHT_GLASS = '#222b47', NIGHT_GLASS_HI = '#3d4b74';
const DAY_GLASS = '#5a7ea2', DAY_GLASS_HI = '#a9cbe3';

// ---- snow -------------------------------------------------------------------------------------
// a puffy snow strip lying on a ledge at height y, from xa to xb, th thick, with a few drips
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
// snow lying along a slope or a curve (points left to right)
const slopeSnow = (pts, th) => ribbon(pts.map(([x, y]) => [x, y - th * 0.28]), th, th * 0.9);
// draw a set of snow shapes [[d, th], ...]: a blue shaded body, white on top
const snowLayer = (list) => list.length ? [
  layer('s1', list.map(([d]) => flat(d, SNOW_SH))),
  layer('t', list.map(([d, th]) => flat(d, SNOW, { transform: `translate(0 ${r1(-th * 0.24)})` }))),
] : [];

// ---- windows and doors ------------------------------------------------------------------------
// one window at x, y (top-left of the glass), w x h. kind: lit | dim | dark | feast | folk
// pal.night picks night or day glass. o: { arch, shut, drape, snow, pot, folk: [...] }
function win(x, y, w, h, kind, pal, o = {}) {
  const out = [], night = pal.night, R = rng(Math.round(x * 7 + y * 3));
  const shape = (ax, ay, aw, ah) => (o.arch ? archRect(ax, ay, aw, ah) : rrect(ax, ay, aw, ah, 5));
  const cx = x + w / 2, cy = y + h / 2;
  const lit = kind === 'lit' || kind === 'dim' || kind === 'feast';
  if (lit) out.push(layer('t', halo(cx, cy + h * 0.1, w * 1.05, h * 0.9, LIT, 12, 0.026)));
  if (o.shut) {
    const sw = w * 0.48;
    const slats = (sx) => Array.from({ length: Math.floor(h / 34) }, (_, i) => flat(rrect(sx + 8, y + 14 + i * 34, sw - 16, 9, 3), mix(pal.shut, '#000000', 0.22)));
    out.push(layer('s2', [flat(rrect(x - sw - 22, y - 6, sw, h + 12, 5), pal.shut), flat(rrect(x + w + 22, y - 6, sw, h + 12, 5), pal.shut)]));
    out.push(layer('t', [...slats(x - sw - 22), ...slats(x + w + 22)], { op: 0.7 }));
  }
  out.push(piece(shape(x - 16, y - 16, w + 32, h + 30), pal.trim, { f: 's1' }));
  const glass = shape(x, y, w, h);
  if (kind === 'lit') {
    out.push(layer('s2', [flat(glass, LIT_LO), flat(ellipsePath(cx, y + h * 0.56, w * 0.44, h * 0.4), LIT), flat(ellipsePath(cx, y + h * 0.5, w * 0.22, h * 0.17), LIT_HI)]));
    if (o.pot) out.push(layer('t', [flat(rrect(cx - w * 0.12, y + h - h * 0.16, w * 0.24, h * 0.16, 6), '#9a4e2c'), ...circles([[cx - w * 0.08, y + h * 0.8, w * 0.09], [cx + w * 0.07, y + h * 0.78, w * 0.1], [cx, y + h * 0.72, w * 0.1]], '#4f6b45'), ...circles([[cx - w * 0.05, y + h * 0.73, w * 0.035], [cx + w * 0.08, y + h * 0.72, w * 0.035]], C.red)]));
    const cur = pal.curtain ?? '#b8473a';
    out.push(layer('s1', [
      flat(blob([[x, y], [x + w * 0.3, y], [x + w * 0.24, y + h * 0.3], [x + w * 0.1, y + h * 0.56], [x + w * 0.16, y + h], [x, y + h]], 0.5), cur),
      flat(blob([[x + w, y], [x + w * 0.7, y], [x + w * 0.76, y + h * 0.3], [x + w * 0.9, y + h * 0.56], [x + w * 0.84, y + h], [x + w, y + h]], 0.5), cur),
    ]));
    out.push(layer('t', [flat(rrect(x, y + h * 0.5, w * 0.14, h * 0.06, 4), C.goldPale), flat(rrect(x + w * 0.86, y + h * 0.5, w * 0.14, h * 0.06, 4), C.goldPale)]));
  } else if (kind === 'dim') {
    out.push(layer('s2', [flat(glass, '#cf8443'), flat(ellipsePath(cx, cy, w * 0.4, h * 0.38), '#e9a65a')]));
    out.push(layer('t', Array.from({ length: 5 }, (_, i) => flat(rrect(x + w * (0.1 + i * 0.18), y + 4, w * 0.06, h - 8, 4), '#b86a35')), { op: 0.55 }));
  } else if (kind === 'dark') {
    const g = night ? NIGHT_GLASS : DAY_GLASS, gh = night ? NIGHT_GLASS_HI : DAY_GLASS_HI;
    out.push(layer('s2', [flat(glass, g)]));
    out.push(layer('t', [flat(poly([[x + w * 0.15, y + h], [x + w * 0.62, y], [x + w * 0.86, y], [x + w * 0.39, y + h]]), gh, { op: 0.5 }), flat(poly([[x + w * 0.62, y + h], [x + w * 0.92, y + h * 0.36], [x + w, y + h * 0.36], [x + w, y + h * 0.5], [x + w * 0.74, y + h]]), gh, { op: 0.35 })]));
  } else if (kind === 'folk') {
    // an open window: dark room behind, casements swung out, people leaning out to look
    out.push(layer('s2', [flat(glass, '#3b4f6a')]));
    out.push(layer('t', [flat(ellipsePath(cx, y + h * 0.3, w * 0.3, h * 0.2), '#4e6585')], { op: 0.7 }));
    for (const f of o.folk ?? [{}]) out.push(...folk(x + w * (f.at ?? 0.5), y + h + h * 0.18, f.s ?? w / 300, { ...pickFolk(R), ...f }));
  } else if (kind === 'feast') out.push(...feastInside(x, y, w, h));
  // bars
  if (kind !== 'folk') {
    const bars = [flat(rrect(cx - 6, y, 12, h), pal.trim), flat(rrect(x, y + h * 0.42 - 6, w, 12), pal.trim)];
    if (w > 340) bars.push(flat(rrect(x + w * 0.25 - 5, y, 10, h), pal.trim), flat(rrect(x + w * 0.75 - 5, y, 10, h), pal.trim));
    out.push(layer('t', bars));
    if (night && kind !== 'dark') out.push(layer('t', [ // frost in the bottom corners of the panes
      flat(blob([[x, y + h], [x, y + h * 0.78], [x + w * 0.08, y + h * 0.86], [x + w * 0.2, y + h * 0.92], [x + w * 0.3, y + h]], 0.8), '#ffffff'),
      flat(blob([[x + w, y + h], [x + w, y + h * 0.8], [x + w * 0.9, y + h * 0.88], [x + w * 0.78, y + h * 0.95], [x + w * 0.7, y + h]], 0.8), '#ffffff'),
    ], { op: 0.5 }));
  } else {
    out.push(layer('s2', [flat(poly([[x - 4, y], [x - w * 0.26, y + 20], [x - w * 0.26, y + h + 6], [x - 4, y + h]]), mix(pal.trim, '#5a7ea2', 0.25)), flat(poly([[x + w + 4, y], [x + w * 1.26, y + 20], [x + w * 1.26, y + h + 6], [x + w + 4, y + h]]), mix(pal.trim, '#5a7ea2', 0.25))]));
  }
  // the sill
  out.push(piece(rrect(x - 30, y + h + 8, w + 60, 26, 6), pal.trim, { f: 's2' }));
  if (o.drape) {
    // a rug hung over the sill for the festival: straight sides, a gold border and fringe
    const d = o.drape, dw = w * 1.05, dx = cx - dw / 2, dy = y + h + 14, dh = Math.min(170, h * 0.7);
    out.push(piece(rrect(dx, dy, dw, dh, 6), d, { f: 's1' }));
    out.push(layer('t', [flat(rrect(dx + 12, dy + 14, dw - 24, 10, 4), C.goldPale), flat(rrect(dx + 12, dy + dh - 24, dw - 24, 10, 4), C.goldPale), flat(poly([[cx, dy + dh * 0.3], [cx + 26, dy + dh * 0.5], [cx, dy + dh * 0.7], [cx - 26, dy + dh * 0.5]]), C.goldPale),
      ...Array.from({ length: Math.floor(dw / 22) }, (_, i) => flat(rrect(dx + 8 + i * 22, dy + dh - 2, 7, 18, 3), C.goldPale))]));
  }
  if (o.snow) {
    const S = rng(Math.round(x + y));
    out.push(...snowLayer([[capPath(x - 34, x + w + 34, y + h + 10, 30, S, 0.4), 30], [o.arch ? slopeSnow(Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (1.2 + i * 0.075); return [cx + Math.cos(a) * (w / 2 + 14), y + w / 2 + Math.sin(a) * (w / 2 + 14)]; }), 22) : capPath(x - 22, x + w + 22, y - 16, 22, S, 0.2), 22]]));
  }
  return out;
}

// the family's lit room seen through the big window: warm shapes only
function feastInside(x, y, w, h) {
  const SIL = '#7c3f2b', SIL2 = '#8f4c31';
  const head = (hx, hy, r) => flat(ellipsePath(hx, hy, r, r * 0.95), SIL);
  const body = (bx, by, bw, bh) => flat(blob([[bx - bw / 2, by + bh], [bx - bw * 0.44, by + bh * 0.25], [bx - bw * 0.25, by], [bx + bw * 0.25, by], [bx + bw * 0.44, by + bh * 0.25], [bx + bw / 2, by + bh]], 0.6), SIL);
  const ty = y + h * 0.66;
  return [
    layer('s2', [flat(rrect(x, y, w, h, 4), '#f1b45f')]),
    layer('t', Array.from({ length: Math.floor(w / 46) }, (_, i) => flat(rrect(x + 14 + i * 46, y, 14, h * 0.66, 4), '#e69c4b')), { op: 0.5 }),
    layer('t', halo(x + w * 0.52, y + h * 0.3, w * 0.42, h * 0.32, LIT_HI, 6, 0.12)),
    // a picture on the wall, the hanging lamp
    layer('t', [flat(rrect(x + w * 0.08, y + h * 0.14, w * 0.14, h * 0.17, 4), '#9a5a32'), flat(rrect(x + w * 0.095, y + h * 0.16, w * 0.11, h * 0.13, 3), '#f6d79a'), flat(ellipsePath(x + w * 0.15, y + h * 0.24, w * 0.03, h * 0.03), C.coral)]),
    layer('t', [flat(rrect(x + w * 0.52 - 3, y, 6, h * 0.14), '#6a3a26'), flat(blob([[x + w * 0.44, y + h * 0.24], [x + w * 0.48, y + h * 0.14], [x + w * 0.56, y + h * 0.14], [x + w * 0.6, y + h * 0.24]], 0.4), C.red), flat(ellipsePath(x + w * 0.52, y + h * 0.25, w * 0.04, h * 0.025), LIT_HI)]),
    // father, child, mother behind the table
    layer('s1', [body(x + w * 0.22, y + h * 0.5, w * 0.24, h * 0.3), head(x + w * 0.22, y + h * 0.4, w * 0.085),
      body(x + w * 0.4, y + h * 0.58, w * 0.15, h * 0.2), head(x + w * 0.4, y + h * 0.52, w * 0.062),
      body(x + w * 0.78, y + h * 0.52, w * 0.22, h * 0.26), head(x + w * 0.78, y + h * 0.42, w * 0.08), flat(ellipsePath(x + w * 0.8, y + h * 0.31, w * 0.04, w * 0.04), SIL)]),
    layer('t', [flat(ellipsePath(x + w * 0.4, y + h * 0.455, w * 0.03, w * 0.022), SIL2), flat(rrect(x + w * 0.34, y + h * 0.6, w * 0.12, h * 0.03, 4), SIL2)]),
    // the table with its cloth, the roast on a dish, candles, apples
    layer('s1', [flat(rrect(x - 2, ty, w + 4, h - (ty - y), 3), '#fbeed6'), ...Array.from({ length: 9 }, (_, i) => flat(ellipsePath(x + (w * (i + 0.5)) / 9, y + h - 2, w / 20, 8), '#fbeed6'))]),
    layer('t', [flat(rrect(x, ty, w, 10, 3), '#e3c9a0')]),
    layer('s2', [flat(ellipsePath(x + w * 0.58, ty, w * 0.15, h * 0.04), '#ffffff')]),
    layer('s1', [flat(blob([[x + w * 0.47, ty - 2], [x + w * 0.49, ty - h * 0.1], [x + w * 0.57, ty - h * 0.15], [x + w * 0.67, ty - h * 0.11], [x + w * 0.69, ty - 2]], 0.8), '#b8622d')]),
    layer('t', [flat(ellipsePath(x + w * 0.56, ty - h * 0.1, w * 0.04, h * 0.025), '#e9a056'), flat(rrect(x + w * 0.68, ty - h * 0.07, w * 0.05, h * 0.03, 6), '#b8622d')]),
    layer('t', [...circles([[x + w * 0.3, ty - 10, w * 0.025], [x + w * 0.34, ty - 8, w * 0.022], [x + w * 0.32, ty - 22, w * 0.022]], C.red),
      flat(rrect(x + w * 0.86, ty - h * 0.16, w * 0.025, h * 0.16, 2), '#fff6e0'), flat(ellipsePath(x + w * 0.872, ty - h * 0.19, w * 0.014, h * 0.03), LIT_HI)]),
  ];
}

// an arched door with a stone frame and a step; o: { fan: 'lit' | 'dark', wreath, snow }
function door(x, base, w, h, pal, o = {}) {
  const R = rng(Math.round(x));
  const out = [
    piece(archRect(x - 28, base - h - 28, w + 56, h + 28), pal.trim, { f: 's1' }),
    piece(archRect(x, base - h, w, h), pal.door, { f: 's2' }),
    layer('t', Array.from({ length: 4 }, (_, i) => flat(rrect(x + (w * (i + 1)) / 5 - 4, base - h + w * 0.5, 8, h - w * 0.5 - 20, 3), mix(pal.door, '#000000', 0.25))), { op: 0.6 }),
    layer('t', [flat(rrect(x + w * 0.12, base - h * 0.42, w * 0.76, h * 0.18, 8), mix(pal.door, '#ffffff', 0.14))], { op: 0.8 }),
  ];
  if (o.fan) {
    const fx = x + w / 2, fy = base - h + w / 2, fr = w * 0.36;
    out.push(layer('s2', [flat(`M ${r1(fx - fr)} ${r1(fy)} A ${r1(fr)} ${r1(fr)} 0 0 1 ${r1(fx + fr)} ${r1(fy)} Z`, o.fan === 'lit' ? LIT : pal.night ? NIGHT_GLASS : DAY_GLASS)]));
    out.push(layer('t', [-50, 0, 50].map((a) => flat(ribbon([[fx, fy], rot(fx, fy - fr, fx, fy, a)], 8), pal.trim))));
    if (o.fan === 'lit') out.push(layer('t', halo(fx, fy - fr * 0.4, fr * 1.6, fr * 1.1, LIT, 5, 0.06)));
  }
  out.push(layer('t', [flat(ellipsePath(x + w * 0.8, base - h * 0.42, 14), BRASS), flat(ellipsePath(x + w * 0.8 - 4, base - h * 0.42 - 4, 5), BRASS_HI)]));
  if (o.wreath) {
    const wx = x + w / 2, wy = base - h * 0.62, wr = w * 0.2;
    out.push(layer('s1', Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * TAU; return flat(ellipsePath(wx + Math.cos(a) * wr, wy + Math.sin(a) * wr, wr * 0.36, wr * 0.26), i % 2 ? '#3f6b45' : '#2f5638', { rot: (a * 180) / Math.PI, at: [wx + Math.cos(a) * wr, wy + Math.sin(a) * wr] }); })));
    out.push(layer('t', [...circles([[wx - wr * 0.7, wy - wr * 0.6, 8], [wx + wr * 0.8, wy - wr * 0.3, 8], [wx + wr * 0.2, wy + wr * 0.95, 8]], C.red), flat(blob([[wx - 30, wy + wr - 6], [wx, wy + wr + 8], [wx + 30, wy + wr - 6], [wx + 28, wy + wr + 30], [wx, wy + wr + 14], [wx - 28, wy + wr + 30]], 0.5), C.red)]));
  }
  out.push(piece(rrect(x - 50, base - 30, w + 100, 34, 6), pal.step ?? mix(pal.trim, '#000000', 0.2), { f: 's2' }));
  if (o.snow) out.push(...snowLayer([[capPath(x - 54, x + w + 54, base - 28, 30, R, 0.2), 30]]));
  return out;
}

// ---- a town-house front -------------------------------------------------------------------------
// o: { w, wallH, top: 'step' | 'bell' | 'point' | 'eaves', topH, pal, wins, doors, snow, course, balcony, chimneys, seed }
// wins / doors / balcony use wall coordinates: x from the wall's left edge, y down from the top of the wall
function house(ox, base, o) {
  const { w, wallH, top = 'step', topH = 320, pal, snow = false } = o;
  const R = rng(o.seed ?? 7);
  const x0 = ox, x1 = ox + w, yT = base - wallH, cx = ox + w / 2;
  const out = [], caps = [], snows = [], trims = [];
  let outline;
  if (top === 'step') {
    const n = o.steps ?? 4, apex = w * 0.13, run = (w / 2 - apex) / (n - 1), rise = topH / n;
    const left = [[x0, yT]];
    for (let i = 0; i < n - 1; i++) { left.push([x0 + i * run, yT - (i + 1) * rise], [x0 + (i + 1) * run, yT - (i + 1) * rise]); caps.push([x0 + i * run, x0 + (i + 1) * run, yT - (i + 1) * rise], [x1 - (i + 1) * run, x1 - i * run, yT - (i + 1) * rise]); }
    left.push([cx - apex, yT - n * rise]);
    caps.push([cx - apex, cx + apex, yT - n * rise]);
    outline = poly([[x0, base], ...left, ...left.slice().reverse().map(([x, y]) => [2 * cx - x, y]), [x1, base]]);
    out.push(() => [layer('t', [flat(ellipsePath(cx, yT - topH * 0.45, w * 0.07, w * 0.07), pal.trim)]), layer('t', [flat(ellipsePath(cx, yT - topH * 0.45, w * 0.05, w * 0.05), pal.night ? NIGHT_GLASS : DAY_GLASS)])]);
  } else if (top === 'bell') {
    const h = topH;
    const L0 = [x0, yT - 0.16 * h], L1 = [x0 + 0.26 * w, yT - 0.6 * h], R1 = [x1 - 0.26 * w, yT - 0.6 * h], R0 = [x1, yT - 0.16 * h];
    const sL = bez(L0, [x0, yT - 0.44 * h], [x0 + 0.26 * w, yT - 0.36 * h], L1);
    const crown = bez(L1, [x0 + 0.26 * w, yT - 1.1 * h], [x1 - 0.26 * w, yT - 1.1 * h], R1, 16);
    const sR = bez(R1, [x1 - 0.26 * w, yT - 0.36 * h], [x1, yT - 0.44 * h], R0);
    const edge = [[x0, yT], ...sL, ...crown.slice(1), ...sR.slice(1), [x1, yT]];
    outline = poly([[x0, base], ...edge, [x1, base]]);
    trims.push(ribbon(edge.map(([x, y]) => [x, y + 4]), 26));
    if (snow) snows.push([slopeSnow(crown.slice(1, -1), 34), 34], [slopeSnow(sL.slice(4), 26), 26], [slopeSnow(sR.slice(0, -4), 26), 26]);
    out.push(() => [layer('s1', circles([[L1[0] + 4, L1[1] + 34, 26], [R1[0] - 4, R1[1] + 34, 26]], pal.trim)),
      layer('t', [flat(ellipsePath(cx, yT - 0.5 * h, w * 0.1, w * 0.1), pal.trim)]), layer('t', [flat(ellipsePath(cx, yT - 0.5 * h, w * 0.075, w * 0.075), o.oculus === 'lit' ? LIT : pal.night ? NIGHT_GLASS : DAY_GLASS)]),
      ...(o.oculus === 'lit' ? [layer('t', halo(cx, yT - 0.5 * h, w * 0.16, w * 0.16, LIT, 4, 0.08))] : [])]);
  } else if (top === 'point') {
    outline = poly([[x0, base], [x0, yT], [cx, yT - topH], [x1, yT], [x1, base]]);
    trims.push(ribbon([[x0 - 24, yT + 22], [cx, yT - topH - 14], [x1 + 24, yT + 22]], 34));
    if (snow) snows.push([slopeSnow([[x0 - 20, yT + 4], [cx, yT - topH - 34]], 34), 34], [slopeSnow([[cx, yT - topH - 34], [x1 + 20, yT + 4]], 34), 34]);
    out.push(() => [layer('t', [flat(archRect(cx - w * 0.07, yT - topH * 0.5, w * 0.14, topH * 0.32), pal.trim)]), layer('t', [flat(archRect(cx - w * 0.05, yT - topH * 0.48, w * 0.1, topH * 0.28), pal.night ? NIGHT_GLASS : DAY_GLASS)])]);
  } else outline = rrect(x0, yT, w, wallH, 2);

  // chimneys and an eaves roof sit behind / above the wall
  for (const chx of o.chimneys ?? []) {
    const cy0 = top === 'eaves' ? yT - topH - 90 : yT - topH * 0.7;
    out.unshift(piece(rrect(x0 + chx - 40, cy0, 80, 260, 4), pal.lo, { f: 'p2' }), piece(rrect(x0 + chx - 52, cy0 - 24, 104, 30, 6), pal.trim, { f: 's1' }));
    if (snow) snows.push([capPath(x0 + chx - 56, x0 + chx + 56, cy0 - 22, 30, R, 0.2), 30]);
  }
  if (top === 'eaves') {
    const roof = poly([[x0 - 46, yT + 18], [x0 + 46, yT - topH], [x1 - 46, yT - topH], [x1 + 46, yT + 18]]);
    out.push(piece(roof, pal.roof, { f: 'p2' }));
    out.push(layer('t', Array.from({ length: 5 }, (_, i) => { const t = (i + 1) / 6, yy = yT - topH + t * (topH + 18); return flat(rrect(x0 + 46 - t * 92, yy - 5, w - 92 + t * 184, 10, 4), pal.roofHi); }), { op: 0.55 }));
    for (const dx of o.dormers ?? []) {
      const dX = x0 + dx;
      out.push(piece(poly([[dX - 90, yT - topH * 0.15], [dX - 90, yT - topH * 0.62], [dX, yT - topH * 1.05], [dX + 90, yT - topH * 0.62], [dX + 90, yT - topH * 0.15]]), pal.wall, { f: 's1' }));
      out.push(...win(dX - 44, yT - topH * 0.58, 88, topH * 0.38, o.dormerKind ?? 'dark', pal, { snow }));
      if (snow) snows.push([slopeSnow([[dX - 104, yT - topH * 0.58], [dX, yT - topH * 1.08]], 26), 26], [slopeSnow([[dX, yT - topH * 1.08], [dX + 104, yT - topH * 0.58]], 26), 26]);
    }
    if (snow) {
      const top2 = [], bot = [];
      const n = Math.round(w / 70);
      for (let i = 0; i <= n; i++) top2.push([x0 + 40 + ((w - 80) * i) / n, yT - topH - 18 - R() * 14]);
      for (let i = n; i >= 0; i--) bot.push([x0 - 50 + ((w + 100) * i) / n, yT - topH * 0.18 + (R() < 0.5 ? topH * (0.16 + R() * 0.12) : 0)]);
      snows.unshift([blob([...top2, [x1 + 56, yT - topH * 0.1], ...bot, [x0 - 56, yT - topH * 0.1]], 0.8), 40]);
      out.push(layer('t', Array.from({ length: Math.round(w / 90) }, () => { const ix = x0 + 20 + R() * (w - 40), L = 30 + R() * 50; return flat(poly([[ix - 9, yT + 14], [ix + 9, yT + 14], [ix + 1, yT + 14 + L]]), '#dfe9f6'); })));
    }
    if (pal.eaveTrim) out.push(layer('t', [flat(rrect(x0 - 46, yT + 6, w + 92, 18, 6), pal.eaveTrim)]));
  }

  // the wall
  out.push(piece(outline, pal.wall, { f: 'p1' }));
  const bricks = [];
  for (let i = 0; i < Math.round((w * wallH) / 26000); i++) bricks.push(flat(rrect(x0 + 20 + R() * (w - 90), yT + 20 + R() * (wallH - 120), 46 + R() * 30, 20, 5), R() < 0.6 ? pal.lo : pal.hi));
  out.push(layer('t', bricks, { op: 0.4 }));
  out.push(layer('t', [flat(rrect(x0, base - wallH * 0.28, w, wallH * 0.28 - 70, 2), pal.lo)], { op: 0.22 }));
  // corner stones, string courses, the plinth
  const q = [];
  for (let y = base - 140, i = 0; y > yT + 20; y -= 64, i++) { const L = i % 2 ? 64 : 42; q.push(flat(rrect(x0, y - 50, L, 50, 4), pal.hi), flat(rrect(x1 - L, y - 50, L, 50, 4), pal.hi)); }
  out.push(layer('s2', q));
  for (const cy of o.course ?? []) {
    out.push(piece(rrect(x0 - 8, yT + cy, w + 16, 24, 6), pal.trim, { f: 's2' }));
    if (snow) snows.push([capPath(x0 - 10, x1 + 10, yT + cy + 2, 22, R, 0.25), 22]);
  }
  out.push(piece(rrect(x0 - 6, base - 74, w + 12, 74, 4), pal.lo, { f: 's1' }));
  // gable trims and caps
  if (trims.length) out.push(layer('s1', trims.map((d) => flat(d, pal.trim))));
  if (caps.length) {
    out.push(layer('s1', caps.map(([a, b, y]) => flat(rrect(a - 12, y - 18, b - a + 24, 24, 6), pal.trim))));
    if (snow) for (const [a, b, y] of caps) snows.push([capPath(a - 14, b + 14, y - 16, 30, R, 0.3), 30]);
  }
  for (const f of out.splice(0).flatMap((v) => (typeof v === 'function' ? v() : [v]))) out.push(f);
  // balcony slab and brackets (the railing is its own element, drawn in front of the cast)
  if (o.balcony) {
    const { x: bx, w: bw, y: by } = o.balcony;
    out.push(layer('s2', [0.15, 0.85].map((t) => flat(poly([[x0 + bx + bw * t - 26, yT + by + 30], [x0 + bx + bw * t + 26, yT + by + 30], [x0 + bx + bw * t, yT + by + 110]]), pal.trim))));
    out.push(piece(rrect(x0 + bx - 30, yT + by, bw + 60, 36, 6), pal.trim, { f: 's1' }));
  }
  for (const d of o.doors ?? []) out.push(...door(x0 + d.x, base - 40, d.w, d.h, pal, { ...d, snow }));
  for (const wd of o.wins ?? []) out.push(...win(x0 + wd.x, yT + wd.y, wd.w, wd.h, wd.kind, pal, { snow, ...wd }));
  // snow: on the gable and ledges, and a drift along the foot of the wall
  if (snow) {
    out.push(...snowLayer(snows));
    const drift = [];
    const n = Math.round(w / 80);
    for (let i = 0; i <= n; i++) drift.push([x0 - 30 + ((w + 60) * i) / n, base - 50 - R() * 40]);
    out.push(...snowLayer([[blob([[x0 - 50, base + 10], ...drift, [x1 + 50, base + 10]], 0.8), 30]]));
  } else if (snows.length) out.push(...snowLayer(snows));
  return out;
}

// palettes. Night: cold blues, warm windows. Day: bright paper colours.
const N1 = { night: true, wall: '#4d5d8a', hi: '#5f709e', lo: '#3b476e', trim: '#a9b3cf', roof: '#2a2f47', roofHi: '#3b4262', door: '#7c3b34', shut: '#35507a', curtain: '#b5413a' };
const N2 = { night: true, wall: '#73607f', hi: '#857393', lo: '#584766', trim: '#bcb0c8', roof: '#2d2a44', roofHi: '#423c5c', door: '#3c5a52', shut: '#4c3a5a', curtain: '#c4473a' };
const N3 = { night: true, wall: '#566c80', hi: '#647d91', lo: '#425566', trim: '#a5b5c5', roof: '#2a3044', roofHi: '#3d4660', door: '#7a5232', shut: '#3d5466', curtain: '#a8433a', eaveTrim: '#8a99ad' };
const hazed = (pal, t, to) => Object.fromEntries(Object.entries(pal).map(([k, v]) => [k, typeof v === 'string' && v[0] === '#' ? mix(v, to, t) : v]));

const D_PINK = { wall: '#f2a49c', hi: '#f7c0b8', lo: '#d9817a', trim: '#fbf3e6', roof: '#c65a3f', roofHi: '#dd7a5a', door: '#2f6f72', shut: '#2f6f72', curtain: C.red };
const D_MUST = { wall: '#f0c25a', hi: '#f7d98c', lo: '#d6a23c', trim: '#fbf3e6', roof: '#c65a3f', roofHi: '#dd7a5a', door: '#a8301f', shut: '#3f6fa8', curtain: C.red };
const D_MINT = { wall: '#9dd3be', hi: '#c0e6d6', lo: '#73b39c', trim: '#fbf3e6', roof: '#6b3a60', roofHi: '#8a5a80', door: '#d4452d', shut: '#d4452d', curtain: C.red };
const D_SKY = { wall: '#9cc4e2', hi: '#c0dcef', lo: '#75a2c6', trim: '#fbf3e6', roof: '#c65a3f', roofHi: '#dd7a5a', door: '#e5a82e', shut: '#e5a82e', curtain: C.red, eaveTrim: '#fbf3e6' };
const D_LILAC = { wall: '#c2a6d6', hi: '#d8c4e6', lo: '#9f82b6', trim: '#fbf3e6', roof: '#2f6f72', roofHi: '#4f8f8f', door: '#e5a82e', shut: '#e5a82e', curtain: C.red };
const D_CORAL = { wall: '#ec8c69', hi: '#f4ac8e', lo: '#d06d4c', trim: '#fbf3e6', roof: '#55718e', roofHi: '#7590ae', door: '#2f6f72', shut: '#2f6f72', curtain: C.mustard };

// ---- crowd people --------------------------------------------------------------------------------
const SKINS = [C.skin, '#f0c39c', C.skinDeep, C.tan, '#b97c58', '#8d5a3e'];
const HAIRS = [C.woodDeep, C.ink, '#a45a2a', '#e0b45a', C.wood, '#6b4a3a', '#c86a3a'];
const COATS = [C.red, C.teal, C.mustard, C.plum, C.slate, C.coral, C.moss, '#3f6fa8', C.mauve, '#e07a9a'];
const FLAGS = [C.red, C.mustard, C.teal, '#3f6fa8', '#e07a9a'];
const pickFolk = (R) => ({
  skin: SKINS[Math.floor(R() * SKINS.length)], hair: HAIRS[Math.floor(R() * HAIRS.length)],
  coat: COATS[Math.floor(R() * COATS.length)], coat2: [C.cream, C.mustard, C.white, C.goldPale][Math.floor(R() * 4)],
  style: Math.floor(R() * 4), hat: R() < 0.45 ? 1 + Math.floor(R() * 3) : 0, arms: [0, 1, 1, 2][Math.floor(R() * 4)],
  flag: R() < 0.4 ? FLAGS[Math.floor(R() * FLAGS.length)] : null, side: R() < 0.5 ? -1 : 1, mouth: R() < 0.7 ? 'o' : 'smile',
});
// one cheering onlooker standing at x, feet at base, scale s (s 1 = about 430 tall)
function folk(x, base, s, p, tint = 0, haze = '#c4d6e6') {
  const T = (c) => (tint ? mix(c, haze, tint) : c);
  const hr = 88 * s, sh = base - 240 * s, hx = x, hy = sh - hr * 0.62;
  const out = [];
  const arm = (side) => {
    const sx = x + side * 58 * s, sy = sh + 34 * s, ex = x + side * 122 * s, ey = sh - 40 * s, hx2 = x + side * 112 * s, hy2 = sh - 150 * s;
    return { d: ribbon([[sx, sy], [ex, ey], [hx2, hy2]], 44 * s, 36 * s), hand: [hx2, hy2 - 10 * s] };
  };
  const arms = p.arms === 2 ? [arm(-1), arm(1)] : p.arms === 1 ? [arm(p.side ?? 1)] : [];
  if (p.flag && arms.length) {
    const [fx, fy] = arms[arms.length - 1].hand, d = p.side ?? 1;
    out.push(layer('t', [flat(rrect(fx - 4 * s, fy - 150 * s, 8 * s, 170 * s, 3), T(C.woodDeep))]));
    out.push(piece(poly([[fx, fy - 150 * s], [fx + d * 96 * s, fy - 124 * s], [fx, fy - 96 * s]]), T(p.flag), { f: 's2' }));
  }
  if (p.hat === 2) out.push(piece(ellipsePath(hx, hy - hr * 0.12, hr * 1.22, hr * 1.12), T(p.coat2 === C.white ? C.goldPale : p.coat2), { f: 's1' })); // bonnet behind the head
  if (p.style === 1 && !p.hat) out.push(piece(ellipsePath(hx, hy - hr * 1.02, hr * 0.42), T(p.hair), { f: 's1' }));
  if (p.style === 2) out.push(layer('s1', circles([[hx - hr * 1.0, hy + hr * 0.3, hr * 0.32], [hx + hr * 1.0, hy + hr * 0.3, hr * 0.32]], T(p.hair))));
  if (arms.length) out.push(layer('s2', arms.map((a) => flat(a.d, T(p.coat)))), layer('t', arms.map((a) => flat(ellipsePath(a.hand[0], a.hand[1], 24 * s), T(p.skin)))));
  out.push(piece(blob([[x - 100 * s, base + 10], [x - 96 * s, sh + 70 * s], [x - 64 * s, sh], [x + 64 * s, sh], [x + 96 * s, sh + 70 * s], [x + 100 * s, base + 10]], 0.55), T(p.coat), { f: 'p2' }));
  out.push(layer('t', [flat(ellipsePath(x, sh + 10 * s, 58 * s, 22 * s), T(p.coat2)), ...circles([[x, sh + 80 * s, 9 * s], [x, sh + 130 * s, 9 * s]], T(p.coat2))]));
  out.push(piece(ellipsePath(hx, hy, hr, hr * 0.94), T(p.skin), { f: 's1' }));
  // hair: a cap over the top of the head
  const hairCap = blob([[hx - hr * 0.98, hy + (p.style === 3 ? hr * 0.5 : 0)], [hx - hr * 0.9, hy - hr * 0.55], [hx - hr * 0.3, hy - hr * 0.98], [hx + hr * 0.4, hy - hr * 0.96], [hx + hr * 0.92, hy - hr * 0.5], [hx + hr * 0.98, hy + (p.style === 3 ? hr * 0.5 : 0)], [hx + hr * 0.6, hy - hr * 0.38], [hx, hy - hr * 0.5], [hx - hr * 0.6, hy - hr * 0.36]], 0.8);
  out.push(layer('s2', [flat(hairCap, T(p.hair))]));
  if (p.hat === 1) out.push(layer('s1', [flat(rrect(hx - hr * 0.6, hy - hr * 1.78, hr * 1.2, hr * 0.98, 8), T(C.ink)), flat(ellipsePath(hx, hy - hr * 0.82, hr * 0.98, hr * 0.17), T(C.ink))]), layer('t', [flat(rrect(hx - hr * 0.6, hy - hr * 1.02, hr * 1.2, hr * 0.16, 3), T(p.coat === C.red ? C.mustard : C.red))]));
  if (p.hat === 3) out.push(layer('s1', [flat(blob([[hx - hr * 0.98, hy - hr * 0.42], [hx - hr * 0.8, hy - hr * 0.96], [hx, hy - hr * 1.16], [hx + hr * 0.8, hy - hr * 0.96], [hx + hr * 0.98, hy - hr * 0.42]], 0.7), T(p.coat2 === C.white ? C.teal : p.coat)), flat(ellipsePath(hx + hr * 0.62, hy - hr * 0.44, hr * 0.5, hr * 0.13), T(C.inkSoft))]), layer('t', [flat(ellipsePath(hx, hy - hr * 1.14, hr * 0.16), T(C.white))]));
  // face
  const ey = hy + hr * 0.14, eg = hr * 0.36, er = hr * 0.12;
  out.push(layer('t', [-1, 1].map((d) => flat(ellipsePath(hx + d * hr * 0.56, hy + hr * 0.42, hr * 0.16, hr * 0.11), T(C.blush))), { op: 0.7 }));
  out.push(layer('t', [-1, 1].flatMap((d) => [flat(ellipsePath(hx + d * eg, ey, er, er * 1.15), T(C.ink)), flat(ellipsePath(hx + d * eg - er * 0.3, ey - er * 0.4, er * 0.36), '#ffffff')])));
  out.push(layer('t', [p.mouth === 'o' ? flat(ellipsePath(hx, hy + hr * 0.46, hr * 0.13, hr * 0.12), T(C.lip)) : flat(`M ${r1(hx - hr * 0.16)} ${r1(hy + hr * 0.4)} Q ${r1(hx)} ${r1(hy + hr * 0.6)} ${r1(hx + hr * 0.16)} ${r1(hy + hr * 0.4)} Q ${r1(hx)} ${r1(hy + hr * 0.48)} ${r1(hx - hr * 0.16)} ${r1(hy + hr * 0.4)} Z`, T(C.lip))]));
  return out;
}

// ---- the snowy street -------------------------------------------------------------------------------
// a tall stepped-gable house, door on the left (800 x 1520, wall foot at the bottom)
const snowHouseStep = () => svg(800, 1520, house(40, 1520, {
  w: 720, wallH: 1060, top: 'step', topH: 420, pal: N1, snow: true, seed: 3, course: [470],
  doors: [{ x: 70, w: 230, h: 560, fan: 'lit', wreath: true }],
  wins: [{ x: 430, y: 640, w: 200, h: 290, kind: 'lit', pot: true }, { x: 90, y: 140, w: 190, h: 270, kind: 'dark' }, { x: 440, y: 140, w: 190, h: 270, kind: 'lit' }],
}));
// the family's house: a curly gable, the big window with the warm room behind it (940 x 1480)
const snowHouseFeast = () => svg(940, 1480, house(40, 1480, {
  w: 860, wallH: 1100, top: 'bell', topH: 360, pal: N2, snow: true, seed: 5, course: [500], oculus: 'lit',
  wins: [{ x: 150, y: 620, w: 560, h: 370, kind: 'feast' }, { x: 130, y: 150, w: 210, h: 280, kind: 'lit', arch: true }, { x: 520, y: 150, w: 210, h: 280, kind: 'dim', arch: true }],
}));
// the plain house set back from the corner: a wide bare wall on the ground floor for the visions (1440 x 1600)
const snowHousePlain = () => svg(1440, 1600, house(40, 1600, {
  w: 1360, wallH: 1240, top: 'eaves', topH: 230, pal: N3, snow: true, seed: 11, chimneys: [300, 1100], dormers: [680], dormerKind: 'lit', course: [500],
  doors: [{ x: 1060, w: 240, h: 580, fan: 'dark' }],
  wins: [{ x: 120, y: 130, w: 200, h: 280, kind: 'dark' }, { x: 470, y: 130, w: 200, h: 280, kind: 'dim' }, { x: 820, y: 130, w: 200, h: 280, kind: 'dark' }, { x: 1110, y: 130, w: 160, h: 280, kind: 'lit' }],
}));
// the side wall of the house that juts out at the corner, seen going back into the nook (260 x 1400)
function snowCorner() {
  const R = rng(4), W = 260, H = 1400, side = '#3a4568', sideLo = '#2d3654';
  const q = [];
  for (let y = H - 140, i = 0; y > 360; y -= 64, i++) q.push(flat(rrect(0, y - 50, i % 2 ? 62 : 40, 50, 4), N1.hi));
  return svg(W, H, [
    piece(poly([[0, 330], [W, 420], [W, H], [0, H]]), side, { f: 'p1' }),
    layer('t', [flat(poly([[W * 0.45, 375], [W, 420], [W, H], [W * 0.45, H]]), sideLo)], { op: 0.6 }),
    layer('t', Array.from({ length: 14 }, () => flat(rrect(70 + R() * 120, 460 + R() * 820, 40, 16, 5), sideLo)), { op: 0.5 }),
    layer('s2', q),
    // a drainpipe down the side
    layer('s1', [flat(rrect(150, 420, 30, H - 470, 12), '#5c6788'), ...[600, 900, 1200].map((y) => flat(rrect(140, y, 50, 22, 6), '#6f7a9c')), flat(rrect(128, H - 70, 74, 30, 10), '#5c6788')]),
    piece(rrect(-6, H - 74, W + 6, 74, 4), N1.lo, { f: 's1' }),
    ...snowLayer([[blob([[-30, H + 10], [-20, H - 120], [40, H - 170], [110, H - 120], [180, H - 90], [W + 20, H - 60], [W + 30, H + 10]], 0.8), 40]]),
  ]);
}

// four smaller houses further down the street, a little hazy (2800 x 1500)
function snowRow() {
  const to = '#3a4a72', t = 0.32;
  return svg(2800, 1500, [
    ...house(40, 1500, { w: 600, wallH: 980, top: 'point', topH: 360, pal: hazed(N2, t, to), snow: true, seed: 21, course: [430], wins: [{ x: 90, y: 140, w: 160, h: 230, kind: 'lit' }, { x: 350, y: 140, w: 160, h: 230, kind: 'dark' }, { x: 90, y: 560, w: 160, h: 230, kind: 'dark' }, { x: 350, y: 560, w: 160, h: 230, kind: 'lit' }] }),
    ...house(700, 1500, { w: 700, wallH: 1100, top: 'step', topH: 380, pal: hazed(N3, t, to), snow: true, seed: 22, course: [480], doors: [{ x: 250, w: 200, h: 460, fan: 'lit' }], wins: [{ x: 100, y: 140, w: 170, h: 240, kind: 'dark' }, { x: 430, y: 140, w: 170, h: 240, kind: 'lit' }] }),
    ...house(1460, 1500, { w: 560, wallH: 900, top: 'bell', topH: 320, pal: hazed(N1, t, to), snow: true, seed: 23, wins: [{ x: 70, y: 130, w: 160, h: 230, kind: 'dim' }, { x: 330, y: 130, w: 160, h: 230, kind: 'dark' }, { x: 200, y: 540, w: 160, h: 230, kind: 'lit' }] }),
    ...house(2080, 1500, { w: 680, wallH: 1020, top: 'eaves', topH: 200, chimneys: [520], pal: hazed(N2, 0.45, to), snow: true, seed: 24, wins: [{ x: 80, y: 120, w: 160, h: 230, kind: 'lit' }, { x: 440, y: 120, w: 160, h: 230, kind: 'dark' }, { x: 260, y: 520, w: 160, h: 230, kind: 'lit' }] }),
  ]);
}

// the far rooftops: roofs, a spire, chimney smoke, little lit windows (2600 x 800)
function skyline(seed, o) {
  const R = rng(seed), W = 2600, H = 800, out = [], hi = [], wins = [], snow = [], smoke = [], flags = [];
  let x = -20;
  while (x < W) {
    const bw = 150 + R() * 170, bh = 260 + R() * 280, kind = R(), top = H - bh;
    let d;
    if (kind < 0.35) d = poly([[x, H], [x, top], [x + bw / 2, top - bw * 0.55], [x + bw, top], [x + bw, H]]);
    else if (kind < 0.6) { const n = 3, run = bw / 2 / n, rise = 40; const pts = [[x, H], [x, top]]; for (let i = 1; i <= n; i++) pts.push([x + (i - 1) * run, top - i * rise], [x + i * run, top - i * rise]); const right = pts.slice(1).reverse().map(([a, b]) => [2 * (x + bw / 2) - a, b]); d = poly([...pts, ...right, [x + bw, H]]); }
    else if (kind < 0.8) d = rrect(x, top, bw, bh + 20, 4);
    else d = poly([[x - 16, H], [x - 16, top + 30], [x + 20, top - 70], [x + bw - 20, top - 70], [x + bw + 16, top + 30], [x + bw + 16, H]]);
    out.push(flat(d, R() < 0.5 ? o.a : o.b));
    if (kind < 0.35 && o.snow) snow.push(flat(slopeSnow([[x + 6, top], [x + bw / 2, top - bw * 0.55 - 6]], 16), SNOW), flat(slopeSnow([[x + bw / 2, top - bw * 0.55 - 6], [x + bw - 6, top]], 16), SNOW));
    if (kind >= 0.8 && o.snow) snow.push(flat(capPath(x + 10, x + bw - 10, top - 66, 22, R, 0.1), SNOW));
    if (kind >= 0.6 && kind < 0.8 && o.snow) snow.push(flat(capPath(x - 4, x + bw + 4, top + 4, 20, R, 0.2), SNOW));
    for (let wy = top + 60; wy < H - 60; wy += 90) for (let wx = x + 30; wx < x + bw - 50; wx += 70) if (R() < o.lit) wins.push(flat(rrect(wx, wy, 26, 38, 4), o.win));
    if (R() < 0.35) { const cx2 = x + bw * (0.2 + R() * 0.6); hi.push(flat(rrect(cx2 - 18, top - 110, 36, 120, 3), o.b)); if (o.smoke) smoke.push(...[0, 1, 2].map((i) => flat(ellipsePath(cx2 + i * 26, top - 150 - i * 60, 24 + i * 10, 18 + i * 6), o.smoke))); if (o.snow) snow.push(flat(capPath(cx2 - 22, cx2 + 22, top - 108, 14, R, 0), SNOW)); }
    x += bw + (R() < 0.3 ? 30 : -10);
  }
  // a spire and a dome
  const sp = W * 0.36, dm = W * 0.74;
  out.push(flat(poly([[sp - 90, H], [sp - 90, H - 520], [sp - 50, H - 560], [sp, H - 790], [sp + 50, H - 560], [sp + 90, H - 520], [sp + 90, H]]), o.b));
  out.push(flat(rrect(dm - 120, H - 470, 240, 470, 4), o.a), flat(`M ${dm - 130} ${H - 460} A 130 130 0 0 1 ${dm + 130} ${H - 460} Z`, o.b), flat(rrect(dm - 10, H - 640, 20, 60, 4), o.b));
  wins.push(flat(ellipsePath(sp, H - 440, 30), o.win), flat(archRect(dm - 30, H - 380, 60, 110), o.win));
  if (o.flags) flags.push(flat(poly([[sp, H - 790], [sp + 70, H - 770], [sp, H - 750]]), C.red), flat(poly([[dm, H - 640], [dm + 60, H - 622], [dm, H - 604]]), C.mustard));
  if (o.snow) snow.push(flat(slopeSnow([[sp - 46, H - 566], [sp, H - 780]], 14), SNOW), flat(`M ${dm - 132} ${H - 456} A 132 132 0 0 1 ${dm + 132} ${H - 456} L ${dm + 110} ${H - 470} A 112 100 0 0 0 ${dm - 110} ${H - 470} Z`, SNOW));
  return svg(W, H, [layer('p0', out), layer('t', hi), ...(snow.length ? [layer('t', snow, { op: 0.85 })] : []), layer('t', wins, { op: 0.9 }), ...(smoke.length ? [layer('t', smoke, { op: 0.16 })] : []), ...(flags.length ? [layer('t', flags)] : [])]);
}

// the snowy pavement, the kerb and the cobbled road; tiles side by side (2000 x 460)
function snowStreet() {
  const R = rng(9), W = 2000;
  const cob = [], snow = [], prints = [];
  for (let y = 236; y < 470; y += 34) for (let x = -20 + ((y / 34) % 2) * 30; x < W + 20; x += 62 + R() * 10) cob.push(flat(ellipsePath(x, y, 26 + R() * 6, 13), R() < 0.5 ? '#4f5978' : '#465070'));
  for (let i = 0; i < 16; i++) { const x = 40 + R() * (W - 80), y = 240 + R() * 200; snow.push(flat(blob([[x - 120 - R() * 80, y], [x - 40, y - 18 - R() * 10], [x + 60, y - 14], [x + 140 + R() * 60, y + 4], [x + 40, y + 16], [x - 60, y + 14]], 0.9), SNOW_SH)); }
  for (let i = 0; i < 14; i++) { const x = 60 + R() * (W - 120), y = 40 + R() * 110; prints.push(flat(ellipsePath(x, y, 14, 8), SNOW_SH), flat(ellipsePath(x + 34, y + 12, 14, 8), SNOW_SH)); }
  return svg(W, 460, [
    piece(rrect(-10, 200, W + 20, 280, 2), '#3b4565', { f: 'p0' }),
    layer('t', cob, { op: 0.9 }),
    // wheel ruts through snow on the road
    layer('s1', snow),
    layer('t', snow.map((s) => s.replace(SNOW_SH, SNOW)), { op: 0.7, transform: 'translate(0 -6)' }),
    piece(rrect(-10, 176, W + 20, 40, 6), '#7a84a3', { f: 's1' }),
    layer('t', Array.from({ length: 20 }, (_, i) => flat(rrect(i * 100 + 96, 180, 6, 32, 2), '#5d6788'))),
    // the snowy pavement
    piece(blob([[-20, 0], ...Array.from({ length: 11 }, (_, i) => [i * 200, 4 + R() * 12]), [W + 20, 0], [W + 20, 190], ...Array.from({ length: 11 }, (_, i) => [W - i * 200, 182 + R() * 12]), [-20, 190]], 0.6), SNOW_SH, { f: 'p1' }),
    layer('s2', [flat(blob([[-20, 0], ...Array.from({ length: 11 }, (_, i) => [i * 200, -2 + R() * 10]), [W + 20, 0], [W + 20, 166], ...Array.from({ length: 21 }, (_, i) => [W - i * 100, 160 + R() * 14]), [-20, 166]], 0.6), SNOW)]),
    layer('t', prints, { op: 0.7 }),
  ]);
}

// a heap of snow (700 x 220) and a long low drift (1200 x 150)
const snowDrift = () => { const R = rng(31); return svg(700, 220, snowLayer([[blob([[0, 220], [40, 150], [140, 90], [260, 50], [380, 60], [470, 100], [580, 120], [660, 170], [700, 220]], 0.8), 40], [capPath(220, 520, 150, 60, R, 0), 30]])); };
const snowDriftLong = () => { const R = rng(32); const pts = Array.from({ length: 13 }, (_, i) => [60 + i * 90, 70 - Math.sin((i / 12) * Math.PI) * 40 + R() * 16]); return svg(1200, 150, snowLayer([[blob([[0, 150], ...pts, [1200, 150]], 0.8), 40]])); };
const snowCapEl = () => svg(420, 100, snowLayer([[capPath(30, 390, 70, 44, rng(33), 0.5), 44]]));

// a curtain of falling snow: soft round flakes; tiles side by side (1600 x 1200)
function snowCurtain(seed, n, big) {
  const R = rng(seed), a = [], b = [];
  for (let i = 0; i < n; i++) { const r = (big ? 6 : 4) + R() * (big ? 8 : 6), x = 24 + R() * 1552, y = 20 + R() * 1160; (r > (big ? 10 : 7) ? a : b).push(flat(ellipsePath(x, y, r), R() < 0.3 ? '#dbe5f3' : '#ffffff')); }
  return svg(1600, 1200, [layer('t', b, { op: 0.75 }), layer('t', a, { op: 0.95 })]);
}

// the street lamp: an iron post, a crossbar for the lamplighter's ladder, a glowing lantern (320 x 1150)
function streetLamp() {
  const cx = 160;
  return svg(320, 1150, [
    layer('t', halo(cx, 200, 150, 150, LIT, 8, 0.05)),
    piece(blob([[cx - 22, 1070], [cx - 15, 300], [cx + 15, 300], [cx + 22, 1070]], 0.2), IRON, { f: 'p1' }),
    layer('t', [flat(rrect(cx - 10, 320, 6, 720, 3), IRON_HI)], { op: 0.8 }),
    layer('s1', [flat(rrect(cx - 34, 880, 68, 26, 10), IRON), flat(rrect(cx - 28, 620, 56, 22, 10), IRON), flat(rrect(cx - 70, 1040, 140, 60, 14), IRON), flat(rrect(cx - 86, 1094, 172, 40, 12), IRON)]),
    // the crossbar with ball ends
    layer('s2', [flat(rrect(cx - 90, 330, 180, 16, 8), IRON), ...circles([[cx - 94, 338, 14], [cx + 94, 338, 14]], IRON)]),
    // the lantern
    piece(poly([[cx - 40, 270], [cx + 40, 270], [cx + 20, 300], [cx - 20, 300]]), IRON, { f: 's1' }),
    layer('s2', [flat(poly([[cx - 58, 130], [cx + 58, 130], [cx + 44, 270], [cx - 44, 270]]), LIT_LO)]),
    layer('t', [flat(poly([[cx - 40, 146], [cx + 40, 146], [cx + 32, 256], [cx - 32, 256]]), LIT), flat(ellipsePath(cx, 210, 18, 28), LIT_HI)]),
    layer('t', [flat(rrect(cx - 4, 130, 8, 140), IRON), flat(poly([[cx - 60, 128], [cx - 52, 128], [cx - 40, 272], [cx - 48, 272]]), IRON), flat(poly([[cx + 60, 128], [cx + 52, 128], [cx + 40, 272], [cx + 48, 272]]), IRON)]),
    piece(poly([[cx - 82, 136], [cx, 66], [cx + 82, 136]]), IRON, { f: 's1' }),
    layer('t', [flat(ellipsePath(cx, 56, 16), IRON), flat(rrect(cx - 3, 30, 6, 30), IRON)]),
    ...snowLayer([[slopeSnow([[cx - 86, 132], [cx, 62]], 22), 22], [slopeSnow([[cx, 62], [cx + 86, 132]], 22), 22], [capPath(cx - 104, cx + 104, 330, 18, rng(5), 0.2), 18], [capPath(cx - 90, cx + 90, 1096, 26, rng(6), 0.2), 26]]),
  ]);
}
const lampGlow = () => svg(900, 900, [layer('t', halo(450, 450, 446, 446, LIT, 26, 0.022)), layer('t', halo(450, 450, 200, 200, LIT_HI, 14, 0.03))]);
const lightPool = () => svg(1000, 260, [layer('t', halo(500, 130, 496, 126, LIT, 18, 0.035))]);
// the shadow the jutting house throws across its neighbour: darkest at the left edge, fading upwards (420 x 700)
const shade = () => svg(420, 700, [layer('t', Array.from({ length: 14 }, (_, i) => flat(rrect(0, 260 * (1 - i / 14), 420 * (1 - i / 14), 700, 2), '#141a30', { op: 0.05 })))]);

// people far down the street, dark against the snow: a gentleman in a top hat, a lady with an
// umbrella, a child holding her hand with a little lantern (620 x 440)
function snowFolk() {
  const D = '#1e2540', D2 = '#2a3152';
  const fig = (x, s) => [flat(blob([[x - 42 * s, 440], [x - 36 * s, 300 * s + (1 - s) * 440], [x - 22 * s, 230 * s + (1 - s) * 440], [x + 22 * s, 230 * s + (1 - s) * 440], [x + 36 * s, 300 * s + (1 - s) * 440], [x + 42 * s, 440]], 0.6), D), flat(ellipsePath(x, 190 * s + (1 - s) * 440, 40 * s), D)];
  return svg(620, 440, [
    layer('t', halo(470, 330, 50, 50, LIT, 5, 0.12)),
    layer('s1', [
      ...fig(110, 1), flat(rrect(78, 40, 64, 110, 6), D), flat(ellipsePath(110, 150, 62, 12), D), flat(rrect(160, 250, 8, 190, 3), D),
      flat(blob([[250, 440], [262, 260], [300, 220], [338, 260], [350, 440]], 0.6), D), flat(ellipsePath(300, 190, 40), D), flat(rrect(298, 60, 6, 140, 3), D2),
      flat(`M 200 110 Q 300 20 400 110 Q 375 98 350 110 Q 325 98 300 110 Q 275 98 250 110 Q 225 98 200 110 Z`, D2),
      ...fig(430, 0.62),
    ]),
    layer('t', [flat(rrect(455, 300, 30, 42, 6), LIT), flat(rrect(466, 286, 8, 16, 2), D)]),
    layer('t', [slopeSnow([[204, 108], [300, 38], [396, 108]], 10)].map((d) => flat(d, SNOW)), { op: 0.8 }),
  ]);
}

// the near framing: an old wooden fence with snow on every post, in shadow (1000 x 560)
function snowFence() {
  const R = rng(41), WD = '#2f2a3e', WD2 = '#3d3650', out = [], snows = [];
  for (let i = 0; i < 6; i++) { const x = 60 + i * 170, h = 380 + R() * 60; out.push(flat(rrect(x - 30, 560 - h, 60, h, 8), i % 2 ? WD : WD2)); snows.push([capPath(x - 38, x + 38, 560 - h + 4, 34, R, 0.4), 34]); }
  return svg(1000, 560, [
    piece(rrect(0, 260, 1000, 46, 8), WD, { f: 'p1' }), piece(rrect(0, 420, 1000, 40, 8), WD, { f: 'p1' }),
    layer('p2', out),
    ...snowLayer([...snows, [capPath(0, 1000, 262, 24, R, 0.3), 24], [blob([[-20, 560], [-10, 470], [160, 430], [380, 460], [620, 420], [820, 460], [1020, 440], [1020, 560]], 0.8), 40]]),
  ]);
}

// ---- the parade street ------------------------------------------------------------------------------
// the corner house with the balcony over the street (1000 x 1640)
const paradeHouseBalcony = () => svg(1000, 1640, house(50, 1640, {
  w: 900, wallH: 1240, top: 'bell', topH: 400, pal: D_PINK, seed: 51, course: [590],
  balcony: { x: 250, w: 400, y: 560 },
  doors: [{ x: 120, w: 230, h: 520 }],
  wins: [{ x: 350, y: 170, w: 200, h: 390, kind: 'dark', arch: true }, { x: 90, y: 200, w: 160, h: 250, kind: 'folk', shut: true, drape: C.red, folk: [{ at: 0.5 }] }, { x: 650, y: 200, w: 160, h: 250, kind: 'folk', shut: true, drape: C.teal, folk: [{ at: 0.5, arms: 2 }] },
    { x: 500, y: 800, w: 260, h: 260, kind: 'dark', shut: true }],
}));
// a mustard stepped-gable house, people leaning out of every window (960 x 1680)
const paradeHouseStep = () => svg(960, 1680, house(50, 1680, {
  w: 860, wallH: 1200, top: 'step', topH: 440, pal: D_MUST, seed: 52, course: [590],
  doors: [{ x: 560, w: 230, h: 520 }],
  wins: [{ x: 100, y: 200, w: 180, h: 260, kind: 'folk', drape: C.teal, folk: [{ at: 0.35 }, { at: 0.72, s: 0.5 }] }, { x: 570, y: 200, w: 180, h: 260, kind: 'folk', drape: C.red, folk: [{ at: 0.5 }] },
    { x: 120, y: 780, w: 220, h: 260, kind: 'dark', shut: true }],
}));
// the balcony railing, drawn in front of whoever stands there, with a carpet hung over it (520 x 420; floor at y 220)
function balconyRail() {
  const W = 520, F = 220;
  return svg(W, 420, [
    layer('s2', Array.from({ length: 9 }, (_, i) => { const x = 40 + i * 55; return flat(blob([[x - 9, F], [x - 14, F - 40], [x - 7, F - 90], [x - 14, F - 140], [x + 14, F - 140], [x + 7, F - 90], [x + 14, F - 40], [x + 9, F]], 0.7), '#fbf3e6'); })),
    piece(rrect(10, F - 176, W - 20, 36, 12), '#fbf3e6', { f: 's1' }),
    piece(blob([[120, F - 168], [400, F - 168], [404, F + 150], [380, F + 170], [140, F + 170], [116, F + 150]], 0.3), C.red, { f: 'p1' }),
    layer('t', [flat(rrect(140, F - 130, 240, 16, 6), C.goldPale), flat(rrect(140, F + 120, 240, 14, 6), C.goldPale), flat(poly([[260, F - 80], [310, F], [260, F + 80], [210, F]]), C.mustard), flat(ellipsePath(260, F, 22), C.goldPale)]),
    layer('t', Array.from({ length: 12 }, (_, i) => flat(rrect(130 + i * 22, F + 168, 8, 26, 3), C.mustard))),
  ]);
}

// rows of townhouses further along, slightly hazy: mid (2900 x 1500) and far (2900 x 1300)
function paradeRow(haze, seed, far) {
  const to = '#cfe2ef', P = (p) => hazed(p, haze, to);
  const fw = (s) => (far ? 'dark' : 'folk');
  return svg(2900, 1500, [
    ...house(30, 1500, { w: 640, wallH: 1000, top: 'point', topH: 380, pal: P(D_MINT), seed: seed + 1, course: [460], wins: [{ x: 90, y: 150, w: 160, h: 230, kind: fw(), shut: true, folk: [{ at: 0.5 }] }, { x: 390, y: 150, w: 160, h: 230, kind: 'dark', shut: true }, { x: 90, y: 600, w: 160, h: 230, kind: 'dark' }, { x: 390, y: 600, w: 160, h: 230, kind: 'dark' }] }),
    ...house(720, 1500, { w: 720, wallH: 1100, top: 'eaves', topH: 220, chimneys: [160], dormers: [400], pal: P(D_SKY), seed: seed + 2, course: [500], wins: [{ x: 80, y: 160, w: 160, h: 240, kind: 'dark', drape: C.red }, { x: 280, y: 160, w: 160, h: 240, kind: fw(), folk: [{ at: 0.5, arms: 2 }] }, { x: 480, y: 160, w: 160, h: 240, kind: 'dark', drape: C.mustard }, { x: 120, y: 640, w: 200, h: 260, kind: 'dark' }] }),
    ...house(1500, 1500, { w: 600, wallH: 1050, top: 'bell', topH: 360, pal: P(D_LILAC), seed: seed + 3, course: [480], wins: [{ x: 80, y: 150, w: 160, h: 240, kind: fw(), folk: [{ at: 0.5 }] }, { x: 360, y: 150, w: 160, h: 240, kind: 'dark', drape: C.teal }, { x: 220, y: 600, w: 160, h: 240, kind: 'dark' }] }),
    ...house(2160, 1500, { w: 700, wallH: 980, top: 'step', topH: 380, pal: P(D_CORAL), seed: seed + 4, course: [440], wins: [{ x: 90, y: 140, w: 170, h: 230, kind: 'dark', shut: true }, { x: 440, y: 140, w: 170, h: 230, kind: fw(), shut: true, folk: [{ at: 0.5 }] }, { x: 260, y: 560, w: 180, h: 240, kind: 'dark' }] }),
  ]);
}

// the paved pavement, the kerb and the cobbled road, petals scattered; tiles side by side (2000 x 480)
function paradeStreet() {
  const R = rng(61), W = 2000, cob = [], bits = [];
  for (let y = 214; y < 490; y += 36) for (let x = -20 + ((y / 36) % 2) * 32; x < W + 20; x += 64 + R() * 10) cob.push(flat(ellipsePath(x, y, 27 + R() * 6, 14), R() < 0.5 ? '#e3c396' : '#d4ae7f'));
  for (let i = 0; i < 70; i++) { const x = 20 + R() * (W - 40), y = 200 + R() * 270, c = [C.red, C.mustard, C.teal, '#e07a9a', C.white][Math.floor(R() * 5)]; bits.push(flat(rrect(x, y, 14, 9, 3), c, { rot: R() * 180, at: [x + 7, y + 4] })); }
  return svg(W, 480, [
    piece(rrect(-10, 180, W + 20, 310, 2), '#c99f6e', { f: 'p0' }),
    layer('t', cob),
    layer('t', bits),
    piece(rrect(-10, 150, W + 20, 42, 6), '#b9a585', { f: 's1' }),
    layer('t', Array.from({ length: 20 }, (_, i) => flat(rrect(i * 100 + 96, 154, 6, 34, 2), '#9c8a6c'))),
    piece(rrect(-10, 0, W + 20, 156, 2), '#e6d6b7', { f: 'p1' }),
    layer('t', [...Array.from({ length: 20 }, (_, i) => flat(rrect(i * 100 + 96, 4, 6, 148, 2), '#cdb995')), flat(rrect(-10, 74, W + 20, 6, 2), '#cdb995')], { op: 0.8 }),
  ]);
}

// brass posts with a red rope looped between them; tiles side by side (1600 x 300)
function ropePosts() {
  const posts = [200, 600, 1000, 1400], top = 60;
  const swag = (a, b) => ribbon(Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [a + (b - a) * t, top + 14 + Math.sin(t * Math.PI) * 70]; }), 24);
  return svg(1600, 300, [
    layer('s2', [-200, ...posts].map((a) => flat(swag(a, a + 400), '#b8322a'))),
    layer('t', [-200, ...posts].map((a) => flat(ribbon(Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [a + (b2(a)) * t, top + 8 + Math.sin(t * Math.PI) * 70]; }), 7), '#e8705a'))),
    layer('s1', posts.flatMap((x) => [flat(rrect(x - 11, top, 22, 230, 8), BRASS), flat(ellipsePath(x, 288, 46, 14), BRASS_LO), flat(rrect(x - 36, 270, 72, 20, 8), BRASS)])),
    layer('t', posts.flatMap((x) => [flat(rrect(x - 6, top + 10, 5, 210, 2), BRASS_HI), flat(ellipsePath(x, top - 6, 24), BRASS), flat(ellipsePath(x - 7, top - 13, 8), BRASS_HI)])),
  ]);
}
const b2 = () => 400;

// a crowd of cheering onlookers in two staggered rows, room above for their flags (1600 x 820, feet at the bottom)
function crowd(seed) {
  const R = rng(seed), out = [];
  for (let i = 0; i < 7; i++) out.push(...folk(170 + i * 210 + R() * 40, 760, 1.12 + R() * 0.1, pickFolk(R), 0.22));
  for (let i = 0; i < 6; i++) {
    const kid = R() < 0.2, p = pickFolk(R);
    out.push(...folk(140 + i * 250 + R() * 50, 820, kid ? 0.9 : 1.25 + R() * 0.1, kid ? { ...p, hat: 0 } : p, 0.08));
  }
  return svg(1600, 820, out);
}
// heads further back, paler: the people behind the people (1600 x 720)
function crowdBack() {
  const R = rng(77), out = [];
  for (let i = 0; i < 9; i++) out.push(...folk(110 + i * 170 + R() * 30, 720, 1.0 + R() * 0.12, pickFolk(R), 0.42));
  return svg(1600, 720, out);
}

// a string of little flags hung across the street (1600 x 340)
function bunting(seed, sag, cols) {
  const R = rng(seed), W = 1600, n = 15;
  const pt = (t) => [20 + t * (W - 40), 30 + sag * 4 * t * (1 - t)];
  const rope = Array.from({ length: 25 }, (_, i) => pt(i / 24));
  const flags = Array.from({ length: n }, (_, i) => {
    const t = (i + 0.5) / n, [x, y] = pt(t), [x2, y2] = pt(t + 0.01), a = (Math.atan2(y2 - y, x2 - x) * 180) / Math.PI, fw = 74, fh = 96 + R() * 10;
    const P = [[-fw / 2, 0], [fw / 2, 0], [0, fh]].map(([dx, dy]) => rot(x + dx, y + dy, x, y, a));
    return { d: blob(P, 0.12), c: cols[i % cols.length], x, y, a };
  });
  return svg(W, 340, [
    layer('t', [flat(ribbon(rope, 7), '#7a5a3c')]),
    layer('s1', flags.filter((_, i) => i % 2 === 0).map((f) => flat(f.d, f.c))),
    layer('s2', flags.filter((_, i) => i % 2 === 1).map((f) => flat(f.d, f.c))),
    layer('t', flags.map((f) => flat(ellipsePath(...rot(f.x, f.y + 30, f.x, f.y, f.a), 9), '#ffffff')), { op: 0.7 }),
  ]);
}
// a banner on a pole sticking out of a wall: swallow tail, a little crown on it (420 x 640; bracket at top-left)
function banner(c1, c2) {
  return svg(420, 640, [
    piece(rrect(0, 30, 40, 70, 8), BRASS_LO, { f: 's1' }),
    piece(ribbon([[20, 64], [410, 40]], 16), C.woodDeep, { f: 's1' }),
    layer('t', [flat(ellipsePath(410, 40, 16), BRASS)]),
    piece(poly([[110, 58], [350, 44], [350, 600], [230, 520], [110, 600]]), c1, { f: 'p1' }),
    layer('t', [flat(poly([[130, 80], [330, 70], [330, 110], [130, 120]]), c2), flat(poly([[130, 500], [230, 440], [330, 500], [330, 540], [230, 480], [130, 540]]), c2)]),
    layer('s2', [flat(poly([[170, 330], [180, 230], [205, 290], [230, 210], [255, 290], [280, 230], [290, 330]]), C.goldPale), flat(rrect(168, 320, 124, 36, 6), C.goldPale)]),
    layer('t', circles([[180, 226, 10], [230, 204, 11], [280, 226, 10]], C.goldPale)),
  ]);
}
// a flag on a mast, flying to the right (520 x 900; foot of the mast at the bottom-left)
function flagMast(c1, c2) {
  const wave = (y0, h) => [[50, y0], [200, y0 - 30], [330, y0 + 10], [490, y0 - 20], [480, y0 + h - 10], [330, y0 + h + 24], [200, y0 + h - 14], [50, y0 + h]];
  return svg(520, 900, [
    piece(rrect(26, 40, 22, 860, 8), C.woodDeep, { f: 'p1' }),
    layer('t', [flat(ellipsePath(37, 34, 20), BRASS)]),
    piece(blob(wave(70, 260), 0.8), c1, { f: 'p2' }),
    layer('t', [flat(ribbon([[50, 200], [200, 168], [330, 210], [486, 182]], 50), c2)]),
  ]);
}
// a small pennant for a far tower (140 x 300)
const pennant = () => svg(140, 300, [piece(rrect(10, 20, 10, 280, 4), C.woodDeep, { f: 's1' }), piece(blob([[20, 30], [134, 64], [20, 100]], 0.25), C.red, { f: 's2' }), layer('t', [flat(ellipsePath(15, 18, 10), BRASS)])]);

// a curtain of confetti drifting down; tiles side by side (1600 x 1200)
function confetti() {
  const R = rng(81), cols = [C.red, C.mustard, C.teal, '#e07a9a', '#3f6fa8', C.goldPale], bits = [];
  for (let i = 0; i < 46; i++) { const x = 30 + R() * 1540, y = 30 + R() * 1140, c = cols[Math.floor(R() * cols.length)]; bits.push(R() < 0.6 ? flat(rrect(x, y, 26, 14, 3), c, { rot: R() * 180, at: [x + 13, y + 7] }) : flat(ellipsePath(x, y, 9), c)); }
  return svg(1600, 1200, [layer('t', bits)]);
}

// ---- the visions --------------------------------------------------------------------------------------
// the warm picture's own light: soft rounded rects stacked so the middle glows and the edges fade (1200 x 900)
function visionGlow() {
  // one rounded rect filled with smooth gradients: warm gold in the middle, deeper orange
  // further out, fading to nothing at the edge (colour held, only the opacity falls)
  const W = 1200, H = 900;
  return svg(W, H, [
    `<defs><radialGradient id="vg-warm" cx="0.5" cy="0.5" r="0.72"><stop offset="0" stop-color="#ffd98a" stop-opacity="0.98"/><stop offset="0.42" stop-color="#f6b25a" stop-opacity="0.92"/><stop offset="0.58" stop-color="#ee9a3e" stop-opacity="0.6"/><stop offset="0.68" stop-color="#ee9a3e" stop-opacity="0"/></radialGradient></defs>`,
    layer('t', [flat(rrect(0, 0, W, H, 300), 'url(#vg-warm)')]),
    layer('t', halo(W / 2, H * 0.45, 380, 280, '#fff3d2', 10, 0.05)),
  ]);
}

// the big iron stove: brass feet, brass rails and knobs, its fire door open (640 x 820; the fire sits in the opening)
export const STOVE = { w: 640, h: 820, fire: [320, 560] }; // the fire's foot in the drawing
function stove() {
  const cx = 320;
  return svg(640, 820, [
    layer('t', halo(cx, 470, 300, 260, LIT, 8, 0.05)),
    // the pipe goes up, bends, and goes back into the wall through a brass collar
    layer('s1', [flat(ellipsePath(cx - 150, 44, 52, 52), BRASS_LO)]),
    layer('s2', [flat(ellipsePath(cx - 150, 44, 40, 40), IRON_LO)]),
    piece(ribbon([[cx - 40, 170], [cx - 40, 74], [cx - 60, 50], [cx - 100, 44], [cx - 142, 44]], 76), IRON, { f: 'p2' }),
    layer('t', [flat(ribbon([[cx - 62, 160], [cx - 62, 84], [cx - 80, 66], [cx - 110, 62]], 14), IRON_HI)], { op: 0.8 }),
    layer('s1', [flat(rrect(cx - 90, 110, 100, 20, 6), BRASS)]),
    // feet: brass balls
    layer('s1', circles([[150, 770, 40], [490, 770, 40], [cx, 780, 30]], BRASS)),
    layer('t', circles([[138, 758, 12], [478, 758, 12], [cx - 8, 772, 9]], BRASS_HI)),
    // body
    piece(rrect(120, 180, 400, 560, 40), IRON, { f: 'p1' }),
    layer('t', [flat(rrect(140, 200, 50, 520, 24), IRON_HI)], { op: 0.7 }),
    layer('t', [flat(rrect(452, 220, 46, 500, 22), '#7a4a3a')], { op: 0.5 }),
    // top plate, crown ornament
    piece(rrect(90, 160, 460, 40, 14), IRON_LO, { f: 's1' }),
    layer('s2', [flat(blob([[cx - 120, 166], [cx - 90, 120], [cx - 40, 128], [cx, 92], [cx + 40, 128], [cx + 90, 120], [cx + 120, 166]], 0.6), BRASS)]),
    layer('t', circles([[cx, 96, 14], [cx - 90, 120, 9], [cx + 90, 120, 9]], BRASS_HI)),
    // brass rails
    layer('s2', [flat(rrect(110, 230, 420, 22, 10), BRASS), flat(rrect(110, 690, 420, 22, 10), BRASS)]),
    layer('t', [flat(rrect(120, 234, 400, 6, 3), BRASS_HI), flat(rrect(120, 694, 400, 6, 3), BRASS_HI)]),
    // a brass sun medallion
    layer('s2', [flat(blob(Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * TAU, r = i % 2 ? 40 : 54; return [cx + Math.cos(a) * r, 320 + Math.sin(a) * r]; }), 0.4), BRASS), flat(ellipsePath(cx, 320, 30), BRASS_HI)]),
    // the fire opening
    piece(archRect(cx - 124, 384, 248, 196), BRASS, { f: 's1' }),
    layer('s2', [flat(archRect(cx - 106, 400, 212, 176), '#2a120c')]),
    layer('t', halo(cx, 530, 100, 46, C.coral, 4, 0.25)),
    // the open door swung to the right
    piece(poly([[cx + 124, 388], [cx + 196, 360], [cx + 196, 600], [cx + 124, 580]]), IRON_LO, { f: 's1' }),
    layer('t', [flat(poly([[cx + 136, 400], [cx + 184, 380], [cx + 184, 584], [cx + 136, 568]]), IRON_HI)], { op: 0.6 }),
    layer('t', [flat(ellipsePath(cx + 172, 480, 13, 16), BRASS), flat(ellipsePath(cx + 168, 475, 5), BRASS_HI)]),
    // the ash drawer with three brass knobs
    layer('s2', [flat(rrect(cx - 120, 608, 240, 64, 10), IRON_LO)]),
    layer('t', [...circles([[cx - 70, 640, 15], [cx, 640, 15], [cx + 70, 640, 15]], BRASS), ...circles([[cx - 74, 636, 5], [cx - 4, 636, 5], [cx + 66, 636, 5]], BRASS_HI)]),
    // brass knobs at the corners
    layer('s2', circles([[132, 220, 18], [508, 220, 18], [132, 716, 18], [508, 716, 18]], BRASS)),
    layer('t', circles([[127, 214, 6], [503, 214, 6], [127, 710, 6], [503, 710, 6]], BRASS_HI)),
    piece(rrect(100, 732, 440, 26, 10), IRON_LO, { f: 's1' }),
  ]);
}
// a crackling fire on two logs (260 x 260, foot at the bottom middle)
function fire(small) {
  const k = small ? 0.72 : 1, cx = 130, by = 240;
  const flame = (x, w, h, lean, c) => flat(blob([[x - w / 2, by - 10], [x - w * 0.46, by - h * 0.35], [x - w * 0.12 + lean * 0.4, by - h * 0.7], [x + lean, by - h], [x + w * 0.26 + lean * 0.4, by - h * 0.62], [x + w * 0.5, by - h * 0.3], [x + w / 2, by - 10]], 0.8), c);
  return svg(260, 260, [
    layer('t', halo(cx, by - 70 * k, 120, 100 * k, LIT, 5, 0.1)),
    layer('s1', [flame(cx - 46, 90, 150 * k, -14, C.red), flame(cx + 44, 96, 160 * k, 16, C.red), flame(cx, 130, 220 * k, 6, C.red)]),
    layer('s2', [flame(cx - 36, 70, 112 * k, -10, C.coral), flame(cx + 36, 72, 124 * k, 12, C.coral), flame(cx, 100, 176 * k, 4, C.coral)]),
    layer('t', [flame(cx - 20, 50, 80 * k, -6, C.amber), flame(cx + 18, 60, 110 * k, 6, C.amber)]),
    layer('t', [flame(cx, 40, 64 * k, 2, LIT_HI)]),
    ...(small ? [] : [layer('s1', [flat(rrect(30, by - 30, 200, 34, 16), C.woodDeep, { rot: -8, at: [130, by - 14] }), flat(rrect(30, by - 30, 200, 34, 16), C.wood, { rot: 9, at: [130, by - 14] })]),
      layer('t', circles([[44, by - 2, 12], [218, by - 2, 12]], C.woodPale)), layer('t', circles([[80, by - 4, 8], [130, by - 2, 10], [184, by - 6, 7]], C.coral))]),
  ]);
}
// a copper kettle (240 x 210) and its steam (180 x 300)
function kettle() {
  const CU = '#c8693b', CU_HI = '#eda06a', CU_LO = '#9a4a2a';
  return svg(240, 210, [
    piece(ribbon([[70, 80], [92, 22], [148, 22], [170, 80]], 14), CU_LO, { f: 's1' }),
    piece(ribbon([[190, 140], [214, 110], [232, 82]], 26, 14), CU, { f: 's1' }),
    piece(blob([[30, 200], [24, 140], [60, 86], [120, 72], [180, 86], [216, 140], [210, 200]], 0.8), CU, { f: 'p1' }),
    layer('t', [flat(ribbon([[60, 120], [80, 98], [112, 90]], 16, 6), CU_HI), flat(rrect(30, 186, 180, 16, 8), CU_LO)]),
    layer('s2', [flat(ellipsePath(120, 80, 50, 14), CU_LO), flat(ellipsePath(120, 66, 14, 10), BRASS)]),
  ]);
}
const steam = () => svg(180, 300, [layer('t', [flat(ribbon([[90, 290], [60, 230], [110, 170], [70, 110], [100, 40]], 30, 10), '#ffffff'), flat(ribbon([[110, 280], [130, 220], [100, 160]], 18, 6), '#ffffff')], { op: 0.45 })]);
// a round red rug (820 x 220) and a basket of logs (300 x 240)
function rug() {
  return svg(820, 220, [
    layer('t', Array.from({ length: 36 }, (_, i) => { const a = (i / 36) * TAU; return flat(rrect(410 + Math.cos(a) * 396 - 4, 110 + Math.sin(a) * 100 - 8, 8, 16, 3), C.goldPale); })),
    piece(ellipsePath(410, 110, 390, 96), C.red, { f: 'p1' }),
    layer('s2', [flat(ellipsePath(410, 110, 330, 76), C.redDeep)]),
    layer('t', [flat(ellipsePath(410, 110, 300, 66), C.red), flat(ellipsePath(410, 110, 160, 36), C.mustard), flat(ellipsePath(410, 110, 120, 24), C.red)]),
    layer('t', Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * TAU; return flat(ellipsePath(410 + Math.cos(a) * 232, 110 + Math.sin(a) * 52, 14, 8), C.goldPale); })),
  ]);
}
function logBasket() {
  return svg(300, 240, [
    layer('s1', [flat(rrect(40, 40, 200, 50, 24), C.wood, { rot: -12, at: [140, 65] }), flat(rrect(70, 30, 200, 48, 24), C.woodPale, { rot: 8, at: [170, 54] }), flat(rrect(30, 70, 220, 50, 24), C.wood)]),
    layer('t', circles([[56, 98, 18], [234, 98, 18], [262, 64, 16]], C.sand)),
    piece(blob([[20, 110], [280, 110], [262, 236], [38, 236]], 0.3), C.woodPale, { f: 'p1' }),
    layer('t', [0, 1, 2, 3].map((i) => flat(rrect(30 + i * 2, 132 + i * 26, 240 - i * 4, 10, 5), C.wood)), { op: 0.6 }),
  ]);
}

// the laid table: white cloth, plates, a big empty dish for the goose, candles, apples (820 x 480)
export const TABLE = { w: 820, h: 480, dish: [410, 158], candles: [[140, 62], [680, 62]] }; // candle tops in the drawing
function feastTable() {
  const top = 160;
  return svg(820, 480, [
    layer('s1', [flat(rrect(70, 420, 34, 60, 6), C.woodDeep), flat(rrect(716, 420, 34, 60, 6), C.woodDeep)]),
    // the cloth: top surface, front fall with a scalloped lace hem
    piece(blob([[30, top + 10], [60, top - 34], [760, top - 34], [790, top + 10], [804, 420], ...Array.from({ length: 13 }, (_, i) => [804 - (i + 0.5) * 60, i % 2 ? 444 : 430]), [16, 420]], 0.35), '#fbf1dc', { f: 'p1' }),
    layer('t', [flat(rrect(34, top - 4, 752, 14, 6), '#ead6b4')], { op: 0.7 }),
    layer('t', Array.from({ length: 13 }, (_, i) => flat(ellipsePath(50 + i * 60, 404, 10), '#ead6b4')), { op: 0.8 }),
    layer('t', Array.from({ length: 5 }, (_, i) => flat(rrect(120 + i * 150, top + 30, 10, 240, 5), '#f0e0c2')), { op: 0.6 }),
    // a red runner down the middle and a red band above the hem
    layer('s2', [flat(poly([[330, top - 30], [490, top - 30], [500, top + 210], [410, top + 240], [320, top + 210]]), C.red), flat(rrect(18, 352, 784, 34, 8), C.red)]),
    layer('t', [flat(rrect(18, 362, 784, 8, 4), C.goldPale), flat(poly([[410, top + 150], [430, top + 180], [410, top + 210], [390, top + 180]]), C.goldPale),
      ...Array.from({ length: 13 }, (_, i) => flat(ellipsePath(48 + i * 60, 369, 7), C.goldPale))]),
    // dishes and plates
    layer('s2', [flat(ellipsePath(410, top - 4, 170, 34), '#ffffff'), flat(ellipsePath(210, top - 12, 66, 16), '#ffffff'), flat(ellipsePath(610, top - 12, 66, 16), '#ffffff')]),
    layer('t', [flat(ellipsePath(410, top - 6, 140, 24), '#efe6d6'), flat(ellipsePath(210, top - 13, 48, 10), '#efe6d6'), flat(ellipsePath(610, top - 13, 48, 10), '#efe6d6')]),
    // a bowl of apples, bread, a jug
    layer('s1', [flat(blob([[520, top - 16], [530, top - 46], [600, top - 46], [610, top - 16]], 0.6), C.slate)]),
    layer('s2', circles([[542, top - 58, 20], [570, top - 64, 22], [596, top - 56, 19], [556, top - 78, 18]], C.red)),
    layer('t', [...circles([[536, top - 64, 6], [564, top - 72, 6], [590, top - 62, 6]], '#f6a08a'), flat(rrect(568, top - 92, 4, 14, 2), C.woodDeep)]),
    layer('s1', [flat(ellipsePath(270, top - 34, 46, 26), C.woodPale), flat(blob([[310, top - 14], [306, top - 70], [330, top - 90], [356, top - 70], [352, top - 14]], 0.6), C.teal)]),
    layer('t', [flat(ribbon([[250, top - 50], [270, top - 56], [292, top - 48]], 6), C.sand), flat(ribbon([[356, top - 64], [372, top - 50], [356, top - 30]], 8), C.teal)]),
    // brass candlesticks with white candles (the flames are separate)
    ...TABLE.candles.flatMap(([x, y]) => [
      layer('s1', [flat(blob([[x - 34, top - 6], [x - 12, top - 26], [x - 10, y + 70], [x - 22, y + 62], [x + 22, y + 62], [x + 10, y + 70], [x + 12, top - 26], [x + 34, top - 6]], 0.5), BRASS)]),
      layer('s2', [flat(rrect(x - 11, y, 22, 66, 6), '#fff6e2')]),
      layer('t', [flat(rrect(x - 6, y + 6, 5, 50, 2), '#ffffff')]),
    ]),
  ]);
}
// the roast goose with a knife and a fork stuck in its back, as in the tale (380 x 300; sits on the dish)
function roastGoose() {
  const G = '#c9733a', G_HI = '#eba45e', G_LO = '#9c4f26';
  return svg(380, 300, [
    // knife and fork behind the far side of the back
    layer('s1', [flat(poly([[200, 130], [214, 20], [236, 14], [222, 132]]), '#d9dfe8'), flat(rrect(150, 30, 16, 110, 6), '#d9dfe8', { rot: -14, at: [158, 110] })]),
    layer('t', [flat(poly([[216, 34], [230, 28], [222, 100], [212, 104]]), '#ffffff'), ...[0, 1, 2].map((i) => flat(rrect(134 + i * 12, 6, 7, 44, 3), '#d9dfe8', { rot: -14, at: [158, 110] }))]),
    layer('s2', [flat(rrect(206, 0, 26, 50, 10), C.woodDeep, { rot: 8, at: [219, 25] }), flat(rrect(150, 64, 18, 40, 8), C.woodDeep, { rot: -14, at: [159, 84] })]),
    // the plump body
    piece(blob([[40, 250], [30, 190], [70, 130], [160, 100], [260, 104], [330, 140], [352, 200], [340, 250]], 0.85), G, { f: 'p1' }),
    layer('t', [flat(ribbon([[90, 150], [150, 122], [230, 120]], 40, 10), G_HI), flat(rrect(46, 232, 290, 20, 10), G_LO)], { op: 0.9 }),
    // drumsticks tucked along the lower sides, bones pointing out, paper frills on the ends
    ...[[96, 228, -1], [286, 228, 1]].flatMap(([x, y, d]) => [
      piece(rrect(x + d * 40 - 9, y - 66, 18, 60, 7), '#f6e8cf', { f: 's2', rot: d * 50, at: [x + d * 40, y - 10] }),
      piece(ellipsePath(x, y, 62, 30), G_LO, { f: 's1', rot: d * 22, at: [x, y] }),
      layer('t', [flat(ellipsePath(x - d * 6, y - 8, 40, 14), G, { rot: d * 22, at: [x, y] })]),
      layer('t', [flat(blob(Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * TAU, cx2 = x + d * 92, cy2 = y - 52; return [cx2 + Math.cos(a) * (i % 2 ? 8 : 15), cy2 + Math.sin(a) * (i % 2 ? 8 : 15)]; }), 0.3), '#ffffff')]),
    ]),
    // apples and prunes around it on the dish
    layer('s2', circles([[30, 270, 22], [350, 268, 22], [190, 274, 20]], C.red)),
    layer('t', circles([[80, 280, 12], [300, 280, 12], [130, 282, 11], [250, 282, 11]], C.plumDeep)),
  ]);
}
// the Christmas tree: tiers of green, gold garlands, baubles, little paper pictures, candles (640 x 920)
export const TREE = { w: 640, h: 920, candles: [] }; // candle tops in the drawing; filled below
function christmasTree() {
  const cx = 320, tiers = [[110, 300, 120], [230, 430, 190], [360, 560, 250], [490, 700, 300]]; // [top, bottom, half width]
  const out = [], garl = [], balls = [], pics = [], cand = [];
  TREE.candles.length = 0;
  tiers.forEach(([t, b, hw], i) => {
    const sc = Array.from({ length: 7 }, (_, k) => [cx - hw + (k * 2 * hw) / 6, b + (k % 2 ? 0 : 16)]);
    out.push(piece(blob([[cx, t], [cx + hw * 0.4, t + (b - t) * 0.5], ...sc.slice().reverse(), [cx - hw * 0.4, t + (b - t) * 0.5]], 0.35), [C.mossDeep, '#3f5e3b', C.mossDeep, '#3f5e3b'][i], { f: i % 2 ? 'p2' : 'p1' }));
    out.push(layer('t', [flat(blob([[cx - 6, t + 30], [cx - hw * 0.4, b - 30], [cx - hw * 0.1, b - 40]], 0.6), C.moss)], { op: 0.8 }));
    garl.push(ribbon(Array.from({ length: 9 }, (_, k) => { const u = k / 8; return [cx - hw * 0.8 + u * hw * 1.6, b - 60 - (b - t) * 0.3 * u + Math.sin(u * Math.PI) * 26]; }), 10));
    const n = 2 + i;
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) / n, x = cx - hw * 0.78 + u * hw * 1.56, y = b - 30 - ((k + i) % 2) * 50;
      if ((k + i) % 3 === 0) pics.push([x, y - 20]); else balls.push([x, y, [C.red, C.mustard, C.teal, '#e07a9a'][(k + i) % 4]]);
    }
    for (const s of [-1, 1]) { const x = cx + s * (hw - 22), y = b - 34; cand.push([x, y]); TREE.candles.push([x, y - 44]); }
    if (i > 0) { cand.push([cx + (i % 2 ? -1 : 1) * hw * 0.3, t + (b - t) * 0.55]); TREE.candles.push([cx + (i % 2 ? -1 : 1) * hw * 0.3, t + (b - t) * 0.55 - 44]); }
  });
  return svg(640, 920, [
    layer('t', halo(cx, 430, 310, 430, LIT, 8, 0.05)),
    piece(rrect(cx - 30, 690, 60, 90, 8), C.woodDeep, { f: 's1' }),
    piece(blob([[cx - 120, 760], [cx + 120, 760], [cx + 100, 900], [cx - 100, 900]], 0.2), C.red, { f: 'p1' }),
    layer('t', [flat(rrect(cx - 116, 790, 232, 18, 6), BRASS), flat(rrect(cx - 106, 860, 212, 18, 6), BRASS)]),
    ...out,
    layer('t', garl.map((d) => flat(d, C.goldPale))),
    layer('s2', balls.map(([x, y, c]) => flat(ellipsePath(x, y, 22), c))),
    layer('t', balls.map(([x, y]) => flat(ellipsePath(x - 7, y - 8, 6), '#ffffff'))),
    layer('s2', pics.map(([x, y]) => flat(rrect(x - 22, y - 26, 44, 52, 4), C.cream))),
    layer('t', pics.flatMap(([x, y], i) => [flat(rrect(x - 16, y - 20, 32, 40, 3), [C.sky, C.goldPale, '#f6c3c0'][i % 3]), flat(ellipsePath(x, y + 4, 9), [C.red, C.teal, C.plum][i % 3])])),
    layer('s1', cand.map(([x, y]) => flat(rrect(x - 9, y - 44, 18, 46, 5), '#fff6e2'))),
    layer('t', cand.map(([x, y]) => flat(rrect(x - 14, y - 2, 28, 10, 4), BRASS))),
    // the star on top
    piece(blob(Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * TAU - Math.PI / 2, r = i % 2 ? 28 : 62; return [cx + Math.cos(a) * r, 78 + Math.sin(a) * r]; }), 0.3), C.mustard, { f: 's1' }),
    layer('t', [flat(ellipsePath(cx, 80, 18), C.goldPale)]),
  ]);
}
christmasTree(); // fills TREE.candles at load
// one candle flame with its little glow (70 x 110; the wick at 0.5, 0.9)
const candleFlame = () => svg(70, 110, [
  layer('t', halo(35, 60, 34, 46, LIT, 4, 0.12)),
  layer('s2', [flat(blob([[35, 99], [22, 80], [28, 52], [35, 26], [42, 52], [48, 80]], 0.8), C.amber)]),
  layer('t', [flat(blob([[35, 96], [28, 82], [32, 62], [35, 48], [38, 62], [42, 82]], 0.8), LIT_HI)]),
]);
// presents under the tree (420 x 200)
function presents() {
  const box = (x, y, w, h, c, rb) => [piece(rrect(x, y, w, h, 6), c, { f: 's1' }), layer('t', [flat(rrect(x + w / 2 - 9, y, 18, h, 3), rb), flat(rrect(x, y + h * 0.4 - 8, w, 16, 3), rb)]), layer('t', [flat(ellipsePath(x + w / 2 - 20, y - 8, 20, 12), rb), flat(ellipsePath(x + w / 2 + 20, y - 8, 20, 12), rb)])];
  return svg(420, 200, [...box(20, 70, 150, 128, C.teal, C.goldPale), ...box(250, 90, 150, 108, C.plum, C.mustard), ...box(140, 120, 130, 78, C.red, C.white)]);
}

export const files = {
  // snowy street
  'el-snowy-house-step': snowHouseStep,
  'el-snowy-house-feast': snowHouseFeast,
  'el-snowy-house-plain': snowHousePlain,
  'el-snowy-corner': snowCorner,
  'el-snowy-row': snowRow,
  'el-snowy-skyline': () => skyline(5, { a: '#2b3558', b: '#323e66', win: LIT, lit: 0.18, snow: true, smoke: '#8a97b8' }),
  'el-snowy-street': snowStreet,
  'el-snowy-drift': snowDrift,
  'el-snowy-drift-long': snowDriftLong,
  'el-snowy-cap': snowCapEl,
  'el-snowy-curtain': () => snowCurtain(91, 70, false),
  'el-snowy-curtain-big': () => snowCurtain(92, 26, true),
  'el-snowy-folk': snowFolk,
  'el-snowy-fence': snowFence,
  'el-street-lamp': streetLamp,
  'el-street-lamp-glow': lampGlow,
  'el-street-shade': shade,
  'el-street-light-pool': lightPool,
  // parade street
  'el-parade-house-balcony': paradeHouseBalcony,
  'el-parade-house-step': paradeHouseStep,
  'el-parade-balcony-rail': balconyRail,
  'el-parade-row-mid': () => paradeRow(0.12, 100, false),
  'el-parade-row-far': () => paradeRow(0.42, 200, true),
  'el-parade-skyline': () => skyline(7, { a: '#b7c8de', b: '#a8bad3', win: '#8ea4c4', lit: 0.12, flags: true }),
  'el-parade-street': paradeStreet,
  'el-parade-rope': ropePosts,
  'el-parade-crowd': () => crowd(71),
  'el-parade-crowd-2': () => crowd(72),
  'el-parade-crowd-back': crowdBack,
  'el-parade-bunting': () => bunting(1, 150, [C.red, C.mustard, C.teal, C.white, C.coral, '#3f6fa8']),
  'el-parade-bunting-2': () => bunting(2, 110, ['#e07a9a', C.goldPale, C.teal, C.red, C.white]),
  'el-parade-banner': () => banner(C.red, C.mustard),
  'el-parade-banner-2': () => banner('#3f6fa8', C.goldPale),
  'el-parade-flag': () => flagMast(C.red, C.goldPale),
  'el-parade-pennant': pennant,
  'el-parade-confetti': confetti,
  // visions
  'el-vision-glow': visionGlow,
  'el-vision-stove': stove,
  'el-vision-fire': () => fire(false),
  'el-vision-fire-small': () => fire(true),
  'el-vision-kettle': kettle,
  'el-vision-steam': steam,
  'el-vision-rug': rug,
  'el-vision-logs': logBasket,
  'el-vision-table': feastTable,
  'el-vision-goose': roastGoose,
  'el-vision-tree': christmasTree,
  'el-vision-candle': candleFlame,
  'el-vision-presents': presents,
};
