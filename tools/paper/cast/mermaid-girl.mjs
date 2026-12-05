// The little mermaid on land (小美人鱼·人形). The head is the mermaid's own, imported unchanged
// from ../mermaid.mjs (mermaidHead, MER), so she is unmistakably the same girl. The body is the
// humanoid skeleton: a plain sea-foam dress the sea witch gave her, a thin shell cord at the
// waist, bare feet. She cannot speak, so she has a pressed-lips mouth (mouth-closed) and tears.
// Joints: the universe's standard humanoid (prince.mjs), arms at the new length.
import { C, blob, rrect, ellipsePath, piece, flat, flatStrip, layer, ribbon, group, svg } from '../kit.mjs';
import { mermaidHead, MER } from '../mermaid.mjs';

export const MG = {
  ...MER, dress: '#bfe2d6', dressDeep: '#8cc2b2', dressPale: '#eef7f2', foam: C.white, cord: C.coral, shell: '#f6c7b6',
  toe: '#e8a698', tear: '#a9d8ec', lipClosed: '#c4554a',
};
const turn = (deg, at, body) => `<g${deg ? ` transform="rotate(${deg} ${at[0]} ${at[1]})"` : ''}>${Array.isArray(body) ? body.join('') : body}</g>`;
const FACE = { cx: 300, cy: 324, gap: 84, eye: [34, 38], pupil: 24 };
const MY = 62;
const closedMouth = (cx, y) => flat(ribbon([[cx - 15, y + 1], [cx, y + 4], [cx + 15, y + 1]], 6, 6), MG.lipClosed);
const tears = () => {
  const { cx, cy, gap } = FACE;
  return [-1, 1].map((s) => {
    const x = cx + s * gap + s * 6, y = cy + 44;
    return flat(`M ${x} ${y} C ${x + 9} ${y + 14} ${x + 10} ${y + 26} ${x} ${y + 30} C ${x - 10} ${y + 26} ${x - 9} ${y + 14} ${x} ${y} Z`, MG.tear);
  }).concat([-1, 1].map((s) => flat(ellipsePath(cx + s * gap + s * 4, cy + 66, 3, 4), C.white)));
};
// the mermaid's head with two extra possibilities: the closed mouth and tears
export function girlHead(look = -1, mood = {}, { tears: crying = false } = {}) {
  // her resting mouth is closed: she cannot speak
  const closed = (mood.mouth ?? 'closed') === 'closed';
  const h = mermaidHead(look, { ...mood, mouth: closed ? 'none' : mood.mouth });
  const extra = [...(closed ? [closedMouth(FACE.cx, FACE.cy + MY)] : []), ...(crying ? [layer('t', tears(), { op: 0.9 })] : [])];
  return { hairBack: h.hairBack, head: [...h.head, ...extra], blink: h.blink };
}

// ---- body ---------------------------------------------------------------------------
export const JOINT = {
  neck: [300, 450], hip: [300, 640],
  shoulder: (s) => [300 + s * 54, 484], elbow: (s) => [300 + s * 72, 574], hand: (s) => [300 + s * 84, 664],
  hipJ: (s) => [300 + s * 20, 646], knee: (s) => [300 + s * 21, 745], ankle: (s) => [300 + s * 22, 845],
};
export function bodyParts() {
  const upper = (s) => {
    const p = JOINT.shoulder(s), e = JOINT.elbow(s);
    return [
      layer('p0', [flat(ribbon([p, e], 23, 20), MG.skin), flat(ellipsePath(e[0], e[1], 10.5), MG.skin)]),
      // a little cap sleeve
      layer('s1', [flat(blob([[p[0] - s * 18, p[1] - 14], [p[0] + s * 12, p[1] - 18], [p[0] + s * 26, p[1] + 6], [p[0] + s * 22, p[1] + 30], [p[0] - s * 4, p[1] + 34], [p[0] - s * 16, p[1] + 14]], 0.9), MG.dress)]),
    ];
  };
  const fore = (s) => {
    const e = JOINT.elbow(s), h = JOINT.hand(s);
    return [piece(ribbon([[e[0], e[1] - 2], [h[0], h[1] - 12]], 19, 16), MG.skin, { f: 'p0' }), layer('s1', [flat(ellipsePath(h[0], h[1], 16, 17), MG.skin)])];
  };
  const shin = (s) => {
    const k = JOINT.knee(s), a = JOINT.ankle(s);
    return [
      piece(ribbon([[k[0], k[1] - 6], [a[0], 856]], 20, 17), MG.skin, { f: 'p0' }),
      // a bare foot, toes outwards, a few toes and a pink flush from walking
      layer('s1', [flat(blob([[a[0] - s * 18, 888], [a[0] - s * 16, 856], [a[0] + s * 6, 846], [a[0] + s * 30, 862], [a[0] + s * 40, 884], [a[0] + s * 22, 891]], 0.9), MG.skin)]),
      layer('t', [...[0, 1, 2].map((i) => flat(ellipsePath(a[0] + s * (24 + i * 7), 884 - i * 2, 4.5, 4), MG.toe)), flat(ellipsePath(a[0] - s * 6, 882, 9, 5), MG.toe)], { op: 0.85 }),
    ];
  };
  const thigh = (s) => {
    const hp = JOINT.hipJ(s), k = JOINT.knee(s);
    return [layer('p0', [flat(ribbon([[hp[0], hp[1] - 20], hp, k], 26, 21), MG.skin), flat(ellipsePath(k[0], k[1] + 2, 11, 10.5), MG.skin)])];
  };
  return {
    torso: [
      piece(blob([[287, 424], [313, 424], [316, 474], [284, 474]], 0.4), MG.skin, { f: 'p0' }),
      // a plain shift dress to below the knee, the hem curling like the edge of a wave
      piece(blob([[256, 462], [344, 462], [354, 520], [348, 600], [372, 700], [392, 790], [350, 806], [300, 798], [250, 806], [208, 790], [228, 700], [252, 600], [246, 520]], 0.6), MG.dress, { f: 'p1' }),
      layer('t', [flat(ribbon([[212, 784], [236, 794], [258, 786], [280, 796], [300, 790], [322, 796], [344, 786], [366, 794], [388, 784]], 9), MG.foam)], { op: 0.95 }),
      layer('t', [flat(ribbon([[286, 620], [278, 700], [270, 780]], 5, 3), MG.dressDeep), flat(ribbon([[316, 620], [326, 700], [334, 780]], 5, 3), MG.dressDeep)], { op: 0.6 }),
      // round neckline and a thin coral cord with one small shell
      layer('t', [flat(blob([[268, 462], [332, 462], [318, 486], [300, 492], [282, 486]], 0.8), MG.skin)]),
      layer('t', [flat(ribbon([[252, 590], [300, 600], [348, 590]], 6), MG.cord)]),
      layer('s2', [flat(blob([[300, 594], [286, 612], [292, 624], [300, 618], [308, 624], [314, 612]], 0.6), MG.shell)]),
    ],
    upperBack: upper(-1), foreBack: fore(-1), upperFront: upper(1), foreFront: fore(1),
    thighBack: thigh(-1), shinBack: shin(-1), thighFront: thigh(1), shinFront: shin(1),
  };
}
// pose: { back, front: [shoulder, elbow], legBack, legFront: [hip, knee], top: bool (back arm in front) }
export function girlBody(pose = {}) {
  const { back = [6, 0], front = [-6, 0], legBack = [0, 0], legFront = [0, 0], top = false } = pose;
  const P = bodyParts();
  const arm = (s, [sh, el], up, fo) => turn(sh, JOINT.shoulder(s), [turn(el, JOINT.elbow(s), fo), ...up]);
  const leg = (s, [hp, kn], th, sh) => turn(hp, JOINT.hipJ(s), [turn(kn, JOINT.knee(s), sh), ...th]);
  const backArm = group('arm-back', arm(-1, back, P.upperBack, P.foreBack));
  return {
    back: top ? '' : backArm,
    costume: group('costume', [leg(-1, legBack, P.thighBack, P.shinBack), leg(1, legFront, P.thighFront, P.shinFront), ...P.torso]),
    front: group('arm-front', [top ? backArm : '', arm(1, front, P.upperFront, P.foreFront)]),
  };
}

// ---- the sheet entry ---------------------------------------------------------------
const BROW = { dy: -54, len: 22, tilt: -3, w: 5, color: MER.hairDeep, arch: 3 };
const B = (o) => ({ ...BROW, ...o });
export const character = {
  name: '小美人鱼（上岸）', skeleton: '人形（头与小美人鱼同一颗、飘发、身体、带手肘的两臂、带膝盖的两腿）· 不能说话：抿嘴、眼泪', neck: JOINT.neck, headCrop: [30, 10, 540, 500],
  layers({ look = -1, mood = {}, pose = {}, shut = false, tears: crying = false } = {}) {
    const h = girlHead(look, mood, { tears: crying }), b = girlBody(pose);
    return [
      { svg: svg(600, 900, [group('hair-back', h.hairBack)]), head: true },
      { svg: svg(600, 900, [b.back, b.costume]) },
      { svg: svg(600, 900, [group('head', h.head), shut ? group('shut', h.blink) : '']), head: true },
      { svg: svg(600, 900, [b.front]) },
    ];
  },
  moods: [
    ['抿嘴', { mood: { mouth: 'closed' } }],
    ['微笑', { mood: { mouth: 'smile', brow: B({ dy: -58, tilt: -6, arch: 6 }) } }],
    ['惊讶', { look: 0, mood: { mouth: 'o', look: [0, -0.2], brow: B({ dy: -64, tilt: -7, arch: 7 }) } }],
    ['心动', { look: 1, mood: { mouth: 'closed', lid: 0.3, look: [0.6, -0.2], cheek: { dx: 118, dy: 52, r: 34, color: C.blush, op: 0.95 } } }],
    ['想说说不出', { look: 0, tears: true, mood: { mouth: 'closed', look: [0, 0.4], brow: B({ dy: -50, tilt: -12, arch: 0 }) } }],
    ['闭眼', { shut: true, mood: { mouth: 'closed' } }],
  ],
  poses: [
    ['学走路', { look: 0, mood: { mouth: 'o', look: [0, 0.8] }, pose: { front: [-70, -10], back: [64, 10], legFront: [-14, 16], legBack: [10, -4] }, tilt: -6 }],
    ['跳舞', { look: 1, mood: { mouth: 'smile', lid: 0.2 }, pose: { front: [-112, -4], back: [44, 30], legFront: [-18, 26] }, tilt: 6 }],
    ['双手按在胸口', { look: -1, mood: { mouth: 'closed', look: [-0.6, -0.2] }, pose: { front: [10, 104], back: [-10, -104], top: true }, tilt: -5 }],
    ['挥手', { look: 1, mood: { mouth: 'smile' }, pose: { front: [-108, -14] }, tilt: 6 }],
  ],
  palette: [['肤色', MG.skin], ['金发', MER.hair], ['发丝深金', MER.hairDeep], ['瞳色', MER.iris], ['海沫裙', MG.dress], ['裙影', MG.dressDeep], ['浪花白', MG.foam], ['珊瑚细绳', MG.cord], ['贝壳粉', MG.shell], ['眼泪', MG.tear]],
};

// ---- the rig ------------------------------------------------------------------------
// Same face parts as the mermaid's rig plus mouth-closed (her resting mouth: defaults) and
// tears (show: 'tears', when: 'on').
export function rig() {
  const P = bodyParts();
  const { cx, cy, gap, eye, pupil } = FACE;
  const one = (body) => svg(600, 900, body);
  const eyes = [-1, 1].map((s) => [cx + s * gap, cy, s]);
  const brow = (s) => { const ex = cx + s * gap, y = cy - 54; return flat(ribbon([[ex - s * 12, y - 3], [ex, y - 3], [ex + s * 12, y + 2]], 5, 3), MER.hairDeep); };
  const my = cy + MY;
  const mouths = {
    smile: flat(`M ${cx - 17} ${my - 4} Q ${cx} ${my + 16} ${cx + 17} ${my - 4} Q ${cx} ${my + 4} ${cx - 17} ${my - 4} Z`, C.lip),
    grin: flat(`M ${cx - 26} ${my - 8} Q ${cx} ${my + 30} ${cx + 26} ${my - 8} Q ${cx} ${my - 1} ${cx - 26} ${my - 8} Z`, C.lip) + flat(`M ${cx - 20} ${my - 4} Q ${cx} ${my + 2} ${cx + 20} ${my - 4} Q ${cx} ${my + 9} ${cx - 20} ${my - 4} Z`, '#fff'),
    o: flat(ellipsePath(cx, my + 2, 9, 12), C.lip),
    frown: flat(`M ${cx - 16} ${my + 6} Q ${cx} ${my - 10} ${cx + 16} ${my + 6} Q ${cx} ${my - 2} ${cx - 16} ${my + 6} Z`, C.lip),
    closed: closedMouth(cx, my),
  };
  const h = mermaidHead(0, { mouth: 'none', brow: null, pupil: 0.001 }); // the head without the features that move
  const parts = [
    { id: 'hairBack', parent: 'head', pivot: [300, 250], body: h.hairBack },
    { id: 'foreBack', parent: 'upperBack', pivot: JOINT.elbow(-1), body: P.foreBack },
    { id: 'upperBack', parent: 'torso', pivot: JOINT.shoulder(-1), body: P.upperBack },
    { id: 'shinBack', parent: 'thighBack', pivot: JOINT.knee(-1), body: P.shinBack },
    { id: 'thighBack', parent: 'torso', pivot: JOINT.hipJ(-1), body: P.thighBack },
    { id: 'shinFront', parent: 'thighFront', pivot: JOINT.knee(1), body: P.shinFront },
    { id: 'thighFront', parent: 'torso', pivot: JOINT.hipJ(1), body: P.thighFront },
    { id: 'torso', parent: null, pivot: JOINT.hip, body: P.torso },
    { id: 'head', parent: 'torso', pivot: JOINT.neck, body: h.head },
    { id: 'pupils', parent: 'head', pivot: [cx, cy], slide: [eye[0] - pupil - 1, eye[1] - pupil - 1],
      body: eyes.map(([ex, ey]) => flat(ellipsePath(ex, ey, pupil, pupil * 1.06), MER.iris) + flat(ellipsePath(ex - pupil * 0.34, ey - pupil * 0.38, pupil * 0.3), '#fff', { op: 0.92 })) },
    { id: 'lids', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'shut', body: [h.blink] },
    { id: 'browL', parent: 'head', pivot: [cx - gap, cy - 54], body: [layer('t', [brow(-1)])] },
    { id: 'browR', parent: 'head', pivot: [cx + gap, cy - 54], body: [layer('t', [brow(1)])] },
    ...Object.entries(mouths).map(([name, body]) => ({ id: `mouth-${name}`, parent: 'head', pivot: [cx, my], show: 'mouth', when: name, body: [body] })),
    { id: 'tears', parent: 'head', pivot: [cx, cy + 50], show: 'tears', when: 'on', body: [layer('t', tears(), { op: 0.9 })] },
    { id: 'foreFront', parent: 'upperFront', pivot: JOINT.elbow(1), body: P.foreFront },
    { id: 'upperFront', parent: 'torso', pivot: JOINT.shoulder(1), body: P.upperFront },
  ];
  return { name: 'mermaid-girl', size: [600, 900], root: 'torso', feet: [300, 891], defaults: { mouth: 'closed' }, parts: parts.map((p) => ({ ...p, svg: one(p.body), body: undefined })) };
}
