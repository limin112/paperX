// The Old Queen (老王后) of The Princess and the Pea: the prince's mother, who tests the princess
// with one pea under twenty mattresses. Shrewd, fussy and funny. Same family as the mermaid and
// the prince (head half the height, wide face, big low-set eyes far apart), her own look: a
// round, plump figure; a cloud of silver curls with a big rolled pompadour; a tall gold crown
// with a crimson velvet cap and an orb on top; round gold spectacles; pearl drop earrings;
// a wide crimson gown with an ermine collar and an ermine hem, a gold brocade front panel.
// Skeleton "humanoid": head, torso (root, pivot at the hip; the long skirt belongs to it),
// two arms with elbows, two legs with knees (mostly hidden under the hem).
import { C, blob, ellipsePath, piece, flat, flatStrip, layer, ribbon, group, svg } from '../kit.mjs';
import { face } from '../cast.mjs';

export const QN = {
  skin: '#f2cdb0', hair: '#cfcbd6', hairDeep: '#9c97a8', hairHi: '#ece9f0', iris: '#3b3a52',
  gown: '#b8333f', gownDeep: '#8a2230', gownHi: '#d4545a', ermine: '#faf5ec', ermineDot: '#2a2630',
  brocade: C.goldPale, gold: C.gold, goldDeep: '#b9862e', ruby: '#c9372c', sapphire: '#3d6fb0', emerald: '#3f8f6a',
  pearl: '#f7efe1', rim: '#b9862e', lens: '#e6f4f6', lip: '#b23048', blush: '#ec7c6a',
  stocking: C.white, shoe: '#8a2230', pea: '#7fbf4a', peaDeep: '#4f8a2e',
};
const turn = (deg, at, body) => `<g${deg ? ` transform="rotate(${deg} ${at[0]} ${at[1]})"` : ''}>${Array.isArray(body) ? body.join('') : body}</g>`;
const rad = (d) => (d * Math.PI) / 180;

// a smooth line through points (the same Catmull-Rom as kit's ribbon), with its normals
function spline(pts) {
  const out = [], n = pts.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
    for (let s = 0; s < 8; s++) {
      const t = s / 8, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((a) => 0.5 * (2 * p1[a] + (-p0[a] + p2[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t2 + (-p0[a] + 3 * p1[a] - 3 * p2[a] + p3[a]) * t3)));
    }
  }
  out.push(pts[n - 1]);
  return out.map((p, i) => {
    const a = out[Math.max(0, i - 1)], b = out[Math.min(out.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    return { p, n: [-dy / l, dx / l], f: i / (out.length - 1) };
  });
}
// a limb: a ribbon with both ends round (a capsule), so turning it about either end shows no corner
function limb(pts, w0, w1) {
  const S = spline(pts), w = (f) => (w0 + (w1 - w0) * f) / 2;
  const L = S.map(({ p, n, f }) => [p[0] + n[0] * w(f), p[1] + n[1] * w(f)]);
  const R = S.map(({ p, n, f }) => [p[0] - n[0] * w(f), p[1] - n[1] * w(f)]).reverse();
  const r1 = (v) => Math.round(v * 10) / 10, P = (q) => `${r1(q[0])} ${r1(q[1])}`;
  return `M ${L.map(P).join(' L ')} A ${r1(w1 / 2)} ${r1(w1 / 2)} 0 0 0 ${P(R[0])} L ${R.map(P).join(' L ')} A ${r1(w0 / 2)} ${r1(w0 / 2)} 0 0 0 ${P(L[0])} Z`;
}
const spiral = (cx, cy, r0, turns, rot = 0, dir = 1) => Array.from({ length: Math.round(turns * 10) + 1 }, (_, i) => {
  const t = i / 10, a = rad(rot + dir * t * 360), r = r0 * (1 - t / (turns + 0.35));
  return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
});
// ermine: little black tails scattered over white fur
const tails = (pts, k = 1) => pts.map(([x, y]) => flat(`M ${x} ${y - 7 * k} Q ${x + 4.5 * k} ${y + 2 * k} ${x} ${y + 8 * k} Q ${x - 4.5 * k} ${y + 2 * k} ${x} ${y - 7 * k} Z`, QN.ermineDot));

// ---- head ---------------------------------------------------------------------------
const FACE = { cx: 300, cy: 324, gap: 84, eye: [34, 38], pupil: 23 };
const BROW = { dy: -76, len: 34, tilt: 2, w: 8, color: QN.hairDeep, arch: 10 };
// a cloud of curls: points round an ellipse, every other one pulled in
const cloud = (cx, cy, rx, ry, a0, a1, n, dent = 0.9) => Array.from({ length: n + 1 }, (_, i) => {
  const a = rad(a0 + ((a1 - a0) * i) / n), k = i % 2 ? dent : 1;
  return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
});
function spectacles() {
  const { cx, cy, gap } = FACE;
  const ring = (x) => `${ellipsePath(x, cy, 50, 51)} ${ellipsePath(x, cy, 44, 45)}`;
  return [
    layer('t', [flat(ellipsePath(cx - gap, cy, 44, 45), QN.lens), flat(ellipsePath(cx + gap, cy, 44, 45), QN.lens)], { op: 0.22 }),
    layer('s1', [flat(ring(cx - gap) + ' ' + ring(cx + gap), QN.rim, { rule: 'evenodd' }), flat(ribbon([[cx - 36, cy - 10], [cx, cy - 22], [cx + 36, cy - 10]], 8, 8), QN.rim)]),
    layer('t', [flat(ribbon([[cx - gap - 30, cy - 32], [cx - gap - 12, cy - 42]], 5, 3), '#fff'), flat(ribbon([[cx + gap - 30, cy - 32], [cx + gap - 12, cy - 42]], 5, 3), '#fff')], { op: 0.8 }),
  ];
}
export function queenHead(look = -1, mood = {}) {
  const f = face({ ...FACE, look: [look * 0.7, 0.08], iris: QN.iris, skin: QN.skin, lidColor: QN.skin, nose: false, mouth: 'smirk', my: 66, mouthColor: QN.lip,
    brow: BROW, cheek: { dx: 110, dy: 70, r: 26, color: QN.blush, op: 0.72 }, ...mood });
  const head = [
    // the tall crown: a crimson velvet cap inside gold arches, an orb with a cross on top
    piece(blob([[222, 112], [226, 66], [258, 40], [300, 32], [342, 40], [374, 66], [378, 112]], 0.9), QN.gown, { f: 'p0' }),
    layer('t', [flat(ribbon([[300, 108], [300, 38]], 13, 11), QN.gold), flat(ribbon([[232, 108], [246, 64], [300, 38]], 11, 9), QN.gold), flat(ribbon([[368, 108], [354, 64], [300, 38]], 11, 9), QN.gold)]),
    layer('t', [[300, 74], [252, 84], [348, 84]].map(([x, y]) => flat(ellipsePath(x, y, 5.5), QN.pearl))),
    layer('s1', [flat(ellipsePath(300, 26, 13), QN.gold), flat(ribbon([[300, 4], [300, 16]], 7, 7), QN.gold), flat(ribbon([[292, 9], [308, 9]], 6, 6), QN.gold)]),
    layer('t', [flat(ellipsePath(296, 22, 4.5), QN.goldPale)]),
    // the gold band with its points, gems all round
    layer('s2', [flat(blob([[204, 140], [204, 108], [214, 82], [232, 104], [257, 74], [278, 104], [300, 64], [322, 104], [343, 74], [368, 104], [386, 82], [396, 108], [396, 140], [300, 148]], 0.45), QN.gold)]),
    layer('t', [
      flat(ribbon([[206, 132], [300, 140], [394, 132]], 8), QN.goldDeep),
      flat(ellipsePath(300, 116, 11, 13), QN.ruby), flat(ellipsePath(254, 118, 8, 9), QN.sapphire), flat(ellipsePath(346, 118, 8, 9), QN.sapphire),
      flat(ellipsePath(222, 120, 6), QN.emerald), flat(ellipsePath(378, 120, 6), QN.emerald),
      flat(ellipsePath(214, 80, 6.5), QN.pearl), flat(ellipsePath(257, 72, 6.5), QN.pearl), flat(ellipsePath(300, 60, 7.5), QN.pearl), flat(ellipsePath(343, 72, 6.5), QN.pearl), flat(ellipsePath(386, 80, 6.5), QN.pearl),
      flat(ellipsePath(296, 112, 3.5), '#f6b9a6', { op: 0.9 }),
    ]),
    // a cloud of short silver curls behind the face
    piece(blob([[128, 430], ...cloud(300, 300, 206, 182, 160, 380, 22, 0.92), [472, 430], [300, 400]]), QN.hair, { f: 'p1' }),
    // a round, plump face with a soft double chin
    piece(blob([[300, 160], [392, 168], [456, 220], [482, 306], [478, 384], [442, 430], [372, 452], [300, 458], [228, 452], [158, 430], [122, 384], [118, 306], [144, 220], [208, 168]]), QN.skin, { f: 'p2' }),
    layer('t', [flat(ribbon([[262, 444], [300, 452], [338, 444]], 5, 3), C.skinDeep)], { op: 0.55 }),
    // the big rolled pompadour over the forehead, with curls at the temples
    piece(blob([[150, 276], [138, 220], [170, 166], [226, 136], [300, 124], [374, 136], [430, 166], [462, 220], [450, 276], [430, 244], [396, 226], [348, 232], [300, 218], [252, 232], [204, 226], [170, 244]], 0.9), QN.hair, { f: 'p3' }),
    layer('s1', [flat(ellipsePath(122, 392, 36, 38), QN.hair), flat(ellipsePath(478, 392, 36, 38), QN.hair), flat(ellipsePath(130, 318, 28, 30), QN.hair), flat(ellipsePath(470, 318, 28, 30), QN.hair)]),
    layer('t', [
      flat(ribbon(spiral(122, 392, 24, 1.2, 200, 1), 7, 3), QN.hairDeep), flat(ribbon(spiral(478, 392, 24, 1.2, -20, -1), 7, 3), QN.hairDeep),
      flat(ribbon(spiral(130, 318, 18, 1.1, 220, 1), 6, 3), QN.hairDeep), flat(ribbon(spiral(470, 318, 18, 1.1, -40, -1), 6, 3), QN.hairDeep),
      flat(ribbon(spiral(236, 180, 30, 1.2, 160, 1), 7, 3), QN.hairDeep), flat(ribbon(spiral(364, 180, 30, 1.2, 20, -1), 7, 3), QN.hairDeep),
      flat(ribbon([[176, 180], [236, 146], [300, 138], [364, 146], [424, 180]], 7, 4), QN.hairHi),
    ], { op: 0.75 }),
    // pearl drop earrings
    layer('t', [flat(ellipsePath(116, 436, 7), QN.gold), flat(ellipsePath(484, 436, 7), QN.gold)]),
    layer('s2', [flat(ellipsePath(116, 454, 11, 13), QN.pearl), flat(ellipsePath(484, 454, 11, 13), QN.pearl)]),
    ...f.open,
    ...spectacles(),
  ];
  return { head, blink: f.blink };
}

// ---- body ---------------------------------------------------------------------------
// Joints in the 600 x 900 drawing; s = -1 the arm/leg on the left of the picture (behind), +1 the front one.
// Arms are 15% longer than the prince's.
export const JOINT = {
  neck: [300, 450], hip: [300, 640],
  shoulder: (s) => [300 + s * 54, 484], elbow: (s) => [300 + s * 72, 574], hand: (s) => [300 + s * 84, 664],
  hipJ: (s) => [300 + s * 24, 646], knee: (s) => [300 + s * 25, 745], ankle: (s) => [300 + s * 26, 845],
};
const HEM = 858;
export function bodyParts() {
  const upper = (s) => {
    const p = JOINT.shoulder(s), e = JOINT.elbow(s);
    return [
      piece(limb([p, [p[0] + s * 12, (p[1] + e[1]) / 2], e], 46, 34), QN.gown, { f: 'p0' }),
      layer('t', [flat(ribbon([[p[0] + s * 8, p[1] + 30], [p[0] + s * 14, (p[1] + e[1]) / 2], [e[0], e[1] - 8]], 6, 5), QN.gold)], { op: 0.85 }),
      // an ermine cap on the shoulder, so the collar runs on over the sleeve
      piece(blob([[p[0] - 30, p[1] + 4], [p[0] - 22, p[1] - 22], [p[0], p[1] - 30], [p[0] + 22, p[1] - 22], [p[0] + 30, p[1] + 4], [p[0] + 18, p[1] + 26], [p[0], p[1] + 20], [p[0] - 18, p[1] + 26]], 0.85), QN.ermine, { f: 's2' }),
      layer('t', tails([[p[0] - 12, p[1] + 2], [p[0] + 12, p[1] - 6]], 0.9)),
    ];
  };
  const fore = (s) => {
    const e = JOINT.elbow(s), h = JOINT.hand(s);
    return [
      piece(limb([e, [h[0], h[1] - 18]], 34, 34), QN.gown, { f: 'p0' }),
      // ermine cuff and a plump hand with a ring
      layer('s1', [flat(ellipsePath(h[0], h[1] + 2, 20, 21), QN.skin)]),
      layer('t', [flat(ellipsePath(h[0] + s * 8, h[1] + 4, 4.5), QN.ruby)]),
      layer('s2', [flat(ellipsePath(h[0], h[1] - 22, 21, 11), QN.ermine)]),
      layer('t', tails([[h[0] - 8, h[1] - 23], [h[0] + 8, h[1] - 21]], 0.6)),
    ];
  };
  const shin = (s) => {
    const k = JOINT.knee(s), a = JOINT.ankle(s);
    return [
      piece(limb([k, [a[0], a[1] - 6]], 28, 24), QN.stocking, { f: 'p0' }),
      // a round crimson shoe with a gold buckle, toe turned outwards
      layer('s1', [flat(blob([[a[0] - s * 24, 889], [a[0] - s * 26, 854], [a[0] - s * 4, 836], [a[0] + s * 26, 846], [a[0] + s * 46, 874], [a[0] + s * 38, 890]], 0.85), QN.shoe)]),
      layer('t', [flat(ellipsePath(a[0] + s * 12, 856, 9, 7), QN.gold), flat(ellipsePath(a[0] + s * 12, 856, 4, 3), QN.shoe)]),
    ];
  };
  const thigh = (s) => {
    const hp = JOINT.hipJ(s), k = JOINT.knee(s);
    return [piece(limb([[hp[0], hp[1] - 16], k], 40, 30), QN.stocking, { f: 'p0' })];
  };
  // the brocade front panel: gold-pale, with a pattern of little gold diamonds
  const panelPts = [[282, 590], [318, 590], [334, 680], [370, HEM - 30], [230, HEM - 30], [266, 680]];
  const diamonds = [];
  for (let r = 0; r < 6; r++) {
    const y = 616 + r * 40, half = 18 + (y - 590) * 0.3;
    for (let x = 300 - Math.floor(half / 26) * 26; x <= 300 + half - 6; x += 26) {
      const xx = x + (r % 2 ? 13 : 0);
      if (Math.abs(xx - 300) < half - 6) diamonds.push(flat(`M ${xx} ${y - 8} L ${xx + 6} ${y} L ${xx} ${y + 8} L ${xx - 6} ${y} Z`, QN.gold));
    }
  }
  // ermine hem: a band of white fur with tails
  let hemBand = `M 136 ${HEM - 40} Q 300 ${HEM - 18} 464 ${HEM - 40} L 470 ${HEM}`;
  for (let i = 0; i < 10; i++) { const x0 = 470 - i * 34, x1 = x0 - 34; hemBand += ` Q ${(x0 + x1) / 2} ${HEM + 12} ${x1} ${HEM}`; }
  hemBand += ' Z';
  return {
    torso: [
      piece(blob([[284, 424], [316, 424], [320, 470], [280, 470]], 0.4), QN.skin, { f: 'p0' }),
      // a wide gown: round barrel of a bodice over a full skirt
      piece(blob([[220, 560], [380, 560], [420, 620], [446, 720], [466, 810], [472, HEM], [300, HEM + 6], [128, HEM], [134, 810], [154, 720], [180, 620]], 0.7), QN.gown, { f: 'p1' }),
      layer('t', [flat(ribbon([[236, 620], [200, 730], [178, HEM - 40]], 8, 12), QN.gownDeep), flat(ribbon([[364, 620], [400, 730], [422, HEM - 40]], 8, 12), QN.gownDeep)], { op: 0.5 }),
      piece(blob(panelPts, 0.35), QN.brocade, { f: 'p2' }),
      layer('t', diamonds),
      layer('t', [flat(ribbon([[282, 592], [266, 680], [230, HEM - 30]], 7), QN.gold), flat(ribbon([[318, 592], [334, 680], [370, HEM - 30]], 7), QN.gold)]),
      piece(hemBand, QN.ermine, { f: 's1' }),
      layer('t', tails([[160, HEM - 14], [206, HEM - 8], [252, HEM - 4], [300, HEM - 2], [348, HEM - 4], [394, HEM - 8], [440, HEM - 14]])),
      // the round bodice, belted in gold
      piece(blob([[246, 466], [354, 466], [392, 510], [404, 566], [380, 606], [300, 618], [220, 606], [196, 566], [208, 510]], 0.8), QN.gown, { f: 'p3' }),
      layer('t', [flat(blob([[282, 500], [318, 500], [324, 600], [300, 612], [276, 600]], 0.5), QN.brocade)]),
      layer('t', [[300, 526], [300, 556], [300, 586]].map(([x, y]) => flat(ellipsePath(x, y, 6.5), QN.gold))),
      layer('s2', [flat(ribbon([[200, 588], [250, 606], [300, 612], [350, 606], [400, 588]], 14, 14), QN.gold)]),
      layer('t', [flat(ellipsePath(300, 606, 13, 12), QN.ruby), flat(ellipsePath(296, 602, 4), '#f6b9a6')]),
      // a big round ermine collar, fastened with a gold clasp
      piece(blob([[300, 452], [356, 456], [392, 476], [396, 506], [366, 526], [330, 518], [300, 530], [270, 518], [234, 526], [204, 506], [208, 476], [244, 456]], 0.85), QN.ermine, { f: 's2' }),
      layer('t', tails([[226, 498], [256, 510], [282, 486], [318, 486], [344, 510], [374, 498], [300, 512]])),
      layer('t', [flat(ellipsePath(300, 470, 10), QN.gold), flat(ellipsePath(300, 470, 4.5), QN.sapphire)]),
    ],
    upperBack: upper(-1), foreBack: fore(-1), upperFront: upper(1), foreFront: fore(1),
    thighBack: thigh(-1), shinBack: shin(-1), thighFront: thigh(1), shinFront: shin(1),
    // the pea, pinched between finger and thumb above the front hand
    pea: (() => {
      const [hx, hy] = JOINT.hand(1), px = hx + 4, py = hy - 26;
      return [
                layer('s1', [flat(ellipsePath(px, py - 16, 13), QN.pea)]),
        layer('t', [flat(ellipsePath(px - 4, py - 21, 4.5), '#e2f5c8'), flat(ribbon([[px - 10, py - 8], [px, py - 4], [px + 10, py - 8]], 3, 2), QN.peaDeep)], { op: 0.85 }),
        layer('t', [flat(ribbon([[px - 18, py - 40], [px - 26, py - 50]], 4, 2), QN.gold), flat(ribbon([[px, py - 46], [px, py - 58]], 4, 2), QN.gold), flat(ribbon([[px + 18, py - 40], [px + 26, py - 50]], 4, 2), QN.gold)]),
      ];
    })(),
  };
}
// pose: { back: [shoulder, elbow], front: [shoulder, elbow], legBack: [hip, knee], legFront: [hip, knee], pea }, degrees clockwise
export function queenBody(pose = {}) {
  const { back = [8, 0], front = [-8, 0], legBack = [0, 0], legFront = [0, 0], pea = false } = pose;
  const P = bodyParts();
  // the lower part first, the upper part over it, so the round upper end covers the joint
  const arm = (s, [sh, el], up, fo) => turn(sh, JOINT.shoulder(s), [turn(el, JOINT.elbow(s), fo), ...up]);
  const leg = (s, [hp, kn], th, sh) => turn(hp, JOINT.hipJ(s), [turn(kn, JOINT.knee(s), sh), ...th]);
  // the pea stays upright whatever the arm does; it sits over the fingers
  const held = pea ? [turn(-(front[0] + front[1]), JOINT.hand(1), P.pea)] : [];
  return {
    back: group('arm-back', arm(-1, back, P.upperBack, P.foreBack), `data-pivot="${JOINT.shoulder(-1)}" data-hand="${JOINT.hand(-1)}"`),
    costume: group('costume', [leg(-1, legBack, P.thighBack, P.shinBack), leg(1, legFront, P.thighFront, P.shinFront), ...P.torso]),
    front: group('arm-front', arm(1, front, P.upperFront, [...P.foreFront, ...held]), `data-pivot="${JOINT.shoulder(1)}" data-hand="${JOINT.hand(1)}"`),
  };
}

// ---- the sheet entry ---------------------------------------------------------------
const B = (o) => ({ ...BROW, ...o });
export const character = {
  name: '老王后', skeleton: '人形（头、身体连长裙、带手肘的两臂、带膝盖的两腿）', neck: JOINT.neck, headCrop: [30, -20, 540, 500],
  layers({ look = -1, mood = {}, pose = {}, shut = false } = {}) {
    const h = queenHead(look, mood), b = queenBody(pose);
    return [
      { svg: svg(600, 900, [b.back, b.costume]) },
      { svg: svg(600, 900, [group('head', h.head), shut ? group('shut', h.blink) : '']), head: true },
      { svg: svg(600, 900, [b.front]) },
    ];
  },
  moods: [
    ['平常', {}],
    ['得意', { look: 0, mood: { mouth: 'grin', lid: 0.3, look: [0, -0.1], brow: B({ dy: -80, arch: 13, tilt: -2 }) } }],
    ['狡黠', { look: 1, mood: { mouth: 'smirk', lid: 0.46, look: [0.9, 0.3], brow: B({ dy: -70, tilt: 8, arch: 6 }) } }],
    ['挑剔', { look: 0, mood: { mouth: 'frown', lid: 0.3, look: [0, 0.3], brow: B({ dy: -66, len: 36, tilt: 12, w: 9, arch: 1 }) } }],
    ['惊讶', { look: 0, mood: { mouth: 'o', look: [0, -0.2], brow: B({ dy: -86, arch: 14, tilt: -4 }) } }],
    ['闭眼', { shut: true, mood: { mouth: 'smile' } }],
  ],
  poses: [
    ['偷偷放豌豆', { look: 1, mood: { mouth: 'smirk', lid: 0.4, look: [0.9, 0.5], brow: B({ dy: -70, tilt: 8, arch: 6 }) }, pose: { front: [-42, -26], back: [50, -100], pea: true }, tilt: 8 }],
    ['叉腰', { look: -1, mood: { mouth: 'smirk', lid: 0.24, brow: B({ tilt: 6 }) }, pose: { back: [50, -100], front: [-50, 100] }, tilt: -6 }],
    ['指挥', { look: 1, mood: { mouth: 'o', look: [0.8, -0.4], brow: B({ dy: -84, arch: 13 }) }, pose: { front: [-118, 8], back: [50, -100] }, tilt: -4 }],
    ['掩嘴偷笑', { look: 0, shut: true, mood: { mouth: 'grin', brow: B({ dy: -84, arch: 13 }) }, pose: { back: [50, -100], front: [-145, -110] }, tilt: 8 }],
  ],
  palette: [['肤色', QN.skin], ['银灰卷发', QN.hair], ['发丝灰紫', QN.hairDeep], ['瞳色', QN.iris], ['绯红长袍', QN.gown], ['袍褶深红', QN.gownDeep], ['白貂皮', QN.ermine], ['织金', QN.brocade], ['王冠金', QN.gold], ['红宝石', QN.ruby], ['眼镜框', QN.rim], ['豌豆绿', QN.pea]],
};

// ---- the rig: every moving part as its own drawing, bottom to top ---------------------
// Extra parts beyond the unified names:
//   lidsHalf     her knowing half-shut lids (show: 'eyes', when: 'half')
//   mouth-smirk  her resting sly smile (show: 'mouth')
//   pea          the pea pinched in the front hand (show: 'prop', when: 'pea');
//                keep it upright by turning it back by the sum of the front arm's angles
export function rig() {
  const P = bodyParts();
  const { cx, cy, gap, eye, pupil } = FACE;
  const one = (body) => svg(600, 900, body);
  const eyes = [-1, 1].map((s) => [cx + s * gap, cy, s]);
  const brow = (s) => { const ex = cx + s * gap, y = cy + BROW.dy, l = BROW.len * 0.55; return flat(ribbon([[ex - s * l, y + BROW.tilt], [ex, y - BROW.arch], [ex + s * l, y - BROW.tilt * 0.6]], BROW.w, BROW.w * 0.55), BROW.color); };
  const my = cy + 66, lip = QN.lip;
  const mouths = {
    smile: flat(`M ${cx - 17} ${my - 4} Q ${cx} ${my + 16} ${cx + 17} ${my - 4} Q ${cx} ${my + 4} ${cx - 17} ${my - 4} Z`, lip),
    grin: flat(`M ${cx - 26} ${my - 8} Q ${cx} ${my + 30} ${cx + 26} ${my - 8} Q ${cx} ${my - 1} ${cx - 26} ${my - 8} Z`, lip) + flat(`M ${cx - 20} ${my - 4} Q ${cx} ${my + 2} ${cx + 20} ${my - 4} Q ${cx} ${my + 9} ${cx - 20} ${my - 4} Z`, '#fff'),
    o: flat(ellipsePath(cx, my + 2, 9, 12), lip),
    frown: flat(`M ${cx - 16} ${my + 6} Q ${cx} ${my - 10} ${cx + 16} ${my + 6} Q ${cx} ${my - 2} ${cx - 16} ${my + 6} Z`, lip),
    smirk: flat(`M ${cx - 16} ${my + 3} Q ${cx + 2} ${my + 9} ${cx + 19} ${my - 7} Q ${cx + 3} ${my + 1} ${cx - 16} ${my + 3} Z`, lip),
  };
  const halfLid = (lid) => layer('t', eyes.map(([ex, ey]) => {
    const y = ey - eye[1] + 2 * eye[1] * lid;
    return flat(`M ${ex - eye[0] - 3} ${y} Q ${ex} ${y + eye[1] * 0.28} ${ex + eye[0] + 3} ${y} L ${ex + eye[0] + 3} ${ey - eye[1] - 3} Q ${ex} ${ey - eye[1] - 9} ${ex - eye[0] - 3} ${ey - eye[1] - 3} Z`, QN.skin);
  }));
  const h = queenHead(0, { mouth: 'none', brow: null, pupil: 0.001 }); // the head without the features that move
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
      body: eyes.map(([ex, ey]) => flat(ellipsePath(ex, ey, pupil, pupil * 1.06), QN.iris) + flat(ellipsePath(ex - pupil * 0.34, ey - pupil * 0.38, pupil * 0.3), '#fff', { op: 0.92 })) },
    { id: 'lidsHalf', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'half', body: [halfLid(0.4)] },
    { id: 'lids', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'shut', body: [h.blink] },
    { id: 'browL', parent: 'head', pivot: [cx - gap, cy + BROW.dy], body: [layer('t', [brow(-1)])] },
    { id: 'browR', parent: 'head', pivot: [cx + gap, cy + BROW.dy], body: [layer('t', [brow(1)])] },
    ...Object.entries(mouths).map(([name, body]) => ({ id: `mouth-${name}`, parent: 'head', pivot: [cx, my], show: 'mouth', when: name, body: [body] })),
    { id: 'foreFront', parent: 'upperFront', pivot: JOINT.elbow(1), body: P.foreFront },
    { id: 'pea', parent: 'foreFront', pivot: JOINT.hand(1), show: 'prop', when: 'pea', upright: true, body: P.pea },
    { id: 'upperFront', parent: 'torso', pivot: JOINT.shoulder(1), body: P.upperFront },
  ];
  // feet: where the soles touch the ground
  return { name: 'old-queen', size: [600, 900], root: 'torso', defaults: { eyes: 'half', mouth: 'smirk' }, feet: [300, 890], parts: parts.map((p) => ({ ...p, svg: one(p.body), body: undefined })) };
}
