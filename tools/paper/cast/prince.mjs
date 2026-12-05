// The Prince of the Little Mermaid. Same family as the mermaid and Snow White (head half the
// height, wide face, big low-set eyes far apart), his own look: tousled copper hair, a small
// tilted gold crown, a forest-green frock coat with a cream cravat and a mustard sash, sand
// breeches and big brown boots. Not the red-cape-and-white-uniform look.
// Skeleton "humanoid": head, torso (root, pivot at the hip), two arms with elbows, two legs with knees.
import { C, blob, poly, rrect, ellipsePath, piece, flat, flatStrip, layer, ribbon, group, svg } from '../kit.mjs';
import { face } from '../cast.mjs';

export const PR = {
  skin: C.skin, hair: '#a45f34', hairDeep: '#6f3c1f', iris: '#4b3324',
  coat: '#3f6e52', coatDeep: '#2c5240', coatPale: '#7fa57f',
  cravat: C.cream, sash: C.mustard, gold: C.gold, goldPale: C.goldPale,
  breeches: C.sand, stocking: C.white, boot: C.wood, bootDeep: C.woodDeep,
};
const turn = (deg, at, body) => `<g${deg ? ` transform="rotate(${deg} ${at[0]} ${at[1]})"` : ''}>${Array.isArray(body) ? body.join('') : body}</g>`;

// ---- head ---------------------------------------------------------------------------
const FACE = { cx: 300, cy: 324, gap: 84, eye: [34, 38], pupil: 24 };
export function princeHead(look = -1, mood = {}) {
  const f = face({ ...FACE, look: [look * 0.7, 0.08], iris: PR.iris, skin: PR.skin, lidColor: PR.skin, nose: false, mouth: 'smile', my: 62,
    brow: { dy: -56, len: 26, tilt: -2, w: 6.5, color: PR.hairDeep, arch: 4 }, cheek: { dx: 118, dy: 52, r: 26, color: C.blush, op: 0.62 }, ...mood });
  const head = [
    // the back of the hair, short: it stops above the ears
    piece(blob([[300, 46], [398, 60], [468, 116], [502, 206], [500, 296], [480, 344], [300, 300], [120, 344], [100, 296], [98, 206], [132, 116], [202, 60]]), PR.hair, { f: 'p0' }),
    // ears, half hidden by the face
    layer('s1', [flat(ellipsePath(132, 344, 22, 27), PR.skin), flat(ellipsePath(468, 344, 22, 27), PR.skin)]),
    layer('t', [flat(ellipsePath(127, 346, 9, 13), C.skinDeep), flat(ellipsePath(473, 346, 9, 13), C.skinDeep)], { op: 0.55 }),
    piece(blob([[300, 150], [390, 160], [452, 214], [474, 302], [460, 374], [410, 422], [300, 438], [190, 422], [140, 374], [126, 302], [148, 214], [210, 160]]), PR.skin, { f: 'p1' }),
    // side-swept fringe: one big lock sweeping right, a small one by the parting on the left
    piece(blob([[134, 322], [104, 240], [120, 152], [188, 86], [300, 60], [412, 86], [480, 152], [496, 240], [466, 322], [458, 270], [440, 238], [416, 230], [398, 262], [380, 236], [344, 222], [296, 214], [252, 210], [232, 228], [222, 206], [196, 210], [168, 232], [148, 272]], 0.9), PR.hair, { f: 'p2' }),
    layer('t', [
      flat(ribbon([[176, 132], [222, 104], [270, 98]], 7, 3), PR.hairDeep),
      flat(ribbon([[340, 92], [392, 104], [432, 140]], 7, 3), PR.hairDeep),
      flat(ribbon([[150, 200], [176, 168], [208, 160]], 6, 3), PR.hairDeep),
      flat(ribbon([[452, 196], [430, 170], [400, 162]], 6, 3), PR.hairDeep),
    ], { op: 0.65 }),
    // small gold crown, worn a little crooked
    layer('s1', [flat(blob([[244, 108], [238, 52], [266, 78], [298, 34], [330, 78], [360, 50], [356, 108], [300, 116]], 0.35), PR.gold)], { rot: -9, at: [300, 92] }),
    layer('t', [
      flat(rrect(244, 94, 112, 18, 7), '#b9862e'),
      flat(ellipsePath(300, 103, 8), C.coral), flat(ellipsePath(268, 103, 5.5), C.teal), flat(ellipsePath(332, 103, 5.5), C.teal),
      flat(ellipsePath(238, 50, 7), PR.goldPale), flat(ellipsePath(298, 32, 8), PR.goldPale), flat(ellipsePath(360, 48, 7), PR.goldPale),
    ], { rot: -9, at: [300, 92] }),
    ...f.open,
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
export function bodyParts() {
  const upper = (s) => {
    const p = JOINT.shoulder(s), e = JOINT.elbow(s);
    return [
      layer('p0', [flat(ribbon([[p[0], p[1]], [p[0] + s * 8, p[1] + 40], e], 40, 28), PR.coat), flat(ellipsePath(p[0], p[1], 24), PR.coat), flat(ellipsePath(e[0], e[1], 14.5), PR.coat)]),
      // gold shoulder braid
      layer('t', [flat(ribbon([[p[0] - s * 14, p[1] - 14], [p[0] + s * 6, p[1] - 18], [p[0] + s * 22, p[1] - 4]], 8, 6), PR.gold)]),
    ];
  };
  const fore = (s) => {
    const e = JOINT.elbow(s), h = JOINT.hand(s);
    return [
      piece(ribbon([[e[0], e[1] - 2], [h[0] - s * 1, h[1] - 22]], 27, 24), PR.coat, { f: 'p0' }),
      layer('s1', [flat(ellipsePath(h[0], h[1], 17, 18), PR.skin)]),
      layer('t', [flat(ellipsePath(h[0] - s * 1, h[1] - 20, 17, 8), PR.cravat), flat(ellipsePath(h[0] - s * 1, h[1] - 25, 15, 5), PR.gold)]),
    ];
  };
  const shin = (s) => {
    const k = JOINT.knee(s), a = JOINT.ankle(s);
    return [
      piece(ribbon([[k[0], k[1] - 6], [a[0], 800]], 24, 21), PR.stocking, { f: 'p0' }),
      // boot and big round shoe, toe turned outwards
      layer('s1', [
        flat(rrect(a[0] - 19, 776, 38, 84, 10), PR.boot),
        flat(blob([[a[0] - s * 22, 889], [a[0] - s * 25, 852], [a[0] - s * 4, 834], [a[0] + s * 26, 846], [a[0] + s * 44, 874], [a[0] + s * 36, 890]], 0.85), PR.boot),
      ]),
      layer('t', [flat(rrect(a[0] - 22, 772, 44, 16, 7), PR.bootDeep), flat(rrect(a[0] - 6 + s * 8, 854, 16, 12, 3), PR.gold), flat(ribbon([[a[0] - s * 20, 886], [a[0] + s * 10, 889], [a[0] + s * 38, 886]], 5), PR.bootDeep)]),
    ];
  };
  const thigh = (s) => {
    const hp = JOINT.hipJ(s), k = JOINT.knee(s);
    return [
      layer('p0', [flat(ribbon([[hp[0], hp[1] - 20], hp, k], 42, 34), PR.breeches), flat(ellipsePath(k[0], k[1] + 2, 17.5, 16), PR.breeches)]),
      layer('t', [flat(ribbon([[k[0] - 17, k[1] + 4], [k[0], k[1] + 9], [k[0] + 17, k[1] + 4]], 8), PR.coatDeep)]),
    ];
  };
  return {
    torso: [
      piece(blob([[286, 424], [314, 424], [317, 474], [283, 474]], 0.4), PR.skin, { f: 'p0' }),
      // frock coat: fitted at the waist, flared skirt that hides the tops of the legs
      piece(blob([[250, 462], [350, 462], [366, 520], [352, 596], [384, 690], [300, 704], [216, 690], [248, 596], [234, 520]], 0.6), PR.coat, { f: 'p1' }),
      layer('t', [
        flat(ribbon([[300, 604], [298, 652], [292, 700]], 7, 9), PR.coatDeep),
        flat(ribbon([[218, 684], [260, 696], [300, 700], [340, 696], [382, 684]], 9), PR.gold),
      ]),
      layer('s2', [flat(ribbon([[244, 596], [300, 606], [356, 596]], 22, 22), PR.sash)]),
      layer('t', [flat(ellipsePath(300, 604, 13, 11), '#c98e24'), flat(ellipsePath(300, 548, 6.5), PR.gold), flat(ellipsePath(300, 572, 6.5), PR.gold)]),
      // cravat
      layer('s1', [flat(blob([[300, 474], [266, 460], [254, 480], [278, 498], [264, 524], [300, 538], [336, 524], [322, 498], [346, 480], [334, 460]], 0.8), PR.cravat)]),
      layer('t', [flat(ellipsePath(300, 484, 9, 8), C.white)]),
    ],
    upperBack: upper(-1), foreBack: fore(-1), upperFront: upper(1), foreFront: fore(1),
    thighBack: thigh(-1), shinBack: shin(-1), thighFront: thigh(1), shinFront: shin(1),
  };
}
// pose: { back: [shoulder, elbow], front: [shoulder, elbow], legBack: [hip, knee], legFront: [hip, knee] }, degrees clockwise
export function princeBody(pose = {}) {
  const { back = [6, 0], front = [-6, 0], legBack = [0, 0], legFront = [0, 0] } = pose;
  const P = bodyParts();
  // the lower part first, the upper part over it, so the round upper end covers the joint
  const arm = (s, [sh, el], up, fo) => turn(sh, JOINT.shoulder(s), [turn(el, JOINT.elbow(s), fo), ...up]);
  const leg = (s, [hp, kn], th, sh) => turn(hp, JOINT.hipJ(s), [turn(kn, JOINT.knee(s), sh), ...th]);
  return {
    back: group('arm-back', arm(-1, back, P.upperBack, P.foreBack), `data-pivot="${JOINT.shoulder(-1)}" data-hand="${JOINT.hand(-1)}"`),
    costume: group('costume', [leg(-1, legBack, P.thighBack, P.shinBack), leg(1, legFront, P.thighFront, P.shinFront), ...P.torso]),
    front: group('arm-front', arm(1, front, P.upperFront, P.foreFront), `data-pivot="${JOINT.shoulder(1)}" data-hand="${JOINT.hand(1)}"`),
  };
}

// ---- the sheet entry ---------------------------------------------------------------
const B = (o) => ({ dy: -56, len: 26, tilt: -2, w: 6.5, color: PR.hairDeep, arch: 4, ...o });
export const character = {
  name: '王子', skeleton: '人形（头、身体、带手肘的两臂、带膝盖的两腿）', neck: JOINT.neck, headCrop: [50, 0, 500, 480],
  layers({ look = -1, mood = {}, pose = {}, shut = false } = {}) {
    const h = princeHead(look, mood), b = princeBody(pose);
    return [
      { svg: svg(600, 900, [b.back, b.costume]) },
      { svg: svg(600, 900, [group('head', h.head), shut ? group('shut', h.blink) : '']), head: true },
      { svg: svg(600, 900, [b.front]) },
    ];
  },
  moods: [
    ['平常', {}],
    ['开心', { mood: { mouth: 'grin', brow: B({ dy: -60, tilt: -6, arch: 7 }) } }],
    ['惊讶', { look: 0, mood: { mouth: 'o', look: [0, -0.2], brow: B({ dy: -68, tilt: -7, arch: 8 }) } }],
    ['着迷', { look: 0, mood: { mouth: 'smile', look: [0.2, -0.45], cheek: { dx: 118, dy: 52, r: 34, color: C.blush, op: 0.98 }, brow: B({ dy: -66, tilt: -9, arch: 8 }) } }],
    ['担心', { look: 1, mood: { mouth: 'frown', look: [0.5, 0.5], brow: B({ dy: -52, tilt: -12, arch: 0 }) } }],
    ['闭眼', { shut: true }],
  ],
  poses: [
    ['挥手', { look: 1, mood: { mouth: 'grin' }, pose: { front: [-110, -16] }, tilt: 6 }],
    ['走路', { look: 1, pose: { back: [-26, -10], front: [-24, -12], legBack: [16, 18], legFront: [-22, 6] }, tilt: 3 }],
    ['伸手邀请', { look: 1, mood: { mouth: 'smile', look: [0.7, 0.1] }, pose: { front: [-62, -18], back: [12, 0], legFront: [-8, 0] }, tilt: 8 }],
    ['指向远方', { look: 1, mood: { mouth: 'o', look: [0.8, -0.5], brow: B({ dy: -64, tilt: -6, arch: 7 }) }, pose: { front: [-104, 2], back: [14, 0] }, tilt: -4 }],
  ],
  palette: [['肤色', PR.skin], ['铜色卷发', PR.hair], ['发丝深棕', PR.hairDeep], ['瞳色', PR.iris], ['森林绿外套', PR.coat], ['领巾米白', PR.cravat], ['芥末腰带', PR.sash], ['王冠金', PR.gold], ['马裤沙色', PR.breeches], ['靴子棕', PR.boot]],
};

// ---- the rig: every moving part as its own drawing, bottom to top ---------------------
export function rig() {
  const P = bodyParts();
  const { cx, cy, gap, eye, pupil } = FACE;
  const one = (body) => svg(600, 900, body);
  const eyes = [-1, 1].map((s) => [cx + s * gap, cy, s]);
  const brow = (s) => { const ex = cx + s * gap, y = cy - 56; return flat(ribbon([[ex - s * 14, y - 2], [ex, y - 4], [ex + s * 14, y + 2]], 6.5, 3.5), PR.hairDeep); };
  const my = cy + 62;
  const mouths = {
    smile: flat(`M ${cx - 17} ${my - 4} Q ${cx} ${my + 16} ${cx + 17} ${my - 4} Q ${cx} ${my + 4} ${cx - 17} ${my - 4} Z`, C.lip),
    grin: flat(`M ${cx - 26} ${my - 8} Q ${cx} ${my + 30} ${cx + 26} ${my - 8} Q ${cx} ${my - 1} ${cx - 26} ${my - 8} Z`, C.lip) + flat(`M ${cx - 20} ${my - 4} Q ${cx} ${my + 2} ${cx + 20} ${my - 4} Q ${cx} ${my + 9} ${cx - 20} ${my - 4} Z`, '#fff'),
    o: flat(ellipsePath(cx, my + 2, 9, 12), C.lip),
    frown: flat(`M ${cx - 16} ${my + 6} Q ${cx} ${my - 10} ${cx + 16} ${my + 6} Q ${cx} ${my - 2} ${cx - 16} ${my + 6} Z`, C.lip),
  };
  const h = princeHead(0, { mouth: 'none', brow: null, pupil: 0.001 }); // the head without the features that move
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
      body: eyes.map(([ex, ey]) => flat(ellipsePath(ex, ey, pupil, pupil * 1.06), PR.iris) + flat(ellipsePath(ex - pupil * 0.34, ey - pupil * 0.38, pupil * 0.3), '#fff', { op: 0.92 })) },
    { id: 'lids', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'shut', body: [h.blink] },
    { id: 'browL', parent: 'head', pivot: [cx - gap, cy - 56], body: [layer('t', [brow(-1)])] },
    { id: 'browR', parent: 'head', pivot: [cx + gap, cy - 56], body: [layer('t', [brow(1)])] },
    ...Object.entries(mouths).map(([name, body]) => ({ id: `mouth-${name}`, parent: 'head', pivot: [cx, my], show: 'mouth', when: name, body: [body] })),
    { id: 'foreFront', parent: 'upperFront', pivot: JOINT.elbow(1), body: P.foreFront },
    { id: 'upperFront', parent: 'torso', pivot: JOINT.shoulder(1), body: P.upperFront },
  ];
  // feet: where the soles touch the ground
  return { name: 'prince', size: [600, 900], root: 'torso', feet: [300, 890], parts: parts.map((p) => ({ ...p, svg: one(p.body), body: undefined })) };
}
