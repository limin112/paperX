// The Sea Witch (海巫) for The Little Mermaid. Same family proportions as Snow White and the
// mermaid (head half the height, wide face, big low-set eyes), her own touches: a tall ink-blue
// beehive with a wave fringe and side curls, a pink scallop-shell clip, sea-green eyeshadow on
// half-shut lids, pearls, a plum-black bodice, and six wine-red tentacles that
// curl at the tips like a skirt. A vain, theatrical auntie who loves her potions, not a monster.
// Skeleton "octopus": head, torso, two arms with elbows, six tentacles in two jointed parts.
import { C, blob, poly, ellipsePath, piece, flat, flatStrip, layer, ribbon, group, svg } from '../kit.mjs';
import { face } from '../cast.mjs';

export const SEA = {
  skin: '#f3cdb0', hair: '#2b3a6e', hairDeep: '#1b2550', hairHi: '#4c62a4',
  tent: '#a3324f', tentMid: '#8c2945', tentDeep: '#6f1f39', sucker: '#f7c9bc', suckerDeep: '#de8f88',
  bodice: '#33243b', gold: C.gold, pearl: '#f7efe1', shell: '#f5b3a1', shellDeep: '#dc7f72',
  iris: '#4a1830', lip: '#b3264c', shadow: '#5fa58c', blush: '#ee8670',
  goldPale: C.goldPale, glass: '#d7efe8', potion: '#6fd39a', potionDeep: '#3fae74', cork: C.woodPale,
};
const turn = (deg, at, body) => `<g${deg ? ` transform="rotate(${deg} ${at[0]} ${at[1]})"` : ''}>${Array.isArray(body) ? body.join('') : body}</g>`;
const rad = (d) => (d * Math.PI) / 180;
const rotPt = ([x, y], deg, [ox, oy]) => { const a = rad(deg), c = Math.cos(a), s = Math.sin(a); return [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c]; };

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
// A limb: a ribbon through the points with both ends round (a capsule), as one closed path,
// so turning it about either end never shows a corner.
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
// a scallop shell opening upward from its hinge at (cx, cy)
function shell(cx, cy, r, rot) {
  const rim = [];
  for (let i = 0; i <= 14; i++) { const a = rad(-160 + i * 10), k = i % 2 ? r * 0.9 : r; rim.push([cx + Math.cos(a) * k, cy + Math.sin(a) * k]); }
  const outline = blob([[cx - r * 0.34, cy + r * 0.06], ...rim, [cx + r * 0.34, cy + r * 0.06], [cx + r * 0.3, cy + r * 0.26], [cx - r * 0.3, cy + r * 0.26]], 0.55);
  const ribs = [-140, -115, -90, -65, -40].map((d) => `M ${cx} ${cy + r * 0.08} L ${cx + Math.cos(rad(d)) * r * 0.86} ${cy + Math.sin(rad(d)) * r * 0.86}`).join(' ');
  return [layer('s1', [flat(outline, SEA.shell)], { rot, at: [cx, cy] }), `<g transform="rotate(${rot} ${cx} ${cy})">${flatStrip(ribs, SEA.shellDeep, 3.2, { op: 0.8 })}</g>`, layer('t', [flat(ellipsePath(cx, cy + r * 0.12, r * 0.12), SEA.pearl)], { rot, at: [cx, cy] })];
}

// ---- head ------------------------------------------------------------------------
// her face at rest: smug half-lids with eyeshadow, lashes, high arched brows, a smirk
const FACE = { cx: 300, cy: 324, gap: 84, eye: [34, 38], pupil: 23 };
const MOUTH_SCALE = 1.3;
function mouthShapes(cx, my) {
  const lip = SEA.lip;
  return {
    smile: flat(`M ${cx - 17} ${my - 4} Q ${cx} ${my + 16} ${cx + 17} ${my - 4} Q ${cx} ${my + 4} ${cx - 17} ${my - 4} Z`, lip),
    grin: flat(`M ${cx - 26} ${my - 8} Q ${cx} ${my + 30} ${cx + 26} ${my - 8} Q ${cx} ${my - 1} ${cx - 26} ${my - 8} Z`, lip) + flat(`M ${cx - 20} ${my - 4} Q ${cx} ${my + 2} ${cx + 20} ${my - 4} Q ${cx} ${my + 9} ${cx - 20} ${my - 4} Z`, '#fff'),
    o: flat(ellipsePath(cx, my + 2, 9, 12), lip),
    frown: flat(`M ${cx - 16} ${my + 6} Q ${cx} ${my - 10} ${cx + 16} ${my + 6} Q ${cx} ${my - 2} ${cx - 16} ${my + 6} Z`, lip),
    smirk: flat(`M ${cx - 16} ${my + 3} Q ${cx + 2} ${my + 9} ${cx + 19} ${my - 7} Q ${cx + 3} ${my + 1} ${cx - 16} ${my + 3} Z`, lip),
  };
}
const bigMouth = (name, cx, my) => (mouthShapes(cx, my)[name] ? `<g transform="translate(${cx} ${my}) scale(${MOUTH_SCALE}) translate(${-cx} ${-my})">${mouthShapes(cx, my)[name]}</g>` : '');
const BROW = { dy: -60, len: 30, tilt: 1, w: 7, color: SEA.hairDeep, arch: 9 };
export function witchHead(look = -1, mood = {}) {
  const o = { ...FACE, look: [look * 0.7, 0.1], iris: SEA.iris, skin: SEA.skin, nose: false, mouth: 'smirk', my: 62, mouthColor: SEA.lip,
    lid: 0.3, lidColor: SEA.shadow, lashes: true, brow: BROW, cheek: { dx: 118, dy: 52, r: 30, color: SEA.blush, op: 0.72 }, ...mood };
  const f = face({ ...o, mouth: 'none' });
  const head = [
    // a round bun on top, then the big bouffant behind the face
    piece(blob([[300, 4], [372, 12], [410, 52], [400, 108], [300, 132], [200, 108], [190, 52], [228, 12]]), SEA.hair, { f: 'p0' }),
    layer('t', [flat(ribbon(spiral(300, 62, 52, 1.6, 160, 1), 9, 4), SEA.hairHi)], { op: 0.65 }),
    piece(blob([[300, 82], [392, 88], [458, 120], [500, 182], [520, 262], [526, 320], [512, 372], [470, 414], [300, 330], [130, 414], [88, 372], [74, 320], [80, 262], [100, 182], [142, 114], [208, 88]]), SEA.hair, { f: 'p1' }),
    // fat rolled curls by the cheeks
    layer('s1', [flat(ellipsePath(100, 394, 48, 46), SEA.hair), flat(ellipsePath(500, 394, 48, 46), SEA.hair)]),
    layer('t', [flat(ribbon(spiral(100, 394, 34, 1.3, -60, 1), 8, 3), SEA.hairHi), flat(ribbon(spiral(500, 394, 34, 1.3, 240, -1), 8, 3), SEA.hairHi)], { op: 0.7 }),
    // a round, chubby-cheeked face
    piece(blob([[300, 150], [392, 158], [454, 210], [480, 296], [478, 372], [436, 424], [300, 446], [164, 424], [122, 372], [120, 296], [146, 210], [208, 158]]), SEA.skin, { f: 'p1' }),
    // a big wave sweeping across the forehead
    piece(blob([[134, 384], [104, 292], [112, 206], [160, 140], [230, 108], [300, 100], [380, 108], [444, 140], [492, 206], [500, 292], [470, 384], [462, 312], [446, 254], [410, 220], [362, 212], [322, 222], [288, 210], [240, 194], [192, 208], [158, 250], [142, 312]], 0.9), SEA.hair, { f: 'p2' }),
    layer('t', [flat(ribbon([[146, 250], [176, 174], [250, 130], [330, 128], [404, 156], [452, 214]], 8, 4), SEA.hairHi), flat(ribbon([[206, 186], [276, 160], [350, 172], [404, 200]], 7, 3), SEA.hairHi)], { op: 0.55 }),
    // a band of pearls where the bun meets the bouffant, and a scallop shell on the bun
    layer('t', Array.from({ length: 11 }, (_, i) => { const a = rad(200 + i * 14); return flat(ellipsePath(300 + Math.cos(a) * 112, 150 + Math.sin(a) * 52, 7), SEA.pearl); })),
    ...shell(386, 60, 46, 26),
    // eyeshadow: a crescent over each eye with a little wing at the outer corner
    layer('t', [-1, 1].map((s) => { const ex = FACE.cx + s * FACE.gap, ey = FACE.cy;
      return flat(blob([[ex - s * 38, ey + 2], [ex - s * 41, ey - 24], [ex - s * 22, ey - 45], [ex, ey - 50], [ex + s * 24, ey - 45], [ex + s * 42, ey - 28], [ex + s * 54, ey - 14], [ex + s * 38, ey + 2], [ex, ey - 4]], 0.8), SEA.shadow); })),
    ...f.open,
    bigMouth(o.mouth, FACE.cx, FACE.cy + o.my),
  ];
  return { head, blink: f.blink };
}

// ---- body ------------------------------------------------------------------------
// Joints, in the 600 x 900 drawing. Every part below is drawn in the rest pose around them.
export const JOINT = { neck: [300, 450], hip: [300, 556], shoulder: (s) => [300 + s * 54, 484], elbow: (s) => [300 + s * 72, 574], hand: (s) => [300 + s * 84, 664] };
// Six tentacles, left to right in the picture. root: where it leaves the skirt; a: its angle from
// straight down (+ = toward the right); la: length of the first segment; k: size of the curl.
const TENTS = [
  { x: 248, a: -64, la: 96, k: 0.86, w: 46, c: SEA.tentDeep },
  { x: 270, a: -38, la: 108, k: 0.94, w: 48, c: SEA.tentMid },
  { x: 291, a: -13, la: 116, k: 1, w: 50, c: SEA.tent },
  { x: 309, a: 13, la: 116, k: 1, w: 50, c: SEA.tent },
  { x: 330, a: 38, la: 108, k: 0.94, w: 48, c: SEA.tentMid },
  { x: 352, a: 64, la: 96, k: 0.86, w: 46, c: SEA.tentDeep },
].map((t) => {
  const s = Math.sign(t.a), d = [Math.sin(rad(t.a)), Math.cos(rad(t.a))], o = [s * Math.cos(rad(t.a)), -s * Math.sin(rad(t.a))];
  const root = [t.x, 566], at = (u, v) => [root[0] + u * d[0] + v * o[0], root[1] + u * d[1] + v * o[1]];
  return { ...t, s, o, root, at, joint: at(t.la, 0) };
});
// back to front: the outer pair, the middle pair, the front pair
const DEPTH = [0, 5, 1, 4, 2, 3];
function tentacle(t) {
  const { at, la, k, w, c } = t;
  const wJ = w * 0.72, wB = wJ - 5;
  const curl = [[0, 0], [36, 0], [70, 6], [94, 22], [102, 44], [92, 62], [74, 62], [66, 48], [76, 39]].map(([u, v]) => at(la + u * k, v * k));
  const A = [[0, 0], [la * 0.5, -4], [la, 0]].map(([u, v]) => at(u, v));
  // suckers ride on the side the tip curls toward
  const suckers = (pts, w0, w1, from, to, n) => {
    const S = spline(pts), side = Math.sign(S[1].n[0] * t.o[0] + S[1].n[1] * t.o[1]) || 1;
    return Array.from({ length: n }, (_, i) => {
      const f = from + ((to - from) * i) / Math.max(1, n - 1), q = S[Math.round(f * (S.length - 1))], ww = w0 + (w1 - w0) * f, r = Math.max(2.6, ww * 0.15);
      const x = q.p[0] + q.n[0] * side * ww * 0.24, y = q.p[1] + q.n[1] * side * ww * 0.24;
      return flat(ellipsePath(x, y, r), SEA.sucker) + flat(ellipsePath(x, y, r * 0.42), SEA.suckerDeep);
    });
  };
  return {
    b: [piece(limb(curl, wB, 7), c, { f: 'p1' }), layer('t', suckers(curl, wB, 7, 0.12, 0.78, 6))],
    a: [piece(limb(A, w, wJ), c, { f: 'p2' }), layer('t', suckers(A, w, wJ, 0.45, 0.92, 3))],
  };
}
// The body as separate parts (arrays of SVG strings), s = -1 for the back arm, +1 for the front arm.
export function bodyParts() {
  const upper = (s) => { const p = JOINT.shoulder(s), e = JOINT.elbow(s); return [piece(limb([p, [p[0] + s * 9, (p[1] + e[1]) / 2], e], 33, 29), SEA.skin, { f: 'p0' })]; };
  const fore = (s) => {
    const e = JOINT.elbow(s), h = JOINT.hand(s);
    return [piece(limb([e, [h[0], h[1] - 4]], 28, 23), SEA.skin, { f: 'p0' }), layer('t', [flat(ellipsePath(h[0] - s * 1, h[1] - 18, 13.5, 5.5), SEA.gold), flat(ellipsePath(h[0] - s * 2, h[1] - 9, 12.5, 4.5), SEA.gold)]),
      layer('s1', [flat(ellipsePath(h[0], h[1] + 4, 17, 17), SEA.skin)]), layer('t', [flat(ellipsePath(h[0] - s * 7, h[1] + 17, 4, 3), SEA.lip), flat(ellipsePath(h[0] + s * 2, h[1] + 20, 4, 3), SEA.lip)])];
  };
  const skirt = (() => {
    let d = 'M 254 534 Q 300 524 346 534 L 404 600';
    const xs = [404, 370, 336, 300, 264, 230, 196];
    for (let i = 0; i < xs.length - 1; i++) d += ` Q ${(xs[i] + xs[i + 1]) / 2} ${620 - (i % 3 === 1 ? 2 : 0)} ${xs[i + 1]} 600`;
    return d + ' Z';
  })();
  const T = {};
  TENTS.forEach((t, i) => { const p = tentacle(t); T[`tentacle${i + 1}`] = p.a; T[`tentacle${i + 1}b`] = p.b; });
  return {
    ...T,
    torso: [
      piece(blob([[286, 424], [314, 424], [318, 466], [282, 466]], 0.4), SEA.skin, { f: 'p0' }),
      piece(blob([[258, 452], [342, 452], [368, 480], [372, 524], [356, 556], [244, 556], [228, 524], [232, 480]], 0.6), SEA.skin, { f: 'p1' }),
      // the scalloped skirt the tentacles come out from under
      piece(skirt, SEA.tentDeep, { f: 'p2' }),
      layer('t', [flatStrip('M 204 604 Q 213 618 230 604 Q 247 618 264 604 Q 282 620 300 604 Q 318 620 336 604 Q 353 618 370 604 Q 387 618 396 604', SEA.sucker, 4.5, { op: 0.9 })]),
      // bodice with a sweetheart neckline and gold trim, belt with a pearl
      piece(blob([[238, 502], [268, 490], [300, 504], [332, 490], [362, 502], [368, 532], [356, 552], [244, 552], [232, 532]], 0.7), SEA.bodice, { f: 'p3' }),
      layer('t', [flat(ribbon([[240, 502], [268, 492], [300, 506], [332, 492], [360, 502]], 6, 6), SEA.gold)]),
      layer('s1', [flat(blob([[240, 540], [360, 540], [364, 556], [236, 556]], 0.4), SEA.gold)]),
      layer('t', [flat(ellipsePath(300, 548, 11), SEA.pearl), flat(ellipsePath(296, 544, 3.5), '#fff')]),
      // pearl necklace with a drop
      layer('t', [[266, 466], [276, 474], [288, 479], [300, 481], [312, 479], [324, 474], [334, 466]].map(([x, y]) => flat(ellipsePath(x, y, 6.5), SEA.pearl)).concat([flat(ellipsePath(300, 494, 8, 10), SEA.pearl)])),
    ],
    upperBack: upper(-1), foreBack: fore(-1), upperFront: upper(1), foreFront: fore(1),
    // a puff of sparkles over the front hand, for casting spells
    magic: (() => {
      const [hx, hy] = JOINT.hand(1);
      const star4 = (x, y, r) => blob([[x, y - r], [x + r * 0.22, y - r * 0.22], [x + r, y], [x + r * 0.22, y + r * 0.22], [x, y + r], [x - r * 0.22, y + r * 0.22], [x - r, y], [x - r * 0.22, y - r * 0.22]], 0.35);
      return [`<g transform="translate(${hx} ${hy}) scale(1.5) translate(${-hx} ${-hy})">`,
        layer('t', [flat(ribbon(spiral(hx + 6, hy - 40, 30, 1.2, 90, -1), 9, 3), SEA.potion)], { op: 0.8 }),
        layer('s1', [flat(star4(hx + 28, hy - 74, 20), SEA.goldPale), flat(star4(hx - 18, hy - 58, 12), SEA.potion), flat(star4(hx + 44, hy - 30, 11), SEA.goldPale)]),
        layer('t', [[hx + 2, hy - 92, 5], [hx + 52, hy - 60, 4], [hx - 8, hy - 30, 3.5], [hx + 30, hy - 104, 3]].map(([x, y, r]) => flat(ellipsePath(x, y, r), '#dff8e8'))),
      '</g>'];
    })(),
    // a little potion bottle, upright in the front hand (the hand is drawn over its base)
    potion: (() => {
      const [hx, hy] = JOINT.hand(1), cy = hy - 30;
      return [`<g transform="translate(${hx} ${hy}) scale(1.3) translate(${-hx} ${-hy})">`,
        piece(blob([[hx - 8, cy - 50], [hx + 8, cy - 50], [hx + 8, cy - 24], [hx + 24, cy - 8], [hx + 26, cy + 14], [hx + 12, cy + 28], [hx - 12, cy + 28], [hx - 26, cy + 14], [hx - 24, cy - 8], [hx - 8, cy - 24]], 0.6), SEA.glass, { f: 's2' }),
        layer('t', [flat(blob([[hx - 24, cy], [hx - 10, cy - 6], [hx + 4, cy + 1], [hx + 24, cy - 4], [hx + 24, cy + 14], [hx + 11, cy + 26], [hx - 11, cy + 26], [hx - 24, cy + 14]], 0.8), SEA.potion), flat(ellipsePath(hx + 8, cy + 12, 4), '#dff8e8'), flat(ellipsePath(hx - 6, cy + 4, 3), '#dff8e8'), flat(ellipsePath(hx + 1, cy - 14, 2.4), SEA.potion)]),
        layer('t', [flat(blob([[hx - 10, cy - 62], [hx + 10, cy - 62], [hx + 9, cy - 46], [hx - 9, cy - 46]], 0.5), SEA.cork), flat(ellipsePath(hx - 15, cy - 2, 3, 9), '#fff', { op: 0.75 })]),
      '</g>'];
    })(),
  };
}

// pose: { back: [shoulder, elbow], front: [shoulder, elbow], tent: [[root, curl] x 6, left to right], potion }
// in degrees, clockwise on screen
const REST = [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0]];
export function witchBody(pose = {}) {
  const { back = [26, -10], front = [-26, 10], tent = REST, potion = false, magic = false } = pose;
  const P = bodyParts();
  const arm = (s, [sh, el], up, fo) => turn(sh, JOINT.shoulder(s), [...up, turn(el, JOINT.elbow(s), fo)]);
  const tents = DEPTH.map((i) => { const t = TENTS[i], [a, b] = tent[i] ?? [0, 0]; return turn(a, t.root, [turn(b, t.joint, P[`tentacle${i + 1}b`]), ...P[`tentacle${i + 1}`]]); });
  // the bottle stays upright whatever the arm does
  const held = [potion && P.potion, magic && P.magic].filter(Boolean).map((b) => turn(-(front[0] + front[1]), JOINT.hand(1), b));
  const fore = [...held, ...P.foreFront];
  return {
    tentacles: group('tentacles', tents),
    back: group('arm-back', arm(-1, back, P.upperBack, P.foreBack), `data-pivot="${JOINT.shoulder(-1)}" data-hand="${JOINT.hand(-1)}"`),
    costume: group('costume', P.torso),
    front: group('arm-front', arm(1, front, P.upperFront, fore), `data-pivot="${JOINT.shoulder(1)}" data-hand="${JOINT.hand(1)}"`),
  };
}

// ---- the rig: every moving part as its own drawing, with its joint and its parent ----
// Same contract as mermaidRig() in ../mermaid.mjs. Extra parts beyond the unified names:
//   lidsHalf     her smug half-shut lids (show: 'eyes', when: 'half')
//   mouth-smirk  her resting mouth (show: 'mouth')
//   potion       the bottle in the front hand (show: 'prop', when: 'potion')
//   magic        sparkles over the front hand (show: 'prop', when: 'magic')
//                keep props upright by turning them back by the sum of the front arm's angles
export function rig() {
  const P = bodyParts();
  const { cx, cy, gap, eye, pupil } = FACE;
  const one = (body) => svg(600, 900, body);
  const eyes = [-1, 1].map((s) => [cx + s * gap, cy, s]);
  const brow = (s) => { const ex = cx + s * gap, y = cy + BROW.dy, l = BROW.len * 0.55; return flat(ribbon([[ex - s * l, y + BROW.tilt], [ex, y - BROW.arch], [ex + s * l, y - BROW.tilt * 0.6]], BROW.w, BROW.w * 0.55), BROW.color); };
  const my = cy + 62, mouths = Object.fromEntries(Object.keys(mouthShapes(cx, my)).map((k) => [k, bigMouth(k, cx, my)]));
  const halfLid = (lid) => layer('t', eyes.map(([ex, ey]) => {
    const y = ey - eye[1] + 2 * eye[1] * lid;
    return flat(`M ${ex - eye[0] - 3} ${y} Q ${ex} ${y + eye[1] * 0.28} ${ex + eye[0] + 3} ${y} L ${ex + eye[0] + 3} ${ey - eye[1] - 3} Q ${ex} ${ey - eye[1] - 9} ${ex - eye[0] - 3} ${ey - eye[1] - 3} Z`, SEA.shadow);
  }));
  const h = witchHead(0, { mouth: 'none', brow: null, pupil: 0.001, lid: 0 }); // the head without the features that move
  const tentParts = DEPTH.flatMap((i) => {
    const t = TENTS[i], id = `tentacle${i + 1}`;
    return [{ id: `${id}b`, parent: id, pivot: t.joint, body: P[`${id}b`] }, { id, parent: 'torso', pivot: t.root, body: P[id] }];
  });
  const parts = [
    ...tentParts,
    { id: 'upperBack', parent: 'torso', pivot: JOINT.shoulder(-1), body: P.upperBack },
    { id: 'foreBack', parent: 'upperBack', pivot: JOINT.elbow(-1), body: P.foreBack },
    { id: 'torso', parent: null, pivot: JOINT.hip, body: P.torso },
    { id: 'head', parent: 'torso', pivot: JOINT.neck, body: h.head },
    { id: 'pupils', parent: 'head', pivot: [cx, cy], slide: [eye[0] - pupil - 1, eye[1] - pupil - 1],
      body: eyes.map(([ex, ey]) => flat(ellipsePath(ex, ey, pupil, pupil * 1.06), SEA.iris) + flat(ellipsePath(ex - pupil * 0.34, ey - pupil * 0.38, pupil * 0.3), '#fff', { op: 0.92 })) },
    { id: 'lidsHalf', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'half', body: [halfLid(0.3)] },
    { id: 'lids', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'shut',
      body: [layer('t', eyes.map(([ex, ey]) => flat(ellipsePath(ex, ey, eye[0] + 2.5, eye[1] + 2.5), SEA.skin))), ...eyes.map(([ex, ey]) => flatStrip(`M ${ex - eye[0] + 2} ${ey + 3} Q ${ex} ${ey + eye[1] * 0.55} ${ex + eye[0] - 2} ${ey + 3}`, C.ink, 4.2))] },
    { id: 'browL', parent: 'head', pivot: [cx - gap, cy + BROW.dy], body: [layer('t', [brow(-1)])] },
    { id: 'browR', parent: 'head', pivot: [cx + gap, cy + BROW.dy], body: [layer('t', [brow(1)])] },
    ...Object.entries(mouths).map(([name, body]) => ({ id: `mouth-${name}`, parent: 'head', pivot: [cx, my], show: 'mouth', when: name, body: [body] })),
    { id: 'potion', parent: 'foreFront', pivot: JOINT.hand(1), show: 'prop', when: 'potion', upright: true, body: P.potion },
    { id: 'magic', parent: 'foreFront', pivot: JOINT.hand(1), show: 'prop', when: 'magic', upright: true, body: P.magic },
    { id: 'upperFront', parent: 'torso', pivot: JOINT.shoulder(1), body: P.upperFront },
    { id: 'foreFront', parent: 'upperFront', pivot: JOINT.elbow(1), body: P.foreFront },
  ];
  return { name: 'sea-witch', size: [600, 900], root: 'torso', defaults: { eyes: 'half', mouth: 'smirk' }, feet: [300, 800], parts: parts.map((p) => ({ ...p, svg: one(p.body), body: undefined })) };
}

// ---- what the sheet tool needs (same shape as the entries in ../characters.mjs) ----
const browM = (o) => ({ brow: { ...BROW, ...o } });
export const character = {
  name: '海巫', skeleton: '章鱼（头、身体、带手肘的两臂、六条两节触手）', neck: JOINT.neck, headCrop: [30, 0, 540, 500],
  layers({ look = -1, mood = {}, pose = {}, shut = false } = {}) {
    const h = witchHead(look, mood), b = witchBody(pose);
    return [
      { svg: svg(600, 900, [b.tentacles, b.back, b.costume]) },
      { svg: svg(600, 900, [group('head', h.head), shut ? group('shut', h.blink) : '']), head: true },
      { svg: svg(600, 900, [b.front]) },
    ];
  },
  moods: [
    ['平常', {}],
    ['得意', { look: 0, mood: { mouth: 'grin', lid: 0.42, look: [0, -0.1], ...browM({ dy: -66, arch: 12, tilt: -2 }) } }],
    ['坏笑', { look: 1, mood: { mouth: 'smirk', lid: 0.5, look: [0.9, 0.4], ...browM({ dy: -54, tilt: 8, arch: 6 }) } }],
    ['生气', { look: 0, mood: { mouth: 'frown', lid: 0.24, look: [0, 0.2], ...browM({ dy: -48, len: 32, tilt: 14, w: 8, arch: 1 }) } }],
    ['惊讶', { look: 0, mood: { mouth: 'o', lid: 0, look: [0, -0.2], ...browM({ dy: -72, arch: 11, tilt: -4 }) } }],
    ['闭眼', { shut: true, mood: { mouth: 'smile', lid: 0, lidColor: SEA.skin } }],
  ],
  poses: [
    ['施法', { look: 1, mood: { mouth: 'grin', lid: 0.2, look: [0.6, -0.6] }, pose: { front: [-68, -44], back: [70, 30], magic: true, tent: [[14, 22], [8, 14], [-6, -8], [6, 8], [-8, -14], [-14, -22]] }, tilt: 5 }],
    ['招手引诱', { look: 1, mood: { mouth: 'smirk', lid: 0.46, look: [0.8, 0.1] }, pose: { front: [-62, -70], back: [10, 0], tent: [[-8, -10], [4, 10], [6, 6], [10, 16], [-4, 18], [-10, -20]] }, tilt: 9 }],
    ['叉腰', { look: -1, mood: { mouth: 'smirk', lid: 0.38, ...browM({ tilt: 6 }) }, pose: { back: [52, -104], front: [-52, 104], tent: [[10, 14], [4, 6], [0, 0], [0, 0], [-4, -6], [-10, -14]] }, tilt: -6 }],
    ['捧着药瓶', { look: 1, mood: { mouth: 'grin', lid: 0.36, look: [0.5, -0.5] }, pose: { front: [-46, 58], back: [26, -10], potion: true, tent: [[6, 10], [0, 0], [4, 8], [-6, -10], [0, 0], [-6, -10]] }, tilt: 4 }],
  ],
  palette: [['肤色', SEA.skin], ['墨蓝发', SEA.hair], ['发丝深蓝', SEA.hairDeep], ['海绿眼影', SEA.shadow], ['唇色', SEA.lip], ['触手酒红', SEA.tent], ['触手深红', SEA.tentDeep], ['吸盘', SEA.sucker], ['胸衣', SEA.bodice], ['扇贝粉', SEA.shell], ['珍珠', SEA.pearl], ['药水绿', SEA.potion]],
};
