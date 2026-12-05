// 猫：一只自认为见多识广、其实随时会打盹的庄园猫，看谁都带着点居高临下。
// 一只真正的猫：整颗蓝灰色圆脑袋，耳朵长在头顶、是头形的一部分；白口鼻、两团白腮毛、粉鼻头、胡须，
// 额头上三道虎斑纹；家族的低位大眼（金色虹膜）。直立的小动物：蓝灰毛身子、白胸毛、圆圆的白爪套，
// 一条带纹的长尾巴尖儿卷起来；脖子上一圈青绿项圈挂着小铃铛。平时眼皮微微垂着，嘴角带一点得意。
// 人形骨骼（零件名同 prince.mjs）+ tail（挂在 torso 上，最先画）。
import { C, blob, ellipsePath, piece, flat, layer, ribbon, group, svg } from '../kit.mjs';
import { face } from '../cast.mjs';

const CAT = {
  fur: '#6f7f93', furDeep: '#45526a', furPale: '#a3b0bf', white: C.white, whiteShade: '#e6e2d8',
  iris: '#d29a26', irisDeep: '#2b2a30', innerEar: '#e8a39a', nose: '#e88f95', noseDeep: '#c2646d',
  mouth: '#3b3f4e', mouthIn: '#8a3a3c', tongue: '#e58088', blush: '#e5907e', whisker: '#2f3546',
  collar: C.teal, collarDeep: C.tealDeep, bell: C.gold, bellPale: C.goldPale,
};
const turn = (deg, at, body) => `<g${deg ? ` transform="rotate(${deg} ${at[0]} ${at[1]})"` : ''}>${Array.isArray(body) ? body.join('') : body}</g>`;
const FACE = { cx: 300, cy: 324, gap: 84, eye: [34, 38], pupil: 24 };
const BROW = { dy: -57, len: 28, tilt: -3, w: 7, color: CAT.furDeep, arch: 5 };
const MY = 62; // mouth-* pivot: cy + 62
const LID = 0.24; // her usual, slightly lowered lids
const JOINT = {
  neck: [300, 450], hip: [300, 650],
  shoulder: (s) => [300 + s * 54, 484], elbow: (s) => [300 + s * 72, 574], hand: (s) => [300 + s * 84, 664],
  hipJ: (s) => [300 + s * 25, 650], knee: (s) => [300 + s * 27, 748], ankle: (s) => [300 + s * 27, 844],
};
const TAIL = [362, 646];

// ---- eyes: the family eye with a golden iris and a dark centre -----------------------------
const { cx: FX, cy: FY, gap: FG, eye: FE, pupil: FP } = FACE;
const iris = (px, py) => flat(ellipsePath(px, py, FP, FP * 1.06), CAT.iris) + flat(ellipsePath(px, py + 1, FP * 0.46, FP * 0.62), CAT.irisDeep)
  + flat(ellipsePath(px - FP * 0.34, py - FP * 0.38, FP * 0.3), '#fff', { op: 0.95 });
const irises = ([lx, ly] = [0, 0]) => [-1, 1].map((s) => iris(FX + s * FG + lx * (FE[0] - FP - 1), FY + ly * (FE[1] - FP - 1))).join('');
function halfLids(lid = LID) {
  return layer('t', [-1, 1].map((s) => {
    const ex = FX + s * FG, ey = FY, y = ey - FE[1] + 2 * FE[1] * lid, RX = FE[0] + 3, RY = FE[1] + 3;
    const w = RX * Math.sqrt(Math.max(0.02, 1 - ((y - ey) / RY) ** 2));
    return flat(`M ${ex - w} ${y} A ${RX} ${RY} 0 ${y > ey ? 1 : 0} 1 ${ex + w} ${y} Q ${ex} ${y + FE[1] * 0.28} ${ex - w} ${y} Z`, CAT.fur)
      + flat(ribbon([[ex - w + 3, y], [ex, y + FE[1] * 0.14], [ex + w - 3, y]], 5, 5), CAT.furDeep);
  }));
}

// ---- mouths: a small cat mouth under the pink nose ------------------------------------------
function mouthShape(name) {
  const x = FX, y = FY + MY; // 386
  const line = (pts, w = 4.5) => flat(ribbon(pts, w, w * 0.7), CAT.mouth);
  const w = (l = 0, r = 0) => [line([[x, y - 12], [x, y - 4]]), line([[x, y - 4], [x - 8, y + 3 + l], [x - 18, y - 2 + l * 1.4]]), line([[x, y - 4], [x + 8, y + 3 + r], [x + 18, y - 2 + r * 1.4]])];
  const m = {
    smile: w(),
    smirk: [line([[x, y - 12], [x, y - 4]]), line([[x, y - 4], [x - 8, y + 3], [x - 18, y + 1]]), line([[x, y - 4], [x + 9, y + 1], [x + 20, y - 9]])],
    grin: [line([[x, y - 12], [x, y - 6]]), flat(`M ${x - 22} ${y - 6} Q ${x} ${y - 1} ${x + 22} ${y - 6} Q ${x + 18} ${y + 22} ${x} ${y + 24} Q ${x - 18} ${y + 22} ${x - 22} ${y - 6} Z`, CAT.mouthIn),
      flat(ellipsePath(x, y + 15, 10, 7), CAT.tongue), line([[x - 22, y - 6], [x, y - 2], [x + 22, y - 6]], 4)],
    o: [line([[x, y - 12], [x, y - 4]]), flat(ellipsePath(x, y + 8, 9, 11), CAT.mouthIn), flat(ellipsePath(x, y + 12, 5, 4), CAT.tongue)],
    frown: [line([[x, y - 12], [x, y - 2]]), line([[x - 18, y + 9], [x - 8, y + 1], [x, y - 2]]), line([[x, y - 2], [x + 8, y + 1], [x + 18, y + 9]])],
  };
  return layer('t', m[name] ?? m.smile);
}

// ---- head -----------------------------------------------------------------------------------
function catHead(look = -1, mood = {}) {
  const { mouth = 'smirk', ...rest } = mood;
  const lk = rest.look ?? [look * 0.72, 0.1];
  const f = face({
    ...FACE, look: lk, iris: CAT.iris, skin: CAT.fur, lidColor: CAT.fur,
    nose: false, mouth: 'none', my: MY, brow: BROW,
    cheek: { dx: 118, dy: 48, r: 22, ry: 15, color: CAT.blush, op: 0.55 },
    ...rest,
  });
  const ear = (s) => blob([[300 + s * 176, 262], [300 + s * 178, 170], [300 + s * 164, 54], [300 + s * 98, 104], [300 + s * 40, 150]], 0.55);
  const earIn = (s) => blob([[300 + s * 156, 218], [300 + s * 156, 150], [300 + s * 150, 92], [300 + s * 104, 128], [300 + s * 74, 168]], 0.6);
  const head = [
    // pointed ears on top of the head: the same fur, pink inside
    // white cheek fluff sticking out at the sides
    layer('s1', [-1, 1].map((s) => flat(blob([[300 + s * 150, 324], [300 + s * 200, 336], [300 + s * 178, 358], [300 + s * 212, 378], [300 + s * 176, 394], [300 + s * 196, 418], [300 + s * 150, 420], [300 + s * 120, 400]], 0.55), CAT.white))),
    // one round head, wider than tall, cut in one piece with the ears
    layer('p1', [flat(ear(-1), CAT.fur), flat(ear(1), CAT.fur),
      flat(blob([[300, 128], [392, 136], [456, 180], [484, 256], [480, 336], [450, 400], [392, 442], [300, 456], [208, 442], [150, 400], [120, 336], [116, 256], [144, 180], [208, 136]], 0.95), CAT.fur)]),
    layer('t', [flat(earIn(-1), CAT.innerEar), flat(earIn(1), CAT.innerEar)]),
    layer('t', [flat(ribbon([[300 - 150, 150], [300 - 132, 122]], 4, 2), CAT.white), flat(ribbon([[300 - 140, 170], [300 - 116, 150]], 4, 2), CAT.white),
      flat(ribbon([[300 + 150, 150], [300 + 132, 122]], 4, 2), CAT.white), flat(ribbon([[300 + 140, 170], [300 + 116, 150]], 4, 2), CAT.white)], { op: 0.55 }),
    // tabby stripes: three on the forehead, two at each temple
    layer('t', [
      flat(ribbon([[300, 136], [300, 186], [300, 214]], 12, 5), CAT.furDeep),
      flat(ribbon([[266, 142], [272, 178], [278, 200]], 10, 4), CAT.furDeep), flat(ribbon([[334, 142], [328, 178], [322, 200]], 10, 4), CAT.furDeep),
      ...[-1, 1].flatMap((s) => [flat(ribbon([[300 + s * 182, 236], [300 + s * 156, 244], [300 + s * 136, 252]], 9, 4), CAT.furDeep), flat(ribbon([[300 + s * 182, 272], [300 + s * 160, 278], [300 + s * 142, 286]], 8, 3), CAT.furDeep)]),
    ], { op: 0.85 }),
    // white muzzle and chin
    layer('s1', [flat(blob([[300, 344], [336, 352], [360, 378], [352, 412], [320, 432], [300, 436], [280, 432], [248, 412], [240, 378], [264, 352]], 0.95), CAT.white)]),
    layer('t', [flat(ribbon([[262, 420], [300, 432], [338, 420]], 5, 5), CAT.whiteShade)], { op: 0.8 }),
    ...f.open,
    // pink nose with a shine
    layer('s1', [flat(blob([[284, 358], [300, 354], [316, 358], [310, 370], [300, 376], [290, 370]], 0.8), CAT.nose)]),
    layer('t', [flat(ellipsePath(294, 361, 4.5, 2.6), '#fff')], { op: 0.8 }),
    // whiskers
    layer('t', [-1, 1].flatMap((s) => [[-10, -16], [2, 0], [14, 16]].map(([dy, k]) => flat(ribbon([[300 + s * 52, 392 + dy * 0.5], [300 + s * 120, 388 + dy + k * 0.3], [300 + s * 184, 380 + dy * 1.6 + k * 0.4]], 4, 2), CAT.whisker)))),
  ];
  return { head, irises: irises(lk), mouth: mouth === 'none' ? '' : mouthShape(mouth), blink: f.blink };
}

// ---- body -----------------------------------------------------------------------------------
// points along the tail, for its stripes
const TAIL_PTS = [[352, 652], [420, 676], [478, 652], [506, 596], [500, 540], [470, 508], [440, 514], [432, 540]];
function bodyParts() {
  const stripe = (a, b, w = 9) => flat(ribbon([a, b], w, w * 0.6), CAT.furDeep);
  const upper = (s) => {
    const p = JOINT.shoulder(s), e = JOINT.elbow(s);
    return [
      layer('p0', [flat(ribbon([p, [p[0] + s * 8, p[1] + 40], e], 38, 28), CAT.fur), flat(ellipsePath(p[0], p[1], 22), CAT.fur), flat(ellipsePath(e[0], e[1], 14), CAT.fur)]),
      layer('t', [stripe([p[0] + s * 4, 526], [p[0] + s * 22, 522]), stripe([p[0] + s * 10, 550], [p[0] + s * 26, 546])], { op: 0.8 }),
    ];
  };
  const fore = (s) => {
    const e = JOINT.elbow(s), h = JOINT.hand(s);
    return [
      piece(ribbon([[e[0], e[1] - 2], [h[0], h[1] - 18]], 27, 24), CAT.fur, { f: 'p0' }),
      layer('t', [stripe([e[0] - 11, 604], [e[0] + 11, 606], 8)], { op: 0.8 }),
      // round white mitt with two toe lines
      layer('s1', [flat(ellipsePath(h[0], h[1], 19, 18), CAT.white)]),
      layer('t', [flat(ribbon([[h[0] - 5, h[1] + 6], [h[0] - 5, h[1] + 16]], 3, 2), CAT.whiteShade), flat(ribbon([[h[0] + 5, h[1] + 6], [h[0] + 5, h[1] + 16]], 3, 2), CAT.whiteShade)]),
    ];
  };
  const thigh = (s) => {
    const hp = JOINT.hipJ(s), k = JOINT.knee(s);
    return [
      layer('p0', [flat(ribbon([[hp[0], hp[1] - 20], hp, k], 44, 32), CAT.fur), flat(ellipsePath(k[0], k[1] + 2, 16, 15), CAT.fur)]),
      layer('t', [stripe([k[0] - 18, 700], [k[0] + 2, 706], 8)], { op: 0.8 }),
    ];
  };
  const shin = (s) => {
    const k = JOINT.knee(s), a = JOINT.ankle(s);
    return [
      piece(ribbon([[k[0], k[1] - 6], [a[0], a[1] + 4]], 28, 26), CAT.fur, { f: 'p0' }),
      // big round white paw, turned out a little
      layer('s1', [flat(blob([[a[0] - s * 22, 890], [a[0] - s * 28, 862], [a[0] - s * 10, 838], [a[0] + s * 20, 838], [a[0] + s * 44, 858], [a[0] + s * 44, 884], [a[0] + s * 20, 892]], 0.9), CAT.white)]),
      layer('t', [flat(ribbon([[a[0] + s * 8, 872], [a[0] + s * 10, 888]], 3.5, 2), CAT.whiteShade), flat(ribbon([[a[0] + s * 24, 868], [a[0] + s * 28, 886]], 3.5, 2), CAT.whiteShade)]),
    ];
  };
  // tail stripes: short bands across the tail at a few of its points
  const bands = [1, 2, 3, 4, 5, 6].map((i) => {
    const [x, y] = TAIL_PTS[i], [ax, ay] = TAIL_PTS[i - 1], [bx, by] = TAIL_PTS[i + 1];
    const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, r = 13 - i * 0.6;
    return flat(ribbon([[x + nx * r, y + ny * r], [x - nx * r, y - ny * r]], 9, 9), CAT.furDeep);
  });
  return {
    // a long striped tail curling up behind her on the right, the tip rolled over
    tail: [
      layer('p0', [flat(ribbon(TAIL_PTS, 32, 20), CAT.fur), flat(ellipsePath(TAIL[0], TAIL[1], 20), CAT.fur), flat(ellipsePath(432, 540, 10), CAT.furDeep)]),
      layer('t', bands, { op: 0.85 }),
    ],
    torso: [
      piece(blob([[282, 420], [318, 420], [322, 476], [278, 476]], 0.4), CAT.fur, { f: 'p0' }),
      // a small furry body, a bit pear-shaped
      piece(blob([[258, 458], [342, 458], [370, 516], [388, 596], [378, 664], [300, 694], [222, 664], [212, 596], [230, 516]], 0.9), CAT.fur, { f: 'p1' }),
      // white chest bib and tummy
      piece(blob([[300, 470], [338, 482], [356, 540], [354, 612], [332, 664], [300, 676], [268, 664], [246, 612], [244, 540], [262, 482]], 0.9), CAT.white, { f: 'p2' }),
      layer('t', [...[[236, 560], [230, 604]].map(([x, y]) => stripe([x - 14, y - 4], [x + 6, y + 2], 8)), ...[[364, 560], [370, 604]].map(([x, y]) => stripe([x + 14, y - 4], [x - 6, y + 2], 8))], { op: 0.8 }),
      // teal collar with a little gold bell
      layer('s1', [flat(ribbon([[254, 458], [300, 474], [346, 458]], 17, 17), CAT.collar)]),
      layer('s2', [flat(ellipsePath(300, 490, 13, 12), CAT.bell)]),
      layer('t', [flat(ribbon([[290, 494], [310, 494]], 3.5, 3.5), '#9b6f22'), flat(ellipsePath(296, 485, 4, 3), CAT.bellPale)]),
    ],
    upperBack: upper(-1), foreBack: fore(-1), upperFront: upper(1), foreFront: fore(1),
    thighBack: thigh(-1), shinBack: shin(-1), thighFront: thigh(1), shinFront: shin(1),
  };
}

function catBody(pose = {}) {
  const { back = [6, 0], front = [-6, 0], legBack = [0, 0], legFront = [0, 0], tail = 0 } = pose;
  const P = bodyParts();
  const arm = (s, [sh, el], up, fo) => turn(sh, JOINT.shoulder(s), [turn(el, JOINT.elbow(s), fo), ...up]);
  const leg = (s, [hp, kn], th, sh) => turn(hp, JOINT.hipJ(s), [turn(kn, JOINT.knee(s), sh), ...th]);
  return {
    back: group('arm-back', arm(-1, back, P.upperBack, P.foreBack), `data-pivot="${JOINT.shoulder(-1)}" data-hand="${JOINT.hand(-1)}"`),
    costume: group('costume', [turn(tail, TAIL, P.tail), leg(-1, legBack, P.thighBack, P.shinBack), leg(1, legFront, P.thighFront, P.shinFront), ...P.torso]),
    front: group('arm-front', arm(1, front, P.upperFront, P.foreFront), `data-pivot="${JOINT.shoulder(1)}" data-hand="${JOINT.hand(1)}"`),
  };
}

const browMood = (o = {}) => ({ ...BROW, ...o });
export const character = {
  name: '猫', skeleton: '直立小动物（头、尾巴、身体、带手肘的两臂、带膝盖的两腿）', neck: JOINT.neck, headCrop: [70, 30, 460, 440],
  layers({ look = -1, mood = {}, pose = {}, shut = false } = {}) {
    const m = { lid: LID, ...mood };
    const h = catHead(look, { ...m, lid: 0 }), b = catBody(pose);
    return [
      { svg: svg(600, 900, [b.back, b.costume]) },
      { svg: svg(600, 900, [group('head', [...h.head, h.irises, m.lid && !shut ? halfLids(m.lid) : '', h.mouth]), shut ? group('shut', h.blink) : '']), head: true },
      { svg: svg(600, 900, [b.front]) },
    ];
  },
  moods: [
    ['平常', {}],
    ['得意', { look: -1, mood: { mouth: 'smirk', lid: 0.44, look: [-0.6, 0.35], brow: browMood({ dy: -64, tilt: 4, arch: 8 }) }, tilt: -5 }],
    ['开心', { look: 1, mood: { mouth: 'grin', lid: 0, brow: browMood({ dy: -64, tilt: -3, arch: 8 }) } }],
    ['惊讶', { look: 0, mood: { mouth: 'o', lid: 0, look: [0, -0.25], brow: browMood({ dy: -72, tilt: -3, arch: 10 }) } }],
    ['嫌弃', { look: -1, mood: { mouth: 'frown', lid: 0.5, look: [-0.7, 0.2], brow: browMood({ dy: -52, tilt: 12, arch: 1 }) } }],
    ['闭眼', { shut: true, mood: { mouth: 'smile', lid: 0 } }],
  ],
  poses: [
    ['叉腰品评', { look: -1, mood: { mouth: 'smirk', lid: 0.4, look: [-0.6, 0.3] }, pose: { back: [34, -84], front: [-34, 84], tail: -8 }, tilt: -4 }],
    ['慢慢招手', { look: 1, mood: { mouth: 'smirk' }, pose: { front: [-104, -26], back: [8, 0], tail: 7 }, tilt: 4 }],
    ['踮脚走', { look: 1, pose: { front: [-14, -8], back: [18, 0], legBack: [14, 10], legFront: [-16, -8], tail: -5 }, tilt: 3 }],
    ['伸懒腰', { look: 0, shut: true, mood: { mouth: 'o', lid: 0 }, pose: { back: [95, 22], front: [-95, -22], legBack: [-4, 0], legFront: [4, 0], tail: 15 }, tilt: -6 }],
  ],
  palette: [['蓝灰猫毛', CAT.fur], ['深色虎斑', CAT.furDeep], ['白口鼻与胸毛', CAT.white], ['金色虹膜', CAT.iris], ['耳内粉', CAT.innerEar], ['粉鼻头', CAT.nose], ['青绿项圈', CAT.collar], ['铃铛金', CAT.bell]],
};

// ---- the rig --------------------------------------------------------------------------------
// Extras: 'tail' (parent torso, drawn first); 'lidsHalf' (show 'eyes', when 'half': her usual
// slightly lowered lids, the default); 'mouth-smirk' (the default mouth). Pupils carry the gold iris.
export function rig() {
  const P = bodyParts(), { cx, cy, gap, eye, pupil } = FACE, one = (body) => svg(600, 900, body);
  const brow = (s) => {
    const ex = cx + s * gap, y = cy + BROW.dy, l = BROW.len * 0.55;
    return flat(ribbon([[ex - s * l, y + BROW.tilt], [ex, y - BROW.arch], [ex + s * l, y - BROW.tilt * 0.6]], BROW.w, BROW.w * 0.55), BROW.color);
  };
  const my = cy + MY;
  const h = catHead(0, { mouth: 'none', brow: null, pupil: 0.001, lid: 0 });
  const parts = [
    { id: 'tail', parent: 'torso', pivot: TAIL, body: P.tail },
    { id: 'foreBack', parent: 'upperBack', pivot: JOINT.elbow(-1), body: P.foreBack },
    { id: 'upperBack', parent: 'torso', pivot: JOINT.shoulder(-1), body: P.upperBack },
    { id: 'shinBack', parent: 'thighBack', pivot: JOINT.knee(-1), body: P.shinBack },
    { id: 'thighBack', parent: 'torso', pivot: JOINT.hipJ(-1), body: P.thighBack },
    { id: 'shinFront', parent: 'thighFront', pivot: JOINT.knee(1), body: P.shinFront },
    { id: 'thighFront', parent: 'torso', pivot: JOINT.hipJ(1), body: P.thighFront },
    { id: 'torso', parent: null, pivot: JOINT.hip, body: P.torso },
    { id: 'head', parent: 'torso', pivot: JOINT.neck, body: h.head },
    { id: 'pupils', parent: 'head', pivot: [cx, cy], slide: [eye[0] - pupil - 1, eye[1] - pupil - 1], body: [irises()] },
    { id: 'lidsHalf', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'half', body: [halfLids()] },
    { id: 'lids', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'shut', body: [h.blink] },
    { id: 'browL', parent: 'head', pivot: [cx - gap, cy + BROW.dy], body: [layer('t', [brow(-1)])] },
    { id: 'browR', parent: 'head', pivot: [cx + gap, cy + BROW.dy], body: [layer('t', [brow(1)])] },
    ...['smile', 'grin', 'o', 'smirk', 'frown'].map((name) => ({ id: `mouth-${name}`, parent: 'head', pivot: [cx, my], show: 'mouth', when: name, body: [mouthShape(name)] })),
    { id: 'foreFront', parent: 'upperFront', pivot: JOINT.elbow(1), body: P.foreFront },
    { id: 'upperFront', parent: 'torso', pivot: JOINT.shoulder(1), body: P.upperFront },
  ];
  return { name: 'cat', size: [600, 900], root: 'torso', feet: [300, 890], defaults: { eyes: 'half', mouth: 'smirk' },
    parts: parts.map((p) => ({ ...p, svg: one(p.body), body: undefined })) };
}
