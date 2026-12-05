// 《拇指姑娘》地点素材：只描述形状与色块，画风由 kit 的 style 决定。
// 关键尺度在这里固定：睡莲叶 700 宽、胡桃壳摇篮 500 宽、麦茬单簇 900 高。
import { C, blob, poly, rrect, ellipsePath, piece, flat, flatStrip, layer, ribbon, svg, rng } from '../kit.mjs';

const TAU = Math.PI * 2;
const leaf = (cx, cy, rx, ry, color, rot = 0) =>
  flat(ellipsePath(cx, cy, rx, ry), color, { rot, at: [cx, cy] });
const vein = (pts, color = C.mossDeep, width = 5) => flatStrip(pts, color, width);

// ---- 温暖室内 ---------------------------------------------------------------
// 木窗：窗框收在四边，中央留给天空与窗外的微缩花园。
function windowDay() {
  const panes = [
    [74, 70, 372, 450], [466, 70, 372, 450], [74, 540, 372, 450], [466, 540, 372, 450],
  ];
  return svg(920, 1060, [
    piece(poly([[0, 0], [920, 0], [920, 1060], [0, 1060]]), C.woodDeep),
    piece(poly([[46, 46], [874, 46], [874, 1014], [46, 1014]]), C.sky),
    piece(blob([[46, 760], [170, 650], [370, 710], [540, 620], [760, 700], [874, 650], [874, 1014], [46, 1014]], 0.9), C.sage),
    piece(blob([[46, 840], [230, 760], [440, 820], [650, 748], [874, 812], [874, 1014], [46, 1014]], 0.9), C.moss),
    layer('s1', [
      leaf(150, 900, 88, 34, C.leaf, -22), leaf(245, 930, 74, 28, C.mossDeep, 18),
      leaf(720, 910, 96, 38, C.leaf, 25), leaf(640, 955, 72, 30, C.sage, -18),
      leaf(380, 790, 70, 28, C.leaf, -8),
    ]),
    layer('s1', [
      flat(ellipsePath(180, 860, 24), C.blush), flat(ellipsePath(180, 860, 9), C.goldPale),
      flat(ellipsePath(750, 875, 27), C.cream), flat(ellipsePath(750, 875, 10), C.gold),
      flat(ellipsePath(395, 770, 18), C.coral), flat(ellipsePath(395, 770, 7), C.goldPale),
    ]),
    ...panes.map(([x, y, w, h]) => piece(rrect(x, y, w, h, 4), C.white, { op: 0.06, f: 'p0' })),
    piece(poly([[440, 46], [480, 46], [480, 1014], [440, 1014]]), C.woodPale),
    piece(poly([[46, 510], [874, 510], [874, 550], [46, 550]]), C.woodPale),
    layer('t', [flatStrip('M 480 46 V 1014', C.goldPale, 5), flatStrip('M 46 530 H 874', C.goldPale, 5)], { op: 0.55 }),
  ]);
}

// 窗台：前沿厚、顶面浅，有几道木纹，不铺满整个画面。
function sill() {
  return svg(2400, 620, [
    piece(blob([[0, 70], [420, 34], [960, 64], [1450, 40], [1980, 60], [2400, 34], [2400, 620], [0, 620]], 0.75), C.wood),
    piece(blob([[0, 34], [460, 0], [980, 28], [1500, 0], [1980, 30], [2400, 0], [2400, 230], [0, 250]], 0.7), C.woodPale),
    layer('t', [
      flatStrip('M 80 126 C 430 92 720 152 1120 112 S 1860 150 2320 96', C.wood, 8),
      flatStrip('M 250 194 C 630 166 860 214 1240 178 S 1900 208 2210 168', C.tan, 5),
      flatStrip('M 50 80 C 440 44 760 94 1140 62', C.cream, 4),
    ], { op: 0.65 }),
  ]);
}

function curtain() {
  return svg(620, 1400, [
    piece(blob([[90, 0], [620, 0], [620, 1400], [350, 1400], [300, 1120], [330, 810], [250, 520], [290, 230]], 0.85), C.coral),
    piece(ribbon([[180, 0], [210, 400], [150, 760], [235, 1100], [215, 1400]], 90, 120), C.blush),
    piece(ribbon([[410, 0], [370, 420], [455, 790], [390, 1110], [420, 1400]], 100, 130), C.red),
    piece(ribbon([[210, 770], [390, 810]], 46, 46), C.gold),
    layer('t', [flatStrip('M 145 30 C 180 380 110 650 168 930', C.cream, 7)], { op: 0.35 }),
  ]);
}

// 500 × 390：胡桃壳的左右最外缘就是画布边缘，壳口完全敞开可看见内衬。
function walnutCradle() {
  const shell = blob([[0, 92], [65, 24], [180, 0], [330, 8], [438, 50], [500, 116], [474, 224], [396, 316], [280, 374], [155, 376], [58, 318], [10, 220]], 0.9);
  return svg(500, 390, [
    piece(ellipsePath(250, 346, 238, 30), C.woodDeep, { op: 0.25, f: 'p0' }),
    piece(shell, C.wood),
    piece(blob([[30, 104], [100, 42], [228, 26], [370, 48], [468, 118], [430, 206], [322, 258], [176, 250], [66, 198]], 0.9), C.woodDeep),
    piece(blob([[54, 116], [126, 66], [246, 54], [368, 76], [440, 128], [394, 186], [296, 218], [176, 210], [88, 174]], 0.9), C.woodPale),
    piece(blob([[94, 132], [164, 92], [258, 86], [350, 108], [398, 140], [344, 184], [248, 198], [154, 184], [112, 160]], 0.9), C.cream),
    piece(blob([[132, 154], [198, 126], [278, 130], [330, 156], [288, 182], [204, 184], [152, 174]], 0.9), C.blush, { op: 0.72 }),
    layer('t', [
      vein('M 66 76 C 130 108 128 180 80 260', C.woodPale, 7),
      vein('M 144 36 C 174 92 164 178 132 286', C.tan, 6),
      vein('M 250 24 C 234 98 258 202 244 330', C.woodPale, 7),
      vein('M 360 38 C 322 104 342 212 388 282', C.tan, 6),
      vein('M 446 82 C 398 126 410 202 446 236', C.woodPale, 6),
      vein('M 76 214 C 116 252 146 306 158 360', C.woodPale, 6),
      vein('M 138 236 C 174 278 196 326 204 370', C.tan, 5),
      vein('M 210 252 C 228 294 236 334 238 372', C.woodPale, 6),
      vein('M 292 252 C 282 298 282 340 280 374', C.tan, 5),
      vein('M 366 238 C 338 282 324 330 322 368', C.woodPale, 6),
      vein('M 426 210 C 394 254 376 302 372 350', C.tan, 5),
      flatStrip('M 114 128 Q 238 94 366 130', C.white, 5),
    ], { op: 0.55 }),
  ]);
}

// 出生花：花冠像一只朝上的碗，内侧留给拇指姑娘，不画花心挡住站位。
function birthFlower() {
  return svg(700, 760, [
    piece(ribbon([[350, 750], [326, 580], [360, 410], [348, 270]], 34, 22), C.mossDeep),
    piece(blob([[340, 612], [180, 556], [104, 472], [232, 470], [348, 530]], 0.9), C.leaf),
    piece(blob([[356, 548], [494, 474], [600, 440], [530, 542], [374, 596]], 0.9), C.moss),
    piece(blob([[350, 334], [242, 282], [106, 292], [62, 218], [180, 160], [258, 72], [350, 20], [442, 72], [520, 160], [638, 218], [594, 292], [458, 282]], 0.92), C.blush),
    piece(blob([[350, 314], [270, 270], [154, 278], [122, 226], [212, 186], [350, 148], [488, 186], [578, 226], [546, 278], [430, 270]], 0.9), C.coral),
    piece(blob([[350, 286], [278, 254], [196, 258], [350, 190], [504, 258], [422, 254]], 0.9), C.goldPale),
    piece(ellipsePath(350, 272, 126, 54), C.cream),
    layer('t', [
      vein('M 350 296 V 236', C.gold, 6),
      vein('M 350 268 L 284 246', C.gold, 5), vein('M 350 268 L 416 246', C.gold, 5),
    ], { op: 0.7 }),
  ]);
}

function pottedSprout() {
  return svg(480, 660, [
    piece(poly([[100, 430], [380, 430], [346, 644], [134, 644]]), C.coral),
    piece(poly([[88, 408], [392, 408], [380, 458], [100, 458]]), C.blush),
    piece(ribbon([[240, 420], [234, 292], [252, 170]], 18, 10), C.mossDeep),
    piece(blob([[236, 326], [108, 300], [64, 220], [174, 214], [244, 274]], 0.9), C.leaf),
    piece(blob([[244, 260], [348, 218], [416, 140], [332, 128], [252, 198]], 0.9), C.moss),
    piece(blob([[242, 192], [190, 126], [196, 54], [252, 102], [282, 158]], 0.9), C.sage),
  ]);
}

// ---- 巨型睡莲池塘 -----------------------------------------------------------
// 700 × 360：外缘宽 700；叶片有缺口，叶脉从中央发散，叶面足够站人。
function lilyPad() {
  const outline = blob([[342, 178], [38, 136], [0, 72], [94, 34], [252, 12], [438, 24], [590, 66], [700, 118], [640, 212], [500, 294], [322, 332], [150, 304], [54, 246], [122, 202], [240, 186]], 0.9);
  return svg(700, 360, [
    piece(ellipsePath(350, 318, 306, 28), C.tealDeep, { op: 0.2, f: 'p0' }),
    piece(outline, C.mossDeep),
    piece(blob([[342, 166], [54, 130], [18, 78], [106, 48], [254, 28], [432, 38], [576, 76], [680, 122], [618, 196], [486, 270], [318, 306], [162, 282], [74, 230], [132, 192], [238, 176]], 0.9), C.leaf),
    piece(blob([[330, 154], [122, 122], [300, 84], [468, 98], [610, 128], [552, 176], [386, 210], [214, 194]], 0.9), C.sage, { op: 0.35 }),
    layer('t', [
      ...[[180, 88], [270, 60], [380, 58], [492, 78], [580, 112], [170, 240], [280, 276], [406, 270], [520, 224]].map(([x, y]) => vein(`M 342 176 L ${x} ${y}`, C.mossDeep, 5)),
      flatStrip('M 342 176 Q 406 138 492 148', C.cream, 5),
    ], { op: 0.66 }),
  ]);
}

function waterRipple() {
  return svg(560, 200, [
    layer('t', [
      flatStrip('M 42 116 C 146 70 334 74 506 118', C.white, 9),
      flatStrip('M 96 150 C 204 118 350 120 462 150', C.tealPale, 7),
      flatStrip('M 198 56 C 260 36 340 38 390 58', C.white, 6),
    ], { op: 0.55 }),
  ]);
}

function pondReeds() {
  const R = rng(81), stems = [], heads = [], leaves = [];
  for (let i = 0; i < 11; i++) {
    const x = 40 + i * 49 + R() * 18, h = 560 + R() * 430, lean = (R() - 0.5) * 130;
    stems.push(flat(ribbon([[x, 1080], [x + lean * 0.3, 1080 - h * 0.5], [x + lean, 1080 - h]], 12, 6), i % 2 ? C.mossDeep : C.leaf));
    heads.push(flat(ellipsePath(x + lean, 1040 - h, 18, 64), C.wood, { rot: lean * 0.12, at: [x + lean, 1040 - h] }));
    leaves.push(flat(ribbon([[x, 910], [x - 80, 780], [x - 150, 690]], 22, 2), C.moss));
  }
  return svg(620, 1120, [layer('p0', stems), layer('s1', leaves), layer('s1', heads)]);
}

function lotus() {
  const petals = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI + (i / 9) * Math.PI;
    const x = 280 + Math.cos(a) * 138, y = 260 + Math.sin(a) * 122;
    petals.push(flat(ellipsePath(x, y, 52, 105), i % 2 ? C.blush : C.coral, { rot: (a * 180) / Math.PI + 90, at: [x, y] }));
  }
  return svg(560, 600, [
    piece(ellipsePath(280, 522, 178, 44), C.moss),
    ...petals,
    piece(blob([[280, 438], [182, 360], [172, 246], [246, 196], [280, 102], [314, 196], [388, 246], [378, 360]], 0.95), C.cream),
    piece(ellipsePath(280, 386, 66, 40), C.goldPale),
    layer('s1', [flat(ellipsePath(264, 378, 7), C.gold), flat(ellipsePath(298, 378, 7), C.gold), flat(ellipsePath(280, 398, 7), C.gold)]),
  ]);
}

function pondBank() {
  const R = rng(82), sprouts = [];
  for (let i = 0; i < 54; i++) {
    const x = R() * 2400, y = 160 + R() * 240, h = 30 + R() * 90;
    sprouts.push(flat(ribbon([[x, y], [x - 12, y - h * 0.6], [x - 30, y - h]], 8, 2), i % 2 ? C.moss : C.mossDeep));
  }
  return svg(2400, 600, [
    piece(blob([[0, 260], [300, 170], [680, 230], [1040, 140], [1460, 220], [1840, 160], [2400, 240], [2400, 600], [0, 600]], 0.9), C.mossDeep),
    piece(blob([[0, 340], [360, 250], [780, 320], [1180, 240], [1620, 300], [2040, 250], [2400, 330], [2400, 600], [0, 600]], 0.9), C.moss),
    layer('s1', sprouts),
  ]);
}

function pondLeafNear() {
  return svg(1100, 900, [
    piece(blob([[0, 900], [0, 620], [90, 430], [300, 300], [620, 210], [900, 0], [1010, 80], [980, 260], [820, 430], [680, 610], [620, 900]], 0.9), C.tealDeep),
    piece(blob([[40, 900], [40, 650], [180, 460], [390, 340], [650, 264], [920, 90], [968, 150], [910, 300], [770, 470], [650, 650], [610, 900]], 0.9), C.mossDeep),
    layer('t', [
      vein('M 180 900 C 300 630 520 470 890 190', C.moss, 16),
      vein('M 350 720 L 260 510', C.moss, 9), vein('M 520 560 L 470 350', C.moss, 9),
      vein('M 680 410 L 690 240', C.moss, 8), vein('M 430 640 L 700 590', C.moss, 8),
    ], { op: 0.55 }),
  ]);
}

// ---- 秋麦茬与田鼠洞 ---------------------------------------------------------
// 450 × 900：最高穗尖 y=0，最低根基 y=900，整簇就是 900 单位高。
function wheatStubble() {
  const stalks = [
    [[90, 900], [80, 520], [96, 40]], [[190, 900], [204, 470], [178, 0]],
    [[292, 900], [276, 560], [320, 84]], [[366, 900], [392, 600], [366, 176]],
  ];
  const R = rng(91);
  return svg(450, 900, [
    ...stalks.map((pts, i) => piece(ribbon(pts, 15, 8), i % 2 ? C.gold : C.mustard)),
    layer('s1', stalks.flatMap((pts, i) => {
      const [x, y] = pts[2], out = [];
      for (let k = 0; k < 7; k++) out.push(flat(ellipsePath(x + (k % 2 ? 13 : -13), y + 20 + k * 22, 10, 25), i % 2 ? C.goldPale : C.amber, { rot: x + (k % 2 ? 24 : -24), at: [x, y + 20 + k * 22] }));
      return out;
    })),
    layer('s1', [
      flat(ribbon([[190, 690], [94, 570], [34, 520]], 10, 2), C.gold),
      flat(ribbon([[292, 740], [382, 620], [430, 584]], 10, 2), C.mustard),
    ]),
    piece(blob([[34, 866], [140, 838], [260, 858], [416, 842], [450, 900], [0, 900]], 0.85), C.mossDeep, { op: 0.5 }),
    ...Array.from({ length: 8 }, () => flat(ellipsePath(45 + R() * 360, 830 + R() * 60, 7, 4), C.woodPale)),
  ]);
}

function stubbleBand() {
  const R = rng(92), stalks = [], ears = [];
  for (let i = 0; i < 86; i++) {
    const x = 20 + R() * 2360, h = 380 + R() * 520, y = 960, lean = (R() - 0.5) * 90;
    stalks.push(flat(ribbon([[x, y], [x + lean * 0.3, y - h * 0.6], [x + lean, y - h]], 9, 3), i % 3 ? C.gold : C.mustard));
    ears.push(flat(ellipsePath(x + lean, y - h, 10, 35), i % 2 ? C.amber : C.goldPale, { rot: lean * 0.15, at: [x + lean, y - h] }));
  }
  return svg(2400, 980, [layer('p0', stalks), layer('s1', ears)]);
}

function fieldFar() {
  const R = rng(93), rows = [];
  for (let i = 0; i < 14; i++) {
    const y = 280 + i * 34;
    rows.push(flatStrip(`M 0 ${y} Q 620 ${y - 36} 1240 ${y} T 2400 ${y - 10}`, i % 2 ? C.gold : C.mustard, 9));
  }
  for (let i = 0; i < 34; i++) rows.push(flat(ellipsePath(R() * 2400, 350 + R() * 380, 15 + R() * 25, 7), C.woodPale, { rot: R() * 40 }));
  return svg(2400, 850, [
    piece(blob([[0, 250], [360, 130], [720, 220], [1100, 100], [1520, 210], [1920, 120], [2400, 230], [2400, 850], [0, 850]], 0.9), C.goldPale),
    piece(blob([[0, 390], [420, 290], [860, 370], [1320, 270], [1740, 360], [2160, 290], [2400, 350], [2400, 850], [0, 850]], 0.9), C.gold),
    layer('t', rows, { op: 0.45 }),
  ]);
}

function fieldGround() {
  const R = rng(94), clods = [];
  for (let i = 0; i < 90; i++) clods.push(flat(ellipsePath(R() * 3200, 280 + R() * 600, 10 + R() * 28, 4 + R() * 8), i % 3 ? C.woodPale : C.moss));
  return svg(3200, 900, [
    piece(poly([[0, 0], [3200, 0], [3200, 900], [0, 900]]), C.sand),
    piece(blob([[0, 220], [700, 130], [1420, 250], [2180, 120], [3200, 210], [3200, 900], [0, 900]], 0.85), C.goldPale, { op: 0.45 }),
    piece(blob([[1740, 0], [2050, 0], [2500, 900], [2030, 900]], 0.6), C.woodPale, { op: 0.42 }),
    layer('t', [
      flatStrip('M 0 310 C 840 220 1500 400 2320 270 S 3020 240 3200 300', C.tan, 13),
      flatStrip('M 0 520 C 900 420 1640 580 2460 450', C.woodPale, 9),
      flatStrip('M 420 900 C 900 650 1500 690 1980 900', C.tan, 15),
    ], { op: 0.55 }),
    layer('s1', clods, { op: 0.75 }),
    layer('s1', Array.from({ length: 12 }, (_, i) => {
      const x = 180 + R() * 2840, y = 360 + R() * 440, r = 12 + R() * 13;
      return flat(blob([[x, y - r], [x + r, y], [x, y + r * 0.7], [x - r, y]], 0.9), [C.coral, C.mustard, C.red, C.gold][i % 4], { rot: R() * 140, at: [x, y] });
    }), { op: 0.82 }),
  ]);
}

// 田鼠洞：黑暗拱口留空，洞口与门前的小径都不放装饰。
function mouseHole() {
  return svg(820, 620, [
    piece(blob([[0, 620], [0, 470], [120, 310], [330, 200], [560, 220], [730, 360], [820, 620]], 0.9), C.moss),
    piece(blob([[36, 620], [60, 460], [170, 332], [352, 262], [534, 288], [688, 408], [756, 620]], 0.9), C.mossDeep),
    piece(blob([[134, 620], [150, 474], [230, 376], [360, 330], [492, 366], [576, 466], [608, 620]], 0.9), C.woodDeep),
    piece(blob([[188, 620], [198, 492], [262, 424], [360, 394], [460, 428], [520, 500], [538, 620]], 0.9), C.inkSoft),
    piece(blob([[252, 620], [270, 526], [360, 488], [450, 528], [474, 620]], 0.9), C.ink),
    layer('s1', [
      leaf(120, 540, 68, 24, C.leaf, -28), leaf(680, 548, 76, 28, C.sage, 24),
      leaf(184, 430, 58, 20, C.leaf, 18), leaf(620, 448, 54, 18, C.moss, -22),
    ]),
    layer('t', [flatStrip('M 300 598 Q 360 572 424 600', C.stoneDeep, 7)], { op: 0.45 }),
  ]);
}

function wheatBundle() {
  const R = rng(95), stems = [];
  for (let i = 0; i < 22; i++) {
    const x = 160 + R() * 280, top = 40 + R() * 150;
    stems.push(flat(ribbon([[x, 690], [290 + (x - 300) * 0.3, 380], [x + (R() - 0.5) * 50, top]], 8, 3), i % 2 ? C.gold : C.mustard));
  }
  return svg(600, 720, [
    layer('p0', stems),
    piece(ribbon([[180, 460], [430, 470]], 40, 40), C.wood),
    piece(ribbon([[206, 452], [310, 584], [400, 460]], 24, 24), C.woodPale),
    layer('s1', Array.from({ length: 18 }, (_, i) => flat(ellipsePath(170 + R() * 270, 70 + R() * 150, 9, 26), i % 2 ? C.goldPale : C.amber, { rot: (R() - 0.5) * 50 }))),
  ]);
}

function fallenLeaf() {
  const R = rng(106), leaves = [];
  for (let i = 0; i < 4; i++) {
    const x = 80 + R() * 320, y = 50 + R() * 260, r = 24 + R() * 18;
    leaves.push(flat(blob([[x, y - r], [x + r, y - r * 0.2], [x + r * 0.7, y + r], [x, y + r * 0.55], [x - r * 0.8, y + r * 0.2], [x - r * 0.55, y - r * 0.6]], 0.9), [C.coral, C.mustard, C.red, C.gold][i], { rot: R() * 120, at: [x, y] }));
  }
  return svg(480, 380, [layer('s1', leaves, { op: 0.82 })]);
}

function fieldNear() {
  const R = rng(96), stalks = [], ears = [];
  for (let i = 0; i < 46; i++) {
    const x = R() * 2000, h = 760 + R() * 420, lean = (R() - 0.5) * 180;
    stalks.push(flat(ribbon([[x, 1200], [x + lean * 0.35, 1200 - h * 0.55], [x + lean, 1200 - h]], 18, 6), i % 2 ? C.wood : C.gold));
    ears.push(flat(ellipsePath(x + lean, 1190 - h, 18, 58), i % 2 ? C.goldPale : C.amber, { rot: lean * 0.1, at: [x + lean, 1190 - h] }));
  }
  return svg(2000, 1200, [layer('p0', stalks), layer('s1', ears)]);
}

// ---- 温暖地道 ---------------------------------------------------------------
function tunnelWall() {
  const R = rng(97), stones = [];
  for (let i = 0; i < 28; i++) stones.push(flat(ellipsePath(60 + R() * 2080, 80 + R() * 1160, 20 + R() * 50, 9 + R() * 20), i % 2 ? C.woodPale : C.tan, { op: 0.28, rot: R() * 90 }));
  return svg(2200, 1500, [
    piece(poly([[0, 0], [2200, 0], [2200, 1500], [0, 1500]]), C.woodDeep),
    piece(blob([[0, 0], [2200, 0], [2200, 1180], [1840, 1260], [1500, 1140], [1120, 1210], [760, 1110], [380, 1230], [0, 1140]], 0.85), C.wood),
    piece(blob([[0, 0], [2200, 0], [2200, 700], [1700, 780], [1240, 650], [760, 760], [300, 660], [0, 740]], 0.9), C.tan, { op: 0.35 }),
    layer('s1', stones),
  ]);
}

function tunnelFloor() {
  return svg(3200, 720, [
    piece(blob([[0, 140], [620, 70], [1280, 150], [1960, 60], [2580, 130], [3200, 80], [3200, 720], [0, 720]], 0.85), C.wood),
    piece(blob([[0, 300], [660, 210], [1300, 300], [1940, 190], [2560, 280], [3200, 210], [3200, 720], [0, 720]], 0.9), C.woodPale),
    layer('t', [
      flatStrip('M 0 250 C 700 180 1440 330 2180 220 S 2900 210 3200 260', C.tan, 11),
      flatStrip('M 0 430 C 740 350 1540 470 2300 380 S 2940 380 3200 420', C.sand, 9),
    ], { op: 0.48 }),
  ]);
}

function hangingRoots() {
  const paths = [
    [[110, 0], [150, 260], [92, 520], [138, 820]],
    [[250, 0], [204, 330], [286, 600], [230, 1080]],
    [[386, 0], [440, 240], [370, 470], [420, 680]],
  ];
  return svg(520, 1100, [
    ...paths.map((pts, i) => piece(ribbon(pts, 22 - i * 3, 5), i % 2 ? C.woodDeep : C.wood)),
    layer('t', [
      vein('M 138 820 L 70 900', C.woodDeep, 5), vein('M 138 820 L 214 888', C.woodDeep, 5),
      vein('M 230 1080 L 168 1010', C.wood, 5), vein('M 250 330 L 318 380', C.wood, 5),
    ]),
  ]);
}

function rootsNear() {
  return svg(1500, 1000, [
    piece(blob([[0, 0], [1500, 0], [1500, 160], [1160, 250], [860, 140], [540, 220], [250, 130], [0, 240]], 0.85), C.woodDeep),
    piece(ribbon([[60, 30], [300, 260], [230, 510], [380, 800]], 64, 12), C.wood),
    piece(ribbon([[520, 0], [650, 250], [560, 480], [690, 660]], 52, 10), C.woodDeep),
    piece(ribbon([[1040, 20], [920, 300], [1020, 540], [900, 820]], 60, 12), C.wood),
    piece(ribbon([[1410, 0], [1240, 280], [1320, 500], [1180, 710]], 54, 10), C.woodDeep),
    layer('t', [vein('M 380 800 L 260 900', C.woodDeep, 7), vein('M 380 800 L 476 874', C.woodDeep, 7), vein('M 900 820 L 820 910', C.woodDeep, 6)], { op: 0.6 }),
  ]);
}

function swallowNest() {
  const R = rng(98), twigs = [];
  for (let i = 0; i < 26; i++) {
    const y = 170 + R() * 160, x = 80 + R() * 540;
    twigs.push(flatStrip(`M ${x} ${y} l ${80 + R() * 150} ${-25 + R() * 50}`, i % 2 ? C.woodPale : C.tan, 7));
  }
  return svg(700, 400, [
    piece(ellipsePath(350, 324, 292, 44), C.woodDeep, { op: 0.25 }),
    piece(blob([[42, 190], [130, 100], [310, 74], [490, 102], [642, 200], [600, 314], [460, 364], [220, 358], [82, 300]], 0.9), C.wood),
    piece(ellipsePath(350, 206, 258, 104), C.woodDeep),
    piece(ellipsePath(350, 220, 214, 74), C.inkSoft),
    layer('t', twigs),
    layer('s1', [leaf(120, 302, 62, 20, C.moss, -18), leaf(566, 296, 58, 18, C.sage, 22)]),
  ]);
}

function mossMat() {
  const R = rng(99), tufts = [];
  for (let i = 0; i < 28; i++) tufts.push(flat(ellipsePath(40 + R() * 620, 100 + R() * 120, 18 + R() * 40, 8 + R() * 12), i % 2 ? C.moss : C.sage));
  return svg(700, 280, [
    piece(blob([[0, 180], [130, 100], [310, 120], [480, 80], [700, 160], [700, 280], [0, 280]], 0.9), C.mossDeep),
    layer('s1', tufts),
  ]);
}

function earthNear() {
  return svg(1800, 1100, [
    piece(blob([[0, 1100], [0, 730], [160, 540], [380, 470], [600, 600], [800, 520], [1040, 680], [1260, 620], [1480, 790], [1680, 720], [1800, 820], [1800, 1100]], 0.85), C.woodDeep),
    piece(blob([[40, 1100], [100, 790], [290, 660], [500, 730], [710, 650], [920, 800], [1160, 740], [1400, 880], [1620, 830], [1760, 920], [1760, 1100]], 0.9), C.wood),
    layer('s1', [leaf(240, 800, 74, 26, C.moss, -20), leaf(1330, 890, 88, 28, C.mossDeep, 16)]),
  ]);
}

// ---- 南方花之国 -------------------------------------------------------------
function flowerHills() {
  const R = rng(100), blooms = [];
  for (let i = 0; i < 74; i++) {
    const x = 30 + R() * 2540, y = 340 + R() * 500, r = 10 + R() * 22, col = [C.blush, C.cream, C.mauve, C.goldPale][i % 4];
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU;
      blooms.push(flat(ellipsePath(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.75), col));
    }
    blooms.push(flat(ellipsePath(x, y, r * 0.36), C.gold));
  }
  return svg(2600, 1000, [
    piece(blob([[0, 420], [380, 240], [760, 380], [1180, 200], [1580, 350], [2020, 230], [2600, 400], [2600, 1000], [0, 1000]], 0.9), C.sage),
    piece(blob([[0, 620], [420, 430], [860, 560], [1280, 400], [1740, 540], [2180, 420], [2600, 570], [2600, 1000], [0, 1000]], 0.9), C.leaf),
    layer('s1', blooms, { op: 0.85 }),
  ]);
}

// 巨型花：900 宽、1300 高；花心是一块完整空台，角色可以站在里面。
function giantFlower() {
  const petals = [
    [[450, 430], [292, 330], [118, 336], [42, 218], [142, 112], [310, 100], [450, 190]],
    [[450, 430], [608, 330], [782, 336], [858, 218], [758, 112], [590, 100], [450, 190]],
    [[450, 430], [282, 430], [130, 504], [82, 622], [206, 694], [354, 624], [450, 540]],
    [[450, 430], [618, 430], [770, 504], [818, 622], [694, 694], [546, 624], [450, 540]],
    [[450, 430], [336, 316], [290, 174], [378, 42], [450, 0], [522, 42], [610, 174], [564, 316]],
  ];
  return svg(900, 1300, [
    piece(ribbon([[450, 1290], [420, 980], [472, 690], [450, 470]], 42, 24), C.mossDeep),
    piece(blob([[444, 1090], [236, 1000], [90, 866], [260, 844], [444, 952]], 0.9), C.moss),
    piece(blob([[452, 930], [650, 820], [810, 736], [724, 900], [462, 1008]], 0.9), C.leaf),
    ...petals.map((pts, i) => piece(blob(pts, 0.95), [C.blush, C.coral, C.mauve, C.blush, C.cream][i])),
    piece(ellipsePath(450, 472, 174, 96), C.goldPale),
    piece(ellipsePath(450, 462, 130, 62), C.cream),
    layer('s1', Array.from({ length: 18 }, (_, i) => {
      const a = (i / 18) * TAU, r = 112 + (i % 3) * 16;
      return flat(ellipsePath(450 + Math.cos(a) * r, 462 + Math.sin(a) * r * 0.42, 7), C.gold);
    })),
    layer('t', [flatStrip('M 450 144 C 420 260 470 336 450 408', C.goldPale, 7)], { op: 0.6 }),
  ]);
}

function flowerStem() {
  return svg(500, 1100, [
    piece(ribbon([[250, 1090], [226, 790], [268, 480], [250, 60]], 30, 14), C.mossDeep),
    piece(blob([[246, 860], [76, 788], [10, 660], [154, 650], [250, 746]], 0.9), C.leaf),
    piece(blob([[252, 660], [384, 564], [486, 470], [402, 590], [256, 724]], 0.9), C.moss),
    piece(blob([[252, 420], [126, 342], [70, 236], [190, 246], [254, 336]], 0.9), C.sage),
  ]);
}

function flowerArch() {
  const R = rng(101), vine = ribbon([[40, 700], [130, 360], [380, 80], [680, 50], [860, 260], [900, 700]], 22, 14);
  const blooms = [];
  for (let i = 0; i < 22; i++) {
    const t = (i + 0.5) / 22, x = 70 + t * 800, y = 660 - 550 * Math.sin(Math.PI * t) + (R() - 0.5) * 26;
    const r = 16 + R() * 15, col = [C.blush, C.cream, C.mauve, C.coral][i % 4];
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU;
      blooms.push(flat(ellipsePath(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.72), col));
    }
    blooms.push(flat(ellipsePath(x, y, r * 0.4), C.goldPale));
  }
  return svg(940, 740, [piece(vine, C.mossDeep), layer('s1', blooms), layer('s1', [leaf(170, 480, 52, 20, C.leaf, -30), leaf(720, 340, 56, 22, C.sage, 24)])]);
}

// 透明蝶翼：用低透明度色片与更亮的翼脉，不画身体，留给燕子/花王子。
function butterflyWings() {
  return svg(620, 420, [
    piece(ribbon([[310, 176], [310, 286]], 18, 10), C.mossDeep),
    layer('t', [flat(ribbon([[306, 182], [282, 148], [268, 132]], 4, 2), C.mossDeep), flat(ribbon([[314, 182], [338, 148], [352, 132]], 4, 2), C.mossDeep)]),
    piece(blob([[300, 214], [236, 74], [96, 0], [10, 72], [34, 216], [176, 302], [288, 240]], 0.95), C.sky, { op: 0.38 }),
    piece(blob([[320, 214], [386, 74], [524, 0], [610, 72], [586, 216], [444, 302], [332, 240]], 0.95), C.tealPale, { op: 0.34 }),
    piece(blob([[292, 236], [196, 302], [98, 392], [226, 404], [306, 284]], 0.95), C.mauve, { op: 0.3 }),
    piece(blob([[328, 236], [424, 302], [522, 392], [394, 404], [314, 284]], 0.95), C.blush, { op: 0.28 }),
    layer('t', [
      vein('M 300 214 L 102 76', C.white, 7), vein('M 300 214 L 62 196', C.white, 6),
      vein('M 320 214 L 518 76', C.white, 7), vein('M 320 214 L 558 196', C.white, 6),
      vein('M 300 240 L 164 372', C.white, 5), vein('M 320 240 L 456 372', C.white, 5),
    ], { op: 0.65 }),
    layer('s1', [flat(ellipsePath(128, 118, 24), C.cream, { op: 0.5 }), flat(ellipsePath(492, 118, 24), C.cream, { op: 0.5 })]),
  ]);
}

function pollen() {
  const R = rng(102), dots = [];
  for (let i = 0; i < 16; i++) dots.push(flat(ellipsePath(30 + R() * 160, 30 + R() * 160, 4 + R() * 8), i % 3 ? C.goldPale : C.white, { op: 0.55 + R() * 0.35 }));
  return svg(220, 220, [layer('s1', dots)]);
}

function petalPath() {
  const R = rng(103), petals = [];
  for (let i = 0; i < 58; i++) {
    const x = R() * 2400, y = 280 + R() * 480, r = 12 + R() * 22;
    petals.push(flat(ellipsePath(x, y, r, r * 0.48), [C.blush, C.cream, C.coral, C.mauve][i % 4], { rot: R() * 180, at: [x, y] }));
  }
  return svg(2400, 800, [
    piece(blob([[0, 420], [420, 260], [960, 420], [1500, 250], [2040, 380], [2400, 300], [2400, 800], [0, 800]], 0.9), C.goldPale, { op: 0.42 }),
    layer('s1', petals, { op: 0.8 }),
  ]);
}

function flowerNear() {
  return svg(1700, 1500, [
    // a bottom-right corner piece: it rises towards the right edge and only leaves the picture there, so no cut edge shows
    piece(blob([[0, 1500], [130, 1180], [330, 900], [600, 720], [880, 540], [1150, 330], [1420, 170], [1700, 70], [1700, 1500]], 0.92), C.mossDeep),
    piece(blob([[140, 1500], [200, 1180], [360, 960], [600, 790], [850, 610], [1090, 440], [1320, 300], [1560, 230], [1260, 650], [940, 960], [620, 1240], [380, 1500]], 0.92), C.leaf),
    piece(blob([[1120, 1500], [1280, 1080], [1540, 850], [1700, 720], [1700, 1500]], 0.9), C.moss),
    layer('t', [vein('M 220 1500 C 380 1130 620 880 1010 500', C.sage, 18), vein('M 1380 1500 C 1390 1180 1510 1010 1660 860', C.moss, 13)], { op: 0.5 }),
  ]);
}

export const files = {
  'el-thumb-window-day': windowDay,
  'el-thumb-sill': sill,
  'el-thumb-curtain': curtain,
  'el-thumb-walnut-cradle': walnutCradle,
  'el-thumb-birth-flower': birthFlower,
  'el-thumb-potted-sprout': pottedSprout,
  'el-thumb-pond-bank': pondBank,
  'el-thumb-lily-pad': lilyPad,
  'el-thumb-water-ripple': waterRipple,
  'el-thumb-pond-reeds': pondReeds,
  'el-thumb-lotus': lotus,
  'el-thumb-pond-leaf-near': pondLeafNear,
  'el-thumb-wheat-stubble': wheatStubble,
  'el-thumb-stubble-band': stubbleBand,
  'el-thumb-field-far': fieldFar,
  'el-thumb-field-ground': fieldGround,
  'el-thumb-mouse-hole': mouseHole,
  'el-thumb-wheat-bundle': wheatBundle,
  'el-thumb-field-near': fieldNear,
  'el-thumb-fallen-leaf': fallenLeaf,
  'el-thumb-tunnel-wall': tunnelWall,
  'el-thumb-tunnel-floor': tunnelFloor,
  'el-thumb-hanging-roots': hangingRoots,
  'el-thumb-roots-near': rootsNear,
  'el-thumb-swallow-nest': swallowNest,
  'el-thumb-moss-mat': mossMat,
  'el-thumb-earth-near': earthNear,
  'el-thumb-flower-hills': flowerHills,
  'el-thumb-giant-flower': giantFlower,
  'el-thumb-flower-stem': flowerStem,
  'el-thumb-flower-arch': flowerArch,
  'el-thumb-butterfly-wings': butterflyWings,
  'el-thumb-pollen': pollen,
  'el-thumb-petal-path': petalPath,
  'el-thumb-flower-near': flowerNear,
};
