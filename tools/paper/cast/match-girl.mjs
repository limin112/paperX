// The Little Match Girl (卖火柴的小女孩). Same family as the mermaid and the prince (head half the
// height, wide face, big low-set eyes far apart), her own look: a faded dusty-rose polka-dot kerchief tied
// under the chin with the knot to one side, straggly ash-brown hair poking out, a worn slate-blue
// dress with patches and a ragged hem, a brown knitted capelet, a cream apron with a bundle of
// matches in its pocket, and bare feet gone pink with cold.
// Skeleton "humanoid": head, torso (root, pivot at the hip), two arms with elbows, two legs with knees.
import { C, blob, rrect, ellipsePath, piece, flat, flatStrip, layer, ribbon, group, svg } from '../kit.mjs';
import { face } from '../cast.mjs';

export const MG = {
  skin: '#f5d8c3', leg: '#f2cbb4', skinCold: '#ef9f8f', blush: '#ec8a78', hair: '#8d6c4f', hairDeep: '#5d4531', iris: '#3b4a62',
  scarf: '#bd6461', scarfDeep: '#91434a', scarfPale: '#d98f86', dot: '#f4e7d0', patch: '#d8a64a', patchDeep: '#a87a2a',
  dress: '#6d809d', dressDeep: '#4e5e79', dressPale: '#a3b3c9',
  shawl: '#8f6d4d', shawlDeep: '#684d35', shawlPale: '#b08d68',
  apron: '#e6dcc4', apronDeep: '#c9b995', stick: '#ecd5a3', matchHead: '#b3372a', thread: C.red,
  flame: '#f39a3a', flameMid: '#ffc65a', flameCore: '#fff3c4', glow: '#ffd47e', tear: '#bfe3f2',
};
const turn = (deg, at, body) => `<g${deg ? ` transform="rotate(${deg} ${at[0]} ${at[1]})"` : ''}>${Array.isArray(body) ? body.join('') : body}</g>`;
const r1 = (v) => Math.round(v * 10) / 10;
// A limb: a straight capsule from a to b, both ends round, so turning it about either end never
// shows a corner (the upper segment's round end covers the joint).
function limb(a, b, w0, w1 = w0) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, n = [-dy / l, dx / l];
  const P = (p, w, k) => `${r1(p[0] + n[0] * w * k)} ${r1(p[1] + n[1] * w * k)}`;
  return `M ${P(a, w0 / 2, 1)} L ${P(b, w1 / 2, 1)} A ${r1(w1 / 2)} ${r1(w1 / 2)} 0 0 0 ${P(b, w1 / 2, -1)} L ${P(a, w0 / 2, -1)} A ${r1(w0 / 2)} ${r1(w0 / 2)} 0 0 0 ${P(a, w0 / 2, 1)} Z`;
}

// ---- head ---------------------------------------------------------------------------
const FACE = { cx: 300, cy: 324, gap: 84, eye: [34, 38], pupil: 24 };
// her brows sit a little worried even at rest
const BROW = { dy: -56, len: 25, tilt: -5, w: 6, color: MG.hairDeep, arch: 4 };
const CHEEK = { dx: 116, dy: 50, r: 30, color: MG.blush, op: 0.72 };
// tears: a drop under each eye and a wet streak down the cheek
function tears() {
  const { cx, cy, gap } = FACE;
  return layer('t', [-1, 1].map((s) => {
    const x = cx + s * (gap + 8), y = cy + 40;
    return [flat(ribbon([[x, y - 4], [x + s * 4, y + 26], [x + s * 2, y + 52]], 9, 5), MG.tear, { op: 0.85 }),
      flat(blob([[x + s * 4, y + 48], [x + s * 12, y + 66], [x + s * 4, y + 76], [x - s * 4, y + 66]], 0.9), MG.tear),
      flat(ellipsePath(x + s * 1, y + 64, 2.6), '#fff', { op: 0.9 })];
  }));
}
export function girlHead(look = -1, mood = {}) {
  const { tears: wet = false, ...m } = mood;
  const f = face({ ...FACE, look: [look * 0.7, 0.08], iris: MG.iris, skin: MG.skin, lidColor: MG.skin, nose: false, mouth: 'smile', my: 62,
    brow: BROW, cheek: CHEEK, ...m });
  const head = [
    // the back of the kerchief, fitting the round head
    piece(blob([[300, 50], [402, 62], [476, 114], [514, 204], [520, 306], [504, 398], [470, 452], [300, 470], [130, 452], [96, 398], [80, 306], [86, 204], [124, 114], [198, 62]]), MG.scarf, { f: 'p0' }),
    piece(blob([[300, 150], [390, 160], [452, 214], [474, 302], [460, 374], [410, 422], [300, 438], [190, 422], [140, 374], [126, 302], [148, 214], [210, 160]]), MG.skin, { f: 'p1' }),
    // a soft, messy fringe under the kerchief's edge
    piece(blob([[166, 264], [180, 206], [240, 182], [300, 176], [360, 182], [420, 206], [434, 264], [410, 236], [382, 252], [354, 226], [318, 246], [286, 226], [252, 248], [220, 230], [190, 254]], 0.9), MG.hair, { f: 'p2' }),
    // the front of the kerchief, framing the face, its hem folded back
    piece(blob([[100, 448], [84, 330], [92, 210], [128, 118], [206, 66], [300, 52], [394, 66], [472, 118], [508, 210], [516, 330], [500, 448], [462, 440], [470, 360], [464, 286], [438, 220], [382, 186], [300, 176], [218, 186], [162, 220], [136, 286], [130, 360], [138, 440]], 0.85), MG.scarf, { f: 'p1' }),
    layer('s2', [flat(ribbon([[140, 430], [134, 340], [144, 262], [184, 210], [244, 186], [300, 180], [356, 186], [416, 210], [456, 262], [466, 340], [460, 430]], 24, 24), MG.scarfPale)]),
    // cream polka dots on the kerchief
    layer('t', [[250, 84], [350, 80], [430, 112], [300, 132], [222, 150], [384, 150], [468, 178], [124, 200], [110, 290], [490, 270], [114, 380], [488, 370]].map(([x, y]) => flat(ellipsePath(x, y, 6), MG.dot))),
    // straggly locks poking out of the kerchief by the cheeks
    layer('s1', [flat(ribbon([[146, 336], [138, 384], [148, 424], [134, 452]], 26, 6), MG.hair), flat(ribbon([[454, 336], [464, 382], [452, 420], [462, 446]], 24, 6), MG.hair)]),
    // a sewn-on patch
    layer('s2', [flat(rrect(150, 96, 56, 48, 6), MG.patch)], { rot: -16, at: [178, 120] }),
    layer('t', [flatStrip('M 158 102 l 6 7 M 172 100 l 6 7 M 186 98 l 6 7 M 158 136 l 6 7 M 172 134 l 6 7 M 186 132 l 6 7', MG.patchDeep, 3), flat(rrect(150, 96, 56, 48, 6), MG.patch, { op: 0 })], { rot: -16, at: [178, 120] }),
    // tied under the chin, the knot off to the right, two frayed tails
    piece(ribbon([[124, 424], [190, 462], [300, 474], [390, 464], [450, 440]], 28, 24), MG.scarf, { f: 'p2' }),
    layer('s1', [
      flat(blob([[432, 460], [464, 514], [452, 530], [444, 518], [436, 532], [422, 498]], 0.7), MG.scarfDeep),
      flat(blob([[444, 456], [488, 494], [492, 514], [480, 506], [474, 518], [450, 482]], 0.7), MG.scarf),
    ]),
    layer('s2', [flat(ellipsePath(420, 444, 26, 18), MG.scarf), flat(ellipsePath(470, 440, 24, 17), MG.scarf)], { rot: -10, at: [444, 444] }),
    layer('t', [flat(ellipsePath(444, 448, 15, 14), MG.scarfDeep), flat(ellipsePath(416, 440, 5), MG.dot), flat(ellipsePath(474, 436, 5), MG.dot)]),
    ...f.open,
    wet ? tears() : '',
  ];
  return { head, blink: f.blink };
}

// ---- body ---------------------------------------------------------------------------
// Joints in the 600 x 900 drawing; s = -1 the arm/leg on the left of the picture (behind), +1 the front one.
// The arms are 15% longer than the prince's.
export const JOINT = {
  neck: [300, 450], hip: [300, 640],
  shoulder: (s) => [300 + s * 54, 484], elbow: (s) => [300 + s * 72, 574], hand: (s) => [300 + s * 84, 664],
  hipJ: (s) => [300 + s * 22, 646], knee: (s) => [300 + s * 25, 745], ankle: (s) => [300 + s * 26, 845],
};
// little shiver marks either side of her shoulders
function shiverMarks() {
  const arcs = (s) => [[0, 0, 34], [s * 18, 4, 26], [s * 34, 8, 18]].map(([dx, dy, l]) => {
    const x = 300 + s * 140 + dx, y = 540 + dy;
    return flat(ribbon([[x, y - l / 2], [x + s * 10, y], [x, y + l / 2]], 7, 5), MG.dress);
  });
  return [layer('t', [...arcs(-1), ...arcs(1)], { op: 0.9 })];
}
// a lit match, upright, held at the hand (the hand is drawn over its foot)
function matchProp() {
  const [hx, hy] = JOINT.hand(1), top = hy - 66, fy = top - 30;
  return [`<g transform="translate(${hx} ${hy}) scale(1.25) translate(${-hx} ${-hy})">`,
    flat(ellipsePath(hx, fy, 86), MG.glow, { op: 0.18 }),
    flat(ellipsePath(hx, fy + 4, 56), MG.glow, { op: 0.3 }),
    layer('t', [flat(ribbon([[hx, hy + 6], [hx + 1, top]], 9, 8), MG.stick), flat(ellipsePath(hx + 1, top - 2, 7, 9), MG.matchHead)]),
    layer('s1', [flat(blob([[hx + 1, fy - 46], [hx + 12, fy - 22], [hx + 20, fy + 2], [hx + 14, fy + 20], [hx + 1, fy + 26], [hx - 13, fy + 20], [hx - 19, fy + 2], [hx - 8, fy - 22]], 0.9), MG.flame)]),
    layer('t', [flat(blob([[hx + 1, fy - 28], [hx + 10, fy - 4], [hx + 9, fy + 14], [hx + 1, fy + 20], [hx - 8, fy + 14], [hx - 9, fy - 4]], 0.9), MG.flameMid),
      flat(blob([[hx + 1, fy - 8], [hx + 6, fy + 8], [hx + 1, fy + 16], [hx - 5, fy + 8]], 0.9), MG.flameCore)]),
  '</g>'];
}
// a bundle of unlit matches tied with red thread, held up to sell
function bundleProp() {
  const [hx, hy] = JOINT.hand(1);
  const sticks = [-14, -7, 0, 7, 14].map((dx, i) => [hx + dx * 1.3 + (i - 2) * 1, hy - 64 - (i % 2) * 6, hx + dx * 0.5, hy + 8]);
  return [`<g transform="translate(${hx} ${hy}) scale(1.3) translate(${-hx} ${-hy})">`,
    layer('s1', sticks.map(([x0, y0, x1, y1]) => flat(ribbon([[x1, y1], [x0, y0]], 8, 8), MG.stick))),
    layer('t', [...sticks.map(([x0, y0]) => flat(ellipsePath(x0, y0 - 1, 6.5, 8.5), MG.matchHead)), flat(rrect(hx - 15, hy - 30, 30, 8, 3), MG.thread)]),
  '</g>'];
}
export function bodyParts() {
  const upper = (s) => {
    const p = JOINT.shoulder(s), e = JOINT.elbow(s);
    // the knitted capelet's short sleeve; it starts a little under the shoulder joint so it never
    // rises over the kerchief knot (the capelet on the torso, same colour, fills the shoulder)
    const top = [p[0] + s * 2, p[1] + 14];
    return [
      piece(limb(top, e, 38, 30), MG.shawl, { f: 'p0' }),
      layer('t', [flatStrip(`M ${p[0] - 8} ${p[1] + 26} q 8 8 16 0 M ${p[0] - 6} ${p[1] + 50} q 8 8 16 0`, MG.shawlPale, 3)], { op: 0.85 }),
    ];
  };
  const fore = (s) => {
    const e = JOINT.elbow(s), h = JOINT.hand(s);
    const c = [h[0] - s * 2, h[1] - 24]; // the frayed cuff
    return [
      piece(limb(e, [h[0] - s * 1, h[1] - 22], 30, 26), MG.dress, { f: 'p0' }),
      layer('t', [flat(blob([[c[0] - 15, c[1] - 6], [c[0] + 15, c[1] - 6], [c[0] + 16, c[1] + 6], [c[0] + 9, c[1] + 2], [c[0] + 4, c[1] + 9], [c[0] - 3, c[1] + 3], [c[0] - 9, c[1] + 9], [c[0] - 16, c[1] + 5]], 0.6), MG.dressDeep)]),
      layer('s1', [flat(ellipsePath(h[0], h[1], 16, 17), MG.skin)]),
      layer('t', [flat(ellipsePath(h[0] + s * 2, h[1] + 8, 11, 7), MG.skinCold)], { op: 0.65 }),
    ];
  };
  const shin = (s) => {
    const k = JOINT.knee(s), a = JOINT.ankle(s);
    const x = a[0];
    // a bare foot, toes turned outwards, the tips pink with cold
    const toes = [[x + s * 40, 879, 8.5], [x + s * 31, 866, 6.5], [x + s * 23, 859, 5.5], [x + s * 15, 855, 4.8]];
    return [
      piece(limb([k[0], k[1] - 6], [x, 852], 22, 19), MG.leg, { f: 'p0' }),
      layer('s1', [flat(blob([[x - s * 14, 891], [x - s * 19, 866], [x - s * 7, 848], [x + s * 10, 851], [x + s * 28, 862], [x + s * 44, 874], [x + s * 46, 887], [x + s * 32, 893]], 0.85), MG.leg), ...toes.map(([tx, ty, r]) => flat(ellipsePath(tx, ty, r, r * 0.95), MG.leg))]),
      layer('t', [
        ...toes.map(([tx, ty, r]) => flat(ellipsePath(tx + s * r * 0.25, ty - r * 0.15, r * 0.62), MG.skinCold, { op: 0.8 })),
        flat(ellipsePath(x + s * 14, 872, 16, 8), MG.skinCold, { op: 0.3 }),
      ]),
    ];
  };
  const thigh = (s) => {
    const hp = JOINT.hipJ(s), k = JOINT.knee(s);
    return [layer('p0', [flat(limb([hp[0], hp[1] - 24], k, 26, 23), MG.leg)]), layer('t', [flat(ellipsePath(k[0], k[1] + 4, 8, 5), MG.skinCold)], { op: 0.5 })];
  };
  return {
    torso: [
      piece(blob([[288, 424], [312, 424], [315, 474], [285, 474]], 0.4), MG.skin, { f: 'p0' }),
      // the dress: a plain bodice and a skirt with a ragged hem
      piece(blob([[256, 458], [344, 458], [362, 520], [366, 584], [394, 660], [420, 730], [396, 744], [372, 732], [350, 748], [322, 736], [300, 750], [276, 736], [250, 748], [228, 732], [204, 744], [180, 730], [206, 660], [234, 584], [238, 520]], 0.6), MG.dress, { f: 'p1' }),
      layer('t', [flat(ribbon([[204, 722], [254, 738], [300, 742], [346, 738], [396, 722]], 6, 6), MG.dressDeep)], { op: 0.55 }),
      // patches on the skirt
      layer('s2', [flat(rrect(200, 664, 46, 40, 5), MG.patch)], { rot: 12, at: [223, 684] }),
      layer('t', [flatStrip('M 206 668 l 5 6 M 220 668 l 5 6 M 234 668 l 5 6 M 206 698 l 5 6 M 220 698 l 5 6 M 234 698 l 5 6', MG.patchDeep, 2.6), flat(rrect(200, 664, 46, 40, 5), MG.patch, { op: 0 })], { rot: 12, at: [223, 684] }),
      layer('s1', [flat(rrect(360, 620, 34, 30, 4), MG.dressPale)], { rot: -10, at: [377, 635] }),
      // the apron, with a bundle of matches sticking out of its pocket
      piece(blob([[248, 588], [352, 588], [364, 690], [342, 708], [318, 700], [296, 712], [270, 700], [238, 704]], 0.6), MG.apron, { f: 'p2' }),
      layer('t', [flat(ribbon([[238, 592], [300, 596], [362, 592]], 13, 13), MG.apronDeep)]),
      layer('t', [[316, 646, -8], [325, 640, -3], [334, 643, 2], [343, 639, 7], [351, 647, 11]].map(([x, y, a]) =>
        flat(ribbon([[x, 668], [x + a * 0.6, y - 30]], 6.5, 6.5), MG.stick) + flat(ellipsePath(x + a * 0.6, y - 33, 5, 6.5), MG.matchHead))),
      layer('s1', [flat(rrect(302, 640, 62, 46, 8), MG.apron)]),
      layer('t', [flat(ribbon([[306, 646], [333, 650], [360, 646]], 4, 4), MG.apronDeep), flat(ellipsePath(254, 662, 14, 10), MG.apronDeep, { op: 0.35 })]),
      // the knitted capelet over the shoulders, knotted at the front
      piece(blob([[300, 452], [356, 462], [382, 494], [376, 528], [340, 552], [300, 560], [260, 552], [224, 528], [218, 494], [244, 462]], 0.8), MG.shawl, { f: 'p1' }),
      layer('t', [
        flatStrip('M 236 506 q 8 8 16 0 q 8 8 16 0 M 332 506 q 8 8 16 0 q 8 8 16 0 M 250 478 q 8 8 16 0 M 334 478 q 8 8 16 0', MG.shawlPale, 3),
        flat(ribbon([[226, 528], [262, 552], [300, 560], [338, 552], [374, 528]], 7, 7), MG.shawlDeep),
      ], { op: 0.85 }),
            layer('t', [flat(ellipsePath(300, 546, 15, 13), MG.shawlDeep)]),
    ],
    upperBack: upper(-1), foreBack: fore(-1), upperFront: upper(1), foreFront: fore(1),
    thighBack: thigh(-1), shinBack: shin(-1), thighFront: thigh(1), shinFront: shin(1),
    match: matchProp(), bundle: bundleProp(), shiver: shiverMarks(),
  };
}
// pose: { back: [shoulder, elbow], front: [shoulder, elbow], legBack: [hip, knee], legFront: [hip, knee], match, bundle }
// degrees clockwise. Props in the front hand are turned back so they stay upright.
export function girlBody(pose = {}) {
  const { back = [4, 2], front = [-4, -2], legBack = [0, 0], legFront = [0, 0], match = false, bundle = false, shiver = false } = pose;
  const P = bodyParts();
  const held = [match && P.match, bundle && P.bundle].filter(Boolean).map((b) => turn(-(front[0] + front[1]), JOINT.hand(1), b));
  const arm = (s, [sh, el], up, fo) => turn(sh, JOINT.shoulder(s), [turn(el, JOINT.elbow(s), fo), ...up]);
  const leg = (s, [hp, kn], th, sh) => turn(hp, JOINT.hipJ(s), [turn(kn, JOINT.knee(s), sh), ...th]);
  return {
    back: group('arm-back', arm(-1, back, P.upperBack, P.foreBack), `data-pivot="${JOINT.shoulder(-1)}" data-hand="${JOINT.hand(-1)}"`),
    costume: group('costume', [leg(-1, legBack, P.thighBack, P.shinBack), leg(1, legFront, P.thighFront, P.shinFront), ...P.torso, ...(shiver ? P.shiver : [])]),
    front: group('arm-front', arm(1, front, P.upperFront, [...held, ...P.foreFront]), `data-pivot="${JOINT.shoulder(1)}" data-hand="${JOINT.hand(1)}"`),
  };
}

// ---- the sheet entry ---------------------------------------------------------------
const B = (o) => ({ ...BROW, ...o });
export const character = {
  name: '卖火柴的小女孩', skeleton: '人形（头、身体、带手肘的两臂、带膝盖的两腿）', neck: JOINT.neck, headCrop: [40, 0, 520, 540],
  layers({ look = -1, mood = {}, pose = {}, shut = false } = {}) {
    const h = girlHead(look, mood), b = girlBody(pose);
    return [
      { svg: svg(600, 900, [b.back, b.costume]) },
      { svg: svg(600, 900, [group('head', h.head), shut ? group('shut', h.blink) : '']), head: true },
      { svg: svg(600, 900, [b.front]) },
    ];
  },
  moods: [
    ['平常', {}],
    ['冷得发抖', { look: 0, mood: { mouth: 'frown', look: [0, 0.5], brow: B({ dy: -52, tilt: -13, arch: 0 }), cheek: { ...CHEEK, r: 34, op: 0.95 } } }],
    ['惊喜', { look: 0, mood: { mouth: 'o', look: [0.3, -0.5], brow: B({ dy: -66, tilt: -6, arch: 8 }) } }],
    ['微笑', { look: 1, mood: { mouth: 'grin', look: [0.4, -0.1], brow: B({ dy: -58, tilt: -3, arch: 6 }) } }],
    ['哭', { look: 0, mood: { mouth: 'frown', look: [0, 0.4], tears: true, brow: B({ dy: -50, tilt: -14, arch: 0 }) } }],
    ['闭眼', { shut: true, mood: { mouth: 'smile', brow: B({ tilt: -2 }) } }],
  ],
  poses: [
    ['叫卖火柴', { look: 1, mood: { mouth: 'smile', look: [0.7, 0] }, pose: { front: [-62, -38], back: [8, 0], bundle: true }, tilt: 6 }],
    ['划火柴', { look: 1, mood: { mouth: 'o', look: [0.6, -0.4], brow: B({ dy: -64, tilt: -6, arch: 7 }) }, pose: { front: [-35, -100], back: [10, 0], match: true }, tilt: 5 }],
    ['抱紧自己取暖', { look: 0, mood: { mouth: 'frown', look: [0, 0.5], brow: B({ dy: -52, tilt: -13, arch: 0 }) }, pose: { front: [30, 100], back: [-8, -16], legBack: [-5, 6], legFront: [5, -6], shiver: true }, tilt: -5 }],
    ['伸手向奶奶', { look: 1, mood: { mouth: 'grin', look: [0.7, -0.6], brow: B({ dy: -64, tilt: -5, arch: 8 }) }, pose: { front: [-130, -10], back: [-30, -50], legFront: [-8, 4] }, tilt: 8 }],
  ],
  palette: [['肤色', MG.skin], ['冻红', MG.skinCold], ['旧玫瑰头巾', MG.scarf], ['灰褐头发', MG.hair], ['瞳色', MG.iris], ['旧蓝布裙', MG.dress], ['棕色毛线披肩', MG.shawl], ['补丁黄', MG.patch], ['围裙米色', MG.apron], ['火柴头', MG.matchHead], ['火苗', MG.flame], ['火光', MG.glow]],
};

// ---- the rig: every moving part as its own drawing, bottom to top ---------------------
// Extra parts beyond the unified names:
//   tears    tear drops on both cheeks (show: 'tears', when: 'on')
//   shiver   little shiver marks beside her shoulders (show: 'shiver', when: 'on'); pair with a small fast torso wobble
//   bundle   a bundle of matches in the front hand (show: 'prop', when: 'bundle')
//   match    a lit match with its flame and glow in the front hand (show: 'prop', when: 'match')
//            both props are drawn upright in the rest pose; to keep them upright, turn them back
//            by the sum of the front arm's angles (upperFront + foreFront, and torso if it leans).
export function rig() {
  const P = bodyParts();
  const { cx, cy, gap, eye, pupil } = FACE;
  const one = (body) => svg(600, 900, body);
  const eyes = [-1, 1].map((s) => [cx + s * gap, cy, s]);
  const brow = (s) => { const ex = cx + s * gap, y = cy + BROW.dy, l = BROW.len * 0.55; return flat(ribbon([[ex - s * l, y + BROW.tilt], [ex, y - BROW.arch], [ex + s * l, y - BROW.tilt * 0.6]], BROW.w, BROW.w * 0.55), BROW.color); };
  const my = cy + 62;
  const mouths = {
    smile: flat(`M ${cx - 17} ${my - 4} Q ${cx} ${my + 16} ${cx + 17} ${my - 4} Q ${cx} ${my + 4} ${cx - 17} ${my - 4} Z`, C.lip),
    grin: flat(`M ${cx - 26} ${my - 8} Q ${cx} ${my + 30} ${cx + 26} ${my - 8} Q ${cx} ${my - 1} ${cx - 26} ${my - 8} Z`, C.lip) + flat(`M ${cx - 20} ${my - 4} Q ${cx} ${my + 2} ${cx + 20} ${my - 4} Q ${cx} ${my + 9} ${cx - 20} ${my - 4} Z`, '#fff'),
    o: flat(ellipsePath(cx, my + 2, 9, 12), C.lip),
    frown: flat(`M ${cx - 16} ${my + 6} Q ${cx} ${my - 10} ${cx + 16} ${my + 6} Q ${cx} ${my - 2} ${cx - 16} ${my + 6} Z`, C.lip),
  };
  const h = girlHead(0, { mouth: 'none', brow: null, pupil: 0.001 }); // the head without the features that move
  const parts = [
    { id: 'foreBack', parent: 'upperBack', pivot: JOINT.elbow(-1), body: P.foreBack },
    { id: 'upperBack', parent: 'torso', pivot: JOINT.shoulder(-1), body: P.upperBack },
    { id: 'shinBack', parent: 'thighBack', pivot: JOINT.knee(-1), body: P.shinBack },
    { id: 'thighBack', parent: 'torso', pivot: JOINT.hipJ(-1), body: P.thighBack },
    { id: 'shinFront', parent: 'thighFront', pivot: JOINT.knee(1), body: P.shinFront },
    { id: 'thighFront', parent: 'torso', pivot: JOINT.hipJ(1), body: P.thighFront },
    { id: 'torso', parent: null, pivot: JOINT.hip, body: P.torso },
    { id: 'head', parent: 'torso', pivot: JOINT.neck, body: h.head },
    { id: 'pupils', parent: 'head', pivot: [cx, cy], slide: [eye[0] - pupil - 1, eye[1] - pupil - 1],
      body: eyes.map(([ex, ey]) => flat(ellipsePath(ex, ey, pupil, pupil * 1.06), MG.iris) + flat(ellipsePath(ex - pupil * 0.34, ey - pupil * 0.38, pupil * 0.3), '#fff', { op: 0.92 })) },
    { id: 'lids', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'shut', body: [h.blink] },
    { id: 'browL', parent: 'head', pivot: [cx - gap, cy + BROW.dy], body: [layer('t', [brow(-1)])] },
    { id: 'browR', parent: 'head', pivot: [cx + gap, cy + BROW.dy], body: [layer('t', [brow(1)])] },
    ...Object.entries(mouths).map(([name, body]) => ({ id: `mouth-${name}`, parent: 'head', pivot: [cx, my], show: 'mouth', when: name, body: [body] })),
    { id: 'shiver', parent: 'torso', pivot: JOINT.neck, show: 'shiver', when: 'on', body: P.shiver },
    { id: 'tears', parent: 'head', pivot: [cx, cy + 40], show: 'tears', when: 'on', body: [tears()] },
    { id: 'bundle', parent: 'foreFront', pivot: JOINT.hand(1), show: 'prop', when: 'bundle', upright: true, body: P.bundle },
    { id: 'match', parent: 'foreFront', pivot: JOINT.hand(1), show: 'prop', when: 'match', upright: true, body: P.match },
    { id: 'foreFront', parent: 'upperFront', pivot: JOINT.elbow(1), body: P.foreFront },
    { id: 'upperFront', parent: 'torso', pivot: JOINT.shoulder(1), body: P.upperFront },
  ];
  // feet: where the soles touch the ground
  return { name: 'match-girl', size: [600, 900], root: 'torso', feet: [300, 891], parts: parts.map((p) => ({ ...p, svg: one(p.body), body: undefined })) };
}
