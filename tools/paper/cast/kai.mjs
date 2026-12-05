// Kai (加伊) of The Snow Queen, Gerda's friend. Same family as the mermaid and the prince (head half
// the height, wide face, big low-set eyes far apart); his own look: a long blue knitted stocking cap
// whose striped tail flops to one side and ends in a cream pompom, dark chestnut tufts under the
// ribbed cuff, a red-and-cream striped scarf with a hanging fringed end, a toffee-brown jumper with
// a cream Nordic band, navy trousers and brown boots with felt cuffs, blue mittens.
// When the troll-mirror splinter is in his eye he turns cold: rig({ variant: 'cold' }) — pale icy
// skin, no warm blush, grey-blue eyes, stern brows, a glint of the splinter, and a resting face of
// half-shut bored eyes and a flat mouth (defaults: { eyes: 'half', mouth: 'flat' }).
// Skeleton "humanoid", the same part names and joints as prince.mjs, the universe's longer arms.
import { C, blob, rrect, ellipsePath, piece, flat, layer, ribbon, group, svg } from '../kit.mjs';
import { face } from '../cast.mjs';

export const KA = {
  skin: C.skin, iris: '#4a3326', hair: '#6e4329', hairDeep: '#48291a',
  cap: '#3f63a0', capDeep: '#2d4b7e', stripe: C.cream, pom: C.cream, pomDeep: '#dccbb0',
  scarf: '#cc4636', scarfDeep: '#9e2e24', jumper: '#b07848', jumperDeep: '#8a5a32', band: C.cream,
  trousers: '#3f4a66', trousersDeep: '#2c3550', boot: C.wood, bootDeep: C.woodDeep, felt: C.cream,
  mitten: '#4f74b0', mittenDeep: '#36568c', snow: '#fbfaf6', snowShade: '#c9d8e6',
  // the cold Kai
  coldSkin: '#eee8e7', coldCheek: '#a9c2dc', coldIris: '#5b7590', splinter: '#e8f6ff', splinterGlow: '#8fd0f0',
};
const turn = (deg, at, body) => `<g${deg ? ` transform="rotate(${deg} ${at[0]} ${at[1]})"` : ''}>${Array.isArray(body) ? body.join('') : body}</g>`;
const tone = (cold) => ({ skin: cold ? KA.coldSkin : KA.skin, iris: cold ? KA.coldIris : KA.iris });

// ---- head ---------------------------------------------------------------------------
const FACE = { cx: 300, cy: 324, gap: 84, eye: [34, 38], pupil: 24 };
const BROW = { dy: -56, len: 28, tilt: -2, w: 7.5, color: KA.hairDeep, arch: 4 };
const COLD_BROW = { dy: -48, len: 30, tilt: 8, w: 8, color: KA.hairDeep, arch: 1 };
// the glint of the troll-mirror splinter, in his left eye (picture right)
function splinter() {
  const x = FACE.cx + FACE.gap + 14, y = FACE.cy - 16;
  return [
    layer('t', [flat(ellipsePath(x, y, 14), KA.splinterGlow)], { op: 0.45 }),
    layer('t', [flat(`M ${x} ${y - 13} L ${x + 4} ${y - 2} L ${x + 12} ${y} L ${x + 4} ${y + 3} L ${x} ${y + 13} L ${x - 4} ${y + 3} L ${x - 12} ${y} L ${x - 4} ${y - 2} Z`, KA.splinter)]),
  ];
}
// a cream stripe across the cap's tail: centre, direction along the tail, tail width there, band thickness
const band = (p, d, w, t) => { const l = Math.hypot(d[0], d[1]), n = [-d[1] / l, d[0] / l]; return flat(ribbon([[p[0] - n[0] * w / 2, p[1] - n[1] * w / 2], [p[0] + n[0] * w / 2, p[1] + n[1] * w / 2]], t), KA.stripe); };
export function kaiHead(look = -1, mood = {}, cold = false) {
  const T = tone(cold);
  const f = face({ ...FACE, look: [look * 0.7, 0.08], iris: T.iris, skin: T.skin, lidColor: T.skin, nose: false, mouth: 'smile', my: 62,
    brow: cold ? COLD_BROW : BROW, cheek: cold ? { dx: 118, dy: 52, r: 24, color: KA.coldCheek, op: 0.4 } : { dx: 118, dy: 52, r: 26, color: C.blush, op: 0.7 }, ...mood });
  const head = [
    // short hair behind, ears showing
    piece(blob([[300, 90], [394, 100], [458, 150], [486, 236], [480, 300], [300, 280], [120, 300], [114, 236], [142, 150], [206, 100]]), KA.hair, { f: 'p0' }),
    layer('s1', [flat(ellipsePath(132, 344, 22, 27), T.skin), flat(ellipsePath(468, 344, 22, 27), T.skin)]),
    layer('t', [flat(ellipsePath(127, 346, 9, 13), cold ? '#c9c3cc' : C.skinDeep), flat(ellipsePath(473, 346, 9, 13), cold ? '#c9c3cc' : C.skinDeep)], { op: 0.55 }),
    piece(blob([[300, 150], [390, 160], [452, 214], [474, 302], [460, 374], [410, 422], [300, 438], [190, 422], [140, 374], [126, 302], [148, 214], [210, 160]]), T.skin, { f: 'p1' }),
    // tufty fringe and side bits poking out from under the cap
    piece(blob([[134, 300], [132, 214], [200, 190], [300, 184], [400, 190], [468, 214], [466, 300], [450, 262], [436, 244], [420, 266], [400, 238], [372, 258], [348, 230], [322, 262], [296, 232], [266, 258], [240, 232], [214, 262], [188, 240], [166, 266], [150, 250]], 0.55), KA.hair, { f: 'p2' }),
    layer('t', [flat(ribbon([[250, 206], [242, 232]], 5, 2), KA.hairDeep), flat(ribbon([[352, 206], [360, 230]], 5, 2), KA.hairDeep)], { op: 0.6 }),
    // the stocking cap: tail flopping to the right with a pompom, then the dome and the cuff
    layer('p3', [flat(ribbon([[330, 100], [420, 56], [490, 76], [528, 136], [530, 214]], 96, 30), KA.cap)]),
    layer('t', [band([462, 64], [1, 0.12], 70, 16), band([516, 112], [0.62, 1], 52, 14), band([530, 178], [0.05, 1], 38, 12)]),
    piece(blob([[300, 70], [396, 80], [462, 126], [490, 194], [484, 214], [300, 200], [116, 214], [110, 194], [138, 126], [204, 80]]), KA.cap, { f: 'p1' }),
    layer('t', [flat(ribbon([[128, 162], [210, 142], [300, 136], [390, 142], [472, 162]], 15), KA.stripe), flat(ribbon([[156, 124], [226, 104], [300, 98], [374, 104], [444, 124]], 13), KA.stripe)]),
    layer('s2', [flat(rrect(102, 172, 396, 48, 22), KA.cap)]),
    layer('t', Array.from({ length: 19 }, (_, i) => flat(ribbon([[118 + i * 20.5, 178], [118 + i * 20.5, 214]], 5, 5), KA.capDeep)), { op: 0.7 }),
    layer('s1', [flat(blob(Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * Math.PI * 2, r = i % 2 ? 30 : 34; return [528 + Math.cos(a) * r, 240 + Math.sin(a) * r]; }), 1), KA.pom)]),
    layer('t', [flat(ribbon([[514, 236], [526, 246]], 4), KA.pomDeep), flat(ribbon([[534, 226], [544, 236]], 4), KA.pomDeep), flat(ribbon([[524, 258], [538, 254]], 4), KA.pomDeep)], { op: 0.8 }),
    ...f.open,
    ...(cold ? splinter() : []),
  ];
  return { head, blink: f.blink };
}

// ---- body ---------------------------------------------------------------------------
export const JOINT = {
  neck: [300, 450], hip: [300, 640],
  shoulder: (s) => [300 + s * 54, 484], elbow: (s) => [300 + s * 72, 574], hand: (s) => [300 + s * 84, 664],
  hipJ: (s) => [300 + s * 25, 646], knee: (s) => [300 + s * 26, 745], ankle: (s) => [300 + s * 27, 845],
};
// a snowball held in the front hand (drawn upright, sitting on the mitten)
function snowball(h) {
  const x = h[0] + 4, y = h[1] - 26;
  return [
    layer('s1', [flat(blob([[x - 26, y + 2], [x - 18, y - 20], [x + 2, y - 28], [x + 22, y - 18], [x + 28, y + 2], [x + 16, y + 22], [x - 4, y + 26], [x - 20, y + 18]], 0.9), KA.snow)]),
    layer('t', [flat(ribbon([[x - 18, y + 12], [x, y + 20], [x + 18, y + 10]], 6, 3), KA.snowShade), flat(ellipsePath(x - 8, y - 12, 6, 4), '#fff')], { op: 0.8 }),
  ];
}
export function bodyParts({ cold = false } = {}) {
  const T = tone(cold);
  const upper = (s) => {
    const p = JOINT.shoulder(s), e = JOINT.elbow(s);
    return [layer('p0', [flat(ribbon([p, [p[0] + s * 8, p[1] + 44], e], 40, 28), KA.jumper), flat(ellipsePath(p[0], p[1], 24), KA.jumper), flat(ellipsePath(e[0], e[1], 14.5), KA.jumper)])];
  };
  const fore = (s) => {
    const e = JOINT.elbow(s), h = JOINT.hand(s);
    return [
      piece(ribbon([[e[0], e[1] - 2], [h[0], h[1] - 22]], 28, 26), KA.jumper, { f: 'p0' }),
      layer('s1', [flat(ellipsePath(h[0], h[1] + 2, 18, 20), KA.mitten), flat(ellipsePath(h[0] - s * 15, h[1] - 4, 8, 10), KA.mitten)]),
      layer('s2', [flat(rrect(h[0] - 17, h[1] - 30, 34, 16, 7), KA.jumperDeep)]),
      layer('t', [-8, 0, 8].map((dx) => flat(ribbon([[h[0] + dx, h[1] - 28], [h[0] + dx, h[1] - 16]], 2.5), KA.jumper)), { op: 0.8 }),
    ];
  };
  const shin = (s) => {
    const k = JOINT.knee(s), a = JOINT.ankle(s);
    return [
      piece(ribbon([[k[0], k[1] - 6], [a[0], 812]], 26, 24), KA.trousers, { f: 'p0' }),
      // boot with a felt cuff, toe turned outwards
      layer('s1', [
        flat(rrect(a[0] - 21, 798, 42, 70, 12), KA.boot),
        flat(blob([[a[0] - s * 24, 889], [a[0] - s * 26, 852], [a[0] - s * 4, 836], [a[0] + s * 26, 846], [a[0] + s * 44, 872], [a[0] + s * 36, 890]], 0.85), KA.boot),
      ]),
      layer('s2', [flat(blob([[a[0] - 26, 790], [a[0] - 12, 782], [a[0], 790], [a[0] + 12, 782], [a[0] + 26, 790], [a[0] + 24, 812], [a[0] - 24, 812]], 0.7), KA.felt)]),
      layer('t', [flat(ribbon([[a[0] - s * 20, 886], [a[0] + s * 10, 889], [a[0] + s * 38, 886]], 5), KA.bootDeep)]),
    ];
  };
  const thigh = (s) => {
    const hp = JOINT.hipJ(s), k = JOINT.knee(s);
    return [layer('p0', [flat(ribbon([[hp[0], hp[1] - 20], hp, k], 40, 32), KA.trousers), flat(ellipsePath(k[0], k[1] + 2, 16.5, 15), KA.trousers)])];
  };
  // little Nordic pattern for the chest band: zigzag of diamonds
  const diamonds = [232, 256, 280, 304, 328, 352].map((x, i) => flat(`M ${x + 6} ${552} l 9 10 l -9 10 l -9 -10 Z`, i % 2 ? KA.scarf : KA.cap));
  return {
    torso: [
      piece(blob([[286, 424], [314, 424], [317, 474], [283, 474]], 0.4), T.skin, { f: 'p0' }),
      // the jumper with a ribbed hem
      piece(blob([[252, 462], [348, 462], [368, 520], [376, 620], [384, 676], [300, 688], [216, 676], [224, 620], [232, 520]], 0.6), KA.jumper, { f: 'p1' }),
      layer('s2', [flat(ribbon([[216, 668], [258, 678], [300, 682], [342, 678], [384, 668]], 26), KA.jumperDeep)]),
      layer('t', Array.from({ length: 12 }, (_, i) => flat(ribbon([[226 + i * 13.5, 664], [226 + i * 13.5, 686]], 3), KA.jumper)), { op: 0.6 }),
      // the cream Nordic band
      layer('s2', [flat(ribbon([[232, 562], [300, 566], [368, 562]], 34), KA.band)]),
      layer('t', diamonds),
      // scarf: wrapped round the neck, one striped end hanging with a fringe
      layer('s1', [flat(ribbon([[338, 492], [348, 560], [352, 618]], 40, 36), KA.scarf)]),
      layer('t', [[528, 14], [576, 14]].map(([y, w]) => flat(ribbon([[332, y], [370, y + 2]], w), KA.stripe))),
      layer('t', [-14, -6, 2, 10, 18].map((dx) => flat(ribbon([[352 + dx, 634], [353 + dx, 654]], 4, 3), KA.scarf))),
      layer('p2', [flat(blob([[300, 470], [250, 454], [222, 470], [228, 500], [262, 512], [300, 508], [338, 512], [372, 500], [378, 470], [350, 454]], 0.85), KA.scarf)]),
      layer('t', [flat(ribbon([[230, 480], [300, 494], [370, 480]], 12), KA.stripe), flat(ribbon([[246, 502], [300, 510], [354, 502]], 4), KA.scarfDeep)], { op: 0.95 }),
    ],
    upperBack: upper(-1), foreBack: fore(-1), upperFront: upper(1), foreFront: fore(1),
    thighBack: thigh(-1), shinBack: shin(-1), thighFront: thigh(1), shinFront: shin(1),
    snowball: snowball(JOINT.hand(1)),
  };
}
// pose: { prop: 'snowball', top, back: [shoulder, elbow], front: [...], legBack: [hip, knee], legFront: [...] }
export function kaiBody(pose = {}, cold = false) {
  const { prop = null, back = [6, 0], front = [-6, 0], legBack = [0, 0], legFront = [0, 0] } = pose;
  const P = bodyParts({ cold });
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
const CB = (o) => ({ ...COLD_BROW, ...o });
// the flat bored mouth of the cold Kai (face() has no such mouth: drawn here)
const flatMouth = (my = 62) => { const { cx, cy } = FACE, y = cy + my; return layer('t', [flat(ribbon([[cx - 16, y + 1], [cx, y + 2], [cx + 16, y + 5]], 5, 4), C.lip)]); };
export const character = {
  name: '加伊', skeleton: '人形（头、身体、带手肘的两臂、带膝盖的两腿）· 两种：暖 / 冷（镜子碎片）· 道具：雪球', neck: JOINT.neck, headCrop: [50, -10, 520, 510],
  layers({ look = -1, mood = {}, pose = {}, shut = false, cold = false } = {}) {
    const { flatMouth: fm = false, ...m } = mood;
    const h = kaiHead(look, fm ? { ...m, mouth: 'none' } : m, cold), b = kaiBody(pose, cold);
    const head = { svg: svg(600, 900, [group('head', [...h.head, fm ? flatMouth() : '']), shut ? group('shut', h.blink) : '']), head: true };
    if (pose.top) return [{ svg: svg(600, 900, [b.costume]) }, head, { svg: svg(600, 900, [b.front, b.back]) }];
    return [{ svg: svg(600, 900, [b.back, b.costume]) }, head, { svg: svg(600, 900, [b.front]) }];
  },
  moods: [
    ['平常', {}],
    ['开心', { mood: { mouth: 'grin', brow: B({ dy: -60, tilt: -6, arch: 7 }) } }],
    ['惊讶', { look: 0, mood: { mouth: 'o', look: [0, -0.2], brow: B({ dy: -68, tilt: -7, arch: 8 }) } }],
    ['眼里进了碎片', { look: 0, mood: { mouth: 'frown', lid: 0.2, look: [0, 0.2], brow: B({ dy: -52, tilt: -12, arch: 0 }) }, cold: true }],
    ['冷漠', { cold: true, look: 1, mood: { flatMouth: true, lid: 0.46, look: [0.6, 0.4] } }],
    ['嫌弃', { cold: true, look: -1, mood: { mouth: 'smirk', lid: 0.5, look: [-0.9, 0.2], brow: CB({ tilt: 10, dy: -50 }) } }],
  ],
  poses: [
    ['挥手', { look: 1, mood: { mouth: 'grin' }, pose: { front: [-106, -40] }, tilt: 6 }],
    ['扔雪球', { look: 1, mood: { mouth: 'grin', look: [0.8, -0.2], brow: B({ dy: -60, tilt: -6, arch: 7 }) }, pose: { prop: 'snowball', front: [-108, -26], back: [30, 10], legFront: [-16, 4], legBack: [8, 0] }, tilt: -4 }],
    ['抱臂不理人', { cold: true, look: -1, mood: { flatMouth: true, lid: 0.5, look: [-0.8, 0.3] }, pose: { top: true, front: [-18, 122], back: [18, -122] }, tilt: -8 }],
    ['冷冷地指', { cold: true, look: 1, mood: { mouth: 'smirk', lid: 0.44, look: [0.9, 0.2] }, pose: { front: [-78, -6], back: [8, 0] }, tilt: 5 }],
    ['走路', { look: 1, pose: { back: [24, 10], front: [-28, -14], legBack: [16, 18], legFront: [-22, 6] }, tilt: 3 }],
  ],
  palette: [['肤色', KA.skin], ['冷肤色', KA.coldSkin], ['栗色头发', KA.hair], ['蓝毛线帽', KA.cap], ['红围巾', KA.scarf], ['太妃毛衣', KA.jumper], ['花纹米白', KA.band], ['藏青裤', KA.trousers], ['蓝手套', KA.mitten], ['靴子棕', KA.boot]],
};

// ---- the rig ------------------------------------------------------------------------
// rig({ variant: 'warm' | 'cold' }) — same ids and pivots; swap when the splinter strikes.
// The cold rig sets defaults: { eyes: 'half', mouth: 'flat' } and has the splinter glint on the head.
// Extra parts beyond the unified names:
//   lidsHalf     half-shut bored lids (show: 'eyes', when: 'half'), both variants
//   mouth-flat   a flat, bored mouth (show: 'mouth'); mouth-smirk a sneer; both variants
//   snowball     a snowball on the front mitten (show: 'prop', when: 'snowball', upright)
export function rig({ variant = 'warm' } = {}) {
  const cold = variant === 'cold';
  const T = tone(cold);
  const P = bodyParts({ cold });
  const { cx, cy, gap, eye, pupil } = FACE;
  const one = (body) => svg(600, 900, body);
  const eyes = [-1, 1].map((s) => [cx + s * gap, cy, s]);
  const BR = cold ? COLD_BROW : BROW;
  const brow = (s) => { const ex = cx + s * gap, y = cy + BR.dy, l = BR.len * 0.55; return flat(ribbon([[ex - s * l, y + BR.tilt], [ex, y - BR.arch], [ex + s * l, y - BR.tilt * 0.6]], BR.w, BR.w * 0.55), BR.color); };
  const my = cy + 62;
  const mouths = {
    smile: flat(`M ${cx - 17} ${my - 4} Q ${cx} ${my + 16} ${cx + 17} ${my - 4} Q ${cx} ${my + 4} ${cx - 17} ${my - 4} Z`, C.lip),
    grin: flat(`M ${cx - 26} ${my - 8} Q ${cx} ${my + 30} ${cx + 26} ${my - 8} Q ${cx} ${my - 1} ${cx - 26} ${my - 8} Z`, C.lip) + flat(`M ${cx - 20} ${my - 4} Q ${cx} ${my + 2} ${cx + 20} ${my - 4} Q ${cx} ${my + 9} ${cx - 20} ${my - 4} Z`, '#fff'),
    o: flat(ellipsePath(cx, my + 2, 9, 12), C.lip),
    frown: flat(`M ${cx - 16} ${my + 6} Q ${cx} ${my - 10} ${cx + 16} ${my + 6} Q ${cx} ${my - 2} ${cx - 16} ${my + 6} Z`, C.lip),
    smirk: flat(`M ${cx - 16} ${my + 3} Q ${cx + 2} ${my + 9} ${cx + 19} ${my - 7} Q ${cx + 3} ${my + 1} ${cx - 16} ${my + 3} Z`, C.lip),
    flat: flat(ribbon([[cx - 16, my + 1], [cx, my + 2], [cx + 16, my + 5]], 5, 4), C.lip),
  };
  const halfLid = (lid) => layer('t', eyes.map(([ex, ey]) => {
    const y = ey - eye[1] + 2 * eye[1] * lid;
    return flat(`M ${ex - eye[0] - 3} ${y} Q ${ex} ${y + eye[1] * 0.28} ${ex + eye[0] + 3} ${y} L ${ex + eye[0] + 3} ${ey - eye[1] - 3} Q ${ex} ${ey - eye[1] - 9} ${ex - eye[0] - 3} ${ey - eye[1] - 3} Z`, T.skin);
  }));
  const h = kaiHead(0, { mouth: 'none', brow: null, pupil: 0.001 }, false); // the head without the moving features
  const hc = cold ? kaiHead(0, { mouth: 'none', brow: null, pupil: 0.001 }, true) : h;
  const parts = [
    { id: 'foreBack', parent: 'upperBack', pivot: JOINT.elbow(-1), body: P.foreBack },
    { id: 'upperBack', parent: 'torso', pivot: JOINT.shoulder(-1), body: P.upperBack },
    { id: 'shinBack', parent: 'thighBack', pivot: JOINT.knee(-1), body: P.shinBack },
    { id: 'thighBack', parent: 'torso', pivot: JOINT.hipJ(-1), body: P.thighBack },
    { id: 'shinFront', parent: 'thighFront', pivot: JOINT.knee(1), body: P.shinFront },
    { id: 'thighFront', parent: 'torso', pivot: JOINT.hipJ(1), body: P.thighFront },
    { id: 'torso', parent: null, pivot: JOINT.hip, body: P.torso },
    // the splinter glint is drawn on the head of the cold variant; put it over the pupils
    { id: 'head', parent: 'torso', pivot: JOINT.neck, body: cold ? hc.head.slice(0, -2) : h.head },
    { id: 'pupils', parent: 'head', pivot: [cx, cy], slide: [eye[0] - pupil - 1, eye[1] - pupil - 1],
      body: eyes.map(([ex, ey]) => flat(ellipsePath(ex, ey, pupil, pupil * 1.06), T.iris) + flat(ellipsePath(ex - pupil * 0.34, ey - pupil * 0.38, pupil * 0.3), '#fff', { op: 0.92 })) },
    ...(cold ? [{ id: 'splinter', parent: 'head', pivot: [cx + gap, cy], body: splinter() }] : []),
    { id: 'lidsHalf', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'half', body: [halfLid(0.42)] },
    { id: 'lids', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'shut', body: [cold ? hc.blink : h.blink] },
    { id: 'browL', parent: 'head', pivot: [cx - gap, cy + BR.dy], body: [layer('t', [brow(-1)])] },
    { id: 'browR', parent: 'head', pivot: [cx + gap, cy + BR.dy], body: [layer('t', [brow(1)])] },
    ...Object.entries(mouths).map(([name, body]) => ({ id: `mouth-${name}`, parent: 'head', pivot: [cx, my], show: 'mouth', when: name, body: [body] })),
    { id: 'foreFront', parent: 'upperFront', pivot: JOINT.elbow(1), body: P.foreFront },
    { id: 'snowball', parent: 'foreFront', pivot: JOINT.hand(1), show: 'prop', when: 'snowball', upright: true, body: P.snowball },
    { id: 'upperFront', parent: 'torso', pivot: JOINT.shoulder(1), body: P.upperFront },
  ];
  return { name: 'kai', variant, size: [600, 900], root: 'torso', feet: [300, 890], ...(cold ? { defaults: { eyes: 'half', mouth: 'flat' } } : {}),
    parts: parts.map((p) => ({ ...p, svg: one(p.body), body: undefined })) };
}
