// The seashore: calm morning sea, a sandy beach, surf lapping on the sand, dune grass.
// Shapes and colours only; the style file decides the look.   node tools/elements.mjs shore
import { C, blob, poly, rrect, ellipsePath, piece, flat, flatStrip, layer, ribbon, svg, rng } from '../kit.mjs';

// morning sea and wet sand (the palette has no clear daytime sea blue)
const SEA_DAY = '#5fa6bd', SEA_DAY_DEEP = '#3f88a3', SEA_DAY_PALE = '#a8d6dc', SHALLOW = '#8fc9cc', WET_SAND = '#cdb48c', FOAM = '#fbf7ee';
const TAU = Math.PI * 2;

// calm open sea seen from the beach, tiles along x (period 500): the band from the horizon down
function seaCalm() {
  const top = (x) => 30 + 4 * Math.sin((TAU * x) / 250);
  const edge = [];
  for (let x = -20; x <= 2020; x += 10) edge.push([x, top(x)]);
  const R = rng(9);
  const glints = [];
  for (let row = 0; row < 6; row++) for (let i = 0; i < 9; i++) {
    const x = i * 230 + (row % 2) * 115 + 30 + R() * 40, y = 70 + row * 52, w = 40 + row * 14 + R() * 30;
    if (x + w > 1980) continue;
    glints.push(flat(ribbon([[x, y], [x + w / 2, y - 3], [x + w, y]], 5 + row, 3), row < 2 ? C.white : SEA_DAY_PALE));
  }
  return svg(2000, 400, [
    piece(poly([[2020, 420], [-20, 420], ...edge]), SEA_DAY, { f: 'p0' }),
    piece(poly([[2020, 420], [-20, 420], ...edge.map(([x, y]) => [x, y + 150 + 10 * Math.sin((TAU * x) / 500)])]), SEA_DAY_DEEP, { f: 'p1' }),
    layer('t', glints, { op: 0.85 }),
  ]);
}

// the beach, 4000 wide: the sand rises from the waterline on the left to the stair foot on the right
function beach() {
  const top = (x) => 70 + 40 * Math.sin((TAU * x) / 1700) - 30 * (x / 4000) + 10 * Math.sin((TAU * x) / 330);
  const edge = [];
  for (let x = -20; x <= 4020; x += 20) edge.push([x, top(x)]);
  const R = rng(41);
  const ripples = [], bits = [];
  for (let i = 0; i < 46; i++) {
    const x = 60 + R() * 3880, y = top(x) + 120 + R() * 380, w = 70 + R() * 90;
    ripples.push(flat(ribbon([[x, y], [x + w / 2, y - 6], [x + w, y]], 6, 3), '#c9ae84'));
  }
  for (let i = 0; i < 30; i++) {
    const x = 60 + R() * 3880, y = top(x) + 90 + R() * 420, r = 6 + R() * 9;
    bits.push(flat(blob([[x - r, y], [x, y - r * 0.7], [x + r, y], [x, y + r * 0.6]], 1), i % 3 ? C.stonePale : C.cream));
  }
  return svg(4000, 640, [
    piece(poly([[4020, 660], [-20, 660], ...edge]), WET_SAND, { f: 'p0' }),
    piece(poly([[4020, 660], [-20, 660], ...edge.map(([x, y]) => [x, y + 34 + 26 * Math.max(0, 1 - x / 2600)])]), C.sand, { f: 'p1' }),
    layer('t', ripples, { op: 0.55 }),
    layer('s1', bits),
  ]);
}

// a sheet of shallow water running up the sand, foam along its edge; 2000 wide, for the waterline
function surf() {
  const R = rng(3);
  const lip = (x) => 120 + 26 * Math.sin((TAU * x) / 700 + 0.6) + 12 * Math.sin((TAU * x) / 230);
  const edge = [];
  for (let x = 0; x <= 2000; x += 10) edge.push([x, lip(x)]);
  // the sheet thins out at both ends so it can sit on the sand anywhere
  const fade = (x) => Math.min(1, x / 260, (2000 - x) / 260);
  const sheet = [[0, 20], ...edge.map(([x, y]) => [x, 20 + (y - 20) * fade(x)]), [2000, 20]];
  const foam = [];
  for (let x = 40; x < 1960; x += 34 + R() * 20) {
    const y = 20 + (lip(x) - 20) * fade(x), r = (10 + R() * 12) * Math.max(0.3, fade(x));
    foam.push(flat(ellipsePath(x, y - r * 0.2, r * 1.5, r), FOAM));
  }
  return svg(2000, 190, [
    piece(poly(sheet), SHALLOW, { f: 'p0' }),
    piece(poly([[0, 20], ...edge.map(([x, y]) => [x, 20 + (y - 50) * fade(x)]), [2000, 20]]), SEA_DAY_PALE, { f: 'p1' }),
    layer('s1', foam),
  ]);
}

// a clump of dune grass
function duneGrass() {
  const R = rng(17);
  const blades = [];
  for (let i = 0; i < 13; i++) {
    const x = 90 + i * 18 + (R() - 0.5) * 10, h = 120 + R() * 150 - Math.abs(i - 6) * 10, lean = (i - 6) * 9 + (R() - 0.5) * 30;
    blades.push(flat(ribbon([[x, 300], [x + lean * 0.4, 300 - h * 0.5], [x + lean, 300 - h]], 12, 2), i % 3 ? C.sage : C.leaf));
  }
  return svg(420, 320, [
    piece(ellipsePath(210, 302, 160, 22), C.sand, { f: 'p0' }),
    layer('s1', blades),
  ]);
}

// a flat wave rolling in: a low curl of water with a foam crest, 1400 wide (for the breakers)
function breaker() {
  const crest = [];
  for (let x = 0; x <= 1400; x += 20) crest.push([x, 90 - 40 * Math.exp(-Math.pow((x - 760) / 380, 2)) + 6 * Math.sin(x / 60)]);
  const foam = crest.filter((_, i) => i % 2 === 0 && i > 4 && i < 66).map(([x, y], i) => flat(ellipsePath(x, y + 2, 26 + (i % 3) * 6, 15), FOAM));
  return svg(1400, 220, [
    piece(poly([[1400, 230], [0, 230], ...crest]), SEA_DAY, { f: 'p0' }),
    piece(poly([[1400, 230], [0, 230], ...crest.map(([x, y]) => [x, y + 60])]), SEA_DAY_DEEP, { f: 'p1' }),
    layer('s1', foam),
  ]);
}

export const files = {
  'el-sea-calm': seaCalm,
  'el-beach': beach,
  'el-surf': surf,
  'el-dune-grass': duneGrass,
  'el-breaker': breaker,
};
