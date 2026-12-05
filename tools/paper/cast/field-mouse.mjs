// 田鼠婆婆：好心的老田鼠，冬天收留了拇指姑娘。一只真正的老鼠奶奶：一整颗暖灰褐色的圆脑袋，
// 头顶两只粉色内衬的大圆耳朵；浅色口鼻、小粉鼻头和胡须；家族的低位大眼。
// 老太太的标志：两耳之间一顶白色蕾丝小便帽（系粉色缎带），砖红针织披肩，灰绿长裙配米白围裙，
// 小红布鞋，一条细长的粉褐尾巴从裙子下面向左卷起。和阴沟老鼠（灰毛、绿帽、旧外套、尾巴在右）区分开。
// 骨骼：直立小动物（零件名同 prince.mjs）+ tail（挂在 torso 上，最先画）。
import { C, blob, rrect, ellipsePath, piece, flat, layer, ribbon, group, svg } from '../kit.mjs';
import { face } from '../cast.mjs';

export const FM = {
  fur: '#a4856a', furDeep: '#76604f', furPale: '#eddcc4', inner: '#eaa59c', innerDeep: '#cf8279', nose: '#e39391', iris: '#4a3a2f',
  dress: '#6e7f76', dressDeep: '#4f5d56', sleeve: '#87998f', apron: C.cream, shawl: '#b9675a', shawlDeep: '#8f4a41', lace: C.white, ribbon: '#e59aa6',
  lip: '#8e4b45', blush: '#e39080', paw: '#ecb2a6', tail: '#d79f93', tailDeep: '#b97c72', shoe: '#a5473c', whisker: '#5d4a3e',
};
const turn = (deg, at, body) => `<g${deg ? ` transform="rotate(${deg} ${at[0]} ${at[1]})"` : ''}>${Array.isArray(body) ? body.join('') : body}</g>`;
const FACE = { cx: 300, cy: 324, gap: 84, eye: [34, 38], pupil: 24 };
const BROW = { dy: -56, len: 25, tilt: -3, w: 6, color: FM.furDeep, arch: 4 };
const MY = 62;

// ---- head -----------------------------------------------------------------------------------
export function mouseHead(look = -1, mood = {}) {
  const { mouth = 'smile', ...rest } = mood;
  const f = face({ ...FACE, look: [look * 0.7, 0.08], iris: FM.iris, skin: FM.fur, lidColor: FM.fur, nose: false, mouth: 'none', my: MY, brow: BROW,
    cheek: { dx: 120, dy: 50, r: 25, ry: 18, color: FM.blush, op: 0.6 }, ...rest });
  const ear = (s) => ellipsePath(300 + s * 128, 132, 80, 78);
  const head = [
    // big round ears on top of the head, cut in one piece with the round head
    layer('p1', [flat(ear(-1), FM.fur), flat(ear(1), FM.fur),
      flat(blob([[300, 146], [392, 154], [452, 202], [478, 278], [470, 356], [434, 414], [372, 452], [300, 464], [228, 452], [166, 414], [130, 356], [122, 278], [148, 202], [208, 154]], 0.95), FM.fur)]),
    layer('t', [flat(ellipsePath(300 - 134, 124, 56, 54), FM.inner), flat(ellipsePath(300 + 134, 124, 56, 54), FM.inner)]),
    layer('t', [flat(ellipsePath(300 - 140, 118, 30, 28), FM.innerDeep), flat(ellipsePath(300 + 140, 118, 30, 28), FM.innerDeep)], { op: 0.35 }),
    // white lace cap between the ears, a pink ribbon round it and a little bow
    layer('s1', [flat(blob([[212, 214], [214, 170], [250, 134], [300, 122], [350, 134], [386, 170], [388, 214], [346, 200], [300, 196], [254, 200]], 0.9), FM.lace)]),
    layer('t', [flat(ribbon([[214, 202], [256, 190], [300, 186], [344, 190], [386, 202]], 11, 11), FM.ribbon)]),
    layer('s2', Array.from({ length: 9 }, (_, i) => { const t = i / 8, x = 210 + t * 180, y = 214 - Math.sin(t * Math.PI) * 14; return flat(ellipsePath(x, y, 12, 10), FM.lace); })),
    layer('s2', [flat(blob([[372, 196], [394, 178], [406, 196], [394, 212]], 0.8), FM.ribbon), flat(blob([[372, 196], [354, 216], [370, 224], [380, 210]], 0.8), FM.ribbon), flat(ellipsePath(374, 198, 7), '#c97987')]),
    layer('t', [[240, 160], [272, 146], [300, 142], [328, 146], [360, 160]].map(([x, y]) => flat(ellipsePath(x, y, 4), FM.ribbon)), { op: 0.6 }),
    // pale muzzle
    layer('s1', [flat(blob([[300, 348], [344, 358], [368, 390], [354, 424], [300, 442], [246, 424], [232, 390], [256, 358]], 0.95), FM.furPale)]),
    ...f.open,
    // small pink nose with a shine, and the line down to the mouth
    layer('s1', [flat(blob([[286, 356], [300, 352], [314, 356], [310, 368], [300, 374], [290, 368]], 0.85), FM.nose)]),
    layer('t', [flat(ellipsePath(295, 358, 4, 2.5), '#fff'), flat(ribbon([[300, 373], [300, FACE.cy + MY - 4]], 3, 3), FM.lip)], { op: 0.85 }),
    // whiskers
    layer('t', [-1, 1].flatMap((s) => [[-12, -10], [0, 0], [12, 10]].map(([dy, k]) => flat(ribbon([[300 + s * 54, 392 + dy * 0.4], [300 + s * 110, 388 + dy + k * 0.3], [300 + s * 162, 382 + dy * 1.6 + k * 0.4]], 3.5, 2), FM.whisker)))),
  ];
  return { head, mouth: mouth === 'none' ? '' : mouthShape(mouth), blink: f.blink };
}
function mouthShape(name) {
  const cx = FACE.cx, my = FACE.cy + MY;
  const m = {
    smile: flat(`M ${cx - 16} ${my - 4} Q ${cx} ${my + 13} ${cx + 16} ${my - 4} Q ${cx} ${my + 4} ${cx - 16} ${my - 4} Z`, FM.lip),
    grin: flat(`M ${cx - 22} ${my - 6} Q ${cx} ${my + 26} ${cx + 22} ${my - 6} Q ${cx} ${my} ${cx - 22} ${my - 6} Z`, FM.lip) + flat(ellipsePath(cx, my + 8, 8, 5), '#e48a8a'),
    o: flat(ellipsePath(cx, my + 4, 8, 11), FM.lip),
    frown: flat(`M ${cx - 15} ${my + 6} Q ${cx} ${my - 8} ${cx + 15} ${my + 6} Q ${cx} ${my - 1} ${cx - 15} ${my + 6} Z`, FM.lip),
  };
  return layer('t', [m[name] ?? m.smile]);
}

// ---- body -----------------------------------------------------------------------------------
export const JOINT = {
  neck: [300, 450], hip: [300, 640],
  shoulder: (s) => [300 + s * 54, 484], elbow: (s) => [300 + s * 72, 574], hand: (s) => [300 + s * 84, 664],
  hipJ: (s) => [300 + s * 25, 646], knee: (s) => [300 + s * 30, 746], ankle: (s) => [300 + s * 34, 842],
};
const TAIL = [280, 700];
export function bodyParts() {
  const upper = (s) => {
    const p = JOINT.shoulder(s), e = JOINT.elbow(s);
    // soft puffed sleeve
    return [layer('p0', [flat(ribbon([p, [p[0] + s * 8, p[1] + 40], e], 44, 32), FM.sleeve), flat(ellipsePath(p[0], p[1], 24), FM.sleeve), flat(ellipsePath(e[0], e[1], 16), FM.sleeve)])];
  };
  const fore = (s) => {
    const e = JOINT.elbow(s), h = JOINT.hand(s);
    return [
      piece(ribbon([[e[0], e[1] - 2], [h[0], h[1] - 20]], 31, 27), FM.sleeve, { f: 'p0' }),
      // a round pink paw with little fingers, a lace cuff
      layer('s1', [flat(ellipsePath(h[0], h[1], 18, 18), FM.paw), ...[-9, 0, 9].map((dx) => flat(ellipsePath(h[0] + dx, h[1] + 15, 5.5, 6.5), FM.paw))]),
      layer('t', [flat(ellipsePath(h[0], h[1] - 20, 19, 8), FM.lace)]),
    ];
  };
  const thigh = (s) => {
    const hp = JOINT.hipJ(s), k = JOINT.knee(s);
    return [layer('p0', [flat(ribbon([[hp[0], hp[1] - 20], hp, k], 34, 28), FM.fur), flat(ellipsePath(k[0], k[1] + 2, 14.5, 14), FM.fur)])];
  };
  const shin = (s) => {
    const k = JOINT.knee(s), a = JOINT.ankle(s);
    return [
      piece(ribbon([[k[0], k[1] - 6], [a[0], a[1] + 4]], 27, 23), FM.fur, { f: 'p0' }),
      // little red cloth slippers with a cream pompom
      layer('s1', [flat(blob([[a[0] - s * 22, 888], [a[0] - s * 24, 860], [a[0] - s * 6, 840], [a[0] + s * 22, 846], [a[0] + s * 40, 870], [a[0] + s * 34, 888]], 0.85), FM.shoe)]),
      layer('t', [flat(ellipsePath(a[0] + s * 16, 852, 9), FM.apron)]),
    ];
  };
  return {
    // a thin pink-brown tail from under the skirt, curling up on the left
    tail: [
      piece(ribbon([[290, 700], [230, 770], [158, 806], [98, 788], [78, 738], [100, 704], [128, 714]], 20, 7), FM.tail, { f: 'p0' }),
      layer('t', [[214, 784], [178, 800], [140, 806], [108, 794], [88, 764]].map(([x, y]) => flat(ellipsePath(x, y, 2.5, 5), FM.tailDeep)), { op: 0.6 }),
    ],
    torso: [
      piece(blob([[282, 424], [318, 424], [320, 472], [280, 472]], 0.4), FM.fur, { f: 'p0' }),
      // long bell dress
      piece(blob([[246, 462], [354, 462], [380, 540], [416, 706], [300, 730], [184, 706], [220, 540]], 0.75), FM.dress, { f: 'p1' }),
      layer('t', [flat(ribbon([[192, 702], [250, 718], [300, 714], [350, 718], [408, 702]], 10), FM.dressDeep)]),
      // apron with a little pocket
      piece(blob([[262, 534], [338, 534], [354, 630], [362, 694], [300, 708], [238, 694], [246, 630]], 0.75), FM.apron, { f: 'p2' }),
      layer('t', [flat(rrect(250, 524, 100, 14, 6), FM.shawlDeep), flat(rrect(278, 624, 44, 36, 8), '#efe2cc'), flat(ribbon([[280, 628], [320, 628]], 3, 3), FM.shawl)]),
      // knitted shawl over the shoulders, with a lace edge
      piece(blob([[224, 456], [376, 456], [416, 500], [372, 540], [300, 520], [228, 540], [184, 500]], 0.75), FM.shawl, { f: 'p2' }),
      layer('t', [flat(ribbon([[206, 494], [244, 508], [300, 500], [356, 508], [394, 494]], 6, 4), FM.shawlDeep), flat(ribbon([[236, 470], [300, 478], [364, 470]], 5, 4), FM.shawlDeep)], { op: 0.6 }),
      layer('s1', [[224, 532], [246, 540], [268, 534], [290, 524], [310, 524], [332, 534], [354, 540], [376, 532]].map(([x, y]) => flat(ellipsePath(x, y, 8), FM.lace))),
      layer('s2', [flat(ellipsePath(300, 508, 12, 11), FM.shawlDeep)]),
    ],
    upperBack: upper(-1), foreBack: fore(-1), upperFront: upper(1), foreFront: fore(1),
    thighBack: thigh(-1), shinBack: shin(-1), thighFront: thigh(1), shinFront: shin(1),
  };
}
export function mouseBody(pose = {}) {
  const { back = [6, 0], front = [-6, 0], legBack = [0, 0], legFront = [0, 0], tail = 0 } = pose, P = bodyParts();
  const arm = (s, [sh, el], up, fo) => turn(sh, JOINT.shoulder(s), [turn(el, JOINT.elbow(s), fo), ...up]);
  const leg = (s, [hp, kn], th, sh) => turn(hp, JOINT.hipJ(s), [turn(kn, JOINT.knee(s), sh), ...th]);
  return {
    back: group('arm-back', arm(-1, back, P.upperBack, P.foreBack), `data-pivot="${JOINT.shoulder(-1)}" data-hand="${JOINT.hand(-1)}"`),
    costume: group('costume', [turn(tail, TAIL, P.tail), leg(-1, legBack, P.thighBack, P.shinBack), leg(1, legFront, P.thighFront, P.shinFront), ...P.torso]),
    front: group('arm-front', arm(1, front, P.upperFront, P.foreFront), `data-pivot="${JOINT.shoulder(1)}" data-hand="${JOINT.hand(1)}"`),
  };
}

// ---- the sheet entry ------------------------------------------------------------------------
const B = (o) => ({ ...BROW, ...o });
export const character = {
  name: '田鼠婆婆', skeleton: '直立小动物（头、尾巴、身体、带手肘的两臂、带膝盖的两腿）', neck: JOINT.neck, headCrop: [30, 30, 540, 450],
  layers({ look = -1, mood = {}, pose = {}, shut = false } = {}) {
    const h = mouseHead(look, mood), b = mouseBody(pose);
    return [
      { svg: svg(600, 900, [b.back, b.costume]) },
      { svg: svg(600, 900, [group('head', [...h.head, h.mouth]), shut ? group('shut', h.blink) : '']), head: true },
      { svg: svg(600, 900, [b.front]) },
    ];
  },
  moods: [
    ['平常', {}],
    ['开心', { mood: { mouth: 'grin', look: [0, -0.2], brow: B({ dy: -60, arch: 7 }) } }],
    ['惊讶', { look: 0, mood: { mouth: 'o', look: [0, -0.3], brow: B({ dy: -68, tilt: -4, arch: 9 }) } }],
    ['关切', { look: -1, mood: { mouth: 'frown', look: [-0.3, 0.4], brow: B({ tilt: -12, arch: 0 }) } }],
    ['慈祥', { look: 1, mood: { mouth: 'smile', look: [0.6, 0.2], lid: 0.3, brow: B({ dy: -60, tilt: -6, arch: 6 }) } }],
    ['闭眼', { shut: true }],
  ],
  poses: [
    ['招呼', { look: 1, mood: { mouth: 'grin' }, pose: { front: [-100, -30], back: [10, 0], tail: 8 }, tilt: 6 }],
    ['围裙擦手', { look: -1, mood: { lid: 0.3 }, pose: { front: [16, 50], back: [-16, -50] }, tilt: -3 }],
    ['伸手搀扶', { look: 1, pose: { front: [-62, -18], legFront: [-6, 0], tail: -6 }, tilt: 4 }],
    ['慢慢走', { look: -1, pose: { back: [-16, -6], front: [16, 6], legBack: [10, 8], legFront: [-10, -6], tail: 10 }, tilt: 2 }],
  ],
  palette: [['暖灰褐毛', FM.fur], ['浅色口鼻', FM.furPale], ['耳内粉', FM.inner], ['蕾丝帽', FM.lace], ['缎带粉', FM.ribbon], ['裙子灰绿', FM.dress], ['披肩砖红', FM.shawl], ['围裙米白', FM.apron], ['尾巴粉褐', FM.tail], ['红布鞋', FM.shoe]],
};

// ---- the rig ------------------------------------------------------------------------------
// Extra: 'tail' (parent torso, drawn first, pivot under the skirt).
export function rig() {
  const P = bodyParts(), { cx, cy, gap, eye, pupil } = FACE, my = cy + MY, eyes = [-1, 1].map((s) => [cx + s * gap, cy]);
  const brow = (s) => { const ex = cx + s * gap, y = cy + BROW.dy, l = BROW.len * 0.55; return flat(ribbon([[ex - s * l, y + BROW.tilt], [ex, y - BROW.arch], [ex + s * l, y - BROW.tilt * 0.6]], BROW.w, BROW.w * 0.55), BROW.color); };
  const h = mouseHead(0, { mouth: 'none', brow: null, pupil: 0.001 });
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
    { id: 'pupils', parent: 'head', pivot: [cx, cy], slide: [eye[0] - pupil - 1, eye[1] - pupil - 1], body: eyes.map(([ex, ey]) => flat(ellipsePath(ex, ey, pupil, pupil * 1.06), FM.iris) + flat(ellipsePath(ex - pupil * 0.34, ey - pupil * 0.38, pupil * 0.3), '#fff', { op: 0.92 })) },
    { id: 'lids', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'shut', body: [h.blink] },
    { id: 'browL', parent: 'head', pivot: [cx - gap, cy + BROW.dy], body: [brow(-1)] },
    { id: 'browR', parent: 'head', pivot: [cx + gap, cy + BROW.dy], body: [brow(1)] },
    ...['smile', 'grin', 'o', 'frown'].map((name) => ({ id: `mouth-${name}`, parent: 'head', pivot: [cx, my], show: 'mouth', when: name, body: [mouthShape(name)] })),
    { id: 'foreFront', parent: 'upperFront', pivot: JOINT.elbow(1), body: P.foreFront },
    { id: 'upperFront', parent: 'torso', pivot: JOINT.shoulder(1), body: P.upperFront },
  ];
  return { name: 'field-mouse', size: [600, 900], root: 'torso', feet: [300, 888], parts: parts.map((p) => ({ ...p, svg: svg(600, 900, p.body), body: undefined })) };
}
