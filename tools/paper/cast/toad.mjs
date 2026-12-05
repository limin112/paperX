// 癞蛤蟆妈妈：又矮又宽、扁扁的大头直接坐在圆滚滚的身子上（几乎没有脖子），满身疙瘩，
// 眼睛像蛤蟆一样顶在头上的两个鼓包里，一张横过整张脸的大嘴，浅黄绿的肚皮，系一条小围裙，
// 头上戴一顶睡莲叶小帽、插一朵粉睡莲。短短的弯腿，大蹼脚。
// 直立小动物，人形关节名。四肢是光滑的圆头长条，上一节盖住下一节，关节不露缝也不露圆片。
// 注意：身子很宽，两只手都画在身体前面（upperBack / foreBack 也在躯干之后画）。
import { C, blob, ellipsePath, piece, flat, layer, ribbon, group, svg } from '../kit.mjs';
import { face } from '../cast.mjs';

export const TO = {
  skin: '#7f9a5d', skinDeep: '#5d7846', belly: '#dcd99c', bellyDeep: '#c2c283', spot: '#566f43', wart: '#a2b674',
  iris: '#3c492d', lip: '#5e3229', tongue: '#d98a86', blush: '#d88769',
  vest: '#b9784f', vestDeep: '#8b5538', cream: '#f5ecd6',
  pad: '#4f9468', padDeep: '#356e4c', lily: '#f4aebb', lilyDeep: '#dc7d92', lilyCore: '#f1c64e',
};
const turn = (deg, at, body) => `<g${deg ? ` transform="rotate(${deg} ${at[0]} ${at[1]})"` : ''}>${Array.isArray(body) ? body.join('') : body}</g>`;
// the family eyes, set high in two domes on top of the head, a little wider apart
const FACE = { cx: 300, cy: 256, gap: 96, eye: [34, 38], pupil: 24 };
const MY = 136;
const BROW = { dy: -54, len: 28, tilt: -3, w: 7, color: TO.skinDeep, arch: 5 };

// a big mouth right across the face
const mouths = (cx, my) => ({
  smile: flat(`M ${cx - 124} ${my - 14} Q ${cx - 126} ${my - 2} ${cx - 112} ${my - 4} Q ${cx} ${my + 30} ${cx + 112} ${my - 4} Q ${cx + 126} ${my - 2} ${cx + 124} ${my - 14} Q ${cx + 118} ${my + 4} ${cx + 106} ${my + 2} Q ${cx} ${my + 40} ${cx - 106} ${my + 2} Q ${cx - 118} ${my + 4} ${cx - 124} ${my - 14} Z`, TO.lip),
  grin: flat(`M ${cx - 112} ${my - 8} Q ${cx} ${my + 74} ${cx + 112} ${my - 8} Q ${cx} ${my + 14} ${cx - 112} ${my - 8} Z`, TO.lip) + flat(`M ${cx - 46} ${my + 30} Q ${cx} ${my + 14} ${cx + 46} ${my + 30} Q ${cx} ${my + 46} ${cx - 46} ${my + 30} Z`, TO.tongue),
  o: flat(ellipsePath(cx, my + 8, 26, 22), TO.lip) + flat(ellipsePath(cx, my + 16, 14, 8), TO.tongue),
  frown: flat(`M ${cx - 104} ${my + 18} Q ${cx} ${my - 22} ${cx + 104} ${my + 18} Q ${cx} ${my - 10} ${cx - 104} ${my + 18} Z`, TO.lip),
});

function lilyBonnet() {
  return [
    // a little lily-pad hat, with its notch, perched between the eye domes
    piece('M 300 200 L 349.3 178.7 A 86 26 0 1 1 322.3 174.9 Z', TO.pad, { f: 's2' }),
    layer('t', [
      ...[[-70, 4], [-40, -16], [60, -12], [72, 8], [0, 22]].map(([dx, dy]) => flat(ribbon([[300, 200], [300 + dx, 200 + dy]], 3, 2), TO.padDeep)),
    ], { op: 0.7 }),
    // a pink water lily tucked on top
    layer('s2', [
      ...[-58, -30, 0, 30, 58].map((a) => flat(ellipsePath(250, 166, 10, 26), TO.lily, { rot: a, at: [250, 186] })),
    ]),
    layer('s2', [...[-40, -14, 14, 40].map((a) => flat(ellipsePath(250, 174, 8, 18), TO.lilyDeep, { rot: a, at: [250, 188] })), flat(ellipsePath(250, 184, 9, 6), TO.lilyCore)]),
  ];
}

export function toadHead(look = -1, mood = {}) {
  const { mouth = 'smile', ...rest } = mood;
  const f = face({ ...FACE, look: [look * 0.65, 0.08], iris: TO.iris, skin: TO.skin, lidColor: TO.skin, nose: false, mouth: 'none', lashes: true,
    brow: BROW, cheek: { dx: 150, dy: 78, r: 26, ry: 18, color: TO.blush, op: 0.55 }, ...rest });
  const { cx, cy } = FACE;
  return { blink: f.blink, head: [
    // one broad, flat head with the two eye domes on top
    layer('p1', [
      flat(blob([[300, 228], [390, 224], [470, 250], [516, 316], [520, 390], [478, 448], [390, 480], [300, 488], [210, 480], [122, 448], [80, 390], [84, 316], [130, 250], [210, 224]], 1), TO.skin),
      flat(ellipsePath(cx - 96, cy, 66, 64), TO.skin), flat(ellipsePath(cx + 96, cy, 66, 64), TO.skin),
    ]),
    // pale throat running down into the belly
    piece(blob([[176, 420], [300, 440], [424, 420], [452, 446], [390, 476], [300, 484], [210, 476], [148, 446]], 0.9), TO.belly, { f: 's1' }),
    // warts
    layer('t', [
      ...[[150, 300, 13], [118, 350, 9], [168, 400, 8], [450, 300, 13], [482, 350, 9], [432, 400, 8], [300, 250, 9], [268, 280, 6], [334, 284, 7], [212, 196, 7], [388, 196, 7], [240, 420, 6], [362, 420, 6]].map(([x, y, r]) => flat(ellipsePath(x, y, r, r * 0.8), TO.spot)),
    ], { op: 0.8 }),
    layer('t', [...[[160, 292, 5], [458, 292, 5], [304, 244, 4], [124, 344, 3], [476, 344, 3]].map(([x, y, r]) => flat(ellipsePath(x, y, r), TO.wart))], { op: 0.9 }),
    ...lilyBonnet(),
    ...f.open,
    mouth && mouth !== 'none' ? mouths(cx, cy + MY)[mouth] ?? '' : '',
  ] };
}

export const JOINT = {
  neck: [300, 450], hip: [300, 640], shoulder: (s) => [300 + s * 128, 522], elbow: (s) => [300 + s * 168, 594], hand: (s) => [300 + s * 184, 664],
  hipJ: (s) => [300 + s * 96, 716], knee: (s) => [300 + s * 160, 782], ankle: (s) => [300 + s * 122, 852],
};

export function bodyParts() {
  // smooth limbs, one colour per segment, round ends; the upper segment is drawn last and covers the joint
  const upper = (s) => { const p = JOINT.shoulder(s), e = JOINT.elbow(s); return [layer('p0', [flat(ribbon([p, [p[0] + s * 24, p[1] + 34], e], 44, 34), TO.skin), flat(ellipsePath(p[0], p[1], 23), TO.skin), flat(ellipsePath(e[0], e[1], 17), TO.skin)]), layer('t', [flat(ellipsePath(p[0] + s * 16, p[1] + 26, 8, 6), TO.spot), flat(ellipsePath(p[0] + s * 30, p[1] + 52, 6, 5), TO.spot)], { op: 0.8 })]; };
  const fore = (s) => {
    const e = JOINT.elbow(s), h = JOINT.hand(s);
    return [
      layer('p0', [
        flat(ribbon([e, [e[0] + s * 10, e[1] + 36], [h[0], h[1] - 8]], 32, 26), TO.skin),
        flat(ellipsePath(h[0], h[1], 22, 19), TO.skin),
        // four plump fingers with round tips
        ...[-1.5, -0.5, 0.5, 1.5].map((k) => flat(ribbon([[h[0] + k * 9, h[1] + 8], [h[0] + k * 15 + s * 4, h[1] + 30]], 9, 8), TO.skin)),
        ...[-1.5, -0.5, 0.5, 1.5].map((k) => flat(ellipsePath(h[0] + k * 15 + s * 4, h[1] + 31, 6.5), TO.skin)),
      ]),
      layer('t', [flat(ellipsePath(e[0] + s * 4, e[1] + 30, 6, 5), TO.spot)], { op: 0.8 }),
    ];
  };
  const thigh = (s) => { const hp = JOINT.hipJ(s), k = JOINT.knee(s); return [layer('p0', [flat(ribbon([[hp[0] - s * 10, hp[1] - 20], hp, k], 58, 42), TO.skin), flat(ellipsePath(k[0], k[1], 21), TO.skin)]), layer('t', [flat(ellipsePath(k[0] - s * 14, k[1] - 22, 8, 6), TO.spot), flat(ellipsePath(k[0] - s * 34, k[1] - 40, 6, 5), TO.spot)], { op: 0.8 })]; };
  const shin = (s) => {
    const k = JOINT.knee(s), a = JOINT.ankle(s);
    return [
      layer('p0', [flat(ribbon([k, [a[0], a[1] - 4]], 34, 26), TO.skin), flat(ellipsePath(a[0], a[1], 15), TO.skin)]),
      // a big webbed foot, toes spread outwards
      layer('s1', [flat(blob([[a[0] - s * 26, 852], [a[0] + s * 18, 842], [a[0] + s * 62, 858], [a[0] + s * 82, 880], [a[0] + s * 62, 878], [a[0] + s * 52, 888], [a[0] + s * 28, 880], [a[0] + s * 12, 890], [a[0] - s * 6, 880], [a[0] - s * 24, 888], [a[0] - s * 38, 876]], 0.75), TO.skinDeep)]),
      layer('t', [...[[-28, 884], [8, 886], [48, 884], [78, 878]].map(([dx, y]) => flat(ellipsePath(a[0] + s * dx, y - 2, 6), TO.skin))], { op: 0.9 }),
    ];
  };
  return { torso: [
    // a wide round body, hardly any neck
    piece(blob([[300, 430], [410, 440], [476, 494], [496, 590], [482, 690], [410, 760], [300, 780], [190, 760], [118, 690], [104, 590], [124, 494], [190, 440]], 1), TO.skin, { f: 'p0' }),
    layer('t', [...[[140, 560, 12], [128, 640, 9], [460, 560, 12], [472, 640, 9], [176, 720, 8], [424, 720, 8]].map(([x, y, r]) => flat(ellipsePath(x, y, r, r * 0.8), TO.spot))], { op: 0.8 }),
    piece(blob([[300, 470], [380, 480], [432, 540], [444, 630], [414, 712], [300, 748], [186, 712], [156, 630], [168, 540], [220, 480]], 1), TO.belly, { f: 'p1' }),
    layer('t', [...[[236, 540, 7], [262, 586, 5], [352, 532, 6], [376, 584, 7], [300, 566, 5], [214, 610, 5], [390, 612, 5]].map(([x, y, r]) => flat(ellipsePath(x, y, r), TO.bellyDeep))], { op: 0.7 }),
    // a little frilled apron
    piece(blob([[214, 626], [300, 640], [386, 626], [398, 700], [376, 742], [300, 756], [224, 742], [202, 700]], 0.85), TO.cream, { f: 's1' }),
    layer('t', [
      flat(ribbon([[206, 628], [300, 642], [394, 628]], 9, 9), TO.vest),
      flat(ribbon([[214, 742], [256, 752], [300, 756], [344, 752], [386, 742]], 6, 6), TO.vest),
      flat(blob([[278, 678], [322, 678], [320, 708], [280, 708]], 0.6), TO.vest),
      flat(ribbon([[280, 686], [320, 686]], 3, 3), TO.vestDeep),
    ], { op: 0.85 }),
    layer('s1', [flat(blob([[392, 626], [428, 614], [436, 636], [420, 650], [398, 640]], 0.8), TO.vest), flat(blob([[400, 638], [420, 676], [408, 682], [394, 646]], 0.8), TO.vest)]),
  ], upperBack: upper(-1), foreBack: fore(-1), upperFront: upper(1), foreFront: fore(1), thighBack: thigh(-1), shinBack: shin(-1), thighFront: thigh(1), shinFront: shin(1) };
}

export function toadBody(pose = {}) {
  const { back = [8, 0], front = [-8, 0], legBack = [0, 0], legFront = [0, 0] } = pose, P = bodyParts();
  const arm = (s, [sh, el], up, fo) => turn(sh, JOINT.shoulder(s), [turn(el, JOINT.elbow(s), fo), ...up]);
  const leg = (s, [hp, kn], th, sh) => turn(hp, JOINT.hipJ(s), [turn(kn, JOINT.knee(s), sh), ...th]);
  return { back: group('arm-back', arm(-1, back, P.upperBack, P.foreBack), `data-pivot="${JOINT.shoulder(-1)}" data-hand="${JOINT.hand(-1)}"`), costume: group('costume', [leg(-1, legBack, P.thighBack, P.shinBack), leg(1, legFront, P.thighFront, P.shinFront), ...P.torso]), front: group('arm-front', arm(1, front, P.upperFront, P.foreFront), `data-pivot="${JOINT.shoulder(1)}" data-hand="${JOINT.hand(1)}"`) };
}

export const character = {
  name: '癞蛤蟆妈妈', skeleton: '直立小动物（人形关节名，矮胖宽身）', neck: JOINT.neck, headCrop: [60, 110, 480, 400],
  // both arms go in front of the wide body
  layers({ look = -1, mood = {}, pose = {}, shut = false } = {}) { const h = toadHead(look, mood), b = toadBody(pose); return [{ svg: svg(600, 900, [b.costume, b.back]) }, { svg: svg(600, 900, [group('head', h.head), shut ? group('shut', h.blink) : '']), head: true }, { svg: svg(600, 900, [b.front]) }]; },
  moods: [
    ['平常', {}], ['开心', { mood: { mouth: 'grin', look: [0, -0.2], brow: { ...BROW, dy: -60, arch: 8 } } }],
    ['惊讶', { mood: { mouth: 'o', look: [0, -0.3], brow: { ...BROW, dy: -64, arch: 9 } } }],
    ['盘算', { look: 1, mood: { mouth: 'smile', look: [0.8, 0.2], lid: 0.38, brow: { ...BROW, tilt: 8, arch: 2 } } }],
    ['生气', { mood: { mouth: 'frown', brow: { ...BROW, tilt: 13, dy: -46 } } }], ['闭眼', { shut: true }],
  ],
  poses: [['叉腰', { look: 1, mood: { lid: 0.3 }, pose: { back: [40, -100], front: [-40, 100] }, tilt: -4 }], ['招手', { look: 1, mood: { mouth: 'grin' }, pose: { front: [-110, -30], back: [12, 0] }, tilt: 6 }], ['抱臂', { look: -1, pose: { front: [40, -90], back: [-40, 90] } }], ['踱步', { look: 1, pose: { back: [-18, -8], front: [18, 8], legBack: [14, 8], legFront: [-6, -8] }, tilt: 3 }]],
  palette: [['皮肤绿', TO.skin], ['皮肤深绿', TO.skinDeep], ['肚皮黄绿', TO.belly], ['疙瘩', TO.spot], ['围裙米白', TO.cream], ['围裙棕', TO.vest], ['睡莲叶', TO.pad], ['睡莲粉', TO.lily], ['瞳色', TO.iris]],
};

export function rig() {
  const P = bodyParts(), { cx, cy, gap, eye, pupil } = FACE, my = cy + MY, eyes = [-1, 1].map((s) => [cx + s * gap, cy]);
  const brow = (s) => { const ex = cx + s * gap, y = cy + BROW.dy, l = BROW.len * 0.55; return flat(ribbon([[ex - s * l, y + BROW.tilt], [ex, y - BROW.arch], [ex + s * l, y - BROW.tilt * 0.6]], BROW.w, BROW.w * 0.55), BROW.color); };
  const h = toadHead(0, { mouth: 'none', brow: null, pupil: 0.001 });
  const parts = [
    { id: 'shinBack', parent: 'thighBack', pivot: JOINT.knee(-1), body: P.shinBack }, { id: 'thighBack', parent: 'torso', pivot: JOINT.hipJ(-1), body: P.thighBack },
    { id: 'shinFront', parent: 'thighFront', pivot: JOINT.knee(1), body: P.shinFront }, { id: 'thighFront', parent: 'torso', pivot: JOINT.hipJ(1), body: P.thighFront },
    { id: 'torso', parent: null, pivot: JOINT.hip, body: P.torso },
    // the left arm in front of the wide body too
    { id: 'foreBack', parent: 'upperBack', pivot: JOINT.elbow(-1), body: P.foreBack }, { id: 'upperBack', parent: 'torso', pivot: JOINT.shoulder(-1), body: P.upperBack },
    { id: 'head', parent: 'torso', pivot: JOINT.neck, body: h.head },
    { id: 'pupils', parent: 'head', pivot: [cx, cy], slide: [eye[0] - pupil - 1, eye[1] - pupil - 1], body: eyes.map(([ex, ey]) => flat(ellipsePath(ex, ey, pupil, pupil * 1.06), TO.iris) + flat(ellipsePath(ex - pupil * 0.34, ey - pupil * 0.38, pupil * 0.3), '#fff', { op: 0.92 })) }, { id: 'lids', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'shut', body: [h.blink] }, { id: 'browL', parent: 'head', pivot: [cx - gap, cy + BROW.dy], body: [brow(-1)] }, { id: 'browR', parent: 'head', pivot: [cx + gap, cy + BROW.dy], body: [brow(1)] },
    ...Object.entries(mouths(cx, my)).map(([name, body]) => ({ id: `mouth-${name}`, parent: 'head', pivot: [cx, my], show: 'mouth', when: name, body: [body] })), { id: 'foreFront', parent: 'upperFront', pivot: JOINT.elbow(1), body: P.foreFront }, { id: 'upperFront', parent: 'torso', pivot: JOINT.shoulder(1), body: P.upperFront },
  ];
  return { name: 'toad', size: [600, 900], root: 'torso', defaults: { mouth: 'smile' }, feet: [300, 886], parts: parts.map((p) => ({ ...p, svg: svg(600, 900, p.body), body: undefined })) };
}
