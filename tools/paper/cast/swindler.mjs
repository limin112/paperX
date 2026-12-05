// The two swindlers (骗子) of The Emperor's New Clothes: one design, two colourings.
// Same family face; their own silhouette: a big floppy beret with a long feather, slick hair
// with one curl, a pencil moustache, a yellow tape measure round the neck, a patched doublet,
// striped hose and long pointed shoes. Sly, quick and fun.
//   variant 'a'  teal doublet, coral beret, black hair
//   variant 'b'  rust doublet, teal beret, ginger hair
// Skeleton "humanoid", the same part names and joints as prince.mjs; arms 15% longer (trial).
import { C, blob, rrect, ellipsePath, piece, flat, flatStrip, layer, ribbon, group, svg } from '../kit.mjs';
import { face } from '../cast.mjs';

export const VARIANTS = {
  a: { name: '骗子甲', coat: C.teal, coatDeep: C.tealDeep, patch: C.coral, hat: C.coral, hatDeep: C.redDeep, feather: C.mustard, hair: C.ink, hairDeep: '#141216', hoseA: C.mustard, hoseB: C.tealDeep, shoe: C.woodDeep },
  b: { name: '骗子乙', coat: '#b65a34', coatDeep: '#8a3f22', patch: C.tealPale, hat: C.teal, hatDeep: C.tealDeep, feather: C.coral, hair: '#c0703a', hairDeep: '#8a4a22', hoseA: C.cream, hoseB: '#8a3f22', shoe: C.ink },
};
const SK = { skin: C.skin, iris: '#3a2a26', tape: C.goldPale, tapeMark: C.woodDeep, cuff: C.cream };
const turn = (deg, at, body) => `<g${deg ? ` transform="rotate(${deg} ${at[0]} ${at[1]})"` : ''}>${Array.isArray(body) ? body.join('') : body}</g>`;

// ---- head ---------------------------------------------------------------------------
const FACE = { cx: 300, cy: 324, gap: 84, eye: [34, 38], pupil: 24 };
const brow0 = (V) => ({ dy: -54, len: 28, tilt: 5, w: 6, color: V.hairDeep, arch: 6 });
export function swindlerHead(V, look = -1, mood = {}) {
  const f = face({ ...FACE, look: [look * 0.7, 0.08], iris: SK.iris, skin: SK.skin, lidColor: SK.skin, nose: false, mouth: 'smirk', my: 66, lid: 0.18,
    brow: brow0(V), cheek: { dx: 118, dy: 52, r: 24, color: C.blush, op: 0.6 }, ...mood });
  const tache = (s) => flat(ribbon([[300 + s * 2, 368], [300 + s * 14, 364], [300 + s * 26, 358], [300 + s * 32, 348], [300 + s * 27, 342]], 11, 4), V.hairDeep);
  const head = [
    // slick hair behind
    piece(blob([[300, 70], [396, 84], [462, 140], [490, 230], [484, 316], [462, 330], [300, 280], [138, 330], [116, 316], [110, 230], [138, 140], [204, 84]]), V.hair, { f: 'p0' }),
    layer('s1', [flat(ellipsePath(130, 340, 20, 26), SK.skin), flat(ellipsePath(470, 340, 20, 26), SK.skin)]),
    piece(blob([[300, 150], [390, 160], [452, 214], [474, 302], [460, 374], [410, 422], [300, 440], [190, 422], [140, 374], [126, 302], [148, 214], [210, 160]]), SK.skin, { f: 'p1' }),
    // combed fringe, parted to one side, with a single curl on the forehead
    piece(blob([[136, 312], [112, 230], [134, 148], [200, 96], [300, 78], [400, 96], [466, 148], [488, 230], [464, 312], [452, 250], [424, 210], [370, 196], [320, 200], [300, 176], [282, 206], [230, 214], [176, 230], [150, 262]], 0.9), V.hair, { f: 'p2' }),
    layer('t', [flat(ribbon([[180, 150], [240, 118], [296, 110]], 6, 3), V.hairDeep), flat(ribbon([[330, 112], [392, 122], [440, 160]], 6, 3), V.hairDeep)], { op: 0.6 }),
    // floppy beret, worn tilted, and a long feather
    layer('p3', [flat(blob([[150, 130], [176, 72], [262, 34], [370, 34], [452, 64], [470, 110], [420, 134], [300, 142]], 0.9), V.hat)], { rot: -8, at: [300, 100] }),
    layer('t', [flat(ribbon([[160, 128], [300, 140], [436, 128]], 12), V.hatDeep)], { rot: -8, at: [300, 100] }),
    layer('s1', [flat(blob([[388, 80], [404, 50], [440, 24], [486, 8], [520, 6], [500, 28], [470, 52], [430, 74]], 0.9), V.feather)]),
    layer('t', [flat(ribbon([[392, 78], [440, 46], [508, 12]], 4, 2), V.hatDeep)], { op: 0.5 }),
    ...f.open,
    layer('t', [tache(-1), tache(1)]),
  ];
  return { head, blink: f.blink };
}

// ---- body ---------------------------------------------------------------------------
export const JOINT = {
  neck: [300, 450], hip: [300, 640],
  shoulder: (s) => [300 + s * 54, 484], elbow: (s) => [300 + s * 72, 574], hand: (s) => [300 + s * 84, 664],
  hipJ: (s) => [300 + s * 22, 646], knee: (s) => [300 + s * 23, 745], ankle: (s) => [300 + s * 24, 845],
};
export function bodyParts(V) {
  const upper = (s) => {
    const p = JOINT.shoulder(s), e = JOINT.elbow(s);
    return [
      layer('p0', [flat(ribbon([p, [p[0] + s * 8, p[1] + 36], e], 40, 26), V.coat), flat(ellipsePath(p[0], p[1], 23), V.coat), flat(ellipsePath(e[0], e[1], 13), V.coat)]),
      layer('t', [flat(ribbon([[p[0] - s * 8, p[1] + 10], [p[0] + s * 4, p[1] + 40]], 6), V.coatDeep)], { op: 0.7 }),
    ];
  };
  const fore = (s) => {
    const e = JOINT.elbow(s), h = JOINT.hand(s);
    return [
      piece(ribbon([[e[0], e[1] - 2], [h[0], h[1] - 20]], 24, 22), V.coat, { f: 'p0' }),
      layer('s1', [flat(ellipsePath(h[0], h[1], 16, 17), SK.skin)]),
      layer('t', [flat(ellipsePath(h[0], h[1] - 19, 15, 7), SK.cuff)]),
    ];
  };
  const stripes = (a, b, w) => { const out = []; for (let i = 1; i < 6; i++) { const t = i / 6, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; out.push(flat(rrect(x - w / 2, y - 5, w, 10, 4), V.hoseB)); } return out; };
  const shin = (s) => {
    const k = JOINT.knee(s), a = JOINT.ankle(s);
    return [
      piece(ribbon([[k[0], k[1] - 6], [a[0], 852]], 22, 19), V.hoseA, { f: 'p0' }),
      layer('t', stripes([k[0], k[1] + 6], [a[0], 846], 22)),
      // long pointed shoe, toe outwards and curled up
      layer('s1', [flat(blob([[a[0] - s * 20, 889], [a[0] - s * 22, 852], [a[0], 838], [a[0] + s * 30, 856], [a[0] + s * 62, 868], [a[0] + s * 84, 852], [a[0] + s * 78, 880], [a[0] + s * 52, 890]], 0.8), V.shoe)]),
    ];
  };
  const thigh = (s) => {
    const hp = JOINT.hipJ(s), k = JOINT.knee(s);
    return [
      layer('p0', [flat(ribbon([[hp[0], hp[1] - 20], hp, k], 30, 24), V.hoseA), flat(ellipsePath(k[0], k[1] + 2, 12.5, 12), V.hoseA)]),
      layer('t', stripes([hp[0], hp[1] + 10], [k[0], k[1]], 28)),
    ];
  };
  return {
    torso: [
      piece(blob([[286, 424], [314, 424], [317, 474], [283, 474]], 0.4), SK.skin, { f: 'p0' }),
      // patched doublet with a short skirt
      piece(blob([[254, 462], [346, 462], [360, 520], [350, 604], [370, 690], [300, 700], [230, 690], [250, 604], [240, 520]], 0.6), V.coat, { f: 'p1' }),
      layer('t', [flat(rrect(318, 618, 30, 28, 4), V.patch, { rot: 8, at: [333, 632] }), flat(rrect(252, 520, 26, 24, 4), V.patch, { rot: -10, at: [265, 532] })]),
      layer('t', [flatStrip('M 322 624 l 6 -4 M 330 640 l 6 -4 M 340 626 l 4 6', V.coatDeep, 2.4), flatStrip('M 256 528 l 6 4 M 266 540 l 6 -4', V.coatDeep, 2.4)]),
      layer('s2', [flat(ribbon([[244, 600], [300, 608], [356, 600]], 14), C.woodDeep)]),
      layer('t', [flat(rrect(288, 596, 24, 22, 5), C.goldPale), flat(ribbon([[234, 684], [300, 694], [366, 684]], 8), V.coatDeep)]),
      // the tape measure round the neck, hanging down both sides
      layer('s1', [flat(ribbon([[272, 462], [300, 474], [328, 462]], 14), SK.tape), flat(ribbon([[270, 462], [262, 520], [266, 580]], 14), SK.tape), flat(ribbon([[330, 462], [342, 530], [334, 560]], 14), SK.tape)]),
      layer('t', [...[490, 510, 530, 550, 570].map((y) => flat(rrect(259, y, 8, 3, 1), SK.tapeMark)), ...[486, 506, 526, 546].map((y) => flat(rrect(334 + (y - 486) * 0.08, y, 8, 3, 1), SK.tapeMark))]),
    ],
    upperBack: upper(-1), foreBack: fore(-1), upperFront: upper(1), foreFront: fore(1),
    thighBack: thigh(-1), shinBack: shin(-1), thighFront: thigh(1), shinFront: shin(1),
  };
}
export function swindlerBody(V, pose = {}) {
  const { back = [6, 0], front = [-6, 0], legBack = [0, 0], legFront = [0, 0] } = pose;
  const P = bodyParts(V);
  const arm = (s, [sh, el], up, fo) => turn(sh, JOINT.shoulder(s), [turn(el, JOINT.elbow(s), fo), ...up]);
  const leg = (s, [hp, kn], th, sh) => turn(hp, JOINT.hipJ(s), [turn(kn, JOINT.knee(s), sh), ...th]);
  return {
    back: group('arm-back', arm(-1, back, P.upperBack, P.foreBack), `data-pivot="${JOINT.shoulder(-1)}" data-hand="${JOINT.hand(-1)}"`),
    costume: group('costume', [leg(-1, legBack, P.thighBack, P.shinBack), leg(1, legFront, P.thighFront, P.shinFront), ...P.torso]),
    front: group('arm-front', arm(1, front, P.upperFront, P.foreFront), `data-pivot="${JOINT.shoulder(1)}" data-hand="${JOINT.hand(1)}"`),
  };
}

// ---- the sheet entry (variant 'a'; pass variant: 'b' in a spec for the other one) ------
const VA = VARIANTS.a, VB = VARIANTS.b;
const B = (o) => ({ ...brow0(VA), ...o });
export const character = {
  name: '骗子', skeleton: '人形（头、身体、带手肘的两臂、带膝盖的两腿）· 两人同一造型：甲 / 乙 换色', neck: JOINT.neck, headCrop: [50, 0, 500, 480],
  layers({ variant = 'a', look = -1, mood = {}, pose = {}, shut = false } = {}) {
    const V = VARIANTS[variant];
    const h = swindlerHead(V, look, mood), b = swindlerBody(V, pose);
    return [
      { svg: svg(600, 900, [b.back, b.costume]) },
      { svg: svg(600, 900, [group('head', h.head), shut ? group('shut', h.blink) : '']), head: true },
      { svg: svg(600, 900, [b.front]) },
    ];
  },
  moods: [
    ['平常', {}],
    ['谄媚', { look: 1, mood: { mouth: 'grin', lid: 0.36, look: [0.6, -0.2], brow: B({ dy: -62, tilt: -8, arch: 8 }) } }],
    ['惊讶', { look: 0, mood: { mouth: 'o', lid: 0, look: [0, -0.2], brow: B({ dy: -66, tilt: -6, arch: 8 }) } }],
    ['坏笑', { variant: 'b', look: 1, mood: { mouth: 'smirk', lid: 0.44, look: [0.8, 0.3], brow: { ...brow0(VB), tilt: 10 } } }],
    ['慌张', { variant: 'b', look: -1, mood: { mouth: 'frown', lid: 0, look: [-0.8, 0], brow: { ...brow0(VB), dy: -60, tilt: -12, arch: 0 } } }],
    ['闭眼', { shut: true, mood: { mouth: 'grin' } }],
  ],
  poses: [
    ['假装织布', { look: 1, mood: { mouth: 'smirk', look: [0.4, 0.7] }, pose: { front: [-52, -46], back: [40, 44] }, tilt: 4 }],
    ['展示空气布料', { variant: 'b', look: 0, mood: { mouth: 'grin', lid: 0.3, look: [0, -0.4] }, pose: { front: [-118, 8], back: [118, -8], legFront: [-10, 0] } }],
    ['搓手偷笑', { look: 1, mood: { mouth: 'grin', lid: 0.4, look: [0.8, 0.2] }, pose: { front: [26, 92], back: [-26, -92] }, tilt: 6 }],
    ['踮脚溜走', { variant: 'b', look: -1, mood: { mouth: 'smirk', lid: 0.3, look: [-0.8, 0] }, pose: { front: [-30, -40], back: [34, 30], legBack: [22, 30], legFront: [-16, 12] }, tilt: -6 }],
  ],
  palette: [['肤色', SK.skin], ['甲·青外衣', VA.coat], ['甲·珊瑚帽', VA.hat], ['甲·黑发', VA.hair], ['乙·锈红外衣', VB.coat], ['乙·青帽', VB.hat], ['乙·姜色发', VB.hair], ['软尺黄', SK.tape], ['条纹袜', VA.hoseA], ['羽毛', VA.feather]],
};

// ---- the rig: rig({ variant: 'a' | 'b' }) -------------------------------------------------
export function rig({ variant = 'a' } = {}) {
  const V = VARIANTS[variant];
  const P = bodyParts(V);
  const { cx, cy, gap, eye, pupil } = FACE;
  const one = (body) => svg(600, 900, body);
  const eyes = [-1, 1].map((s) => [cx + s * gap, cy, s]);
  const bw = brow0(V);
  const brow = (s) => { const ex = cx + s * gap, y = cy + bw.dy; return flat(ribbon([[ex - s * 15, y + 3], [ex, y - 5], [ex + s * 15, y - 1]], bw.w, 3.5), V.hairDeep); };
  const my = cy + 66;
  const mouths = {
    smile: flat(`M ${cx - 17} ${my - 4} Q ${cx} ${my + 16} ${cx + 17} ${my - 4} Q ${cx} ${my + 4} ${cx - 17} ${my - 4} Z`, C.lip),
    grin: flat(`M ${cx - 26} ${my - 8} Q ${cx} ${my + 30} ${cx + 26} ${my - 8} Q ${cx} ${my - 1} ${cx - 26} ${my - 8} Z`, C.lip) + flat(`M ${cx - 20} ${my - 4} Q ${cx} ${my + 2} ${cx + 20} ${my - 4} Q ${cx} ${my + 9} ${cx - 20} ${my - 4} Z`, '#fff'),
    o: flat(ellipsePath(cx, my + 2, 9, 12), C.lip),
    frown: flat(`M ${cx - 16} ${my + 6} Q ${cx} ${my - 10} ${cx + 16} ${my + 6} Q ${cx} ${my - 2} ${cx - 16} ${my + 6} Z`, C.lip),
    smirk: flat(`M ${cx - 16} ${my + 3} Q ${cx + 2} ${my + 9} ${cx + 19} ${my - 7} Q ${cx + 3} ${my + 1} ${cx - 16} ${my + 3} Z`, C.lip),
  };
  const h = swindlerHead(V, 0, { mouth: 'none', brow: null, pupil: 0.001, lid: 0 });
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
      body: eyes.map(([ex, ey]) => flat(ellipsePath(ex, ey, pupil, pupil * 1.06), SK.iris) + flat(ellipsePath(ex - pupil * 0.34, ey - pupil * 0.38, pupil * 0.3), '#fff', { op: 0.92 })) },
    { id: 'lids', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'shut', body: [h.blink] },
    // their sly resting look: lids a little lowered (the same lid shape face() draws)
    { id: 'lidsHalf', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'half',
      body: [layer('t', eyes.map(([ex, ey]) => { const y = ey - eye[1] + 2 * eye[1] * 0.18; return flat(`M ${ex - eye[0] - 3} ${y} Q ${ex} ${y + eye[1] * 0.28} ${ex + eye[0] + 3} ${y} L ${ex + eye[0] + 3} ${ey - eye[1] - 3} Q ${ex} ${ey - eye[1] - 9} ${ex - eye[0] - 3} ${ey - eye[1] - 3} Z`, SK.skin); }))] },
    { id: 'browL', parent: 'head', pivot: [cx - gap, cy + bw.dy], body: [layer('t', [brow(-1)])] },
    { id: 'browR', parent: 'head', pivot: [cx + gap, cy + bw.dy], body: [layer('t', [brow(1)])] },
    ...Object.entries(mouths).map(([name, body]) => ({ id: `mouth-${name}`, parent: 'head', pivot: [cx, my], show: 'mouth', when: name, body: [body] })),
    { id: 'foreFront', parent: 'upperFront', pivot: JOINT.elbow(1), body: P.foreFront },
    { id: 'upperFront', parent: 'torso', pivot: JOINT.shoulder(1), body: P.upperFront },
  ];
  return { name: 'swindler', variant, size: [600, 900], root: 'torso', defaults: { eyes: 'half', mouth: 'smirk' }, feet: [300, 890], parts: parts.map((p) => ({ ...p, svg: one(p.body), body: undefined })) };
}
