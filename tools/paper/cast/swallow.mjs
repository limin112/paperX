// The swallow (燕子) that carries Thumbelina south. Seen from the side, flying to the right, with
// its head turned to look at us so it keeps the family face (big low-set eyes). A barn swallow:
// navy-blue cap and back, rusty forehead and throat, cream belly, long swept wings, a long forked
// tail. The back is a gentle, nearly level line: rig().seat is where a rider sits.
// Parts: torso (root), head, wingBack (far wing), wingFront (near wing), tailFeathers, legBack,
// legFront; the beak is the mouth (closed for smile/frown, open for o/grin, so it can chirp).
// Wings lie folded back along the body at rest; turn them clockwise (positive) to lift them.
import { C, blob, poly, ellipsePath, piece, flat, layer, ribbon, group, svg } from '../kit.mjs';
import { face } from '../cast.mjs';

export const SW = { back: '#344d68', backDeep: '#22374f', backPale: '#6f8ca4', belly: '#f3e6cc', throat: '#ad5436', iris: '#272b33', beak: '#2f2a28', beakHi: '#5a4f49', foot: '#5b4638', blush: '#f2a08e' };
const turn = (deg, at, body) => `<g${deg ? ` transform="rotate(${deg} ${at[0]} ${at[1]})"` : ''}>${Array.isArray(body) ? body.join('') : body}</g>`;
// the face, on a head turned towards us (centre a little right of the body)
const FACE = { cx: 434, cy: 398, gap: 54, eye: [28, 32], pupil: 20 };
const BROW = { dy: -46, len: 20, tilt: -2, w: 5, color: SW.backPale, arch: 4 };
const BK = [434, 440]; // where the beak sits
const BEAK = {
  closed: () => [flat(poly([[BK[0] - 15, BK[1] - 6], [BK[0] + 15, BK[1] - 6], [BK[0], BK[1] + 18]]), SW.beak), flat(poly([[BK[0] - 9, BK[1] - 4], [BK[0], BK[1] - 4], [BK[0] - 2, BK[1] + 6]]), SW.beakHi)],
  open: (k = 1) => [
    flat(poly([[BK[0] - 10, BK[1] + 2], [BK[0] + 10, BK[1] + 2], [BK[0], BK[1] + 12 + 14 * k]]), '#a8443a'),
    flat(poly([[BK[0] - 15, BK[1] - 8], [BK[0] + 15, BK[1] - 8], [BK[0], BK[1] + 8]]), SW.beak),
    flat(poly([[BK[0] - 11, BK[1] + 8 + 8 * k], [BK[0] + 11, BK[1] + 8 + 8 * k], [BK[0], BK[1] + 22 + 12 * k]]), SW.beak),
  ],
};
const beakFor = (mouth) => (mouth === 'o' ? BEAK.open(1) : mouth === 'grin' ? BEAK.open(0.6) : BEAK.closed());

export function swallowHead(look = -1, mood = {}) {
  const m = { mouth: 'smile', ...mood };
  const f = face({ ...FACE, look: [look * 0.7, 0.08], iris: SW.iris, skin: SW.back, lidColor: SW.back, nose: false, brow: BROW,
    cheek: { dx: 70, dy: 34, r: 16, color: SW.blush, op: 0.6 }, ...m, mouth: 'none' });
  const head = [
    piece(blob([[432, 276], [506, 292], [552, 354], [556, 426], [526, 486], [464, 520], [398, 518], [342, 484], [312, 424], [322, 350], [364, 298]], 0.95), SW.back, { f: 'p1' }),
    // the rusty throat: a crescent under the bill, running into the chest
    layer('s2', [flat(blob([[434, 446], [458, 452], [470, 480], [462, 510], [434, 522], [406, 510], [398, 480], [410, 452]], 0.9), SW.throat)]),
    layer('t', [flat(ribbon([[354, 328], [390, 298], [432, 290]], 6, 3), SW.backPale), flat(ribbon([[524, 358], [540, 400]], 5, 3), SW.backPale)], { op: 0.7 }),
    ...f.open,
    ...(m.mouth === 'none' ? [] : [layer('t', beakFor(m.mouth))]),
  ];
  return { head, blink: f.blink };
}

export const JOINT = {
  neck: [404, 508], hip: [300, 590], seat: [292, 488], flap: [-20, 50],
  wingBack: [352, 508], wingFront: [364, 522], tail: [156, 566], legBack: [282, 628], legFront: [320, 630],
};
export function bodyParts() {
  const wing = (dx, dy, color) => [
    piece(blob([[372 + dx, 500 + dy], [330 + dx, 492 + dy], [250 + dx, 498 + dy], [160 + dx, 516 + dy], [74 + dx, 544 + dy], [40 + dx, 566 + dy], [96 + dx, 568 + dy], [184 + dx, 566 + dy], [272 + dx, 564 + dy], [350 + dx, 554 + dy], [386 + dx, 530 + dy]], 0.85), color, { f: dx ? 'p0' : 'p2' }),
    layer('t', [[[340, 520], [250, 528], [150, 544], [80, 558]], [[340, 538], [260, 546], [170, 556]]].map((p) => flat(ribbon(p.map(([x, y]) => [x + dx, y + dy]), 5, 2), SW.backPale)), { op: 0.7 }),
  ];
  const leg = (x, x2) => [
    piece(ribbon([[x, 620], [x2, 690]], 9, 7), SW.foot, { f: 's1' }),
    layer('t', [flat(ribbon([[x2 - 14, 700], [x2, 690], [x2 + 16, 700]], 5, 3), SW.foot), flat(ribbon([[x2, 690], [x2 + 4, 704]], 4, 3), SW.foot)]),
  ];
  return {
    tailFeathers: [
      piece(blob([[166, 548], [110, 560], [44, 580], [12, 594], [66, 592], [126, 580], [168, 574]], 0.8), SW.backDeep, { f: 'p0' }),
      piece(blob([[168, 566], [104, 592], [34, 630], [12, 646], [70, 628], [132, 600], [172, 586]], 0.8), SW.backDeep, { f: 'p0' }),
      layer('t', [flat(ellipsePath(92, 578, 6, 3), C.white), flat(ellipsePath(84, 616, 6, 3), C.white)], { op: 0.8 }),
    ],
    wingBack: wing(-14, -16, SW.backDeep),
    legBack: leg(282, 278), legFront: leg(320, 324),
    torso: [
      // a sleek body; its top is nearly level where a rider sits
      piece(blob([[130, 562], [176, 522], [246, 496], [330, 488], [400, 496], [452, 520], [472, 560], [450, 604], [392, 630], [300, 642], [210, 632], [154, 606]], 0.9), SW.back, { f: 'p1' }),
      layer('s1', [flat(blob([[170, 590], [250, 606], [340, 612], [420, 596], [460, 566], [452, 604], [392, 630], [300, 642], [210, 632], [160, 606]], 0.85), SW.belly)]),
      layer('t', [flat(ribbon([[200, 512], [290, 492], [380, 494]], 6, 4), SW.backPale)], { op: 0.6 }),
      layer('s2', [flat(blob([[384, 504], [440, 510], [480, 540], [478, 590], [446, 618], [400, 612], [372, 570]], 0.9), SW.belly)]),
    ],
    wingFront: wing(0, 0, SW.back),
  };
}
// pose: { wingBack, wingFront, tail, legBack, legFront, lean } in degrees, clockwise; lean turns the whole bird
export function swallowBody(pose = {}) {
  const { wingBack: wb = 0, wingFront: wf = 0, tail = 0, legBack = 0, legFront = 0 } = pose, P = bodyParts();
  return {
    back: group('wing-back', turn(wb, JOINT.wingBack, P.wingBack)),
    costume: group('costume', [turn(tail, JOINT.tail, P.tailFeathers), turn(legBack, JOINT.legBack, P.legBack), turn(legFront, JOINT.legFront, P.legFront), ...P.torso]),
    front: group('wing-front', turn(wf, JOINT.wingFront, P.wingFront)),
  };
}

export const character = {
  name: '燕子', skeleton: '鸟·侧身朝右（头转向观众、躯干、远翅、近翅、叉尾、双腿；背上可驮人）', neck: JOINT.neck, headCrop: [290, 256, 290, 290], thumbCrop: [0, 250, 600, 650],
  layers({ look = -1, mood = {}, pose = {}, shut = false } = {}) {
    const h = swallowHead(look, mood), b = swallowBody(pose);
    const lean = (body) => (pose.lean ? [turn(pose.lean, JOINT.hip, body)] : body);
    return [
      { svg: svg(600, 900, lean([b.back, b.costume])) },
      { svg: svg(600, 900, lean([group('head', h.head), shut ? group('shut', h.blink) : ''])), head: !pose.lean },
      { svg: svg(600, 900, lean([b.front])) },
    ];
  },
  moods: [
    ['平常', {}],
    ['开心', { look: 0, mood: { mouth: 'grin', look: [0, -0.25], brow: { ...BROW, dy: -52, arch: 7 } } }],
    ['唱歌', { look: 0, mood: { mouth: 'o', lid: 0.3, look: [0, -0.4], brow: { ...BROW, dy: -52, arch: 7 } } }],
    ['关切', { look: -1, mood: { mouth: 'frown', look: [-0.3, 0.45], brow: { ...BROW, tilt: -10, arch: 0 } } }],
    ['害羞', { look: 1, mood: { look: [0.6, 0.45], cheek: { dx: 66, dy: 40, r: 24, color: SW.blush, op: 0.95 } } }],
    ['闭眼', { shut: true }],
  ],
  poses: [
    ['停落', { look: -1, pose: {} }],
    ['展翅高飞', { look: 1, mood: { mouth: 'grin' }, pose: { wingBack: 52, wingFront: 44, tail: -6, legBack: -40, legFront: -40, lean: -10 } }],
    ['向下扇翅', { look: 1, pose: { wingBack: -16, wingFront: -22, tail: 8, legBack: -40, legFront: -40, lean: -6 } }],
    ['回头招呼', { look: -1, mood: { mouth: 'o', look: [-0.8, -0.2] }, pose: { wingFront: 22, wingBack: 18 }, tilt: -8 }],
  ],
  palette: [['背羽深蓝', SW.back], ['翼羽墨蓝', SW.backDeep], ['背羽浅蓝', SW.backPale], ['腹部米白', SW.belly], ['额喉锈红', SW.throat], ['瞳色', SW.iris], ['小黑嘴', SW.beak]],
};

export function rig() {
  const P = bodyParts(), { cx, cy, gap, eye, pupil } = FACE, eyes = [-1, 1].map((s) => [cx + s * gap, cy]);
  const brow = (s) => { const ex = cx + s * gap, y = cy + BROW.dy, l = BROW.len * 0.55; return flat(ribbon([[ex - s * l, y + BROW.tilt], [ex, y - BROW.arch], [ex + s * l, y - BROW.tilt * 0.6]], BROW.w, BROW.w * 0.55), BROW.color); };
  const h = swallowHead(0, { mouth: 'none', brow: null, pupil: 0.001 });
  const mouths = { smile: BEAK.closed(), frown: BEAK.closed(), o: BEAK.open(1), grin: BEAK.open(0.6) };
  const parts = [
    { id: 'tailFeathers', parent: 'torso', pivot: JOINT.tail, body: P.tailFeathers },
    { id: 'wingBack', parent: 'torso', pivot: JOINT.wingBack, body: P.wingBack },
    { id: 'legBack', parent: 'torso', pivot: JOINT.legBack, body: P.legBack },
    { id: 'legFront', parent: 'torso', pivot: JOINT.legFront, body: P.legFront },
    { id: 'torso', parent: null, pivot: JOINT.hip, body: P.torso },
    { id: 'head', parent: 'torso', pivot: JOINT.neck, body: h.head },
    { id: 'pupils', parent: 'head', pivot: [cx, cy], slide: [eye[0] - pupil - 1, eye[1] - pupil - 1], body: eyes.map(([ex, ey]) => flat(ellipsePath(ex, ey, pupil, pupil * 1.06), SW.iris) + flat(ellipsePath(ex - pupil * 0.34, ey - pupil * 0.38, pupil * 0.3), '#fff', { op: 0.92 })) },
    { id: 'lids', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'shut', body: [h.blink] },
    { id: 'browL', parent: 'head', pivot: [cx - gap, cy + BROW.dy], body: [brow(-1)] },
    { id: 'browR', parent: 'head', pivot: [cx + gap, cy + BROW.dy], body: [brow(1)] },
    ...Object.entries(mouths).map(([name, body]) => ({ id: `mouth-${name}`, parent: 'head', pivot: BK, show: 'mouth', when: name, body: [layer('t', body)] })),
    { id: 'wingFront', parent: 'torso', pivot: JOINT.wingFront, body: P.wingFront },
  ];
  // seat: where a rider sits on the back (in the drawing's units, moves with the torso); faces right
  return { name: 'swallow', size: [600, 900], root: 'torso', feet: [300, 704], seat: JOINT.seat, faces: 'right', parts: parts.map((p) => ({ ...p, svg: svg(600, 900, p.body), body: undefined })) };
}
