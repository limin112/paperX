// 鼹鼠先生：地底下的有钱人，眼神不好、派头很足，想娶拇指姑娘。一只真正的鼹鼠：
// 一整颗绒面深灰圆脑袋（没有露出的耳朵），中间一条浅灰尖鼻梁，末端是粉色的星形鼻子；
// 家族的低位大眼稍微缩小，戴一副金边圆眼镜（他有钱），眼镜、鼻子、嘴上下错开，缩小后也不挤。
// 酒红背心配金扣和金皮带扣，怀表金链，粉色的大挖掘手和脚，带奶白色长爪。
// 骨骼：直立小动物（零件名同 prince.mjs）。身材宽胖，所以肩、肘、手按比例放宽（保留原关节位置）。
import { C, blob, poly, rrect, ellipsePath, piece, flat, layer, ribbon, group, svg } from '../kit.mjs';
import { face } from '../cast.mjs';

export const MO = {
  fur: '#57555f', furDeep: '#3d3c46', furPale: '#7e7c88', sheen: '#8d8b97', nose: '#ec98a0', noseDeep: '#cc6f7c',
  iris: '#2e2a30', brow: '#b4b1bc', frame: C.gold, frameDeep: '#a87b2a', glint: '#fff',
  vest: '#844b56', vestDeep: '#613943', shirt: C.cream, tie: '#2f2b36', lip: '#9a4656', blush: '#d98a8f',
  paw: '#eaa2a2', pawDeep: '#c97d80', claw: '#f6ecda', gold: C.gold, goldPale: C.goldPale,
};
const turn = (deg, at, body) => `<g${deg ? ` transform="rotate(${deg} ${at[0]} ${at[1]})"` : ''}>${Array.isArray(body) ? body.join('') : body}</g>`;
const FACE = { cx: 300, cy: 324, gap: 84, eye: [28, 31], pupil: 19 };
const BROW = { dy: -55, len: 30, tilt: -2, w: 7, color: MO.brow, arch: 5 };
const MY = 78;     // mouth-* pivot (cy + 78), unchanged
const MOUTH_Y = 454; // where the mouth is drawn: under the star nose, clear of it
const NOSE = [300, 410];
const { cx: FX, cy: FY, gap: FG, eye: FE } = FACE;

// a pink star nose: a ring of round petals round a fleshy middle
const starNose = () => layer('s1', [
  ...Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * Math.PI * 2 - Math.PI / 2, x = NOSE[0] + Math.cos(a) * 21, y = NOSE[1] + Math.sin(a) * 19; return flat(ellipsePath(x, y, 8.5, 8.5), MO.nose); }),
  flat(ellipsePath(NOSE[0], NOSE[1], 20, 18), MO.nose),
]) + layer('t', [flat(ellipsePath(NOSE[0] - 6, NOSE[1] + 2, 3.5, 4.5), MO.noseDeep), flat(ellipsePath(NOSE[0] + 6, NOSE[1] + 2, 3.5, 4.5), MO.noseDeep), flat(ellipsePath(NOSE[0] - 7, NOSE[1] - 9, 5, 3), '#fff')], { op: 0.85 });
// gold round spectacles, drawn over the eyes (rings, so the eyes stay visible)
const ring = (x, y, r) => Array.from({ length: 25 }, (_, i) => { const a = (i * Math.PI) / 12; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
const spectacles = () => [
  layer('s1', [flat(ribbon(ring(FX - FG, FY, 41), 9, 9), MO.frame), flat(ribbon(ring(FX + FG, FY, 41), 9, 9), MO.frame),
    flat(ribbon([[FX - FG + 40, FY - 8], [FX, FY - 18], [FX + FG - 40, FY - 8]], 7, 7), MO.frame),
    flat(ribbon([[FX - FG - 41, FY - 6], [FX - FG - 70, FY - 12]], 7, 6), MO.frame), flat(ribbon([[FX + FG + 41, FY - 6], [FX + FG + 70, FY - 12]], 7, 6), MO.frame)]),
  layer('t', [flat(ribbon([[FX - FG - 28, FY - 14], [FX - FG - 20, FY - 26], [FX - FG - 8, FY - 32]], 4, 3), MO.glint), flat(ribbon([[FX + FG - 28, FY - 14], [FX + FG - 20, FY - 26], [FX + FG - 8, FY - 32]], 4, 3), MO.glint)], { op: 0.7 }),
];
function halfLids(lid = 0.36) {
  return layer('t', [-1, 1].map((s) => {
    const ex = FX + s * FG, ey = FY, y = ey - FE[1] + 2 * FE[1] * lid, RX = FE[0] + 3, RY = FE[1] + 3;
    const w = RX * Math.sqrt(Math.max(0.02, 1 - ((y - ey) / RY) ** 2));
    return flat(`M ${ex - w} ${y} A ${RX} ${RY} 0 ${y > ey ? 1 : 0} 1 ${ex + w} ${y} Q ${ex} ${y + FE[1] * 0.28} ${ex - w} ${y} Z`, MO.fur)
      + flat(ribbon([[ex - w + 3, y], [ex, y + FE[1] * 0.14], [ex + w - 3, y]], 4.5, 4.5), MO.furDeep);
  }));
}
function mouthShape(name) {
  const cx = FX, y = MOUTH_Y;
  const m = {
    smile: flat(`M ${cx - 17} ${y - 4} Q ${cx} ${y + 13} ${cx + 17} ${y - 4} Q ${cx} ${y + 4} ${cx - 17} ${y - 4} Z`, MO.lip),
    grin: flat(`M ${cx - 20} ${y - 6} Q ${cx} ${y + 22} ${cx + 20} ${y - 6} Q ${cx} ${y - 1} ${cx - 20} ${y - 6} Z`, MO.lip) + flat(ellipsePath(cx, y + 7, 7, 4), MO.nose),
    o: flat(ellipsePath(cx, y + 2, 8, 10), MO.lip),
    frown: flat(`M ${cx - 16} ${y + 6} Q ${cx} ${y - 8} ${cx + 16} ${y + 6} Q ${cx} ${y - 1} ${cx - 16} ${y + 6} Z`, MO.lip),
  };
  return layer('t', [m[name] ?? m.smile]);
}

// ---- head -----------------------------------------------------------------------------------
export function moleHead(look = -1, mood = {}) {
  const { mouth = 'smile', ...rest } = mood;
  const f = face({ ...FACE, look: [look * 0.7, 0.08], iris: MO.iris, skin: MO.fur, lidColor: MO.fur, nose: false, mouth: 'none', my: MY, brow: BROW,
    cheek: { dx: 128, dy: 62, r: 25, ry: 17, color: MO.blush, op: 0.5 }, ...rest });
  const head = [
    // one velvety round head, a little wider at the cheeks; no ears showing
    piece(blob([[300, 118], [398, 128], [464, 180], [494, 268], [490, 362], [456, 432], [384, 470], [300, 480], [216, 470], [144, 432], [110, 362], [106, 268], [136, 180], [202, 128]], 0.95), MO.fur, { f: 'p1' }),
    // velvet sheen on the crown
    layer('t', [flat(ellipsePath(236, 196, 56, 34), MO.sheen)], { op: 0.16, rot: -24, at: [236, 196] }),
    // the pointed snout running down between the eyes
    layer('s1', [flat(blob([[300, 318], [318, 328], [330, 362], [334, 398], [300, 420], [266, 398], [270, 362], [282, 328]], 0.9), MO.furPale)]),
    ...f.open,
    ...spectacles(),
    starNose(),
    // short whiskers from the snout
    layer('t', [-1, 1].flatMap((s) => [[-8, -6], [6, 6]].map(([dy, k]) => flat(ribbon([[300 + s * 36, 414 + dy * 0.4], [300 + s * 76, 410 + dy + k * 0.3], [300 + s * 112, 406 + dy * 1.6]], 3.5, 2), MO.brow))), { op: 0.85 }),
  ];
  return { head, mouth: mouth === 'none' ? '' : mouthShape(mouth), blink: f.blink };
}

// ---- body -----------------------------------------------------------------------------------
export const JOINT = { neck: [300, 450], hip: [300, 640], shoulder: (s) => [300 + s * 70, 490], elbow: (s) => [300 + s * 96, 572], hand: (s) => [300 + s * 108, 646], hipJ: (s) => [300 + s * 34, 646], knee: (s) => [300 + s * 54, 748], ankle: (s) => [300 + s * 66, 842] };
export function bodyParts() {
  const claws = (x, y, s, spread = 13, len = 30) => [-2, -1, 0, 1, 2].map((i) => flat(ribbon([[x + i * spread, y], [x + i * spread * 1.35 + s * 2, y + len * (1 - Math.abs(i) * 0.12)]], 9, 3), MO.claw));
  const upper = (s) => {
    const p = JOINT.shoulder(s), e = JOINT.elbow(s), mid = [(p[0] + e[0]) / 2, (p[1] + e[1]) / 2];
    return [layer('p0', [flat(ribbon([p, mid, e], 46, 36), MO.fur), flat(ellipsePath(p[0], p[1], 24), MO.fur), flat(ellipsePath(e[0], e[1], 18), MO.fur)])];
  };
  const fore = (s) => {
    const e = JOINT.elbow(s), h = JOINT.hand(s);
    return [
      piece(ribbon([[e[0], e[1] - 3], h], 32, 28), MO.fur, { f: 'p0' }),
      // a big pink digging hand, palm out, with long pale claws
      layer('s1', [...claws(h[0], h[1] + 14, s), flat(blob([[h[0] - 30, h[1] - 8], [h[0], h[1] - 24], [h[0] + 30, h[1] - 8], [h[0] + 32, h[1] + 16], [h[0], h[1] + 28], [h[0] - 32, h[1] + 16]], 0.95), MO.paw)]),
      layer('t', [flat(ellipsePath(h[0], h[1] + 4, 13, 10), MO.pawDeep)], { op: 0.45 }),
    ];
  };
  const thigh = (s) => { const hp = JOINT.hipJ(s), k = JOINT.knee(s); return [piece(ribbon([hp, k], 48, 39), MO.fur, { f: 'p0' }), layer('s1', [flat(ellipsePath(k[0], k[1], 21), MO.fur)])]; };
  const shin = (s) => {
    const k = JOINT.knee(s), a = JOINT.ankle(s);
    return [
      piece(ribbon([[k[0], k[1] - 3], a], 33, 29), MO.fur, { f: 'p0' }),
      layer('s1', [...claws(a[0] + s * 10, 876, s, 11, 16), flat(blob([[a[0] - s * 30, 888], [a[0] - s * 32, 858], [a[0] - s * 8, 834], [a[0] + s * 22, 842], [a[0] + s * 46, 866], [a[0] + s * 42, 886]], 0.85), MO.paw)]),
    ];
  };
  return { torso: [
    piece(blob([[274, 424], [326, 424], [324, 478], [276, 478]], 0.4), MO.fur, { f: 'p0' }),
    // a wide round body
    piece(blob([[214, 460], [386, 460], [430, 542], [432, 658], [368, 690], [232, 690], [168, 658], [170, 542]], 0.8), MO.fur, { f: 'p1' }),
    // wine-red waistcoat, cream shirt, a dark bow tie
    layer('s2', [flat(blob([[230, 466], [370, 466], [398, 534], [374, 642], [300, 662], [226, 642], [202, 534]], 0.7), MO.vest)]),
    layer('t', [flat(poly([[262, 462], [338, 462], [300, 530]]), MO.shirt), flat(ribbon([[300, 528], [300, 640]], 6), MO.vestDeep),
      flat(ellipsePath(300, 556, 6.5), MO.gold), flat(ellipsePath(300, 596, 6.5), MO.gold), flat(ribbon([[332, 588], [364, 586]], 5, 5), MO.vestDeep)]),
    layer('s1', [flat(blob([[300, 476], [270, 462], [266, 490]], 0.6), MO.tie), flat(blob([[300, 476], [330, 462], [334, 490]], 0.6), MO.tie), flat(ellipsePath(300, 476, 8, 8), MO.tie)]),
    // pocket watch on a gold chain
    layer('t', [flat(ribbon([[300, 556], [318, 576], [346, 580]], 4, 4), MO.gold)]),
    layer('s2', [flat(ellipsePath(352, 582, 15), MO.gold)]),
    layer('t', [flat(ellipsePath(352, 582, 10), MO.shirt), flat(ribbon([[352, 582], [352, 574]], 2.5, 2.5), MO.tie), flat(ribbon([[352, 582], [358, 584]], 2.5, 2.5), MO.tie)]),
    // belt and gold buckle
    layer('s1', [flat(rrect(210, 634, 180, 20, 8), MO.vestDeep), flat(rrect(280, 628, 40, 32, 5), MO.gold)]),
    layer('t', [flat(rrect(290, 636, 20, 16, 3), MO.vestDeep)]),
  ], upperBack: upper(-1), foreBack: fore(-1), upperFront: upper(1), foreFront: fore(1), thighBack: thigh(-1), shinBack: shin(-1), thighFront: thigh(1), shinFront: shin(1) };
}
export function moleBody(pose = {}) {
  const { back = [8, 0], front = [-8, 0], legBack = [0, 0], legFront = [0, 0] } = pose, P = bodyParts();
  const arm = (s, [sh, el], up, fo) => turn(sh, JOINT.shoulder(s), [turn(el, JOINT.elbow(s), fo), ...up]);
  const leg = (s, [hp, kn], th, sh) => turn(hp, JOINT.hipJ(s), [turn(kn, JOINT.knee(s), sh), ...th]);
  return { back: group('arm-back', arm(-1, back, P.upperBack, P.foreBack), `data-pivot="${JOINT.shoulder(-1)}" data-hand="${JOINT.hand(-1)}"`), costume: group('costume', [leg(-1, legBack, P.thighBack, P.shinBack), leg(1, legFront, P.thighFront, P.shinFront), ...P.torso]), front: group('arm-front', arm(1, front, P.upperFront, P.foreFront), `data-pivot="${JOINT.shoulder(1)}" data-hand="${JOINT.hand(1)}"`) };
}

// ---- the sheet entry ------------------------------------------------------------------------
const B = (o) => ({ ...BROW, ...o });
export const character = {
  name: '鼹鼠先生', skeleton: '直立小动物（人形关节名）', neck: JOINT.neck, headCrop: [70, 20, 460, 470],
  // spec.half: the short-sighted, pompous half-shut lids
  layers({ look = -1, mood = {}, pose = {}, shut = false, half = false } = {}) {
    const h = moleHead(look, mood), b = moleBody(pose);
    return [
      { svg: svg(600, 900, [b.back, b.costume]) },
      { svg: svg(600, 900, [group('head', [...h.head, half && !shut ? halfLids() : '', h.mouth]), shut ? group('shut', h.blink) : '']), head: true },
      { svg: svg(600, 900, [b.front]) },
    ];
  },
  moods: [
    ['平常', {}],
    ['开心', { mood: { mouth: 'grin', look: [0, -0.2], brow: B({ dy: -60, arch: 8 }) } }],
    ['惊讶', { look: 0, mood: { mouth: 'o', look: [0, -0.3], brow: B({ dy: -66, arch: 9 }) } }],
    ['害羞', { look: 1, mood: { mouth: 'smile', look: [0.5, 0.4], cheek: { dx: 128, dy: 62, r: 32, ry: 22, color: MO.blush, op: 0.95 } } }],
    ['得意', { half: true, look: -1, mood: { mouth: 'smile', look: [-0.5, -0.2], brow: B({ dy: -64, tilt: 3, arch: 9 }) }, tilt: -5 }],
    ['闭眼', { shut: true }],
  ],
  poses: [
    ['鞠躬', { look: -1, pose: { front: [-34, 22], back: [34, -22], legFront: [-4, 0] }, tilt: 8 }],
    ['展示地道', { look: 1, mood: { mouth: 'grin' }, pose: { front: [-82, -18], back: [16, 0] }, tilt: 4 }],
    ['挖土', { look: 0, pose: { front: [-54, 32], back: [54, -32], legBack: [8, 8], legFront: [-8, -6] }, tilt: -3 }],
    ['踱步', { half: true, look: 1, pose: { back: [-18, -6], front: [18, 6], legBack: [10, 6], legFront: [-10, -6] }, tilt: 2 }],
  ],
  palette: [['绒灰毛', MO.fur], ['浅灰鼻梁', MO.furPale], ['粉星鼻', MO.nose], ['金边眼镜', MO.frame], ['酒红背心', MO.vest], ['衬衫米白', MO.shirt], ['粉色大爪', MO.paw], ['爪尖奶白', MO.claw]],
};

// ---- the rig --------------------------------------------------------------------------------
// Extra: 'lidsHalf' (show 'eyes', when 'half'): his short-sighted squint. Mouths sit under the
// star nose (drawn at y 454; the pivot stays at cy + 78). The spectacles are part of 'head'.
export function rig() {
  const P = bodyParts(), { cx, cy, gap, eye, pupil } = FACE, my = cy + MY, eyes = [-1, 1].map((s) => [cx + s * gap, cy]);
  const brow = (s) => { const ex = cx + s * gap, y = cy + BROW.dy, l = BROW.len * 0.55; return flat(ribbon([[ex - s * l, y + BROW.tilt], [ex, y - BROW.arch], [ex + s * l, y - BROW.tilt * 0.6]], BROW.w, BROW.w * 0.55), BROW.color); };
  const h = moleHead(0, { mouth: 'none', brow: null, pupil: 0.001 });
  // the head without its spectacles and nose, so pupils and lids can sit under them
  const glasses = [...spectacles(), starNose()];
  const bare = h.head.filter((x) => !glasses.includes(x));
  const parts = [{ id: 'foreBack', parent: 'upperBack', pivot: JOINT.elbow(-1), body: P.foreBack }, { id: 'upperBack', parent: 'torso', pivot: JOINT.shoulder(-1), body: P.upperBack }, { id: 'shinBack', parent: 'thighBack', pivot: JOINT.knee(-1), body: P.shinBack }, { id: 'thighBack', parent: 'torso', pivot: JOINT.hipJ(-1), body: P.thighBack }, { id: 'shinFront', parent: 'thighFront', pivot: JOINT.knee(1), body: P.shinFront }, { id: 'thighFront', parent: 'torso', pivot: JOINT.hipJ(1), body: P.thighFront }, { id: 'torso', parent: null, pivot: JOINT.hip, body: P.torso }, { id: 'head', parent: 'torso', pivot: JOINT.neck, body: bare },
    { id: 'pupils', parent: 'head', pivot: [cx, cy], slide: [eye[0] - pupil - 1, eye[1] - pupil - 1], body: eyes.map(([ex, ey]) => flat(ellipsePath(ex, ey, pupil, pupil * 1.06), MO.iris) + flat(ellipsePath(ex - pupil * 0.34, ey - pupil * 0.38, pupil * 0.3), '#fff', { op: 0.92 })) },
    { id: 'lidsHalf', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'half', body: [halfLids()] },
    { id: 'lids', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'shut', body: [h.blink] },
    { id: 'browL', parent: 'head', pivot: [cx - gap, cy + BROW.dy], body: [brow(-1)] }, { id: 'browR', parent: 'head', pivot: [cx + gap, cy + BROW.dy], body: [brow(1)] },
    { id: 'spectacles', parent: 'head', pivot: [cx, cy], body: glasses },
    ...['smile', 'grin', 'o', 'frown'].map((name) => ({ id: `mouth-${name}`, parent: 'head', pivot: [cx, my], show: 'mouth', when: name, body: [mouthShape(name)] })), { id: 'foreFront', parent: 'upperFront', pivot: JOINT.elbow(1), body: P.foreFront }, { id: 'upperFront', parent: 'torso', pivot: JOINT.shoulder(1), body: P.upperFront }];
  return { name: 'mole', size: [600, 900], root: 'torso', feet: [300, 888], parts: parts.map((p) => ({ ...p, svg: svg(600, 900, [p.body].flat(9)), body: undefined })) };
}
