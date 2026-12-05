// 丑小鸭：软灰的乱绒毛、偏大的身子和一双总是有点不安的大眼睛。
// 鸟骨架：头、躯干、两翼、尾羽、两腿；脸沿用宇宙的大眼低位置画法。
import { C, blob, poly, ellipsePath, piece, flat, flatStrip, layer, ribbon, group, svg } from '../kit.mjs';
import { face } from '../cast.mjs';

export const DUCK = {
  feather: '#8f8b88', featherDeep: '#6b6764', featherPale: '#b8b1a8', down: '#cfc8bc',
  iris: '#4a3d35', beak: '#dc9b55', beakDeep: '#b0703a', cheek: '#e0907e', leg: '#d88a45', foot: '#e39a4e',
};
const turn = (deg, at, body) => `<g${deg ? ` transform="rotate(${deg} ${at[0]} ${at[1]})"` : ''}>${Array.isArray(body) ? body.join('') : body}</g>`;
// The family face: big low-set eyes, far apart. The mouth sits on the bill (MY below the eyes).
const FACE = { cx: 300, cy: 318, gap: 82, eye: [34, 38], pupil: 24 };
const MY = 86;
// resting brows: a little worried (inner ends raised)
const BROW = { dy: -56, len: 26, tilt: -7, w: 6, color: '#55504d', arch: 3 };
// a fluffy outline: an ellipse with small soft bumps all round and a few bigger scruffy tufts
const fluff = (cx, cy, rx, ry, n, amp, tufts = []) => blob(Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2 - Math.PI / 2, t = tufts.find(([k]) => k === i);
  const r = 1 + (i % 2 ? -amp : amp) + (t ? t[1] : 0);
  return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r];
}), 1);

function bill() {
  return [
    // a wide, soft duck bill whose corners turn up a little
    piece(blob([[300, 370], [348, 372], [388, 384], [394, 400], [366, 418], [300, 424], [234, 418], [206, 400], [212, 384], [252, 372]], 0.8), DUCK.beak, { f: 's1' }),
    layer('t', [flat(ribbon([[222, 404], [262, 416], [300, 420], [338, 416], [378, 404]], 7, 7), DUCK.beakDeep), flat(ellipsePath(284, 384, 3.4, 2.6), DUCK.beakDeep), flat(ellipsePath(316, 384, 3.4, 2.6), DUCK.beakDeep), flat(ellipsePath(300, 378, 22, 4.5), '#efc08a')], { op: 0.9 }),
  ];
}

export function ducklingHead(look = -1, mood = {}) {
  const f = face({ ...FACE, look: [look * 0.65, 0.12], iris: DUCK.iris, skin: DUCK.feather, lidColor: DUCK.feather,
    nose: false, mouth: 'none', my: MY, mouthColor: DUCK.beakDeep, brow: BROW, cheek: { dx: 116, dy: 50, r: 26, ry: 19, color: DUCK.cheek, op: 0.7 }, ...mood });
  const head = [
    // a scruffy halo of down, a shade darker, then the round head on it
    piece(fluff(300, 292, 182, 162, 30, 0.035, [[1, 0.07], [4, 0.06], [9, 0.05], [21, 0.06], [26, 0.07]]), DUCK.featherDeep, { f: 'p0' }),
    piece(blob([[300, 140], [392, 152], [454, 204], [476, 290], [462, 372], [412, 428], [300, 448], [188, 428], [138, 372], [124, 290], [146, 204], [208, 152]], 1), DUCK.feather, { f: 'p1' }),
    // a messy tuft that will not lie flat
    layer('s2', [
      flat(ribbon([[288, 156], [276, 118], [254, 92], [240, 98]], 18, 6), DUCK.feather),
      flat(ribbon([[302, 154], [306, 110], [322, 80], [344, 82], [346, 98]], 18, 6), DUCK.feather),
      flat(ribbon([[318, 160], [346, 132], [376, 122]], 14, 5), DUCK.feather),
    ]),
    layer('t', [flat(ribbon([[180, 210], [208, 186], [240, 178]], 6, 3), DUCK.down), flat(ribbon([[420, 214], [396, 190], [366, 182]], 6, 3), DUCK.down), flat(ribbon([[150, 330], [160, 300]], 5, 3), DUCK.down), flat(ribbon([[450, 330], [440, 300]], 5, 3), DUCK.down)], { op: 0.7 }),
    ...bill(),
    ...f.open,
  ];
  return { head, blink: f.blink };
}

export const JOINT = { neck: [300, 446], hip: [300, 680], shoulder: (s) => [300 + s * 92, 518], elbow: (s) => [300 + s * 124, 626], wing: (s) => [300 + s * 140, 690], hipJ: (s) => [300 + s * 38, 682], knee: (s) => [300 + s * 42, 780], ankle: (s) => [300 + s * 46, 864] };

export function bodyParts() {
  const wing = (s) => [
    piece(blob([[300 + s * 66, 500], [300 + s * 116, 506], [300 + s * 156, 554], [300 + s * 170, 630], [300 + s * 142, 696], [300 + s * 96, 716], [300 + s * 60, 674], [300 + s * 48, 572]], 0.82), s < 0 ? DUCK.featherDeep : DUCK.feather, { f: s < 0 ? 'p0' : 'p1' }),
    layer('t', [flat(ribbon([[300 + s * 94, 564], [300 + s * 116, 626], [300 + s * 102, 680]], 8, 4), DUCK.featherPale), flat(ribbon([[300 + s * 120, 576], [300 + s * 138, 634], [300 + s * 124, 678]], 6, 3), DUCK.featherPale)], { op: 0.65 }),
  ];
  const leg = (s) => {
    const h = JOINT.hipJ(s), k = JOINT.knee(s), a = JOINT.ankle(s);
    return [
      piece(ribbon([[h[0], h[1] - 14], [k[0], k[1]], [a[0], a[1] - 8]], 22, 17), DUCK.leg, { f: 'p0' }),
      // a big webbed foot: three rounded toes, turned a little outwards
      layer('s1', [flat(blob([[a[0] - 12, 850], [a[0] + 12, 850], [a[0] + s * 40 + 6, 868], [a[0] + s * 50, 884], [a[0] + s * 30, 878], [a[0] + s * 14, 888], [a[0], 880], [a[0] - s * 14, 888], [a[0] - s * 30, 880], [a[0] - s * 30, 866]].map(([x, y]) => [x, y]), 0.7), DUCK.foot)]),
      layer('t', [flat(ribbon([[a[0], 856], [a[0] + s * 30, 876]], 3, 2), DUCK.beakDeep), flat(ribbon([[a[0], 856], [a[0] + s * 4, 882]], 3, 2), DUCK.beakDeep)], { op: 0.6 }),
    ];
  };
  return {
    wingBack: wing(-1), legBack: leg(-1), legFront: leg(1),
    tailFeathers: [
      piece(blob([[262, 640], [218, 600], [176, 614], [206, 662], [168, 676], [226, 702], [280, 704]], 0.7), DUCK.featherDeep, { f: 'p0' }),
      layer('t', [flat(ribbon([[206, 648], [250, 674], [272, 692]], 6, 3), DUCK.featherPale)], { op: 0.55 }),
    ],
    torso: [
      piece(blob([[284, 424], [316, 424], [322, 478], [278, 478]], 0.45), DUCK.featherPale, { f: 'p0' }),
      piece(fluff(300, 592, 160, 136, 26, 0.03, [[7, 0.05], [19, 0.05]]), DUCK.feather, { f: 'p1' }),
      piece(fluff(300, 604, 96, 92, 18, 0.03), DUCK.down, { f: 's1' }),
      layer('t', [
        flat(blob([[252, 548], [276, 566], [300, 552], [324, 566], [348, 548], [340, 580], [300, 596], [260, 580]], 0.9), DUCK.featherPale),
        flat(blob([[238, 604], [268, 622], [300, 608], [332, 622], [362, 604], [348, 638], [300, 654], [252, 638]], 0.9), DUCK.featherPale),
        ...[[[194, 548], [218, 586], [210, 624]], [[406, 548], [382, 586], [390, 624]], [[230, 662], [258, 684], [286, 690]], [[370, 662], [342, 684], [314, 690]]].map((p) => flat(ribbon(p, 7, 3), DUCK.featherDeep)),
      ], { op: 0.68 }),
    ],
    wingFront: wing(1),
  };
}

export function ducklingBody(pose = {}) {
  const { back = 0, front = 0, legBack = 0, legFront = 0, tail = 0 } = pose, P = bodyParts();
  return {
    back: group('wing-back', turn(back, JOINT.shoulder(-1), P.wingBack), `data-pivot="${JOINT.shoulder(-1)}" data-hand="${JOINT.wing(-1)}"`),
    costume: group('costume', [turn(legBack, JOINT.hipJ(-1), P.legBack), turn(legFront, JOINT.hipJ(1), P.legFront), turn(tail, [270, 664], P.tailFeathers), ...P.torso]),
    front: group('wing-front', turn(front, JOINT.shoulder(1), P.wingFront), `data-pivot="${JOINT.shoulder(1)}" data-hand="${JOINT.wing(1)}"`),
  };
}

export const character = {
  name: '丑小鸭', skeleton: '鸟（头、身体、两翼、尾羽、两腿）', neck: JOINT.neck, headCrop: [70, 50, 460, 410],
  layers({ look = -1, mood = {}, pose = {}, shut = false } = {}) {
    const h = ducklingHead(look, mood), b = ducklingBody(pose);
    return [{ svg: svg(600, 900, [b.back, b.costume]) }, { svg: svg(600, 900, [group('head', h.head), shut ? group('shut', h.blink) : '']), head: true }, { svg: svg(600, 900, [b.front]) }];
  },
  moods: [
    ['平常', {}], ['开心', { look: 1, mood: { mouth: 'grin', brow: BROW } }],
    ['惊讶', { look: 0, mood: { mouth: 'o', brow: { ...BROW, dy: -64, arch: 8 } } }],
    ['委屈', { look: -1, mood: { mouth: 'frown', look: [-0.4, 0.55], brow: { dy: -49, len: 25, tilt: 12, w: 6, color: DUCK.featherDeep, arch: 2 }, cheek: { dx: 111, dy: 48, r: 29, ry: 19, color: DUCK.cheek, op: 0.8 } } }],
    ['期待', { look: 1, mood: { mouth: 'smile', look: [0.5, -0.35], brow: { ...BROW, dy: -61, arch: 7 } } }], ['闭眼', { shut: true, mood: { mouth: 'smile' } }],
  ],
  poses: [
    ['打招呼', { look: 1, mood: { mouth: 'grin' }, pose: { front: -54, back: 10 }, tilt: 7 }],
    ['缩着走', { look: -1, mood: { mouth: 'frown' }, pose: { back: 16, front: -12, legBack: 12, legFront: -15, tail: -8 }, tilt: 4 }],
    ['扑扇翅膀', { look: 0, mood: { mouth: 'o' }, pose: { back: 72, front: -78, legBack: -8, legFront: 8 }, tilt: -4 }],
    ['低头看水面', { look: 1, mood: { mouth: 'smile', look: [0.2, 0.8] }, pose: { front: -18, back: 14 }, tilt: 15 }],
  ],
  palette: [['软灰羽毛', DUCK.feather], ['深灰绒毛', DUCK.featherDeep], ['浅灰脸颊', DUCK.featherPale], ['绒毛米灰', DUCK.down], ['瞳色', DUCK.iris], ['鸭嘴', DUCK.beak], ['鸭嘴深色', DUCK.beakDeep], ['腮红', DUCK.cheek], ['脚掌', DUCK.leg]],
};

export function rig() {
  const P = bodyParts(), { cx, cy, gap, eye, pupil } = FACE, one = (body) => svg(600, 900, body);
  const eyes = [-1, 1].map((s) => [cx + s * gap, cy, s]);
  const brow = (s) => { const ex = cx + s * gap, y = cy + BROW.dy; return flat(ribbon([[ex - s * 13, y + BROW.tilt], [ex, y - BROW.arch], [ex + s * 13, y - BROW.tilt * 0.6]], BROW.w, BROW.w * 0.55), BROW.color); };
  const my = cy + MY;
  const mouths = {
    smile: flat(`M ${cx - 17} ${my - 4} Q ${cx} ${my + 14} ${cx + 17} ${my - 4} Q ${cx} ${my + 4} ${cx - 17} ${my - 4} Z`, DUCK.beakDeep),
    grin: flat(`M ${cx - 25} ${my - 7} Q ${cx} ${my + 25} ${cx + 25} ${my - 7} Q ${cx} ${my} ${cx - 25} ${my - 7} Z`, '#8e4936') + flat(`M ${cx - 18} ${my - 3} Q ${cx} ${my + 4} ${cx + 18} ${my - 3} Q ${cx} ${my + 9} ${cx - 18} ${my - 3} Z`, C.white),
    o: flat(ellipsePath(cx, my + 2, 9, 12), '#8e4936'),
    frown: flat(`M ${cx - 16} ${my + 6} Q ${cx} ${my - 10} ${cx + 16} ${my + 6} Q ${cx} ${my - 2} ${cx - 16} ${my + 6} Z`, DUCK.beakDeep),
  };
  const h = ducklingHead(0, { mouth: 'none', brow: null, pupil: 0.001 });
  const parts = [
    { id: 'wingBack', parent: 'torso', pivot: JOINT.shoulder(-1), body: P.wingBack },
    { id: 'legBack', parent: 'torso', pivot: JOINT.hipJ(-1), body: P.legBack },
    { id: 'legFront', parent: 'torso', pivot: JOINT.hipJ(1), body: P.legFront },
    { id: 'tailFeathers', parent: 'torso', pivot: [270, 664], body: P.tailFeathers },
    { id: 'torso', parent: null, pivot: JOINT.hip, body: P.torso },
    { id: 'head', parent: 'torso', pivot: JOINT.neck, body: h.head },
    { id: 'pupils', parent: 'head', pivot: [cx, cy], slide: [eye[0] - pupil - 1, eye[1] - pupil - 1], body: eyes.map(([ex, ey]) => flat(ellipsePath(ex, ey, pupil, pupil * 1.06), DUCK.iris) + flat(ellipsePath(ex - pupil * 0.34, ey - pupil * 0.38, pupil * 0.3), '#fff', { op: 0.92 })) },
    { id: 'lids', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'shut', body: [h.blink] },
    { id: 'browL', parent: 'head', pivot: [cx - gap, cy + BROW.dy], body: [layer('t', [brow(-1)])] },
    { id: 'browR', parent: 'head', pivot: [cx + gap, cy + BROW.dy], body: [layer('t', [brow(1)])] },
    ...Object.entries(mouths).map(([name, body]) => ({ id: `mouth-${name}`, parent: 'head', pivot: [cx, my], show: 'mouth', when: name, body: [body] })),
    { id: 'wingFront', parent: 'torso', pivot: JOINT.shoulder(1), body: P.wingFront },
  ];
  return { name: 'duckling', size: [600, 900], root: 'torso', feet: [300, 881], parts: parts.map((p) => ({ ...p, svg: one(p.body), body: undefined })) };
}
