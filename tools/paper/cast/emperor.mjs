// The Emperor (皇帝) of The Emperor's New Clothes. Same family face as the prince and the mermaid;
// his own silhouette: a round bald head under a big crown, curly side tufts, an upturned moustache,
// a round belly, a plum cape with ermine trim. Two outfits share one skeleton:
//   'robe'    brick-red tunic, gold belt, ermine collar, plum cape, gold curled slippers
//   'undies'  a white vest, polka-dot boxer shorts, red knee socks with garters, the same slippers
//             and, of course, the crown
// Skeleton "humanoid" + a cape behind the body. Arms are 15% longer than the prince's (trial).
import { C, blob, rrect, ellipsePath, piece, flat, flatStrip, layer, ribbon, group, svg } from '../kit.mjs';
import { face } from '../cast.mjs';

export const EM = {
  skin: C.skin, skinDeep: C.skinDeep, hair: '#8a5a3c', hairDeep: '#5c3a26', iris: '#3b2a22',
  tunic: '#c2473a', tunicDeep: '#963226', cape: C.plum, capeDeep: C.plumDeep, ermine: C.white, fleck: C.ink,
  gold: C.gold, goldPale: C.goldPale, goldDeep: '#b9862e', gem: C.teal, gem2: C.coral, velvet: C.redDeep,
  hose: C.cream, slipper: C.mustard, slipperDeep: '#b9862e',
  vest: C.white, vestLine: '#e3d8c6', boxers: '#e07a68', dot: C.white, sock: C.red, sockDeep: C.redDeep,
};
const turn = (deg, at, body) => `<g${deg ? ` transform="rotate(${deg} ${at[0]} ${at[1]})"` : ''}>${Array.isArray(body) ? body.join('') : body}</g>`;
// ermine: white fur with little black tails, along a band
const flecks = (pts) => pts.map(([x, y]) => flat(ribbon([[x, y - 5], [x + 1, y + 5]], 5, 2.5), EM.fleck));

// ---- head ---------------------------------------------------------------------------
const FACE = { cx: 300, cy: 324, gap: 84, eye: [34, 38], pupil: 24 };
const BROW = { dy: -58, len: 30, tilt: -2, w: 9, color: EM.hairDeep, arch: 5 };
export function emperorHead(look = -1, mood = {}) {
  const f = face({ ...FACE, look: [look * 0.7, 0.08], iris: EM.iris, skin: EM.skin, lidColor: EM.skin, nose: false, mouth: 'smile', my: 78,
    brow: BROW, cheek: { dx: 120, dy: 54, r: 30, color: C.blush, op: 0.78 }, ...mood });
  const moustache = (s) => flat(ribbon([[300, 378], [300 - s * 24, 387], [300 - s * 46, 382], [300 - s * 58, 368], [300 - s * 50, 356], [300 - s * 40, 362]], 17, 6), EM.hair);
  const tuft = (s) => blob([[300 + s * 150, 210], [300 + s * 186, 200], [300 + s * 200, 236], [300 + s * 192, 272], [300 + s * 204, 304], [300 + s * 186, 340], [300 + s * 158, 336], [300 + s * 150, 290], [300 + s * 142, 250]], 0.9);
  const head = [
    // ears, then one round head: the bald dome is the top of the face
    layer('s1', [flat(ellipsePath(128, 332, 22, 28), EM.skin), flat(ellipsePath(472, 332, 22, 28), EM.skin)]),
    piece(blob([[300, 74], [402, 88], [462, 150], [482, 250], [480, 330], [468, 388], [420, 436], [300, 450], [180, 436], [132, 388], [120, 330], [118, 250], [138, 150], [198, 88]]), EM.skin, { f: 'p1' }),
    layer('t', [flat(ellipsePath(234, 150, 26, 14), '#fbe3cb')], { op: 0.8, rot: -24, at: [234, 150] }),
    // curly side tufts over the ears
    layer('p2', [flat(tuft(-1), EM.hair), flat(tuft(1), EM.hair)]),
    layer('t', [-1, 1].map((s) => flat(ribbon([[300 + s * 170, 236], [300 + s * 186, 252], [300 + s * 172, 270]], 6, 3), EM.hairDeep)), { op: 0.7 }),
    // the crown: red velvet cap, gold band and five points with pearls
    layer('p3', [flat(blob([[208, 112], [222, 56], [262, 30], [300, 24], [338, 30], [378, 56], [392, 112]], 0.8), EM.velvet)]),
    layer('s1', [flat(blob([[196, 136], [190, 66], [228, 96], [248, 44], [276, 90], [300, 32], [324, 90], [352, 44], [372, 96], [410, 66], [404, 136], [300, 146]], 0.3), EM.gold)]),
    layer('t', [
      flat(rrect(194, 118, 212, 26, 10), EM.goldDeep),
      flat(ellipsePath(300, 131, 11, 10), EM.gem2), flat(ellipsePath(250, 131, 8), EM.gem), flat(ellipsePath(350, 131, 8), EM.gem),
      ...[[190, 62], [248, 40], [300, 28], [352, 40], [410, 62]].map(([x, y]) => flat(ellipsePath(x, y, 9), EM.goldPale)),
    ]),
    ...f.open,
    // the moustache, over the face but above the mouth
    layer('s2', [moustache(-1), moustache(1)]),
  ];
  return { head, blink: f.blink };
}

// ---- body ---------------------------------------------------------------------------
export const JOINT = {
  neck: [300, 450], hip: [300, 640],
  shoulder: (s) => [300 + s * 54, 484], elbow: (s) => [300 + s * 72, 574], hand: (s) => [300 + s * 84, 664],
  hipJ: (s) => [300 + s * 26, 646], knee: (s) => [300 + s * 27, 745], ankle: (s) => [300 + s * 28, 845],
};
export const OUTFITS = ['robe', 'undies'];
export function bodyParts(outfit = 'robe') {
  const robe = outfit === 'robe';
  const upper = (s) => {
    const p = JOINT.shoulder(s), e = JOINT.elbow(s);
    if (!robe) return [layer('p0', [flat(ribbon([p, e], 28, 24), EM.skin), flat(ellipsePath(p[0], p[1], 17), EM.skin), flat(ellipsePath(e[0], e[1], 12), EM.skin)])];
    return [
      layer('p0', [flat(ribbon([p, [p[0] + s * 8, p[1] + 44], e], 44, 32), EM.tunic), flat(ellipsePath(p[0], p[1], 25), EM.tunic), flat(ellipsePath(e[0], e[1], 15.5), EM.tunic)]),
      layer('t', [flat(ribbon([[p[0] - s * 4, p[1] + 30], [e[0] - s * 1, e[1] - 10]], 5), EM.gold)], { op: 0.8 }),
    ];
  };
  const fore = (s) => {
    const e = JOINT.elbow(s), h = JOINT.hand(s);
    if (!robe) return [piece(ribbon([[e[0], e[1] - 2], [h[0], h[1] - 12]], 23, 20), EM.skin, { f: 'p0' }), layer('s1', [flat(ellipsePath(h[0], h[1], 18, 19), EM.skin)])];
    return [
      piece(ribbon([[e[0], e[1] - 2], [h[0], h[1] - 26]], 29, 40), EM.tunic, { f: 'p0' }),
      layer('s1', [flat(ellipsePath(h[0], h[1], 18, 19), EM.skin)]),
      layer('s2', [flat(ellipsePath(h[0], h[1] - 24, 24, 11), EM.ermine)]),
      layer('t', flecks([[h[0] - 12, h[1] - 25], [h[0] + 2, h[1] - 22], [h[0] + 14, h[1] - 26]])),
    ];
  };
  const slipper = (s) => {
    const a = JOINT.ankle(s);
    return [
      layer('s1', [flat(blob([[a[0] - s * 22, 889], [a[0] - s * 24, 852], [a[0] - s * 2, 838], [a[0] + s * 30, 852], [a[0] + s * 48, 864], [a[0] + s * 62, 846], [a[0] + s * 66, 868], [a[0] + s * 46, 890]], 0.8), EM.slipper)]),
      layer('t', [flat(ellipsePath(a[0] + s * 62, 846, 8), EM.gold), flat(ribbon([[a[0] - s * 20, 886], [a[0] + s * 20, 889], [a[0] + s * 48, 886]], 5), EM.slipperDeep)]),
    ];
  };
  const shin = (s) => {
    const k = JOINT.knee(s), a = JOINT.ankle(s);
    if (!robe) return [
      piece(ribbon([[k[0], k[1] - 6], [a[0], 850]], 25, 22), EM.skin, { f: 'p0' }),
      layer('s2', [flat(ribbon([[k[0], k[1] + 34], [a[0], 856]], 27, 25), EM.sock)]),
      layer('t', [flat(rrect(k[0] - 16, k[1] + 26, 32, 12, 5), EM.sockDeep), flat(ellipsePath(k[0] + s * 10, k[1] + 32, 6), EM.gold)]),
      ...slipper(s),
    ];
    return [piece(ribbon([[k[0], k[1] - 6], [a[0], 850]], 26, 23), EM.hose, { f: 'p0' }), ...slipper(s)];
  };
  const thigh = (s) => {
    const hp = JOINT.hipJ(s), k = JOINT.knee(s);
    const c = robe ? EM.hose : EM.skin;
    return [layer('p0', [flat(ribbon([[hp[0], hp[1] - 20], hp, k], 38, 30), c), flat(ellipsePath(k[0], k[1] + 2, 15.5, 14), c)])];
  };
  const torsoRobe = [
    // round belly in a brick-red tunic
    piece(blob([[252, 462], [348, 462], [374, 510], [394, 580], [390, 650], [372, 702], [300, 714], [228, 702], [210, 650], [206, 580], [226, 510]], 0.7), EM.tunic, { f: 'p1' }),
    layer('t', [
      flat(ribbon([[214, 694], [260, 708], [300, 712], [340, 708], [386, 694]], 10), EM.gold),
      ...[528, 560].map((y) => flat(ellipsePath(300, y, 7), EM.gold)),
      flat(ribbon([[300, 618], [300, 708]], 6), EM.tunicDeep),
    ]),
    layer('s2', [flat(ribbon([[210, 592], [256, 606], [300, 610], [344, 606], [390, 592]], 24), EM.gold)]),
    layer('t', [flat(rrect(282, 594, 36, 30, 8), EM.goldDeep), flat(ellipsePath(300, 609, 8), EM.gem2)]),
    // ermine collar
    layer('s1', [flat(blob([[228, 478], [262, 460], [300, 456], [338, 460], [372, 478], [384, 504], [344, 516], [300, 504], [256, 516], [216, 504]], 0.85), EM.ermine)]),
    layer('t', flecks([[240, 494], [270, 482], [300, 490], [330, 482], [360, 494], [252, 508], [348, 508]])),
  ];
  const torsoUndies = [
    // a vest that does not quite reach, and polka-dot shorts
    piece(blob([[226, 600], [374, 600], [390, 650], [378, 706], [300, 714], [222, 706], [210, 650]], 0.7), EM.boxers, { f: 'p2' }),
    layer('t', [[238, 640], [268, 668], [300, 636], [332, 668], [362, 640], [252, 694], [300, 690], [348, 694], [282, 618], [320, 618]].map(([x, y]) => flat(ellipsePath(x, y, 6.5), EM.dot))),
    layer('t', [flat(ribbon([[300, 652], [300, 712]], 5), '#c25c4c')], { op: 0.7 }),
    piece(blob([[262, 462], [338, 462], [356, 484], [388, 560], [392, 600], [376, 624], [300, 632], [224, 624], [208, 600], [212, 560], [244, 484]], 0.7), EM.vest, { f: 'p1' }),
    layer('t', [278, 300, 322].map((x) => flat(ribbon([[x, 500], [x + (x - 300) * 0.25, 620]], 3), EM.vestLine))),
    // the neckline of the vest
    layer('t', [flat(blob([[270, 462], [330, 462], [318, 486], [300, 492], [282, 486]], 0.8), EM.skin)]),
  ];
  return {
    cape: robe ? [
      piece(blob([[238, 470], [362, 470], [418, 560], [452, 700], [478, 874], [300, 888], [122, 874], [148, 700], [182, 560]], 0.6), EM.cape, { f: 'p0' }),
      layer('t', [flat(ribbon([[220, 560], [196, 700], [176, 860]], 8, 5), EM.capeDeep), flat(ribbon([[380, 560], [404, 700], [424, 860]], 8, 5), EM.capeDeep)], { op: 0.6 }),
      layer('s2', [flat(ribbon([[128, 862], [214, 876], [300, 880], [386, 876], [472, 862]], 24), EM.ermine)]),
      layer('t', flecks([[150, 866], [196, 874], [244, 878], [300, 880], [356, 878], [404, 874], [450, 866]])),
    ] : [],
    torso: [piece(blob([[284, 424], [316, 424], [320, 474], [280, 474]], 0.4), EM.skin, { f: 'p0' }), ...(robe ? torsoRobe : torsoUndies)],
    upperBack: upper(-1), foreBack: fore(-1), upperFront: upper(1), foreFront: fore(1),
    thighBack: thigh(-1), shinBack: shin(-1), thighFront: thigh(1), shinFront: shin(1),
  };
}
// pose: { outfit, back: [shoulder, elbow], front: [...], legBack: [hip, knee], legFront: [...] }, degrees clockwise
export function emperorBody(pose = {}) {
  const { outfit = 'robe', back = [6, 0], front = [-6, 0], legBack = [0, 0], legFront = [0, 0] } = pose;
  const P = bodyParts(outfit);
  const arm = (s, [sh, el], up, fo) => turn(sh, JOINT.shoulder(s), [turn(el, JOINT.elbow(s), fo), ...up]);
  const leg = (s, [hp, kn], th, sh) => turn(hp, JOINT.hipJ(s), [turn(kn, JOINT.knee(s), sh), ...th]);
  return {
    back: group('arm-back', [...P.cape, arm(-1, back, P.upperBack, P.foreBack)], `data-pivot="${JOINT.shoulder(-1)}" data-hand="${JOINT.hand(-1)}"`),
    costume: group('costume', [leg(-1, legBack, P.thighBack, P.shinBack), leg(1, legFront, P.thighFront, P.shinFront), ...P.torso]),
    front: group('arm-front', arm(1, front, P.upperFront, P.foreFront), `data-pivot="${JOINT.shoulder(1)}" data-hand="${JOINT.hand(1)}"`),
  };
}

// ---- the sheet entry ---------------------------------------------------------------
const B = (o) => ({ ...BROW, ...o });
export const character = {
  name: '皇帝', skeleton: '人形（头、披风、身体、带手肘的两臂、带膝盖的两腿）· 两套衣服：华服 / 内衣裤', neck: JOINT.neck, headCrop: [50, 0, 500, 480],
  layers({ look = -1, mood = {}, pose = {}, shut = false } = {}) {
    const h = emperorHead(look, mood), b = emperorBody(pose);
    return [
      { svg: svg(600, 900, [b.back, b.costume]) },
      { svg: svg(600, 900, [group('head', h.head), shut ? group('shut', h.blink) : '']), head: true },
      { svg: svg(600, 900, [b.front]) },
    ];
  },
  moods: [
    ['平常', { mood: { mouth: 'smile' } }],
    ['得意', { look: 0, mood: { mouth: 'grin', lid: 0.34, look: [0, -0.3], brow: B({ dy: -66, tilt: -8, arch: 8 }) } }],
    ['惊讶', { look: 0, mood: { mouth: 'o', look: [0, -0.2], brow: B({ dy: -72, tilt: -8, arch: 9 }) } }],
    ['生气', { look: 1, mood: { mouth: 'frown', brow: B({ dy: -48, tilt: 12, arch: 1 }) } }],
    ['难为情', { look: -1, mood: { mouth: 'frown', look: [-0.7, 0.6], cheek: { dx: 120, dy: 54, r: 38, color: C.blush, op: 1 }, brow: B({ dy: -56, tilt: -12, arch: 0 }) } }],
    ['陶醉', { shut: true, mood: { mouth: 'grin' } }],
  ],
  poses: [
    ['炫耀新衣', { look: 0, mood: { mouth: 'grin', lid: 0.3, look: [0, -0.3] }, pose: { front: [-74, -20], back: [74, 20] }, tilt: -3 }],
    ['叉腰照镜子', { look: 1, mood: { mouth: 'smile', lid: 0.3 }, pose: { front: [-40, 84], back: [40, -84] }, tilt: 5 }],
    ['光着游行', { look: 1, mood: { mouth: 'grin', lid: 0.32, look: [0.6, -0.3] }, pose: { outfit: 'undies', front: [-30, -10], back: [26, 10], legFront: [-28, 24], legBack: [6, 0] }, tilt: -4 }],
    ['发现没穿衣服', { look: 0, mood: { mouth: 'o', look: [0, 0.8], cheek: { dx: 120, dy: 54, r: 38, color: C.blush, op: 1 }, brow: B({ dy: -72, tilt: -10, arch: 8 }) }, pose: { outfit: 'undies', front: [12, 104], back: [-12, -104], legFront: [-6, 10], legBack: [6, -10] } }],
  ],
  palette: [['肤色', EM.skin], ['棕色卷发', EM.hair], ['砖红外衣', EM.tunic], ['紫披风', EM.cape], ['貂皮白', EM.ermine], ['王冠金', EM.gold], ['丝绒红', EM.velvet], ['内衣白', EM.vest], ['波点短裤', EM.boxers], ['红袜子', EM.sock]],
};

// ---- the rig ------------------------------------------------------------------------
// rig({ outfit: 'robe' | 'undies' }) — both outfits have the same part ids and pivots, so a pose
// made for one plays on the other. Load both and swap puppets at the moment he is "undressed".
// In 'undies' the cape part is empty.
export function rig({ outfit = 'robe' } = {}) {
  const P = bodyParts(outfit);
  const { cx, cy, gap, eye, pupil } = FACE;
  const one = (body) => svg(600, 900, body);
  const eyes = [-1, 1].map((s) => [cx + s * gap, cy, s]);
  const brow = (s) => { const ex = cx + s * gap, y = cy + BROW.dy; return flat(ribbon([[ex - s * 16, y - 2], [ex, y - 5], [ex + s * 16, y + 2]], BROW.w, 5), EM.hairDeep); };
  const my = cy + 78;
  const mouths = {
    smile: flat(`M ${cx - 17} ${my - 4} Q ${cx} ${my + 16} ${cx + 17} ${my - 4} Q ${cx} ${my + 4} ${cx - 17} ${my - 4} Z`, C.lip),
    grin: flat(`M ${cx - 26} ${my - 8} Q ${cx} ${my + 30} ${cx + 26} ${my - 8} Q ${cx} ${my - 1} ${cx - 26} ${my - 8} Z`, C.lip) + flat(`M ${cx - 20} ${my - 4} Q ${cx} ${my + 2} ${cx + 20} ${my - 4} Q ${cx} ${my + 9} ${cx - 20} ${my - 4} Z`, '#fff'),
    o: flat(ellipsePath(cx, my + 2, 9, 12), C.lip),
    frown: flat(`M ${cx - 16} ${my + 6} Q ${cx} ${my - 10} ${cx + 16} ${my + 6} Q ${cx} ${my - 2} ${cx - 16} ${my + 6} Z`, C.lip),
  };
  const h = emperorHead(0, { mouth: 'none', brow: null, pupil: 0.001 });
  const parts = [
    { id: 'cape', parent: 'torso', pivot: [300, 470], body: P.cape },
    { id: 'foreBack', parent: 'upperBack', pivot: JOINT.elbow(-1), body: P.foreBack },
    { id: 'upperBack', parent: 'torso', pivot: JOINT.shoulder(-1), body: P.upperBack },
    { id: 'shinBack', parent: 'thighBack', pivot: JOINT.knee(-1), body: P.shinBack },
    { id: 'thighBack', parent: 'torso', pivot: JOINT.hipJ(-1), body: P.thighBack },
    { id: 'shinFront', parent: 'thighFront', pivot: JOINT.knee(1), body: P.shinFront },
    { id: 'thighFront', parent: 'torso', pivot: JOINT.hipJ(1), body: P.thighFront },
    { id: 'torso', parent: null, pivot: JOINT.hip, body: P.torso },
    { id: 'head', parent: 'torso', pivot: JOINT.neck, body: h.head },
    { id: 'pupils', parent: 'head', pivot: [cx, cy], slide: [eye[0] - pupil - 1, eye[1] - pupil - 1],
      body: eyes.map(([ex, ey]) => flat(ellipsePath(ex, ey, pupil, pupil * 1.06), EM.iris) + flat(ellipsePath(ex - pupil * 0.34, ey - pupil * 0.38, pupil * 0.3), '#fff', { op: 0.92 })) },
    { id: 'lids', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'shut', body: [h.blink] },
    { id: 'browL', parent: 'head', pivot: [cx - gap, cy + BROW.dy], body: [layer('t', [brow(-1)])] },
    { id: 'browR', parent: 'head', pivot: [cx + gap, cy + BROW.dy], body: [layer('t', [brow(1)])] },
    ...Object.entries(mouths).map(([name, body]) => ({ id: `mouth-${name}`, parent: 'head', pivot: [cx, my], show: 'mouth', when: name, body: [body] })),
    { id: 'foreFront', parent: 'upperFront', pivot: JOINT.elbow(1), body: P.foreFront },
    { id: 'upperFront', parent: 'torso', pivot: JOINT.shoulder(1), body: P.upperFront },
  ];
  return { name: 'emperor', outfit, size: [600, 900], root: 'torso', feet: [300, 890], parts: parts.map((p) => ({ ...p, svg: one(p.body), body: undefined })) };
}
