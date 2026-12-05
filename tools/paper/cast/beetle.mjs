// 金龟子：会飞的小甲虫，有点爱打扮的花花公子。
// 一整颗圆圆的甲虫头（头顶一块亮闪闪的铜绿头甲），两根末端像小扇子的触角，宇宙一家人的大眼睛，
// 嘴角两颗小颚；身体是一对拱起的亮绿翅鞘，中间一条分缝、几道纵棱和金属高光，下摆分开，所以一看就是甲虫背。
// 直立小动物，人形关节名；细细的分节小手脚，身体两侧还露出一对更小的中足。小领结和单片眼镜是他的派头。
// 注意：因为翅鞘很宽，画面左边那只手（upperBack / foreBack）也画在身体前面，不然会被翅鞘整只挡住。
import { C, blob, ellipsePath, piece, flat, layer, ribbon, group, svg } from '../kit.mjs';
import { face } from '../cast.mjs';

export const BE = {
  shell: '#3f8a63', shellDeep: '#2a6249', shellPale: '#a9d48e', head: '#539663', headDeep: '#3f7d55',
  bronze: '#bf8f3e', bronzeDeep: '#8c6129', limb: '#56402a', limbPale: '#7d6243', belly: '#d2b66a',
  iris: '#2f3a28', lip: '#5c3529', blush: '#e0937a', bow: '#c8473e', bowDeep: '#93302b', gold: '#d9a93c', cream: C.cream,
};
const turn = (deg, at, body) => `<g${deg ? ` transform="rotate(${deg} ${at[0]} ${at[1]})"` : ''}>${Array.isArray(body) ? body.join('') : body}</g>`;
const FACE = { cx: 300, cy: 326, gap: 84, eye: [34, 38], pupil: 24 };
const MY = 64;
const BROW = { dy: -56, len: 27, tilt: 2, w: 6.5, color: '#2c3d2f', arch: 5 };

// an antenna: a thin jointed stalk ending in a little fan of three leaves
function antenna(s) {
  const base = [300 + s * 52, 162], mid = [300 + s * 92, 104], tip = [300 + s * 132, 76];
  return [
    flat(ribbon([base, [300 + s * 70, 128], mid, tip], 9, 6), BE.limb),
    ...[-34, 0, 34].map((a) => flat(ellipsePath(tip[0] + s * 18, tip[1] - 6, 22, 8), BE.bronze, { rot: s * (-28 + a), at: [tip[0], tip[1]] })),
  ];
}

export function beetleHead(look = -1, mood = {}) {
  const f = face({ ...FACE, look: [look * 0.7, 0.08], iris: BE.iris, skin: BE.head, lidColor: BE.head, nose: false, mouth: 'smile', mouthColor: BE.lip, my: MY,
    brow: BROW, cheek: { dx: 118, dy: 52, r: 26, ry: 19, color: BE.blush, op: 0.6 }, ...mood });
  const mx = FACE.cx, my = FACE.cy + MY;
  return { blink: f.blink, head: [
    layer('p0', [...antenna(-1), ...antenna(1)]),
    // one round beetle head
    piece(blob([[300, 140], [392, 152], [454, 204], [476, 290], [462, 372], [412, 428], [300, 448], [188, 428], [138, 372], [124, 290], [146, 204], [208, 152]], 1), BE.head, { f: 'p1' }),
    // the shiny head plate: the crown of the head itself (printed on it, inside its outline), edged with a fine groove
    layer('t', [flat(blob([[300, 144], [390, 156], [450, 206], [462, 236], [410, 232], [356, 238], [300, 242], [244, 238], [190, 232], [138, 236], [150, 206], [210, 156]], 0.9), BE.shell)]),
    layer('t', [
      flat(ribbon([[140, 234], [190, 230], [244, 236], [300, 240], [356, 236], [410, 230], [460, 234]], 4, 4), BE.shellDeep),
      flat(ribbon([[196, 192], [236, 166], [290, 156]], 12, 4), BE.shellPale),
      flat(ellipsePath(334, 162, 10, 5), BE.shellPale),
      flat(ribbon([[404, 188], [428, 210]], 5, 3), BE.bronze),
      flat(ribbon([[300, 156], [300, 230]], 3, 3), BE.shellDeep),
    ], { op: 0.85 }),
    // little mandibles under the corners of the mouth, pointing inwards
    layer('s1', [
      flat(blob([[mx - 36, my + 2], [mx - 29, my], [mx - 22, my + 13], [mx - 29, my + 15]], 0.7), BE.bronze),
      flat(blob([[mx + 36, my + 2], [mx + 29, my], [mx + 22, my + 13], [mx + 29, my + 15]], 0.7), BE.bronze),
    ]),
    ...f.open,
    // a dandy's monocle on his right eye, its chain swinging off the side of the head
    layer('s1', [
      flat(`M ${384 - 47} 326 a 47 49 0 1 0 94 0 a 47 49 0 1 0 -94 0 Z M ${384 - 41} 326 a 41 43 0 1 1 82 0 a 41 43 0 1 1 -82 0 Z`, BE.gold, { rule: 'evenodd' }),
      flat(ribbon([[424, 352], [438, 384], [436, 414], [422, 440]], 3.5, 3), BE.gold),
    ]),
    layer('t', [flat(ribbon([[356, 298], [366, 290], [378, 286]], 4, 2), '#ffffff')], { op: 0.7 }),
  ] };
}

export const JOINT = { neck: [300, 450], hip: [300, 640], shoulder: (s) => [300 + s * 54, 484], elbow: (s) => [300 + s * 72, 574], hand: (s) => [300 + s * 84, 664], hipJ: (s) => [300 + s * 29, 646], knee: (s) => [300 + s * 42, 746], ankle: (s) => [300 + s * 52, 842] };

export function bodyParts() {
  // thin jointed limbs: one colour, round ends, the upper segment covers the lower at the joint
  const upper = (s) => { const p = JOINT.shoulder(s), e = JOINT.elbow(s); return [layer('p0', [flat(ribbon([p, [p[0] + s * 10, p[1] + 46], e], 23, 18), BE.limb), flat(ellipsePath(p[0], p[1], 14), BE.limb), flat(ellipsePath(e[0], e[1], 10), BE.limb)]), layer('t', [flat(ribbon([[p[0] + s * 5, p[1] + 14], [p[0] + s * 12, p[1] + 52]], 4, 2), BE.limbPale)], { op: 0.8 })]; };
  const fore = (s) => {
    const e = JOINT.elbow(s), h = JOINT.hand(s);
    return [
      layer('p0', [flat(ribbon([e, [e[0] + s * 6, e[1] + 46], [h[0], h[1] - 10]], 17, 14), BE.limb), flat(ellipsePath(h[0], h[1] - 2, 15, 13), BE.limb)]),
      // two little hooked claws
      layer('s1', [flat(ribbon([[h[0] - s * 6, h[1] + 6], [h[0] - s * 8, h[1] + 20], [h[0] - s * 2, h[1] + 26]], 6, 3), BE.limb), flat(ribbon([[h[0] + s * 7, h[1] + 4], [h[0] + s * 14, h[1] + 16], [h[0] + s * 12, h[1] + 24]], 6, 3), BE.limb)]),
    ];
  };
  const thigh = (s) => { const hp = JOINT.hipJ(s), k = JOINT.knee(s); return [layer('p0', [flat(ribbon([[hp[0], hp[1] - 12], k], 22, 17), BE.limb), flat(ellipsePath(k[0], k[1], 10), BE.limb)])]; };
  const shin = (s) => {
    const k = JOINT.knee(s), a = JOINT.ankle(s);
    return [
      piece(ribbon([k, [a[0], a[1] - 6]], 14, 12), BE.limb, { f: 'p0' }),
      // pointed little shoes with a bronze buckle
      piece(blob([[a[0] - s * 22, 886], [a[0] - s * 22, 856], [a[0] - s * 4, 838], [a[0] + s * 18, 846], [a[0] + s * 44, 872], [a[0] + s * 50, 886]], 0.75), '#2c2a28', { f: 's1' }),
      layer('t', [flat(ellipsePath(a[0] + s * 8, 856, 7, 5), BE.gold)]),
    ];
  };
  const midLeg = (s) => flat(ribbon([[300 + s * 104, 626], [300 + s * 146, 646], [300 + s * 156, 694], [300 + s * 172, 702]], 10, 6), BE.limb);
  const half = (s) => blob([[300 + s * 3, 506], [300 + s * 64, 498], [300 + s * 112, 526], [300 + s * 132, 590], [300 + s * 124, 668], [300 + s * 88, 718], [300 + s * 30, 734], [300 + s * 5, 712]], 0.8);
  return { torso: [
    layer('p0', [midLeg(-1), midLeg(1)]),
    piece(blob([[280, 428], [320, 428], [324, 478], [276, 478]], 0.4), BE.limb, { f: 'p0' }),
    // golden underside peeking out between the parted wing-cases
    piece(blob([[262, 600], [338, 600], [342, 700], [300, 748], [258, 700]], 0.8), BE.belly, { f: 'p0' }),
    layer('t', [flat(ribbon([[276, 700], [300, 708], [324, 700]], 4, 4), BE.bronzeDeep), flat(ribbon([[270, 724], [300, 732], [330, 724]], 4, 4), BE.bronzeDeep)], { op: 0.6 }),
    // the two domed wing-cases, meeting down the middle and parting at the hem
    piece(half(-1), BE.shell, { f: 'p1' }),
    piece(half(1), BE.shell, { f: 'p1' }),
    layer('t', [
      // ridges running down each case
      ...[-1, 1].flatMap((s) => [flat(ribbon([[300 + s * 40, 520], [300 + s * 46, 620], [300 + s * 34, 712]], 4, 3), BE.shellDeep), flat(ribbon([[300 + s * 84, 530], [300 + s * 96, 620], [300 + s * 76, 698]], 4, 3), BE.shellDeep)]),
      flat(ribbon([[300, 504], [300, 712]], 5, 3), BE.shellDeep),
    ], { op: 0.75 }),
    // metallic sheen
    layer('t', [
      flat(ribbon([[300 - 104, 548], [300 - 112, 600], [300 - 102, 650]], 12, 5), BE.shellPale),
      flat(ribbon([[300 + 58, 530], [300 + 66, 576]], 9, 4), BE.shellPale),
      flat(ellipsePath(300 - 64, 524, 14, 6), '#e6f2cf', { rot: -14, at: [236, 524] }),
    ], { op: 0.8 }),
    // the shiny collar plate (pronotum) with a bronze edge
    piece(blob([[214, 476], [300, 458], [386, 476], [404, 510], [300, 522], [196, 510]], 0.85), BE.shellDeep, { f: 's1' }),
    layer('t', [flat(ribbon([[206, 508], [300, 518], [394, 508]], 5, 5), BE.bronze), flat(ribbon([[236, 482], [300, 470], [340, 474]], 5, 2), BE.shellPale)], { op: 0.85 }),
    // a smart little bow tie
    layer('s2', [flat(blob([[300, 470], [262, 452], [252, 474], [262, 496]], 0.8), BE.bow), flat(blob([[300, 470], [338, 452], [348, 474], [338, 496]], 0.8), BE.bow)]),
    layer('t', [flat(ellipsePath(300, 472, 10, 11), BE.bowDeep), flat(ellipsePath(272, 466, 3), BE.cream), flat(ellipsePath(268, 482, 3), BE.cream), flat(ellipsePath(328, 466, 3), BE.cream), flat(ellipsePath(332, 482, 3), BE.cream)]),
  ], upperBack: upper(-1), foreBack: fore(-1), upperFront: upper(1), foreFront: fore(1), thighBack: thigh(-1), shinBack: shin(-1), thighFront: thigh(1), shinFront: shin(1) };
}

export function beetleBody(pose = {}) {
  const { back = [8, 0], front = [-8, 0], legBack = [0, 0], legFront = [0, 0] } = pose, P = bodyParts();
  const arm = (s, [sh, el], up, fo) => turn(sh, JOINT.shoulder(s), [turn(el, JOINT.elbow(s), fo), ...up]);
  const leg = (s, [hp, kn], th, sh) => turn(hp, JOINT.hipJ(s), [turn(kn, JOINT.knee(s), sh), ...th]);
  return { back: group('arm-back', arm(-1, back, P.upperBack, P.foreBack), `data-pivot="${JOINT.shoulder(-1)}" data-hand="${JOINT.hand(-1)}"`), costume: group('costume', [leg(-1, legBack, P.thighBack, P.shinBack), leg(1, legFront, P.thighFront, P.shinFront), ...P.torso]), front: group('arm-front', arm(1, front, P.upperFront, P.foreFront), `data-pivot="${JOINT.shoulder(1)}" data-hand="${JOINT.hand(1)}"`) };
}

const mouths = (cx, my) => ({
  smile: flat(`M ${cx - 17} ${my - 4} Q ${cx} ${my + 16} ${cx + 17} ${my - 4} Q ${cx} ${my + 4} ${cx - 17} ${my - 4} Z`, BE.lip),
  grin: flat(`M ${cx - 26} ${my - 8} Q ${cx} ${my + 30} ${cx + 26} ${my - 8} Q ${cx} ${my - 1} ${cx - 26} ${my - 8} Z`, BE.lip) + flat(`M ${cx - 20} ${my - 4} Q ${cx} ${my + 2} ${cx + 20} ${my - 4} Q ${cx} ${my + 9} ${cx - 20} ${my - 4} Z`, '#fff'),
  o: flat(ellipsePath(cx, my + 2, 9, 12), BE.lip),
  frown: flat(`M ${cx - 16} ${my + 6} Q ${cx} ${my - 10} ${cx + 16} ${my + 6} Q ${cx} ${my - 2} ${cx - 16} ${my + 6} Z`, BE.lip),
});

export const character = {
  name: '金龟子', skeleton: '直立小甲虫（人形关节名，翅鞘固定在躯干，中足画在躯干上）', neck: JOINT.neck, headCrop: [50, 20, 500, 450],
  // the left arm goes in front of the wing-cases too (they would hide it completely)
  layers({ look = -1, mood = {}, pose = {}, shut = false } = {}) { const h = beetleHead(look, mood), b = beetleBody(pose); return [{ svg: svg(600, 900, [b.costume, b.back]) }, { svg: svg(600, 900, [group('head', h.head), shut ? group('shut', h.blink) : '']), head: true }, { svg: svg(600, 900, [b.front]) }]; },
  moods: [
    ['平常', {}], ['开心', { mood: { mouth: 'grin', look: [0, -0.2], brow: { ...BROW, dy: -62, arch: 8 } } }],
    ['惊讶', { mood: { mouth: 'o', look: [0, -0.3], brow: { ...BROW, dy: -66, tilt: -4, arch: 9 } } }],
    ['得意', { look: 1, mood: { mouth: 'smile', look: [0.8, -0.2], lid: 0.3, brow: { ...BROW, tilt: 6, arch: 3 } } }],
    ['嫌弃', { look: -1, mood: { mouth: 'frown', look: [-0.8, 0.1], lid: 0.35, brow: { ...BROW, tilt: 9, arch: 1 } } }],
    ['难为情', { look: -1, mood: { mouth: 'frown', look: [-0.4, 0.5], brow: { ...BROW, dy: -52, tilt: -9, arch: 1 }, cheek: { dx: 118, dy: 52, r: 30, ry: 21, color: C.blush, op: 0.85 } } }],
    ['闭眼', { shut: true }],
  ],
  poses: [['招手', { look: 1, mood: { mouth: 'grin' }, pose: { front: [-100, -38], back: [10, 0] }, tilt: 5 }], ['叉腰', { look: 1, mood: { lid: 0.25 }, pose: { back: [42, -98], front: [-42, 98] }, tilt: -5 }], ['展示翅鞘', { look: 0, mood: { mouth: 'grin' }, pose: { front: [-54, -12], back: [54, 12] }, tilt: 2 }], ['快步走', { look: 1, pose: { back: [-24, -10], front: [24, 10], legBack: [14, 10], legFront: [-14, -8] }, tilt: 3 }]],
  palette: [['翅鞘铜绿', BE.shell], ['翅鞘深绿', BE.shellDeep], ['金属高光', BE.shellPale], ['头绿', BE.head], ['古铜', BE.bronze], ['手脚深棕', BE.limb], ['腹部金', BE.belly], ['领结红', BE.bow], ['单片眼镜金', BE.gold], ['瞳色', BE.iris]],
};

export function rig() {
  const P = bodyParts(), { cx, cy, gap, eye, pupil } = FACE, my = cy + MY, eyes = [-1, 1].map((s) => [cx + s * gap, cy]);
  const brow = (s) => { const ex = cx + s * gap, y = cy + BROW.dy, l = BROW.len * 0.55; return flat(ribbon([[ex - s * l, y + BROW.tilt], [ex, y - BROW.arch], [ex + s * l, y - BROW.tilt * 0.6]], BROW.w, BROW.w * 0.55), BROW.color); };
  const h = beetleHead(0, { mouth: 'none', brow: null, pupil: 0.001 });
  const parts = [
    { id: 'shinBack', parent: 'thighBack', pivot: JOINT.knee(-1), body: P.shinBack }, { id: 'thighBack', parent: 'torso', pivot: JOINT.hipJ(-1), body: P.thighBack },
    { id: 'shinFront', parent: 'thighFront', pivot: JOINT.knee(1), body: P.shinFront }, { id: 'thighFront', parent: 'torso', pivot: JOINT.hipJ(1), body: P.thighFront },
    { id: 'torso', parent: null, pivot: JOINT.hip, body: P.torso },
    // the left arm in front of the wing-cases
    { id: 'foreBack', parent: 'upperBack', pivot: JOINT.elbow(-1), body: P.foreBack }, { id: 'upperBack', parent: 'torso', pivot: JOINT.shoulder(-1), body: P.upperBack },
    { id: 'head', parent: 'torso', pivot: JOINT.neck, body: h.head },
    { id: 'pupils', parent: 'head', pivot: [cx, cy], slide: [eye[0] - pupil - 1, eye[1] - pupil - 1], body: eyes.map(([ex, ey]) => flat(ellipsePath(ex, ey, pupil, pupil * 1.06), BE.iris) + flat(ellipsePath(ex - pupil * 0.34, ey - pupil * 0.38, pupil * 0.3), '#fff', { op: 0.92 })) }, { id: 'lids', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'shut', body: [h.blink] }, { id: 'browL', parent: 'head', pivot: [cx - gap, cy + BROW.dy], body: [brow(-1)] }, { id: 'browR', parent: 'head', pivot: [cx + gap, cy + BROW.dy], body: [brow(1)] },
    ...Object.entries(mouths(cx, my)).map(([name, body]) => ({ id: `mouth-${name}`, parent: 'head', pivot: [cx, my], show: 'mouth', when: name, body: [body] })), { id: 'foreFront', parent: 'upperFront', pivot: JOINT.elbow(1), body: P.foreFront }, { id: 'upperFront', parent: 'torso', pivot: JOINT.shoulder(1), body: P.upperFront }];
  return { name: 'beetle', size: [600, 900], root: 'torso', feet: [300, 886], parts: parts.map((p) => ({ ...p, svg: svg(600, 900, p.body), body: undefined })) };
}
