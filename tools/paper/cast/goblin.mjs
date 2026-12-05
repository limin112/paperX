// The little black goblin (鼻烟盒里的小妖) of The Steadfast Tin Soldier: the jack-in-the-box that
// pops out of the snuffbox. Same family face as the prince and the mermaid (big low-set eyes far
// apart, small mouth), but sooty black all over, with big pointed ears, a three-spike tuft, rosy
// cheeks and a cheeky one-tooth smirk; a red-and-mustard zigzag ruff, two red pompom buttons on a
// round belly, and instead of legs a coiled brass spring standing in a tortoiseshell snuffbox.
// Mischievous, never scary.
// Skeleton: head, torso (root, pivot at the hip), two arms with elbows, spring1 / spring2 instead of
// legs; the snuffbox is a prop on the end of the spring that always stays level.
import { C, blob, rrect, ellipsePath, piece, flat, layer, ribbon, svg } from '../kit.mjs';
import { face } from '../cast.mjs';

export const GB = {
  skin: '#36313f', skinDeep: '#24202b', sheen: '#5d5669', earIn: '#b2647c', iris: '#3a2418', brow: '#9d8fae', closed: '#b9aec6',
  mouth: '#ec5f50', cheek: '#e8707a', ruff1: C.red, ruff2: C.mustard, pompom: C.red,
  brass: C.gold, brassDeep: '#a87a2c', brassPale: C.goldPale,
  shell: '#7b4b2c', shellDeep: '#53311d', shellSpot: '#a86a3a', velvet: C.redDeep, trim: C.gold,
};
const r2 = (v) => Math.round(v * 100) / 100;

// ---- head ---------------------------------------------------------------------------
const FACE = { cx: 300, cy: 324, gap: 84, eye: [34, 38], pupil: 24 };
const BROW = { dy: -58, len: 28, tilt: 4, w: 7.5, color: GB.brow, arch: 6 };
const MY = 64;
const CHEEK = { dx: 116, dy: 52, r: 24, color: GB.cheek, op: 0.8 };
const { cx: FX, cy: FY, gap: FG, eye: FE } = FACE;
const EYES = [-1, 1].map((s) => [FX + s * FG, FY]);
// closed eyes, drawn light so they read on a black face
const blinkLids = () => layer('t', EYES.map(([ex, ey]) => flat(ellipsePath(ex, ey, FE[0] + 2.5, FE[1] + 2.5), GB.skin)))
  + layer('t', EYES.map(([ex, ey]) => flat(ribbon([[ex - FE[0] + 4, ey + 2], [ex, ey + FE[1] * 0.5], [ex + FE[0] - 4, ey + 2]], 6, 6), GB.closed)));
// lazy, scheming half-shut lids
const halfLids = (lid = 0.45) => layer('t', EYES.map(([ex, ey]) => {
  // the upper part of an ellipse a little bigger than the eye, cut straight across at the lid line
  const rx = FE[0] + 3, ry = FE[1] + 3, y = ey - FE[1] + 2 * FE[1] * lid, dx = rx * Math.sqrt(Math.max(0, 1 - ((y - ey) / ry) ** 2));
  return flat(`M ${ex - dx} ${y} Q ${ex} ${y + FE[1] * 0.18} ${ex + dx} ${y} A ${rx} ${ry} 0 ${y > ey ? 1 : 0} 0 ${ex - dx} ${y} Z`, GB.skin)
    + flat(ribbon([[ex - dx + 2, y], [ex, y + FE[1] * 0.09], [ex + dx - 2, y]], 5, 5), GB.closed);
}));
const ear = (s) => blob([[300 + s * 150, 230], [300 + s * 214, 176], [300 + s * 262, 128], [300 + s * 250, 196], [300 + s * 222, 270], [300 + s * 168, 330]], 0.75);
const earIn = (s) => blob([[300 + s * 168, 246], [300 + s * 216, 196], [300 + s * 244, 158], [300 + s * 234, 206], [300 + s * 210, 260], [300 + s * 176, 300]], 0.75);
export function goblinHead(look = -1, mood = {}) {
  const { mouth = 'smirk', ...rest } = mood;
  const f = face({ ...FACE, look: [look * 0.7, 0.08], iris: GB.iris, skin: GB.skin, lidColor: GB.skin, nose: false, mouth: mouth === 'smirk' ? 'none' : mouth, my: MY,
    mouthColor: GB.mouth, brow: BROW, cheek: CHEEK, ...rest });
  const head = [
    // pointed ears
    layer('p2', [flat(ear(-1), GB.skin), flat(ear(1), GB.skin)]),
    layer('t', [flat(earIn(-1), GB.earIn), flat(earIn(1), GB.earIn)], { op: 0.8 }),
    // a tuft of three spikes
    layer('p3', [flat(blob([[262, 160], [250, 92], [280, 128], [304, 52], [318, 126], [352, 84], [342, 160]], 0.25), GB.skin)]),
    piece(blob([[300, 140], [396, 152], [456, 206], [478, 296], [464, 372], [412, 424], [300, 440], [188, 424], [136, 372], [122, 296], [144, 206], [204, 152]]), GB.skin, { f: 'p1' }),
    layer('t', [flat(ribbon([[184, 220], [230, 184], [280, 170]], 8, 4), GB.sheen), flat(ribbon([[304, 70], [306, 120]], 5, 3), GB.sheen)], { op: 0.8 }),
    ...f.open,
    ...(mouth === 'smirk' ? [smirk()] : []),
  ];
  return { head, blink: blinkLids(), half: halfLids() };
}
const smirk = () => {
  const y = FY + MY;
  return flat(`M ${FX - 28} ${y} Q ${FX + 2} ${y + 18} ${FX + 32} ${y - 14} Q ${FX + 4} ${y + 2} ${FX - 28} ${y} Z`, GB.mouth)
    + flat(`M ${FX + 2} ${y + 6} L ${FX + 14} ${y + 2} L ${FX + 10} ${y + 17} Z`, '#fff');
};

// ---- body ---------------------------------------------------------------------------
export const JOINT = {
  neck: [300, 450], hip: [300, 640],
  shoulder: (s) => [300 + s * 54, 484], elbow: (s) => [300 + s * 72, 574], hand: (s) => [300 + s * 84, 664],
  spring1: [300, 640], spring2: [300, 758], base: [300, 870],
};
// a helix seen from the front: back halves dark, front halves bright, `n` turns from y0, pitch d
function spring(y0, n, d, rx = 54, ry = 13) {
  const arc = (ya, yb, side) => Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (i / 10); return [300 - rx * Math.cos(a), ya + (yb - ya) * (i / 10) + side * ry * Math.sin(a)]; });
  const back = [], front = [], shine = [];
  for (let i = 0; i < n; i++) {
    const y = y0 + i * d;
    back.push(flat(ribbon(arc(y + d / 2, y + d, -1).map(([x, yy]) => [600 - x, yy]), 13), GB.brassDeep));
    front.push(flat(ribbon(arc(y, y + d / 2, 1), 15), GB.brass));
    shine.push(flat(ribbon(arc(y, y + d / 2, 1).slice(3, 7).map(([x, yy]) => [x, yy - 3]), 4), GB.brassPale));
  }
  return [layer('s2', back), layer('s1', front), layer('t', shine, { op: 0.8 })];
}
// the snuffbox: its open lid behind the spring, its front over it
const LID = [[184, 812], [416, 812], [446, 726], [158, 726]];
const boxBack = () => [
  piece(blob(LID, 0.2), GB.shellDeep, { f: 'p0' }),
  layer('t', [flat(blob([[196, 806], [404, 806], [430, 734], [172, 734]], 0.2), GB.velvet)]),
  layer('t', [flat(ellipsePath(301, 768, 30, 20), GB.trim), flat(ellipsePath(301, 768, 24, 15), '#cfe0e8')], { op: 0.95 }),
];
const boxFront = () => [
  piece(rrect(170, 802, 260, 90, 16), GB.shell, { f: 'p2' }),
  layer('t', [[204, 832, 22, 12], [262, 866, 16, 9], [346, 828, 20, 10], [398, 866, 18, 9], [228, 874, 10, 6], [372, 852, 9, 6]].map(([x, y, rx, ry]) => flat(ellipsePath(x, y, rx, ry), GB.shellSpot)), { op: 0.8 }),
  layer('t', [flat(ribbon([[172, 808], [300, 812], [428, 808]], 11), GB.trim), flat(ribbon([[176, 886], [300, 889], [424, 886]], 7), GB.trim)]),
  layer('s1', [flat(rrect(284, 804, 32, 26, 6), GB.trim)]),
  layer('t', [flat(ellipsePath(300, 817, 6), GB.shellDeep), flat(ellipsePath(300, 850, 26, 16), GB.trim), flat(ellipsePath(300, 850, 19, 11), C.cream)]),
];
export function bodyParts() {
  const upper = (s) => {
    const p = JOINT.shoulder(s), e = JOINT.elbow(s);
    return [layer('p0', [flat(ribbon([p, [p[0] + s * 6, p[1] + 44], e], 28, 21), GB.skin), flat(ellipsePath(p[0], p[1], 17), GB.skin), flat(ellipsePath(e[0], e[1], 11), GB.skin)])];
  };
  const fore = (s) => {
    const e = JOINT.elbow(s), h = JOINT.hand(s);
    return [
      piece(ribbon([[e[0], e[1] - 2], [h[0], h[1] - 10]], 21, 18), GB.skin, { f: 'p0' }),
      // a black mitten with a thumb
      layer('s1', [flat(ellipsePath(h[0], h[1] + 2, 20, 21), GB.skin), flat(ellipsePath(h[0] - s * 18, h[1] - 4, 9, 11), GB.skin)]),
      layer('t', [flat(ellipsePath(h[0] + s * 6, h[1] - 6, 6, 4), GB.sheen)], { op: 0.9 }),
    ];
  };
  // the zigzag ruff: alternating red and mustard points round the neck
  const N = 12, E = (a, rx, ry) => [300 - Math.cos(a) * rx, 462 + Math.sin(a) * ry];
  const ang = (i) => Math.PI * (-0.12 + (i / N) * 1.24);
  const tips = Array.from({ length: N + 1 }, (_, i) => E(ang(i), 128, 56)), dips = Array.from({ length: N }, (_, i) => E((ang(i) + ang(i + 1)) / 2, 92, 38));
  const ruffShape = blob([...tips.flatMap((t, i) => (i < N ? [t, dips[i]] : [t])), E(ang(N), 40, 10), E(Math.PI / 2, 40, -16), E(ang(0), 40, 10)], 0.1);
  const ruff = [flat(ruffShape, GB.ruff1)];
  const ruffTeeth = Array.from({ length: N / 2 }, (_, k) => { const i = 2 * k + 1; return flat(blob([dips[i - 1], tips[i], dips[i], E((ang(i) + ang(i + 1)) / 2 - 0.05, 52, 18), E((ang(i - 1) + ang(i)) / 2 + 0.05, 52, 18)], 0.1), GB.ruff2); });
  return {
    torso: [
      piece(blob([[284, 424], [316, 424], [320, 476], [280, 476]], 0.4), GB.skin, { f: 'p0' }),
      // a round pot belly
      piece(blob([[262, 470], [338, 470], [370, 520], [384, 590], [366, 640], [300, 664], [234, 640], [216, 590], [230, 520]], 0.85), GB.skin, { f: 'p1' }),
      layer('t', [flat(ribbon([[240, 548], [246, 596], [262, 626]], 7, 3), GB.sheen)], { op: 0.45 }),
      layer('s2', [flat(ellipsePath(300, 556, 15), GB.pompom), flat(ellipsePath(300, 604, 15), GB.pompom)]),
      layer('t', [flat(ellipsePath(295, 551, 5), '#fff'), flat(ellipsePath(295, 599, 5), '#fff')], { op: 0.55 }),
      layer('s1', ruff),
      layer('t', ruffTeeth),
      layer('t', [flat(ellipsePath(300, 500, 11), GB.ruff2), flat(ellipsePath(297, 497, 4), '#fff')]),
    ],
    upperBack: upper(-1), foreBack: fore(-1), upperFront: upper(1), foreFront: fore(1),
    spring1: spring(640, 4, 30),
    spring2: spring(752, 4, 30),
    boxBack: boxBack(), box: boxFront(),
  };
}

// ---- puppet composition (used by the sheet; the player does the same with rig()) --------
const rot = (a, [x, y]) => (a ? `rotate(${r2(a)} ${x} ${y})` : '');
function compose(parts, angles = {}, show = {}, top = []) {
  const by = new Map(parts.map((p) => [p.id, p]));
  const order = [...parts.filter((p) => !top.includes(p.id)), ...parts.filter((p) => top.includes(p.id))];
  return order.filter((p) => !p.show || show[p.show] === p.when).map((p) => {
    const t = []; let anc = 0;
    for (let q = by.get(p.parent); q; q = by.get(q.parent)) { const a = angles[q.id] ?? 0; anc += a; t.unshift(rot(a, q.pivot)); }
    t.push(rot((angles[p.id] ?? 0) - (p.upright ? anc : 0), p.pivot));
    const tr = t.filter(Boolean).join(' ');
    return `<g${tr ? ` transform="${tr}"` : ''}>${[p.body].flat(9).join('')}</g>`;
  }).join('\n');
}
function partList(headBody, features = []) {
  const P = bodyParts();
  return [
    { id: 'boxBack', parent: 'spring2', pivot: JOINT.base, upright: true, show: 'prop', when: 'box', body: P.boxBack },
    { id: 'foreBack', parent: 'upperBack', pivot: JOINT.elbow(-1), body: P.foreBack },
    { id: 'upperBack', parent: 'torso', pivot: JOINT.shoulder(-1), body: P.upperBack },
    { id: 'spring2', parent: 'spring1', pivot: JOINT.spring2, body: P.spring2 },
    { id: 'box', parent: 'spring2', pivot: JOINT.base, upright: true, show: 'prop', when: 'box', body: P.box },
    { id: 'spring1', parent: 'torso', pivot: JOINT.spring1, body: P.spring1 },
    { id: 'torso', parent: null, pivot: JOINT.hip, body: P.torso },
    { id: 'head', parent: 'torso', pivot: JOINT.neck, body: headBody },
    ...features,
    { id: 'foreFront', parent: 'upperFront', pivot: JOINT.elbow(1), body: P.foreFront },
    { id: 'upperFront', parent: 'torso', pivot: JOINT.shoulder(1), body: P.upperFront },
  ];
}

// ---- the sheet entry ---------------------------------------------------------------
const B = (o) => ({ ...BROW, ...o });
export const character = {
  name: '鼻烟盒里的小妖', skeleton: '弹簧人（头、身体、带手肘的两臂、两节弹簧代替腿）· 道具：鼻烟盒', neck: JOINT.neck, headCrop: [20, 20, 560, 460],
  // pose: { angles, show: { prop }, top }; spec.half: half-shut lids; spec.tilt turns the head
  layers({ look = -1, mood = {}, pose = {}, shut = false, half = false, tilt = 0 } = {}) {
    const h = goblinHead(look, mood);
    const show = { prop: 'box', ...(pose.show ?? {}) };
    return [{ svg: svg(600, 900, [compose(partList([...h.head, shut ? h.blink : half ? h.half : '']), { ...pose.angles, head: (pose.angles?.head ?? 0) + tilt }, show, pose.top)]) }];
  },
  moods: [
    ['坏笑', { half: true, look: 1, mood: { look: [0.6, 0.1] } }],
    ['大笑', { look: 0, mood: { mouth: 'grin', look: [0, -0.1], brow: B({ dy: -64, tilt: -4, arch: 8 }) } }],
    ['警告', { look: 1, mood: { mouth: 'frown', look: [0.8, 0], brow: B({ dy: -48, tilt: 14, arch: 0 }) } }],
    ['惊讶', { look: 0, mood: { mouth: 'o', look: [0, -0.2], brow: B({ dy: -70, tilt: -6, arch: 9 }) } }],
    ['得意', { look: -1, mood: { lid: 0.3, look: [-0.8, -0.3], brow: B({ dy: -64, tilt: -8, arch: 8 }) } }],
    ['闭眼偷乐', { shut: true, mood: { mouth: 'grin' } }],
  ],
  poses: [
    ['砰！弹出来', { look: 0, mood: { mouth: 'grin', brow: B({ dy: -66, tilt: -6, arch: 9 }) }, pose: { angles: { upperFront: -118, foreFront: -30, upperBack: 118, foreBack: 30 } } }],
    ['警告锡兵', { look: 1, mood: { mouth: 'frown', look: [0.8, 0], brow: B({ dy: -48, tilt: 14, arch: 0 }) }, pose: { angles: { upperFront: -84, foreFront: -6, upperBack: 20, spring1: -4, spring2: 6 } }, tilt: 6 }],
    ['弹簧摇摆', { half: true, look: -1, mood: { look: [-0.6, 0] }, pose: { angles: { torso: 14, spring1: -14, spring2: -12, upperFront: -50, foreFront: -40, upperBack: 60, foreBack: 30 } }, tilt: -8 }],
    ['叉腰得意', { look: 1, mood: { lid: 0.3, look: [0.5, -0.3], brow: B({ dy: -64, tilt: -8, arch: 8 }) }, pose: { angles: { upperFront: -40, foreFront: 84, upperBack: 40, foreBack: -84 } }, tilt: 4 }],
  ],
  palette: [['煤黑', GB.skin], ['耳内粉', GB.earIn], ['领圈红', GB.ruff1], ['领圈芥末', GB.ruff2], ['黄铜弹簧', GB.brass], ['弹簧暗部', GB.brassDeep], ['玳瑁盒', GB.shell], ['盒内丝绒', GB.velvet], ['金边', GB.trim]],
};

// ---- the rig ------------------------------------------------------------------------
// No legs: spring1 (parent torso, pivot at the hip) and spring2 (parent spring1) are the coiled spring.
// Prop 'box' = two parts, 'boxBack' (open lid, drawn behind everything) and 'box' (the front, drawn
// over the bottom of the spring); both hang on spring2 with upright: true, so the box stays level
// while the spring sways. Shown by default (defaults.prop = 'box'); value null = loose on the spring.
// Extra eyes: 'lidsHalf' (show: 'eyes', when: 'half'). Extra mouth: 'mouth-smirk' (his resting face).
export function rig() {
  const { cx, cy, gap, eye, pupil } = FACE;
  const brow = (s) => { const ex = cx + s * gap, y = cy + BROW.dy, l = BROW.len * 0.55; return flat(ribbon([[ex - s * l, y + BROW.tilt], [ex, y - BROW.arch], [ex + s * l, y - BROW.tilt * 0.6]], BROW.w, BROW.w * 0.55), BROW.color); };
  const my = cy + MY;
  const mouths = {
    smirk: smirk(),
    smile: flat(`M ${cx - 17} ${my - 4} Q ${cx} ${my + 16} ${cx + 17} ${my - 4} Q ${cx} ${my + 4} ${cx - 17} ${my - 4} Z`, GB.mouth),
    grin: flat(`M ${cx - 28} ${my - 8} Q ${cx} ${my + 32} ${cx + 28} ${my - 8} Q ${cx} ${my - 1} ${cx - 28} ${my - 8} Z`, GB.mouth) + flat(`M ${cx - 22} ${my - 4} Q ${cx} ${my + 2} ${cx + 22} ${my - 4} Q ${cx} ${my + 9} ${cx - 22} ${my - 4} Z`, '#fff'),
    o: flat(ellipsePath(cx, my + 2, 10, 13), GB.mouth),
    frown: flat(`M ${cx - 17} ${my + 6} Q ${cx} ${my - 10} ${cx + 17} ${my + 6} Q ${cx} ${my - 2} ${cx - 17} ${my + 6} Z`, GB.mouth),
  };
  const h = goblinHead(0, { mouth: 'none', brow: null, pupil: 0.001 });
  const features = [
    { id: 'pupils', parent: 'head', pivot: [cx, cy], slide: [eye[0] - pupil - 1, eye[1] - pupil - 1],
      body: EYES.map(([ex, ey]) => flat(ellipsePath(ex, ey, pupil, pupil * 1.06), GB.iris) + flat(ellipsePath(ex - pupil * 0.34, ey - pupil * 0.38, pupil * 0.3), '#fff', { op: 0.92 })) },
    { id: 'lidsHalf', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'half', body: [h.half] },
    { id: 'lids', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'shut', body: [h.blink] },
    { id: 'browL', parent: 'head', pivot: [cx - gap, cy + BROW.dy], body: [layer('t', [brow(-1)])] },
    { id: 'browR', parent: 'head', pivot: [cx + gap, cy + BROW.dy], body: [layer('t', [brow(1)])] },
    ...Object.entries(mouths).map(([name, body]) => ({ id: `mouth-${name}`, parent: 'head', pivot: [cx, my], show: 'mouth', when: name, body: [body] })),
  ];
  const parts = partList(h.head, features);
  // feet: the bottom of the snuffbox (the spring's last coil ends there too)
  return { name: 'goblin', size: [600, 900], root: 'torso', feet: [300, 891], defaults: { mouth: 'smirk', prop: 'box' },
    parts: parts.map((p) => ({ ...p, svg: svg(600, 900, [p.body].flat(9)), body: undefined })) };
}
