// The little robber girl (强盗小姑娘) of The Snow Queen: wild, bold, scruffy, generous at heart.
// Same family as the mermaid and the prince (head half the height, wide face, big low-set eyes far
// apart); her own look: a big shaggy near-black mop of uneven curly clumps, locks over the forehead and one cheek, a couple of loose strands, a knotted mustard
// rag tied round it with flying ends, thick brows, freckles, a gold hoop earring, a rust-red shirt
// with rolled-up sleeves, a shaggy grey-brown fur vest, a leather belt with a brass buckle and a
// little knife in its sheath tucked in it, a patched plum skirt with a ragged hem, striped
// stockings and big black boots with turned-down cuffs. Her resting face is a cheeky smirk.
// Skeleton "humanoid", the same part names and joints as prince.mjs, the universe's longer arms.
import { C, blob, rrect, ellipsePath, piece, flat, layer, ribbon, group, svg } from '../kit.mjs';
import { face } from '../cast.mjs';

export const RG = {
  skin: '#efc59e', skinDeep: '#d9a277', iris: '#2e2320', hair: '#2f2422', hairDeep: '#191211', hairShine: '#4c3a35',
  rag: '#d9962b', ragDeep: '#a86f1c', freckle: '#b9784e', hoop: C.gold,
  shirt: '#b5523b', shirtDeep: '#8c3a28', vest: '#8a6c52', vestDeep: '#66503c', vestPale: '#b89c7c',
  belt: '#5a3a24', buckle: C.goldPale, sheath: '#3f2a1c', handle: C.woodPale, blade: '#c9cdd3',
  skirt: C.plum, skirtDeep: C.plumDeep, patch: C.mustard,
  stock: C.cream, stockStripe: '#5d4a42', boot: '#2f2a2c', bootPale: '#4d4648',
  bread: '#d79a54', breadDeep: '#a8692e', mit: '#c45848', mitFur: C.white,
};
const turn = (deg, at, body) => `<g${deg ? ` transform="rotate(${deg} ${at[0]} ${at[1]})"` : ''}>${Array.isArray(body) ? body.join('') : body}</g>`;

// ---- head ---------------------------------------------------------------------------
const FACE = { cx: 300, cy: 324, gap: 84, eye: [34, 38], pupil: 24 };
const BROW = { dy: -58, len: 32, tilt: 1, w: 11, color: RG.hairDeep, arch: 4 };
// the wild mop: a few big uneven clumps with round tips, longer and droopier on the left,
// shorter and flicking out on the right
const MANE = [[300, 48], [350, 28], [394, 52], [410, 84], [462, 58], [508, 94], [502, 134], [488, 152], [542, 168], [562, 214], [530, 236], [508, 252],
  [548, 290], [540, 338], [508, 346], [500, 362], [526, 402], [500, 434], [468, 422], [440, 420], [300, 420], [168, 424], [152, 470], [120, 502], [92, 482],
  [100, 446], [62, 432], [50, 380], [78, 358], [80, 338], [42, 300], [48, 248], [86, 238], [92, 218], [60, 168], [88, 118], [134, 116], [150, 108],
  [154, 62], [204, 38], [242, 60], [262, 58]];
export function robberHead(look = -1, mood = {}) {
  const f = face({ ...FACE, look: [look * 0.7, 0.08], iris: RG.iris, skin: RG.skin, lidColor: RG.skin, nose: false, mouth: 'smirk', my: 62,
    brow: BROW, cheek: { dx: 118, dy: 52, r: 24, color: C.blush, op: 0.6 }, ...mood });
  const freckles = [-1, 1].flatMap((s) => [[s * 50, 50], [s * 64, 44], [s * 60, 58], [s * 76, 52], [s * 40, 60]].map(([dx, dy]) => flat(ellipsePath(300 + dx, 324 + dy, 3.4), RG.freckle)));
  const head = [
    // the big wild mane behind everything
    piece(blob(MANE, 1), RG.hair, { f: 'p0' }),
    // a couple of loose strands
    layer('p0', [flat(ribbon([[486, 100], [524, 66], [548, 74]], 22, 9), RG.hair), flat(ribbon([[60, 300], [28, 292], [14, 270]], 20, 8), RG.hair)]),
    layer('t', [flat(ribbon([[96, 300], [80, 350], [90, 392]], 7, 3), RG.hairShine), flat(ribbon([[506, 270], [526, 310]], 7, 3), RG.hairShine), flat(ribbon([[120, 140], [104, 190]], 6, 3), RG.hairShine), flat(ribbon([[470, 110], [488, 140]], 6, 3), RG.hairShine)], { op: 0.8 }),
    // ears and the gold hoop (picture left)
    layer('s1', [flat(ellipsePath(132, 344, 22, 27), RG.skin), flat(ellipsePath(468, 344, 22, 27), RG.skin)]),
    layer('t', [flat(ellipsePath(127, 346, 9, 13), RG.skinDeep)], { op: 0.55 }),
    layer('s2', [flat(`${ellipsePath(128, 386, 17, 19)} ${ellipsePath(128, 386, 12, 14)}`, RG.hoop, { rule: 'evenodd' })]),
    piece(blob([[300, 150], [390, 160], [452, 214], [474, 302], [460, 374], [410, 422], [300, 438], [190, 422], [140, 374], [126, 302], [148, 214], [210, 160]]), RG.skin, { f: 'p1' }),
    // ragged fringe: chunky uneven locks
    piece(blob([[132, 344], [114, 250], [148, 168], [230, 126], [330, 122], [420, 144], [476, 198], [484, 272], [458, 250], [436, 264], [414, 222], [386, 250], [362, 236], [348, 206], [322, 232], [296, 214], [270, 250], [244, 236], [226, 212], [204, 258], [186, 242], [172, 302], [156, 352]], 0.95), RG.hair, { f: 'p2' }),
    layer('t', [flat(ribbon([[230, 160], [214, 200]], 6, 2), RG.hairShine), flat(ribbon([[360, 156], [378, 196]], 6, 2), RG.hairShine)], { op: 0.8 }),
    // the knotted rag round her head, knot and flying ends on the right
    layer('s1', [flat(ribbon([[118, 196], [200, 150], [300, 134], [400, 150], [470, 182]], 30, 26), RG.rag)]),
    layer('t', [flat(ribbon([[160, 176], [240, 150]], 4), RG.ragDeep), flat(ribbon([[330, 140], [420, 160]], 4), RG.ragDeep)], { op: 0.7 }),
    layer('s2', [flat(ribbon([[472, 184], [520, 160], [552, 172]], 26, 10), RG.rag), flat(ribbon([[474, 190], [512, 218], [530, 254]], 24, 9), RG.rag), flat(ellipsePath(472, 184, 20, 18), RG.ragDeep)]),
    layer('t', [flat(ellipsePath(200, 152, 6), RG.ragDeep), flat(ellipsePath(300, 136, 6), RG.ragDeep), flat(ellipsePath(394, 148, 6), RG.ragDeep)], { op: 0.8 }),
    layer('t', freckles, { op: 0.85 }),
    ...f.open,
  ];
  return { head, blink: f.blink };
}

// ---- body ---------------------------------------------------------------------------
export const JOINT = {
  neck: [300, 450], hip: [300, 640],
  shoulder: (s) => [300 + s * 54, 484], elbow: (s) => [300 + s * 72, 574], hand: (s) => [300 + s * 84, 664],
  hipJ: (s) => [300 + s * 25, 646], knee: (s) => [300 + s * 26, 745], ankle: (s) => [300 + s * 27, 845],
};
// a round loaf held in the front hand
function loaf(h) {
  const x = h[0] + 6, y = h[1] - 38;
  return [
    layer('s1', [flat(blob([[x - 60, y + 12], [x - 50, y - 24], [x - 10, y - 40], [x + 34, y - 34], [x + 62, y - 6], [x + 54, y + 24], [x, y + 32], [x - 40, y + 28]], 0.9), RG.bread)]),
    layer('t', [-28, 0, 28].map((dx) => flat(ribbon([[x + dx - 8, y - 18], [x + dx + 8, y + 10]], 8, 5), RG.breadDeep)), { op: 0.8 }),
  ];
}
// a pair of big furry mittens (her mother's), dangling from the hand
function mittens(h) {
  const one = (x, y, s) => [
    layer('s1', [flat(blob([[x - 22, y - 30], [x + 22, y - 30], [x + 26, y + 20], [x + 8, y + 44], [x - 16, y + 40], [x - 26, y + 14]], 0.9), RG.mit), flat(ellipsePath(x + s * 26, y + 6, 10, 14), RG.mit)]),
    layer('s2', [flat(rrect(x - 26, y - 40, 52, 22, 10), RG.mitFur)]),
  ];
  return [
    layer('t', [flat(ribbon([[h[0] - 4, h[1] + 4], [h[0] - 26, h[1] + 30]], 5), RG.belt), flat(ribbon([[h[0] + 6, h[1] + 4], [h[0] + 26, h[1] + 34]], 5), RG.belt)]),
    ...one(h[0] - 30, h[1] + 80, -1), ...one(h[0] + 30, h[1] + 88, 1),
  ];
}
export function bodyParts() {
  const upper = (s) => {
    const p = JOINT.shoulder(s), e = JOINT.elbow(s);
    return [layer('p0', [flat(ribbon([p, [p[0] + s * 8, p[1] + 44], e], 40, 30), RG.shirt), flat(ellipsePath(p[0], p[1], 24), RG.shirt), flat(ellipsePath(e[0], e[1], 15.5), RG.shirt)])];
  };
  const fore = (s) => {
    const e = JOINT.elbow(s), h = JOINT.hand(s);
    return [
      piece(ribbon([[e[0], e[1] - 2], [h[0], h[1] - 12]], 22, 20), RG.skin, { f: 'p0' }),
      // sleeve rolled up just below the elbow
      layer('s2', [flat(ribbon([[e[0] - 1, e[1] - 6], [e[0] + s * 2, e[1] + 22]], 34, 32), RG.shirt)]),
      layer('t', [flat(ribbon([[e[0] - 15, e[1] + 12], [e[0] + s * 2, e[1] + 16], [e[0] + 17, e[1] + 12]], 5), RG.shirtDeep)], { op: 0.8 }),
      // a bare fist
      layer('s1', [flat(ellipsePath(h[0], h[1], 18, 19), RG.skin)]),
      layer('t', [flat(ribbon([[h[0] - s * 10, h[1] - 6], [h[0] - s * 4, h[1] + 8]], 3.5), RG.skinDeep)], { op: 0.7 }),
    ];
  };
  const shin = (s) => {
    const k = JOINT.knee(s), a = JOINT.ankle(s);
    return [
      piece(ribbon([[k[0], k[1] - 6], [a[0], 800]], 22, 20), RG.stock, { f: 'p0' }),
      layer('t', [756, 774].map((y) => flat(ribbon([[k[0] - 11, y], [k[0] + 11, y + 1]], 8), RG.stockStripe))),
      // big boots with turned-down cuffs
      layer('s1', [
        flat(rrect(a[0] - 23, 790, 46, 80, 12), RG.boot),
        flat(blob([[a[0] - s * 26, 889], [a[0] - s * 28, 850], [a[0] - s * 6, 834], [a[0] + s * 28, 846], [a[0] + s * 48, 872], [a[0] + s * 40, 890]], 0.85), RG.boot),
      ]),
      layer('s2', [flat(blob([[a[0] - 30, 782], [a[0] + 30, 782], [a[0] + 28, 812], [a[0] + 10, 806], [a[0] - 4, 816], [a[0] - 28, 808]], 0.6), RG.bootPale)]),
      layer('t', [flat(ribbon([[a[0] - s * 22, 886], [a[0] + s * 10, 889], [a[0] + s * 42, 886]], 5), '#1a1718')]),
    ];
  };
  const thigh = (s) => {
    const hp = JOINT.hipJ(s), k = JOINT.knee(s);
    return [
      layer('p0', [flat(ribbon([[hp[0], hp[1] - 20], hp, k], 36, 28), RG.stock), flat(ellipsePath(k[0], k[1] + 2, 14, 13), RG.stock)]),
      layer('t', [704, 722, 740].map((y) => flat(ribbon([[hp[0] + (k[0] - hp[0]) * ((y - 646) / 99) - 15, y], [hp[0] + (k[0] - hp[0]) * ((y - 646) / 99) + 15, y + 1]], 8), RG.stockStripe))),
    ];
  };
  return {
    torso: [
      piece(blob([[286, 424], [314, 424], [317, 474], [283, 474]], 0.4), RG.skin, { f: 'p0' }),
      // ragged skirt, patched
      piece(blob([[238, 600], [362, 600], [386, 660], [398, 712], [376, 702], [360, 720], [336, 706], [312, 724], [288, 706], [264, 722], [242, 704], [220, 716], [202, 700], [214, 660]], 0.55), RG.skirt, { f: 'p2' }),
      layer('t', [flat(rrect(328, 654, 30, 26, 4), RG.patch, { rot: 10, at: [343, 667] })]),
      layer('t', [flat(ribbon([[332, 660], [354, 676]], 2.5), RG.skirtDeep), flat(ribbon([[336, 676], [352, 660]], 2.5), RG.skirtDeep)], { op: 0.9 }),
      // shirt
      piece(blob([[252, 462], [348, 462], [366, 520], [368, 610], [300, 620], [232, 610], [234, 520]], 0.6), RG.shirt, { f: 'p1' }),
      layer('t', [flat(blob([[278, 462], [322, 462], [312, 500], [300, 508], [288, 500]], 0.7), RG.skin)]),
      // shaggy fur vest, open at the front
      layer('s1', [-1, 1].map((s) => flat(blob([[300 + s * 22, 470], [300 + s * 62, 466], [300 + s * 76, 520], [300 + s * 74, 600], [300 + s * 64, 612], [300 + s * 54, 600], [300 + s * 44, 616], [300 + s * 30, 600], [300 + s * 26, 540]], 0.6), RG.vest))),
      layer('t', [-1, 1].flatMap((s) => [[44, 500], [58, 530], [40, 560], [62, 580], [50, 520]].map(([dx, y]) => flat(ribbon([[300 + s * dx, y], [300 + s * (dx + 6), y + 14]], 4, 2), RG.vestDeep))), { op: 0.7 }),
      layer('t', [-1, 1].map((s) => flat(ribbon([[300 + s * 24, 476], [300 + s * 28, 540], [300 + s * 30, 598]], 7, 5), RG.vestPale)), { op: 0.9 }),
      // belt, buckle and the little knife tucked in at an angle
      layer('s2', [flat(ribbon([[228, 600], [300, 608], [372, 600]], 20), RG.belt)]),
      layer('t', [flat(`${rrect(286, 594, 28, 26, 5)} ${rrect(292, 600, 16, 14, 3)}`, RG.buckle, { rule: 'evenodd' })]),
      layer('s1', [flat(rrect(240, 588, 18, 44, 7), RG.sheath, { rot: -24, at: [249, 610] }), flat(rrect(243, 568, 12, 26, 5), RG.handle, { rot: -24, at: [249, 610] })]),
      layer('t', [flat(ellipsePath(249, 566, 7, 5), C.gold, { rot: -24, at: [249, 610] })]),
    ],
    upperBack: upper(-1), foreBack: fore(-1), upperFront: upper(1), foreFront: fore(1),
    thighBack: thigh(-1), shinBack: shin(-1), thighFront: thigh(1), shinFront: shin(1),
    loaf: loaf(JOINT.hand(1)), mittens: mittens(JOINT.hand(1)),
  };
}
// pose: { prop: 'loaf' | 'mittens', top, back: [shoulder, elbow], front: [...], legBack: [hip, knee], legFront: [...] }
export function robberBody(pose = {}) {
  const { prop = null, back = [6, 0], front = [-6, 0], legBack = [0, 0], legFront = [0, 0] } = pose;
  const P = bodyParts();
  const held = prop ? [turn(-(front[0] + front[1]), JOINT.hand(1), P[prop])] : [];
  const arm = (s, [sh, el], up, fo) => turn(sh, JOINT.shoulder(s), [turn(el, JOINT.elbow(s), [...fo, ...(s > 0 ? held : [])]), ...up]);
  const leg = (s, [hp, kn], th, sh) => turn(hp, JOINT.hipJ(s), [turn(kn, JOINT.knee(s), sh), ...th]);
  return {
    back: group('arm-back', arm(-1, back, P.upperBack, P.foreBack), `data-pivot="${JOINT.shoulder(-1)}" data-hand="${JOINT.hand(-1)}"`),
    costume: group('costume', [leg(-1, legBack, P.thighBack, P.shinBack), leg(1, legFront, P.thighFront, P.shinFront), ...P.torso]),
    front: group('arm-front', arm(1, front, P.upperFront, P.foreFront), `data-pivot="${JOINT.shoulder(1)}" data-hand="${JOINT.hand(1)}"`),
  };
}

// ---- the sheet entry ---------------------------------------------------------------
const B = (o) => ({ ...BROW, ...o });
export const character = {
  name: '强盗小姑娘', skeleton: '人形（头、身体、带手肘的两臂、带膝盖的两腿）· 道具：面包、手套', neck: JOINT.neck, headCrop: [40, -20, 530, 530],
  layers({ look = -1, mood = {}, pose = {}, shut = false } = {}) {
    const h = robberHead(look, mood), b = robberBody(pose);
    const head = { svg: svg(600, 900, [group('head', h.head), shut ? group('shut', h.blink) : '']), head: true };
    if (pose.top) return [{ svg: svg(600, 900, [b.costume]) }, head, { svg: svg(600, 900, [b.front, b.back]) }];
    return [{ svg: svg(600, 900, [b.back, b.costume]) }, head, { svg: svg(600, 900, [b.front]) }];
  },
  moods: [
    ['平常（坏笑）', {}],
    ['哈哈大笑', { look: 0, mood: { mouth: 'grin', lid: 0.18, brow: B({ dy: -64, tilt: -6, arch: 8 }) } }],
    ['装凶', { look: 1, mood: { mouth: 'grin', look: [0.6, 0], brow: B({ dy: -48, tilt: 13, arch: 1 }) } }],
    ['惊讶', { look: 0, mood: { mouth: 'o', look: [0, -0.2], brow: B({ dy: -70, tilt: -6, arch: 9 }) } }],
    ['得意', { look: 1, mood: { mouth: 'smirk', lid: 0.36, look: [0.8, -0.2], brow: B({ dy: -64, tilt: 6, arch: 6 }) } }],
    ['心软了', { look: -1, mood: { mouth: 'smile', look: [-0.6, 0.5], cheek: { dx: 118, dy: 52, r: 30, color: C.blush, op: 0.95 }, brow: B({ dy: -56, tilt: -12, arch: 1 }) } }],
  ],
  poses: [
    ['叉腰', { look: 1, mood: { mouth: 'smirk', lid: 0.24 }, pose: { front: [-40, 92], back: [40, -92], legFront: [-10, 0], legBack: [8, 0] }, tilt: 6 }],
    ['挥拳欢呼', { look: 0, mood: { mouth: 'grin', brow: B({ dy: -64, tilt: -6, arch: 8 }) }, pose: { front: [-140, -14], back: [20, 0], legFront: [-14, 10] }, tilt: -4 }],
    ['分你面包', { look: 1, mood: { mouth: 'grin', look: [0.8, 0.1] }, pose: { prop: 'loaf', front: [-64, -14], back: [40, -92] }, tilt: 8 }],
    ['送出手套', { look: 1, mood: { mouth: 'smile', look: [0.8, 0.4], cheek: { dx: 118, dy: 52, r: 30, color: C.blush, op: 0.95 } }, pose: { prop: 'mittens', front: [-72, -6], back: [12, 0] }, tilt: 10 }],
    ['大步走', { look: 1, mood: { mouth: 'smirk' }, pose: { back: [30, 12], front: [-34, -16], legBack: [22, 20], legFront: [-28, 8] }, tilt: 2 }],
  ],
  palette: [['肤色', RG.skin], ['乱发黑', RG.hair], ['头巾芥末', RG.rag], ['铁锈红衬衫', RG.shirt], ['毛皮背心', RG.vest], ['皮带', RG.belt], ['紫裙', RG.skirt], ['条纹袜', RG.stockStripe], ['大黑靴', RG.boot], ['金耳环', RG.hoop]],
};

// ---- the rig ------------------------------------------------------------------------
// Resting face: defaults: { mouth: 'smirk' }.
// Extra parts beyond the unified names:
//   lidsHalf     sly half-shut lids (show: 'eyes', when: 'half')
//   mouth-smirk  her cheeky resting smile (show: 'mouth')
//   loaf         a round loaf in the front hand (show: 'prop', when: 'loaf', upright)
//   mittens      her mother's big mittens dangling from the front hand (show: 'prop', when: 'mittens', upright)
export function rig() {
  const P = bodyParts();
  const { cx, cy, gap, eye, pupil } = FACE;
  const one = (body) => svg(600, 900, body);
  const eyes = [-1, 1].map((s) => [cx + s * gap, cy, s]);
  const brow = (s) => { const ex = cx + s * gap, y = cy + BROW.dy, l = BROW.len * 0.55; return flat(ribbon([[ex - s * l, y + BROW.tilt], [ex, y - BROW.arch], [ex + s * l, y - BROW.tilt * 0.6]], BROW.w, BROW.w * 0.55), BROW.color); };
  const my = cy + 62;
  const mouths = {
    smile: flat(`M ${cx - 17} ${my - 4} Q ${cx} ${my + 16} ${cx + 17} ${my - 4} Q ${cx} ${my + 4} ${cx - 17} ${my - 4} Z`, C.lip),
    grin: flat(`M ${cx - 26} ${my - 8} Q ${cx} ${my + 30} ${cx + 26} ${my - 8} Q ${cx} ${my - 1} ${cx - 26} ${my - 8} Z`, C.lip) + flat(`M ${cx - 20} ${my - 4} Q ${cx} ${my + 2} ${cx + 20} ${my - 4} Q ${cx} ${my + 9} ${cx - 20} ${my - 4} Z`, '#fff'),
    o: flat(ellipsePath(cx, my + 2, 9, 12), C.lip),
    frown: flat(`M ${cx - 16} ${my + 6} Q ${cx} ${my - 10} ${cx + 16} ${my + 6} Q ${cx} ${my - 2} ${cx - 16} ${my + 6} Z`, C.lip),
    smirk: flat(`M ${cx - 16} ${my + 3} Q ${cx + 2} ${my + 9} ${cx + 19} ${my - 7} Q ${cx + 3} ${my + 1} ${cx - 16} ${my + 3} Z`, C.lip),
  };
  const halfLid = (lid) => layer('t', eyes.map(([ex, ey]) => {
    const y = ey - eye[1] + 2 * eye[1] * lid;
    return flat(`M ${ex - eye[0] - 3} ${y} Q ${ex} ${y + eye[1] * 0.28} ${ex + eye[0] + 3} ${y} L ${ex + eye[0] + 3} ${ey - eye[1] - 3} Q ${ex} ${ey - eye[1] - 9} ${ex - eye[0] - 3} ${ey - eye[1] - 3} Z`, RG.skin);
  }));
  const h = robberHead(0, { mouth: 'none', brow: null, pupil: 0.001 });
  const parts = [
    { id: 'foreBack', parent: 'upperBack', pivot: JOINT.elbow(-1), body: P.foreBack },
    { id: 'upperBack', parent: 'torso', pivot: JOINT.shoulder(-1), body: P.upperBack },
    { id: 'shinBack', parent: 'thighBack', pivot: JOINT.knee(-1), body: P.shinBack },
    { id: 'thighBack', parent: 'torso', pivot: JOINT.hipJ(-1), body: P.thighBack },
    { id: 'shinFront', parent: 'thighFront', pivot: JOINT.knee(1), body: P.shinFront },
    { id: 'thighFront', parent: 'torso', pivot: JOINT.hipJ(1), body: P.thighFront },
    { id: 'torso', parent: null, pivot: JOINT.hip, body: P.torso },
    { id: 'head', parent: 'torso', pivot: JOINT.neck, body: h.head },
    { id: 'pupils', parent: 'head', pivot: [cx, cy], slide: [eye[0] - pupil - 1, eye[1] - pupil - 1],
      body: eyes.map(([ex, ey]) => flat(ellipsePath(ex, ey, pupil, pupil * 1.06), RG.iris) + flat(ellipsePath(ex - pupil * 0.34, ey - pupil * 0.38, pupil * 0.3), '#fff', { op: 0.92 })) },
    { id: 'lidsHalf', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'half', body: [halfLid(0.36)] },
    { id: 'lids', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'shut', body: [h.blink] },
    { id: 'browL', parent: 'head', pivot: [cx - gap, cy + BROW.dy], body: [layer('t', [brow(-1)])] },
    { id: 'browR', parent: 'head', pivot: [cx + gap, cy + BROW.dy], body: [layer('t', [brow(1)])] },
    ...Object.entries(mouths).map(([name, body]) => ({ id: `mouth-${name}`, parent: 'head', pivot: [cx, my], show: 'mouth', when: name, body: [body] })),
    { id: 'foreFront', parent: 'upperFront', pivot: JOINT.elbow(1), body: P.foreFront },
    { id: 'loaf', parent: 'foreFront', pivot: JOINT.hand(1), show: 'prop', when: 'loaf', upright: true, body: P.loaf },
    { id: 'mittens', parent: 'foreFront', pivot: JOINT.hand(1), show: 'prop', when: 'mittens', upright: true, body: P.mittens },
    { id: 'upperFront', parent: 'torso', pivot: JOINT.shoulder(1), body: P.upperFront },
  ];
  return { name: 'robber-girl', size: [600, 900], root: 'torso', defaults: { mouth: 'smirk' }, feet: [300, 890], parts: parts.map((p) => ({ ...p, svg: one(p.body), body: undefined })) };
}
