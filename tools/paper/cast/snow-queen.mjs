// The Snow Queen (冰雪女王). Same family face, cool and calm rather than frightening.
// Her own silhouette: a tall crown of ice shards, a fan of icicles standing up behind her head,
// long straight snow-white hair with a centre parting, a white fur mantle sewn with snowflakes,
// an ice-blue gown to the floor with a deep indigo hem. No braid, no sheer cape, no platinum blonde.
// Skeleton "humanoid" + mantle (cape) + hairBack + a frost glow; arms at the universe's new length.
// Resting face: lowered lids and a small straight mouth (defaults { eyes: 'half', mouth: 'flat' }).
import { C, blob, poly, rrect, ellipsePath, piece, flat, flatStrip, layer, ribbon, group, svg } from '../kit.mjs';
import { face } from '../cast.mjs';

export const SQ = {
  skin: '#f3e9ec', iris: '#2f6f9a', lip: '#7a4f9e', blush: '#e49aae',
  hair: '#c9d3e8', hairShade: '#98a5c8', hairDeep: '#6c78a6',
  ice: '#b6e0ef', iceMid: '#6fb5d6', iceDeep: '#3f86b0',
  gown: '#8fc6e0', gownDeep: '#5a98bd', hem: '#3d4f86', hemDeep: '#2c3a68',
  fur: '#fbf8f2', furShade: '#dfe4ee', flake: '#9fc6dc', slipper: '#cfe6f0', glow: '#e3f3fa',
};
const turn = (deg, at, body) => `<g${deg ? ` transform="rotate(${deg} ${at[0]} ${at[1]})"` : ''}>${Array.isArray(body) ? body.join('') : body}</g>`;
// a small six-armed snowflake made of ribbons
const flake = (cx, cy, r, color, w = 3) => [0, 60, 120].map((a) => {
  const t = (a * Math.PI) / 180, dx = Math.cos(t) * r, dy = Math.sin(t) * r;
  return flat(ribbon([[cx - dx, cy - dy], [cx + dx, cy + dy]], w), color);
});
// an icicle shard: a long thin diamond from (x, y) pointing at angle deg, length L
const shard = (x, y, deg, L, w) => {
  const t = (deg * Math.PI) / 180, ux = Math.cos(t), uy = Math.sin(t), nx = -uy, ny = ux;
  return poly([[x - nx * w * 0.5, y - ny * w * 0.5], [x + ux * L * 0.35 - nx * w, y + uy * L * 0.35 - ny * w], [x + ux * L, y + uy * L], [x + ux * L * 0.35 + nx * w, y + uy * L * 0.35 + ny * w], [x + nx * w * 0.5, y + ny * w * 0.5]]);
};

// ---- head ---------------------------------------------------------------------------
const FACE = { cx: 300, cy: 324, gap: 84, eye: [34, 38], pupil: 24 };
const BROW = { dy: -60, len: 30, tilt: -4, w: 5, color: SQ.hairDeep, arch: 7 };
const MY = 64;
const flatMouth = (cx, y) => flat(ribbon([[cx - 15, y + 1], [cx, y + 3], [cx + 15, y + 1]], 5.5, 5.5), SQ.lip);
export function snowQueenHead(look = -1, mood = {}) {
  const m = { mouth: 'flat', ...mood };
  const f = face({ ...FACE, look: [look * 0.7, 0.08], iris: SQ.iris, skin: SQ.skin, lidColor: SQ.skin, nose: false, my: MY, lid: 0.3, lashes: true, mouthColor: SQ.lip,
    brow: BROW, cheek: { dx: 118, dy: 52, r: 24, color: SQ.blush, op: 0.5 }, ...m, mouth: m.mouth === 'flat' ? 'none' : m.mouth });
  const hairBack = [
    piece(blob([[300, 70], [404, 84], [474, 140], [500, 240], [500, 380], [512, 520], [506, 640], [450, 660], [400, 560], [300, 470], [200, 560], [150, 660], [94, 640], [88, 520], [100, 380], [100, 240], [126, 140], [196, 84]]), SQ.hair, { f: 'p0' }),
    layer('t', [[[470, 300], [486, 460], [484, 620]], [[130, 300], [114, 460], [116, 620]], [[438, 420], [450, 540], [440, 640]], [[162, 420], [150, 540], [160, 640]]].map((p) => flat(ribbon(p, 7, 3), SQ.hairShade)), { op: 0.8 }),
  ];
  const head = [
    piece(blob([[300, 150], [390, 160], [452, 214], [474, 302], [460, 374], [410, 422], [300, 438], [190, 422], [140, 374], [126, 302], [148, 214], [210, 160]]), SQ.skin, { f: 'p1' }),
    // centre-parted curtain of straight hair
    piece(blob([[126, 400], [100, 290], [110, 180], [168, 100], [300, 70], [432, 100], [490, 180], [500, 290], [474, 400], [462, 300], [436, 236], [380, 196], [312, 186], [300, 200], [288, 186], [220, 196], [164, 236], [138, 300]], 0.85), SQ.hair, { f: 'p2' }),
    layer('t', [flat(ribbon([[214, 214], [168, 260], [146, 330]], 6, 3), SQ.hairShade), flat(ribbon([[386, 214], [432, 260], [454, 330]], 6, 3), SQ.hairShade)], { op: 0.85 }),
    // crown of ice shards, tallest in the middle
    layer('s1', [[-64, 76, 18], [-77, 112, 22], [-90, 146, 26], [-103, 112, 22], [-116, 76, 18]].map(([a, L, w], i) => flat(shard(300 + (i - 2) * 40, 112 + Math.abs(i - 2) * 4, a, L, w), SQ.ice))),
    layer('t', [[-64, 50, 8], [-77, 78, 9], [-90, 106, 10], [-103, 78, 9], [-116, 50, 8]].map(([a, L, w], i) => flat(shard(300 + (i - 2) * 40, 112 + Math.abs(i - 2) * 4, a, L, w), SQ.iceMid))),
    layer('t', [flat(ribbon([[206, 124], [300, 108], [394, 124]], 12), SQ.iceDeep), flat(ellipsePath(300, 110, 9), C.white)]),
    ...f.open,
    ...(m.mouth === 'flat' ? [flatMouth(FACE.cx, FACE.cy + MY)] : []),
  ];
  return { hairBack, head, blink: f.blink };
}

// ---- body ---------------------------------------------------------------------------
export const JOINT = {
  neck: [300, 450], hip: [300, 640],
  shoulder: (s) => [300 + s * 54, 484], elbow: (s) => [300 + s * 72, 574], hand: (s) => [300 + s * 84, 664],
  hipJ: (s) => [300 + s * 22, 646], knee: (s) => [300 + s * 23, 745], ankle: (s) => [300 + s * 24, 845],
};
export function bodyParts() {
  const upper = (s) => {
    const p = JOINT.shoulder(s), e = JOINT.elbow(s);
    return [layer('p0', [flat(ribbon([p, [p[0] + s * 6, p[1] + 40], e], 30, 24), SQ.gown), flat(ellipsePath(p[0], p[1], 18), SQ.gown), flat(ellipsePath(e[0], e[1], 12), SQ.gown)])];
  };
  const fore = (s) => {
    const e = JOINT.elbow(s), h = JOINT.hand(s);
    return [
      // a long sleeve that opens into a pointed cuff
      piece(ribbon([[e[0], e[1] - 2], [h[0], h[1] - 18]], 23, 34), SQ.gown, { f: 'p0' }),
      layer('s1', [flat(ellipsePath(h[0], h[1], 15, 17), SQ.skin)]),
      layer('t', [flat(poly([[h[0] - 18, h[1] - 24], [h[0] + 18, h[1] - 24], [h[0] + s * 22, h[1] + 4]]), SQ.gownDeep)]),
    ];
  };
  const shin = (s) => {
    const k = JOINT.knee(s), a = JOINT.ankle(s);
    return [
      piece(ribbon([[k[0], k[1] - 6], [a[0], 852]], 20, 18), SQ.skin, { f: 'p0' }),
      layer('s1', [flat(blob([[a[0] - s * 20, 889], [a[0] - s * 22, 854], [a[0], 840], [a[0] + s * 28, 852], [a[0] + s * 48, 878], [a[0] + s * 38, 890]], 0.85), SQ.slipper)]),
    ];
  };
  const thigh = (s) => {
    const hp = JOINT.hipJ(s), k = JOINT.knee(s);
    return [layer('p0', [flat(ribbon([[hp[0], hp[1] - 20], hp, k], 28, 22), SQ.skin), flat(ellipsePath(k[0], k[1] + 2, 11.5, 11), SQ.skin)])];
  };
  return {
    glow: [layer('p0', [flat(ellipsePath(300, 470, 270, 430), SQ.glow)], { op: 0.32 }), layer('t', [...flake(84, 300, 18, C.white), ...flake(520, 220, 14, C.white), ...flake(540, 620, 20, C.white), ...flake(70, 700, 14, C.white)], { op: 0.9 })],
    // the fur mantle and, standing up behind the head, a fan of icicles
    cape: [
      layer('s1', [-1, 1].flatMap((k) => [[-10, 170], [-30, 210], [-50, 220], [-70, 190]].map(([a, L]) => flat(shard(300 + k * 46, 486, k > 0 ? a : -180 - a, L, 26), SQ.ice)))),
      layer('t', [-1, 1].flatMap((k) => [[-10, 116], [-30, 150], [-50, 160], [-70, 132]].map(([a, L]) => flat(shard(300 + k * 46, 486, k > 0 ? a : -180 - a, L, 9), SQ.iceMid))), { op: 0.85 }),
      piece(blob([[236, 462], [364, 462], [430, 560], [470, 720], [500, 884], [300, 892], [100, 884], [130, 720], [170, 560]], 0.6), SQ.fur, { f: 'p1' }),
      layer('t', Array.from({ length: 11 }, (_, i) => flat(ellipsePath(116 + i * 37, 880 - Math.sin((i / 10) * Math.PI) * 8, 16, 10), SQ.furShade))),
      layer('t', [flat(ribbon([[248, 500], [222, 620], [196, 740], [178, 868]], 9, 14), SQ.hem), flat(ribbon([[352, 500], [378, 620], [404, 740], [422, 868]], 9, 14), SQ.hem)]),
    ],
    torso: [
      piece(blob([[286, 424], [314, 424], [317, 474], [283, 474]], 0.4), SQ.skin, { f: 'p0' }),
      // the gown to the floor; the hem hides her legs (only the slippers show when she steps)
      piece(blob([[258, 462], [342, 462], [352, 520], [342, 600], [378, 720], [404, 846], [300, 858], [196, 846], [222, 720], [258, 600], [248, 520]], 0.6), SQ.gown, { f: 'p2' }),
      layer('s2', [flat(blob([[196, 830], [252, 846], [300, 852], [348, 846], [404, 830], [410, 862], [300, 874], [190, 862]], 0.6), SQ.hem)]),
      layer('s1', [flat(blob([[260, 470], [340, 470], [350, 520], [340, 604], [300, 612], [260, 604], [250, 520]], 0.6), SQ.hem)]),
      layer('t', [flat(ribbon([[262, 604], [300, 612], [338, 604]], 9), SQ.iceMid), ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const x = 214 + i * 24.5; return flat(poly([[x - 9, 832], [x + 9, 832], [x, 800 - (i % 2) * 16]]), C.white); })]),
      layer('t', [flat(ribbon([[300, 612], [300, 680]], 4), SQ.gownDeep)], { op: 0.6 }),
      // fur collar and an ice brooch
      layer('s1', [flat(blob([[226, 476], [262, 458], [300, 466], [338, 458], [374, 476], [384, 502], [340, 514], [300, 500], [260, 514], [216, 502]], 0.85), SQ.fur)]),
      layer('t', [flat(poly([[300, 488], [314, 506], [300, 526], [286, 506]]), SQ.iceMid), flat(ellipsePath(300, 506, 5), C.white)]),
    ],
    snow: [
      layer('t', [...flake(JOINT.hand(1)[0] + 4, JOINT.hand(1)[1] - 60, 26, SQ.iceMid, 5), ...flake(JOINT.hand(1)[0] + 40, JOINT.hand(1)[1] - 100, 14, SQ.iceMid, 3.5), ...flake(JOINT.hand(1)[0] - 30, JOINT.hand(1)[1] - 110, 12, SQ.iceMid, 3)]),
      layer('t', [flat(ellipsePath(JOINT.hand(1)[0] + 4, JOINT.hand(1)[1] - 60, 6), C.white)]),
    ],
    upperBack: upper(-1), foreBack: fore(-1), upperFront: upper(1), foreFront: fore(1),
    thighBack: thigh(-1), shinBack: shin(-1), thighFront: thigh(1), shinFront: shin(1),
  };
}
// pose: { back, front: [shoulder, elbow], legBack, legFront: [hip, knee], snow: bool, top: bool (back arm in front), glow: 0..1 }
export function snowQueenBody(pose = {}) {
  const { back = [6, 0], front = [-6, 0], legBack = [0, 0], legFront = [0, 0], snow = false, top = false, glow = 0.8 } = pose;
  const P = bodyParts();
  const held = snow ? [turn(-(front[0] + front[1]), JOINT.hand(1), P.snow)] : [];
  const arm = (s, [sh, el], up, fo, extra = []) => turn(sh, JOINT.shoulder(s), [turn(el, JOINT.elbow(s), [...fo, ...extra]), ...up]);
  const leg = (s, [hp, kn], th, sh) => turn(hp, JOINT.hipJ(s), [turn(kn, JOINT.knee(s), sh), ...th]);
  const backArm = group('arm-back', arm(-1, back, P.upperBack, P.foreBack));
  return {
    glow: group('glow', [glow ? `<g opacity="${glow}">${P.glow.join('')}</g>` : '']),
    cape: group('cape', P.cape),
    back: top ? '' : backArm,
    costume: group('costume', [leg(-1, legBack, P.thighBack, P.shinBack), leg(1, legFront, P.thighFront, P.shinFront), ...P.torso]),
    front: group('arm-front', [top ? backArm : '', arm(1, front, P.upperFront, P.foreFront, held)]),
  };
}

// ---- the sheet entry ---------------------------------------------------------------
const B = (o) => ({ ...BROW, ...o });
export const character = {
  name: '冰雪女王', skeleton: '人形（头、长发、冰凌披风、身体连长裙、带手肘的两臂、带膝盖的两腿）· 寒光 · 道具：雪花', neck: JOINT.neck, headCrop: [40, 0, 520, 490],
  layers({ look = -1, mood = {}, pose = {}, shut = false } = {}) {
    const h = snowQueenHead(look, mood), b = snowQueenBody(pose);
    return [
      { svg: svg(600, 900, [b.glow]) },
      { svg: svg(600, 900, [group('hair-back', h.hairBack)]), head: true },
      { svg: svg(600, 900, [b.cape, b.back, b.costume]) },
      { svg: svg(600, 900, [group('head', h.head), shut ? group('shut', h.blink) : '']), head: true },
      { svg: svg(600, 900, [b.front]) },
    ];
  },
  moods: [
    ['平常', {}],
    ['微笑', { look: 0, mood: { mouth: 'smile', lid: 0.22 } }],
    ['淡淡一笑', { look: 1, mood: { mouth: 'smirk', lid: 0.4, look: [0.7, 0.2] } }],
    ['惊讶', { look: 0, mood: { mouth: 'o', lid: 0, look: [0, -0.2], brow: B({ dy: -68, arch: 9 }) } }],
    ['不悦', { look: 1, mood: { mouth: 'frown', lid: 0.36, brow: B({ dy: -52, tilt: 9, arch: 2 }) } }],
    ['闭眼', { shut: true }],
  ],
  poses: [
    ['施展寒气', { look: 1, mood: { mouth: 'smile', lid: 0.3, look: [0.8, -0.3] }, pose: { front: [-108, -6], back: [16, 0], snow: true }, tilt: 4 }],
    ['招手召唤', { look: 1, mood: { mouth: 'smirk', lid: 0.36, look: [0.8, 0.2] }, pose: { front: [-70, -60], back: [10, 0] }, tilt: 6 }],
    ['张开双臂', { look: 0, mood: { mouth: 'flat', lid: 0.2, look: [0, -0.1] }, pose: { front: [-80, -10], back: [80, 10], glow: 1 } }],
    ['双手交握', { look: -1, mood: { mouth: 'smile', lid: 0.34, look: [-0.5, 0.3] }, pose: { front: [12, 84], back: [-12, -84], top: true }, tilt: -5 }],
  ],
  palette: [['肤色', SQ.skin], ['雪白发', SQ.hair], ['发影', SQ.hairShade], ['冰晶', SQ.ice], ['冰蓝', SQ.iceMid], ['冰蓝长裙', SQ.gown], ['靛蓝裙边', SQ.hem], ['白裘', SQ.fur], ['瞳色', SQ.iris], ['唇色', SQ.lip]],
};

// ---- the rig ------------------------------------------------------------------------
// Extra parts: glow (frost light, fade it with pose.alphas), cape (mantle + icicle collar),
// hairBack, lidsHalf (show 'eyes' when 'half'), mouth-flat and mouth-smirk, snow (prop, upright).
export function rig() {
  const P = bodyParts();
  const { cx, cy, gap, eye, pupil } = FACE;
  const one = (body) => svg(600, 900, body);
  const eyes = [-1, 1].map((s) => [cx + s * gap, cy, s]);
  const brow = (s) => { const ex = cx + s * gap, y = cy + BROW.dy; return flat(ribbon([[ex - s * 16, y + 2], [ex, y - 6], [ex + s * 16, y - 1]], BROW.w, 2.5), SQ.hairDeep); };
  const my = cy + MY;
  const mouths = {
    smile: flat(`M ${cx - 17} ${my - 4} Q ${cx} ${my + 16} ${cx + 17} ${my - 4} Q ${cx} ${my + 4} ${cx - 17} ${my - 4} Z`, SQ.lip),
    grin: flat(`M ${cx - 26} ${my - 8} Q ${cx} ${my + 30} ${cx + 26} ${my - 8} Q ${cx} ${my - 1} ${cx - 26} ${my - 8} Z`, SQ.lip) + flat(`M ${cx - 20} ${my - 4} Q ${cx} ${my + 2} ${cx + 20} ${my - 4} Q ${cx} ${my + 9} ${cx - 20} ${my - 4} Z`, '#fff'),
    o: flat(ellipsePath(cx, my + 2, 9, 12), SQ.lip),
    frown: flat(`M ${cx - 16} ${my + 6} Q ${cx} ${my - 10} ${cx + 16} ${my + 6} Q ${cx} ${my - 2} ${cx - 16} ${my + 6} Z`, SQ.lip),
    flat: flatMouth(cx, my),
    smirk: flat(`M ${cx - 16} ${my + 3} Q ${cx + 2} ${my + 9} ${cx + 19} ${my - 7} Q ${cx + 3} ${my + 1} ${cx - 16} ${my + 3} Z`, SQ.lip),
  };
  const h = snowQueenHead(0, { mouth: 'none', brow: null, pupil: 0.001, lid: 0 });
  const halfLid = layer('t', eyes.map(([ex, ey]) => { const y = ey - eye[1] + 2 * eye[1] * 0.3; return flat(`M ${ex - eye[0] - 3} ${y} Q ${ex} ${y + eye[1] * 0.28} ${ex + eye[0] + 3} ${y} L ${ex + eye[0] + 3} ${ey - eye[1] - 3} Q ${ex} ${ey - eye[1] - 9} ${ex - eye[0] - 3} ${ey - eye[1] - 3} Z`, SQ.skin); }))
    + eyes.map(([ex, ey, s]) => flatStrip(`M ${ex - eye[0] - 2} ${ey - eye[1] + 2 * eye[1] * 0.3} Q ${ex} ${ey - eye[1] + 2 * eye[1] * 0.3 + eye[1] * 0.28} ${ex + eye[0] + 2} ${ey - eye[1] + 2 * eye[1] * 0.3} M ${ex + s * (eye[0] - 2)} ${ey - eye[1] * 0.4} l ${s * 11} ${-7}`, C.ink, 3.4)).join('');
  const parts = [
    { id: 'glow', parent: 'torso', pivot: JOINT.hip, body: P.glow },
    { id: 'hairBack', parent: 'head', pivot: [300, 250], body: h.hairBack },
    { id: 'cape', parent: 'torso', pivot: [300, 470], body: P.cape },
    { id: 'foreBack', parent: 'upperBack', pivot: JOINT.elbow(-1), body: P.foreBack },
    { id: 'upperBack', parent: 'torso', pivot: JOINT.shoulder(-1), body: P.upperBack },
    { id: 'shinBack', parent: 'thighBack', pivot: JOINT.knee(-1), body: P.shinBack },
    { id: 'thighBack', parent: 'torso', pivot: JOINT.hipJ(-1), body: P.thighBack },
    { id: 'shinFront', parent: 'thighFront', pivot: JOINT.knee(1), body: P.shinFront },
    { id: 'thighFront', parent: 'torso', pivot: JOINT.hipJ(1), body: P.thighFront },
    { id: 'torso', parent: null, pivot: JOINT.hip, body: P.torso },
    { id: 'head', parent: 'torso', pivot: JOINT.neck, body: h.head },
    { id: 'pupils', parent: 'head', pivot: [cx, cy], slide: [eye[0] - pupil - 1, eye[1] - pupil - 1],
      body: eyes.map(([ex, ey]) => flat(ellipsePath(ex, ey, pupil, pupil * 1.06), SQ.iris) + flat(ellipsePath(ex - pupil * 0.34, ey - pupil * 0.38, pupil * 0.3), '#fff', { op: 0.92 })) },
    { id: 'lidsHalf', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'half', body: [halfLid] },
    { id: 'lids', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'shut', body: [h.blink] },
    { id: 'browL', parent: 'head', pivot: [cx - gap, cy + BROW.dy], body: [layer('t', [brow(-1)])] },
    { id: 'browR', parent: 'head', pivot: [cx + gap, cy + BROW.dy], body: [layer('t', [brow(1)])] },
    ...Object.entries(mouths).map(([name, body]) => ({ id: `mouth-${name}`, parent: 'head', pivot: [cx, my], show: 'mouth', when: name, body: [body] })),
    { id: 'foreFront', parent: 'upperFront', pivot: JOINT.elbow(1), body: P.foreFront },
    { id: 'snow', parent: 'foreFront', pivot: JOINT.hand(1), show: 'prop', when: 'snow', upright: true, body: P.snow },
    { id: 'upperFront', parent: 'torso', pivot: JOINT.shoulder(1), body: P.upperFront },
  ];
  return { name: 'snow-queen', size: [600, 900], root: 'torso', feet: [300, 890], defaults: { eyes: 'half', mouth: 'flat' }, parts: parts.map((p) => ({ ...p, svg: one(p.body), body: undefined })) };
}
