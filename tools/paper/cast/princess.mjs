// The Princess (公主): the real princess of The Princess and the Pea, and the princess of the
// neighbouring kingdom in The Little Mermaid. Same family as the mermaid and the prince (head half
// the height, wide face, big low-set eyes far apart), her own look: long dark-cocoa hair that
// ends in two big outward flips, a side-swept fringe, a small gold filigree tiara with a
// teardrop gem, an apricot gown with puffed sleeves, a cream underskirt framed by sage ribbons
// and rosebuds, and little sage slippers.
// Skeleton "humanoid": head, long hair behind, torso (root, pivot at the hip; the long skirt
// belongs to it), two arms with elbows, two legs with knees (mostly hidden under the hem).
import { C, blob, ellipsePath, piece, flat, flatStrip, layer, ribbon, group, svg } from '../kit.mjs';
import { face } from '../cast.mjs';

export const PS = {
  skin: '#f5d8bf', hair: '#5e3b2e', hairDeep: '#3d2419', hairHi: '#86584a', iris: '#3f2f4a',
  gown: '#f0a67f', gownDeep: '#d9825f', gownPale: '#f8c9a8', under: C.cream, lace: C.white,
  sage: '#86a67a', sageDeep: '#5f7f57', rose: '#e8798a', roseDeep: '#c4566c',
  gold: C.gold, goldPale: C.goldPale, gem: '#6fb3a8', pearl: '#f7efe1',
  stocking: C.white, shoe: '#7f9e73', shoeDeep: '#5c7a52', bag: '#b99ab8',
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
// a rosebud: a round of petals with a curl in the middle
const rosebud = (x, y, r, c = PS.rose, d = PS.roseDeep) => [
  flat(ellipsePath(x, y, r), c),
  flat(ribbon(spiral(x, y, r * 0.62, 1.1, 200), r * 0.28, r * 0.12), d),
];
// a bell skirt from the waist to a scalloped hem
function bell(wl, wr, wy, hl, hr, hy, n, dip) {
  let d = `M ${wl} ${wy} L ${wr} ${wy} C ${wr + 22} ${wy + 90} ${hr - 4} ${hy - 120} ${hr} ${hy}`;
  const step = (hr - hl) / n;
  for (let i = 0; i < n; i++) { const x0 = hr - i * step, x1 = x0 - step; d += ` Q ${(x0 + x1) / 2} ${hy + dip} ${x1} ${hy}`; }
  return d + ` C ${hl + 4} ${hy - 120} ${wl - 22} ${wy + 90} ${wl} ${wy} Z`;
}

// ---- head ---------------------------------------------------------------------------
const FACE = { cx: 300, cy: 324, gap: 84, eye: [34, 38], pupil: 24 };
const BROW = { dy: -58, len: 24, tilt: -3, w: 5.5, color: PS.hairDeep, arch: 5 };
// tired eyes: half-shut lids and lilac shadows under the eyes (mood.tired)
const bags = () => layer('t', [-1, 1].map((s) => { const ex = FACE.cx + s * FACE.gap, ey = FACE.cy;
  return flat(ribbon([[ex - 26, ey + 40], [ex - 10, ey + 49], [ex + 10, ey + 49], [ex + 26, ey + 40]], 5.5, 3), PS.bag); }), { op: 0.85 });
export function princessHead(look = -1, mood = {}) {
  const { tired = false, ...m } = mood;
  const f = face({ ...FACE, look: [look * 0.7, 0.08], iris: PS.iris, skin: PS.skin, lidColor: PS.skin, nose: false, mouth: 'smile', my: 62, lashes: true,
    brow: BROW, cheek: { dx: 118, dy: 52, r: 27, color: C.blush, op: 0.7 }, ...(tired ? { lid: 0.46 } : {}), ...m });
  // long hair behind: falls to the waist and flips outwards at the ends
  const hairBack = [
    piece(blob([[300, 40], [408, 54], [486, 118], [520, 218], [532, 300], [520, 360], [534, 430], [520, 490], [536, 550], [552, 600], [506, 640], [462, 610], [438, 540], [420, 470], [300, 452], [180, 470], [162, 540], [138, 610], [94, 640], [48, 600], [64, 550], [80, 490], [66, 430], [80, 360], [68, 300], [80, 218], [114, 118], [192, 54]]), PS.hair, { f: 'p0' }),
    // the flips
    layer('s1', [flat(ellipsePath(518, 606, 40, 34), PS.hair), flat(ellipsePath(82, 606, 40, 34), PS.hair)]),
    layer('t', [flat(ribbon(spiral(520, 604, 26, 1.1, 160, -1), 7, 3), PS.hairHi), flat(ribbon(spiral(80, 604, 26, 1.1, 20, 1), 7, 3), PS.hairHi),
      flat(ribbon([[490, 300], [502, 420], [492, 520]], 8, 4), PS.hairDeep), flat(ribbon([[110, 300], [98, 420], [108, 520]], 8, 4), PS.hairDeep)], { op: 0.7 }),
  ];
  const head = [
    piece(blob([[300, 150], [390, 160], [452, 214], [474, 302], [460, 374], [410, 422], [300, 438], [190, 422], [140, 374], [126, 302], [148, 214], [210, 160]]), PS.skin, { f: 'p1' }),
    // side-swept fringe, parted on the right of the picture, with side locks over the ears
    piece(blob([[120, 420], [94, 330], [98, 220], [150, 112], [300, 54], [450, 112], [502, 220], [506, 330], [480, 420], [476, 330], [466, 264], [446, 228], [414, 214], [398, 240], [376, 206], [334, 194], [282, 202], [236, 218], [196, 240], [164, 272], [148, 316], [140, 380]], 0.9), PS.hair, { f: 'p2' }),
    layer('t', [
      flat(ribbon([[370, 108], [318, 122], [262, 152], [222, 190]], 7, 3), PS.hairHi),
      flat(ribbon([[418, 128], [438, 170], [444, 214]], 6, 3), PS.hairHi),
    ], { op: 0.6 }),
    // small gold filigree tiara: one tall arch with a teardrop gem, two small ones, pearls on top
    layer('s1', [flat(blob([[226, 136], [232, 104], [258, 98], [276, 70], [300, 44], [324, 70], [342, 98], [368, 104], [374, 136], [300, 122]], 0.55), PS.gold)]),
    layer('t', [
      flat(blob([[300, 70], [314, 92], [300, 112], [286, 92]], 0.7), PS.gem),
      flat(ellipsePath(296, 90, 3.5, 6), '#d8f0ea', { op: 0.9 }),
      flat(ellipsePath(254, 116, 7), PS.rose), flat(ellipsePath(346, 116, 7), PS.rose),
      flat(ellipsePath(300, 40, 7.5), PS.pearl), flat(ellipsePath(256, 94, 6), PS.pearl), flat(ellipsePath(344, 94, 6), PS.pearl),
      flat(ribbon([[230, 132], [300, 120], [370, 132]], 6), PS.goldPale),
    ]),
    ...f.open,
    tired ? bags() : '',
  ];
  return { hairBack, head, blink: f.blink };
}

// ---- body ---------------------------------------------------------------------------
// Joints in the 600 x 900 drawing; s = -1 the arm/leg on the left of the picture (behind), +1 the front one.
// Arms are 15% longer than the prince's.
export const JOINT = {
  neck: [300, 450], hip: [300, 640],
  shoulder: (s) => [300 + s * 54, 484], elbow: (s) => [300 + s * 72, 574], hand: (s) => [300 + s * 84, 664],
  hipJ: (s) => [300 + s * 24, 646], knee: (s) => [300 + s * 25, 745], ankle: (s) => [300 + s * 26, 845],
};
const HEM = 856;
export function bodyParts() {
  const upper = (s) => {
    const p = JOINT.shoulder(s), e = JOINT.elbow(s), c = [p[0] + s * 6, p[1] + 10];
    return [
      piece(limb([p, [p[0] + s * 10, (p[1] + e[1]) / 2], e], 28, 25), PS.skin, { f: 'p0' }),
      // puffed sleeve with a cream band
      piece(blob([[c[0] - 34, c[1] + 4], [c[0] - 26, c[1] - 24], [c[0], c[1] - 34], [c[0] + 26, c[1] - 24], [c[0] + 34, c[1] + 4], [c[0] + 22, c[1] + 30], [c[0], c[1] + 36], [c[0] - 22, c[1] + 30]]), PS.gown, { f: 's1' }),
      layer('t', [flat(ribbon([[c[0] - 12, c[1] - 24], [c[0] - 6, c[1]], [c[0] - 8, c[1] + 24]], 4, 3), PS.gownDeep), flat(ribbon([[c[0] + 12, c[1] - 24], [c[0] + 6, c[1]], [c[0] + 8, c[1] + 24]], 4, 3), PS.gownDeep)], { op: 0.6 }),
      layer('t', [flat(ribbon([[c[0] - 26, c[1] + 26], [c[0], c[1] + 38], [c[0] + 26, c[1] + 26]], 9, 9), PS.lace)]),
    ];
  };
  const fore = (s) => {
    const e = JOINT.elbow(s), h = JOINT.hand(s);
    return [
      piece(limb([e, [h[0], h[1] - 6]], 25, 21), PS.skin, { f: 'p0' }),
      layer('t', [flat(ribbon([[h[0] - 11, h[1] - 22], [h[0], h[1] - 20], [h[0] + 11, h[1] - 22]], 5), PS.gold)]),
      layer('s1', [flat(ellipsePath(h[0], h[1], 17, 18), PS.skin)]),
    ];
  };
  const shin = (s) => {
    const k = JOINT.knee(s), a = JOINT.ankle(s);
    return [
      piece(limb([k, [a[0], a[1] - 6]], 24, 20), PS.stocking, { f: 'p0' }),
      // round slipper, toe turned outwards, with a little bow
      layer('s1', [flat(blob([[a[0] - s * 22, 889], [a[0] - s * 24, 856], [a[0] - s * 4, 838], [a[0] + s * 24, 846], [a[0] + s * 42, 872], [a[0] + s * 34, 890]], 0.85), PS.shoe)]),
      layer('t', [flat(ellipsePath(a[0] + s * 12, 852, 9, 6), PS.under), flat(ellipsePath(a[0] + s * 12, 852, 4), PS.rose), flat(ribbon([[a[0] - s * 20, 886], [a[0] + s * 10, 889], [a[0] + s * 36, 886]], 5), PS.shoeDeep)]),
    ];
  };
  const thigh = (s) => {
    const hp = JOINT.hipJ(s), k = JOINT.knee(s);
    return [piece(limb([[hp[0], hp[1] - 16], k], 34, 26), PS.stocking, { f: 'p0' })];
  };
  // the cream underskirt seen through the opening of the gown
  const panel = (() => {
    let d = 'M 288 566 L 312 566 C 330 650 352 760 372 ' + HEM;
    const xs = [372, 336, 300, 264, 228];
    for (let i = 0; i < xs.length - 1; i++) d += ` Q ${(xs[i] + xs[i + 1]) / 2} ${HEM + 16} ${xs[i + 1]} ${HEM}`;
    return d + ' C 248 760 270 650 288 566 Z';
  })();
  const edge = (s) => [[300 + s * 12, 566], [300 + s * 30, 660], [300 + s * 50, 760], [300 + s * 72, HEM - 2]];
  return {
    torso: [
      piece(blob([[288, 424], [312, 424], [315, 474], [285, 474]], 0.4), PS.skin, { f: 'p0' }),
      // the gown: a bell skirt with a scalloped hem
      piece(bell(256, 344, 548, 152, 448, HEM - 4, 8, 22), PS.gown, { f: 'p1' }),
      layer('t', [
        flat(ribbon([[262, 600], [226, 720], [196, HEM - 10]], 7, 10), PS.gownDeep),
        flat(ribbon([[338, 600], [374, 720], [404, HEM - 10]], 7, 10), PS.gownDeep),
      ], { op: 0.45 }),
      piece(panel, PS.under, { f: 'p2' }),
      layer('t', [flatStrip(`M 232 ${HEM - 14} Q 246 ${HEM - 2} 264 ${HEM - 12} Q 282 ${HEM - 2} 300 ${HEM - 12} Q 318 ${HEM - 2} 336 ${HEM - 12} Q 354 ${HEM - 2} 368 ${HEM - 14}`, PS.gownPale, 5)]),
      // sage ribbons along the opening, with rosebuds
      layer('s2', [flat(ribbon(edge(-1), 9, 12), PS.sage), flat(ribbon(edge(1), 9, 12), PS.sage)]),
      layer('t', [[-1, 0.3], [1, 0.3], [-1, 0.62], [1, 0.62], [-1, 0.92], [1, 0.92]].map(([s, t]) => {
        const y = 566 + t * (HEM - 566), x = 300 + s * (12 + t * 60);
        return [flat(ellipsePath(x - s * 6, y + 8, 7, 4.5), PS.sageDeep), rosebud(x, y, 9.5)];
      })),
      // bodice with a pointed waist, a soft square neckline with lace
      piece(blob([[256, 462], [344, 462], [354, 500], [350, 552], [300, 574], [250, 552], [246, 500]], 0.6), PS.gown, { f: 'p3' }),
      layer('t', [flat(blob([[268, 462], [332, 462], [334, 484], [300, 494], [266, 484]], 0.6), PS.skin)]),
      layer('t', [flat(ribbon([[262, 476], [282, 490], [300, 494], [318, 490], [338, 476]], 8), PS.lace)]),
      layer('t', [flat(ribbon([[252, 546], [276, 552], [300, 568], [324, 552], [348, 546]], 10, 10), PS.sage)]),
      layer('s1', [rosebud(300, 560, 13)]),
      layer('t', [flat(ellipsePath(300, 504, 6.5, 7.5), PS.pearl)]),
    ],
    upperBack: upper(-1), foreBack: fore(-1), upperFront: upper(1), foreFront: fore(1),
    thighBack: thigh(-1), shinBack: shin(-1), thighFront: thigh(1), shinFront: shin(1),
    // a small posy held upright in the front hand (the hand is drawn over the stems)
    flowers: (() => {
      const [hx, hy] = JOINT.hand(1);
      return [`<g transform="translate(${hx} ${hy}) scale(1.45) translate(${-hx} ${-hy})">`,
        layer('t', [flat(ribbon([[hx - 8, hy + 34], [hx - 4, hy - 30]], 6, 5), PS.sageDeep), flat(ribbon([[hx + 8, hy + 34], [hx + 4, hy - 30]], 6, 5), PS.sageDeep), flat(ribbon([[hx, hy + 38], [hx, hy - 30]], 6, 5), PS.sageDeep)]),
        layer('s1', [flat(blob([[hx - 40, hy - 40], [hx - 30, hy - 66], [hx - 10, hy - 52]], 0.8), PS.sage), flat(blob([[hx + 40, hy - 40], [hx + 30, hy - 66], [hx + 10, hy - 52]], 0.8), PS.sage)]),
        layer('s2', [rosebud(hx - 20, hy - 56, 17, PS.roseDeep, '#9c3a52'), rosebud(hx + 20, hy - 56, 17, PS.lace, PS.goldPale), rosebud(hx, hy - 82, 18, PS.rose, PS.roseDeep), rosebud(hx - 30, hy - 86, 12, PS.goldPale, PS.gold), rosebud(hx + 30, hy - 88, 13, PS.lace, PS.rose)]),
        layer('t', [flat(ribbon([[hx - 18, hy - 12], [hx, hy - 4], [hx + 18, hy - 12]], 9), PS.rose)]),
      '</g>'];
    })(),
  };
}
// pose: { back: [shoulder, elbow], front: [shoulder, elbow], legBack: [hip, knee], legFront: [hip, knee], flowers }, degrees clockwise
export function princessBody(pose = {}) {
  const { back = [6, 0], front = [-6, 0], legBack = [0, 0], legFront = [0, 0], flowers = false } = pose;
  const P = bodyParts();
  // the lower part first, the upper part over it, so the round upper end covers the joint
  const arm = (s, [sh, el], up, fo) => turn(sh, JOINT.shoulder(s), [turn(el, JOINT.elbow(s), fo), ...up]);
  const leg = (s, [hp, kn], th, sh) => turn(hp, JOINT.hipJ(s), [turn(kn, JOINT.knee(s), sh), ...th]);
  // the posy stays upright whatever the arm does
  const held = flowers ? [turn(-(front[0] + front[1]), JOINT.hand(1), P.flowers)] : [];
  return {
    back: group('arm-back', arm(-1, back, P.upperBack, P.foreBack), `data-pivot="${JOINT.shoulder(-1)}" data-hand="${JOINT.hand(-1)}"`),
    costume: group('costume', [leg(-1, legBack, P.thighBack, P.shinBack), leg(1, legFront, P.thighFront, P.shinFront), ...P.torso]),
    front: group('arm-front', arm(1, front, P.upperFront, [...held, ...P.foreFront]), `data-pivot="${JOINT.shoulder(1)}" data-hand="${JOINT.hand(1)}"`),
  };
}

// ---- the sheet entry ---------------------------------------------------------------
const B = (o) => ({ ...BROW, ...o });
export const character = {
  name: '公主', skeleton: '人形（头、长发、身体连长裙、带手肘的两臂、带膝盖的两腿）', neck: JOINT.neck, headCrop: [40, 0, 520, 480],
  layers({ look = -1, mood = {}, pose = {}, shut = false } = {}) {
    const h = princessHead(look, mood), b = princessBody(pose);
    return [
      { svg: svg(600, 900, [group('hair-back', h.hairBack)]), head: true },
      { svg: svg(600, 900, [b.back, b.costume]) },
      { svg: svg(600, 900, [group('head', h.head), shut ? group('shut', h.blink) : '']), head: true },
      { svg: svg(600, 900, [b.front]) },
    ];
  },
  moods: [
    ['平常', {}],
    ['微笑', { mood: { mouth: 'grin', lid: 0.16, brow: B({ dy: -62, tilt: -6, arch: 7 }) } }],
    ['惊讶', { look: 0, mood: { mouth: 'o', look: [0, -0.2], brow: B({ dy: -70, tilt: -7, arch: 8 }) } }],
    ['没睡好', { look: 0, mood: { tired: true, mouth: 'frown', look: [0, 0.5], brow: B({ dy: -50, tilt: -12, arch: 0 }) } }],
    ['害羞', { look: 1, mood: { mouth: 'smile', lid: 0.34, look: [0.6, 0.6], cheek: { dx: 118, dy: 52, r: 34, color: C.blush, op: 0.98 }, brow: B({ dy: -60, tilt: -8, arch: 3 }) } }],
    ['闭眼', { shut: true }],
  ],
  poses: [
    ['行屈膝礼', { look: 0, shut: true, mood: { mouth: 'smile' }, pose: { back: [14, 4], front: [-14, -4], legBack: [16, 10], legFront: [-4, -2] }, tilt: -9 }],
    ['揉腰喊疼', { look: 1, mood: { tired: true, mouth: 'frown', look: [0.4, 0.4], brow: B({ dy: -50, tilt: -12, arch: 0 }) }, pose: { back: [50, -100], front: [-34, 100] }, tilt: 7 }],
    ['挥手', { look: 1, mood: { mouth: 'grin' }, pose: { front: [-100, -40], back: [8, 0] }, tilt: 5 }],
    ['捧花', { look: 0, mood: { mouth: 'smile', look: [0, 0.4], cheek: { dx: 118, dy: 52, r: 32, color: C.blush, op: 0.9 } }, pose: { front: [-8, 96], back: [16, -30], flowers: true }, tilt: -4 }],
  ],
  palette: [['肤色', PS.skin], ['可可棕发', PS.hair], ['发丝深棕', PS.hairDeep], ['瞳色', PS.iris], ['杏色礼裙', PS.gown], ['裙褶深杏', PS.gownDeep], ['衬裙米白', PS.under], ['鼠尾草绿', PS.sage], ['玫瑰花苞', PS.rose], ['冠冕金', PS.gold], ['冠冕宝石', PS.gem], ['鞋子', PS.shoe]],
};

// ---- the rig: every moving part as its own drawing, bottom to top ---------------------
// Extra parts beyond the unified names:
//   lidsHalf  tired half-shut lids with shadows under the eyes (show: 'eyes', when: 'half')
//   flowers   a posy in the front hand (show: 'prop', when: 'flowers');
//             keep it upright by turning it back by the sum of the front arm's angles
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
  };
  const halfLid = (lid) => layer('t', eyes.map(([ex, ey]) => {
    const y = ey - eye[1] + 2 * eye[1] * lid;
    return flat(`M ${ex - eye[0] - 3} ${y} Q ${ex} ${y + eye[1] * 0.28} ${ex + eye[0] + 3} ${y} L ${ex + eye[0] + 3} ${ey - eye[1] - 3} Q ${ex} ${ey - eye[1] - 9} ${ex - eye[0] - 3} ${ey - eye[1] - 3} Z`, PS.skin);
  }));
  const h = princessHead(0, { mouth: 'none', brow: null, pupil: 0.001 }); // the head without the features that move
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
      body: eyes.map(([ex, ey]) => flat(ellipsePath(ex, ey, pupil, pupil * 1.06), PS.iris) + flat(ellipsePath(ex - pupil * 0.34, ey - pupil * 0.38, pupil * 0.3), '#fff', { op: 0.92 })) },
    { id: 'lidsHalf', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'half', body: [halfLid(0.46), bags()] },
    { id: 'lids', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'shut', body: [h.blink] },
    { id: 'browL', parent: 'head', pivot: [cx - gap, cy + BROW.dy], body: [layer('t', [brow(-1)])] },
    { id: 'browR', parent: 'head', pivot: [cx + gap, cy + BROW.dy], body: [layer('t', [brow(1)])] },
    ...Object.entries(mouths).map(([name, body]) => ({ id: `mouth-${name}`, parent: 'head', pivot: [cx, my], show: 'mouth', when: name, body: [body] })),
    { id: 'flowers', parent: 'foreFront', pivot: JOINT.hand(1), show: 'prop', when: 'flowers', upright: true, body: P.flowers },
    { id: 'foreFront', parent: 'upperFront', pivot: JOINT.elbow(1), body: P.foreFront },
    { id: 'upperFront', parent: 'torso', pivot: JOINT.shoulder(1), body: P.upperFront },
  ];
  // feet: where the soles touch the ground
  return { name: 'princess', size: [600, 900], root: 'torso', feet: [300, 890], parts: parts.map((p) => ({ ...p, svg: one(p.body), body: undefined })) };
}
