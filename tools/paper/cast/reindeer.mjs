// The reindeer (驯鹿) of The Snow Queen, who carries Gerda to Lapland. A four-legged animal seen
// from the side, walking to the right, with its head turned to look at us so it keeps the family
// face (big low-set eyes). Its own silhouette: wide branching antlers, a shaggy cream chest mane,
// a dark round nose (not a red one), a woven collar with little bells.
// Skeleton "quadruped": torso (root), neck1, head, legFrontL, legFrontR, legBackL, legBackR, tail.
// L legs are the far side (drawn behind the body, a shade darker), R legs the near side.
import { C, blob, rrect, ellipsePath, piece, flat, flatStrip, layer, ribbon, group, svg } from '../kit.mjs';
import { face } from '../cast.mjs';

export const RD = {
  fur: '#9a6a48', furDeep: '#7d5539', furFar: '#86593c', belly: '#dcc4a2', mane: C.cream, maneShade: '#e6d6bd',
  muzzle: '#e2cdb0', nose: '#3a2a26', iris: '#3a2618', antler: '#cfac80', antlerDeep: '#a9845a',
  hoof: C.woodDeep, collar: C.red, stripe: C.teal, stripe2: C.mustard, bell: C.gold, earIn: '#e7b9a2',
};
const turn = (deg, at, body) => `<g${deg ? ` transform="rotate(${deg} ${at[0]} ${at[1]})"` : ''}>${Array.isArray(body) ? body.join('') : body}</g>`;

// ---- joints --------------------------------------------------------------------------
// Drawn in its own coordinates (J0), then the whole animal is moved DX to the left so the big
// head has room on the right, and the head is drawn K times larger about its base HB.
const J0 = {
  torso: [300, 590], neck: [430, 548], head: [452, 392], tail: [128, 548],
  legFrontL: [418, 612], legFrontR: [442, 622], legBackL: [176, 612], legBackR: [204, 622],
};
const DX = -34, K = 1.28, HB = [452, 392];
const sh = (body) => `<g transform="translate(${DX} 0)">${[].concat(body).join('')}</g>`;
const hs = (body) => `<g transform="translate(${HB[0]} ${HB[1]}) scale(${K}) translate(${-HB[0]} ${-HB[1]})">${[].concat(body).join('')}</g>`;
const hp = ([x, y]) => [HB[0] + (x - HB[0]) * K + DX, HB[1] + (y - HB[1]) * K];
export const JOINT = Object.fromEntries(Object.entries(J0).map(([k, [x, y]]) => [k, [x + DX, y]]));

// ---- head: turned to the viewer --------------------------------------------------------
const FACE = { cx: 460, cy: 292, gap: 46, eye: [21, 24], pupil: 15 };
const MY = 70;
const BROW = { dy: -36, len: 18, tilt: -2, w: 5, color: RD.furDeep, arch: 3 };
function antler(s) {
  // s = -1 left antler, +1 right; a main beam with three tines
  const x0 = FACE.cx + s * 34, y0 = 214;
  const beam = [[x0, y0], [x0 + s * 20, 172], [x0 + s * 28, 136], [x0 + s * 46, 110]];
  return [
    flat(ribbon(beam, 16, 9), RD.antler),
    flat(ribbon([[x0 + s * 18, 176], [x0 + s * 46, 162], [x0 + s * 62, 140]], 11, 6), RD.antler),
    flat(ribbon([[x0 + s * 26, 140], [x0 + s * 12, 116], [x0 + s * 10, 94]], 10, 5), RD.antler),
    flat(ribbon([[x0 + s * 10, 190], [x0 - s * 6, 168], [x0 - s * 10, 146]], 9, 5), RD.antler),
  ];
}
export function reindeerHead(look = 0, mood = {}) {
  const f = face({ ...FACE, look: [look * 0.6, 0.1], iris: RD.iris, skin: RD.fur, lidColor: RD.fur, nose: false, mouth: 'smile', my: MY,
    brow: BROW, cheek: { dx: 62, dy: 34, r: 15, color: C.blush, op: 0.55 }, ...mood });
  const { cx, cy } = FACE;
  const head = [
    // antlers behind, then the ears
    layer('s2', [...antler(-1), ...antler(1)]),
    layer('t', [flat(ribbon([[cx - 40, 206], [cx - 54, 160]], 4, 2), RD.antlerDeep), flat(ribbon([[cx + 40, 206], [cx + 54, 160]], 4, 2), RD.antlerDeep)], { op: 0.7 }),
    layer('s1', [flat(blob([[cx - 62, 250], [cx - 102, 228], [cx - 118, 240], [cx - 100, 260], [cx - 66, 272]], 0.9), RD.fur), flat(blob([[cx + 62, 250], [cx + 102, 228], [cx + 118, 240], [cx + 100, 260], [cx + 66, 272]], 0.9), RD.fur)]),
    layer('t', [flat(blob([[cx - 70, 254], [cx - 98, 240], [cx - 106, 246], [cx - 94, 256], [cx - 72, 264]], 0.9), RD.earIn), flat(blob([[cx + 70, 254], [cx + 98, 240], [cx + 106, 246], [cx + 94, 256], [cx + 72, 264]], 0.9), RD.earIn)]),
    // round head, a pale muzzle and a dark nose
    piece(blob([[cx, 206], [cx + 56, 216], [cx + 82, 260], [cx + 80, 320], [cx + 60, 372], [cx, 392], [cx - 60, 372], [cx - 80, 320], [cx - 82, 260], [cx - 56, 216]]), RD.fur, { f: 'p1' }),
    layer('s1', [flat(ellipsePath(cx, 350, 50, 38), RD.muzzle)]),
    layer('t', [flat(blob([[cx, 222], [cx + 14, 236], [cx, 252], [cx - 14, 236]], 0.8), RD.mane)], { op: 0.9 }),
    ...f.open,
    layer('t', [flat(ellipsePath(cx, 334, 19, 13), RD.nose), flat(ellipsePath(cx - 6, 329, 6, 3.5), '#fff')]),
  ];
  return { head: [sh(hs(head))], blink: sh(hs(f.blink)) };
}

// ---- body ---------------------------------------------------------------------------
function leg(id) {
  const [x, y] = J0[id];
  const front = id.startsWith('legFront'), near = id.endsWith('R');
  const c = near ? RD.fur : RD.furFar;
  // front legs fall straight; back legs have a hock that kinks back
  const pts = front ? [[x, y - 10], [x + 4, y + 110], [x, y + 200], [x + 2, 856]] : [[x, y - 10], [x + 8, y + 96], [x - 10, y + 176], [x - 4, 856]];
  const top = front ? ellipsePath(x, y + 20, 34, 52) : ellipsePath(x + 4, y + 10, 46, 64);
  return [
    layer('p0', [flat(ribbon(pts, 40, 19), c), ...(near ? [flat(top, c)] : [])]),
    layer('s1', [flat(blob([[pts[3][0] - 16, 886], [pts[3][0] - 14, 856], [pts[3][0] + 14, 856], [pts[3][0] + 18, 886], [pts[3][0] + 2, 880]], 0.6), RD.hoof)]),
    layer('t', [flat(ribbon([[pts[3][0] - 11, 846], [pts[3][0] + 13, 846]], 7), RD.maneShade)], { op: 0.9 }),
  ];
}
export function bodyParts() {
  const raw = {
    tail: [layer('s1', [flat(blob([[136, 540], [108, 520], [92, 534], [100, 560], [128, 566]], 0.9), RD.mane)])],
    legFrontL: leg('legFrontL'), legBackL: leg('legBackL'),
    torso: [
      piece(blob([[150, 520], [236, 500], [340, 504], [430, 510], [470, 556], [470, 626], [430, 664], [330, 672], [230, 670], [150, 650], [118, 600], [122, 548]], 0.8), RD.fur, { f: 'p1' }),
      layer('s2', [flat(blob([[200, 640], [300, 660], [400, 652], [420, 668], [300, 684], [190, 668]], 0.8), RD.belly)]),
      layer('t', [flat(ribbon([[160, 530], [240, 514], [330, 516]], 7, 3), RD.furDeep)], { op: 0.5 }),
    ],
    legBackR: leg('legBackR'), legFrontR: leg('legFrontR'),
    neck1: [
      piece(ribbon([[424, 600], [438, 500], [452, 396]], 104, 72), RD.fur, { f: 'p2' }),
      // shaggy cream mane on the chest
      layer('s1', [flat(blob([[404, 440], [470, 430], [492, 486], [496, 560], [480, 612], [462, 590], [452, 626], [430, 596], [414, 620], [404, 560]], 0.85), RD.mane)]),
      layer('t', [flat(ribbon([[430, 500], [438, 560]], 4, 2), RD.maneShade), flat(ribbon([[462, 500], [470, 572]], 4, 2), RD.maneShade)]),
      // woven collar with bells
      layer('s2', [flat(ribbon([[392, 470], [444, 486], [500, 470]], 22), RD.collar)]),
      layer('t', [flat(ribbon([[394, 466], [444, 481], [498, 466]], 5), RD.stripe2), flat(ribbon([[394, 476], [444, 491], [498, 476]], 4), RD.stripe), ...[[412, 498], [446, 506], [480, 498]].map(([x, y]) => flat(ellipsePath(x, y, 9), RD.bell)), ...[[412, 502], [446, 510], [480, 502]].map(([x, y]) => flat(ellipsePath(x, y, 2.5), RD.furDeep))]),
    ],
  };
  return Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, [sh(v)]]));
}
// pose: { legs: { legFrontL, legFrontR, legBackL, legBackR }, neck, tail, lean } in degrees (clockwise)
export function reindeerBody(pose = {}) {
  const { legs = {}, neck = 0, tail = 0, lean = 0 } = pose;
  const P = bodyParts();
  const L = (id) => turn(legs[id] ?? 0, JOINT[id], P[id]);
  return {
    back: group('body-back', [turn(tail, JOINT.tail, P.tail), L('legFrontL'), L('legBackL'), ...P.torso, L('legBackR'), L('legFrontR')]),
    neck: (headBody) => turn(neck, JOINT.neck, [...P.neck1, headBody]),
    lean,
  };
}

// ---- the sheet entry ---------------------------------------------------------------
// The head turns with the neck, so the head and neck are drawn together in one layer; tilt is
// applied by the sheet about the head joint.
const B = (o) => ({ ...BROW, ...o });
export const character = {
  name: '驯鹿', skeleton: '四足（身体、脖子、头、四条腿、尾巴）', neck: JOINT.head, headCrop: [250, 60, 340, 400], thumbCrop: [190, 0, 410, 615],
  layers({ look = 0, mood = {}, pose = {}, shut = false } = {}) {
    const h = reindeerHead(look, mood), b = reindeerBody(pose);
    const head = group('head', [...h.head, shut ? group('shut', h.blink) : '']);
    const all = [b.back, b.neck(head)];
    return [{ svg: svg(600, 900, b.lean ? [turn(b.lean, [300, 880], all)] : all) }];
  },
  moods: [
    ['平常', {}],
    ['开心', { mood: { mouth: 'grin', brow: B({ dy: -40, arch: 6 }) } }],
    ['惊讶', { mood: { mouth: 'o', look: [0, -0.2], brow: B({ dy: -44, arch: 7 }) } }],
    ['担心', { look: -1, mood: { mouth: 'frown', look: [-0.6, 0.4], brow: B({ dy: -34, tilt: -8, arch: 0 }) } }],
    ['害羞', { look: 1, mood: { mouth: 'smile', lid: 0.34, look: [0.6, 0.5], cheek: { dx: 62, dy: 34, r: 19, color: C.blush, op: 0.95 } } }],
    ['闭眼', { shut: true }],
  ],
  poses: [
    ['走路', { look: 1, pose: { legs: { legFrontR: -16, legFrontL: 12, legBackR: 14, legBackL: -12 }, tail: -10 } }],
    ['奔跑', { look: 1, mood: { mouth: 'grin' }, pose: { legs: { legFrontR: -40, legFrontL: -24, legBackR: 34, legBackL: 22 }, neck: -10, tail: -30, lean: -4 } }],
    ['点头', { look: -1, mood: { look: [-0.4, 0.6], mouth: 'smile', lid: 0.2 }, pose: { neck: 10, legs: { legFrontR: -6 } } }],
    ['仰头鸣叫', { look: 0, mood: { mouth: 'o', look: [0.2, -0.6], lid: 0 }, pose: { neck: -18, legs: { legFrontR: -26 }, tail: -20 } }],
  ],
  palette: [['鹿毛棕', RD.fur], ['深棕', RD.furDeep], ['肚皮', RD.belly], ['胸前白鬃', RD.mane], ['鹿角', RD.antler], ['鼻头', RD.nose], ['项圈红', RD.collar], ['织带青', RD.stripe], ['铃铛金', RD.bell], ['蹄子', RD.hoof]],
};

// ---- the rig ------------------------------------------------------------------------
export function rig() {
  const P = bodyParts();
  const { cx, cy, gap, eye, pupil } = FACE;
  const one = (body) => svg(600, 900, body);
  const eyes = [-1, 1].map((s) => [cx + s * gap, cy, s]);
  const brow = (s) => { const ex = cx + s * gap, y = cy + BROW.dy; return flat(ribbon([[ex - s * 10, y + 1], [ex, y - 3], [ex + s * 10, y + 1]], BROW.w, 3), RD.furDeep); };
  const my = cy + MY;
  const mouths = {
    smile: flat(`M ${cx - 14} ${my - 4} Q ${cx} ${my + 12} ${cx + 14} ${my - 4} Q ${cx} ${my + 3} ${cx - 14} ${my - 4} Z`, C.lip),
    grin: flat(`M ${cx - 20} ${my - 7} Q ${cx} ${my + 24} ${cx + 20} ${my - 7} Q ${cx} ${my - 1} ${cx - 20} ${my - 7} Z`, C.lip),
    o: flat(ellipsePath(cx, my + 2, 8, 10), C.lip),
    frown: flat(`M ${cx - 13} ${my + 5} Q ${cx} ${my - 8} ${cx + 13} ${my + 5} Q ${cx} ${my - 2} ${cx - 13} ${my + 5} Z`, C.lip),
  };
  const h = reindeerHead(0, { mouth: 'none', brow: null, pupil: 0.001 });
  const face1 = (body) => [sh(hs(body))];
  const parts = [
    { id: 'tail', parent: 'torso', pivot: JOINT.tail, body: P.tail },
    { id: 'legFrontL', parent: 'torso', pivot: JOINT.legFrontL, body: P.legFrontL },
    { id: 'legBackL', parent: 'torso', pivot: JOINT.legBackL, body: P.legBackL },
    { id: 'torso', parent: null, pivot: JOINT.torso, body: P.torso },
    { id: 'legBackR', parent: 'torso', pivot: JOINT.legBackR, body: P.legBackR },
    { id: 'legFrontR', parent: 'torso', pivot: JOINT.legFrontR, body: P.legFrontR },
    { id: 'neck1', parent: 'torso', pivot: JOINT.neck, body: P.neck1 },
    { id: 'head', parent: 'neck1', pivot: JOINT.head, body: h.head },
    { id: 'pupils', parent: 'head', pivot: hp([cx, cy]), slide: [(eye[0] - pupil - 1) * K, (eye[1] - pupil - 1) * K],
      body: face1(eyes.map(([ex, ey]) => flat(ellipsePath(ex, ey, pupil, pupil * 1.06), RD.iris) + flat(ellipsePath(ex - pupil * 0.34, ey - pupil * 0.38, pupil * 0.3), '#fff', { op: 0.92 }))) },
    { id: 'lids', parent: 'head', pivot: hp([cx, cy]), show: 'eyes', when: 'shut', body: [h.blink] },
    { id: 'browL', parent: 'head', pivot: hp([cx - gap, cy + BROW.dy]), body: face1(layer('t', [brow(-1)])) },
    { id: 'browR', parent: 'head', pivot: hp([cx + gap, cy + BROW.dy]), body: face1(layer('t', [brow(1)])) },
    ...Object.entries(mouths).map(([name, body]) => ({ id: `mouth-${name}`, parent: 'head', pivot: hp([cx, my]), show: 'mouth', when: name, body: face1(body) })),
  ];
  // faces right; flip the puppet to walk left
  return { name: 'reindeer', size: [600, 900], root: 'torso', feet: [266, 886], faces: 'right', parts: parts.map((p) => ({ ...p, svg: one(p.body), body: undefined })) };
}
