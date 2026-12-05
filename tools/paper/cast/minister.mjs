// The old minister (老大臣) of The Emperor's New Clothes. Same family face; his own silhouette:
// a tall green stovepipe hat, white fluffy side hair and mutton-chop whiskers, big drooping white
// brows, round gold spectacles, a white ruff, a long slate-blue coat with a gold chain of office,
// grey hose and black buckled shoes. Honest, anxious, very proper.
// Skeleton "humanoid", the same part names and joints as prince.mjs; arms 15% longer (trial).
// Extra parts: 'glasses' (over the eyes, parent head) and the prop 'scroll' (show: 'prop', when: 'scroll').
import { C, blob, rrect, ellipsePath, piece, flat, flatStrip, layer, ribbon, group, svg } from '../kit.mjs';
import { face } from '../cast.mjs';

export const MI = {
  skin: '#f0cfb2', iris: '#3a3440', white: '#f4f1ea', whiteDeep: '#cfc8bb',
  hat: C.inkSoft, hatDeep: C.ink, band: C.plum,
  coat: C.slate, coatDeep: C.slateDeep, ruff: C.white, ruffLine: '#d9d2c4',
  chain: C.gold, medal: C.goldPale, hose: C.grey, shoe: C.ink, buckle: C.goldPale,
  rim: '#b98a3a', paper: C.cream, ribbon: C.red,
};
const turn = (deg, at, body) => `<g${deg ? ` transform="rotate(${deg} ${at[0]} ${at[1]})"` : ''}>${Array.isArray(body) ? body.join('') : body}</g>`;

// ---- head ---------------------------------------------------------------------------
const FACE = { cx: 300, cy: 324, gap: 84, eye: [34, 38], pupil: 24 };
const BROW = { dy: -60, len: 34, tilt: -9, w: 13, color: '#e6e0d4', arch: 4 };
const ring = (cx, cy, rx, ry, w) => `${ellipsePath(cx, cy, rx, ry)} ${ellipsePath(cx, cy, rx - w, ry - w)}`;
function glasses() {
  const { cx, cy, gap } = FACE;
  return [
    layer('t', [
      flat(ring(cx - gap, cy, 47, 47, 6), MI.rim, { rule: 'evenodd' }), flat(ring(cx + gap, cy, 47, 47, 6), MI.rim, { rule: 'evenodd' }),
      flat(ribbon([[cx - 40, cy - 8], [cx, cy - 16], [cx + 40, cy - 8]], 6), MI.rim),
    ]),
    layer('t', [flat(ribbon([[cx - gap - 30, cy - 22], [cx - gap - 18, cy - 34]], 5, 3), '#fff'), flat(ribbon([[cx + gap - 30, cy - 22], [cx + gap - 18, cy - 34]], 5, 3), '#fff')], { op: 0.7 }),
  ];
}
export function ministerHead(look = -1, mood = {}) {
  const f = face({ ...FACE, look: [look * 0.7, 0.08], iris: MI.iris, skin: MI.skin, lidColor: MI.skin, nose: false, mouth: 'smile', my: 70, lid: 0.12,
    brow: BROW, cheek: { dx: 112, dy: 56, r: 22, color: C.blush, op: 0.55 }, ...mood });
  // small curly fluffs at the temples, and a round white beard under the mouth
  const fluff = (s) => blob([[300 + s * 150, 214], [300 + s * 184, 206], [300 + s * 200, 236], [300 + s * 192, 268], [300 + s * 170, 280], [300 + s * 150, 262], [300 + s * 140, 236]], 0.9);
  const beard = blob([[176, 392], [214, 412], [262, 420], [300, 414], [338, 420], [386, 412], [424, 392], [428, 424], [400, 452], [350, 470], [300, 478], [250, 470], [200, 452], [172, 424]], 0.9);
  const head = [
    layer('s1', [flat(ellipsePath(128, 330, 21, 27), MI.skin), flat(ellipsePath(472, 330, 21, 27), MI.skin)]),
    piece(blob([[300, 96], [398, 110], [458, 166], [478, 260], [474, 336], [458, 392], [410, 432], [300, 448], [190, 432], [142, 392], [126, 336], [122, 260], [142, 166], [202, 110]]), MI.skin, { f: 'p1' }),
    // white fluffy hair at the sides running into mutton-chop whiskers
    layer('p2', [flat(fluff(-1), MI.white), flat(fluff(1), MI.white)]),
    piece(beard, MI.white, { f: 'p3' }),
    layer('t', [flat(ribbon([[246, 436], [264, 452], [286, 464]], 4, 2), MI.whiteDeep), flat(ribbon([[354, 436], [336, 452], [314, 464]], 4, 2), MI.whiteDeep), flat(ribbon([[300, 436], [300, 470]], 4, 2), MI.whiteDeep)], { op: 0.8 }),
    // tall stovepipe hat
    layer('p0', [flat(rrect(206, 6, 188, 148, 22), MI.hat)], { rot: 3, at: [300, 150] }),
    layer('s2', [flat(rrect(206, 112, 188, 26, 6), MI.band)], { rot: 3, at: [300, 150] }),
    layer('s1', [flat(blob([[150, 160], [176, 140], [300, 134], [424, 140], [450, 160], [424, 176], [300, 172], [176, 176]], 0.8), MI.hatDeep)], { rot: 3, at: [300, 150] }),
    ...f.open,
  ];
  return { head, blink: f.blink, glasses: glasses() };
}

// ---- body ---------------------------------------------------------------------------
export const JOINT = {
  neck: [300, 450], hip: [300, 640],
  shoulder: (s) => [300 + s * 54, 484], elbow: (s) => [300 + s * 72, 574], hand: (s) => [300 + s * 84, 664],
  hipJ: (s) => [300 + s * 22, 646], knee: (s) => [300 + s * 23, 745], ankle: (s) => [300 + s * 24, 845],
};
// a rolled scroll, held at the hand (drawn upright around the hand point)
function scroll(h) {
  return [
    layer('s1', [flat(rrect(h[0] - 46, h[1] - 30, 92, 22, 10), MI.paper), flat(ellipsePath(h[0] - 46, h[1] - 19, 9, 13), MI.paper), flat(ellipsePath(h[0] + 46, h[1] - 19, 9, 13), MI.paper)]),
    layer('t', [flat(ellipsePath(h[0] - 46, h[1] - 19, 4, 7), MI.ruffLine), flat(ellipsePath(h[0] + 46, h[1] - 19, 4, 7), MI.ruffLine), flat(rrect(h[0] - 5, h[1] - 32, 10, 26, 3), MI.ribbon)]),
  ];
}
export function bodyParts() {
  const upper = (s) => {
    const p = JOINT.shoulder(s), e = JOINT.elbow(s);
    return [layer('p0', [flat(ribbon([p, [p[0] + s * 8, p[1] + 40], e], 40, 28), MI.coat), flat(ellipsePath(p[0], p[1], 23), MI.coat), flat(ellipsePath(e[0], e[1], 14), MI.coat)])];
  };
  const fore = (s) => {
    const e = JOINT.elbow(s), h = JOINT.hand(s);
    return [
      piece(ribbon([[e[0], e[1] - 2], [h[0], h[1] - 22]], 27, 30), MI.coat, { f: 'p0' }),
      layer('s1', [flat(ellipsePath(h[0], h[1], 17, 18), MI.skin)]),
      layer('t', [flat(ellipsePath(h[0], h[1] - 21, 18, 8), MI.ruff)]),
    ];
  };
  const shin = (s) => {
    const k = JOINT.knee(s), a = JOINT.ankle(s);
    return [
      piece(ribbon([[k[0], k[1] - 6], [a[0], 852]], 22, 19), MI.hose, { f: 'p0' }),
      layer('s1', [flat(blob([[a[0] - s * 22, 889], [a[0] - s * 24, 852], [a[0] - s * 2, 836], [a[0] + s * 26, 848], [a[0] + s * 46, 874], [a[0] + s * 38, 890]], 0.85), MI.shoe)]),
      layer('t', [flat(rrect(a[0] + s * 8 - 9, 846, 18, 14, 3), MI.buckle)]),
    ];
  };
  const thigh = (s) => {
    const hp = JOINT.hipJ(s), k = JOINT.knee(s);
    return [layer('p0', [flat(ribbon([[hp[0], hp[1] - 20], hp, k], 30, 24), MI.hose), flat(ellipsePath(k[0], k[1] + 2, 12.5, 12), MI.hose)])];
  };
  return {
    torso: [
      piece(blob([[286, 424], [314, 424], [317, 474], [283, 474]], 0.4), MI.skin, { f: 'p0' }),
      // long coat to below the knee, buttoned, a little stooped at the shoulders
      piece(blob([[254, 464], [346, 464], [362, 520], [356, 620], [372, 760], [300, 772], [228, 760], [244, 620], [238, 520]], 0.6), MI.coat, { f: 'p1' }),
      layer('t', [flat(ribbon([[300, 500], [300, 768]], 6), MI.coatDeep), ...[540, 580, 620, 660, 700].map((y) => flat(ellipsePath(312, y, 6), C.goldPale)), flat(ribbon([[232, 752], [300, 764], [368, 752]], 8), MI.coatDeep)]),
      // chain of office
      layer('s2', [flat(ribbon([[250, 478], [262, 536], [300, 560], [338, 536], [350, 478]], 9), MI.chain)]),
      layer('t', [flat(ellipsePath(300, 576, 20), MI.medal), flat(ellipsePath(300, 576, 11), MI.chain)]),
      // white ruff, a ring of round frills
      layer('s1', [flat(blob(Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * Math.PI * 2, r = i % 2 ? 46 : 54; return [300 + Math.cos(a) * r * 1.25, 466 + Math.sin(a) * r * 0.42]; }), 0.9), MI.ruff)]),
      layer('t', Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2 + 0.3; return flat(ribbon([[300 + Math.cos(a) * 30, 466 + Math.sin(a) * 10], [300 + Math.cos(a) * 62, 466 + Math.sin(a) * 21]], 2.5, 1.5), MI.ruffLine); })),
    ],
    upperBack: upper(-1), foreBack: fore(-1), upperFront: upper(1), foreFront: fore(1),
    thighBack: thigh(-1), shinBack: shin(-1), thighFront: thigh(1), shinFront: shin(1),
    scroll: scroll(JOINT.hand(1)),
  };
}
export function ministerBody(pose = {}) {
  const { back = [6, 0], front = [-6, 0], legBack = [0, 0], legFront = [0, 0], scroll: withScroll = false } = pose;
  const P = bodyParts();
  // the scroll stays level: it is turned back by the arm's own angles
  const held = withScroll ? [turn(-(front[0] + front[1]), JOINT.hand(1), P.scroll)] : [];
  const arm = (s, [sh, el], up, fo) => turn(sh, JOINT.shoulder(s), [turn(el, JOINT.elbow(s), [...fo, ...(s > 0 ? held : [])]), ...up]);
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
  name: '老大臣', skeleton: '人形（头、眼镜、身体、带手肘的两臂、带膝盖的两腿）· 道具：卷轴', neck: JOINT.neck, headCrop: [50, 0, 500, 480],
  layers({ look = -1, mood = {}, pose = {}, shut = false } = {}) {
    const h = ministerHead(look, mood), b = ministerBody(pose);
    return [
      { svg: svg(600, 900, [b.back, b.costume]) },
      { svg: svg(600, 900, [group('head', h.head), shut ? group('shut', h.blink) : '', group('glasses', h.glasses)]), head: true },
      { svg: svg(600, 900, [b.front]) },
    ];
  },
  moods: [
    ['平常', {}],
    ['假装称赞', { look: 0, mood: { mouth: 'grin', lid: 0.3, look: [0, -0.2], brow: B({ dy: -66, tilt: -6, arch: 7 }) } }],
    ['眯眼细看', { look: 1, mood: { mouth: 'frown', lid: 0.5, look: [0.6, 0.3], brow: B({ dy: -52, tilt: 6, arch: 1 }) } }],
    ['吓一跳', { look: 0, mood: { mouth: 'o', lid: 0, look: [0, -0.1], brow: B({ dy: -72, tilt: -4, arch: 9 }) } }],
    ['发愁', { look: -1, mood: { mouth: 'frown', lid: 0.2, look: [-0.5, 0.6], brow: B({ dy: -58, tilt: -16, arch: 0 }) } }],
    ['闭眼', { shut: true }],
  ],
  poses: [
    ['扶眼镜细看', { look: 1, mood: { mouth: 'frown', lid: 0.45, look: [0.6, 0.4] }, pose: { front: [-126, -64], back: [10, 0] }, tilt: 6 }],
    ['假装称赞', { look: 0, mood: { mouth: 'grin', lid: 0.3, look: [0, -0.2] }, pose: { front: [-66, -36], back: [66, 36] }, tilt: -3 }],
    ['宣读', { look: 1, mood: { mouth: 'o', look: [0.3, 0.7] }, pose: { front: [-33, 118], back: [30, -112], scroll: true }, tilt: 4 }],
    ['吓一跳', { look: 0, mood: { mouth: 'o', lid: 0, brow: B({ dy: -72, tilt: -4, arch: 9 }) }, pose: { front: [-120, -30], back: [120, 30], legFront: [-18, 20] } }],
  ],
  palette: [['肤色', MI.skin], ['银白须发', MI.white], ['高帽炭黑', MI.hat], ['帽带紫', MI.band], ['石板蓝外套', MI.coat], ['领圈白', MI.ruff], ['金链', MI.chain], ['眼镜框', MI.rim], ['灰袜', MI.hose], ['黑鞋', MI.shoe]],
};

// ---- the rig ------------------------------------------------------------------------
// 'glasses' sits over the pupils and lids. 'scroll' is a prop on the front hand (show: 'prop',
// when: 'scroll', upright: true): drawn level in the rest pose, the player keeps it level.
export function rig() {
  const P = bodyParts();
  const { cx, cy, gap, eye, pupil } = FACE;
  const one = (body) => svg(600, 900, body);
  const eyes = [-1, 1].map((s) => [cx + s * gap, cy, s]);
  const brow = (s) => { const ex = cx + s * gap, y = cy + BROW.dy; return flat(ribbon([[ex - s * 19, y - 9], [ex, y - 6], [ex + s * 19, y + 6]], BROW.w, 6.5), '#e6e0d4'); };
  const my = cy + 70;
  const mouths = {
    smile: flat(`M ${cx - 17} ${my - 4} Q ${cx} ${my + 16} ${cx + 17} ${my - 4} Q ${cx} ${my + 4} ${cx - 17} ${my - 4} Z`, C.lip),
    grin: flat(`M ${cx - 26} ${my - 8} Q ${cx} ${my + 30} ${cx + 26} ${my - 8} Q ${cx} ${my - 1} ${cx - 26} ${my - 8} Z`, C.lip) + flat(`M ${cx - 20} ${my - 4} Q ${cx} ${my + 2} ${cx + 20} ${my - 4} Q ${cx} ${my + 9} ${cx - 20} ${my - 4} Z`, '#fff'),
    o: flat(ellipsePath(cx, my + 2, 9, 12), C.lip),
    frown: flat(`M ${cx - 16} ${my + 6} Q ${cx} ${my - 10} ${cx + 16} ${my + 6} Q ${cx} ${my - 2} ${cx - 16} ${my + 6} Z`, C.lip),
  };
  const h = ministerHead(0, { mouth: 'none', brow: null, pupil: 0.001, lid: 0 });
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
      body: eyes.map(([ex, ey]) => flat(ellipsePath(ex, ey, pupil, pupil * 1.06), MI.iris) + flat(ellipsePath(ex - pupil * 0.34, ey - pupil * 0.38, pupil * 0.3), '#fff', { op: 0.92 })) },
    { id: 'lids', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'shut', body: [h.blink] },
    { id: 'glasses', parent: 'head', pivot: [cx, cy], body: h.glasses },
    { id: 'browL', parent: 'head', pivot: [cx - gap, cy + BROW.dy], body: [layer('t', [brow(-1)])] },
    { id: 'browR', parent: 'head', pivot: [cx + gap, cy + BROW.dy], body: [layer('t', [brow(1)])] },
    ...Object.entries(mouths).map(([name, body]) => ({ id: `mouth-${name}`, parent: 'head', pivot: [cx, my], show: 'mouth', when: name, body: [body] })),
    { id: 'foreFront', parent: 'upperFront', pivot: JOINT.elbow(1), body: P.foreFront },
    { id: 'scroll', parent: 'foreFront', pivot: JOINT.hand(1), show: 'prop', when: 'scroll', upright: true, body: P.scroll },
    { id: 'upperFront', parent: 'torso', pivot: JOINT.shoulder(1), body: P.upperFront },
  ];
  return { name: 'minister', size: [600, 900], root: 'torso', feet: [300, 890], parts: parts.map((p) => ({ ...p, svg: one(p.body), body: undefined })) };
}
