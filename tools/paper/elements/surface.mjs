// Up on the surface: night swells, a moon path, far islands, the prince's party lights and
// fireworks, storm seas, a storm-battered ship, spray, rain and a cloud bank.
// Shapes and colours only; the style file decides the look.
//   node tools/elements.mjs surface [--style name]
import { C, blob, poly, rrect, ellipsePath, piece, flat, flatStrip, layer, ribbon, svg, rng } from '../kit.mjs';

// night water (the palette has no deep night blues) and storm water (as sea.mjs's curl wave)
const NIGHT_FAR = '#2e4573', NIGHT_MID = '#263b66', NIGHT_MAIN = '#21335b', NIGHT_NEAR = '#1a2949';
const NIGHT_RIM = '#4d6697', NIGHT_RIM_HI = '#6c86b5', NIGHT_LAND = '#1a2340';
const SEA = '#4f94ab', SEA_DEEP = '#2d6a86', SEA_PALE = '#a3d0d6';
const STORM_FAR = '#355a6c', STORM_BACK = '#466f80', STORM_MAIN = '#22586c', STORM_DARK = '#1a3c4c', RAIN = '#c3d3e2';
const CLOUD_TOP = '#20263a', CLOUD_DARK = '#2c3449', CLOUD_MID = '#3c4760', CLOUD_RIM = '#64789a';

const r1 = (v) => Math.round(v * 10) / 10;
const TAU = Math.PI * 2;

// ---- calm swells ------------------------------------------------------------------------
// A long low swell: crest line near the top, solid water below it down to the bottom.
// The line is a sum of slow sines so no two humps are quite the same.
function swellLine(w, base, amp, period, seed, step = 16) {
  const R = rng(seed), ph = [R() * TAU, R() * TAU, R() * TAU];
  const y = (x) => base - amp * (0.55 * Math.sin((TAU * x) / period + ph[0]) + 0.25 * Math.sin((TAU * x * 2.1) / period + ph[1]) + 0.2 * Math.sin((TAU * x) / (period * 3.3) + ph[2]));
  const pts = [];
  for (let x = -40; x <= w + 40; x += step) pts.push([x, y(x)]);
  return { pts, y };
}
// o: w, h, base (crest line), amp, period, body, rim, glint colour, foam (bool), seed
function swell(o) {
  const { w, h, base, amp, period, body, rim, glint, seed = 1, foam = false, rimW = 9 } = o;
  const { pts, y } = swellLine(w, base, amp, period, seed);
  const R = rng(seed + 7);
  const down = (dy) => poly([[w + 40, h + 40], [-40, h + 40], ...pts.map(([x, yy]) => [x, yy + dy])]);
  const glints = [];
  const n = Math.round(w / 140);
  for (let i = 0; i < n; i++) {
    const x = R() * w, row = R(), yy = y(x) + 26 + row * Math.min(h - base - 40, 260), len = 50 + R() * 90 * (0.6 + row);
    glints.push(flatStrip(`M ${r1(x - len / 2)} ${r1(yy)} Q ${r1(x)} ${r1(yy - 6)} ${r1(x + len / 2)} ${r1(yy)}`, glint, 4 + row * 3));
  }
  const caps = [];
  if (foam) {
    for (let x = 60 + R() * 200; x < w; x += period * (0.7 + R() * 0.6)) {
      const len = 50 + R() * 70, yy = y(x);
      caps.push(flat(blob([[x - len / 2, yy + 2], [x - len / 4, yy - 7], [x + len / 4, yy - 8], [x + len / 2, yy + 1], [x + len / 5, yy + 10], [x - len / 5, yy + 9]], 0.8), C.white));
    }
  }
  return svg(w, h, [
    piece(down(0), rim, { f: 'p0' }),
    piece(down(rimW), body, { f: 'p1' }),
    layer('t', glints, { op: 0.55 }),
    ...(caps.length ? [layer('s1', caps, { op: 0.85 })] : []),
  ]);
}
const seaNightFar = () => swell({ w: 4400, h: 1500, base: 30, amp: 6, period: 260, body: NIGHT_FAR, rim: NIGHT_RIM_HI, glint: NIGHT_RIM, seed: 3, rimW: 6 });
const seaNightMid = () => swell({ w: 4400, h: 900, base: 40, amp: 16, period: 520, body: NIGHT_MID, rim: NIGHT_RIM, glint: NIGHT_RIM, seed: 5 });
const seaNightMain = () => swell({ w: 4400, h: 1100, base: 50, amp: 22, period: 700, body: NIGHT_MAIN, rim: NIGHT_RIM, glint: NIGHT_RIM, seed: 9, rimW: 10 });
const seaNightNear = () => swell({ w: 4800, h: 800, base: 70, amp: 34, period: 900, body: NIGHT_NEAR, rim: NIGHT_RIM_HI, glint: NIGHT_RIM, seed: 12, foam: true, rimW: 12 });

// ---- the moon's path on the water (600 x 600): glints spreading out towards the viewer -----
function moonPath() {
  const R = rng(21), out = [], hi = [];
  for (let row = 0; row < 14; row++) {
    const t = row / 13, y = 20 + t * 560, half = 40 + t * 250, n = 2 + Math.round(t * 3);
    for (let k = 0; k < n; k++) {
      const x = 300 + (R() * 2 - 1) * half * 0.85, len = 30 + t * 110 + R() * 40, th = 6 + t * 10;
      const d = blob([[x - len / 2, y], [x - len / 4, y - th / 2], [x + len / 4, y - th / 2], [x + len / 2, y], [x + len / 4, y + th / 2], [x - len / 4, y + th / 2]], 0.9);
      (R() < 0.35 ? hi : out).push(flat(d, R() < 0.35 ? C.white : C.goldPale));
    }
  }
  return svg(600, 600, [layer('s1', out), layer('t', hi)]);
}

// ---- a far island on the horizon (1400 x 300), with a few lit windows ---------------------
function islandFar() {
  const land = blob([[0, 300], [40, 236], [150, 200], [260, 150], [360, 118], [450, 132], [530, 176], [640, 196], [760, 188], [860, 214], [980, 226], [1120, 240], [1260, 262], [1400, 300]], 0.7);
  const back = blob([[700, 300], [760, 200], [860, 168], [940, 160], [1040, 186], [1120, 230], [1200, 300]], 0.8);
  const trees = [[300, 152], [334, 132], [372, 120], [410, 124]].map(([x, y]) => blob([[x - 16, y + 12], [x - 10, y - 20], [x, y - 34], [x + 10, y - 20], [x + 16, y + 12]], 0.8));
  const lights = [[560, 220], [600, 214], [640, 226], [890, 236], [930, 244]].map(([x, y]) => flat(rrect(x, y, 10, 14, 3), C.amber));
  return svg(1400, 300, [
    piece(back, '#222d4d', { f: 'p0' }),
    piece(land, NIGHT_LAND, { f: 'p1' }),
    layer('s1', trees.map((d) => flat(d, NIGHT_LAND))),
    layer('t', lights, { op: 0.9 }),
  ]);
}

// ---- party lights: a garland of paper lanterns (1000 x 260) --------------------------------
function lanterns() {
  const P = (t) => [(1 - t) * (1 - t) * 10 + 2 * t * (1 - t) * 500 + t * t * 990, (1 - t) * (1 - t) * 24 + 2 * t * (1 - t) * 170 + t * t * 24];
  const cols = [C.amber, C.red, C.goldPale, C.coral];
  const strings = [], glow = [], bodies = [], caps = [], cores = [];
  for (let i = 1; i <= 9; i++) {
    const [x, y] = P(i / 10), drop = 16 + (i % 2) * 14, cy = y + drop + 22, col = cols[i % 4];
    strings.push(`M ${r1(x)} ${r1(y)} L ${r1(x)} ${r1(cy - 18)}`);
    glow.push(flat(ellipsePath(x, cy, 42), C.goldPale));
    bodies.push(flat(blob([[x - 20, cy - 12], [x, cy - 22], [x + 20, cy - 12], [x + 22, cy + 8], [x, cy + 24], [x - 22, cy + 8]], 0.9), col));
    caps.push(flat(rrect(x - 10, cy - 26, 20, 8, 3), C.woodDeep), flat(rrect(x - 7, cy + 20, 14, 7, 3), C.woodDeep));
    cores.push(flat(ellipsePath(x - 4, cy - 2, 7, 10), C.white));
  }
  let line = 'M 10 24';
  for (let i = 1; i <= 20; i++) { const [x, y] = P(i / 20); line += ` L ${r1(x)} ${r1(y)}`; }
  return svg(1000, 260, [
    layer('t', glow, { op: 0.22 }),
    flatStrip(line, C.woodDeep, 4),
    flatStrip(strings.join(' '), C.woodDeep, 3),
    layer('s1', bodies),
    layer('t', caps),
    layer('t', cores, { op: 0.7 }),
  ]);
}

// ---- a firework burst (400 x 400) ------------------------------------------------------------
function burst(colA, colB, colC, seed) {
  const R = rng(seed), rays = [], dots = [], inner = [];
  const n = 18;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + R() * 0.1, r0 = 50 + R() * 20, r = 150 + R() * 30;
    const p = (rr) => [200 + Math.cos(a) * rr, 200 + Math.sin(a) * rr];
    const [x0, y0] = p(r0), [x1, y1] = p(r);
    rays.push(flat(ribbon([[x0, y0], [(x0 + x1) / 2, (y0 + y1) / 2], [x1, y1]], 3, 10), i % 2 ? colA : colB));
    const [dx, dy] = p(r + 18);
    dots.push(flat(ellipsePath(dx, dy, 8 + R() * 4), i % 3 ? colA : colC));
    const [ix, iy] = p(r0 * 0.6);
    if (i % 2 === 0) inner.push(flat(ellipsePath(ix, iy, 5), colC));
  }
  return svg(400, 400, [layer('s1', rays), layer('t', dots), layer('t', [...inner, flat(ellipsePath(200, 200, 12), C.white)])]);
}
const firework = () => burst(C.goldPale, C.amber, C.coral, 31);
const firework2 = () => burst(C.tealPale, C.white, C.mauve, 47);

// ---- storm seas ------------------------------------------------------------------------------
// tall pointed waves leaning right, foam on each crest. period need not divide w.
function stormSea(o) {
  const { w, h, base, amp, period, body, back, rim, foam = true, seed = 1, curl = 0, marks = 0 } = o;
  const R = rng(seed);
  const amps = Array.from({ length: Math.ceil(w / period) + 4 }, () => 0.7 + R() * 0.5);
  // crest k sits at x = k * period; s runs through each crest at a pointed peak
  const line = (dy, scale = 1) => {
    const pts = [];
    for (let k = -2; k < amps.length - 2; k++) {
      const a = amp * amps[k + 2] * scale;
      for (let i = 0; i < 24; i++) {
        const s = i / 24, hgt = a * Math.pow(0.5 - 0.5 * Math.cos(TAU * s), 1.6);
        const x = period * (k + s + (0.55 * Math.sin(TAU * s)) / TAU) + 0.5 * hgt;
        pts.push([x, base - hgt + dy]);
      }
    }
    return pts;
  };
  const front = line(0), backL = line(-amp * 0.25, 0.7).map(([x, y]) => [x + period * 0.45, y]);
  const fill = (pts, dy = 0) => poly([[w + period * 2, h + 40], [-period * 2, h + 40], ...pts.map(([x, y]) => [x, y + dy])]);
  const caps = [], streaks = [];
  for (let k = -1; k < amps.length - 2; k++) {
    const a = amp * amps[k + 2];
    const cx = period * (k + 0.5) + 0.5 * a, cy = base - a;
    const top = [], bot = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14, s = 0.3 + 0.3 * u, hgt = a * Math.pow(0.5 - 0.5 * Math.cos(TAU * s), 1.6);
      const x = period * (k + s + (0.55 * Math.sin(TAU * s)) / TAU) + 0.5 * hgt, y = base - hgt;
      top.push([x, y - 4]);
      const d = 14 + 22 * Math.sin(Math.PI * u) * (0.6 + 0.4 * Math.abs(Math.sin(Math.PI * 3 * u)));
      bot.push([x - d * 0.4, y + d]);
    }
    if (foam) caps.push(flat(blob([...top, ...bot.reverse()], 0.5), C.white));
    if (foam && curl) caps.push(flat(ellipsePath(cx + 26, cy + 18, 14), C.white), flat(ellipsePath(cx + 46, cy + 34, 7), C.white));
    streaks.push(flat(ribbon([[cx - period * 0.36, cy + a * 0.85], [cx - period * 0.12, cy + a * 0.4], [cx + 6, cy + 30]], 4, 12), rim));
  }
  // wind-blown foam lines scattered down the face of the sea
  const lines = [];
  for (let i = 0; i < marks; i++) {
    const x = R() * w, y = base + 60 + R() * (h - base - 120), len = 80 + R() * 160;
    lines.push(`M ${r1(x - len / 2)} ${r1(y)} Q ${r1(x)} ${r1(y - 12 - R() * 10)} ${r1(x + len / 2)} ${r1(y + 4)}`);
  }
  return svg(w, h, [
    piece(fill(backL), back, { f: 'p0' }),
    piece(fill(front), body, { f: 'p1' }),
    layer('t', streaks, { op: 0.75 }),
    ...(lines.length ? [flatStrip(lines.join(' '), rim, 6, { op: 0.6 })] : []),
    layer('s2', caps),
  ]);
}
const seaStormFar = () => stormSea({ w: 4800, h: 1500, base: 70, amp: 46, period: 230, body: STORM_FAR, back: STORM_BACK, rim: '#5a8494', seed: 4, foam: false, marks: 20 });
const seaStormMid = () => stormSea({ w: 4800, h: 1000, base: 150, amp: 120, period: 520, body: SEA_DEEP, back: STORM_FAR, rim: SEA, seed: 6, marks: 24 });
const seaStormMain = () => stormSea({ w: 4800, h: 1100, base: 140, amp: 110, period: 640, body: STORM_MAIN, back: SEA_DEEP, rim: '#3d7a8f', seed: 8, curl: 1, marks: 30 });
const seaStormNear = () => stormSea({ w: 5200, h: 900, base: 170, amp: 120, period: 900, body: STORM_DARK, back: STORM_MAIN, rim: '#356a7c', seed: 13, curl: 1, marks: 34 });

// ---- the prince's ship in the storm (1000 x 820): no sea of its own, one mast snapped,
// sails torn and flapping. Waterline about y = 700. -------------------------------------------
function shipStorm() {
  const deck = 560;
  const hull = blob([[110, 516], [280, 546], [500, deck], [720, 546], [850, 496], [890, 480], [840, 630], [720, 740], [480, 780], [250, 760], [140, 660]], 0.6);
  const torn = (pts) => blob(pts, 0.35);
  // main mast snapped half way: a jagged stump and its top lying across the deck
  const stump = poly([[388, deck + 10], [388, 300], [396, 286], [402, 300], [408, 282], [412, 300], [412, deck + 10]]);
  const fallen = ribbon([[420, 300], [560, 380], [720, 470]], 20, 16);
  const flag = (x, y, col, s = 1) => flat(`M ${x} ${y} Q ${x + 50 * s} ${y - 20} ${x + 100 * s} ${y + 2} Q ${x + 60 * s} ${y + 10} ${x + 96 * s} ${y + 30} Q ${x + 44 * s} ${y + 22} ${x} ${y + 34} Z`, col);
  return svg(1000, 820, [
    layer('t', [flatStrip('M 640 130 L 900 470 M 640 140 L 180 470 M 640 150 L 820 520 M 400 300 L 160 500', C.woodDeep, 4)], { op: 0.85 }),
    // fore mast still standing, sails torn into flapping tongues
    layer('p0', [flat(rrect(629, 110, 22, deck - 100, 8), C.woodDeep), flat(stump, C.woodDeep)]),
    layer('s1', [flat(ribbon([[800, 520], [930, 430]], 18, 10), C.woodDeep)]),
    layer('p1', [
      flat(torn([[540, 180], [640, 166], [740, 180], [770, 260], [740, 330], [712, 300], [690, 352], [660, 316], [624, 360], [600, 314], [560, 340], [548, 270]]), C.white),
      flat(torn([[530, 380], [640, 366], [750, 380], [790, 450], [762, 500], [720, 470], [700, 512], [640, 480], [600, 516], [560, 470], [526, 446]]), C.cream),
    ]),
    // a sail ripped loose, streaming off to the left in the wind
    piece(torn([[396, 326], [320, 306], [240, 318], [160, 296], [196, 330], [120, 344], [210, 354], [170, 380], [270, 368], [330, 378], [396, 366]]), C.white, { f: 'p2' }),
    layer('t', [flat(rrect(540, 172, 220, 12, 5), C.woodDeep), flat(rrect(520, 372, 250, 12, 5), C.woodDeep)]),
    layer('t', [flat(poly([[640, 420], [668, 452], [640, 484], [612, 452]]), C.red), flat(ellipsePath(300, 340, 18, 15), C.red)], { op: 0.9 }),
    layer('s1', [flag(651, 96, C.mustard, 1)]),
    layer('t', [flat(rrect(632, 90, 18, 40, 3), C.woodDeep)]),
    // the snapped top of the main mast across the deck
    piece(fallen, C.wood, { f: 's2' }),
    // cabin
    piece(rrect(130, 446, 170, 96, 10), C.woodPale, { f: 's2' }),
    layer('t', [flat(rrect(120, 436, 190, 18, 6), C.woodDeep), flat(rrect(154, 472, 34, 40, 6), C.goldPale), flat(rrect(206, 472, 34, 40, 6), C.goldPale), flat(rrect(258, 472, 26, 40, 6), C.goldPale)]),
    piece(hull, C.wood, { f: 'p3' }),
    layer('t', [
      flat(ribbon([[118, 526], [280, 556], [500, deck + 10], [720, 556], [870, 490]], 14), C.gold),
      flat(ribbon([[170, 660], [320, 702], [480, 712], [650, 700], [790, 636]], 18), C.redDeep),
    ]),
    layer('t', [380, 470, 560, 650].map((x) => flat(ellipsePath(x, 622, 17), C.goldPale))),
    ...[380, 470, 560, 650].map((x) => flat(ellipsePath(x, 622, 10), C.woodDeep)),
  ]);
}

// ---- a splash of spray (600 x 460) -----------------------------------------------------------
// thrown up and to the right, as off a bow: uneven tongues of water, a lumpy foot of foam
function spray() {
  const R = rng(17), fingers = [], tips = [], pale = [], drops = [], foot = [];
  for (let i = 0; i < 7; i++) {
    const a = (-128 + i * 15 + (R() - 0.5) * 12) * (Math.PI / 180), len = 150 + R() * 190;
    const x0 = 230 + i * 26, y0 = 430;
    const mid = [x0 + Math.cos(a) * len * 0.5, y0 + Math.sin(a) * len * 0.5];
    const end = [x0 + Math.cos(a) * len + len * 0.28, y0 + Math.sin(a) * len + len * 0.12];
    (i % 2 ? pale : fingers).push(flat(ribbon([[x0, y0], [mid[0] + len * 0.06, mid[1]], end], 44 + R() * 16, 10), i % 2 ? SEA_PALE : C.white));
    tips.push(flat(ellipsePath(end[0] + 6, end[1] - 4, 9 + R() * 8, 8 + R() * 6), C.white));
  }
  for (let i = 0; i < 7; i++) {
    const x = 150 + i * 50 + R() * 20, r = 34 + R() * 30;
    foot.push(flat(ellipsePath(x, 452 - r * 0.5 - R() * 18, r * 1.2, r), C.white));
  }
  foot.push(flat(rrect(110, 440, 400, 20, 8), C.white));
  for (let i = 0; i < 16; i++) {
    const x = 220 + R() * 360, y = 40 + R() * 300;
    drops.push(flat(ellipsePath(x, y, 4 + R() * 8), C.white));
  }
  return svg(600, 460, [layer('p0', pale, { op: 0.9 }), layer('p1', fingers), layer('s1', foot), layer('t', [...tips, ...drops])]);
}

// ---- slanting rain (1200 x 1000), tiles side by side ------------------------------------------
function rainStreaks() {
  const R = rng(29), s = [];
  for (let i = 0; i < 46; i++) {
    const x = R() * 1200, y = R() * 1000, len = 60 + R() * 90, dx = -len * 0.28;
    s.push(`M ${r1(x)} ${r1(y)} L ${r1(x + dx)} ${r1(y + len)}`);
  }
  return svg(1200, 1000, [flatStrip(s.join(' '), RAIN, 5, { op: 0.8 })]);
}

// ---- a heavy bank of storm cloud (2400 x 760), hanging from the top --------------------------
function cloudBank() {
  const R = rng(41);
  const row = (y, rMin, rMax, col, dx = 0) => {
    const out = [flat(rrect(-20, -20, 2440, y + 10, 0), col)], arcs = [];
    for (let x = -40 + dx; x < 2460; x += rMin * 1.2 + R() * rMin * 0.8) {
      const r = rMin + R() * (rMax - rMin), yy = y + R() * 50;
      out.push(flat(ellipsePath(x, yy, r, r * 0.78), col));
      arcs.push([x, yy, r]);
    }
    return { out, arcs };
  };
  const a = row(250, 120, 180, CLOUD_TOP), b = row(400, 100, 160, CLOUD_DARK, 70), c = row(520, 80, 130, CLOUD_MID, 10);
  // a lit lower rim on the lowest puffs, as if lightning were behind them
  const rims = c.arcs.filter((_, i) => i % 2 === 0).map(([x, y, r]) => flat(`M ${r1(x - r * 0.8)} ${r1(y + r * 0.3)} A ${r1(r)} ${r1(r * 0.78)} 0 0 0 ${r1(x + r * 0.8)} ${r1(y + r * 0.3)} A ${r1(r * 0.9)} ${r1(r * 0.48)} 0 0 1 ${r1(x - r * 0.8)} ${r1(y + r * 0.3)} Z`, CLOUD_RIM));
  return svg(2400, 760, [layer('p0', a.out), layer('p1', b.out), layer('p2', c.out), layer('t', rims, { op: 0.8 })]);
}

// ---- a broken spar with a scrap of sail, floating (560 x 160) --------------------------------
function spar() {
  return svg(560, 160, [
    piece(blob([[150, 70], [220, 30], [300, 40], [280, 80], [330, 110], [240, 104], [180, 120]], 0.5), C.cream, { f: 's1' }),
    piece(ribbon([[20, 96], [200, 86], [400, 80], [540, 70]], 26, 22), C.woodPale, { f: 'p1' }),
    layer('t', [flat(poly([[530, 56], [552, 62], [544, 74], [556, 84], [534, 86]]), C.woodPale), flatStrip('M 60 92 L 240 84 M 300 80 L 480 74', C.wood, 4)]),
    flatStrip('M 120 90 Q 110 120 130 140 M 360 82 Q 380 110 360 136', C.woodDeep, 4),
  ]);
}

// ---- a handful of small, pale night stars (cooler and quieter than sky.mjs's storybook stars) ----
function starsNight() {
  const sparkle = (x, y, R) => {
    const pts = [];
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? R * 0.22 : R; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
    return pts;
  };
  const big = [[110, 110, 40], [330, 200, 30], [250, 60, 22]], dots = [[200, 150, 6], [60, 230, 5], [390, 80, 5], [300, 280, 6], [150, 290, 4], [30, 50, 4]];
  return svg(420, 320, [
    layer('s1', big.map(([x, y, R]) => flat(poly(sparkle(x, y, R)), '#e9e6d2'))),
    layer('t', big.map(([x, y, R]) => flat(ellipsePath(x, y, R * 0.16), '#ffffff'))),
    layer('t', dots.map(([x, y, r]) => flat(ellipsePath(x, y, r), '#d8deef'))),
  ]);
}

export const files = {
  'el-stars-night': starsNight,
  'el-sea-night-far': seaNightFar,
  'el-sea-night-mid': seaNightMid,
  'el-sea-night-main': seaNightMain,
  'el-sea-night-near': seaNightNear,
  'el-moon-path': moonPath,
  'el-island-far': islandFar,
  'el-lanterns': lanterns,
  'el-firework': firework,
  'el-firework-2': firework2,
  'el-sea-storm-far': seaStormFar,
  'el-sea-storm-mid': seaStormMid,
  'el-sea-storm-main': seaStormMain,
  'el-sea-storm-near': seaStormNear,
  'el-ship-storm': shipStorm,
  'el-spray': spray,
  'el-rain-streaks': rainStreaks,
  'el-cloud-bank': cloudBank,
  'el-spar': spar,
};
