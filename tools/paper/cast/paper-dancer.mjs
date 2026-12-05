// The paper dancer (纸舞女) of The Steadfast Tin Soldier. Same family face as the prince and the
// mermaid; she is cut from paper: a white bodice with a fold crease, a pinked (zigzag-cut) white
// tutu over a pale-blue one with punched lace holes, a narrow blue ribbon over her shoulders "like
// a scarf" with a big shining tinsel spangle in the middle of her chest, sleek dark hair in a high
// bun with a blue bow, pink tights and satin pointe shoes. She stands en pointe on one leg; the
// other is raised high behind her in an arabesque, hidden by the tutu but for the tip of the shoe,
// so from the front she looks one-legged too.
// Skeleton "humanoid": head, torso (root, pivot at the hip), two arms with elbows, two legs with
// knees; thighBack / shinBack is the raised leg, drawn raised and behind the tutu.
import { C, blob, rrect, ellipsePath, piece, flat, layer, ribbon, svg } from '../kit.mjs';
import { face } from '../cast.mjs';

export const PD = {
  skin: '#fae6d4', skinDeep: '#ebc9b0', hair: '#3e2d3a', hairDeep: '#271b25', hairSheen: '#6e5668', iris: '#3a3550',
  paper: '#fbf8f1', paperShade: '#e8e0d0', hole: '#d9cfbd', tutuBlue: '#c4d8e6', tutuBlueDeep: '#9ebbd0',
  ribbon: '#4f7fb5', ribbonDeep: '#3a6290', tinsel: C.goldPale, tinselDeep: C.gold, glint: '#ffffff',
  tights: '#f5d8cf', shoe: '#efb1aa', shoeDeep: '#d98a88',
};
const r2 = (v) => Math.round(v * 100) / 100;

// ---- head ---------------------------------------------------------------------------
const FACE = { cx: 300, cy: 324, gap: 84, eye: [34, 38], pupil: 24 };
const BROW = { dy: -56, len: 24, tilt: -3, w: 5.5, color: PD.hairDeep, arch: 5 };
const MY = 60;
const CHEEK = { dx: 116, dy: 50, r: 25, color: C.blush, op: 0.55 };
const bow = (x, y, k = 1) => [
  flat(blob([[x, y], [x - 30 * k, y - 20 * k], [x - 34 * k, y + 10 * k], [x - 6 * k, y + 6 * k]], 0.9), PD.ribbon),
  flat(blob([[x, y], [x + 30 * k, y - 20 * k], [x + 34 * k, y + 10 * k], [x + 6 * k, y + 6 * k]], 0.9), PD.ribbon),
];
export function dancerHead(look = -1, mood = {}) {
  const f = face({ ...FACE, look: [look * 0.7, 0.08], iris: PD.iris, skin: PD.skin, lidColor: PD.skin, nose: false, mouth: 'smile', my: MY, lashes: true,
    brow: BROW, cheek: CHEEK, ...mood });
  const head = [
    // a high round bun with a ribbon round it and a small bow
    piece(ellipsePath(300, 78, 70, 58), PD.hair, { f: 'p0' }),
    layer('t', [flat(ribbon([[250, 70], [262, 46], [290, 34]], 6, 3), PD.hairSheen)], { op: 0.7 }),
    // sleek hair: the back, the face, then two smooth curtains from a middle parting
    piece(blob([[300, 100], [400, 112], [462, 170], [484, 256], [480, 318], [300, 300], [120, 318], [116, 256], [138, 170], [200, 112]]), PD.hair, { f: 'p1' }),
    layer('s1', [flat(ellipsePath(132, 344, 21, 26), PD.skin), flat(ellipsePath(468, 344, 21, 26), PD.skin)]),
    layer('t', [flat(ellipsePath(127, 346, 8, 12), PD.skinDeep), flat(ellipsePath(473, 346, 8, 12), PD.skinDeep), flat(ellipsePath(126, 372, 6), PD.tinsel), flat(ellipsePath(474, 372, 6), PD.tinsel)], { op: 0.8 }),
    layer('s2', [flat(ribbon([[236, 128], [300, 120], [364, 128]], 18, 18), PD.ribbon)]),
    layer('t', bow(300, 116, 0.9)),
    layer('t', [flat(ellipsePath(300, 118, 8, 9), PD.ribbonDeep)]),
    piece(blob([[300, 150], [390, 160], [452, 214], [474, 302], [460, 374], [410, 422], [300, 438], [190, 422], [140, 374], [126, 302], [148, 214], [210, 160]]), PD.skin, { f: 'p2' }),
    piece(blob([[300, 176], [244, 180], [194, 206], [158, 250], [140, 300], [126, 290], [120, 226], [160, 156], [228, 124], [300, 116], [372, 124], [440, 156], [480, 226], [474, 290], [460, 300], [442, 250], [406, 206], [356, 180]], 0.9), PD.hair, { f: 'p3' }),
    layer('t', [flat(ribbon([[150, 236], [190, 178], [250, 146], [292, 142]], 3, 6), PD.hairSheen), flat(ribbon([[450, 236], [410, 178], [350, 146], [308, 142]], 3, 6), PD.hairSheen)], { op: 0.75 }),
    ...f.open,
  ];
  return { head, blink: f.blink };
}

// ---- body ---------------------------------------------------------------------------
export const JOINT = {
  neck: [300, 450], hip: [300, 640],
  shoulder: (s) => [300 + s * 50, 486], elbow: (s) => [300 + s * 68, 576], hand: (s) => [300 + s * 80, 664],
  // the standing leg is near the middle; the raised leg's knee and ankle are drawn up behind the tutu
  hipJ: (s) => (s > 0 ? [310, 646] : [288, 640]), knee: (s) => (s > 0 ? [312, 745] : [222, 650]), ankle: (s) => (s > 0 ? [314, 842] : [164, 666]),
};
// a zigzag edge between two points (pinking shears), as a list of points
const zig = (a, b, n, depth) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; return [x, y + (i % 2 ? depth : 0)]; });
// a tutu layer: from the waist it spreads to a wide flat skirt with a zigzag hem
const tutu = (w, top, hem, bow, depth) => [
  [300 - 60, top], [300, top - 6], [300 + 60, top],
  [300 + w * 0.8, hem - 34], [300 + w, hem - 8],
  ...Array.from({ length: 23 }, (_, i) => { const t = 1 - i / 22, x = 300 - w + 2 * w * t, y = hem + bow * Math.sin(Math.PI * t); return [x, y + (i % 2 ? -depth : 0)]; }),
  [300 - w, hem - 8], [300 - w * 0.8, hem - 34],
];
// the shining tinsel spangle
const spangle = (cx, cy, r) => [
  layer('s1', [flat(blob(Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2, rr = i % 2 ? r * 0.66 : r; return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]; }), 0.1), PD.tinsel)]),
  layer('t', [flat(ellipsePath(cx, cy, r * 0.5), PD.tinselDeep), flat(ellipsePath(cx, cy, r * 0.3), PD.tinsel), flat(ellipsePath(cx - r * 0.14, cy - r * 0.16, r * 0.12), PD.glint)]),
  // a four-pointed glint
  layer('t', [flat(`M ${cx + r * 0.7} ${cy - r * 1.25} L ${cx + r * 0.78} ${cy - r * 0.98} L ${cx + r * 1.05} ${cy - r * 0.9} L ${cx + r * 0.78} ${cy - r * 0.82} L ${cx + r * 0.7} ${cy - r * 0.55} L ${cx + r * 0.62} ${cy - r * 0.82} L ${cx + r * 0.35} ${cy - r * 0.9} L ${cx + r * 0.62} ${cy - r * 0.98} Z`, PD.glint)], { op: 0.95 }),
];
export function bodyParts() {
  const upper = (s) => {
    const p = JOINT.shoulder(s), e = JOINT.elbow(s);
    return [layer('p0', [flat(ribbon([p, [p[0] + s * 6, p[1] + 44], e], 24, 19), PD.skin), flat(ellipsePath(p[0], p[1], 14), PD.skin), flat(ellipsePath(e[0], e[1], 10), PD.skin)])];
  };
  const fore = (s) => {
    const e = JOINT.elbow(s), h = JOINT.hand(s);
    return [
      piece(ribbon([[e[0], e[1] - 2], [h[0], h[1] - 8]], 19, 16), PD.skin, { f: 'p0' }),
      layer('s1', [flat(ellipsePath(h[0], h[1], 14, 16), PD.skin)]),
      layer('t', [flat(ribbon([[h[0] - 10, h[1] - 18], [h[0], h[1] - 15], [h[0] + 10, h[1] - 18]], 4), PD.ribbon)]),
    ];
  };
  const [hx, hy] = JOINT.hipJ(1), [kx, ky] = JOINT.knee(1), [ax, ay] = JOINT.ankle(1);
  const [bx, by] = JOINT.hipJ(-1), [bk, bky] = JOINT.knee(-1), [ba, bay] = JOINT.ankle(-1);
  return {
    // the scarf's two tails, fluttering out behind her right shoulder
    scarf: [
      layer('s2', [flat(ribbon([[330, 482], [396, 494], [452, 520], [500, 548], [536, 574]], 15, 12), PD.ribbon), flat(ribbon([[330, 486], [392, 520], [438, 566], [478, 604], [512, 626]], 15, 12), PD.ribbonDeep)]),
      layer('t', [flat(blob([[530, 566], [556, 588], [530, 584]], 0.2), PD.ribbon), flat(blob([[506, 618], [530, 642], [506, 636]], 0.2), PD.ribbonDeep)]),
    ],
    torso: [
      piece(blob([[287, 424], [313, 424], [318, 478], [282, 478]], 0.4), PD.skin, { f: 'p0' }),
      // shoulders and chest, then the paper bodice
      piece(blob([[264, 462], [336, 462], [356, 488], [352, 510], [248, 510], [244, 488]], 0.7), PD.skin, { f: 'p0' }),
      piece(blob([[252, 500], [276, 492], [300, 504], [324, 492], [348, 500], [346, 560], [334, 612], [300, 620], [266, 612], [254, 560]], 0.5), PD.paper, { f: 'p1' }),
      layer('t', [flat(ribbon([[300, 506], [300, 616]], 2.5), PD.paperShade), flat(ribbon([[272, 506], [264, 612]], 2), PD.paperShade), flat(ribbon([[328, 506], [336, 612]], 2), PD.paperShade)], { op: 0.8 }),
      // two tutus: a pale-blue one below, a white one on top, both cut with pinking shears
      piece(blob(tutu(170, 600, 686, 16, 12), 0.15), PD.tutuBlue, { f: 'p2' }),
      piece(blob(tutu(150, 596, 666, 14, 11), 0.15), PD.paper, { f: 'p3' }),
      layer('t', [
        ...[[-104, 642], [-62, 652], [-20, 656], [20, 656], [62, 652], [104, 642], [-124, 632], [124, 632]].map(([dx, y]) => flat(ellipsePath(300 + dx, y, 4.5), PD.hole)),
        ...[[-84, 630], [-42, 638], [0, 640], [42, 638], [84, 630]].map(([dx, y]) => flat(ellipsePath(300 + dx, y, 3), PD.hole)),
        ...[-120, -70, -24, 24, 70, 120].map((dx) => flat(ribbon([[300 + dx * 0.45, 610], [300 + dx, 660]], 2), PD.paperShade)),
      ], { op: 0.95 }),
      layer('s1', [flat(blob(zig([246, 604], [354, 604], 10, 10).concat([[340, 590], [300, 586], [260, 590]]), 0.2), PD.paper)]),
      // the blue ribbon over the shoulders, crossing at the spangle
      layer('s2', [flat(ribbon([[252, 478], [270, 510], [300, 540]], 14, 12), PD.ribbon), flat(ribbon([[348, 478], [330, 510], [300, 540]], 14, 12), PD.ribbon)]),
      ...spangle(300, 540, 30),
    ],
    upperBack: upper(-1), foreBack: fore(-1), upperFront: upper(1), foreFront: fore(1),
    // the raised leg: thigh up and back, hidden under the tutu
    thighBack: [layer('p0', [flat(ribbon([[bx + 8, by + 6], [bx, by], [bk, bky]], 30, 24), PD.tights), flat(ellipsePath(bk, bky, 12), PD.tights)])],
    shinBack: [
      piece(ribbon([[bk, bky], [ba, bay]], 22, 17), PD.tights, { f: 'p0' }),
      layer('s1', [flat(blob([[ba + 12, bay + 10], [ba + 4, bay - 10], [ba - 30, bay - 16], [ba - 58, bay - 14], [ba - 58, bay - 8], [ba - 24, bay + 8]], 0.7), PD.shoe)]),
      layer('t', [flat(ribbon([[ba - 50, bay - 14], [ba - 56, bay - 6]], 5), PD.shoeDeep)]),
    ],
    thighFront: [layer('p0', [flat(ribbon([[hx, hy - 24], [hx, hy], [kx, ky]], 30, 24), PD.tights), flat(ellipsePath(kx, ky + 2, 12.5, 12), PD.tights)])],
    // the standing leg, en pointe: the shoe points straight down
    shinFront: [
      piece(ribbon([[kx, ky - 4], [ax, ay]], 23, 17), PD.tights, { f: 'p0' }),
      layer('s1', [flat(blob([[ax - 12, ay - 14], [ax + 12, ay - 14], [ax + 13, 864], [ax + 8, 890], [ax - 8, 890], [ax - 13, 864]], 0.7), PD.shoe)]),
      layer('t', [
        flat(ribbon([[ax - 11, ay - 2], [ax + 11, ay - 22]], 4), PD.shoeDeep), flat(ribbon([[ax + 11, ay - 2], [ax - 11, ay - 22]], 4), PD.shoeDeep),
        flat(ribbon([[ax - 9, ay - 30], [ax + 9, ay - 44]], 4), PD.shoeDeep), flat(ribbon([[ax + 9, ay - 30], [ax - 9, ay - 44]], 4), PD.shoeDeep),
        flat(rrect(ax - 9, 884, 18, 7, 3), PD.shoeDeep),
      ]),
    ],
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
    { id: 'scarf', parent: 'torso', pivot: [330, 484], body: P.scarf },
    { id: 'foreBack', parent: 'upperBack', pivot: JOINT.elbow(-1), body: P.foreBack },
    { id: 'upperBack', parent: 'torso', pivot: JOINT.shoulder(-1), body: P.upperBack },
    { id: 'shinBack', parent: 'thighBack', pivot: JOINT.knee(-1), body: P.shinBack },
    { id: 'thighBack', parent: 'torso', pivot: JOINT.hipJ(-1), body: P.thighBack },
    { id: 'shinFront', parent: 'thighFront', pivot: JOINT.knee(1), body: P.shinFront },
    { id: 'thighFront', parent: 'torso', pivot: JOINT.hipJ(1), body: P.thighFront },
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
  name: '纸舞女', skeleton: '人形（头、身体、带手肘的两臂、立足腿 + 藏在纱裙后的高抬腿）· 飘带', neck: JOINT.neck, headCrop: [50, 0, 500, 480],
  // pose: { angles: { partId: degrees }, top: [partIds drawn last] }; spec.tilt turns the head
  layers({ look = -1, mood = {}, pose = {}, shut = false, tilt = 0 } = {}) {
    const h = dancerHead(look, mood);
    return [{ svg: svg(600, 900, [compose(partList([...h.head, shut ? h.blink : '']), { ...pose.angles, head: (pose.angles?.head ?? 0) + tilt }, {}, pose.top)]) }];
  },
  moods: [
    ['平常', {}],
    ['开心', { mood: { mouth: 'grin', brow: B({ dy: -60, tilt: -6, arch: 7 }) } }],
    ['害羞', { look: 1, mood: { mouth: 'smile', lid: 0.36, look: [0.7, 0.6], cheek: { ...CHEEK, r: 33, op: 0.95 } } }],
    ['惊讶', { look: 0, mood: { mouth: 'o', look: [0, -0.2], brow: B({ dy: -66, tilt: -7, arch: 8 }) } }],
    ['难过', { look: -1, mood: { mouth: 'frown', lid: 0.2, look: [-0.3, 0.7], brow: B({ dy: -52, tilt: -12, arch: 0 }) } }],
    ['闭眼', { shut: true }],
  ],
  poses: [
    ['阿拉贝斯克', { look: 1, mood: { mouth: 'smile', look: [0.7, -0.3] }, pose: { angles: { upperFront: -96, foreFront: 8, upperBack: 70, foreBack: 10 } }, tilt: 6 }],
    ['屈膝行礼', { look: -1, mood: { mouth: 'smile', lid: 0.4, look: [-0.5, 0.6] }, pose: { angles: { upperFront: -34, foreFront: -14, upperBack: 34, foreBack: 14, thighFront: 6, shinFront: -6 } }, tilt: -10 }],
    ['旋转', { look: 0, shut: true, mood: { mouth: 'grin' }, pose: { angles: { upperFront: -16, foreFront: 108, upperBack: 16, foreBack: -108, scarf: -14 }, top: ['upperBack', 'foreBack'] }, tilt: 3 }],
    ['随风飘起', { look: 0, mood: { mouth: 'o', look: [0, -0.6], brow: B({ dy: -66, tilt: -7, arch: 8 }) }, pose: { angles: { torso: -12, upperFront: -110, foreFront: -20, upperBack: 104, foreBack: 26, scarf: 16, thighBack: -10 } }, tilt: 4 }],
  ],
  palette: [['纸白肤色', PD.skin], ['深棕发', PD.hair], ['纸裙白', PD.paper], ['淡蓝衬纱', PD.tutuBlue], ['蓝丝带', PD.ribbon], ['亮片金', PD.tinsel], ['粉色紧身袜', PD.tights], ['足尖鞋', PD.shoe]],
};

// ---- the rig ------------------------------------------------------------------------
// Extra part: 'scarf' (parent torso, pivot at the right shoulder): the two tails of her blue ribbon,
// drawn behind everything; swing it a few degrees for a breeze.
// thighBack / shinBack are her raised leg, already lifted in the drawing and hidden by the tutu
// except for the tip of the shoe; angle 0 is the arabesque. She stands on thighFront / shinFront.
export function rig() {
  const { cx, cy, gap, eye, pupil } = FACE;
  const eyes = [-1, 1].map((s) => [cx + s * gap, cy, s]);
  const brow = (s) => { const ex = cx + s * gap, y = cy + BROW.dy, l = BROW.len * 0.55; return flat(ribbon([[ex - s * l, y + BROW.tilt], [ex, y - BROW.arch], [ex + s * l, y - BROW.tilt * 0.6]], BROW.w, BROW.w * 0.55), BROW.color); };
  const my = cy + MY;
  const mouths = {
    smile: flat(`M ${cx - 15} ${my - 3} Q ${cx} ${my + 13} ${cx + 15} ${my - 3} Q ${cx} ${my + 4} ${cx - 15} ${my - 3} Z`, C.lip),
    grin: flat(`M ${cx - 24} ${my - 8} Q ${cx} ${my + 28} ${cx + 24} ${my - 8} Q ${cx} ${my - 1} ${cx - 24} ${my - 8} Z`, C.lip) + flat(`M ${cx - 18} ${my - 4} Q ${cx} ${my + 2} ${cx + 18} ${my - 4} Q ${cx} ${my + 8} ${cx - 18} ${my - 4} Z`, '#fff'),
    o: flat(ellipsePath(cx, my + 2, 8, 11), C.lip),
    frown: flat(`M ${cx - 15} ${my + 6} Q ${cx} ${my - 9} ${cx + 15} ${my + 6} Q ${cx} ${my - 2} ${cx - 15} ${my + 6} Z`, C.lip),
  };
  const h = dancerHead(0, { mouth: 'none', brow: null, pupil: 0.001 });
  const features = [
    { id: 'pupils', parent: 'head', pivot: [cx, cy], slide: [eye[0] - pupil - 1, eye[1] - pupil - 1],
      body: eyes.map(([ex, ey]) => flat(ellipsePath(ex, ey, pupil, pupil * 1.06), PD.iris) + flat(ellipsePath(ex - pupil * 0.34, ey - pupil * 0.38, pupil * 0.3), '#fff', { op: 0.92 })) },
    { id: 'lids', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'shut', body: [h.blink] },
    { id: 'browL', parent: 'head', pivot: [cx - gap, cy + BROW.dy], body: [layer('t', [brow(-1)])] },
    { id: 'browR', parent: 'head', pivot: [cx + gap, cy + BROW.dy], body: [layer('t', [brow(1)])] },
    ...Object.entries(mouths).map(([name, body]) => ({ id: `mouth-${name}`, parent: 'head', pivot: [cx, my], show: 'mouth', when: name, body: [body] })),
  ];
  const parts = partList(h.head, features);
  // feet: the tip of the pointe shoe
  return { name: 'paper-dancer', size: [600, 900], root: 'torso', feet: [314, 890], parts: parts.map((p) => ({ ...p, svg: svg(600, 900, [p.body].flat(9)), body: undefined })) };
}
