// 黄毛小鸭：丑小鸭的兄弟姐妹。和丑小鸭同一副身材（圆绒头、低位大眼、眼睛下面一张宽软的鸭嘴、
// 绒球身子、大蹼脚），只是黄澄澄、干干净净、总是笑眯眯的，头顶的小毛也梳得整齐。
// 三种配色，选法：rig({ palette: 'sunny' | 'cream' | 'toast' })（默认 sunny；也接受 variant 作别名，
// 或传一个部分覆盖颜色的对象）。设定图里在 spec 里写 palette 即可。
//   sunny  阳黄，头顶一个小卷
//   cream  奶黄，头顶三根整齐的小冠毛
//   toast  麦黄，脸颊和翅膀上有雀斑，一缕侧梳的毛
import { C, blob, ellipsePath, piece, flat, layer, ribbon, group, svg } from '../kit.mjs';
import { face } from '../cast.mjs';

const BASE = {
  name: '阳黄', feather: '#f3c84a', featherDeep: '#dba332', featherMid: '#f8dc72',
  pale: '#fdeeb0', down: '#fff8df', iris: '#4f3b2a', brow: '#a8712c', beak: '#ec9a3e', beakDeep: '#b9682c',
  cheek: '#f0937a', leg: '#e08c3a', foot: '#ee9d45', mouth: '#8c472f', pattern: 'curl',
};
const PALETTES = {
  sunny: BASE,
  cream: {
    ...BASE, name: '奶黄', feather: '#f4e1a2', featherDeep: '#d9b76c', featherMid: '#faebbf',
    pale: '#fff6d8', down: '#fffdf2', brow: '#a98447', beak: '#e9a04d', beakDeep: '#b87434', pattern: 'crest',
  },
  toast: {
    ...BASE, name: '麦黄', feather: '#e1aa4e', featherDeep: '#b67b35', featherMid: '#eec276',
    pale: '#f8deaa', down: '#fff1ce', brow: '#8a5a26', beak: '#e08a35', beakDeep: '#a65b2a', leg: '#cd7a34', foot: '#de8b3e', pattern: 'freckles',
  },
};

function resolvePalette(palette) {
  if (!palette) return PALETTES.sunny;
  if (typeof palette === 'string') return PALETTES[palette] ?? PALETTES.sunny;
  return { ...PALETTES.sunny, ...palette };
}

const turn = (deg, at, body) => `<g${deg ? ` transform="rotate(${deg} ${at[0]} ${at[1]})"` : ''}>${Array.isArray(body) ? body.join('') : body}</g>`;
// The family face (same as the ugly duckling): big low-set eyes; the mouth sits on the bill.
const FACE = { cx: 300, cy: 318, gap: 82, eye: [34, 38], pupil: 24 };
const MY = 86;
// resting brows: soft happy arcs (not worried like their grey brother)
const browSpec = (p) => ({ dy: -58, len: 26, tilt: 1, w: 6, color: p.brow, arch: 6 });
// a fluffy outline: an ellipse with small soft bumps all round
const fluff = (cx, cy, rx, ry, n, amp, tufts = []) => blob(Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2 - Math.PI / 2, t = tufts.find(([k]) => k === i);
  const r = 1 + (i % 2 ? -amp : amp) + (t ? t[1] : 0);
  return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r];
}), 1);

const JOINT = {
  neck: [300, 444], hip: [300, 684],
  shoulder: (s) => [300 + s * 82, 516], wing: (s) => [300 + s * 128, 688],
  hipJ: (s) => [300 + s * 36, 686], knee: (s) => [300 + s * 43, 780], ankle: (s) => [300 + s * 48, 860],
};

function bill(p) {
  return [
    // the family bill: wide and soft, its corners turned up a little
    piece(blob([[300, 370], [346, 372], [384, 384], [390, 400], [364, 417], [300, 423], [236, 417], [210, 400], [216, 384], [254, 372]], 0.8), p.beak, { f: 's1' }),
    layer('t', [
      flat(ribbon([[226, 403], [264, 414], [300, 418], [336, 414], [374, 403]], 6, 6), p.beakDeep),
      flat(ellipsePath(285, 384, 3.2, 2.4), p.beakDeep), flat(ellipsePath(315, 384, 3.2, 2.4), p.beakDeep),
      flat(ellipsePath(300, 378, 22, 4.5), '#f6c98e'),
    ], { op: 0.88 }),
  ];
}

// the one thing each sibling does with the feathers on top of its head
function topknot(p) {
  if (p.pattern === 'crest') return [
    layer('s2', [
      flat(blob([[276, 160], [252, 120], [260, 98], [284, 122], [292, 156]], 0.8), p.featherDeep),
      flat(blob([[288, 156], [288, 106], [300, 80], [312, 106], [312, 156]], 0.8), p.featherDeep),
      flat(blob([[308, 156], [316, 122], [340, 98], [348, 120], [324, 160]], 0.8), p.featherDeep),
    ]),
    layer('t', [flat(ribbon([[300, 136], [300, 106]], 4, 2), p.featherMid)], { op: 0.8 }),
  ];
  if (p.pattern === 'freckles') return [
    // a flick of two feathers swept to one side
    layer('s2', [flat(ribbon([[294, 156], [298, 120], [322, 100], [352, 98]], 17, 6), p.feather), flat(ribbon([[312, 156], [330, 128], [358, 120], [374, 126]], 13, 5), p.feather)]),
  ];
  // curl: one neat little curl, like a combed kiss-curl
  return [layer('s2', [flat(ribbon([[296, 156], [292, 122], [302, 100], [324, 94], [338, 106], [332, 122], [318, 120]], 18, 7), p.feather)])];
}

function duckHead(p, look = -1, mood = {}) {
  const { beakOpen, ...faceMood } = mood; // beakOpen: kept for old specs, the grin covers it now
  const f = face({ ...FACE, look: [look * 0.65, 0.12], iris: p.iris, skin: p.feather, lidColor: p.feather,
    nose: false, mouth: 'smile', my: MY, mouthColor: p.beakDeep, brow: browSpec(p), cheek: { dx: 116, dy: 50, r: 26, ry: 19, color: p.cheek, op: 0.72 }, ...faceMood });
  const head = [
    // a soft, even halo of down a shade deeper, then the round head on it
    piece(fluff(300, 294, 184, 164, 30, 0.04), p.featherDeep, { f: 'p0' }),
    ...topknot(p).slice(0, 1),
    piece(blob([[300, 140], [392, 152], [454, 204], [476, 290], [462, 372], [412, 428], [300, 448], [188, 428], [138, 372], [124, 290], [146, 204], [208, 152]], 1), p.feather, { f: 'p1' }),
    ...topknot(p).slice(1),
    layer('t', [
      flat(ribbon([[182, 212], [210, 188], [242, 180]], 6, 3), p.pale), flat(ribbon([[418, 212], [390, 188], [358, 180]], 6, 3), p.pale),
      flat(ribbon([[150, 330], [158, 300]], 5, 3), p.featherMid), flat(ribbon([[450, 330], [442, 300]], 5, 3), p.featherMid),
    ], { op: 0.75 }),
    ...bill(p),
    ...f.open,
    // toast's freckles sit over the blush
    ...(p.pattern === 'freckles' ? [layer('t', [[196, 360], [214, 372], [192, 378], [404, 360], [386, 372], [408, 378]].map(([x, y], i) => flat(ellipsePath(x, y, i % 3 ? 3.6 : 4.4), p.brow)), { op: 0.75 })] : []),
  ];
  return { head, blink: f.blink };
}

function bodyParts(p) {
  const wing = (s) => [
    piece(blob([[300 + s * 56, 500], [300 + s * 106, 506], [300 + s * 146, 554], [300 + s * 160, 628], [300 + s * 134, 692], [300 + s * 88, 712], [300 + s * 52, 670], [300 + s * 40, 572]], 0.82), s < 0 ? p.featherDeep : p.feather, { f: s < 0 ? 'p0' : 'p1' }),
    layer('t', [
      flat(ribbon([[300 + s * 84, 564], [300 + s * 106, 624], [300 + s * 94, 676]], 8, 4), p.pale),
      flat(ribbon([[300 + s * 110, 576], [300 + s * 128, 632], [300 + s * 116, 674]], 6, 3), p.pale),
    ], { op: 0.7 }),
    ...(p.pattern === 'freckles' ? [layer('t', [92, 108, 82].map((dx, i) => flat(ellipsePath(300 + s * dx + s * 22, 590 + i * 20, 3 - i * 0.3), p.featherDeep)), { op: 0.6 })] : []),
  ];
  const leg = (s) => {
    const h = JOINT.hipJ(s), k = JOINT.knee(s), a = JOINT.ankle(s), y = a[1];
    return [
      piece(ribbon([[h[0], h[1] - 14], [k[0], k[1]], [a[0], y - 8]], 21, 16), p.leg, { f: 'p0' }),
      // a big webbed foot: three rounded toes, turned a little outwards
      layer('s1', [flat(blob([[a[0] - 12, y - 12], [a[0] + 12, y - 12], [a[0] + s * 40 + 6, y + 6], [a[0] + s * 50, y + 20], [a[0] + s * 30, y + 15], [a[0] + s * 14, y + 24], [a[0], y + 17], [a[0] - s * 14, y + 24], [a[0] - s * 30, y + 17], [a[0] - s * 30, y + 4]], 0.7), p.foot)]),
      layer('t', [flat(ribbon([[a[0], y - 6], [a[0] + s * 30, y + 13]], 3, 2), p.beakDeep), flat(ribbon([[a[0], y - 6], [a[0] + s * 4, y + 19]], 3, 2), p.beakDeep)], { op: 0.55 }),
    ];
  };
  return {
    wingBack: wing(-1), legBack: leg(-1), legFront: leg(1),
    tailFeathers: [
      piece(blob([[262, 640], [222, 604], [184, 616], [210, 660], [176, 676], [230, 700], [282, 702]], 0.7), p.featherDeep, { f: 'p0' }),
      layer('t', [flat(ribbon([[212, 648], [252, 674], [274, 690]], 6, 3), p.featherMid)], { op: 0.6 }),
    ],
    torso: [
      piece(blob([[284, 420], [316, 420], [322, 474], [278, 474]], 0.45), p.feather, { f: 'p0' }),
      piece(fluff(300, 592, 156, 134, 28, 0.024), p.feather, { f: 'p1' }),
      piece(fluff(300, 604, 96, 92, 18, 0.026), p.pale, { f: 's1' }),
      layer('t', [
        flat(blob([[252, 548], [276, 566], [300, 552], [324, 566], [348, 548], [340, 580], [300, 596], [260, 580]], 0.9), p.down),
        flat(blob([[238, 604], [268, 622], [300, 608], [332, 622], [362, 604], [348, 638], [300, 654], [252, 638]], 0.9), p.down),
        ...[[[196, 548], [218, 586], [212, 624]], [[404, 548], [382, 586], [388, 624]], [[232, 662], [258, 682], [286, 688]], [[368, 662], [342, 682], [314, 688]]].map((q) => flat(ribbon(q, 7, 3), p.featherMid)),
      ], { op: 0.7 }),
    ],
    wingFront: wing(1),
  };
}

function duckBody(p, pose = {}) {
  const { back = 0, front = 0, legBack = 0, legFront = 0, tail = 0 } = pose, P = bodyParts(p);
  return {
    back: group('wing-back', turn(back, JOINT.shoulder(-1), P.wingBack), `data-pivot="${JOINT.shoulder(-1)}" data-hand="${JOINT.wing(-1)}"`),
    costume: group('costume', [turn(legBack, JOINT.hipJ(-1), P.legBack), turn(legFront, JOINT.hipJ(1), P.legFront), turn(tail, [300, 676], P.tailFeathers), ...P.torso]),
    front: group('wing-front', turn(front, JOINT.shoulder(1), P.wingFront), `data-pivot="${JOINT.shoulder(1)}" data-hand="${JOINT.wing(1)}"`),
  };
}

const B0 = browSpec(BASE);
export const character = {
  name: '黄毛小鸭', skeleton: '鸟（头、身体、两翼、尾羽、两腿；三种配色 palette: sunny / cream / toast）', neck: JOINT.neck, headCrop: [70, 50, 460, 410],
  layers({ look = -1, mood = {}, pose = {}, shut = false, palette, variant } = {}) {
    const p = resolvePalette(palette ?? variant);
    const h = duckHead(p, look, mood), b = duckBody(p, pose);
    return [{ svg: svg(600, 900, [b.back, b.costume]) }, { svg: svg(600, 900, [group('head', h.head), shut ? group('shut', h.blink) : '']), head: true }, { svg: svg(600, 900, [b.front]) }];
  },
  moods: [
    ['平常', {}],
    ['开心', { look: 1, mood: { mouth: 'grin', brow: { ...B0, dy: -62, arch: 8 } } }],
    ['好奇', { palette: 'cream', look: 0, mood: { mouth: 'o', look: [0, -0.3], brow: { ...browSpec(PALETTES.cream), dy: -66, tilt: -3, arch: 8 } } }],
    ['委屈', { palette: 'cream', look: -1, mood: { mouth: 'frown', look: [-0.4, 0.5], brow: { ...browSpec(PALETTES.cream), dy: -52, tilt: -9, arch: 1 } } }],
    ['得意', { palette: 'toast', look: 1, mood: { mouth: 'smirk', lid: 0.3, look: [0.6, 0], brow: { ...browSpec(PALETTES.toast), tilt: 5, arch: 4 } } }],
    ['害羞', { palette: 'toast', look: 1, mood: { mouth: 'smile', look: [0.55, 0.45], cheek: { dx: 114, dy: 50, r: 30, ry: 20, color: C.blush, op: 0.9 } } }],
    ['闭眼', { shut: true, mood: { mouth: 'grin' } }],
  ],
  poses: [
    ['打招呼', { look: 1, mood: { mouth: 'grin' }, pose: { front: -58, back: 10 }, tilt: 7 }],
    ['摇摇摆摆', { palette: 'cream', look: -1, mood: { mouth: 'smile' }, pose: { back: 14, front: -10, legBack: 13, legFront: -14, tail: -9 }, tilt: 5 }],
    ['扑扇翅膀', { palette: 'toast', look: 0, mood: { mouth: 'grin' }, pose: { back: 74, front: -78, legBack: -7, legFront: 7 }, tilt: -4 }],
    ['笑话丑小鸭', { palette: 'toast', look: -1, mood: { mouth: 'smirk', lid: 0.35, look: [-0.7, 0.1] }, pose: { back: 16, front: -34, legFront: -5 }, tilt: -10 }],
  ],
  palette: [['阳黄羽毛', BASE.feather], ['奶黄羽毛', PALETTES.cream.feather], ['麦黄羽毛', PALETTES.toast.feather], ['深黄绒毛', BASE.featherDeep], ['浅黄胸口', BASE.pale], ['瞳色', BASE.iris], ['鸭嘴橙', BASE.beak], ['嘴缝深橙', BASE.beakDeep], ['腮红', BASE.cheek], ['脚掌', BASE.foot]],
  variants: Object.entries(PALETTES).map(([id, p]) => ({ id, name: p.name, pattern: p.pattern, spec: { palette: id } })),
};

export function rig({ palette, variant } = {}) {
  const p = resolvePalette(palette ?? variant), P = bodyParts(p), { cx, cy, gap, eye, pupil } = FACE, one = (body) => svg(600, 900, body);
  const eyes = [-1, 1].map((s) => [cx + s * gap, cy, s]);
  const b = browSpec(p);
  const brow = (s) => { const ex = cx + s * gap, y = cy + b.dy; return flat(ribbon([[ex - s * b.len * 0.55, y + b.tilt], [ex, y - b.arch], [ex + s * b.len * 0.55, y - b.tilt * 0.6]], b.w, b.w * 0.55), b.color); };
  const my = cy + MY;
  const mouths = {
    smile: flat(`M ${cx - 17} ${my - 4} Q ${cx} ${my + 14} ${cx + 17} ${my - 4} Q ${cx} ${my + 4} ${cx - 17} ${my - 4} Z`, p.beakDeep),
    grin: flat(`M ${cx - 25} ${my - 7} Q ${cx} ${my + 25} ${cx + 25} ${my - 7} Q ${cx} ${my} ${cx - 25} ${my - 7} Z`, p.mouth) + flat(`M ${cx - 18} ${my - 3} Q ${cx} ${my + 4} ${cx + 18} ${my - 3} Q ${cx} ${my + 9} ${cx - 18} ${my - 3} Z`, C.white),
    o: flat(ellipsePath(cx, my + 2, 9, 12), p.mouth),
    frown: flat(`M ${cx - 16} ${my + 6} Q ${cx} ${my - 10} ${cx + 16} ${my + 6} Q ${cx} ${my - 2} ${cx - 16} ${my + 6} Z`, p.beakDeep),
    smirk: flat(`M ${cx - 16} ${my + 3} Q ${cx + 2} ${my + 9} ${cx + 19} ${my - 7} Q ${cx + 3} ${my + 1} ${cx - 16} ${my + 3} Z`, p.beakDeep),
  };
  const h = duckHead(p, 0, { mouth: 'none', brow: null, pupil: 0.001 });
  const parts = [
    { id: 'wingBack', parent: 'torso', pivot: JOINT.shoulder(-1), body: P.wingBack },
    { id: 'legBack', parent: 'torso', pivot: JOINT.hipJ(-1), body: P.legBack },
    { id: 'legFront', parent: 'torso', pivot: JOINT.hipJ(1), body: P.legFront },
    { id: 'tailFeathers', parent: 'torso', pivot: [300, 676], body: P.tailFeathers },
    { id: 'torso', parent: null, pivot: JOINT.hip, body: P.torso },
    { id: 'head', parent: 'torso', pivot: JOINT.neck, body: h.head },
    { id: 'pupils', parent: 'head', pivot: [cx, cy], slide: [eye[0] - pupil - 1, eye[1] - pupil - 1], body: eyes.map(([ex, ey]) => flat(ellipsePath(ex, ey, pupil, pupil * 1.06), p.iris) + flat(ellipsePath(ex - pupil * 0.34, ey - pupil * 0.38, pupil * 0.3), '#fff', { op: 0.92 })) },
    { id: 'lids', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'shut', body: [h.blink] },
    { id: 'browL', parent: 'head', pivot: [cx - gap, cy + b.dy], body: [layer('t', [brow(-1)])] },
    { id: 'browR', parent: 'head', pivot: [cx + gap, cy + b.dy], body: [layer('t', [brow(1)])] },
    ...Object.entries(mouths).map(([name, body]) => ({ id: `mouth-${name}`, parent: 'head', pivot: [cx, my], show: 'mouth', when: name, body: [body] })),
    { id: 'wingFront', parent: 'torso', pivot: JOINT.shoulder(1), body: P.wingFront },
  ];
  return { name: 'yellow-duckling', size: [600, 900], root: 'torso', defaults: { mouth: 'smile' }, feet: [300, 879], parts: parts.map((q) => ({ ...q, svg: one(q.body), body: undefined })) };
}
