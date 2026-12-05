// 鸭妈妈：小鸭们的妈妈。和丑小鸭同一套长相（圆绒头、低位大眼、眼睛下面一张宽软的鸭嘴、绒球身子、大蹼脚），
// 只是大一号、更圆、更稳当：棕色羽毛配米白胸口和下巴，眼睛上方一道浅色眉纹，带一点睫毛，
// 头顶一束梳得服帖、向后弯的冠羽，脖子上系一条小方巾。
// 鸟骨架：头、躯干、两翼、尾羽、两腿，所有关节都用圆头互相盖住。
import { C, blob, ellipsePath, piece, flat, layer, ribbon, group, svg } from '../kit.mjs';
import { face } from '../cast.mjs';

const MD = {
  feather: '#9b6b50', featherDeep: '#6d4939', featherMid: '#ba8664',
  cream: '#f2e4cb', down: '#fbf5e9', iris: '#49352c',
  beak: '#de9e56', beakDeep: '#a96d39', cheek: '#e08f7c', leg: '#c98446', foot: '#d9944f', mouth: '#7e3f32',
  scarf: '#7f9fb4', scarfDeep: '#5f7f96',
};

// the family face, eyes a touch smaller than the babies'
const FACE = { cx: 300, cy: 322, gap: 80, eye: [31, 35], pupil: 21 };
const MY = 90;
// her brows are the pale stripe above each eye that real ducks have
const BROW = { dy: -50, len: 34, tilt: -2, w: 7, color: MD.cream, arch: 5 };
const JOINT = {
  neck: [300, 450], hip: [300, 700],
  shoulder: (s) => [300 + s * 116, 526], wing: (s) => [300 + s * 164, 704],
  hipJ: (s) => [300 + s * 46, 736], knee: (s) => [300 + s * 48, 802], ankle: (s) => [300 + s * 52, 860],
};

const turn = (deg, at, body) => `<g${deg ? ` transform="rotate(${deg} ${at[0]} ${at[1]})"` : ''}>${Array.isArray(body) ? body.join('') : body}</g>`;
// a fluffy outline: an ellipse with small soft bumps all round
const fluff = (cx, cy, rx, ry, n, amp) => blob(Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2 - Math.PI / 2, r = 1 + (i % 2 ? -amp : amp);
  return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r];
}), 1);

function bill() {
  return [
    piece(blob([[300, 376], [350, 378], [392, 391], [398, 408], [370, 427], [300, 434], [230, 427], [202, 408], [208, 391], [250, 378]], 0.8), MD.beak, { f: 's1' }),
    layer('t', [
      flat(ribbon([[216, 411], [258, 424], [300, 428], [342, 424], [384, 411]], 6, 6), MD.beakDeep),
      flat(ellipsePath(284, 391, 3.4, 2.6), MD.beakDeep), flat(ellipsePath(316, 391, 3.4, 2.6), MD.beakDeep),
      flat(ellipsePath(300, 384, 24, 4.6), '#f0c48e'),
    ], { op: 0.88 }),
  ];
}

function motherHead(look = -1, mood = {}) {
  const { beakOpen, ...faceMood } = mood; // beakOpen: kept for old specs
  const f = face({ ...FACE, look: [look * 0.62, 0.1], iris: MD.iris, skin: MD.feather, lidColor: MD.feather,
    nose: false, mouth: 'smile', my: MY, mouthColor: MD.beakDeep, brow: BROW, lashes: true,
    cheek: { dx: 118, dy: 52, r: 26, ry: 18, color: MD.cheek, op: 0.62 }, ...faceMood });
  const head = [
    // a neat crest: two plump feathers combed back in a soft swoop, the tips curling down
    piece(blob([[320, 172], [334, 132], [372, 112], [412, 118], [434, 142], [430, 164], [414, 156], [398, 140], [370, 140], [352, 172]], 0.9), MD.featherDeep, { f: 'p0' }),
    piece(blob([[266, 172], [266, 126], [292, 94], [336, 76], [382, 78], [412, 96], [414, 124], [398, 122], [380, 106], [348, 104], [320, 122], [312, 172]], 0.9), MD.featherDeep, { f: 'p0' }),
    layer('t', [flat(ribbon([[288, 150], [296, 116], [326, 94], [366, 88], [394, 98]], 6, 2), MD.featherMid), flat(ribbon([[344, 154], [368, 130], [404, 130], [420, 144]], 5, 2), MD.featherMid)], { op: 0.85 }),
    // a smooth halo a shade deeper (she is sleeker than her babies), then the round head
    piece(fluff(300, 302, 186, 166, 36, 0.018), MD.featherDeep, { f: 'p0' }),
    piece(blob([[300, 150], [394, 160], [458, 212], [480, 298], [466, 380], [414, 436], [300, 458], [186, 436], [134, 380], [120, 298], [142, 212], [206, 160]], 1), MD.feather, { f: 'p1' }),
    layer('t', [
      flat(ribbon([[176, 222], [204, 194], [238, 184]], 6, 3), MD.featherMid), flat(ribbon([[424, 222], [396, 194], [362, 184]], 6, 3), MD.featherMid),
      flat(ribbon([[146, 336], [154, 304]], 5, 3), MD.featherMid), flat(ribbon([[454, 336], [446, 304]], 5, 3), MD.featherMid),
    ], { op: 0.7 }),
    ...bill(),
    ...f.open,
  ];
  return { head, blink: f.blink };
}

function bodyParts() {
  const wing = (s) => [
    piece(blob([[300 + s * 92, 504], [300 + s * 150, 510], [300 + s * 196, 564], [300 + s * 210, 646], [300 + s * 184, 718], [300 + s * 132, 748], [300 + s * 88, 704], [300 + s * 76, 590]], 0.82), s < 0 ? MD.featherDeep : MD.feather, { f: s < 0 ? 'p0' : 'p1' }),
    layer('t', [
      flat(ribbon([[300 + s * 116, 574], [300 + s * 140, 640], [300 + s * 126, 706]], 8, 4), MD.featherMid),
      flat(ribbon([[300 + s * 148, 590], [300 + s * 168, 648], [300 + s * 152, 704]], 6, 3), MD.cream),
      flat(ribbon([[300 + s * 96, 620], [300 + s * 106, 668], [300 + s * 98, 712]], 6, 3), MD.cream),
    ], { op: 0.6 }),
  ];
  const leg = (s) => {
    const h = JOINT.hipJ(s), k = JOINT.knee(s), a = JOINT.ankle(s), y = a[1];
    return [
      piece(ribbon([[h[0], h[1] - 16], k, [a[0], y - 8]], 24, 18), MD.leg, { f: 'p0' }),
      // a big webbed foot: three rounded toes, turned a little outwards
      layer('s1', [flat(blob([[a[0] - 13, y - 12], [a[0] + 13, y - 12], [a[0] + s * 44 + 6, y + 6], [a[0] + s * 54, y + 20], [a[0] + s * 33, y + 15], [a[0] + s * 15, y + 24], [a[0], y + 17], [a[0] - s * 15, y + 24], [a[0] - s * 33, y + 17], [a[0] - s * 33, y + 4]], 0.7), MD.foot)]),
      layer('t', [flat(ribbon([[a[0], y - 6], [a[0] + s * 32, y + 13]], 3, 2), MD.beakDeep), flat(ribbon([[a[0], y - 6], [a[0] + s * 4, y + 19]], 3, 2), MD.beakDeep)], { op: 0.55 }),
    ];
  };
  // a little square kerchief, knotted at the front, the point hanging over her chest
  const kerchief = [
    piece(blob([[212, 464], [300, 486], [388, 464], [378, 498], [338, 536], [300, 598], [262, 536], [222, 498]], 0.82), MD.scarf, { f: 's2' }),
    layer('t', [
      flat(ribbon([[236, 486], [300, 506], [364, 486]], 5, 5), MD.scarfDeep),
      ...[[262, 506], [300, 530], [338, 506], [282, 556], [318, 556], [300, 580], [242, 484], [358, 484]].map(([x, y]) => flat(ellipsePath(x, y, 5.5), MD.down)),
    ], { op: 0.85 }),
    piece(blob([[284, 470], [316, 470], [322, 490], [300, 500], [278, 490]], 0.9), MD.scarfDeep, { f: 's2' }),
    layer('s1', [flat(blob([[314, 484], [336, 494], [338, 516], [324, 508], [312, 494]], 0.8), MD.scarfDeep), flat(blob([[286, 484], [264, 494], [262, 516], [276, 508], [288, 494]], 0.8), MD.scarfDeep)]),
  ];
  return {
    wingBack: wing(-1), legBack: leg(-1), legFront: leg(1),
    tailFeathers: [
      piece(blob([[262, 660], [214, 618], [158, 628], [196, 680], [156, 700], [222, 724], [286, 726]], 0.7), MD.featherDeep, { f: 'p0' }),
      layer('t', [flat(ribbon([[196, 662], [244, 692], [274, 712]], 6, 3), MD.featherMid)], { op: 0.6 }),
    ],
    torso: [
      piece(blob([[280, 428], [320, 428], [326, 490], [274, 490]], 0.45), MD.feather, { f: 'p0' }),
      piece(fluff(300, 616, 194, 166, 34, 0.018), MD.feather, { f: 'p1' }),
      piece(fluff(300, 632, 126, 122, 24, 0.022), MD.cream, { f: 's1' }),
      layer('t', [
        flat(blob([[240, 580], [270, 600], [300, 586], [330, 600], [360, 580], [350, 616], [300, 632], [250, 616]], 0.9), MD.down),
        flat(blob([[232, 642], [264, 662], [300, 648], [336, 662], [368, 642], [354, 680], [300, 696], [246, 680]], 0.9), MD.down),
        ...[[[150, 566], [174, 612], [168, 664]], [[450, 566], [426, 612], [432, 664]], [[206, 712], [244, 740], [280, 752]], [[394, 712], [356, 740], [320, 752]]].map((q) => flat(ribbon(q, 7, 3), MD.featherMid)),
      ], { op: 0.66 }),
      ...kerchief,
    ],
    wingFront: wing(1),
  };
}

function motherBody(pose = {}) {
  const { back = 0, front = 0, legBack = 0, legFront = 0, tail = 0 } = pose, P = bodyParts();
  return {
    back: group('wing-back', turn(back, JOINT.shoulder(-1), P.wingBack), `data-pivot="${JOINT.shoulder(-1)}" data-hand="${JOINT.wing(-1)}"`),
    costume: group('costume', [turn(legBack, JOINT.hipJ(-1), P.legBack), turn(legFront, JOINT.hipJ(1), P.legFront), turn(tail, [300, 700], P.tailFeathers), ...P.torso]),
    front: group('wing-front', turn(front, JOINT.shoulder(1), P.wingFront), `data-pivot="${JOINT.shoulder(1)}" data-hand="${JOINT.wing(1)}"`),
  };
}

export const character = {
  name: '鸭妈妈', skeleton: '鸟（头、圆胖身体、两翼、尾羽、两腿）', neck: JOINT.neck, headCrop: [70, 40, 460, 430],
  layers({ look = -1, mood = {}, pose = {}, shut = false } = {}) {
    const h = motherHead(look, mood), b = motherBody(pose);
    return [{ svg: svg(600, 900, [b.back, b.costume]) }, { svg: svg(600, 900, [group('head', h.head), shut ? group('shut', h.blink) : '']), head: true }, { svg: svg(600, 900, [b.front]) }];
  },
  moods: [
    ['平常', {}],
    ['温柔', { look: 1, mood: { mouth: 'smile', lid: 0.18, brow: { ...BROW, tilt: -4, arch: 7 } } }],
    ['担忧', { look: -1, mood: { mouth: 'frown', look: [-0.4, 0.35], brow: { ...BROW, dy: -54, tilt: -10, arch: 1 } } }],
    ['惊讶', { look: 0, mood: { mouth: 'o', brow: { ...BROW, dy: -60, tilt: -3, arch: 9 } } }],
    ['困倦', { look: 0, mood: { mouth: 'smile', lid: 0.45, brow: { ...BROW, dy: -46, tilt: 1, arch: 2 } } }],
    ['安慰', { look: 1, mood: { mouth: 'smirk', look: [0.4, 0.3], brow: { ...BROW, tilt: -6, arch: 4 } } }],
    ['闭眼', { shut: true, mood: { mouth: 'grin' } }],
  ],
  poses: [
    ['低头叮嘱', { look: -1, mood: { mouth: 'smile', look: [-0.3, 0.6] }, pose: { back: 14, front: -16, legBack: 4, legFront: -4 }, tilt: 10 }],
    ['展翅守护', { look: 0, mood: { mouth: 'o', brow: { ...BROW, dy: -56, tilt: 4, arch: 2 } }, pose: { back: 58, front: -62, legBack: -6, legFront: 6 }, tilt: -3 }],
    ['侧身张望', { look: 1, mood: { mouth: 'smirk' }, pose: { back: 24, front: -8, legBack: 8, legFront: -8, tail: -10 }, tilt: -7 }],
    ['轻轻招手', { look: 1, mood: { mouth: 'grin' }, pose: { back: 10, front: -68, legFront: -5 }, tilt: 6 }],
  ],
  palette: [['棕羽毛', MD.feather], ['深棕羽毛', MD.featherDeep], ['暖棕羽毛', MD.featherMid], ['米白胸口', MD.cream], ['绒羽白', MD.down], ['瞳色', MD.iris], ['鸭嘴橙', MD.beak], ['嘴缝深橙', MD.beakDeep], ['腮红', MD.cheek], ['脚掌', MD.foot], ['方巾蓝', MD.scarf]],
};

export function rig() {
  const P = bodyParts(), { cx, cy, gap, eye, pupil } = FACE, one = (body) => svg(600, 900, body);
  const eyes = [-1, 1].map((s) => [cx + s * gap, cy, s]);
  const brow = (s) => { const ex = cx + s * gap, y = cy + BROW.dy; return flat(ribbon([[ex - s * BROW.len * 0.55, y + BROW.tilt], [ex, y - BROW.arch], [ex + s * BROW.len * 0.55, y - BROW.tilt * 0.6]], BROW.w, BROW.w * 0.55), BROW.color); };
  const my = cy + MY;
  const mouths = {
    smile: flat(`M ${cx - 18} ${my - 4} Q ${cx} ${my + 15} ${cx + 18} ${my - 4} Q ${cx} ${my + 4} ${cx - 18} ${my - 4} Z`, MD.beakDeep),
    grin: flat(`M ${cx - 26} ${my - 7} Q ${cx} ${my + 26} ${cx + 26} ${my - 7} Q ${cx} ${my} ${cx - 26} ${my - 7} Z`, MD.mouth) + flat(`M ${cx - 19} ${my - 3} Q ${cx} ${my + 4} ${cx + 19} ${my - 3} Q ${cx} ${my + 9} ${cx - 19} ${my - 3} Z`, C.white),
    o: flat(ellipsePath(cx, my + 2, 9, 12), MD.mouth),
    frown: flat(`M ${cx - 16} ${my + 6} Q ${cx} ${my - 10} ${cx + 16} ${my + 6} Q ${cx} ${my - 2} ${cx - 16} ${my + 6} Z`, MD.beakDeep),
    smirk: flat(`M ${cx - 16} ${my + 3} Q ${cx + 2} ${my + 9} ${cx + 19} ${my - 7} Q ${cx + 3} ${my + 1} ${cx - 16} ${my + 3} Z`, MD.beakDeep),
  };
  const h = motherHead(0, { mouth: 'none', brow: null, pupil: 0.001 });
  const parts = [
    { id: 'wingBack', parent: 'torso', pivot: JOINT.shoulder(-1), body: P.wingBack },
    { id: 'legBack', parent: 'torso', pivot: JOINT.hipJ(-1), body: P.legBack },
    { id: 'legFront', parent: 'torso', pivot: JOINT.hipJ(1), body: P.legFront },
    { id: 'tailFeathers', parent: 'torso', pivot: [300, 700], body: P.tailFeathers },
    { id: 'torso', parent: null, pivot: JOINT.hip, body: P.torso },
    { id: 'head', parent: 'torso', pivot: JOINT.neck, body: h.head },
    { id: 'pupils', parent: 'head', pivot: [cx, cy], slide: [eye[0] - pupil - 1, eye[1] - pupil - 1], body: eyes.map(([ex, ey]) => flat(ellipsePath(ex, ey, pupil, pupil * 1.06), MD.iris) + flat(ellipsePath(ex - pupil * 0.34, ey - pupil * 0.38, pupil * 0.3), '#fff', { op: 0.92 })) },
    { id: 'lids', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'shut', body: [h.blink] },
    { id: 'browL', parent: 'head', pivot: [cx - gap, cy + BROW.dy], body: [layer('t', [brow(-1)])] },
    { id: 'browR', parent: 'head', pivot: [cx + gap, cy + BROW.dy], body: [layer('t', [brow(1)])] },
    ...Object.entries(mouths).map(([name, body]) => ({ id: `mouth-${name}`, parent: 'head', pivot: [cx, my], show: 'mouth', when: name, body: [body] })),
    { id: 'wingFront', parent: 'torso', pivot: JOINT.shoulder(1), body: P.wingFront },
  ];
  return { name: 'mother-duck', size: [600, 900], root: 'torso', defaults: { mouth: 'smile' }, feet: [300, 881], parts: parts.map((p) => ({ ...p, svg: one(p.body), body: undefined })) };
}
