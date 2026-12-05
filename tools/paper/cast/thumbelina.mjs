// 拇指姑娘：与其他人形共用 600×900、大头比例。栗色双辫、雏菊花饰；她生在郁金香里，所以穿一条郁金香花瓣裙、叶子领和花瓣小鞋。
import { C, blob, rrect, ellipsePath, piece, flat, layer, ribbon, group, svg } from '../kit.mjs';
import { face } from '../cast.mjs';

export const TH = {
  skin: C.snow, hair: '#95533f', hairDeep: '#65382f', iris: '#315f62',
  dress: '#e8899a', dressDeep: '#c4647a', dressPale: '#f7c6cc', cream: C.cream,
  leaf: '#7fa865', leafDeep: '#5c8a4b', flower: C.white, flowerHeart: C.mustard, shoe: '#b65a70', blush: '#e88875',
};
const turn = (deg, at, body) => `<g${deg ? ` transform="rotate(${deg} ${at[0]} ${at[1]})"` : ''}>${Array.isArray(body) ? body.join('') : body}</g>`;
const FACE = { cx: 300, cy: 324, gap: 84, eye: [34, 38], pupil: 24 };
const BROW = { dy: -56, len: 25, tilt: -3, w: 6, color: TH.hairDeep, arch: 4 };
const daisy = (x, y, s = 1) => layer('s1', Array.from({ length: 8 }, (_, i) => {
  const a = i * Math.PI / 4;
  return flat(ellipsePath(x + Math.cos(a) * 17 * s, y + Math.sin(a) * 17 * s, 9 * s, 6 * s), TH.flower, { rot: i * 45, at: [x, y] });
}).concat([flat(ellipsePath(x, y, 8 * s), TH.flowerHeart)]));

export function thumbelinaHead(look = -1, mood = {}) {
  const f = face({ ...FACE, look: [look * 0.7, 0.08], iris: TH.iris, skin: TH.skin, lidColor: TH.skin, nose: false, mouth: 'smile', my: 62,
    brow: BROW, cheek: { dx: 118, dy: 52, r: 28, color: TH.blush, op: 0.7 }, ...mood });
  const braid = (s) => [
    layer('p0', [flat(ellipsePath(300 + s * 178, 408, 27, 32), TH.hair)]),
    ...[0, 1, 2].map((i) => flat(ellipsePath(300 + s * (184 + i * 3), 442 + i * 25, 23 - i * 3, 18), TH.hair)),
    layer('t', [flat(ribbon([[300 + s * 168, 438], [300 + s * 192, 450], [300 + s * 172, 470]], 5, 3), TH.hairDeep)]),
    flat(ribbon([[300 + s * 180, 490], [300 + s * 192, 502]], 9, 7), TH.dressDeep),
    flat(blob([[300 + s * 180, 502], [300 + s * 164, 522], [300 + s * 182, 534], [300 + s * 198, 516]], 0.8), TH.dressPale),
  ];
  const head = [
    ...braid(-1), ...braid(1),
    piece(blob([[300, 40], [404, 54], [480, 112], [504, 216], [496, 320], [466, 388], [300, 380], [134, 388], [104, 320], [96, 216], [120, 112], [196, 54]]), TH.hair, { f: 'p0' }),
    layer('s1', [flat(ellipsePath(126, 344, 23, 28), TH.skin), flat(ellipsePath(474, 344, 23, 28), TH.skin)]),
    piece(blob([[300, 148], [390, 158], [452, 212], [474, 302], [460, 374], [410, 422], [300, 438], [190, 422], [140, 374], [126, 302], [148, 212], [210, 158]]), TH.skin, { f: 'p1' }),
    piece(blob([[132, 338], [104, 244], [122, 154], [190, 88], [300, 62], [410, 88], [478, 154], [496, 244], [468, 338], [454, 276], [430, 238], [382, 216], [318, 224], [300, 202], [282, 224], [218, 216], [170, 238], [146, 276]], 0.9), TH.hair, { f: 'p2' }),
    layer('t', [flat(ribbon([[154, 172], [208, 110], [280, 92]], 7, 3), TH.hairDeep), flat(ribbon([[446, 172], [392, 110], [320, 92]], 7, 3), TH.hairDeep)], { op: 0.55 }),
    daisy(430, 138, 1.1),
    ...f.open,
  ];
  return { head, blink: f.blink };
}

export const JOINT = {
  neck: [300, 450], hip: [300, 640],
  shoulder: (s) => [300 + s * 54, 484], elbow: (s) => [300 + s * 72, 574], hand: (s) => [300 + s * 84, 664],
  hipJ: (s) => [300 + s * 24, 646], knee: (s) => [300 + s * 25, 745], ankle: (s) => [300 + s * 26, 845],
};
export function bodyParts() {
  const upper = (s) => {
    const p = JOINT.shoulder(s), e = JOINT.elbow(s);
    return [piece(ribbon([[p[0], p[1] + 2], e], 25, 21), TH.skin, { f: 'p0' }),
      layer('s1', [flat(ellipsePath(p[0], p[1] + 4, 27, 25), TH.dress), flat(blob([[p[0] - s * 25, p[1] - 8], [p[0] + s * 20, p[1] - 20], [p[0] + s * 35, p[1] + 8], [p[0] + s * 20, p[1] + 38], [p[0] - s * 18, p[1] + 30]], 0.8), TH.dressPale)])];
  };
  const fore = (s) => {
    const e = JOINT.elbow(s), h = JOINT.hand(s);
    return [piece(ribbon([[e[0], e[1] - 4], [h[0], h[1] - 16]], 20, 16), TH.skin, { f: 'p0' }),
      layer('s1', [flat(ellipsePath(h[0], h[1], 17, 18), TH.skin)]),
      layer('t', [flat(ellipsePath(h[0], h[1] - 25, 17, 7), TH.cream)])];
  };
  const thigh = (s) => {
    const hp = JOINT.hipJ(s), k = JOINT.knee(s);
    return [piece(ribbon([hp, k], 25, 21), TH.skin, { f: 'p0' }), layer('t', [flat(ellipsePath(k[0], k[1] + 5, 14, 8), TH.cream)])];
  };
  const shin = (s) => {
    const k = JOINT.knee(s), a = JOINT.ankle(s);
    return [piece(ribbon([[k[0], k[1] - 4], [a[0], 849]], 19, 17), TH.cream, { f: 'p0' }),
      layer('s1', [flat(blob([[a[0] - s * 20, 890], [a[0] - s * 22, 856], [a[0] - s * 4, 838], [a[0] + s * 22, 846], [a[0] + s * 40, 874], [a[0] + s * 32, 890]], 0.85), TH.shoe)]),
      layer('t', [flat(ribbon([[a[0] - s * 20, 848], [a[0] + s * 14, 842], [a[0] + s * 26, 852]], 7), TH.hairDeep)])];
  };
  return {
    torso: [
      piece(blob([[286, 424], [314, 424], [316, 466], [284, 466]], 0.4), TH.skin, { f: 'p0' }),
      // a leaf-green bodice and a skirt of tulip petals, pointed at the hem
      piece(blob([[256, 462], [344, 462], [354, 520], [348, 566], [252, 566], [246, 520]], 0.7), TH.leaf, { f: 'p1' }),
      piece(blob([[300, 548], [354, 600], [378, 700], [336, 738], [300, 716], [264, 738], [222, 700], [246, 600]], 0.7), TH.dressDeep, { f: 'p0' }),
      piece(blob([[262, 548], [226, 604], [190, 708], [232, 736], [278, 716], [298, 640], [292, 560]], 0.7), TH.dress, { f: 'p2' }),
      piece(blob([[338, 548], [374, 604], [410, 708], [368, 736], [322, 716], [302, 640], [308, 560]], 0.7), TH.dress, { f: 'p3' }),
      piece(blob([[300, 584], [338, 644], [336, 720], [300, 748], [264, 720], [262, 644]], 0.7), TH.dress, { f: 'p1' }),
      layer('t', [flat(ribbon([[248, 600], [228, 680], [212, 716]], 6, 3), TH.dressPale), flat(ribbon([[352, 600], [372, 680], [388, 716]], 6, 3), TH.dressPale), flat(ribbon([[300, 610], [300, 700]], 6, 3), TH.dressPale)], { op: 0.8 }),
      layer('t', [flat(ribbon([[250, 560], [300, 570], [350, 560]], 10), TH.leafDeep)]),
      daisy(300, 566, 0.8),
      // two leaves for a collar
      layer('s2', [flat(blob([[300, 470], [262, 452], [222, 462], [240, 492], [286, 494]], 0.8), TH.leaf), flat(blob([[300, 470], [338, 452], [378, 462], [360, 492], [314, 494]], 0.8), TH.leaf)]),
      layer('t', [flat(ribbon([[296, 476], [258, 468], [232, 468]], 3, 2), TH.leafDeep), flat(ribbon([[304, 476], [342, 468], [368, 468]], 3, 2), TH.leafDeep)], { op: 0.8 }),
    ],
    upperBack: upper(-1), foreBack: fore(-1), upperFront: upper(1), foreFront: fore(1),
    thighBack: thigh(-1), shinBack: shin(-1), thighFront: thigh(1), shinFront: shin(1),
  };
}
export function thumbelinaBody(pose = {}) {
  const { back = [6, 0], front = [-6, 0], legBack = [0, 0], legFront = [0, 0] } = pose;
  const P = bodyParts();
  const arm = (s, [sh, el], up, fo) => turn(sh, JOINT.shoulder(s), [turn(el, JOINT.elbow(s), fo), ...up]);
  const leg = (s, [hp, kn], th, sh) => turn(hp, JOINT.hipJ(s), [turn(kn, JOINT.knee(s), sh), ...th]);
  return {
    back: group('arm-back', arm(-1, back, P.upperBack, P.foreBack), `data-pivot="${JOINT.shoulder(-1)}" data-hand="${JOINT.hand(-1)}"`),
    costume: group('costume', [leg(-1, legBack, P.thighBack, P.shinBack), leg(1, legFront, P.thighFront, P.shinFront), ...P.torso]),
    front: group('arm-front', arm(1, front, P.upperFront, P.foreFront), `data-pivot="${JOINT.shoulder(1)}" data-hand="${JOINT.hand(1)}"`),
  };
}
const mouthShapes = (cx, my) => ({
  smile: flat(`M ${cx - 17} ${my - 4} Q ${cx} ${my + 16} ${cx + 17} ${my - 4} Q ${cx} ${my + 4} ${cx - 17} ${my - 4} Z`, C.lip),
  grin: flat(`M ${cx - 26} ${my - 8} Q ${cx} ${my + 30} ${cx + 26} ${my - 8} Q ${cx} ${my - 1} ${cx - 26} ${my - 8} Z`, C.lip) + flat(`M ${cx - 20} ${my - 4} Q ${cx} ${my + 2} ${cx + 20} ${my - 4} Q ${cx} ${my + 9} ${cx - 20} ${my - 4} Z`, '#fff'),
  o: flat(ellipsePath(cx, my + 2, 9, 12), C.lip),
  frown: flat(`M ${cx - 16} ${my + 6} Q ${cx} ${my - 10} ${cx + 16} ${my + 6} Q ${cx} ${my - 2} ${cx - 16} ${my + 6} Z`, C.lip),
});
export const character = {
  name: '拇指姑娘', skeleton: '人形（头、双辫、身体、带手肘的两臂、带膝盖的两腿）', neck: JOINT.neck, headCrop: [60, 0, 480, 560],
  layers({ look = -1, mood = {}, pose = {}, shut = false } = {}) {
    const h = thumbelinaHead(look, mood), b = thumbelinaBody(pose);
    return [{ svg: svg(600, 900, [b.back, b.costume]) }, { svg: svg(600, 900, [group('head', h.head), shut ? group('shut', h.blink) : '']), head: true }, { svg: svg(600, 900, [b.front]) }];
  },
  moods: [
    ['平常', {}], ['开心', { look: 0, mood: { mouth: 'grin', look: [0, -0.2] } }],
    ['惊讶', { look: 0, mood: { mouth: 'o', look: [0, -0.3] } }], ['害羞', { look: 1, mood: { mouth: 'smile', look: [0.5, 0.4], cheek: { dx: 118, dy: 52, r: 34, color: TH.blush, op: 0.95 } } }],
    ['担心', { look: -1, mood: { mouth: 'frown', look: [-0.4, 0.5], brow: { ...BROW, tilt: -12, arch: 0 } } }], ['闭眼', { shut: true }],
  ],
  poses: [
    ['打招呼', { look: 1, mood: { mouth: 'grin' }, pose: { front: [-92, -52], back: [10, 0] }, tilt: 7 }],
    ['提着裙摆', { look: -1, pose: { front: [-28, 26], back: [28, -26] }, tilt: -3 }],
    ['伸手邀请', { look: 1, pose: { front: [-52, -34], legFront: [-8, 4] }, tilt: 5 }],
    ['轻快走路', { look: 1, pose: { back: [-22, -12], front: [24, 12], legBack: [18, 12], legFront: [-20, 8] }, tilt: 3 }],
  ],
  palette: [['肤色', TH.skin], ['栗色发', TH.hair], ['发丝深棕', TH.hairDeep], ['郁金香粉', TH.dress], ['花瓣深粉', TH.dressDeep], ['叶子绿', TH.leaf], ['雏菊白', TH.flower], ['花心黄', TH.flowerHeart], ['瞳色', TH.iris]],
};
export function rig() {
  const P = bodyParts(), { cx, cy, gap, eye, pupil } = FACE, my = cy + 62;
  const eyes = [-1, 1].map((s) => [cx + s * gap, cy]);
  const brow = (s) => { const ex = cx + s * gap, y = cy + BROW.dy, l = BROW.len * 0.55; return flat(ribbon([[ex - s * l, y + BROW.tilt], [ex, y - BROW.arch], [ex + s * l, y - BROW.tilt * 0.6]], BROW.w, BROW.w * 0.55), BROW.color); };
  const h = thumbelinaHead(0, { mouth: 'none', brow: null, pupil: 0.001 });
  const parts = [
    { id: 'foreBack', parent: 'upperBack', pivot: JOINT.elbow(-1), body: P.foreBack }, { id: 'upperBack', parent: 'torso', pivot: JOINT.shoulder(-1), body: P.upperBack },
    { id: 'shinBack', parent: 'thighBack', pivot: JOINT.knee(-1), body: P.shinBack }, { id: 'thighBack', parent: 'torso', pivot: JOINT.hipJ(-1), body: P.thighBack },
    { id: 'shinFront', parent: 'thighFront', pivot: JOINT.knee(1), body: P.shinFront }, { id: 'thighFront', parent: 'torso', pivot: JOINT.hipJ(1), body: P.thighFront },
    { id: 'torso', parent: null, pivot: JOINT.hip, body: P.torso }, { id: 'head', parent: 'torso', pivot: JOINT.neck, body: h.head },
    { id: 'pupils', parent: 'head', pivot: [cx, cy], slide: [eye[0] - pupil - 1, eye[1] - pupil - 1], body: eyes.map(([ex, ey]) => flat(ellipsePath(ex, ey, pupil, pupil * 1.06), TH.iris) + flat(ellipsePath(ex - pupil * 0.34, ey - pupil * 0.38, pupil * 0.3), '#fff', { op: 0.92 })) },
    { id: 'lids', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'shut', body: [h.blink] },
    { id: 'browL', parent: 'head', pivot: [cx - gap, cy + BROW.dy], body: [brow(-1)] }, { id: 'browR', parent: 'head', pivot: [cx + gap, cy + BROW.dy], body: [brow(1)] },
    ...Object.entries(mouthShapes(cx, my)).map(([name, body]) => ({ id: `mouth-${name}`, parent: 'head', pivot: [cx, my], show: 'mouth', when: name, body: [body] })),
    { id: 'foreFront', parent: 'upperFront', pivot: JOINT.elbow(1), body: P.foreFront }, { id: 'upperFront', parent: 'torso', pivot: JOINT.shoulder(1), body: P.upperFront },
  ];
  return { name: 'thumbelina', size: [600, 900], root: 'torso', feet: [300, 890], parts: parts.map((p) => ({ ...p, svg: svg(600, 900, p.body), body: undefined })) };
}
