// The sewer rat (阴沟里的老鼠) of The Steadfast Tin Soldier, who lives under the gutter plank and
// demands to see a passport. Same family as the prince and the mermaid (head half the height, big
// low-set eyes, a small mouth), but a rat: warm grey fur, big round pink-lined ears, a pale muzzle
// with a pink nose, whiskers and two buck teeth. A self-important little toll-keeper: a small green
// peaked cap with a brass badge, worn a bit crooked, a shabby brown coat with a patch and brass
// buttons, a red neckerchief, a long pink tail, big pink feet, and a lantern. Grumpy and bossy,
// never nasty: his resting face is a suspicious squint and a frown.
// Skeleton "humanoid" (the same part names as prince.mjs) + 'tail' (parent torso, drawn first).
import { C, blob, rrect, ellipsePath, piece, flat, layer, ribbon, svg } from '../kit.mjs';
import { face } from '../cast.mjs';

export const RT = {
  fur: '#9b908b', furDeep: '#72676a', furPale: '#d8ccc2', pink: '#eca4a2', pinkDeep: '#c97b7d', iris: '#2a2226', whisker: '#4a4044',
  cap: '#4d6c50', capDeep: '#35503a', band: C.redDeep, badge: C.gold, visor: C.ink,
  coat: '#8a6844', coatDeep: '#654a30', patch: '#a98a58', stitch: '#e6d7b8', brass: C.gold, brassPale: C.goldPale, scarf: C.red,
  iron: C.inkSoft, glass: C.amber, glow: '#ffe7a3', tooth: '#fffdf6',
};
const r2 = (v) => Math.round(v * 100) / 100;

// ---- head ---------------------------------------------------------------------------
const FACE = { cx: 300, cy: 318, gap: 84, eye: [34, 38], pupil: 24 };
const BROW = { dy: -54, len: 34, tilt: 9, w: 11, color: RT.furDeep, arch: 2 };
const MY = 108; // the mouth sits under the nose, at the bottom of the snout
const CHEEK = { dx: 120, dy: 50, r: 22, color: C.blush, op: 0.5 };
const { cx: FX, cy: FY, gap: FG, eye: FE } = FACE;
const EYES = [-1, 1].map((s) => [FX + s * FG, FY]);
const halfLids = (lid = 0.45) => layer('t', EYES.map(([ex, ey]) => {
  // the upper part of an ellipse a little bigger than the eye, cut straight across at the lid line
  const rx = FE[0] + 3, ry = FE[1] + 3, y = ey - FE[1] + 2 * FE[1] * lid, dx = rx * Math.sqrt(Math.max(0, 1 - ((y - ey) / ry) ** 2));
  return flat(`M ${ex - dx} ${y} Q ${ex} ${y + FE[1] * 0.18} ${ex + dx} ${y} A ${rx} ${ry} 0 ${y > ey ? 1 : 0} 0 ${ex - dx} ${y} Z`, RT.fur)
    + flat(ribbon([[ex - dx + 2, y], [ex, y + FE[1] * 0.09], [ex + dx - 2, y]], 5, 5), RT.furDeep);
}));
const teeth = (y) => layer('t', [flat(rrect(FX - 13, y, 12, 17, 3), RT.tooth), flat(rrect(FX + 1, y, 12, 17, 3), RT.tooth)]);
export function ratHead(look = -1, mood = {}) {
  const { mouth = 'frown', ...rest } = mood;
  const f = face({ ...FACE, look: [look * 0.7, 0.08], iris: RT.iris, skin: RT.fur, lidColor: RT.fur, nose: false, mouth: 'none', my: MY,
    brow: BROW, cheek: CHEEK, ...rest });
  // ears set wide and tipped outwards, a little nick in the left one
  const ear = (s) => blob([[300 + s * 120, 250], [300 + s * 138, 168], [300 + s * 196, 118], [300 + s * 250, 128], [300 + s * 272, 186], [300 + s * 248, 256], [300 + s * 190, 290]], 0.9);
  const earIn = (s) => blob([[300 + s * 150, 248], [300 + s * 160, 184], [300 + s * 202, 148], [300 + s * 240, 156], [300 + s * 252, 200], [300 + s * 230, 250], [300 + s * 190, 270]], 0.9);
  const head = [
    // big ears with pink insides
    layer('p2', [flat(ear(-1), RT.fur), flat(ear(1), RT.fur)]),
    layer('t', [flat(earIn(-1), RT.pink), flat(earIn(1), RT.pink)]),
    layer('t', [flat(ellipsePath(186, 216, 22, 30), RT.pinkDeep), flat(ellipsePath(414, 216, 22, 30), RT.pinkDeep)], { op: 0.3 }),
    // the head: wide at the eyes, narrowing to a round snout
    piece(blob([[300, 168], [392, 176], [454, 226], [478, 300], [462, 372], [404, 420], [352, 450], [300, 462], [248, 450], [196, 420], [138, 372], [122, 300], [146, 226], [208, 176]]), RT.fur, { f: 'p1' }),
    // pale muzzle
    layer('s1', [flat(blob([[300, 360], [352, 372], [380, 410], [362, 450], [300, 466], [238, 450], [220, 410], [248, 372]], 0.9), RT.furPale)]),
    // whiskers
    layer('t', [-1, 1].flatMap((s) => [[-26, 2], [0, 0], [26, -2]].map(([dy, k]) => flat(ribbon([[300 + s * 62, 410 + dy * 0.3], [300 + s * 120, 404 + dy + k * 4], [300 + s * 176, 398 + dy * 1.5]], 4, 2.5), RT.whisker)))),
    // the little green peaked cap, worn crooked
    layer('p3', [flat(blob([[218, 194], [208, 146], [232, 112], [300, 100], [368, 112], [392, 146], [382, 194], [300, 200]], 0.6), RT.cap)], { rot: -7, at: [300, 196] }),
    layer('t', [flat(ribbon([[214, 178], [300, 186], [386, 178]], 18), RT.band), flat(ribbon([[236, 124], [300, 112], [364, 124]], 5, 5), RT.capDeep)], { rot: -7, at: [300, 196] }),
    layer('s1', [flat(blob([[204, 190], [300, 202], [396, 190], [404, 204], [300, 228], [196, 204]], 0.8), RT.visor)], { rot: -7, at: [300, 196] }),
    layer('s2', [flat(blob([[300, 126], [318, 140], [314, 162], [300, 170], [286, 162], [282, 140]], 0.6), RT.badge)], { rot: -7, at: [300, 196] }),
    layer('t', [flat(ellipsePath(300, 148, 6), RT.brassPale)], { rot: -7, at: [300, 196] }),
    ...f.open,
    // pink nose with a shine, and the line down to the mouth
    layer('s1', [flat(blob([[300, 396], [282, 382], [284, 368], [300, 366], [316, 368], [318, 382]], 0.9), RT.pink)]),
    layer('t', [flat(ellipsePath(293, 373, 5, 3.5), '#fff'), flat(ribbon([[300, 394], [300, FY + MY - 6]], 3), RT.pinkDeep)], { op: 0.85 }),
    ...(mouth !== 'none' ? [mouthShape(mouth)] : []),
  ];
  return { head, blink: f.blink, half: halfLids() };
}
// mouths, all with the two buck teeth
function mouthShape(name) {
  const cx = FX, my = FY + MY;
  const m = {
    frown: [flat(`M ${cx - 24} ${my + 8} Q ${cx} ${my - 10} ${cx + 24} ${my + 8} Q ${cx} ${my} ${cx - 24} ${my + 8} Z`, C.lip), teeth(my - 1)],
    smile: [flat(`M ${cx - 20} ${my - 4} Q ${cx} ${my + 14} ${cx + 20} ${my - 4} Q ${cx} ${my + 4} ${cx - 20} ${my - 4} Z`, C.lip), teeth(my + 1)],
    grin: [flat(`M ${cx - 28} ${my - 8} Q ${cx} ${my + 30} ${cx + 28} ${my - 8} Q ${cx} ${my - 1} ${cx - 28} ${my - 8} Z`, C.lip), teeth(my - 2)],
    o: [flat(ellipsePath(cx, my + 8, 13, 16), C.lip), teeth(my - 6)],
    smirk: [flat(`M ${cx - 20} ${my + 2} Q ${cx + 2} ${my + 8} ${cx + 22} ${my - 8} Q ${cx + 3} ${my + 1} ${cx - 20} ${my + 2} Z`, C.lip), teeth(my + 1)],
  };
  return m[name].join('');
}

// ---- body ---------------------------------------------------------------------------
export const JOINT = {
  neck: [300, 450], hip: [300, 640],
  shoulder: (s) => [300 + s * 54, 484], elbow: (s) => [300 + s * 72, 574], hand: (s) => [300 + s * 84, 664],
  hipJ: (s) => [300 + s * 26, 646], knee: (s) => [300 + s * 28, 745], ankle: (s) => [300 + s * 30, 845],
};
// a lantern hanging from the front hand: ring handle at the hand, body below
function lantern(h) {
  const [x, y] = h;
  return [
    layer('t', [flat(`${ellipsePath(x, y + 2, 15, 17)} ${ellipsePath(x, y + 2, 10, 12)}`, RT.iron, { rule: 'evenodd' })]),
    layer('s1', [flat(blob([[x - 26, y + 34], [x, y + 18], [x + 26, y + 34]], 0.3), RT.iron), flat(rrect(x - 32, y + 32, 64, 12, 4), RT.iron)]),
    layer('s2', [flat(rrect(x - 26, y + 42, 52, 66, 8), RT.glass)]),
    layer('t', [flat(ellipsePath(x, y + 80, 9, 14), RT.glow), flat(ellipsePath(x, y + 70, 4, 7), '#fff')]),
    layer('t', [flat(rrect(x - 28, y + 42, 6, 66, 2), RT.iron), flat(rrect(x + 22, y + 42, 6, 66, 2), RT.iron), flat(rrect(x - 3, y + 42, 6, 66, 2), RT.iron)]),
    layer('s1', [flat(rrect(x - 34, y + 106, 68, 12, 4), RT.iron)]),
  ];
}
const glow = (h) => [layer('t', [flat(ellipsePath(h[0], h[1] + 76, 78), RT.glow)], { op: 0.3 }), layer('t', [flat(ellipsePath(h[0], h[1] + 76, 50), RT.glow)], { op: 0.3 })];
export function bodyParts() {
  const upper = (s) => {
    const p = JOINT.shoulder(s), e = JOINT.elbow(s);
    return [layer('p0', [flat(ribbon([p, [p[0] + s * 8, p[1] + 40], e], 38, 28), RT.coat), flat(ellipsePath(p[0], p[1], 22), RT.coat), flat(ellipsePath(e[0], e[1], 14), RT.coat)])];
  };
  const fore = (s) => {
    const e = JOINT.elbow(s), h = JOINT.hand(s);
    return [
      piece(ribbon([[e[0], e[1] - 2], [h[0], h[1] - 22]], 27, 32), RT.coat, { f: 'p0' }),
      // a pink paw with little fingers
      layer('s1', [flat(ellipsePath(h[0], h[1], 16, 17), RT.pink), ...[-10, 0, 10].map((dx) => flat(ellipsePath(h[0] + dx, h[1] + 15, 5.5, 7), RT.pink))]),
      layer('t', [flat(ellipsePath(h[0], h[1] - 20, 17, 7), RT.coatDeep)]),
    ];
  };
  const thigh = (s) => {
    const hp = JOINT.hipJ(s), k = JOINT.knee(s);
    return [layer('p0', [flat(ribbon([[hp[0], hp[1] - 20], hp, k], 36, 28), RT.fur), flat(ellipsePath(k[0], k[1] + 2, 14.5, 14), RT.fur)])];
  };
  const shin = (s) => {
    const k = JOINT.knee(s), a = JOINT.ankle(s);
    return [
      piece(ribbon([[k[0], k[1] - 6], [a[0], a[1] + 10]], 28, 22), RT.fur, { f: 'p0' }),
      // long pink rat feet, toes turned out
      layer('s1', [flat(blob([[a[0] - s * 18, 888], [a[0] - s * 22, 862], [a[0] - s * 4, 846], [a[0] + s * 30, 860], [a[0] + s * 58, 872], [a[0] + s * 62, 886]], 0.8), RT.pink)]),
      layer('t', [...[0, 1, 2].map((i) => flat(ellipsePath(a[0] + s * (50 + i * 2), 872 + i * 8, 7, 5), RT.pink)), flat(ribbon([[a[0] + s * 10, 870], [a[0] + s * 40, 878]], 3), RT.pinkDeep)]),
    ];
  };
  return {
    // a long pink tail curling out to the right from under the coat
    tail: [
      piece(ribbon([[312, 660], [380, 760], [470, 806], [540, 772], [556, 700], [526, 660], [498, 676]], 24, 8), RT.pink, { f: 'p0' }),
      layer('t', [[392, 772], [432, 794], [474, 804], [512, 794], [540, 768], [552, 734]].map(([x, y]) => flat(ellipsePath(x, y, 2.5, 6), RT.pinkDeep)), { op: 0.6 }),
    ],
    torso: [
      piece(blob([[282, 420], [318, 420], [322, 476], [278, 476]], 0.4), RT.fur, { f: 'p0' }),
      // pale belly fur, then a long shabby coat open over it
      piece(blob([[262, 470], [338, 470], [352, 560], [342, 660], [300, 676], [258, 660], [248, 560]], 0.8), RT.furPale, { f: 'p0' }),
      piece(blob([[250, 462], [284, 466], [292, 540], [282, 620], [280, 700], [226, 716], [214, 692], [232, 580], [236, 510]], 0.6), RT.coat, { f: 'p1' }),
      piece(blob([[350, 462], [316, 466], [308, 540], [318, 620], [320, 700], [374, 716], [386, 692], [368, 580], [364, 510]], 0.6), RT.coat, { f: 'p2' }),
      // lapels, a patch with stitches, brass buttons
      layer('t', [flat(blob([[262, 470], [290, 470], [284, 520], [270, 500]], 0.4), RT.coatDeep), flat(blob([[338, 470], [310, 470], [316, 520], [330, 500]], 0.4), RT.coatDeep)]),
      layer('s2', [flat(rrect(232, 616, 38, 36, 4), RT.patch)], { rot: -8, at: [251, 634] }),
      layer('t', [flat(ribbon([[236, 620], [248, 618]], 2.5), RT.stitch), flat(ribbon([[254, 616], [266, 614]], 2.5), RT.stitch), flat(ribbon([[238, 650], [250, 648]], 2.5), RT.stitch), flat(ribbon([[256, 646], [268, 644]], 2.5), RT.stitch)], { rot: -8, at: [251, 634] }),
      layer('t', [[324, 560], [326, 604], [326, 648]].map(([x, y]) => flat(ellipsePath(x, y, 8), RT.brass))),
      layer('t', [flat(ribbon([[220, 704], [250, 712], [282, 704]], 6), RT.coatDeep), flat(ribbon([[318, 704], [350, 712], [380, 704]], 6), RT.coatDeep)]),
      // red neckerchief, knotted to one side
      layer('s1', [flat(blob([[258, 458], [300, 470], [342, 458], [346, 480], [300, 494], [254, 480]], 0.8), RT.scarf), flat(blob([[318, 482], [342, 486], [346, 524], [328, 516]], 0.5), RT.scarf)]),
      layer('t', [flat(ellipsePath(322, 486, 10, 9), C.redDeep)]),
    ],
    upperBack: upper(-1), foreBack: fore(-1), upperFront: upper(1), foreFront: fore(1),
    thighBack: thigh(-1), shinBack: shin(-1), thighFront: thigh(1), shinFront: shin(1),
    lantern: lantern(JOINT.hand(1)), glow: glow(JOINT.hand(1)),
  };
}

// ---- puppet composition (used by the sheet; the player does the same with rig()) --------
const rot = (a, [x, y]) => (a ? `rotate(${r2(a)} ${x} ${y})` : '');
function compose(parts, angles = {}, show = {}, top = []) {
  const by = new Map(parts.map((p) => [p.id, p]));
  const order = [...parts.filter((p) => !top.includes(p.id)), ...parts.filter((p) => top.includes(p.id))];
  return order.filter((p) => !p.show || show[p.show] === p.when).map((p) => {
    const t = []; let anc = 0;
    for (let q = by.get(p.parent); q; q = by.get(q.parent)) { const a = angles[q.id] ?? 0; anc += a; t.unshift(rot(a, q.pivot)); }
    t.push(rot((angles[p.id] ?? 0) - (p.upright ? anc : 0), p.pivot));
    const tr = t.filter(Boolean).join(' ');
    return `<g${tr ? ` transform="${tr}"` : ''}>${[p.body].flat(9).join('')}</g>`;
  }).join('\n');
}
function partList(headBody, features = []) {
  const P = bodyParts();
  return [
    { id: 'tail', parent: 'torso', pivot: [310, 656], body: P.tail },
    { id: 'foreBack', parent: 'upperBack', pivot: JOINT.elbow(-1), body: P.foreBack },
    { id: 'upperBack', parent: 'torso', pivot: JOINT.shoulder(-1), body: P.upperBack },
    { id: 'shinBack', parent: 'thighBack', pivot: JOINT.knee(-1), body: P.shinBack },
    { id: 'thighBack', parent: 'torso', pivot: JOINT.hipJ(-1), body: P.thighBack },
    { id: 'shinFront', parent: 'thighFront', pivot: JOINT.knee(1), body: P.shinFront },
    { id: 'thighFront', parent: 'torso', pivot: JOINT.hipJ(1), body: P.thighFront },
    { id: 'torso', parent: null, pivot: JOINT.hip, body: P.torso },
    { id: 'head', parent: 'torso', pivot: JOINT.neck, body: headBody },
    ...features,
    { id: 'glow', parent: 'foreFront', pivot: JOINT.hand(1), upright: true, show: 'prop', when: 'lantern', body: P.glow },
    { id: 'lantern', parent: 'foreFront', pivot: JOINT.hand(1), upright: true, show: 'prop', when: 'lantern', body: P.lantern },
    { id: 'foreFront', parent: 'upperFront', pivot: JOINT.elbow(1), body: P.foreFront },
    { id: 'upperFront', parent: 'torso', pivot: JOINT.shoulder(1), body: P.upperFront },
  ];
}

// ---- the sheet entry ---------------------------------------------------------------
const B = (o) => ({ ...BROW, ...o });
export const character = {
  name: '阴沟里的老鼠', skeleton: '直立小动物（头、尾巴、身体、带手肘的两臂、带膝盖的两腿）· 道具：提灯', neck: JOINT.neck, headCrop: [40, 60, 520, 460],
  // pose: { angles, show: { prop }, top }; spec.half: half-shut lids (his usual squint); spec.tilt turns the head
  layers({ look = -1, mood = {}, pose = {}, shut = false, half = false, tilt = 0 } = {}) {
    const h = ratHead(look, mood);
    const show = { prop: 'lantern', ...(pose.show ?? {}) };
    return [{ svg: svg(600, 900, [compose(partList([...h.head, shut ? h.blink : half ? h.half : '']), { ...pose.angles, head: (pose.angles?.head ?? 0) + tilt }, show, pose.top)]) }];
  },
  moods: [
    ['怀疑', { half: true, look: 1, mood: { look: [0.6, 0.1] } }],
    ['要护照！', { look: 1, mood: { mouth: 'o', look: [0.7, 0], brow: B({ dy: -48, tilt: 16, arch: 0 }) } }],
    ['气坏了', { look: 0, mood: { mouth: 'frown', lid: 0.2, brow: B({ dy: -46, tilt: 18, arch: 0 }), cheek: { ...CHEEK, r: 30, color: C.red, op: 0.7 } } }],
    ['得意', { half: true, look: -1, mood: { mouth: 'smirk', look: [-0.6, -0.2], brow: B({ dy: -60, tilt: -2, arch: 6 }) } }],
    ['吓一跳', { look: 0, mood: { mouth: 'o', look: [0, -0.2], brow: B({ dy: -68, tilt: -8, arch: 8 }) } }],
    ['闭眼', { shut: true }],
  ],
  poses: [
    ['提灯巡查', { half: true, look: 1, mood: { look: [0.6, 0.2] }, pose: { angles: { upperFront: -30, foreFront: -24, upperBack: 10 } }, tilt: 4 }],
    ['伸手要护照', { look: 1, mood: { mouth: 'o', look: [0.7, 0], brow: B({ dy: -48, tilt: 16, arch: 0 }) }, pose: { show: { prop: null }, angles: { upperFront: -76, foreFront: -14, upperBack: 30, foreBack: -96, thighFront: -8 } }, tilt: 6 }],
    ['追赶', { look: 1, mood: { mouth: 'o', look: [0.8, 0], brow: B({ dy: -46, tilt: 18, arch: 0 }) }, pose: { angles: { torso: 8, upperFront: -50, foreFront: -30, upperBack: 50, foreBack: 20, thighFront: -34, shinFront: 20, thighBack: 26, shinBack: 30, tail: -14 } }, tilt: -4 }],
    ['跺脚大叫', { look: 0, mood: { mouth: 'grin', lid: 0.25, brow: B({ dy: -46, tilt: 18, arch: 0 }) }, pose: { show: { prop: null }, angles: { upperFront: -112, foreFront: -40, upperBack: 112, foreBack: 40, thighBack: 4, thighFront: -30, shinFront: 36, tail: 12 } } }],
  ],
  palette: [['灰毛', RT.fur], ['浅色口鼻', RT.furPale], ['粉耳粉鼻', RT.pink], ['绿色小帽', RT.cap], ['帽带红', RT.band], ['旧外套棕', RT.coat], ['补丁', RT.patch], ['红围巾', RT.scarf], ['铜扣', RT.brass], ['灯光', RT.glass]],
};

// ---- the rig ------------------------------------------------------------------------
// Extra parts: 'tail' (parent torso, pivot under the coat, drawn first); 'lidsHalf' (show: 'eyes',
// when: 'half': his suspicious squint, the default); 'mouth-smirk'. Mouths carry the buck teeth.
// Prop 'lantern' = two parts on the front hand, both upright: true so the lantern hangs straight:
// 'glow' (a soft halo; fade it with alphas / a glow beat) and 'lantern'. Shown by default.
export function rig() {
  const { cx, cy, gap, eye, pupil } = FACE;
  const brow = (s) => { const ex = cx + s * gap, y = cy + BROW.dy, l = BROW.len * 0.55; return flat(ribbon([[ex - s * l, y + BROW.tilt], [ex, y - BROW.arch], [ex + s * l, y - BROW.tilt * 0.6]], BROW.w, BROW.w * 0.55), BROW.color); };
  const my = cy + MY;
  const h = ratHead(0, { mouth: 'none', brow: null, pupil: 0.001 });
  const features = [
    { id: 'pupils', parent: 'head', pivot: [cx, cy], slide: [eye[0] - pupil - 1, eye[1] - pupil - 1],
      body: EYES.map(([ex, ey]) => flat(ellipsePath(ex, ey, pupil, pupil * 1.06), RT.iris) + flat(ellipsePath(ex - pupil * 0.34, ey - pupil * 0.38, pupil * 0.3), '#fff', { op: 0.92 })) },
    { id: 'lidsHalf', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'half', body: [h.half] },
    { id: 'lids', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'shut', body: [h.blink] },
    { id: 'browL', parent: 'head', pivot: [cx - gap, cy + BROW.dy], body: [layer('t', [brow(-1)])] },
    { id: 'browR', parent: 'head', pivot: [cx + gap, cy + BROW.dy], body: [layer('t', [brow(1)])] },
    ...['frown', 'smile', 'grin', 'o', 'smirk'].map((name) => ({ id: `mouth-${name}`, parent: 'head', pivot: [cx, my], show: 'mouth', when: name, body: [mouthShape(name)] })),
  ];
  const parts = partList(h.head, features);
  return { name: 'rat', size: [600, 900], root: 'torso', feet: [300, 889], defaults: { eyes: 'half', mouth: 'frown', prop: 'lantern' },
    parts: parts.map((p) => ({ ...p, svg: svg(600, 900, [p.body].flat(9)), body: undefined })) };
}
