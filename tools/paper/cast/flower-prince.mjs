// 花王子：与 humanoid 同比例；花冠、叶片翻领、透明四翼，不复用 copper-haired crowned prince。
import { C, blob, rrect, ellipsePath, piece, flat, layer, ribbon, group, svg } from '../kit.mjs';
import { face } from '../cast.mjs';
export const FP = { skin: '#f6ddc2', hair: '#d9b45e', hairDeep: '#a7823e', iris: '#4b6c54', coat: '#3f7d69', coatDeep: '#2c5f51', coatPale: '#9cc59b', cream: C.cream, petal: '#e9a6a1', petalPale: '#f6d4bd', gold: C.gold, wing: '#c6e2d4', wingAlt: '#ddd0ec', shoe: '#795540', blush: '#e99682' };
const turn = (deg, at, body) => `<g${deg ? ` transform="rotate(${deg} ${at[0]} ${at[1]})"` : ''}>${Array.isArray(body) ? body.join('') : body}</g>`;
const FACE = { cx: 300, cy: 324, gap: 84, eye: [34, 38], pupil: 24 };
const BROW = { dy: -56, len: 25, tilt: -2, w: 6, color: FP.hairDeep, arch: 4 };
const flower = (x, y, r) => layer('s1', Array.from({ length: 6 }, (_, i) => { const a = i * Math.PI / 3; return flat(ellipsePath(x + Math.cos(a) * r * 0.65, y + Math.sin(a) * r * 0.65, r * 0.48, r * 0.3), FP.petal, { rot: i * 60, at: [x, y] }); }).concat([flat(ellipsePath(x, y, r * 0.3), FP.gold)]));
export function princeHead(look = -1, mood = {}) {
  const f = face({ ...FACE, look: [look * 0.7, 0.08], iris: FP.iris, skin: FP.skin, lidColor: FP.skin, nose: false, mouth: 'smile', my: 62, brow: BROW, cheek: { dx: 118, dy: 52, r: 28, color: FP.blush, op: 0.7 }, ...mood });
  return { blink: f.blink, head: [
    piece(blob([[300, 42], [402, 56], [474, 114], [502, 212], [494, 314], [462, 378], [300, 372], [138, 378], [106, 314], [98, 212], [126, 114], [198, 56]]), FP.hair, { f: 'p0' }),
    layer('s1', [flat(ellipsePath(126, 344, 22, 27), FP.skin), flat(ellipsePath(474, 344, 22, 27), FP.skin)]),
    piece(blob([[300, 148], [390, 158], [452, 212], [474, 302], [460, 374], [410, 422], [300, 438], [190, 422], [140, 374], [126, 302], [148, 212], [210, 158]]), FP.skin, { f: 'p1' }),
    piece(blob([[132, 334], [106, 242], [128, 152], [198, 88], [300, 64], [402, 88], [472, 152], [494, 242], [468, 334], [450, 266], [420, 220], [362, 198], [300, 218], [238, 198], [180, 220], [150, 266]], 0.9), FP.hair, { f: 'p2' }),
    layer('t', [flat(ribbon([[158, 164], [218, 108], [286, 94]], 7, 3), FP.hairDeep), flat(ribbon([[442, 164], [382, 108], [314, 94]], 7, 3), FP.hairDeep)], { op: 0.55 }),
    flower(392, 122, 34), flower(434, 164, 22),
    layer('t', [flat(ribbon([[238, 116], [300, 98], [362, 116]], 9, 7), FP.coatPale), flat(ellipsePath(300, 108, 8), FP.petal)]),
    ...f.open,
  ] };
}
export const JOINT = { neck: [300, 450], hip: [300, 640], shoulder: (s) => [300 + s * 54, 484], elbow: (s) => [300 + s * 72, 574], hand: (s) => [300 + s * 84, 664], hipJ: (s) => [300 + s * 25, 646], knee: (s) => [300 + s * 27, 746], ankle: (s) => [300 + s * 29, 844], wing: [300, 526] };
const wingSide = (s) => {
  const lobe = (dx, dy, rx, ry, rot, color) => flat(ellipsePath(300 + s * dx, 526 + dy, rx, ry), color, { rot: rot * s, at: [300 + s * dx, 526 + dy] });
  return [layer('t', [lobe(104, -106, 55, 132, 32, FP.wing), lobe(152, -38, 43, 104, 57, FP.wingAlt)], { op: 0.48 }),
    layer('t', [flat(ribbon([[300 + s * 6, 526], [300 + s * 96, 422], [300 + s * 130, 326]], 5, 2), FP.coatPale), flat(ribbon([[300 + s * 12, 520], [300 + s * 154, 488], [300 + s * 192, 466]], 5, 2), FP.coatPale), flat(ellipsePath(300 + s * 106, 430, 9, 17), FP.petalPale, { rot: 30 * s, at: [300 + s * 106, 430] })], { op: 0.72 })];
};
export function bodyParts() {
  const upper = (s) => { const p = JOINT.shoulder(s), e = JOINT.elbow(s); return [piece(ribbon([p, e], 27, 23), FP.coat, { f: 'p0' }), layer('s1', [flat(ellipsePath(p[0], p[1], 18), FP.coat), flat(ellipsePath(e[0], e[1], 13), FP.coat)])]; };
  const fore = (s) => { const e = JOINT.elbow(s), h = JOINT.hand(s); return [piece(ribbon([[e[0], e[1] - 3], h], 20, 16), FP.coat, { f: 'p0' }), layer('s1', [flat(ellipsePath(h[0], h[1], 16, 17), FP.skin)]), layer('t', [flat(ellipsePath(h[0], h[1] - 23, 16, 6), FP.cream)])]; };
  const thigh = (s) => { const hp = JOINT.hipJ(s), k = JOINT.knee(s); return [piece(ribbon([hp, k], 30, 24), FP.cream, { f: 'p0' }), layer('s1', [flat(ellipsePath(k[0], k[1], 14), FP.cream)])]; };
  const shin = (s) => { const k = JOINT.knee(s), a = JOINT.ankle(s); return [piece(ribbon([[k[0], k[1] - 3], a], 21, 18), FP.cream, { f: 'p0' }), layer('s1', [flat(blob([[a[0] - s * 20, 888], [a[0] - s * 22, 854], [a[0] - s * 4, 836], [a[0] + s * 22, 842], [a[0] + s * 39, 875], [a[0] + s * 31, 888]], 0.85), FP.shoe)]), layer('t', [flat(ribbon([[a[0] - s * 18, 846], [a[0] + s * 12, 840], [a[0] + s * 24, 852]], 6), FP.hairDeep)])]; };
  return { wingBack: wingSide(-1), wingFront: wingSide(1), torso: [
    piece(blob([[286, 424], [314, 424], [316, 468], [284, 468]], 0.4), FP.skin, { f: 'p0' }),
    piece(blob([[248, 462], [352, 462], [368, 530], [356, 606], [384, 690], [300, 706], [216, 690], [244, 606], [232, 530]], 0.65), FP.coat, { f: 'p1' }),
    layer('t', [flat(ribbon([[220, 684], [264, 696], [300, 690], [336, 696], [380, 684]], 8), FP.coatPale), flat(ribbon([[300, 508], [300, 686]], 6), FP.coatDeep)]),
    layer('s2', [flat(blob([[300, 472], [252, 456], [226, 480], [260, 516], [300, 500]]), FP.coatPale), flat(blob([[300, 472], [348, 456], [374, 480], [340, 516], [300, 500]]), FP.coatPale)]),
    layer('t', [flat(ribbon([[268, 472], [300, 492], [332, 472]], 5), FP.cream), [526, 562, 598, 634].map((y) => flat(ellipsePath(300, y, 5), FP.gold))]),
    layer('s1', [flat(ribbon([[246, 602], [300, 614], [354, 602]], 15), FP.hairDeep), flat(rrect(286, 598, 28, 28, 5), FP.gold)]),
  ], upperBack: upper(-1), foreBack: fore(-1), upperFront: upper(1), foreFront: fore(1), thighBack: thigh(-1), shinBack: shin(-1), thighFront: thigh(1), shinFront: shin(1) };
}
export function princeBody(pose = {}) {
  const { back = [6, 0], front = [-6, 0], legBack = [0, 0], legFront = [0, 0], wings = 0 } = pose, P = bodyParts();
  const arm = (s, [sh, el], up, fo) => turn(sh, JOINT.shoulder(s), [turn(el, JOINT.elbow(s), fo), ...up]);
  const leg = (s, [hp, kn], th, sh) => turn(hp, JOINT.hipJ(s), [turn(kn, JOINT.knee(s), sh), ...th]);
  const wing = (s, id) => turn(wings * s, [300 + s * 8, 526], P[id]);
  return { back: group('wings-back', [wing(-1, 'wingBack'), wing(1, 'wingFront'), arm(-1, back, P.upperBack, P.foreBack)], `data-pivot="${JOINT.shoulder(-1)}" data-hand="${JOINT.hand(-1)}"`), costume: group('costume', [leg(-1, legBack, P.thighBack, P.shinBack), leg(1, legFront, P.thighFront, P.shinFront), ...P.torso]), front: group('arm-front', arm(1, front, P.upperFront, P.foreFront), `data-pivot="${JOINT.shoulder(1)}" data-hand="${JOINT.hand(1)}"`) };
}
const mouths = (cx, my) => ({ smile: flat(`M ${cx - 17} ${my - 4} Q ${cx} ${my + 16} ${cx + 17} ${my - 4} Q ${cx} ${my + 4} ${cx - 17} ${my - 4} Z`, C.lip), grin: flat(`M ${cx - 26} ${my - 8} Q ${cx} ${my + 30} ${cx + 26} ${my - 8} Q ${cx} ${my - 1} ${cx - 26} ${my - 8} Z`, C.lip) + flat(`M ${cx - 20} ${my - 4} Q ${cx} ${my + 2} ${cx + 20} ${my - 4} Q ${cx} ${my + 9} ${cx - 20} ${my - 4} Z`, '#fff'), o: flat(ellipsePath(cx, my + 2, 9, 12), C.lip), frown: flat(`M ${cx - 16} ${my + 6} Q ${cx} ${my - 10} ${cx + 16} ${my + 6} Q ${cx} ${my - 2} ${cx - 16} ${my + 6} Z`, C.lip) });
export const character = {
  name: '花王子', skeleton: '人形（头、身体、双臂、双腿，另有透明双翼）', neck: JOINT.neck, headCrop: [50, 0, 500, 470],
  layers({ look = -1, mood = {}, pose = {}, shut = false } = {}) { const h = princeHead(look, mood), b = princeBody(pose); return [{ svg: svg(600, 900, [b.back, b.costume]) }, { svg: svg(600, 900, [group('head', h.head), shut ? group('shut', h.blink) : '']), head: true }, { svg: svg(600, 900, [b.front]) }]; },
  moods: [['平常', {}], ['开心', { look: 0, mood: { mouth: 'grin', look: [0, -0.2] } }], ['惊讶', { mood: { mouth: 'o', look: [0, -0.3] } }], ['着迷', { look: 1, mood: { mouth: 'smile', look: [0.6, 0.35], cheek: { dx: 118, dy: 52, r: 34, color: FP.blush, op: 0.95 } } }], ['担心', { look: -1, mood: { mouth: 'frown', look: [-0.4, 0.5], brow: { ...BROW, tilt: -12, arch: 0 } } }], ['闭眼', { shut: true }]],
  poses: [['伸手邀请', { look: 1, mood: { mouth: 'smile' }, pose: { front: [-60, -18], wings: 8 }, tilt: 5 }], ['致意', { look: 1, mood: { mouth: 'grin' }, pose: { front: [-96, -44], back: [12, 0], wings: -6 }, tilt: 6 }], ['轻跃', { look: 1, pose: { front: [-36, -18], back: [36, 18], legBack: [20, 28], legFront: [-24, -12], wings: 18 }, tilt: -4 }], ['指向花国', { look: 1, mood: { mouth: 'o', look: [0.8, -0.4] }, pose: { front: [-102, 2], back: [14, 0], wings: 10 }, tilt: -3 }]],
  palette: [['肤色', FP.skin], ['浅金发', FP.hair], ['发丝深金', FP.hairDeep], ['花冠粉', FP.petal], ['花瓣米白', FP.petalPale], ['叶绿衣', FP.coat], ['翻领浅绿', FP.coatPale], ['翅膜薄荷', FP.wing], ['翅膜淡紫', FP.wingAlt], ['瞳色', FP.iris]],
};
export function rig() {
  const P = bodyParts(), { cx, cy, gap, eye, pupil } = FACE, my = cy + 62, eyes = [-1, 1].map((s) => [cx + s * gap, cy]);
  const brow = (s) => { const ex = cx + s * gap, y = cy + BROW.dy, l = BROW.len * 0.55; return flat(ribbon([[ex - s * l, y + BROW.tilt], [ex, y - BROW.arch], [ex + s * l, y - BROW.tilt * 0.6]], BROW.w, BROW.w * 0.55), BROW.color); };
  const h = princeHead(0, { mouth: 'none', brow: null, pupil: 0.001 });
  const parts = [{ id: 'wingBack', parent: 'torso', pivot: [292, 526], body: P.wingBack }, { id: 'wingFront', parent: 'torso', pivot: [308, 526], body: P.wingFront }, { id: 'foreBack', parent: 'upperBack', pivot: JOINT.elbow(-1), body: P.foreBack }, { id: 'upperBack', parent: 'torso', pivot: JOINT.shoulder(-1), body: P.upperBack }, { id: 'shinBack', parent: 'thighBack', pivot: JOINT.knee(-1), body: P.shinBack }, { id: 'thighBack', parent: 'torso', pivot: JOINT.hipJ(-1), body: P.thighBack }, { id: 'shinFront', parent: 'thighFront', pivot: JOINT.knee(1), body: P.shinFront }, { id: 'thighFront', parent: 'torso', pivot: JOINT.hipJ(1), body: P.thighFront }, { id: 'torso', parent: null, pivot: JOINT.hip, body: P.torso }, { id: 'head', parent: 'torso', pivot: JOINT.neck, body: h.head },
    { id: 'pupils', parent: 'head', pivot: [cx, cy], slide: [eye[0] - pupil - 1, eye[1] - pupil - 1], body: eyes.map(([ex, ey]) => flat(ellipsePath(ex, ey, pupil, pupil * 1.06), FP.iris) + flat(ellipsePath(ex - pupil * 0.34, ey - pupil * 0.38, pupil * 0.3), '#fff', { op: 0.92 })) }, { id: 'lids', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'shut', body: [h.blink] }, { id: 'browL', parent: 'head', pivot: [cx - gap, cy + BROW.dy], body: [brow(-1)] }, { id: 'browR', parent: 'head', pivot: [cx + gap, cy + BROW.dy], body: [brow(1)] },
    ...Object.entries(mouths(cx, my)).map(([name, body]) => ({ id: `mouth-${name}`, parent: 'head', pivot: [cx, my], show: 'mouth', when: name, body: [body] })), { id: 'upperFront', parent: 'torso', pivot: JOINT.shoulder(1), body: P.upperFront }, { id: 'foreFront', parent: 'upperFront', pivot: JOINT.elbow(1), body: P.foreFront }];
  return { name: 'flower-prince', size: [600, 900], root: 'torso', feet: [300, 888], parts: parts.map((p) => ({ ...p, svg: svg(600, 900, p.body), body: undefined })) };
}
