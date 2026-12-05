// The Little Boy (说真话的小孩) of The Emperor's New Clothes: the small child in the crowd who
// shouts "But he has nothing on!". Same family as the mermaid and the prince (head half the
// height, wide face, big low-set eyes far apart), but younger: a rounder, chubbier face with
// freckles, a mop of scruffy carrot-orange hair with a cowlick, a short faded-blue smock with
// patches and a frayed hem, a rope belt, a rust kerchief, brown knee breeches, a plaster on one
// knee, slouchy socks and big scuffed boots. Honest, cheeky, a bit ragged.
// Skeleton "humanoid": head, torso (root, pivot at the hip), two arms with elbows, two legs with knees.
import { C, blob, ellipsePath, piece, flat, flatStrip, layer, ribbon, group, svg } from '../kit.mjs';
import { face } from '../cast.mjs';

export const BOY = {
  skin: C.skin, hair: '#e0782f', hairDeep: '#b0531c', hairHi: '#f3a35e', iris: '#3a2a1e', freckle: '#c27a4e',
  tunic: '#6f8fb0', tunicDeep: '#4f6d8e', tunicPale: '#a9bfd4', patch: C.mustard, patch2: C.woodPale, stitch: C.cream,
  rope: C.sand, ropeDeep: '#b89c6c', scarf: '#c8553a', scarfDeep: '#9c3d27',
  pants: '#8a6448', pantsDeep: '#664632', sock: '#e9e0cc', sockDeep: '#c9bea6', boot: C.wood, bootDeep: C.woodDeep, plaster: '#f2c99c',
  lip: C.lip, mouthIn: '#8f2a26', tongue: '#e8796a',
};
const turn = (deg, at, body) => `<g${deg ? ` transform="rotate(${deg} ${at[0]} ${at[1]})"` : ''}>${Array.isArray(body) ? body.join('') : body}</g>`;

// a smooth line through points (the same Catmull-Rom as kit's ribbon), with its normals
function spline(pts) {
  const out = [], n = pts.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
    for (let s = 0; s < 8; s++) {
      const t = s / 8, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((a) => 0.5 * (2 * p1[a] + (-p0[a] + p2[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t2 + (-p0[a] + 3 * p1[a] - 3 * p2[a] + p3[a]) * t3)));
    }
  }
  out.push(pts[n - 1]);
  return out.map((p, i) => {
    const a = out[Math.max(0, i - 1)], b = out[Math.min(out.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    return { p, n: [-dy / l, dx / l], f: i / (out.length - 1) };
  });
}
// a limb: a ribbon with both ends round (a capsule), so turning it about either end shows no corner
function limb(pts, w0, w1) {
  const S = spline(pts), w = (f) => (w0 + (w1 - w0) * f) / 2;
  const L = S.map(({ p, n, f }) => [p[0] + n[0] * w(f), p[1] + n[1] * w(f)]);
  const R = S.map(({ p, n, f }) => [p[0] - n[0] * w(f), p[1] - n[1] * w(f)]).reverse();
  const r1 = (v) => Math.round(v * 10) / 10, P = (q) => `${r1(q[0])} ${r1(q[1])}`;
  return `M ${L.map(P).join(' L ')} A ${r1(w1 / 2)} ${r1(w1 / 2)} 0 0 0 ${P(R[0])} L ${R.map(P).join(' L ')} A ${r1(w0 / 2)} ${r1(w0 / 2)} 0 0 0 ${P(L[0])} Z`;
}
// a square patch with running stitches round it
const patch = (x, y, w, h, rot, fill) => [
  layer('s1', [flat(blob([[x - w / 2, y - h / 2], [x + w / 2, y - h / 2 + 2], [x + w / 2 - 2, y + h / 2], [x - w / 2 + 1, y + h / 2 - 1]], 0.15), fill)], { rot, at: [x, y] }),
  `<g transform="rotate(${rot} ${x} ${y})">${flatStrip(`M ${x - w / 2 + 6} ${y - h / 2 + 6} H ${x + w / 2 - 6} V ${y + h / 2 - 6} H ${x - w / 2 + 6} Z`, BOY.stitch, 3, { op: 0.9 }).replace('stroke-linecap="round"', 'stroke-linecap="round" stroke-dasharray="7 6"')}</g>`,
];

// ---- head ---------------------------------------------------------------------------
const FACE = { cx: 300, cy: 324, gap: 84, eye: [34, 38], pupil: 24 };
const BROW = { dy: -58, len: 24, tilt: -3, w: 7, color: BOY.hairDeep, arch: 5 };
// his own mouths beyond face()'s: a big shout and a gap-toothed grin
function extraMouth(name, cx, my) {
  if (name === 'shout') return [
    flat(`M ${cx - 26} ${my - 8} Q ${cx} ${my - 14} ${cx + 26} ${my - 8} Q ${cx + 24} ${my + 34} ${cx} ${my + 38} Q ${cx - 24} ${my + 34} ${cx - 26} ${my - 8} Z`, BOY.mouthIn),
    flat(ellipsePath(cx, my + 26, 14, 8), BOY.tongue),
    flat(`M ${cx - 20} ${my - 7} Q ${cx} ${my - 10} ${cx + 20} ${my - 7} L ${cx + 18} ${my} Q ${cx} ${my - 2} ${cx - 18} ${my} Z`, '#fff'),
  ];
  if (name === 'gap') return [
    flat(`M ${cx - 28} ${my - 8} Q ${cx} ${my + 32} ${cx + 28} ${my - 8} Q ${cx} ${my - 1} ${cx - 28} ${my - 8} Z`, BOY.mouthIn),
    flat(`M ${cx - 22} ${my - 4} Q ${cx - 10} ${my + 1} ${cx - 3} ${my + 1} L ${cx - 3} ${my + 8} Q ${cx - 14} ${my + 6} ${cx - 22} ${my - 4} Z`, '#fff'),
    flat(`M ${cx + 22} ${my - 4} Q ${cx + 10} ${my + 1} ${cx + 3} ${my + 1} L ${cx + 3} ${my + 8} Q ${cx + 14} ${my + 6} ${cx + 22} ${my - 4} Z`, '#fff'),
    flat(ellipsePath(cx, my + 14, 10, 5), BOY.tongue),
  ];
  return [];
}
export function boyHead(look = -1, mood = {}) {
  const own = ['shout', 'gap'].includes(mood.mouth) ? mood.mouth : null;
  const f = face({ ...FACE, look: [look * 0.7, 0.08], iris: BOY.iris, skin: BOY.skin, lidColor: BOY.skin, nose: false, mouth: 'smile', my: 62,
    brow: BROW, cheek: { dx: 120, dy: 60, r: 30, color: C.blush, op: 0.6 }, ...mood, ...(own ? { mouth: 'none' } : {}) });
  const head = [
    // the back of the hair: a scruffy mop with spikes on top
    piece(blob([[300, 62], [330, 38], [356, 66], [406, 52], [426, 88], [478, 98], [474, 144], [504, 210], [496, 296], [478, 344], [300, 300], [122, 344], [104, 296], [96, 210], [124, 148], [110, 104], [164, 94], [184, 54], [232, 70], [262, 40]], 0.6), BOY.hair, { f: 'p0' }),
    // ears
    layer('s1', [flat(ellipsePath(130, 346, 24, 29), BOY.skin), flat(ellipsePath(470, 346, 24, 29), BOY.skin)]),
    layer('t', [flat(ellipsePath(125, 348, 10, 14), C.skinDeep), flat(ellipsePath(475, 348, 10, 14), C.skinDeep)], { op: 0.55 }),
    // a round, chubby child's face
    piece(blob([[300, 152], [392, 160], [456, 214], [480, 304], [470, 380], [420, 428], [300, 444], [180, 428], [130, 380], [120, 304], [144, 214], [208, 160]]), BOY.skin, { f: 'p1' }),
    // messy fringe: tufts of all lengths
    piece(blob([[122, 322], [106, 248], [112, 172], [154, 114], [212, 80], [300, 68], [390, 80], [448, 114], [488, 172], [494, 248], [478, 322], [468, 252], [446, 228], [432, 258], [408, 222], [380, 250], [354, 216], [322, 246], [294, 212], [264, 240], [238, 210], [206, 248], [188, 218], [160, 260], [142, 242]], 0.55), BOY.hair, { f: 'p2' }),
    layer('t', [
      flat(ribbon([[196, 118], [248, 98], [300, 94]], 8, 3), BOY.hairHi),
      flat(ribbon([[404, 116], [440, 146], [454, 190]], 7, 3), BOY.hairDeep),
      flat(ribbon([[330, 122], [356, 150], [366, 196]], 6, 3), BOY.hairDeep),
      flat(ribbon([[176, 150], [160, 186], [156, 220]], 6, 3), BOY.hairDeep),
    ], { op: 0.7 }),
    // the cowlick sticking up on top
    layer('s2', [flat(ribbon([[286, 80], [292, 46], [318, 24], [346, 28], [350, 48]], 20, 6), BOY.hair), flat(ribbon([[238, 84], [226, 56], [206, 42]], 16, 5), BOY.hair)]),
    ...f.open,
    // freckles over the cheeks
    layer('t', [[-1, 1].flatMap((s) => [[s * 48, 44, 3.2], [s * 66, 40, 3], [s * 58, 54, 2.8], [s * 96, 34, 3], [s * 112, 42, 2.8], [s * 128, 34, 2.6]].map(([dx, dy, r]) => flat(ellipsePath(FACE.cx + dx, FACE.cy + dy, r), BOY.freckle)))]),
    ...(own ? extraMouth(own, FACE.cx, FACE.cy + 62) : []),
  ];
  return { head, blink: f.blink };
}

// ---- body ---------------------------------------------------------------------------
// Joints in the 600 x 900 drawing; s = -1 the arm/leg on the left of the picture (behind), +1 the front one.
// Arms are 15% longer than the prince's.
export const JOINT = {
  neck: [300, 450], hip: [300, 640],
  shoulder: (s) => [300 + s * 54, 484], elbow: (s) => [300 + s * 72, 574], hand: (s) => [300 + s * 84, 664],
  hipJ: (s) => [300 + s * 24, 646], knee: (s) => [300 + s * 25, 745], ankle: (s) => [300 + s * 26, 845],
};
export function bodyParts() {
  const upper = (s) => {
    const p = JOINT.shoulder(s), e = JOINT.elbow(s);
    return [
      piece(limb([p, [p[0] + s * 8, (p[1] + e[1]) / 2], e], 38, 32), BOY.tunic, { f: 'p0' }),
      // the sleeve rolled up to the elbow
      layer('s1', [flat(limb([[e[0] - 17, e[1] - 4], [e[0] + 17, e[1] - 4]], 18, 18), BOY.tunicPale)], { rot: s * -8, at: e }),
    ];
  };
  const fore = (s) => {
    const e = JOINT.elbow(s), h = JOINT.hand(s);
    return [
      piece(limb([e, [h[0], h[1] - 6]], 23, 20), BOY.skin, { f: 'p0' }),
      layer('s1', [flat(ellipsePath(h[0], h[1], 17, 18), BOY.skin)]),
    ];
  };
  const shin = (s) => {
    const k = JOINT.knee(s), a = JOINT.ankle(s);
    return [
      piece(limb([k, [a[0], a[1] - 30]], 24, 21), BOY.skin, { f: 'p0' }),
      // slouchy socks
      layer('s1', [flat(blob([[a[0] - 16, 790], [a[0] + 16, 788], [a[0] + 18, 840], [a[0] - 18, 842]], 0.6), BOY.sock)]),
      layer('t', [flat(ribbon([[a[0] - 15, 800], [a[0], 806], [a[0] + 15, 798]], 4), BOY.sockDeep), flat(ribbon([[a[0] - 16, 816], [a[0], 822], [a[0] + 16, 814]], 4), BOY.sockDeep)]),
      // big scuffed boots, toes turned outwards, one sole coming loose
      layer('s1', [flat(blob([[a[0] - s * 24, 889], [a[0] - s * 26, 850], [a[0] - s * 6, 830], [a[0] + s * 22, 838], [a[0] + s * 46, 866], [a[0] + s * 40, 890]], 0.85), BOY.boot)]),
      layer('t', [
        flat(ribbon([[a[0] - s * 22, 886], [a[0] + s * 10, 889], [a[0] + s * 38, 886]], 6), BOY.bootDeep),
        flat(ribbon([[a[0] - s * 4, 844], [a[0] + s * 12, 848]], 4), BOY.rope), flat(ribbon([[a[0] - s * 2, 854], [a[0] + s * 16, 858]], 4), BOY.rope),
        flat(ellipsePath(a[0] + s * 30, 870, 6, 4), BOY.bootDeep),
      ]),
    ];
  };
  const thigh = (s) => {
    const hp = JOINT.hipJ(s), k = JOINT.knee(s);
    // knee breeches with a frayed hem just over the knee
    const hem = [];
    for (let i = 0; i <= 6; i++) hem.push([k[0] - 23 + i * 7.7, k[1] + 2 + (i % 2 ? 10 : 0)]);
    return [
      piece(limb([[hp[0], hp[1] - 20], [k[0], k[1] - 10]], 44, 44), BOY.pants, { f: 'p0' }),
      layer('t', [flat(blob([[k[0] - 23, k[1] - 14], [k[0] + 23, k[1] - 14], ...hem.reverse()], 0.2), BOY.pants)]),
      layer('t', [flat(ribbon([[k[0] - 20, k[1] - 10], [k[0], k[1] - 7], [k[0] + 20, k[1] - 10]], 4), BOY.pantsDeep)], { op: 0.7 }),
      // a plaster on the front knee
      s > 0 ? layer('t', [flat(blob([[k[0] - 16, k[1] + 22], [k[0] + 14, k[1] + 14], [k[0] + 17, k[1] + 24], [k[0] - 13, k[1] + 32]], 0.4), BOY.plaster), flat(ellipsePath(k[0], k[1] + 23, 5, 4), '#e0ad7c')]) : '',
    ];
  };
  // the frayed hem of the smock
  const hemPts = [];
  for (let i = 0; i <= 10; i++) hemPts.push([392 - i * 18.4, 690 + (i % 2 ? 14 : 0) + (i === 3 ? 8 : 0)]);
  return {
    torso: [
      piece(blob([[287, 424], [313, 424], [316, 470], [284, 470]], 0.4), BOY.skin, { f: 'p0' }),
      // short smock, a bit too big, frayed at the hem
      piece(blob([[254, 462], [346, 462], [366, 520], [372, 600], [392, 690], ...hemPts.slice(1, -1), [208, 690], [228, 600], [234, 520]], 0.35), BOY.tunic, { f: 'p1' }),
      layer('t', [flat(ribbon([[264, 620], [250, 690]], 6, 8), BOY.tunicDeep), flat(ribbon([[336, 620], [352, 690]], 6, 8), BOY.tunicDeep)], { op: 0.5 }),
      ...patch(262, 660, 34, 30, -6, BOY.patch),
      ...patch(266, 532, 30, 28, -8, BOY.patch2),
      // laced neckline
      layer('t', [flat(blob([[284, 462], [316, 462], [300, 506]], 0.2), BOY.skin)]),
      layer('t', [flat(ribbon([[288, 474], [312, 486]], 4), BOY.pantsDeep), flat(ribbon([[312, 474], [288, 486]], 4), BOY.pantsDeep), flat(ribbon([[293, 490], [307, 498]], 3.5), BOY.pantsDeep)]),
      // rope belt with a knot and dangling ends
      layer('s2', [flat(ribbon([[228, 600], [300, 612], [372, 600]], 13, 13), BOY.rope)]),
      layer('t', [[244, 603], [268, 608], [292, 611], [316, 611], [340, 607], [362, 603]].map(([x, y]) => flat(ribbon([[x - 5, y - 6], [x + 5, y + 6]], 3), BOY.ropeDeep))),
      layer('s1', [flat(ellipsePath(326, 612, 11, 10), BOY.rope), flat(ribbon([[322, 616], [318, 650], [324, 664]], 7, 6), BOY.rope), flat(ribbon([[332, 616], [342, 646], [340, 660]], 7, 6), BOY.rope)]),
      // a rust kerchief knotted at the neck
      layer('s2', [flat(blob([[256, 458], [300, 470], [344, 458], [336, 476], [300, 488], [264, 476]], 0.6), BOY.scarf)]),
      layer('s1', [flat(blob([[310, 470], [342, 482], [348, 520], [330, 512], [314, 492]], 0.5), BOY.scarf), flat(ellipsePath(308, 476, 11, 10), BOY.scarfDeep)]),
    ],
    upperBack: upper(-1), foreBack: fore(-1), upperFront: upper(1), foreFront: fore(1),
    thighBack: thigh(-1), shinBack: shin(-1), thighFront: thigh(1), shinFront: shin(1),
  };
}
// pose: { back: [shoulder, elbow], front: [shoulder, elbow], legBack: [hip, knee], legFront: [hip, knee] }, degrees clockwise
export function boyBody(pose = {}) {
  const { back = [6, 0], front = [-6, 0], legBack = [0, 0], legFront = [0, 0] } = pose;
  const P = bodyParts();
  // the lower part first, the upper part over it, so the round upper end covers the joint
  const arm = (s, [sh, el], up, fo) => turn(sh, JOINT.shoulder(s), [turn(el, JOINT.elbow(s), fo), ...up]);
  const leg = (s, [hp, kn], th, sh) => turn(hp, JOINT.hipJ(s), [turn(kn, JOINT.knee(s), sh), ...th]);
  return {
    back: group('arm-back', arm(-1, back, P.upperBack, P.foreBack), `data-pivot="${JOINT.shoulder(-1)}" data-hand="${JOINT.hand(-1)}"`),
    costume: group('costume', [leg(-1, legBack, P.thighBack, P.shinBack), leg(1, legFront, P.thighFront, P.shinFront), ...P.torso]),
    front: group('arm-front', arm(1, front, P.upperFront, P.foreFront), `data-pivot="${JOINT.shoulder(1)}" data-hand="${JOINT.hand(1)}"`),
  };
}

// ---- the sheet entry ---------------------------------------------------------------
const B = (o) => ({ ...BROW, ...o });
export const character = {
  name: '说真话的小孩', skeleton: '人形（头、身体、带手肘的两臂、带膝盖的两腿）', neck: JOINT.neck, headCrop: [50, 0, 500, 480],
  layers({ look = -1, mood = {}, pose = {}, shut = false } = {}) {
    const h = boyHead(look, mood), b = boyBody(pose);
    return [
      { svg: svg(600, 900, [b.back, b.costume]) },
      { svg: svg(600, 900, [group('head', h.head), shut ? group('shut', h.blink) : '']), head: true },
      { svg: svg(600, 900, [b.front]) },
    ];
  },
  moods: [
    ['平常', {}],
    ['咧嘴笑', { mood: { mouth: 'gap', brow: B({ dy: -62, tilt: -6, arch: 7 }) } }],
    ['大喊', { look: 0, mood: { mouth: 'shout', look: [0, -0.1], brow: B({ dy: -66, tilt: -8, arch: 9 }) } }],
    ['惊讶', { look: 0, mood: { mouth: 'o', look: [0, -0.2], brow: B({ dy: -68, tilt: -7, arch: 8 }) } }],
    ['疑惑', { look: 1, mood: { mouth: 'frown', look: [0.6, -0.6], brow: B({ dy: -54, tilt: 6, arch: 2 }) } }],
    ['闭眼笑', { shut: true, mood: { mouth: 'gap' } }],
  ],
  poses: [
    ['指着大喊', { look: 1, mood: { mouth: 'shout', look: [0.8, -0.3], brow: B({ dy: -66, tilt: -8, arch: 9 }) }, pose: { front: [-110, 4], back: [20, 10], legFront: [-10, 4] }, tilt: 4 }],
    ['捂嘴偷笑', { look: 0, shut: true, mood: { mouth: 'gap' }, pose: { front: [-145, -110], back: [16, 0], legBack: [6, 0] }, tilt: 9 }],
    ['欢呼', { look: 0, mood: { mouth: 'gap', look: [0, -0.4], brow: B({ dy: -64, tilt: -6, arch: 8 }) }, pose: { front: [-105, -10], back: [105, 10], legFront: [-14, 26] }, tilt: -4 }],
    ['走路', { look: 1, mood: { mouth: 'smile' }, pose: { back: [-26, -10], front: [-24, -12], legBack: [16, 18], legFront: [-22, 6] }, tilt: 3 }],
  ],
  palette: [['肤色', BOY.skin], ['胡萝卜色头发', BOY.hair], ['发丝深橙', BOY.hairDeep], ['雀斑', BOY.freckle], ['旧蓝罩衫', BOY.tunic], ['补丁黄', BOY.patch], ['补丁棕', BOY.patch2], ['麻绳腰带', BOY.rope], ['铁锈红领巾', BOY.scarf], ['棕色短裤', BOY.pants], ['袜子', BOY.sock], ['旧靴子', BOY.boot]],
};

// ---- the rig: every moving part as its own drawing, bottom to top ---------------------
// Extra parts beyond the unified names:
//   mouth-shout  the big open shout ("he has nothing on!") (show: 'mouth')
//   mouth-gap    a gap-toothed grin (show: 'mouth')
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
    shout: extraMouth('shout', cx, my).join(''),
    gap: extraMouth('gap', cx, my).join(''),
  };
  const h = boyHead(0, { mouth: 'none', brow: null, pupil: 0.001 }); // the head without the features that move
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
      body: eyes.map(([ex, ey]) => flat(ellipsePath(ex, ey, pupil, pupil * 1.06), BOY.iris) + flat(ellipsePath(ex - pupil * 0.34, ey - pupil * 0.38, pupil * 0.3), '#fff', { op: 0.92 })) },
    { id: 'lids', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'shut', body: [h.blink] },
    { id: 'browL', parent: 'head', pivot: [cx - gap, cy + BROW.dy], body: [layer('t', [brow(-1)])] },
    { id: 'browR', parent: 'head', pivot: [cx + gap, cy + BROW.dy], body: [layer('t', [brow(1)])] },
    ...Object.entries(mouths).map(([name, body]) => ({ id: `mouth-${name}`, parent: 'head', pivot: [cx, my], show: 'mouth', when: name, body: [body] })),
    { id: 'foreFront', parent: 'upperFront', pivot: JOINT.elbow(1), body: P.foreFront },
    { id: 'upperFront', parent: 'torso', pivot: JOINT.shoulder(1), body: P.upperFront },
  ];
  // feet: where the soles touch the ground
  return { name: 'little-boy', size: [600, 900], root: 'torso', feet: [300, 890], parts: parts.map((p) => ({ ...p, svg: one(p.body), body: undefined })) };
}
