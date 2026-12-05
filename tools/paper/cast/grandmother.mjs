// Grandmother (奶奶) for The Little Match Girl: she appears in a vision, so she comes with her own
// soft golden glow. Same family as the mermaid and the prince (head half the height, wide face,
// big low-set eyes far apart), her own look: a silver-white bun with a wooden hairpin, soft waves
// parted in the middle, round gold spectacles, a lavender knitted shawl over a cream blouse with a
// lace collar, a long sage skirt with an embroidered hem and little brown shoes peeking out.
// Skeleton "humanoid": head, torso (root, pivot at the hip), two arms with elbows, two legs with knees.
import { C, blob, rrect, ellipsePath, piece, flat, flatStrip, layer, ribbon, group, svg } from '../kit.mjs';
import { face } from '../cast.mjs';

export const GM = {
  skin: C.skin, skinDeep: C.skinDeep, blush: '#ef9a86', iris: '#5a4232',
  hair: '#efebe4', hairShade: '#cdc7bd', hairDeep: '#a29b91', pin: C.woodPale,
  specs: C.gold, line: '#d9a385',
  shawl: '#a9a4d2', shawlDeep: '#7f79b2', shawlPale: '#cfcbea',
  blouse: C.cream, lace: C.white,
  skirt: '#9db492', skirtDeep: '#78906d', skirtPale: '#c6d6b6', flower: '#f0c3b5',
  stocking: '#8b7a78', shoe: '#6e4b39', shoeDeep: '#4f3427', brooch: C.gold, gem: C.coral,
  glow: '#fff1c2', glowWarm: '#ffe08f', spark: '#fff8e2',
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
const star4 = (x, y, r) => blob([[x, y - r], [x + r * 0.2, y - r * 0.2], [x + r, y], [x + r * 0.2, y + r * 0.2], [x, y + r], [x - r * 0.2, y + r * 0.2], [x - r, y], [x - r * 0.2, y - r * 0.2]], 0.35);

// ---- the glow behind her (its own rig part) -------------------------------------------
function glowParts() {
  return [
    // a soft halo: thin papers stacked, paler outside, warmer behind the head
    ...[[292, 430, 0.16], [272, 404, 0.16], [250, 378, 0.18], [226, 350, 0.2]].map(([rx, ry, op]) => flat(ellipsePath(300, 470, rx, ry), GM.glow, { op })),
    ...[[252, 238, 0.18], [228, 214, 0.22], [204, 192, 0.28]].map(([rx, ry, op]) => flat(ellipsePath(300, 280, rx, ry), GM.glowWarm, { op })),
    ...[[64, 220, 16], [536, 180, 20], [92, 560, 12], [520, 610, 14], [300, 22, 13], [40, 400, 9], [566, 410, 10]].map(([x, y, r]) => flat(star4(x, y, r), GM.spark, { op: 0.95 })),
  ];
}

// ---- head ---------------------------------------------------------------------------
const FACE = { cx: 300, cy: 324, gap: 84, eye: [34, 38], pupil: 23 };
const BROW = { dy: -64, len: 26, tilt: -4, w: 6, color: GM.hairDeep, arch: 5 };
const CHEEK = { dx: 116, dy: 54, r: 28, color: GM.blush, op: 0.7 };
// round wire spectacles, drawn over the eyes (the pupils move inside the lenses)
function specs() {
  const { cx, cy, gap } = FACE;
  const ring = (x) => `${ellipsePath(x, cy, 47, 49)} ${ellipsePath(x, cy, 41.5, 43.5)}`;
  return layer('t', [
    flat(`${ring(cx - gap)} ${ring(cx + gap)}`, GM.specs, { rule: 'evenodd' }),
    flat(ribbon([[cx - gap + 44, cy - 10], [cx, cy - 20], [cx + gap - 44, cy - 10]], 6, 6), GM.specs),
    flat(ribbon([[cx - gap - 46, cy - 8], [cx - gap - 76, cy - 18], [138, cy - 22]], 5, 4), GM.specs),
    flat(ribbon([[cx + gap + 46, cy - 8], [cx + gap + 76, cy - 18], [462, cy - 22]], 5, 4), GM.specs),
  ]);
}
export function grannyHead(look = -1, mood = {}) {
  const f = face({ ...FACE, look: [look * 0.7, 0.1], iris: GM.iris, skin: GM.skin, lidColor: GM.skin, nose: false, mouth: 'smile', my: 62,
    brow: BROW, cheek: CHEEK, ...mood });
  const { cx, cy, gap } = FACE;
  const head = [
    // the bun, with a wooden hairpin through it
    layer('s1', [flat(ribbon([[214, 84], [392, 40]], 9, 9), GM.pin)]),
    piece(ellipsePath(300, 76, 76, 62), GM.hair, { f: 'p0' }),
    layer('t', [flat(ribbon([[246, 70], [270, 42], [312, 34], [346, 52], [352, 82]], 7, 3), GM.hairShade), flat(ribbon([[262, 104], [300, 112], [338, 104]], 6, 3), GM.hairShade)], { op: 0.85 }),
    layer('t', [flat(ellipsePath(398, 38, 9), GM.pin)]),
    // the hair behind the face, covering the ears
    piece(blob([[300, 104], [398, 112], [468, 156], [504, 236], [506, 322], [484, 388], [300, 330], [116, 388], [94, 322], [96, 236], [132, 156], [202, 112]]), GM.hair, { f: 'p1' }),
    piece(blob([[300, 150], [390, 160], [452, 214], [474, 302], [460, 374], [410, 422], [300, 438], [190, 422], [140, 374], [126, 302], [148, 214], [210, 160]]), GM.skin, { f: 'p2' }),
    // little curls along the sides, a soft perm
    layer('s1', [[100, 350, 24, 22], [92, 298, 20, 22], [100, 246, 18, 20], [500, 350, 24, 22], [508, 298, 20, 22], [500, 246, 18, 20]].map(([x, y, rx, ry]) => flat(ellipsePath(x, y, rx, ry), GM.hair))),
    // soft waves parted in the middle and swept back over the ears
    piece(blob([[126, 372], [100, 284], [110, 196], [168, 130], [300, 104], [432, 130], [490, 196], [500, 284], [474, 372], [462, 304], [446, 252], [406, 218], [352, 206], [312, 214], [300, 228], [288, 214], [248, 206], [194, 218], [154, 252], [138, 304]], 0.9), GM.hair, { f: 'p1' }),
    layer('t', [
      flat(ribbon([[290, 126], [236, 144], [182, 178], [150, 230], [134, 292]], 4.5, 2), GM.hairShade),
      flat(ribbon([[310, 126], [364, 144], [418, 178], [450, 230], [466, 292]], 4.5, 2), GM.hairShade),
      flat(ribbon([[276, 168], [228, 180], [184, 210]], 4, 2), GM.hairShade),
      flat(ribbon([[324, 168], [372, 180], [416, 210]], 4, 2), GM.hairShade),
    ], { op: 0.7 }),
    // laugh lines at the corners of the eyes
    layer('t', [-1, 1].map((s) => flatStrip(`M ${cx + s * (gap + 54)} ${cy - 14} l ${s * 14} -6 M ${cx + s * (gap + 56)} ${cy} l ${s * 15} 2`, GM.line, 3.4))),
    ...f.open,
    specs(),
  ];
  return { head, blink: f.blink };
}

// ---- body ---------------------------------------------------------------------------
// Joints in the 600 x 900 drawing; s = -1 the arm/leg on the left of the picture (behind), +1 the front one.
// The arms are 15% longer than the prince's.
export const JOINT = {
  neck: [300, 450], hip: [300, 640],
  shoulder: (s) => [300 + s * 54, 484], elbow: (s) => [300 + s * 72, 574], hand: (s) => [300 + s * 84, 664],
  hipJ: (s) => [300 + s * 24, 646], knee: (s) => [300 + s * 25, 745], ankle: (s) => [300 + s * 26, 845],
};
export function bodyParts() {
  const upper = (s) => {
    const p = JOINT.shoulder(s), e = JOINT.elbow(s);
    // the shawl wraps the upper arm; the blouse sleeve shows at the elbow
    return [
      piece(limb(p, e, 44, 32), GM.blouse, { f: 'p0' }),
      layer('s1', [flat(limb(p, [p[0] + (e[0] - p[0]) * 0.72, p[1] + (e[1] - p[1]) * 0.72], 50, 40), GM.shawl)]),
      layer('t', [flatStrip(`M ${p[0] - 10} ${p[1] + 14} q 10 9 20 0 M ${p[0] - 6} ${p[1] + 40} q 10 9 20 0`, GM.shawlPale, 3.2)], { op: 0.9 }),
    ];
  };
  const fore = (s) => {
    const e = JOINT.elbow(s), h = JOINT.hand(s);
    const c = [h[0] - s * 1, h[1] - 22];
    return [
      piece(limb(e, c, 30, 27), GM.blouse, { f: 'p0' }),
      layer('t', [flat(blob([[c[0] - 16, c[1] - 6], [c[0] + 16, c[1] - 6], [c[0] + 18, c[1] + 4], [c[0] + 9, c[1] + 9], [c[0], c[1] + 4], [c[0] - 9, c[1] + 9], [c[0] - 18, c[1] + 4]], 0.7), GM.lace)]),
      layer('s1', [flat(ellipsePath(h[0], h[1], 17, 18), GM.skin)]),
    ];
  };
  const shin = (s) => {
    const k = JOINT.knee(s), a = JOINT.ankle(s), x = a[0];
    return [
      piece(limb([k[0], k[1] - 6], [x, 846], 22, 19), GM.stocking, { f: 'p0' }),
      // a small round shoe with a strap and a button
      layer('s1', [flat(blob([[x - s * 18, 891], [x - s * 22, 860], [x - s * 6, 842], [x + s * 20, 848], [x + s * 38, 870], [x + s * 32, 892]], 0.85), GM.shoe)]),
      layer('t', [flat(ribbon([[x - s * 16, 856], [x + s * 4, 852], [x + s * 22, 858]], 7, 6), GM.shoeDeep), flat(ellipsePath(x + s * 14, 857, 4), GM.brooch), flat(ribbon([[x - s * 16, 889], [x + s * 10, 891], [x + s * 30, 888]], 4, 4), GM.shoeDeep)]),
    ];
  };
  const thigh = (s) => {
    const hp = JOINT.hipJ(s), k = JOINT.knee(s);
    return [layer('p0', [flat(limb([hp[0], hp[1] - 24], k, 30, 24), GM.stocking)])];
  };
  // embroidery along the hem: little flowers
  const hemFlowers = [196, 236, 278, 322, 364, 404].map((x, i) => {
    const y = 832 + (i === 0 || i === 5 ? -2 : 2);
    return [flat(ellipsePath(x, y, 8), GM.flower), flat(ellipsePath(x, y, 3.2), GM.brooch)];
  });
  return {
    torso: [
      piece(blob([[287, 424], [313, 424], [316, 474], [284, 474]], 0.4), GM.skin, { f: 'p0' }),
      // the long skirt, down to the shoes
      piece(blob([[238, 584], [362, 584], [394, 680], [418, 780], [434, 858], [368, 868], [300, 870], [232, 868], [166, 858], [182, 780], [206, 680]], 0.7), GM.skirt, { f: 'p1' }),
      layer('t', [flat(ribbon([[250, 640], [234, 760], [222, 850]], 6, 9), GM.skirtDeep), flat(ribbon([[350, 640], [366, 760], [378, 850]], 6, 9), GM.skirtDeep), flat(ribbon([[300, 650], [300, 860]], 5, 8), GM.skirtDeep)], { op: 0.45 }),
      layer('t', [flat(ribbon([[170, 836], [234, 848], [300, 850], [366, 848], [430, 836]], 30, 30), GM.skirtDeep)], { op: 0.55 }),
      layer('t', hemFlowers),
      // the blouse
      piece(blob([[254, 456], [346, 456], [370, 520], [366, 596], [234, 596], [230, 520]], 0.7), GM.blouse, { f: 'p2' }),
      layer('s2', [flat(ribbon([[232, 590], [300, 596], [368, 590]], 18, 18), GM.skirtDeep)]),
      // the shawl over the shoulders, its two ends hanging down the front with fringes
      piece(blob([[300, 452], [362, 460], [398, 494], [394, 534], [300, 516], [206, 534], [202, 494], [238, 460]], 0.8), GM.shawl, { f: 'p1' }),
      layer('s1', [
        flat(blob([[248, 470], [292, 520], [286, 640], [244, 646], [232, 560], [226, 500]], 0.7), GM.shawl),
        flat(blob([[352, 470], [374, 500], [368, 560], [356, 646], [314, 640], [308, 520]], 0.7), GM.shawl),
      ]),
      layer('t', [
        ...[[246, 646], [258, 650], [270, 650], [282, 646], [318, 646], [330, 650], [342, 650], [354, 646]].map(([x, y]) => flat(ribbon([[x, y - 6], [x, y + 16]], 5, 4), GM.shawlDeep)),
        flatStrip('M 246 540 q 10 9 20 0 M 252 580 q 10 9 20 0 M 334 540 q 10 9 20 0 M 328 580 q 10 9 20 0 M 230 486 q 10 9 20 0 M 350 486 q 10 9 20 0', GM.shawlPale, 3.2),
      ]),
      // a lace collar and a cameo brooch
      layer('s2', [flat(blob([[300, 486], [262, 462], [244, 476], [254, 494], [276, 500]], 0.8), GM.lace), flat(blob([[300, 486], [338, 462], [356, 476], [346, 494], [324, 500]], 0.8), GM.lace)]),
      layer('s1', [flat(ellipsePath(300, 500, 15, 17), GM.brooch)]),
      layer('t', [flat(ellipsePath(300, 500, 9.5, 11.5), GM.gem), flat(ellipsePath(297, 496, 3), '#fff', { op: 0.8 })]),
    ],
    upperBack: upper(-1), foreBack: fore(-1), upperFront: upper(1), foreFront: fore(1),
    thighBack: thigh(-1), shinBack: shin(-1), thighFront: thigh(1), shinFront: shin(1),
  };
}
// pose: { back: [shoulder, elbow], front: [shoulder, elbow], legBack: [hip, knee], legFront: [hip, knee], glow }, degrees clockwise
export function grannyBody(pose = {}) {
  const { back = [6, 4], front = [-6, -4], legBack = [0, 0], legFront = [0, 0], glow = true } = pose;
  const P = bodyParts();
  const arm = (s, [sh, el], up, fo) => turn(sh, JOINT.shoulder(s), [turn(el, JOINT.elbow(s), fo), ...up]);
  const leg = (s, [hp, kn], th, sh) => turn(hp, JOINT.hipJ(s), [turn(kn, JOINT.knee(s), sh), ...th]);
  return {
    glow: group('glow', glow ? glowParts() : []),
    back: group('arm-back', arm(-1, back, P.upperBack, P.foreBack), `data-pivot="${JOINT.shoulder(-1)}" data-hand="${JOINT.hand(-1)}"`),
    costume: group('costume', [leg(-1, legBack, P.thighBack, P.shinBack), leg(1, legFront, P.thighFront, P.shinFront), ...P.torso]),
    front: group('arm-front', arm(1, front, P.upperFront, P.foreFront), `data-pivot="${JOINT.shoulder(1)}" data-hand="${JOINT.hand(1)}"`),
  };
}

// ---- the sheet entry ---------------------------------------------------------------
const B = (o) => ({ ...BROW, ...o });
export const character = {
  name: '奶奶', skeleton: '人形（头、身体、带手肘的两臂、带膝盖的两腿），身后一圈光晕', neck: JOINT.neck, headCrop: [40, 0, 520, 520],
  layers({ look = -1, mood = {}, pose = {}, shut = false } = {}) {
    const h = grannyHead(look, mood), b = grannyBody(pose);
    return [
      { svg: svg(600, 900, [b.glow, b.back, b.costume]) },
      { svg: svg(600, 900, [group('head', h.head), shut ? group('shut', [h.blink, specs()]) : '']), head: true },
      { svg: svg(600, 900, [b.front]) },
    ];
  },
  moods: [
    ['微笑', {}],
    ['开心', { mood: { mouth: 'grin', brow: B({ dy: -68, tilt: -6, arch: 7 }) } }],
    ['惊讶', { look: 0, mood: { mouth: 'o', look: [0, -0.2], brow: B({ dy: -72, tilt: -6, arch: 9 }) } }],
    ['心疼', { look: 1, mood: { mouth: 'frown', look: [0.5, 0.5], brow: B({ dy: -60, tilt: -13, arch: 1 }) } }],
    ['呼唤', { look: 1, mood: { mouth: 'o', look: [0.9, 0], brow: B({ dy: -68, tilt: -8, arch: 6 }) } }],
    ['眯眼笑', { shut: true, mood: { mouth: 'grin', brow: B({ dy: -66, tilt: -5, arch: 6 }) } }],
  ],
  poses: [
    ['张开双臂', { look: 1, mood: { mouth: 'grin', look: [0.4, 0] }, pose: { front: [-80, -25], back: [80, 25] }, tilt: 4 }],
    ['招手', { look: 1, mood: { mouth: 'smile', look: [0.7, 0] }, pose: { front: [-112, -52], back: [8, 0] }, tilt: 7 }],
    ['抱住孩子', { look: 1, mood: { mouth: 'smile', look: [0.6, 0.5], brow: B({ tilt: -8 }) }, pose: { front: [-74, -40], back: [-56, -46] }, tilt: 12 }],
    ['牵起小手', { look: 1, mood: { mouth: 'grin', look: [0.6, 0.6], brow: B({ dy: -68, tilt: -6, arch: 7 }) }, pose: { front: [-34, -8], back: [10, 6], legFront: [-6, 2] }, tilt: 9 }],
  ],
  palette: [['肤色', GM.skin], ['银白发', GM.hair], ['发影', GM.hairShade], ['瞳色', GM.iris], ['金丝眼镜', GM.specs], ['薰衣草披肩', GM.shawl], ['奶白衬衫', GM.blouse], ['鼠尾草长裙', GM.skirt], ['小花刺绣', GM.flower], ['鞋子棕', GM.shoe], ['光晕', GM.glowWarm]],
};

// ---- the rig: every moving part as its own drawing, bottom to top ---------------------
// Extra parts beyond the unified names:
//   glow   the soft halo behind her, first in the list (parent torso). Fade it in and out with the
//          part's opacity for the vision, or let it pulse.
//   specs  her spectacles, on the head above the eyes and lids (always shown)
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
  const h = grannyHead(0, { mouth: 'none', brow: null, pupil: 0.001 }); // the head without the features that move
  const parts = [
    { id: 'glow', parent: 'torso', pivot: JOINT.hip, body: glowParts() },
    { id: 'foreBack', parent: 'upperBack', pivot: JOINT.elbow(-1), body: P.foreBack },
    { id: 'upperBack', parent: 'torso', pivot: JOINT.shoulder(-1), body: P.upperBack },
    { id: 'shinBack', parent: 'thighBack', pivot: JOINT.knee(-1), body: P.shinBack },
    { id: 'thighBack', parent: 'torso', pivot: JOINT.hipJ(-1), body: P.thighBack },
    { id: 'shinFront', parent: 'thighFront', pivot: JOINT.knee(1), body: P.shinFront },
    { id: 'thighFront', parent: 'torso', pivot: JOINT.hipJ(1), body: P.thighFront },
    { id: 'torso', parent: null, pivot: JOINT.hip, body: P.torso },
    { id: 'head', parent: 'torso', pivot: JOINT.neck, body: h.head.slice(0, -1) },
    { id: 'pupils', parent: 'head', pivot: [cx, cy], slide: [eye[0] - pupil - 1, eye[1] - pupil - 1],
      body: eyes.map(([ex, ey]) => flat(ellipsePath(ex, ey, pupil, pupil * 1.06), GM.iris) + flat(ellipsePath(ex - pupil * 0.34, ey - pupil * 0.38, pupil * 0.3), '#fff', { op: 0.92 })) },
    { id: 'lids', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'shut', body: [h.blink] },
    { id: 'specs', parent: 'head', pivot: [cx, cy], body: [specs()] },
    { id: 'browL', parent: 'head', pivot: [cx - gap, cy + BROW.dy], body: [layer('t', [brow(-1)])] },
    { id: 'browR', parent: 'head', pivot: [cx + gap, cy + BROW.dy], body: [layer('t', [brow(1)])] },
    ...Object.entries(mouths).map(([name, body]) => ({ id: `mouth-${name}`, parent: 'head', pivot: [cx, my], show: 'mouth', when: name, body: [body] })),
    { id: 'foreFront', parent: 'upperFront', pivot: JOINT.elbow(1), body: P.foreFront },
    { id: 'upperFront', parent: 'torso', pivot: JOINT.shoulder(1), body: P.upperFront },
  ];
  // feet: where the soles touch the ground
  return { name: 'grandmother', size: [600, 900], root: 'torso', feet: [300, 892], parts: parts.map((p) => ({ ...p, svg: one(p.body), body: undefined })) };
}
