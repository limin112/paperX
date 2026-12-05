// Gerda (格尔达) of The Snow Queen. Same family as the mermaid and the prince (head half the height,
// wide face, big low-set eyes far apart); her own look for the long winter journey: a small berry-red
// knitted cap with a cream patterned band, small ear flaps, cream yarn ties and pompoms, golden hair
// with a soft fringe and ends that flip outwards, a moss-green winter coat with cream fur at the
// collar, cuffs and hem, wooden toggles, mustard mittens, white stockings and — her signature —
// shiny RED SHOES with a strap. (Not a red hood: that is Red Riding Hood / the match girl.)
// Skeleton "humanoid", the same part names and joints as prince.mjs, the universe's longer arms.
// Two outfits share one skeleton: 'shoes' (default) and 'socks' (after she gives the shoes to the river).
import { C, blob, rrect, ellipsePath, piece, flat, layer, ribbon, group, svg } from '../kit.mjs';
import { face } from '../cast.mjs';

export const GE = {
  skin: C.skin, iris: '#3d3a5c', hair: '#e8b24a', hairDeep: '#b97f2c', brow: '#a8702a',
  cap: '#c2344a', capDeep: '#8f2235', capBand: C.cream, pom: C.cream, pomDeep: '#dccbb0',
  coat: '#738f4f', coatDeep: '#536d38', fur: C.white, furDeep: '#e2d8c6', toggle: C.wood,
  mitten: C.mustard, mittenDeep: '#c28a1e', stocking: '#f6f1e8', stockingDeep: '#ddd3c3',
  shoe: '#d8322b', shoeDeep: '#9c1f1a', shoeShine: '#ff8d7a', buckle: C.goldPale,
  rose: '#d9435a', roseDeep: '#a82640', leaf: C.moss, tear: '#a9d4ec',
};
const turn = (deg, at, body) => `<g${deg ? ` transform="rotate(${deg} ${at[0]} ${at[1]})"` : ''}>${Array.isArray(body) ? body.join('') : body}</g>`;

// ---- head ---------------------------------------------------------------------------
const FACE = { cx: 300, cy: 324, gap: 84, eye: [34, 38], pupil: 24 };
const BROW = { dy: -56, len: 26, tilt: -2, w: 6.5, color: GE.brow, arch: 4 };
// tears under both eyes (a mood, and the rig part 'tears')
function tears() {
  const { cx, cy, gap } = FACE;
  return [layer('t', [-1, 1].map((s) => flat(blob([[cx + s * (gap - 8), cy + 34], [cx + s * (gap - 2), cy + 52], [cx + s * (gap - 6), cy + 84], [cx + s * (gap - 18), cy + 86], [cx + s * (gap - 20), cy + 56]], 0.9), GE.tear)), { op: 0.9 })];
}
export function gerdaHead(look = -1, mood = {}) {
  const { tears: crying = false, ...m } = mood;
  const f = face({ ...FACE, look: [look * 0.7, 0.08], iris: GE.iris, skin: GE.skin, lidColor: GE.skin, nose: false, mouth: 'smile', my: 62,
    brow: BROW, cheek: { dx: 118, dy: 52, r: 28, color: C.blush, op: 0.8 }, ...m });
  const flap = (s) => blob([[300 + s * 138, 160], [300 + s * 178, 166], [300 + s * 182, 214], [300 + s * 168, 254], [300 + s * 150, 252], [300 + s * 140, 210]], 0.9);
  const head = [
    // golden bob behind the face, the ends flip outwards under the ear flaps
    piece(blob([[300, 70], [396, 80], [470, 130], [510, 220], [520, 320], [512, 388], [540, 430], [508, 462], [462, 444], [420, 426], [300, 432], [180, 426], [138, 444], [92, 462], [60, 430], [88, 388], [80, 320], [90, 220], [130, 130], [204, 80]]), GE.hair, { f: 'p0' }),
    layer('t', [flat(ribbon([[490, 300], [500, 360], [516, 420]], 6, 3), GE.hairDeep), flat(ribbon([[110, 300], [100, 360], [84, 420]], 6, 3), GE.hairDeep)], { op: 0.7 }),
    piece(blob([[300, 150], [390, 160], [452, 214], [474, 302], [460, 374], [410, 422], [300, 438], [190, 422], [140, 374], [126, 302], [148, 214], [210, 160]]), GE.skin, { f: 'p1' }),
    // soft curly fringe
    piece(blob([[146, 262], [140, 206], [200, 176], [300, 168], [400, 176], [460, 206], [454, 262], [432, 244], [406, 260], [378, 238], [346, 256], [318, 234], [290, 256], [260, 236], [230, 256], [204, 238], [176, 260]], 0.9), GE.hair, { f: 'p2' }),
    layer('t', [flat(ribbon([[214, 196], [236, 226]], 5, 3), GE.hairDeep), flat(ribbon([[300, 190], [304, 226]], 5, 3), GE.hairDeep), flat(ribbon([[386, 196], [366, 226]], 5, 3), GE.hairDeep)], { op: 0.55 }),
    // a small berry-red knitted cap sitting on top of the hair: ribbed dome, cream patterned band,
    // small ear flaps with cream yarn ties, a cream pompom
    piece(blob([[300, 72], [388, 82], [446, 116], [472, 160], [300, 150], [128, 160], [154, 116], [212, 82]]), GE.cap, { f: 'p3' }),
    layer('t', [150, 190, 230, 270, 310, 350, 390, 430].map((x) => flat(ribbon([[300 + (x - 300) * 0.55, 92], [300 + (x - 300) * 1.02, 150]], 4, 3), GE.capDeep)), { op: 0.7 }),
    layer('p0', [flat(flap(-1), GE.cap), flat(flap(1), GE.cap)]),
    layer('t', [-1, 1].map((s) => flat(ribbon([[300 + s * 144, 180], [300 + s * 170, 182], [300 + s * 172, 220], [300 + s * 160, 244]], 6, 4), GE.capBand)), { op: 0.9 }),
    layer('s1', [flat(ribbon([[124, 166], [210, 146], [300, 140], [390, 146], [476, 166]], 32), GE.capBand)]),
    layer('t', [140, 172, 204, 236, 268, 300, 332, 364, 396, 428, 460].map((x, i) => { const y = 162 - Math.sin(((x - 124) / 352) * Math.PI) * 20; return flat(i % 2 ? ellipsePath(x, y, 5) : `M ${x} ${y - 10} l 9 10 l -9 10 l -9 -10 Z`, GE.cap); })),
    // ties and their pompoms
    layer('s1', [-1, 1].map((s) => flat(ribbon([[300 + s * 160, 250], [300 + s * 166, 310], [300 + s * 160, 370]], 6, 5), GE.capBand))),
    layer('s2', [-1, 1].map((s) => flat(blob(Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2, r = i % 2 ? 14 : 16; return [300 + s * 160 + Math.cos(a) * r, 384 + Math.sin(a) * r]; }), 1), GE.pom))),
    // the pompom on top
    layer('s1', [flat(blob(Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * Math.PI * 2, r = i % 2 ? 31 : 35; return [300 + Math.cos(a) * r, 66 + Math.sin(a) * r]; }), 1), GE.pom)]),
    layer('t', [flat(ribbon([[284, 80], [300, 74]], 4), GE.pomDeep), flat(ribbon([[314, 52], [324, 62]], 4), GE.pomDeep), flat(ribbon([[288, 52], [296, 60]], 4), GE.pomDeep)], { op: 0.8 }),
    ...f.open,
    ...(crying ? tears() : []),
  ];
  return { head, blink: f.blink };
}

// ---- body ---------------------------------------------------------------------------
// Joints in the 600 x 900 drawing; s = -1 the arm/leg on the left of the picture (behind), +1 the front one.
export const JOINT = {
  neck: [300, 450], hip: [300, 640],
  shoulder: (s) => [300 + s * 54, 484], elbow: (s) => [300 + s * 72, 574], hand: (s) => [300 + s * 84, 664],
  hipJ: (s) => [300 + s * 24, 646], knee: (s) => [300 + s * 25, 745], ankle: (s) => [300 + s * 26, 845],
};
export const OUTFITS = ['shoes', 'socks'];
// one red shoe, toe pointing to +s, sole at y; used on the feet and (small) as the prop
function shoe(x, y, s, k = 1) {
  const P = (dx, dy) => [x + s * dx * k, y + dy * k];
  return [
    layer('s1', [flat(blob([P(-22, -1), P(-24, -36), P(-4, -52), P(24, -44), P(44, -18), P(38, 0)], 0.85), GE.shoe)]),
    layer('t', [
      flat(ribbon([P(-20, -3), P(10, 0), P(38, -3)], 5 * k), GE.shoeDeep),
      flat(ribbon([P(-16, -40), P(0, -46), P(18, -42)], 7 * k), GE.shoeDeep),
      flat(ellipsePath(...P(14, -42), 5 * k), GE.buckle),
      flat(ellipsePath(...P(26, -24), 8 * k, 4.5 * k), GE.shoeShine, { op: 0.8 }),
    ]),
  ];
}
// the pair of red shoes dangling from the front hand by their straps
function shoesProp(h) {
  return [
    layer('t', [flat(ribbon([[h[0] - 4, h[1] + 6], [h[0] - 20, h[1] + 44]], 6), GE.shoeDeep), flat(ribbon([[h[0] + 6, h[1] + 6], [h[0] + 22, h[1] + 50]], 6), GE.shoeDeep)]),
    ...shoe(h[0] - 22, h[1] + 92, -1, 0.95),
    ...shoe(h[0] + 26, h[1] + 100, 1, 0.95),
  ];
}
// a red rose, stem in the hand
function roseProp(h) {
  const x = h[0] + 2, y = h[1] - 104;
  return [
    layer('s1', [flat(ribbon([[h[0], h[1] + 16], [h[0] + 4, h[1] - 40], [x, y + 10]], 6), C.mossDeep), flat(blob([[h[0] + 4, h[1] - 30], [h[0] + 30, h[1] - 46], [h[0] + 40, h[1] - 32], [h[0] + 18, h[1] - 24]]), GE.leaf), flat(blob([[h[0] + 2, h[1] - 50], [h[0] - 24, h[1] - 66], [h[0] - 34, h[1] - 52], [h[0] - 12, h[1] - 44]]), GE.leaf)]),
    layer('s2', [flat(blob([[x - 34, y - 6], [x - 24, y - 32], [x, y - 40], [x + 26, y - 32], [x + 34, y - 6], [x + 18, y + 20], [x, y + 26], [x - 18, y + 20]], 0.9), GE.rose)]),
    layer('t', [flat(ribbon([[x - 18, y - 10], [x - 2, y - 24], [x + 16, y - 12], [x + 6, y + 4], [x - 8, y - 4]], 6, 5), GE.roseDeep), flat(ribbon([[x - 26, y + 8], [x, y + 16], [x + 26, y + 6]], 6, 4), GE.roseDeep)]),
  ];
}
export function bodyParts(outfit = 'shoes') {
  const upper = (s) => {
    const p = JOINT.shoulder(s), e = JOINT.elbow(s);
    return [layer('p0', [flat(ribbon([p, [p[0] + s * 8, p[1] + 44], e], 40, 28), GE.coat), flat(ellipsePath(p[0], p[1], 24), GE.coat), flat(ellipsePath(e[0], e[1], 14.5), GE.coat)])];
  };
  const fore = (s) => {
    const e = JOINT.elbow(s), h = JOINT.hand(s);
    return [
      piece(ribbon([[e[0], e[1] - 2], [h[0], h[1] - 24]], 28, 32), GE.coat, { f: 'p0' }),
      // mitten with a thumb towards the body
      layer('s1', [flat(ellipsePath(h[0], h[1] + 2, 18, 20), GE.mitten), flat(ellipsePath(h[0] - s * 15, h[1] - 4, 8, 10), GE.mitten)]),
      layer('t', [flat(ribbon([[h[0] - 10, h[1] + 14], [h[0], h[1] + 18], [h[0] + 10, h[1] + 14]], 3.5), GE.mittenDeep)], { op: 0.7 }),
      layer('s2', [flat(ellipsePath(h[0], h[1] - 22, 21, 11), GE.fur)]),
      layer('t', [flat(ribbon([[h[0] - 12, h[1] - 22], [h[0] - 4, h[1] - 18]], 3), GE.furDeep), flat(ribbon([[h[0] + 4, h[1] - 26], [h[0] + 12, h[1] - 21]], 3), GE.furDeep)]),
    ];
  };
  const foot = (s) => {
    const a = JOINT.ankle(s);
    if (outfit === 'shoes') return shoe(a[0] + s * 2, 890, s, 1.12);
    // stocking feet, a little darn on the heel
    return [
      layer('s1', [flat(blob([[a[0] - s * 18, 889], [a[0] - s * 20, 852], [a[0] - s * 2, 838], [a[0] + s * 22, 848], [a[0] + s * 36, 872], [a[0] + s * 30, 890]], 0.85), GE.stocking)]),
      layer('t', [flat(ribbon([[a[0] - s * 14, 884], [a[0] + s * 8, 888], [a[0] + s * 28, 884]], 4), GE.stockingDeep), flat(ellipsePath(a[0] - s * 8, 870, 7, 6), GE.stockingDeep)], { op: 0.8 }),
    ];
  };
  const shin = (s) => {
    const k = JOINT.knee(s), a = JOINT.ankle(s);
    return [piece(ribbon([[k[0], k[1] - 6], [a[0], 852]], 24, 21), GE.stocking, { f: 'p0' }), ...foot(s)];
  };
  const thigh = (s) => {
    const hp = JOINT.hipJ(s), k = JOINT.knee(s);
    return [layer('p0', [flat(ribbon([[hp[0], hp[1] - 20], hp, k], 34, 27), GE.stocking), flat(ellipsePath(k[0], k[1] + 2, 14, 13), GE.stocking)])];
  };
  const furEdge = (pts, w) => flat(ribbon(pts, w), GE.fur);
  return {
    torso: [
      piece(blob([[286, 424], [314, 424], [317, 474], [283, 474]], 0.4), GE.skin, { f: 'p0' }),
      // A-line winter coat
      piece(blob([[252, 462], [348, 462], [364, 520], [374, 600], [404, 690], [380, 712], [300, 718], [220, 712], [196, 690], [226, 600], [236, 520]], 0.6), GE.coat, { f: 'p1' }),
      layer('t', [flat(ribbon([[300, 512], [300, 704]], 5), GE.coatDeep), flat(ribbon([[244, 600], [234, 690]], 5, 3), GE.coatDeep), flat(ribbon([[356, 600], [366, 690]], 5, 3), GE.coatDeep)], { op: 0.7 }),
      // fur along the hem
      layer('s2', [furEdge([[198, 694], [248, 710], [300, 714], [352, 710], [402, 694]], 26)]),
      layer('t', [214, 244, 274, 304, 334, 364, 392].map((x) => flat(ribbon([[x, 702], [x + 6, 716]], 4, 2), GE.furDeep))),
      // wooden toggles on little loops
      layer('t', [548, 594, 640].map((y) => flat(rrect(288, y - 6, 24, 12, 6), GE.toggle))),
      layer('t', [548, 594, 640].map((y) => flat(ribbon([[280, y], [320, y]], 3), C.woodDeep)), { op: 0.6 }),
      // fur collar
      layer('s1', [flat(blob([[300, 470], [262, 454], [230, 466], [222, 494], [252, 512], [300, 506], [348, 512], [378, 494], [370, 466], [338, 454]], 0.85), GE.fur)]),
      layer('t', [[244, 486], [272, 498], [300, 492], [328, 498], [356, 486]].map(([x, y]) => flat(ribbon([[x - 4, y - 5], [x + 3, y + 5]], 3.5, 2), GE.furDeep))),
    ],
    upperBack: upper(-1), foreBack: fore(-1), upperFront: upper(1), foreFront: fore(1),
    thighBack: thigh(-1), shinBack: shin(-1), thighFront: thigh(1), shinFront: shin(1),
    shoes: shoesProp(JOINT.hand(1)), rose: roseProp(JOINT.hand(1)),
  };
}
// pose: { outfit, prop: 'shoes' | 'rose', top, back: [shoulder, elbow], front: [...], legBack: [hip, knee], legFront: [...] }
export function gerdaBody(pose = {}) {
  const { outfit = 'shoes', prop = null, back = [6, 0], front = [-6, 0], legBack = [0, 0], legFront = [0, 0] } = pose;
  const P = bodyParts(outfit);
  // a held prop stays upright: it is turned back by the arm's own angles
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
  name: '格尔达', skeleton: '人形（头、身体、带手肘的两臂、带膝盖的两腿）· 两套：红鞋 / 只穿袜子 · 道具：红鞋、玫瑰', neck: JOINT.neck, headCrop: [50, -10, 500, 500],
  layers({ look = -1, mood = {}, pose = {}, shut = false } = {}) {
    const h = gerdaHead(look, mood), b = gerdaBody(pose);
    const head = { svg: svg(600, 900, [group('head', h.head), shut ? group('shut', h.blink) : '']), head: true };
    // both hands in front: the back arm is drawn over the body
    if (pose.top) return [{ svg: svg(600, 900, [b.costume]) }, head, { svg: svg(600, 900, [b.front, b.back]) }];
    return [{ svg: svg(600, 900, [b.back, b.costume]) }, head, { svg: svg(600, 900, [b.front]) }];
  },
  moods: [
    ['平常', {}],
    ['开心', { mood: { mouth: 'grin', brow: B({ dy: -60, tilt: -6, arch: 7 }) } }],
    ['惊讶', { look: 0, mood: { mouth: 'o', look: [0, -0.2], brow: B({ dy: -68, tilt: -7, arch: 8 }) } }],
    ['担心', { look: 1, mood: { mouth: 'frown', look: [0.5, 0.5], brow: B({ dy: -52, tilt: -12, arch: 0 }) } }],
    ['勇敢', { look: 1, mood: { mouth: 'smile', look: [0.9, 0], lid: 0.14, brow: B({ dy: -50, tilt: 9, arch: 2, w: 8 }) } }],
    ['流泪', { look: 0, mood: { mouth: 'frown', tears: true, lid: 0.22, look: [0, 0.5], brow: B({ dy: -54, tilt: -13, arch: 0 }) } }],
  ],
  poses: [
    ['挥手', { look: 1, mood: { mouth: 'grin' }, pose: { front: [-106, -40] }, tilt: 6 }],
    ['赶路', { look: 1, mood: { mouth: 'smile', look: [0.9, 0], brow: B({ dy: -50, tilt: 8, arch: 2, w: 8 }) }, pose: { back: [24, 10], front: [-28, -14], legBack: [16, 18], legFront: [-22, 6] }, tilt: 3 }],
    ['把红鞋送给河', { look: 1, mood: { mouth: 'smile', look: [0.8, 0.5] }, pose: { outfit: 'socks', prop: 'shoes', front: [-70, -8], back: [12, 0], legFront: [-8, 0] }, tilt: 8 }],
    ['捧着玫瑰', { look: 0, shut: true, mood: { mouth: 'smile' }, pose: { prop: 'rose', top: true, front: [-16, 124], back: [16, -124] }, tilt: -5 }],
    ['张开双臂', { look: 0, mood: { mouth: 'grin', brow: B({ dy: -62, tilt: -6, arch: 7 }) }, pose: { front: [-70, -24], back: [70, 24] } }],
  ],
  palette: [['肤色', GE.skin], ['金发', GE.hair], ['瞳色', GE.iris], ['莓红毛线帽', GE.cap], ['帽带米白', GE.capBand], ['苔绿大衣', GE.coat], ['毛边白', GE.fur], ['芥末手套', GE.mitten], ['白袜', GE.stocking], ['红鞋', GE.shoe]],
};

// ---- the rig: every moving part as its own drawing, bottom to top ---------------------
// rig({ outfit: 'shoes' | 'socks' }) — same ids and pivots; swap at the river.
// Extra parts beyond the unified names:
//   lidsHalf   sleepy / sad half-shut lids (show: 'eyes', when: 'half')
//   tears      tears under the eyes (show: 'tears', when: 'on')
//   shoes      the pair of red shoes dangling from the front hand (show: 'prop', when: 'shoes', upright)
//   rose       a red rose held in the front hand (show: 'prop', when: 'rose', upright)
export function rig({ outfit = 'shoes' } = {}) {
  const P = bodyParts(outfit);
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
  };
  const halfLid = (lid) => layer('t', eyes.map(([ex, ey]) => {
    const y = ey - eye[1] + 2 * eye[1] * lid;
    return flat(`M ${ex - eye[0] - 3} ${y} Q ${ex} ${y + eye[1] * 0.28} ${ex + eye[0] + 3} ${y} L ${ex + eye[0] + 3} ${ey - eye[1] - 3} Q ${ex} ${ey - eye[1] - 9} ${ex - eye[0] - 3} ${ey - eye[1] - 3} Z`, GE.skin);
  }));
  const h = gerdaHead(0, { mouth: 'none', brow: null, pupil: 0.001 }); // the head without the features that move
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
      body: eyes.map(([ex, ey]) => flat(ellipsePath(ex, ey, pupil, pupil * 1.06), GE.iris) + flat(ellipsePath(ex - pupil * 0.34, ey - pupil * 0.38, pupil * 0.3), '#fff', { op: 0.92 })) },
    { id: 'lidsHalf', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'half', body: [halfLid(0.36)] },
    { id: 'lids', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'shut', body: [h.blink] },
    { id: 'tears', parent: 'head', pivot: [cx, cy + 50], show: 'tears', when: 'on', body: tears() },
    { id: 'browL', parent: 'head', pivot: [cx - gap, cy + BROW.dy], body: [layer('t', [brow(-1)])] },
    { id: 'browR', parent: 'head', pivot: [cx + gap, cy + BROW.dy], body: [layer('t', [brow(1)])] },
    ...Object.entries(mouths).map(([name, body]) => ({ id: `mouth-${name}`, parent: 'head', pivot: [cx, my], show: 'mouth', when: name, body: [body] })),
    { id: 'foreFront', parent: 'upperFront', pivot: JOINT.elbow(1), body: P.foreFront },
    { id: 'shoes', parent: 'foreFront', pivot: JOINT.hand(1), show: 'prop', when: 'shoes', upright: true, body: P.shoes },
    { id: 'rose', parent: 'foreFront', pivot: JOINT.hand(1), show: 'prop', when: 'rose', upright: true, body: P.rose },
    { id: 'upperFront', parent: 'torso', pivot: JOINT.shoulder(1), body: P.upperFront },
  ];
  // feet: where the soles touch the ground
  return { name: 'gerda', outfit, size: [600, 900], root: 'torso', feet: [300, 890], parts: parts.map((p) => ({ ...p, svg: one(p.body), body: undefined })) };
}
