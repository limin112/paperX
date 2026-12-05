// The Little Mermaid. Same family proportions as Snow White (head half the height, wide face,
// big low-set eyes), her own silhouette: long golden hair that floats, a starfish clip, a scaled tail.
// Skeleton "fishtail": head, hair-back, torso, two arms with elbows, tail in three jointed parts.
import { C, blob, poly, rrect, ellipsePath, piece, flat, flatStrip, layer, ribbon, group, svg } from './kit.mjs';
import { face } from './cast.mjs';

export const MER = { hair: '#e9b550', hairDeep: '#c98f2c', skin: C.snow, tail: '#2f8f8a', tailDeep: '#226a6b', tailPale: '#8fd0c4', fin: '#a9dccf', top: C.coral, iris: '#1d5a5c' };
const star = (cx, cy, R, r, rot = -90) => blob(Array.from({ length: 10 }, (_, i) => { const a = ((rot + i * 36) * Math.PI) / 180, k = i % 2 ? r : R; return [cx + Math.cos(a) * k, cy + Math.sin(a) * k]; }), 0.55);
const turn = (deg, at, body) => `<g${deg ? ` transform="rotate(${deg} ${at[0]} ${at[1]})"` : ''}>${Array.isArray(body) ? body.join('') : body}</g>`;

// ---- head: two layers, the long hair behind the body and the head in front of it ----
export function mermaidHead(look = -1, mood = {}) {
  const f = face({ cx: 300, cy: 324, gap: 84, eye: [34, 38], look: [look * 0.7, 0.08], pupil: 24, iris: MER.iris, skin: MER.skin, nose: false, mouth: 'smile', my: 62,
    brow: { dy: -54, len: 22, tilt: -3, w: 5, color: MER.hairDeep, arch: 3 }, cheek: { dx: 118, dy: 52, r: 28, color: C.blush, op: 0.75 }, ...mood });
  const hairBack = [
    piece(blob([[300, 36], [404, 52], [482, 116], [516, 214], [522, 330], [540, 440], [522, 540], [552, 622], [506, 684], [456, 642], [424, 560], [408, 470], [300, 452], [192, 470], [176, 560], [144, 642], [94, 684], [48, 622], [78, 540], [60, 440], [78, 330], [84, 214], [118, 116], [196, 52]]), MER.hair, { f: 'p0' }),
    layer('t', [[[470, 300], [500, 420], [486, 520], [514, 610]], [[130, 300], [100, 420], [114, 520], [86, 610]], [[440, 470], [462, 560], [486, 630]], [[160, 470], [138, 560], [114, 630]]].map((p) => flat(ribbon(p, 9, 4), MER.hairDeep)), { op: 0.7 }),
  ];
  const head = [
    piece(blob([[300, 150], [390, 160], [452, 214], [474, 302], [460, 374], [410, 422], [300, 438], [190, 422], [140, 374], [126, 302], [148, 214], [210, 160]]), MER.skin, { f: 'p1' }),
    // side-swept fringe
    piece(blob([[122, 380], [96, 282], [102, 184], [158, 92], [300, 56], [442, 92], [498, 184], [506, 284], [484, 380], [472, 304], [448, 244], [388, 216], [304, 236], [220, 262], [164, 300], [136, 334]], 0.9), MER.hair, { f: 'p2' }),
    layer('t', [flat(ribbon([[180, 120], [290, 96], [400, 150], [452, 232]], 8, 4), MER.hairDeep), flat(ribbon([[150, 190], [230, 190], [300, 218]], 7, 3), MER.hairDeep)], { op: 0.6 }),
    // starfish clip
    layer('s1', [flat(star(438, 150, 46, 21, -100), C.coral)]),
    layer('t', [flat(ellipsePath(438, 150, 7), '#f6b9a6')]),
    ...f.open,
  ];
  return { hairBack, head, blink: f.blink };
}

// ---- body ------------------------------------------------------------------------
const scales = (cx, y0, y1, w0, w1) => {
  const rows = [];
  for (let y = y1 - 26, i = 0; y >= y0 - 2; y -= 24, i++) {
    const w = w0 + ((w1 - w0) * (y - y0)) / (y1 - y0), n = Math.max(2, Math.round(w / 26)), sw = w / n, off = i % 2 ? sw / 2 : 0;
    let d = `M ${cx - w / 2 - 3} ${y} H ${cx + w / 2 + 3} V ${y + 22}`;
    for (let k = 0; k <= n; k++) { const x1 = cx + w / 2 + 3 - k * sw + off; d += ` Q ${x1 - sw / 2} ${y + 40} ${Math.max(cx - w / 2 - 3, x1 - sw)} ${y + 22}`; }
    rows.push(flat(d + ' Z', [MER.tail, '#3aa39b', MER.tailPale][i % 3]));
  }
  return rows; // bottom row first, so upper rows overlap lower ones
};
// Joints, in the 600 x 900 drawing. Every part below is drawn in the rest pose around them.
export const JOINT = { neck: [300, 450], hip: [300, 556], knee: [300, 672], ankle: [300, 782], shoulder: (s) => [300 + s * 48, 474], elbow: (s) => [300 + s * 66, 562], hand: (s) => [300 + s * 80, 650] };
// The body as separate parts (arrays of SVG strings), s = -1 for the back arm, +1 for the front arm.
export function bodyParts() {
  const finLobe = (s) => blob([[300, 776], [300 + s * 56, 786], [300 + s * 122, 814], [300 + s * 150, 866], [300 + s * 84, 862], [300 + s * 24, 838], [300, 812]], 0.9);
  const upper = (s) => { const p = JOINT.shoulder(s), e = JOINT.elbow(s); return [piece(ribbon([[p[0], p[1] + 2], e], 21, 19), MER.skin, { f: 'p0' }), layer('t', [flat(ellipsePath(p[0], p[1] + 2, 13), MER.skin)])]; };
  const fore = (s) => { const e = JOINT.elbow(s), h = JOINT.hand(s); return [piece(ribbon([[e[0], e[1] - 4], [h[0], h[1] - 12]], 19, 16), MER.skin, { f: 'p0' }), layer('s1', [flat(ellipsePath(h[0], h[1], 16, 17), MER.skin)]), layer('t', [flat(ellipsePath(h[0] - s * 3, h[1] - 22, 11, 5), C.white)])]; };
  return {
    fin: [
      layer('s1', [flat(finLobe(-1), MER.fin), flat(finLobe(1), MER.fin)]),
      flatStrip('M 296 790 Q 258 812 196 852 M 298 796 Q 276 826 236 856 M 304 790 Q 342 812 404 852 M 302 796 Q 324 826 364 856', MER.tail, 3.2, { op: 0.6 }),
    ],
    tail2: [
      piece(blob([[262, 664], [338, 664], [330, 730], [318, 792], [282, 792], [270, 730]], 0.5), MER.tail, { f: 'p2' }),
      layer('t', scales(300, 676, 792, 76, 36)),
      layer('t', [flat(ellipsePath(300, 786, 20, 12), MER.tailPale)]),
    ],
    // drawn after the lower part, so its last row of scales covers the joint
    tail1: [
      piece(blob([[242, 548], [358, 548], [354, 612], [342, 690], [258, 690], [246, 612]], 0.5), MER.tail, { f: 'p1' }),
      layer('t', scales(300, 566, 690, 112, 82)),
      layer('s1', [flat(blob([[236, 544], [364, 544], [368, 566], [342, 578], [321, 566], [300, 580], [279, 566], [258, 578], [232, 566]], 0.8), MER.tailPale)]),
    ],
    torso: [
      piece(blob([[287, 424], [313, 424], [316, 464], [284, 464]], 0.4), MER.skin, { f: 'p0' }),
      piece(blob([[258, 454], [342, 454], [352, 500], [346, 556], [254, 556], [248, 500]], 0.6), MER.skin, { f: 'p1' }),
      layer('s1', [flat(blob([[250, 478], [350, 478], [354, 520], [328, 530], [300, 520], [272, 530], [246, 520]], 0.8), MER.top)]),
      layer('t', [278, 289, 300, 311, 322].map((x, i) => flat(ellipsePath(x, 462 + [0, 5, 7, 5, 0][i], 5), C.white))),
    ],
    upperBack: upper(-1), foreBack: fore(-1), upperFront: upper(1), foreFront: fore(1),
  };
}
// pose: { back: [shoulder, elbow], front: [shoulder, elbow], tail: [hip, knee, fin] } in degrees, clockwise on screen
export function mermaidBody(pose = {}) {
  const { back = [6, 0], front = [-6, 0], tail = [0, 14, 12] } = pose;
  const P = bodyParts();
  const arm = (s, [sh, el], up, fo) => turn(sh, JOINT.shoulder(s), [...up, turn(el, JOINT.elbow(s), fo)]);
  const tailG = turn(tail[0], JOINT.hip, [turn(tail[1], JOINT.knee, [turn(tail[2], JOINT.ankle, P.fin), ...P.tail2]), ...P.tail1]);
  return {
    back: group('arm-back', arm(-1, back, P.upperBack, P.foreBack), 'data-pivot="252,474" data-hand="220,650"'),
    costume: group('costume', [tailG, ...P.torso]),
    front: group('arm-front', arm(1, front, P.upperFront, P.foreFront), 'data-pivot="348,474" data-hand="380,650"'),
  };
}

// the two drawings the book loads, in the same shape as every other character
export function headMermaid() { const h = mermaidHead(); return svg(600, 900, [group('hair-back', h.hairBack), group('head', h.head), group('blink', h.blink)]); }
export function costumeMermaid() { const b = mermaidBody(); return svg(600, 900, [b.back, b.costume, b.front]); }

// ---- the rig: every moving part as its own drawing, with its joint and its parent ----
// Parts are listed bottom to top. A player rasterises each one once (in whatever style is
// loaded) and then only moves pictures, so one character costs the same in every style.
//   pivot   the joint the part turns about, in the 600 x 900 drawing
//   parent  the part it rides on
//   show    a group of alternatives: only the one named by the pose is drawn (mouths, lids)
//   slide   the part is moved, not turned (pupils), by up to this many units
export function mermaidRig() {
  const P = bodyParts();
  const cx = 300, cy = 324, gap = 84, eye = [34, 38], pupil = 24;
  const one = (body) => svg(600, 900, body);
  const eyes = [-1, 1].map((s) => [cx + s * gap, cy, s]);
  const brow = (s) => { const ex = cx + s * gap, y = cy - 54; return flat(ribbon([[ex - s * 12, y - 3], [ex, y - 3], [ex + s * 12, y + 2]], 5, 3), MER.hairDeep); };
  const my = cy + 62;
  const mouths = {
    smile: flat(`M ${cx - 17} ${my - 4} Q ${cx} ${my + 16} ${cx + 17} ${my - 4} Q ${cx} ${my + 4} ${cx - 17} ${my - 4} Z`, C.lip),
    grin: flat(`M ${cx - 26} ${my - 8} Q ${cx} ${my + 30} ${cx + 26} ${my - 8} Q ${cx} ${my - 1} ${cx - 26} ${my - 8} Z`, C.lip) + flat(`M ${cx - 20} ${my - 4} Q ${cx} ${my + 2} ${cx + 20} ${my - 4} Q ${cx} ${my + 9} ${cx - 20} ${my - 4} Z`, '#fff'),
    o: flat(ellipsePath(cx, my + 2, 9, 12), C.lip),
    frown: flat(`M ${cx - 16} ${my + 6} Q ${cx} ${my - 10} ${cx + 16} ${my + 6} Q ${cx} ${my - 2} ${cx - 16} ${my + 6} Z`, C.lip),
  };
  const h = mermaidHead(0, { mouth: 'none', brow: null, pupil: 0.001 }); // the head without the features that move
  const parts = [
    { id: 'hairBack', parent: 'head', pivot: [300, 250], body: h.hairBack },
    { id: 'upperBack', parent: 'torso', pivot: JOINT.shoulder(-1), body: P.upperBack },
    { id: 'foreBack', parent: 'upperBack', pivot: JOINT.elbow(-1), body: P.foreBack },
    { id: 'fin', parent: 'tail2', pivot: JOINT.ankle, body: P.fin },
    { id: 'tail2', parent: 'tail1', pivot: JOINT.knee, body: P.tail2 },
    { id: 'tail1', parent: 'torso', pivot: JOINT.hip, body: P.tail1 },
    { id: 'torso', parent: null, pivot: JOINT.hip, body: P.torso },
    { id: 'head', parent: 'torso', pivot: JOINT.neck, body: h.head },
    { id: 'pupils', parent: 'head', pivot: [cx, cy], slide: [eye[0] - pupil - 1, eye[1] - pupil - 1],
      body: eyes.map(([ex, ey]) => flat(ellipsePath(ex, ey, pupil, pupil * 1.06), MER.iris) + flat(ellipsePath(ex - pupil * 0.34, ey - pupil * 0.38, pupil * 0.3), '#fff', { op: 0.92 })) },
    { id: 'lids', parent: 'head', pivot: [cx, cy], show: 'eyes', when: 'shut',
      body: [layer('t', eyes.map(([ex, ey]) => flat(ellipsePath(ex, ey, eye[0] + 2.5, eye[1] + 2.5), MER.skin))), ...eyes.map(([ex, ey]) => flatStrip(`M ${ex - eye[0] + 2} ${ey + 3} Q ${ex} ${ey + eye[1] * 0.55} ${ex + eye[0] - 2} ${ey + 3}`, C.ink, 4.2))] },
    { id: 'browL', parent: 'head', pivot: [cx - gap, cy - 54], body: [layer('t', [brow(-1)])] },
    { id: 'browR', parent: 'head', pivot: [cx + gap, cy - 54], body: [layer('t', [brow(1)])] },
    ...Object.entries(mouths).map(([name, body]) => ({ id: `mouth-${name}`, parent: 'head', pivot: [cx, my], show: 'mouth', when: name, body: [body] })),
    { id: 'upperFront', parent: 'torso', pivot: JOINT.shoulder(1), body: P.upperFront },
    { id: 'foreFront', parent: 'upperFront', pivot: JOINT.elbow(1), body: P.foreFront },
  ];
  return { name: 'mermaid', size: [600, 900], root: 'torso', feet: JOINT.ankle, parts: parts.map((p) => ({ ...p, svg: one(p.body), body: undefined })) };
}
