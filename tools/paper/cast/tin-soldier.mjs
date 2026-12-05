// The Steadfast Tin Soldier (独腿锡兵). Same family face as the prince and the mermaid (head half the
// height, wide face, big low-set eyes far apart); his own look is a painted tin toy: a tall navy
// shako with a gold star plate, a white plume and a gold chin strap, round painted cheeks with a
// glossy dot, a red tunic with white cross belts and gold epaulettes, blue trousers with a red
// stripe, ONE leg in a black boot, standing on the little round tin stand toy soldiers are cast on.
// He shoulders a rifle with a bayonet (prop).
// Skeleton "humanoid" with one leg: head, torso (root, pivot at the hip), two arms with elbows,
// thighFront / shinFront only (there is no back leg at all).
import { C, blob, rrect, ellipsePath, piece, flat, layer, ribbon, svg } from '../kit.mjs';
import { face } from '../cast.mjs';

export const TS = {
  skin: '#f6d8bd', skinDeep: '#e4b493', hair: '#3a2a24', iris: '#2c2a3c', cheek: '#e0503c', gloss: '#ffffff',
  shako: '#26304f', shakoTop: '#3b4773', visor: C.ink, plume: C.white,
  coat: C.red, coatDeep: C.redDeep, belt: C.white, beltLine: '#ddd3c2',
  blue: '#2f4f8f', blueDeep: '#223a6c', gold: C.gold, goldPale: C.goldPale, goldDeep: '#b9862e',
  glove: C.white, boot: C.ink, bootSoft: C.inkSoft, tin: '#b7bac3', tinDeep: '#8c909b', tinPale: '#dcdee4',
  wood: C.wood, woodDeep: C.woodDeep, steel: '#9aa0ab', steelPale: '#dfe2e8', sling: C.redDeep,
};
const r2 = (v) => Math.round(v * 100) / 100;

// ---- head ---------------------------------------------------------------------------
const FACE = { cx: 300, cy: 324, gap: 84, eye: [34, 38], pupil: 24 };
const BROW = { dy: -58, len: 28, tilt: 1, w: 8, color: TS.hair, arch: 3 };
const MY = 62;
const CHEEK = { dx: 116, dy: 50, r: 25, color: TS.cheek, op: 0.82 };
// eight-pointed star for the shako plate
const star = (cx, cy, r0, r1, n = 8) => blob(Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? r1 : r0; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }), 0.15);
export function soldierHead(look = -1, mood = {}) {
  const f = face({ ...FACE, look: [look * 0.7, 0.08], iris: TS.iris, skin: TS.skin, lidColor: TS.skin, nose: false, mouth: 'smile', my: MY,
    brow: BROW, cheek: CHEEK, ...mood });
  const cheek = mood.cheek === undefined ? CHEEK : mood.cheek;
  const head = [
    layer('s1', [flat(ellipsePath(132, 344, 22, 27), TS.skin), flat(ellipsePath(468, 344, 22, 27), TS.skin)]),
    layer('t', [flat(ellipsePath(127, 346, 9, 13), TS.skinDeep), flat(ellipsePath(473, 346, 9, 13), TS.skinDeep)], { op: 0.55 }),
    // painted short hair at the temples, under the shako
    layer('p2', [flat(blob([[136, 206], [184, 200], [176, 252], [150, 300], [128, 270]], 0.8), TS.hair), flat(blob([[464, 206], [416, 200], [424, 252], [450, 300], [472, 270]], 0.8), TS.hair)]),
    piece(blob([[300, 150], [390, 160], [452, 214], [474, 302], [460, 374], [410, 422], [300, 438], [190, 422], [140, 374], [126, 302], [148, 214], [210, 160]]), TS.skin, { f: 'p1' }),
    // glossy paint on the forehead
    layer('t', [flat(ellipsePath(222, 238, 22, 9), TS.gloss)], { op: 0.45, rot: -20, at: [222, 238] }),
    // the tall shako: a navy drum, gold bands, a star plate and a white plume
    piece(`M 172 208 L 184 48 Q 300 26 416 48 L 428 208 Q 300 226 172 208 Z`, TS.shako, { f: 'p2' }),
    layer('s2', [flat(ellipsePath(300, 46, 116, 16), TS.shakoTop)]),
    layer('t', [
      flat(ribbon([[176, 190], [240, 200], [300, 203], [360, 200], [424, 190]], 18), TS.gold),
      flat(ribbon([[186, 66], [240, 58], [300, 56], [360, 58], [414, 66]], 9), TS.gold),
    ]),
    layer('s1', [flat(star(300, 124, 44, 26), TS.gold)]),
    layer('t', [flat(ellipsePath(300, 124, 15), TS.coat), flat(ellipsePath(300, 124, 7), TS.goldPale)]),
    layer('t', [flat(ribbon([[206, 76], [200, 120], [202, 172]], 11, 5), TS.gloss)], { op: 0.3 }),
    layer('s1', [flat(blob([[166, 204], [300, 222], [434, 204], [442, 220], [300, 248], [158, 220]], 0.8), TS.visor)]),
    layer('t', [flat(ribbon([[196, 222], [300, 236], [404, 222]], 4, 2), TS.gloss)], { op: 0.35 }),
    layer('s2', [flat(ellipsePath(300, 30, 18, 26), TS.plume)]),
    layer('t', [flat(ellipsePath(294, 22, 6, 10), '#fff')], { op: 0.8 }),
    ...f.open,
    // a glossy dot of varnish on each painted cheek
    ...(cheek ? [layer('t', [-1, 1].map((s) => flat(ellipsePath(300 + s * cheek.dx - 8, 324 + cheek.dy - 9, 6.5, 5), TS.gloss)), { op: 0.85 })] : []),
  ];
  return { head, blink: f.blink };
}

// ---- body ---------------------------------------------------------------------------
export const JOINT = {
  neck: [300, 450], hip: [300, 640],
  shoulder: (s) => [300 + s * 54, 484], elbow: (s) => [300 + s * 72, 574], hand: (s) => [300 + s * 84, 664],
  // one leg, a little right of the middle so he balances on his stand
  hipJ: [306, 646], knee: [306, 745], ankle: [306, 845],
};
// the rifle lies along a line from the butt (below the hand) up past the shoulder and beside the head
const BUTT = [372, 712], DIR = [0.278, -0.961];
const at = (t, off = 0) => [r2(BUTT[0] + DIR[0] * t - DIR[1] * off), r2(BUTT[1] + DIR[1] * t + DIR[0] * off)];
function rifle() {
  return [
    // sling, bowing away from the gun
    layer('t', [flat(ribbon([at(40, 14), at(150, 22), at(300, 14)], 5), TS.sling)]),
    layer('s1', [
      flat(ribbon([at(0), at(60), at(170)], 32, 17), TS.wood),
      flat(ribbon([at(160), at(390)], 15, 13), TS.wood),
    ]),
    layer('t', [flat(ribbon([at(0), at(10)], 33, 32), TS.woodDeep)]),
    layer('s2', [flat(ribbon([at(150, -3), at(486, -3)], 14, 12), TS.steel)]),
    layer('t', [flat(ribbon([at(300, -7), at(480, -7)], 3), TS.steelPale), flat(ribbon([at(470, -10), at(486, -12)], 5), TS.steel)], { op: 0.9 }),
    layer('t', [190, 290, 380].map((t) => flat(ribbon([at(t - 5), at(t + 5)], 21), TS.gold))),
    // a short bayonet
    layer('t', [flat(blob([at(478, 4), at(530, 3), at(536, 1), at(484, -3)], 0.2), TS.steelPale)]),
  ];
}
export function bodyParts() {
  const upper = (s) => {
    const p = JOINT.shoulder(s), e = JOINT.elbow(s);
    return [
      layer('p0', [flat(ribbon([p, [p[0] + s * 8, p[1] + 40], e], 40, 28), TS.coat), flat(ellipsePath(p[0], p[1], 24), TS.coat), flat(ellipsePath(e[0], e[1], 14.5), TS.coat)]),
      // gold epaulette with a fringe
      layer('s1', [flat(ellipsePath(p[0] + s * 6, p[1] - 6, 28, 15), TS.gold)]),
      layer('t', [...[-14, -5, 4, 13, 22].map((dx) => flat(ribbon([[p[0] + s * dx, p[1] + 4], [p[0] + s * (dx + 1), p[1] + 20]], 4.5, 3.5), TS.goldPale)), flat(ellipsePath(p[0] + s * 4, p[1] - 10, 12, 5), TS.goldPale)]),
    ];
  };
  const fore = (s) => {
    const e = JOINT.elbow(s), h = JOINT.hand(s);
    return [
      piece(ribbon([[e[0], e[1] - 2], [h[0], h[1] - 22]], 27, 26), TS.coat, { f: 'p0' }),
      layer('s1', [flat(ellipsePath(h[0], h[1], 18, 19), TS.glove)]),
      layer('t', [flat(ellipsePath(h[0], h[1] - 21, 17, 8), TS.blue), flat(ribbon([[h[0] - 15, h[1] - 15], [h[0], h[1] - 12], [h[0] + 15, h[1] - 15]], 3.5), TS.gold)]),
      layer('t', [flat(ellipsePath(h[0] - s * 6, h[1] - 4, 6, 4), '#fff')], { op: 0.9 }),
    ];
  };
  const [hx, hy] = JOINT.hipJ, [kx, ky] = JOINT.knee, [ax] = JOINT.ankle;
  return {
    torso: [
      piece(blob([[286, 424], [314, 424], [317, 474], [283, 474]], 0.4), TS.skin, { f: 'p0' }),
      // the top of the blue trousers, then the red tunic over it
      piece(blob([[252, 612], [350, 612], [354, 662], [330, 680], [300, 684], [270, 680], [248, 662]], 0.7), TS.blue, { f: 'p0' }),
      piece(blob([[252, 462], [348, 462], [364, 520], [354, 600], [370, 662], [300, 676], [230, 662], [246, 600], [236, 520]], 0.6), TS.coat, { f: 'p1' }),
      layer('t', [flat(ribbon([[234, 656], [300, 670], [366, 656]], 7), TS.gold), flat(ribbon([[300, 618], [300, 668]], 5), TS.coatDeep)]),
      // white cross belts with a round plate, a white waist belt with a gold buckle
      layer('s2', [flat(ribbon([[262, 472], [300, 540], [344, 604]], 16), TS.belt), flat(ribbon([[338, 472], [300, 540], [256, 604]], 16), TS.belt)]),
      layer('s1', [flat(ribbon([[244, 604], [300, 612], [356, 604]], 20), TS.belt)]),
      layer('t', [flat(ellipsePath(300, 540, 15), TS.gold), flat(ellipsePath(300, 540, 7), TS.goldPale), flat(rrect(286, 598, 28, 24, 5), TS.gold), flat(rrect(293, 604, 14, 12, 3), TS.goldDeep)]),
      // high blue collar
      layer('s1', [flat(blob([[262, 452], [338, 452], [346, 480], [300, 490], [254, 480]], 0.7), TS.blue)]),
      layer('t', [flat(ribbon([[256, 478], [300, 488], [344, 478]], 4), TS.gold)]),
      // varnish shine
      layer('t', [flat(ribbon([[258, 498], [250, 548], [254, 586]], 9, 4), TS.gloss)], { op: 0.32 }),
    ],
    upperBack: upper(-1), foreBack: fore(-1), upperFront: upper(1), foreFront: fore(1),
    thighFront: [
      layer('p0', [flat(ribbon([[hx, hy - 24], [hx, hy], [kx, ky]], 44, 36), TS.blue), flat(ellipsePath(kx, ky + 2, 18.5, 16), TS.blue)]),
      layer('t', [flat(ribbon([[hx + 14, hy - 4], [kx + 12, ky + 6]], 6), TS.coat)]),
    ],
    shinFront: [
      // the round tin stand he is cast on
      layer('s1', [flat(ellipsePath(ax, 885, 80, 14), TS.tinDeep)]),
      layer('t', [flat(ellipsePath(ax, 880, 76, 10), TS.tin), flat(ellipsePath(ax - 30, 878, 22, 3.5), TS.tinPale)]),
      piece(ribbon([[kx, ky - 6], [ax, 800]], 34, 31), TS.blue, { f: 'p0' }),
      layer('t', [flat(ribbon([[kx + 12, ky], [ax + 11, 796]], 6), TS.coat)]),
      // a tall black boot, toe forward
      layer('s1', [
        flat(rrect(ax - 21, 784, 42, 86, 12), TS.boot),
        flat(blob([[ax - 24, 882], [ax - 26, 850], [ax - 4, 836], [ax + 28, 846], [ax + 46, 868], [ax + 38, 884]], 0.85), TS.boot),
      ]),
      layer('t', [flat(rrect(ax - 24, 780, 48, 16, 7), TS.bootSoft), flat(ribbon([[ax - 10, 800], [ax - 12, 850]], 6, 3), TS.gloss), flat(ellipsePath(ax + 22, 852, 8, 4), TS.gloss)], { op: 0.55 }),
    ],
    rifle: rifle(),
  };
}

// ---- puppet composition (used by the sheet; the player does the same with rig()) --------
const rot = (a, [x, y]) => (a ? `rotate(${r2(a)} ${x} ${y})` : '');
function compose(parts, angles = {}, show = {}) {
  const by = new Map(parts.map((p) => [p.id, p]));
  return parts.filter((p) => !p.show || show[p.show] === p.when).map((p) => {
    const t = []; let anc = 0;
    for (let q = by.get(p.parent); q; q = by.get(q.parent)) { const a = angles[q.id] ?? 0; anc += a; t.unshift(rot(a, q.pivot)); }
    t.push(rot((angles[p.id] ?? 0) - (p.upright ? anc : 0), p.pivot));
    const tr = t.filter(Boolean).join(' ');
    return `<g${tr ? ` transform="${tr}"` : ''}>${[p.body].flat(9).join('')}</g>`;
  }).join('\n');
}
// all parts bottom to top; `features` are the moving bits of the face, drawn over the head
function partList(headBody, features = []) {
  const P = bodyParts();
  return [
    { id: 'foreBack', parent: 'upperBack', pivot: JOINT.elbow(-1), body: P.foreBack },
    { id: 'upperBack', parent: 'torso', pivot: JOINT.shoulder(-1), body: P.upperBack },
    { id: 'shinFront', parent: 'thighFront', pivot: JOINT.knee, body: P.shinFront },
    { id: 'thighFront', parent: 'torso', pivot: JOINT.hipJ, body: P.thighFront },
    { id: 'torso', parent: null, pivot: JOINT.hip, body: P.torso },
    // the rifle rests against the shoulder behind the head; the glove is drawn over it
    { id: 'rifle', parent: 'foreFront', pivot: JOINT.hand(1), show: 'prop', when: 'rifle', body: P.rifle },
    { id: 'head', parent: 'torso', pivot: JOINT.neck, body: headBody },
    ...features,
    { id: 'foreFront', parent: 'upperFront', pivot: JOINT.elbow(1), body: P.foreFront },
    { id: 'upperFront', parent: 'torso', pivot: JOINT.shoulder(1), body: P.upperFront },
  ];
}

// ---- the sheet entry ---------------------------------------------------------------
const B = (o) => ({ ...BROW, ...o });
export const character = {
  name: '独腿锡兵', skeleton: '人形·独腿（头、身体、带手肘的两臂、一条带膝盖的腿、锡底座）· 道具：步枪', neck: JOINT.neck, headCrop: [40, 0, 520, 480],
  // pose: { angles: { partId: degrees }, show: { prop } }; spec.tilt turns the head
  layers({ look = -1, mood = {}, pose = {}, shut = false, tilt = 0 } = {}) {
    const h = soldierHead(look, mood);
    const show = { prop: 'rifle', ...(pose.show ?? {}) };
    return [{ svg: svg(600, 900, [compose(partList([...h.head, shut ? h.blink : '']), { ...pose.angles, head: (pose.angles?.head ?? 0) + tilt }, show)]) }];
  },
  moods: [
    ['坚定', {}],
    ['爱慕', { look: 1, mood: { mouth: 'smile', look: [0.6, -0.4], cheek: { ...CHEEK, r: 32, op: 1 }, brow: B({ dy: -64, tilt: -8, arch: 7 }) } }],
    ['惊讶', { look: 0, mood: { mouth: 'o', look: [0, -0.2], brow: B({ dy: -70, tilt: -6, arch: 8 }) } }],
    ['咬牙坚持', { look: 0, mood: { mouth: 'frown', lid: 0.22, look: [0, 0], brow: B({ dy: -50, tilt: 10, arch: 0 }) } }],
    ['难过', { look: -1, mood: { mouth: 'frown', look: [-0.4, 0.6], brow: B({ dy: -54, tilt: -12, arch: 0 }) } }],
    ['闭眼', { shut: true }],
  ],
  poses: [
    ['立正持枪', { look: 0, mood: { mouth: 'smile', brow: B({ dy: -54, tilt: 6, arch: 1 }) }, pose: { angles: { upperBack: 4 } } }],
    ['痴望舞女', { look: 1, mood: { mouth: 'smile', look: [0.8, -0.5], cheek: { ...CHEEK, r: 32, op: 1 }, brow: B({ dy: -64, tilt: -8, arch: 7 }) }, pose: { angles: { upperBack: 8, foreBack: -10 } }, tilt: 9 }],
    ['单腿跳', { look: 1, mood: { mouth: 'grin' }, pose: { angles: { upperBack: 46, foreBack: 20, thighFront: -18, shinFront: 26 } }, tilt: -5 }],
    ['跌下窗台', { look: 0, mood: { mouth: 'o', look: [0, 0.6], brow: B({ dy: -70, tilt: -10, arch: 8 }) }, pose: { show: { prop: null }, angles: { upperFront: -100, foreFront: -36, upperBack: 100, foreBack: 36, thighFront: 14, shinFront: 20 } }, tilt: -8 }],
  ],
  palette: [['肤色', TS.skin], ['腮红漆', TS.cheek], ['军帽藏青', TS.shako], ['红上衣', TS.coat], ['蓝裤子', TS.blue], ['白肩带', TS.belt], ['金饰', TS.gold], ['黑靴', TS.boot], ['锡底座', TS.tin], ['枪托木', TS.wood]],
};

// ---- the rig ------------------------------------------------------------------------
// One leg only: thighFront / shinFront (the tin stand is part of shinFront). No thighBack / shinBack.
// Prop: 'rifle' (show: 'prop', when: 'rifle'), held in the front hand and resting against the
// shoulder; it is drawn behind the head. He carries it by default (defaults.prop = 'rifle');
// a { do: 'show', group: 'prop', value: null } beat puts it away (before a salute, a fall ...).
export function rig() {
  const { cx, cy, gap, eye, pupil } = FACE;
  const eyes = [-1, 1].map((s) => [cx + s * gap, cy, s]);
  const brow = (s) => { const ex = cx + s * gap, y = cy + BROW.dy, l = BROW.len * 0.55; return flat(ribbon([[ex - s * l, y + BROW.tilt], [ex, y - BROW.arch], [ex + s * l, y - BROW.tilt * 0.6]], BROW.w, BROW.w * 0.55), BROW.color); };
  const my = cy + MY;
  const mouths = {
    smile: flat(`M ${cx - 17} ${my - 4} Q ${cx} ${my + 16} ${cx + 17} ${my - 4} Q ${cx} ${my + 4} ${cx - 17} ${my - 4} Z`, C.lip),
    grin: flat(`M ${cx - 26} ${my - 8} Q ${cx} ${my + 30} ${cx + 26} ${my - 8} Q ${cx} ${my - 1} ${cx - 26} ${my - 8} Z`, C.lip) + flat(`M ${cx - 20} ${my - 4} Q ${cx} ${my + 2} ${cx + 20} ${my - 4} Q ${cx} ${my + 9} ${cx - 20} ${my - 4} Z`, '#fff'),
    o: flat(ellipsePath(cx, my + 2, 9, 12), C.lip),
    frown: flat(`M ${cx - 16} ${my + 6} Q ${cx} ${my - 10} ${cx + 16} ${my + 6} Q ${cx} ${my - 2} ${cx - 16} ${my + 6} Z`, C.lip),
  };
  const h = soldierHead(0, { mouth: 'none', brow: null, pupil: 0.001 });
  const features = [
    { id: 'pupils', parent: 'head', pivot: [cx, cy], slide: [eye[0] - pupil - 1, eye[1] - pupil - 1],
      body: eyes.map(([ex, ey]) => flat(ellipsePath(ex, ey, pupil, pupil * 1.06), TS.iris) + flat(ellipsePath(ex - pupil * 0.34, ey - pupil * 0.38, pupil * 0.3), '#fff', { op: 0.92 })) },
    { id: 'lids', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'shut', body: [h.blink] },
    { id: 'browL', parent: 'head', pivot: [cx - gap, cy + BROW.dy], body: [layer('t', [brow(-1)])] },
    { id: 'browR', parent: 'head', pivot: [cx + gap, cy + BROW.dy], body: [layer('t', [brow(1)])] },
    ...Object.entries(mouths).map(([name, body]) => ({ id: `mouth-${name}`, parent: 'head', pivot: [cx, my], show: 'mouth', when: name, body: [body] })),
  ];
  const parts = partList(h.head, features);
  // feet: the bottom of the tin stand
  return { name: 'tin-soldier', size: [600, 900], root: 'torso', feet: [306, 897], defaults: { prop: 'rifle' },
    parts: parts.map((p) => ({ ...p, svg: svg(600, 900, [p.body].flat(9)), body: undefined })) };
}
