// 白天鹅：长长的两节脖子、雪白羽毛、温柔而自信的眼睛。也用于天鹅群。
import { C, blob, ellipsePath, piece, flat, layer, ribbon, group, svg } from '../kit.mjs';
import { face } from '../cast.mjs';

export const SWAN = { white: '#f8f4ea', pale: '#e2e0d8', shade: '#c3ced2', rim: '#fefbf3', iris: '#35505a', beak: '#e07a3e', beakDeep: '#b9522c', black: '#2f3236', cheek: '#eea594', lash: '#3a3f45' };
const turn = (deg, at, body) => `<g${deg ? ` transform="rotate(${deg} ${at[0]} ${at[1]})"` : ''}>${Array.isArray(body) ? body.join('') : body}</g>`;
// A smaller, egg-shaped head on a long S-neck; the family's big low-set eyes, with lashes.
const FACE = { cx: 300, cy: 196, gap: 66, eye: [30, 34], pupil: 21 };
const BROW = { dy: -48, len: 24, tilt: -3, w: 5, color: SWAN.shade, arch: 6 };
const MY = 68;
// mouths are drawn small, on the tip of the slim bill
const MOUTH = {
  smile: (x, y) => flat(`M ${x - 12} ${y - 4} Q ${x - 4} ${y + 6} ${x + 8} ${y} Q ${x - 3} ${y + 1} ${x - 12} ${y - 4} Z`, SWAN.beakDeep),
  grin: (x, y) => flat(`M ${x - 16} ${y - 6} Q ${x + 20} ${y + 2} ${x + 56} ${y} Q ${x + 20} ${y + 22} ${x - 16} ${y - 6} Z`, '#873d2d'),
  o: (x, y) => flat(`M ${x - 14} ${y - 4} Q ${x + 16} ${y + 4} ${x + 40} ${y + 2} Q ${x + 14} ${y + 26} ${x - 14} ${y - 4} Z`, '#873d2d'),
  frown: (x, y) => flat(`M ${x - 12} ${y + 2} Q ${x - 4} ${y - 8} ${x + 8} ${y - 4} Q ${x - 3} ${y - 3} ${x - 12} ${y + 2} Z`, SWAN.beakDeep),
};

export function swanHead(look = -1, mood = {}) {
  const m = { mouth: 'smile', ...mood };
  const f = face({ ...FACE, look: [look * 0.7, 0.08], iris: SWAN.iris, skin: SWAN.white, lidColor: SWAN.white, nose: false, lashes: true,
    brow: BROW, cheek: { dx: 96, dy: 42, r: 20, ry: 14, color: SWAN.cheek, op: 0.5 }, ...m, mouth: 'none' });
  const { cx, cy } = FACE, mx = cx + 40;
  const head = [
    // egg-shaped head
    piece(blob([[300, 70], [376, 82], [424, 132], [436, 204], [418, 266], [370, 304], [300, 316], [230, 304], [182, 266], [164, 204], [176, 132], [224, 82]], 0.95), SWAN.white, { f: 'p1' }),
    layer('t', [flat(ribbon([[210, 118], [250, 94], [298, 88]], 6, 3), SWAN.pale), flat(ribbon([[402, 150], [418, 196]], 5, 3), SWAN.shade)], { op: 0.8 }),
    // the black knob at the base of the bill, then the slim orange bill pointing down
    ...f.open,
    // the bill comes out to the side (the head is turned a little), curving gently down;
    // the black knob sits at its base on the face
    piece(blob([[322, 236], [356, 228], [398, 238], [432, 256], [440, 272], [420, 276], [380, 270], [340, 266], [318, 254]], 0.8), SWAN.beak, { f: 's1' }),
    layer('t', [flat(ribbon([[338, 260], [384, 266], [430, 270]], 5, 3), SWAN.beakDeep), flat(ellipsePath(372, 246, 4, 2.4), SWAN.beakDeep), flat(ribbon([[340, 238], [380, 240]], 5, 3), '#f4ab7c')], { op: 0.95 }),
    layer('s1', [flat(blob([[306, 226], [330, 222], [344, 238], [336, 260], [316, 264], [302, 248]], 0.8), SWAN.black)]),
    ...(MOUTH[m.mouth] ? [MOUTH[m.mouth](mx, cy + MY)] : []),
  ];
  return { head, blink: f.blink };
}

// neck1 rises from the body to the bend at neck2; the head sits on the top of neck2 (JOINT.neck)
export const JOINT = { neck: [306, 300], hip: [300, 690], shoulder: (s) => [300 + s * 78, 520], wing: (s) => [300 + s * 170, 440], hipJ: (s) => [300 + s * 34, 696], knee: (s) => [300 + s * 38, 782], ankle: (s) => [300 + s * 40, 866], neck1: [300, 486], neck2: [356, 350] };

export function bodyParts() {
  // wings raised in two arches either side of the neck, the tips scalloped like long feathers
  const wing = (s) => [
    piece(blob([[300 + s * 56, 640], [300 + s * 92, 580], [300 + s * 136, 510], [300 + s * 170, 440], [300 + s * 204, 396], [300 + s * 206, 444], [300 + s * 222, 470], [300 + s * 204, 512], [300 + s * 222, 546], [300 + s * 196, 584], [300 + s * 210, 622], [300 + s * 176, 660], [300 + s * 170, 700], [300 + s * 120, 712], [300 + s * 70, 700]], 0.85), s < 0 ? SWAN.pale : SWAN.white, { f: s < 0 ? 'p0' : 'p2' }),
    layer('t', [[[300 + s * 120, 560], [300 + s * 170, 480], [300 + s * 196, 430]], [[300 + s * 134, 612], [300 + s * 180, 548], [300 + s * 204, 506]], [[300 + s * 140, 662], [300 + s * 178, 620], [300 + s * 198, 590]]].map((p) => flat(ribbon(p, 6, 3), SWAN.shade)), { op: 0.75 }),
  ];
  const leg = (s) => {
    const h = JOINT.hipJ(s), k = JOINT.knee(s), a = JOINT.ankle(s);
    return [piece(ribbon([[h[0], h[1] - 12], k, [a[0], a[1] - 7]], 18, 13), SWAN.black, { f: 'p0' }),
      layer('s1', [flat(blob([[a[0] - 10, 852], [a[0] + 10, 852], [a[0] + s * 44, 872], [a[0] + s * 46, 884], [a[0] + s * 20, 878], [a[0], 886], [a[0] - s * 22, 880], [a[0] - s * 30, 868]], 0.7), SWAN.black)])];
  };
  return {
    wingBack: wing(-1), legBack: leg(-1), legFront: leg(1),
    tailFeathers: [piece(blob([[270, 660], [236, 640], [214, 656], [232, 690], [210, 706], [256, 716], [290, 712]], 0.9), SWAN.pale, { f: 'p0' })],
    // a smooth S: up from the breast, bending right, then back towards the head
    neck1: [
      piece(ribbon([[298, 580], [296, 500], [314, 420], [356, 350]], 80, 58), SWAN.white, { f: 'p1' }),
      layer('s1', [flat(ellipsePath(356, 350, 29, 29), SWAN.white)]),
      layer('t', [flat(ribbon([[280, 560], [280, 494], [298, 426]], 7, 4), SWAN.pale)], { op: 0.8 }),
    ],
    neck2: [
      piece(ribbon([[356, 350], [372, 314], [358, 280], [320, 254]], 58, 50), SWAN.white, { f: 'p2' }),
      layer('t', [flat(ribbon([[376, 336], [384, 304], [368, 278]], 5, 3), SWAN.shade)], { op: 0.6 }),
    ],
    torso: [
      piece(blob([[300, 520], [376, 530], [430, 576], [446, 640], [420, 702], [356, 736], [244, 736], [180, 702], [154, 640], [170, 576], [224, 530]], 0.95), SWAN.white, { f: 'p1' }),
      layer('s1', [flat(blob([[300, 566], [356, 578], [386, 626], [376, 684], [334, 712], [266, 712], [224, 684], [214, 626], [244, 578]], 0.9), SWAN.rim)]),
      layer('t', [flat(ribbon([[190, 610], [210, 650], [204, 690]], 6, 3), SWAN.shade), flat(ribbon([[410, 610], [390, 650], [396, 690]], 6, 3), SWAN.shade)], { op: 0.6 }),
    ],
    wingFront: wing(1),
  };
}

export function swanBody(pose = {}) {
  const { back = 0, front = 0, legBack = 0, legFront = 0, tail = 0, neck1 = 0, neck2 = 0 } = pose, P = bodyParts();
  return {
    back: group('wing-back', turn(back, JOINT.shoulder(-1), P.wingBack), `data-pivot="${JOINT.shoulder(-1)}" data-hand="${JOINT.wing(-1)}"`),
    costume: group('costume', [turn(legBack, JOINT.hipJ(-1), P.legBack), turn(legFront, JOINT.hipJ(1), P.legFront), turn(tail, [270, 664], P.tailFeathers), turn(neck1, JOINT.neck1, [turn(neck2, JOINT.neck2, P.neck2), ...P.neck1]), ...P.torso]),
    front: group('wing-front', turn(front, JOINT.shoulder(1), P.wingFront), `data-pivot="${JOINT.shoulder(1)}" data-hand="${JOINT.wing(1)}"`),
  };
}

export const character = {
  name: '白天鹅', skeleton: '鸟（头、两节长颈、身体、两翼、尾羽、两腿）', neck: JOINT.neck, headCrop: [120, 20, 360, 340],
  // the head rides on both neck segments, so it is turned with them here (and tilted on its own joint)
  layers({ look = -1, mood = {}, pose = {}, shut = false, tilt = 0 } = {}) {
    const h = swanHead(look, mood), b = swanBody(pose);
    const head = turn(pose.neck1 ?? 0, JOINT.neck1, turn(pose.neck2 ?? 0, JOINT.neck2, turn(tilt, JOINT.neck, [group('head', h.head), shut ? group('shut', h.blink) : ''])));
    return [{ svg: svg(600, 900, [b.back, b.costume]) }, { svg: svg(600, 900, [head]) }, { svg: svg(600, 900, [b.front]) }];
  },
  moods: [
    ['平常', {}], ['开心', { look: 1, mood: { mouth: 'grin', brow: { ...BROW, dy: -54, arch: 8 } } }],
    ['惊讶', { look: 0, mood: { mouth: 'o', brow: { ...BROW, dy: -58, arch: 9 } } }],
    ['温柔', { look: 0, mood: { mouth: 'smile', lid: 0.16, look: [0, 0.4], brow: { ...BROW, tilt: -7, arch: 6 } } }],
    ['害羞', { look: 1, mood: { mouth: 'smile', look: [0.6, 0.55], cheek: { dx: 96, dy: 42, r: 26, ry: 17, color: SWAN.cheek, op: 0.9 } } }], ['闭眼', { shut: true, mood: { mouth: 'smile' } }],
  ],
  poses: [
    ['问好', { look: 1, mood: { mouth: 'smile' }, pose: { front: -64, back: 10, neck1: -5, neck2: -7 }, tilt: 6 }],
    ['游水', { look: 1, pose: { back: 20, front: -16, legBack: 8, legFront: -8, neck1: 7, neck2: 8 }, tilt: 3 }],
    ['展翅', { look: 0, mood: { mouth: 'grin' }, pose: { back: 66, front: -72, tail: -6, neck1: -4 }, tilt: -5 }],
    ['低头照影', { look: 1, mood: { mouth: 'smile', look: [0.2, 0.8] }, pose: { front: -12, back: 12, neck1: 17, neck2: 26 }, tilt: 7 }],
  ],
  palette: [['雪白羽毛', SWAN.white], ['羽毛暗部', SWAN.pale], ['冷灰羽毛', SWAN.shade], ['亮边', SWAN.rim], ['瞳色', SWAN.iris], ['橙嘴', SWAN.beak], ['嘴根黑', SWAN.black], ['脚掌', SWAN.beakDeep]],
};

export function rig() {
  const P = bodyParts(), { cx, cy, gap, eye, pupil } = FACE, one = (body) => svg(600, 900, body);
  const eyes = [-1, 1].map((s) => [cx + s * gap, cy, s]);
  const brow = (s) => { const ex = cx + s * gap, y = cy + BROW.dy; return flat(ribbon([[ex - s * 13, y], [ex, y - BROW.arch], [ex + s * 13, y]], BROW.w, 3), BROW.color); };
  const my = cy + MY;
  const mouths = Object.fromEntries(Object.entries(MOUTH).map(([k, fn]) => [k, fn(cx + 40, my)]));
  const h = swanHead(0, { mouth: 'none', brow: null, pupil: 0.001 });
  const parts = [
    { id: 'wingBack', parent: 'torso', pivot: JOINT.shoulder(-1), body: P.wingBack },
    { id: 'legBack', parent: 'torso', pivot: JOINT.hipJ(-1), body: P.legBack },
    { id: 'legFront', parent: 'torso', pivot: JOINT.hipJ(1), body: P.legFront },
    { id: 'tailFeathers', parent: 'torso', pivot: [270, 664], body: P.tailFeathers },
    { id: 'neck2', parent: 'neck1', pivot: JOINT.neck2, body: P.neck2 },
    { id: 'neck1', parent: 'torso', pivot: JOINT.neck1, body: P.neck1 },
    { id: 'torso', parent: null, pivot: JOINT.hip, body: P.torso },
    { id: 'head', parent: 'neck2', pivot: JOINT.neck, body: h.head },
    { id: 'pupils', parent: 'head', pivot: [cx, cy], slide: [eye[0] - pupil - 1, eye[1] - pupil - 1], body: eyes.map(([ex, ey]) => flat(ellipsePath(ex, ey, pupil, pupil * 1.06), SWAN.iris) + flat(ellipsePath(ex - pupil * 0.34, ey - pupil * 0.38, pupil * 0.3), '#fff', { op: 0.92 })) },
    { id: 'lids', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'shut', body: [h.blink] },
    { id: 'browL', parent: 'head', pivot: [cx - gap, cy + BROW.dy], body: [layer('t', [brow(-1)])] },
    { id: 'browR', parent: 'head', pivot: [cx + gap, cy + BROW.dy], body: [layer('t', [brow(1)])] },
    ...Object.entries(mouths).map(([name, body]) => ({ id: `mouth-${name}`, parent: 'head', pivot: [cx + 40, my], show: 'mouth', when: name, body: [body] })),
    { id: 'wingFront', parent: 'torso', pivot: JOINT.shoulder(1), body: P.wingFront },
  ];
  return { name: 'swan', size: [600, 900], root: 'torso', feet: [300, 882], parts: parts.map((p) => ({ ...p, svg: one(p.body), body: undefined })) };
}
