// 母鸡：庄园里最爱发表意见的一位，坚信全世界都该按她的规矩下蛋。
// 一只圆滚滚的真母鸡：整颗金色羽毛圆头（没有兜帽、没有脸罩），家族的低位大眼，
// 小小的尖嘴和下面的红肉垂，头顶招牌红鸡冠；圆身子配奶油色胸脯，翘起的尾羽扇，细橙腿三趾脚。
// 骄傲靠扬起的眉毛和"顺着嘴尖往下看"的眼神表达，平时眼睛是睁开的。
// 鸟骨架：torso、head、wingBack、wingFront、tailFeathers、legBack、legFront + 脸部零件。
// 嘴型零件 mouth-* 就是整只鸟嘴（闭着、张开、歪着……），所以 head 上不画嘴。
import { C, blob, ellipsePath, piece, flat, layer, ribbon, group, svg } from '../kit.mjs';
import { face } from '../cast.mjs';

const HEN = {
  feather: '#dd9b43', featherDeep: '#b46a2c', featherPale: '#f2c477', down: C.cream, downShade: '#efdcbc',
  tail: '#8a4f25', tailPale: '#c98642',
  iris: '#4a3320', beak: '#f5b93b', beakDeep: '#c97a1e', mouthIn: '#5e1d16',
  comb: C.red, combDeep: C.redDeep, cheek: '#ec8a68',
  leg: '#e98b2f', legDeep: '#c56d1f', wing: '#c47a34', wingPale: '#eab565',
};
const turn = (deg, at, body) => `<g${deg ? ` transform="rotate(${deg} ${at[0]} ${at[1]})"` : ''}>${Array.isArray(body) ? body.join('') : body}</g>`;
const FACE = { cx: 300, cy: 324, gap: 84, eye: [34, 38], pupil: 24 };
const BROW = { dy: -56, len: 30, tilt: 3, w: 8.5, color: '#7a4320', arch: 6 };
const MY = 70; // mouth-* pivot: cy + 70
const JOINT = {
  neck: [300, 446], hip: [300, 676],
  shoulder: (s) => [300 + s * 86, 520],
  wing: (s) => [300 + s * 138, 652],
  hipJ: (s) => [300 + s * 38, 684],
  knee: (s) => [300 + s * 42, 774],
  ankle: (s) => [300 + s * 46, 862],
};
const TAIL = [270, 674];

// ---- beak: the hen's "mouth" -----------------------------------------------------------
// A short pointed beak between the eyes, pointing down; the lower half shows when it opens.
const BX = FACE.cx, BY = 344; // top of the beak
function beak(name = 'smile') {
  const up = (dy = 0, w = 27, tip = 46) => flat(blob([[BX - w, BY + dy], [BX, BY - 5 + dy], [BX + w, BY + dy], [BX + 7, BY + tip * 0.72 + dy], [BX, BY + tip + dy], [BX - 7, BY + tip * 0.72 + dy]], 0.55), HEN.beak);
  const ridge = (dy = 0) => flat(ribbon([[BX, BY + 2 + dy], [BX, BY + 22 + dy]], 3.5, 1.5), HEN.beakDeep);
  const lower = (dy, w = 15, tip = 20, c = HEN.beakDeep) => flat(blob([[BX - w, BY + 30 + dy], [BX + w, BY + 30 + dy], [BX, BY + 30 + tip + dy]], 0.5), c);
  const inside = (w, h) => flat(ellipsePath(BX, BY + 36, w, h), HEN.mouthIn);
  const m = {
    // closed, content: the lower half just peeks out under the tip
    smile: [lower(-2), up(), ridge()],
    // open and chattering
    grin: [inside(19, 19), flat(ellipsePath(BX, BY + 46, 10, 6), '#e0695a'), lower(18, 18, 22, HEN.beak), up(-4), ridge(-4)],
    // a little round "oh!"
    o: [inside(15, 23), lower(24, 14, 20, HEN.beak), up(-6, 25, 42), ridge(-6)],
    // closed, tipped up on one side: "hmph, I knew it"
    smirk: [`<g transform="rotate(-14 ${BX} ${BY + 10})">${[lower(-2), up(), ridge()].join('')}</g>`],
    // pursed: narrow and pointing down
    frown: [lower(2, 12, 18), up(2, 21, 52), ridge(2)],
  };
  return layer('s1', m[name] ?? m.smile);
}

// a half-shut lid (the same rounded lid as face()), for the haughty look
function halfLids(lid = 0.42) {
  const { cx, cy, gap, eye } = FACE;
  return layer('t', [-1, 1].map((s) => {
    const ex = cx + s * gap, ey = cy, y = ey - eye[1] + 2 * eye[1] * lid, RX = eye[0] + 3, RY = eye[1] + 3;
    const w = RX * Math.sqrt(Math.max(0.02, 1 - ((y - ey) / RY) ** 2));
    return flat(`M ${ex - w} ${y} A ${RX} ${RY} 0 ${y > ey ? 1 : 0} 1 ${ex + w} ${y} Q ${ex} ${y + eye[1] * 0.28} ${ex - w} ${y} Z`, HEN.feather)
      + flat(ribbon([[ex - w + 3, y], [ex, y + eye[1] * 0.14], [ex + w - 3, y]], 5, 5), HEN.featherDeep);
  }));
}

// ---- head -----------------------------------------------------------------------------
function henHead(look = -1, mood = {}) {
  const { mouth = 'smile', ...rest } = mood;
  const f = face({
    ...FACE, look: [look * 0.72, 0.1], iris: HEN.iris, skin: HEN.feather, lidColor: HEN.feather,
    nose: false, mouth: 'none', my: MY, brow: BROW, lashes: true,
    cheek: { dx: 116, dy: 50, r: 24, ry: 17, color: HEN.cheek, op: 0.6 },
    ...rest,
  });
  const head = [
    // the comb first, so the round head covers its root: three round lobes, the middle one tallest
    layer('p0', [flat(blob([[232, 178], [222, 132], [238, 100], [262, 108], [270, 70], [296, 46], [322, 62], [328, 96], [350, 76], [376, 92], [378, 134], [368, 178]], 0.95), HEN.comb)], { rot: 6, at: [300, 170] }),
    layer('t', [flat(ribbon([[262, 150], [270, 116], [284, 82]], 8, 3), HEN.combDeep), flat(ribbon([[330, 150], [338, 118], [352, 98]], 7, 3), HEN.combDeep)], { op: 0.5, rot: 6, at: [300, 170] }),
    // one round head of golden feathers; little feather tips stick out at the cheeks
    piece(blob([[300, 120], [396, 132], [462, 184], [488, 266], [482, 348], [458, 404], [420, 440], [392, 462], [368, 456], [346, 472], [322, 464], [300, 478], [278, 464], [254, 472], [232, 456], [208, 462], [180, 440], [142, 404], [118, 348], [112, 266], [138, 184], [204, 132]], 0.95), HEN.feather, { f: 'p1' }),
    // a few feather marks at the jaw
    layer('t', [
      flat(ribbon([[150, 396], [170, 414], [194, 414]], 6, 3), HEN.featherDeep), flat(ribbon([[450, 396], [430, 414], [406, 414]], 6, 3), HEN.featherDeep),
      flat(ribbon([[196, 436], [220, 448], [244, 446]], 6, 3), HEN.featherDeep), flat(ribbon([[404, 436], [380, 448], [356, 446]], 6, 3), HEN.featherDeep),
    ], { op: 0.5 }),
    // red wattle under the beak
    layer('s1', [flat(blob([[300, 386], [316, 390], [322, 412], [313, 434], [301, 428], [300, 422], [299, 428], [287, 434], [278, 412], [284, 390]], 0.85), HEN.comb)]),
    layer('t', [flat(ellipsePath(291, 414, 3, 7), HEN.combDeep), flat(ellipsePath(309, 414, 3, 7), HEN.combDeep)], { op: 0.45 }),
    ...f.open,
  ];
  return { head, beak: mouth === 'none' ? '' : beak(mouth), blink: f.blink };
}

// ---- body -----------------------------------------------------------------------------
// a single tail feather: thin at the base, round at the tip
const feather = ([bx, by], [tx, ty], w) => {
  const dx = tx - bx, dy = ty - by, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
  const at = (t, k) => [bx + dx * t + nx * w * k, by + dy * t + ny * w * k];
  return blob([[bx, by], at(0.45, 0.42), at(0.82, 0.55), [tx, ty], at(0.82, -0.55), at(0.45, -0.42)], 0.9);
};
function bodyParts() {
  const wing = (s) => {
    const X = (x) => 300 + s * x;
    return [
      // a rounded wing hanging from the shoulder, a little away from the body, feather tips at the bottom
      piece(blob([[X(64), 512], [X(86), 494], [X(122), 498], [X(156), 530], [X(182), 586], [X(192), 642], [X(180), 684], [X(160), 670], [X(146), 694], [X(128), 676], [X(110), 694], [X(94), 666], [X(76), 614], [X(62), 560]], 0.85), HEN.wing, { f: 'p3' }),
      layer('t', [
        flat(ribbon([[X(106), 540], [X(124), 598], [X(122), 652]], 8, 4), HEN.wingPale),
        flat(ribbon([[X(138), 548], [X(158), 602], [X(158), 656]], 7, 3), HEN.wingPale),
        flat(ribbon([[X(86), 560], [X(94), 612], [X(98), 652]], 6, 3), HEN.wingPale),
      ], { op: 0.7 }),
    ];
  };
  const leg = (s) => {
    const h = JOINT.hipJ(s), k = JOINT.knee(s), a = JOINT.ankle(s);
    const toe = (dx, dy) => flat(ribbon([[a[0], a[1] - 2], [a[0] + dx * 0.55, a[1] + dy * 0.6], [a[0] + dx, a[1] + dy]], 12, 9), HEN.leg);
    return [
      // a thin orange leg, a fluffy feather "trouser" at the top
      layer('p0', [flat(ribbon([[h[0], h[1] - 10], k, a], 14, 12), HEN.leg)]),
      layer('s1', [toe(-36, 18), toe(36, 18), toe(s * 6, 26), flat(ellipsePath(a[0], a[1] + 4, 11, 10), HEN.leg),
        ...[[-36, 18], [36, 18], [s * 6, 26]].map(([dx, dy]) => flat(ellipsePath(a[0] + dx, a[1] + dy, 6.5, 5.5), HEN.leg))]),
      layer('t', [flat(ribbon([[a[0] - 5, a[1] - 40], [a[0] + 5, a[1] - 40]], 3, 3), HEN.legDeep), flat(ribbon([[a[0] - 5, a[1] - 24], [a[0] + 5, a[1] - 24]], 3, 3), HEN.legDeep)], { op: 0.6 }),
      piece(blob([[h[0] - 30, 712], [h[0], 700], [h[0] + 30, 712], [h[0] + 28, 748], [h[0] + 14, 742], [h[0] + 4, 760], [h[0] - 8, 744], [h[0] - 22, 756], [h[0] - 26, 738]], 0.9), HEN.featherPale, { f: 'p1' }),
    ];
  };
  return {
    // a perky fan of four feathers rising behind the body on the left
    tailFeathers: [
      piece(feather([246, 628], [118, 438], 52), HEN.tail, { f: 'p0' }),
      piece(feather([246, 636], [84, 494], 52), HEN.featherDeep, { f: 'p0' }),
      layer('s1', [flat(feather([246, 644], [70, 562], 50), HEN.tail), flat(feather([250, 652], [84, 628], 46), HEN.featherDeep)]),
      layer('t', [
        flat(ribbon([[220, 600], [168, 520], [128, 452]], 4, 2), HEN.tailPale), flat(ribbon([[214, 612], [150, 556], [96, 502]], 4, 2), HEN.tailPale),
        flat(ribbon([[214, 626], [140, 596], [84, 566]], 4, 2), HEN.tailPale), flat(ribbon([[214, 640], [148, 634], [98, 628]], 4, 2), HEN.tailPale),
      ], { op: 0.8 }),
    ],
    wingBack: wing(-1), legBack: leg(-1), legFront: leg(1),
    torso: [
      // a plump round body; the head sits on top of it, no neck
      piece(blob([[300, 430], [392, 444], [458, 494], [486, 572], [476, 652], [432, 712], [366, 744], [300, 752], [234, 744], [168, 712], [124, 652], [114, 572], [142, 494], [208, 444]], 0.95), HEN.feather, { f: 'p1' }),
      // cream breast with soft feather scallops
      piece(blob([[300, 470], [356, 480], [398, 524], [410, 600], [390, 668], [346, 712], [300, 724], [254, 712], [210, 668], [190, 600], [202, 524], [244, 480]], 0.95), HEN.down, { f: 'p2' }),
      layer('t', [[[262, 520], [338, 520], [300, 548]], [[230, 586], [300, 600], [370, 586], [266, 640], [334, 640], [300, 676]]].flat().map(([x, y]) => flat(ribbon([[x - 22, y - 6], [x, y + 6], [x + 22, y - 6]], 6, 3), HEN.downShade))),
      layer('t', [
        flat(ribbon([[152, 600], [166, 640], [190, 676]], 7, 3), HEN.featherDeep), flat(ribbon([[448, 600], [434, 640], [410, 676]], 7, 3), HEN.featherDeep),
      ], { op: 0.5 }),
    ],
    wingFront: wing(1),
  };
}

function henBody(pose = {}) {
  const { back = 0, front = 0, legBack = 0, legFront = 0, tail = 0 } = pose, P = bodyParts();
  return {
    // front-on, both wings lie over the round body (the back one under the head, the front one on top)
    back: group('tail', turn(tail, TAIL, P.tailFeathers)),
    costume: group('costume', [turn(legBack, JOINT.hipJ(-1), P.legBack), turn(legFront, JOINT.hipJ(1), P.legFront), ...P.torso,
      group('wing-back', turn(back, JOINT.shoulder(-1), P.wingBack), `data-pivot="${JOINT.shoulder(-1)}" data-hand="${JOINT.wing(-1)}"`)]),
    front: group('wing-front', turn(front, JOINT.shoulder(1), P.wingFront), `data-pivot="${JOINT.shoulder(1)}" data-hand="${JOINT.wing(1)}"`),
  };
}

const browMood = (o = {}) => ({ ...BROW, ...o });
export const character = {
  name: '母鸡', skeleton: '鸟（头、身体、两翼、尾羽、两腿）', neck: JOINT.neck, headCrop: [100, 10, 400, 440],
  // spec.half: the haughty half-shut lids
  layers({ look = -1, mood = {}, pose = {}, shut = false, half = false } = {}) {
    const h = henHead(look, mood), b = henBody(pose);
    return [
      { svg: svg(600, 900, [b.back, b.costume]) },
      { svg: svg(600, 900, [group('head', [...h.head, half && !shut ? halfLids() : '', h.beak]), shut ? group('shut', h.blink) : '']), head: true },
      { svg: svg(600, 900, [b.front]) },
    ];
  },
  moods: [
    ['平常', {}],
    // haughty: lids half down, looking down along her beak, brows up, chin up
    ['得意', { half: true, look: -0.6, mood: { mouth: 'smirk', look: [-0.5, 0.55], brow: browMood({ dy: -66, tilt: 6, arch: 8 }) }, tilt: -5 }],
    ['开心', { look: 1, mood: { mouth: 'grin', brow: browMood({ dy: -64, tilt: -2, arch: 8 }) } }],
    ['惊讶', { look: 0, mood: { mouth: 'o', look: [0, -0.25], brow: browMood({ dy: -72, tilt: -3, arch: 10 }) } }],
    ['不满', { look: -1, mood: { mouth: 'frown', lid: 0.2, brow: browMood({ dy: -52, tilt: 14, arch: 1 }) } }],
    ['闭眼', { shut: true, mood: { mouth: 'smile' } }],
  ],
  poses: [
    ['叉腰训话', { half: true, look: -1, mood: { mouth: 'smirk', look: [-0.6, 0.5], brow: browMood({ dy: -66, tilt: 6, arch: 8 }) }, pose: { back: 24, front: -24, tail: -7 }, tilt: -4 }],
    ['招手叫乖', { look: 1, mood: { mouth: 'grin' }, pose: { back: 12, front: -72, tail: 8 }, tilt: 5 }],
    ['昂首踱步', { look: 1, mood: { look: [0.7, 0.3], brow: browMood({ dy: -66 }) }, pose: { back: 10, front: -10, legBack: 14, legFront: -14, tail: -5 }, tilt: -4 }],
    ['扑翅抗议', { look: 0, mood: { mouth: 'o' }, pose: { back: 76, front: -78, legBack: -8, legFront: 8, tail: -10 }, tilt: -5 }],
  ],
  palette: [['金黄羽毛', HEN.feather], ['深羽毛', HEN.featherDeep], ['浅金羽毛', HEN.featherPale], ['奶油胸脯', HEN.down], ['棕尾羽', HEN.tail], ['亮红鸡冠', HEN.comb], ['小尖嘴', HEN.beak], ['橙色细腿', HEN.leg]],
};

// ---- the rig ---------------------------------------------------------------------------
// Mouths: the whole beak (mouth-smile closed, mouth-grin open, mouth-o, mouth-smirk tipped, mouth-frown pursed).
// Extra: 'lidsHalf' (show 'eyes', when 'half'): the haughty half-shut lids. Resting face: eyes open, beak closed.
export function rig() {
  const P = bodyParts(), { cx, cy, gap, eye, pupil } = FACE, one = (body) => svg(600, 900, body);
  const eyes = [-1, 1].map((s) => [cx + s * gap, cy, s]);
  const brow = (s) => {
    const ex = cx + s * gap, y = cy + BROW.dy, l = BROW.len * 0.55;
    return flat(ribbon([[ex - s * l, y + BROW.tilt], [ex, y - BROW.arch], [ex + s * l, y - BROW.tilt * 0.6]], BROW.w, BROW.w * 0.55), BROW.color);
  };
  const my = cy + MY;
  const h = henHead(0, { mouth: 'none', brow: null, pupil: 0.001 });
  const parts = [
    { id: 'tailFeathers', parent: 'torso', pivot: TAIL, body: P.tailFeathers },
    { id: 'legBack', parent: 'torso', pivot: JOINT.hipJ(-1), body: P.legBack },
    { id: 'legFront', parent: 'torso', pivot: JOINT.hipJ(1), body: P.legFront },
    { id: 'torso', parent: null, pivot: JOINT.hip, body: P.torso },
    { id: 'wingBack', parent: 'torso', pivot: JOINT.shoulder(-1), body: P.wingBack },
    { id: 'head', parent: 'torso', pivot: JOINT.neck, body: h.head },
    { id: 'pupils', parent: 'head', pivot: [cx, cy], slide: [eye[0] - pupil - 1, eye[1] - pupil - 1], body: eyes.map(([ex, ey]) => flat(ellipsePath(ex, ey, pupil, pupil * 1.06), HEN.iris) + flat(ellipsePath(ex - pupil * 0.34, ey - pupil * 0.38, pupil * 0.3), '#fff', { op: 0.92 })) },
    { id: 'lidsHalf', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'half', body: [halfLids()] },
    { id: 'lids', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'shut', body: [h.blink] },
    { id: 'browL', parent: 'head', pivot: [cx - gap, cy + BROW.dy], body: [layer('t', [brow(-1)])] },
    { id: 'browR', parent: 'head', pivot: [cx + gap, cy + BROW.dy], body: [layer('t', [brow(1)])] },
    ...['smile', 'grin', 'o', 'smirk', 'frown'].map((name) => ({ id: `mouth-${name}`, parent: 'head', pivot: [cx, my], show: 'mouth', when: name, body: [beak(name)] })),
    { id: 'wingFront', parent: 'torso', pivot: JOINT.shoulder(1), body: P.wingFront },
  ];
  return { name: 'hen', size: [600, 900], root: 'torso', feet: [300, 888], defaults: { eyes: 'open', mouth: 'smile' },
    parts: parts.map((p) => ({ ...p, svg: one(p.body), body: undefined })) };
}
