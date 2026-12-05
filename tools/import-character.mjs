// Turns pictures drawn by an image model into a character of this library.
// The pictures are cut into pieces and traced back into shapes and colours, so the new character is
// the same kind of thing as every hand-coded one: any style can draw it, the player rigs it, the
// gallery shows it. No picture is kept inside the character.
//
//   node tools/import-character.mjs <id> --parts <parts sheet.png> [--faces <faces sheet.png>]
//        --name <名字> [--skeleton humanoid|fishtail] [--no-back-hair] [--bitmap] [--force]
//   --bitmap: keep the cut pictures themselves instead of tracing them (looks exactly like the drawing,
//             but the other styles cannot redraw this character)
//
// The parts sheet: one character's pieces laid out apart on a plain background, two rows, reading order
//   row 1: [back hair], head (bald, with the face), hair in front, [one head ornament], torso
//   row 2, humanoid: left upper arm, left forearm, right upper arm, right forearm,
//                    left thigh, left shin with foot, right thigh, right shin with foot
//   row 2, fishtail: left upper arm, left forearm, right upper arm, right forearm, tail top, tail middle, tail fin
//   ("left" is the left of the picture). --no-back-hair when the sheet has none, or to leave out the one it has.
// The faces sheet: the same bald head six times, two rows of three:
//   neutral, happy, surprised / sad, shy, closed eyes
//
// Writes tools/paper/cast/<id>.mjs and shots/import-<id>.png (what was cut, to look at).
// Then: node tools/sheet.mjs <id>   and   node tools/catalog.mjs
import { chromium } from 'playwright-core';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { analyse, uri, smooth, hex, r1n } from './trace-sheet.mjs';

const argv = process.argv.slice(2);
const opt = (k, d = null) => { const i = argv.indexOf(`--${k}`); return i >= 0 ? argv[i + 1] : d; };
const FLAGS = ['--force', '--no-back-hair', '--bitmap'];
const id = argv.find((a, i) => !a.startsWith('--') && !(i > 0 && argv[i - 1].startsWith('--') && !FLAGS.includes(argv[i - 1])));
const partsFile = opt('parts'), facesFile = opt('faces'), name = opt('name', id), skeleton = opt('skeleton', 'humanoid');
const force = argv.includes('--force'), noBack = argv.includes('--no-back-hair'), bitmap = argv.includes('--bitmap');
if (!id || !/^[a-z][a-z0-9-]*$/.test(id) || !partsFile) { console.error('用法：node tools/import-character.mjs <id> --parts <零件图> [--faces <表情图>] --name <名字> [--skeleton humanoid|fishtail] [--no-back-hair]'); process.exit(2); }
for (const f of [partsFile, facesFile].filter(Boolean)) if (!existsSync(f)) { console.error(`找不到 ${f}`); process.exit(2); }
const ROW2 = { humanoid: ['upperBack', 'foreBack', 'upperFront', 'foreFront', 'thighBack', 'shinBack', 'thighFront', 'shinFront'], fishtail: ['upperBack', 'foreBack', 'upperFront', 'foreFront', 'tail1', 'tail2', 'fin'] }[skeleton];
if (!ROW2) { console.error('--skeleton 只能是 humanoid 或 fishtail'); process.exit(2); }
const target = `tools/paper/cast/${id}.mjs`;
if (existsSync(target) && !force) { console.error(`${target} 已存在。要重新生成加 --force（会覆盖你手调过的数字）。`); process.exit(2); }


const browser = await chromium.launch({ channel: 'chrome', headless: true });
let P, F = null;
try {
  const page = await browser.newPage(); await page.setContent('<body></body>');
  P = await page.evaluate(analyse, [uri(partsFile), 13]);
  if (facesFile) F = await page.evaluate(analyse, [uri(facesFile), 6]);
  // a picture of the cut pieces, to look at
  mkdirSync('shots', { recursive: true });
  const all = [...P.rows.flat(), ...(F ? F.rows.flat() : [])];
  await page.setViewportSize({ width: 1500, height: 900 });
  await page.setContent(`<body style="margin:0;background:repeating-conic-gradient(#d9d2c3 0 25%,#f7f2e6 0 50%) 0 0/20px 20px"><div id="x" style="display:flex;flex-wrap:wrap;gap:16px;padding:16px;width:1460px;align-items:flex-end">${all.map((p) => `<img src="${p.png}" style="height:${Math.min(170, p.sheet[3])}px">`).join('')}</div></body>`);
  await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))));
  await page.locator('#x').screenshot({ path: `shots/import-${id}.png` });
} finally { await browser.close(); }

// ---- name the pieces ----------------------------------------------------------------------
if (P.rows.length !== 2) { console.error(`零件图应当是两排，但找到了 ${P.rows.length} 排（共 ${P.seen} 个零件）。零件之间要留足空隙，不能互相接触。`); process.exit(1); }
const [r1, r2] = P.rows;
const ROW1 = noBack ? { 3: ['head', 'hairFront', 'torso'], 4: ['head', 'hairFront', 'headpiece', 'torso'], 5: ['-', 'head', 'hairFront', 'headpiece', 'torso'] } : { 4: ['hairBack', 'head', 'hairFront', 'torso'], 5: ['hairBack', 'head', 'hairFront', 'headpiece', 'torso'] };
const names1 = ROW1[r1.length];
if (!names1 || r2.length !== ROW2.length) { console.error(`零件图第一排应有 ${noBack ? '3 或 4 个零件（头、头发、[头饰]、身体）' : '4 或 5 个零件（后发、头、刘海、[头饰]、身体）；没有后发的零件图请加 --no-back-hair'}，第二排应有 ${ROW2.length} 个；实际是 ${r1.length} 和 ${r2.length}。`); process.exit(1); }
const piece = {}; r1.forEach((p, i) => { if (names1[i] !== '-') piece[names1[i]] = p; }); r2.forEach((p, i) => { piece[ROW2[i]] = p; });
let faces = null;
if (F) {
  const all = F.rows.flat();
  if (F.rows.length !== 2 || all.length !== 6) { console.error(`表情图应当是两行三列共 6 个头，实际找到 ${F.rows.length} 行、${all.length} 个。`); process.exit(1); }
  faces = Object.fromEntries(['neutral', 'happy', 'surprised', 'sad', 'shy', 'closed'].map((e, i) => [e, all[i]]));
}

// ---- lay the pieces out on the 600 x 900 canvas ---------------------------------------------
// Head and body are scaled separately, so the head is about half the figure whatever the sheet drew.
const fish = skeleton === 'fishtail';
const CHIN = fish ? 412 : 462, NECK = fish ? 388 : 437, TOP = 72, GROUND = 868;
const W2 = (n) => piece[n].sheet[2], H2 = (n) => piece[n].sheet[3];
// The chin. Usually the bottom of the head piece; but a beard (or anything else hanging below the face) would make
// the head look small, so when the eyes sit high in the piece the chin is estimated from them instead: in this
// family the eyes sit at about 60% of the face's height.
const pupilY = piece.head.pupils.length === 2 ? piece.head.pupils.reduce((sum, [, b0, , b1]) => sum + (b0 + b1) / 2, 0) / 2 : null;
const chinLocal = pupilY && pupilY / 0.6 < H2('head') * 0.92 ? pupilY / 0.6 : H2('head');
const faceBottom = piece.head.sheet[1] + chinLocal;
// The pieces of a sheet are only laid out in a row; where they sit on it says nothing about where they belong.
// So the head group is placed by rule: the face fills CHIN up to its top, the hair starts a little above the skull.
const faceH = chinLocal, HAIR_ABOVE = 0.1;
const sh = (CHIN - TOP) / (faceH * (1 + HAIR_ABOVE));
const bodySpan = fish ? H2('torso') * 0.8 + H2('tail1') * 0.72 + H2('tail2') * 0.64 + H2('fin') * 0.86 : H2('torso') * 0.76 + H2('thighBack') * 0.72 + H2('shinBack') * 0.9;
const sb = (GROUND - NECK) / bodySpan;
const L = {}, J = {};
const put = (n, s, x, y, extra = {}) => { L[n] = { x, y, w: W2(n) * s, h: H2(n) * s, ...extra }; };
put('head', sh, 300 - (W2('head') * sh) / 2, CHIN - faceH * sh);
for (const n of ['hairBack', 'hairFront'].filter((n) => piece[n])) put(n, sh, 300 - (W2(n) * sh) / 2, L.head.y - faceH * sh * HAIR_ABOVE);
const hairY = Math.min(...['hairBack', 'hairFront'].filter((n) => L[n]).map((n) => L[n].y));
if (piece.headpiece) put('headpiece', sh * 0.9, 300 - (W2('headpiece') * sh * 0.9) / 2, hairY - H2('headpiece') * sh * 0.9 * 0.4);
put('torso', sb, 300 - (W2('torso') * sb) / 2, NECK);
const hipY = NECK + H2('torso') * sb * (fish ? 0.8 : 0.76), shoulderY = NECK + H2('torso') * sb * 0.2;
const shoulderX = W2('torso') * sb * 0.5 - 12 + Math.max(0, (110 - W2('torso') * sb) * 0.35);
for (const [side, sx] of [['Back', -1], ['Front', 1]]) {
  const ua = `upper${side}`, fa = `fore${side}`, X = 300 + sx * shoulderX;
  const flipUa = (piece[ua].topCx - piece[ua].botCx) * sx < -3;   // an epaulette or puffed shoulder sticks out away from the body
  const botCx = (flipUa ? W2(ua) - piece[ua].botCx : piece[ua].botCx) * sb;
  put(ua, sb, X - botCx, shoulderY - H2(ua) * sb * 0.27, flipUa ? { flip: true } : {});
  const elbowY = L[ua].y + L[ua].h - 20;
  put(fa, sb, X - piece[fa].topCx * sb, elbowY - 20);
  J[ua] = [X, shoulderY]; J[fa] = [X, elbowY];
  if (!fish) {
    const th = `thigh${side}`, sn = `shin${side}`, hx = 300 + sx * 30;
    put(th, sb, hx - piece[th].topCx * sb, hipY - 22);
    const kneeY = L[th].y + L[th].h - 22;
    const flipSn = (piece[sn].botCx - piece[sn].topCx) * sx < -3;   // the toe points away from the middle
    const topCx = (flipSn ? W2(sn) - piece[sn].topCx : piece[sn].topCx) * sb;
    put(sn, sb, hx - topCx, kneeY - 20, flipSn ? { flip: true } : {});
    J[th] = [hx, hipY]; J[sn] = [hx, kneeY];
  }
}
if (fish) {
  put('tail1', sb, 300 - piece.tail1.topCx * sb, hipY - H2('tail1') * sb * 0.08); J.tail1 = [300, hipY + 6];
  const y2 = L.tail1.y + L.tail1.h * 0.72; put('tail2', sb, 300 - piece.tail2.topCx * sb, y2 - H2('tail2') * sb * 0.1); J.tail2 = [300, y2];
  const y3 = L.tail2.y + L.tail2.h * 0.7; put('fin', sb, 300 - piece.fin.topCx * sb, y3 - H2('fin') * sb * 0.1); J.fin = [300, y3];
}
J.torso = [300, hipY]; J.head = [300, CHIN - 34];
if (process.env.PT_DEBUG) console.log(JSON.stringify({ sh, sb, faceH, chinLocal, H: H2("head"), L }, (k, v) => (typeof v === "number" ? Math.round(v) : v)));
for (const n of ['hairBack', 'hairFront', 'headpiece']) if (L[n]) J[n] = J.head;

// a traced region in piece pixels -> canvas units
const toCanvas = (p, lay, pts) => {
  const kx = lay.w / p.sheet[2], ky = lay.h / p.sheet[3], cx = lay.x + lay.w / 2, cy = lay.y + lay.h / 2, a = ((lay.turn ?? 0) * Math.PI) / 180;
  return pts.map(([x, y]) => { let X = lay.x + x * kx, Y = lay.y + y * ky; if (lay.flip) X = 2 * cx - X; if (a) { const dx = X - cx, dy = Y - cy; X = cx + dx * Math.cos(a) - dy * Math.sin(a); Y = cy + dx * Math.sin(a) + dy * Math.cos(a); } return [X, Y]; });
};
// the eyes, from the pupils of the neutral face; the hair in front is lifted until it clears them
const face0 = faces?.neutral ?? piece.head;
const kx0 = L.head.w / face0.sheet[2], ky0 = L.head.h / face0.sheet[3];
const eyes = face0.pupils.length === 2 ? face0.pupils.sort((a, b) => a[0] - b[0]).map(([a0, b0, a1, b1]) => [L.head.x + ((a0 + a1) / 2) * kx0, L.head.y + ((b0 + b1) / 2) * ky0, ((a1 - a0) / 2) * kx0 * 1.06 + 2, ((b1 - b0) / 2) * ky0 * 1.06 + 2]) : null;
const inPoly = (x, y, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
let lift = 0;
if (eyes && piece.hairFront) {
  const polys = piece.hairFront.regions.map((r) => toCanvas(piece.hairFront, L.hairFront, r.pts));
  const samples = eyes.flatMap(([cx, cy, rx, ry]) => { const s = []; for (let y = -ry; y <= ry; y += 2) for (let x = -rx; x <= rx; x += 2) if ((x / rx) ** 2 + (y / ry) ** 2 <= 1) s.push([cx + x, cy + y]); return s; });
  let best = [0, 1];
  for (let up = 0; up <= 64; up += 2) {
    const hit = samples.filter(([x, y]) => polys.some((p) => inPoly(x, y + up, p))).length / samples.length;
    if (hit <= 0.015) { best = [up, hit]; break; }
    if (hit < best[1]) best = [up, hit];
  }
  if (best[1] < 0.12) lift = best[0];
  L.hairFront.y -= lift;
}

// Tiny regions are dropped (paper grain, stray flecks): the shape under them shows through. Faces keep smaller
// ones, because eye highlights are small.
const shapesOf = (p, lay, isFace = false) => {
  const kx = lay.w / p.sheet[2], ky = lay.h / p.sheet[3], total = p.regions.reduce((s, r) => s + r.area, 0) * kx * ky;
  const least = isFace ? Math.max(30, total * 0.0012) : Math.max(110, total * 0.004);
  return p.regions.map((r) => [r, Math.round(r.area * kx * ky)]).filter(([, a], i) => i === 0 || a >= least).map(([r, a]) => [smooth(toCanvas(p, lay, r.pts)), hex(r.colour), a]);
};
const SHAPES = {}; for (const n of Object.keys(L)) SHAPES[n] = shapesOf(piece[n], L[n], n === 'head');
const FACES = {};
if (faces) for (const [e, p] of Object.entries(faces)) FACES[e] = shapesOf(p, L.head, true);

// ---- the part list: draw order bottom to top, what each hangs from, where it turns -------------
const FACE_PART = { happy: ['mouth', 'grin'], surprised: ['mouth', 'o'], sad: ['mouth', 'frown'], shy: ['mouth', 'shy'], closed: ['eyes', 'shut'] };
const order = [
  ...(L.hairBack ? ['hairBack'] : []),
  ...(fish ? ['fin', 'tail2', 'tail1'] : ['thighBack', 'shinBack', 'thighFront', 'shinFront']),
  'torso', 'upperBack', 'foreBack', 'upperFront', 'foreFront', 'head',
  ...Object.keys(FACES).filter((e) => e !== 'neutral').map((e) => `face-${e}`),
  'hairFront', ...(L.headpiece ? ['headpiece'] : []),
];
const parent = { torso: null, head: 'torso', hairBack: 'head', hairFront: 'head', headpiece: 'head', upperBack: 'torso', upperFront: 'torso', foreBack: 'upperBack', foreFront: 'upperFront', thighBack: 'torso', thighFront: 'torso', shinBack: 'thighBack', shinFront: 'thighFront', tail1: 'torso', tail2: 'tail1', fin: 'tail2' };
const PARTS = order.map((n) => {
  if (n.startsWith('face-')) { const e = n.slice(5), [group, when] = FACE_PART[e]; return { id: n, parent: 'head', pivot: J.head, show: group, when, shapes: e }; }
  const p = { id: n, parent: parent[n], pivot: J[n].map(r1n), centre: [r1n(L[n].x + L[n].w / 2), r1n(L[n].y + L[n].h / 2)] };
  if (n === 'headpiece') Object.assign(p, { show: 'headpiece', when: 'on' });
  return p;
});
if (faces) PARTS.find((p) => p.id === 'head').shapes = 'neutral';
// main colours, for the sheet
const tally = new Map();
for (const list of Object.values(SHAPES)) for (const [, c, a] of list) tally.set(c, (tally.get(c) ?? 0) + a);
const palette = [];
for (const [c] of [...tally].sort((a, b) => b[1] - a[1])) { const v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); if (palette.every(([, q]) => Math.hypot(...[1, 3, 5].map((i, k) => parseInt(q.slice(i, i + 2), 16) - v[k])) > 40)) palette.push([`颜色 ${palette.length + 1}`, c]); if (palette.length >= 8) break; }
const hb = Object.values(L).filter((l, i) => ['hairBack', 'head', 'hairFront', 'headpiece'].includes(Object.keys(L)[i]));
const hx0 = Math.min(...['hairBack', 'head', 'hairFront', 'headpiece'].filter((n) => L[n]).map((n) => L[n].x)), hx1 = Math.max(...['hairBack', 'head', 'hairFront', 'headpiece'].filter((n) => L[n]).map((n) => L[n].x + L[n].w));
const hy0 = Math.min(...['hairBack', 'head', 'hairFront', 'headpiece'].filter((n) => L[n]).map((n) => L[n].y));
const side = Math.max(hx1 - hx0, CHIN + 30 - hy0) + 30;
const headCrop = [r1n(300 - side / 2), r1n(Math.max(0, hy0 - 15)), r1n(side), r1n(side)];
void hb;

// ---- write the character file ------------------------------------------------------------
// hand adjustments made in an earlier version of the file are kept
// --bitmap: each part is the cut picture itself, laid on the same box the traced shapes would fill
if (bitmap) {
  for (const n of Object.keys(L)) SHAPES[n] = [['@img', piece[n].png, r1n(L[n].x), r1n(L[n].y), r1n(L[n].w), r1n(L[n].h), L[n].flip ? 1 : 0]];
  // the face pictures: scaled so the neutral face's eyes land on the head's eyes; every face on the sheet is drawn
  // at that same size, each placed with the top middle of its head where the neutral one's goes
  if (faces) {
    const k0 = L.head.w / piece.head.sheet[2];
    const eyes = (q) => (q.pupils.length === 2 ? q.pupils.map(([a0, b0, a1, b1]) => [(a0 + a1) / 2, (b0 + b1) / 2]).sort((u, v) => u[0] - v[0]) : null);
    const eh = eyes(piece.head), n0 = faces.neutral, en = n0 && eyes(n0);
    const k = eh && en ? (k0 * (eh[1][0] - eh[0][0])) / (en[1][0] - en[0][0]) : k0 * (piece.head.sheet[2] / (n0 ?? piece.head).sheet[2]);
    const at = eh && en ? [L.head.x + k0 * (eh[0][0] + eh[1][0]) / 2 - k * (en[0][0] + en[1][0]) / 2, L.head.y + k0 * (eh[0][1] + eh[1][1]) / 2 - k * (en[0][1] + en[1][1]) / 2] : [L.head.x, L.head.y];
    const top0 = n0 ? [at[0] + (k * n0.sheet[2]) / 2, at[1]] : [L.head.x + L.head.w / 2, L.head.y];
    for (const [e, q] of Object.entries(faces)) { const w = k * q.sheet[2], h = k * q.sheet[3]; FACES[e] = [['@img', q.png, r1n(top0[0] - w / 2), r1n(top0[1]), r1n(w), r1n(h), 0]]; }
  }
}
const keepNudge = existsSync(target) ? (readFileSync(target, 'utf8').match(/^const NUDGE = (.*);$/m)?.[1] ?? '{}') : '{}';
const J2 = (o) => JSON.stringify(o);
const js = `// ${name}（${id}）：由图像模型画出、再还原成形状和颜色的角色。由 tools/import-character.mjs 从
// ${partsFile}${facesFile ? ` 和 ${facesFile}` : ''} 生成。
// 和库里其他角色一样，这里只有形状和颜色，画风在出图时套上；播放器、设定图、展示页都按普通角色对待它。
//   SHAPES   每个零件的形状：[路径, 颜色, 面积]，已经摆在 600 × 900 的画布上
//   FACES    整张脸的六个表情（各是一套完整的头），按 show 组切换：mouth = grin / o / frown / shy，eyes = shut
//   PARTS    画的先后（先写的在下面）、挂在谁身上、绕哪一点转。零件摆得不对，改 NUDGE 就行，不用重新生成
import { piece, svg } from '../kit.mjs';

const SHAPES = ${J2(SHAPES)};
const FACES = ${J2(FACES)};
const PARTS = ${J2(PARTS)};
// 手调：零件整体挪动 at: [dx, dy]、放大 scale（一个数，或 [横, 竖]）、自己再转 turn 度（都以这个零件自己的中心为准，或 about: [x, y]）；head 的手调也用在六张表情上
// 重新运行 import-character 时这一行会保留
const NUDGE = ${keepNudge};

// the first (biggest) shape of a part is a whole cut piece; detail laid on it gets the finer filters
const FILTER = (i, area) => (i === 0 ? 'big' : area < 1500 ? 't' : area < 6000 ? 'small' : 'big');
// a cut picture kept as it was drawn (imported with --bitmap): ['@img', data, x, y, w, h, flipped]
const picture = ([, href, x, y, w, h, flip]) => \`<image href="\${href}" x="\${x}" y="\${y}" width="\${w}" height="\${h}" preserveAspectRatio="none"\${flip ? \` transform="translate(\${2 * x + w} 0) scale(-1 1)"\` : ''}/>\`;
function bodyOf(p) {
  const list = p.shapes ? FACES[p.shapes] ?? SHAPES[p.id] : SHAPES[p.id];
  const cut = (list ?? []).map((s, i) => (s[0] === '@img' ? picture(s) : piece(s[0], s[1], { f: FILTER(i, s[2]) })));
  const n = NUDGE[p.id] ?? (p.id.startsWith('face-') ? NUDGE.head : null);   // the face pictures move with the head
  if (!n) return cut;
  const [px, py] = n.about ?? (p.id.startsWith('face-') ? PARTS.find((q) => q.id === 'head').centre : p.centre ?? p.pivot), [sx, sy] = [n.scale ?? 1].flat().concat(n.scale ?? 1).slice(0, 2), [dx, dy] = n.at ?? [0, 0];   // turn and scale about the piece's own middle; scale: s or [横, 竖]
  return [\`<g transform="translate(\${dx} \${dy}) rotate(\${n.turn ?? 0} \${px} \${py}) translate(\${px} \${py}) scale(\${sx} \${sy}) translate(\${-px} \${-py})">\`, ...cut, '</g>'];
}

// ---- the rig: for the player ---------------------------------------------------------------
export function rig() {
  return {
    name: '${id}', size: [600, 900], root: 'torso', feet: [300, ${GROUND}],
    defaults: { headpiece: 'on' },          // 头饰平时戴着；片子里 { do: 'show', group: 'headpiece', value: null } 摘掉
    parts: PARTS.map((p) => ({ id: p.id, parent: p.parent, pivot: p.pivot, ...(p.show ? { show: p.show, when: p.when } : {}), svg: svg(600, 900, bodyOf(p)) })),
  };
}

// ---- the sheet entry ------------------------------------------------------------------------
const rad = (d) => (d * Math.PI) / 180;
const mul = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
const about = ([x, y], deg) => { const c = Math.cos(rad(deg)), s = Math.sin(rad(deg)); return [c, s, -s, c, x - c * x + s * y, y - s * x - c * y]; };
function figure({ mood = {}, pose = {}, shut = false } = {}) {
  const A = { upperFront: pose.front?.[0], foreFront: pose.front?.[1], upperBack: pose.back?.[0], foreBack: pose.back?.[1],
    thighFront: pose.legFront?.[0], shinFront: pose.legFront?.[1], thighBack: pose.legBack?.[0], shinBack: pose.legBack?.[1],
    tail1: pose.tail?.[0], tail2: pose.tail?.[1], fin: pose.tail?.[2] };
  const show = { mouth: mood.mouth ?? 'smile', eyes: shut ? 'shut' : 'open', headpiece: 'on' };
  const byId = Object.fromEntries(PARTS.map((p) => [p.id, p])), M = {};
  const m = (id) => M[id] ?? (M[id] = byId[id].parent ? mul(m(byId[id].parent), about(byId[id].pivot, A[id] ?? 0)) : about(byId[id].pivot, A[id] ?? 0));
  return PARTS.filter((p) => !p.show || show[p.show] === p.when)
    .map((p) => \`<g transform="matrix(\${m(p.id).map((v) => +v.toFixed(4)).join(' ')})">\${bodyOf(p).join('')}</g>\`);
}
export const character = {
  name: '${name}',
  skeleton: '${fish ? '鱼尾·生成（头、身体、带手肘的两臂、三节尾巴；由图像模型画出）' : '人形·生成（头、身体、带手肘的两臂、带膝盖的两腿；由图像模型画出）'}',
  neck: [300, ${NECK}], headCrop: ${J2(headCrop)},
  layers: (spec = {}) => [{ svg: svg(600, 900, figure(spec)) }],
  moods: [['平常', {}]${faces ? ", ['开心', { mood: { mouth: 'grin' } }], ['惊讶', { mood: { mouth: 'o' } }], ['难过', { mood: { mouth: 'frown' } }], ['害羞', { mood: { mouth: 'shy' } }], ['闭眼', { shut: true }]" : ''}],
  poses: [
    ['挥手', { mood: { mouth: 'grin' }, pose: { front: [-118, -26] } }],
    ['双手捧着', { pose: { front: [-45, 150], back: [45, -150] } }],
    ['欢呼', { mood: { mouth: 'grin' }, pose: { front: [-150, -14], back: [150, 14] } }],
    ${fish ? "['游动', { pose: { front: [-46, -14], back: [52, 16], tail: [14, -28, -26] } }]," : "['走路', { pose: { front: [-20, -6], back: [-20, -6], legFront: [-22, 6], legBack: [16, 18] } }],"}
  ],
  palette: ${J2(palette)},
};
`;
writeFileSync(target, js);
console.log(`零件图：找到 ${P.seen} 个，用了 ${Object.keys(piece).length} 个（${Object.keys(piece).join('、')}）${faces ? '；表情图：6 个头' : ''}`);
console.log(`描成了 ${Object.values(SHAPES).reduce((s, l) => s + l.length, 0)} 个形状${faces ? `，加上表情 ${Object.values(FACES).reduce((s, l) => s + l.length, 0)} 个` : ''}。头的缩放 ${sh.toFixed(2)}，身体的缩放 ${sb.toFixed(2)}${lift ? `；刘海上移 ${lift} 让开眼睛` : ''}`);
for (const n of Object.keys(L)) if (L[n].flip) console.log(`${n} 做了水平翻转（零件图里它朝向了身体内侧）`);
console.log(`写出 ${target}（${(js.length / 1024).toFixed(0)} KB）和 shots/import-${id}.png`);
console.log(`下一步：node tools/sheet.mjs ${id}`);
