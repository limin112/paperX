// 农场、沼泽、小屋、冰湖与春园共用的地点元素。
// 只描述形状与颜色；纸张、水彩等画风由 style 决定。
import { C, blob, poly, rrect, ellipsePath, piece, flat, flatStrip, layer, ribbon, svg, rng } from '../kit.mjs';

const r1 = (v) => Math.round(v * 10) / 10;
const TAU = Math.PI * 2;
const at = (cx, cy, r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
const tuft = (x, y, s, color) => blob([[x - 9 * s, y], [x - 7 * s, y - 18 * s], [x - 2 * s, y - 7 * s], [x + 2 * s, y - 25 * s], [x + 6 * s, y - 8 * s], [x + 11 * s, y - 17 * s], [x + 10 * s, y]], 0.55);
const fenceSection = () => {
  const rails = [
    piece(rrect(18, 58, 564, 28, 5), C.woodPale),
    piece(rrect(18, 142, 564, 28, 5), C.wood),
  ];
  const posts = [30, 285, 570].map((x) => [
    piece(poly([[x - 20, 214], [x - 20, 36], [x, 12], [x + 20, 36], [x + 20, 214]]), C.wood),
    piece(poly([[x - 20, 36], [x, 12], [x + 7, 18], [x - 7, 48]]), C.woodPale),
  ]);
  return svg(600, 240, [...rails, ...posts.flat(), layer('t', [
    flatStrip('M 48 72 H 548', C.goldPale, 5),
    flatStrip('M 48 156 H 548', C.woodDeep, 4),
  ])]);
};
const duckHouse = () => svg(800, 920, [
  piece(poly([[-55, 296], [400, 28], [855, 296], [815, 350], [400, 102], [-15, 350]]), C.woodDeep),
  piece(poly([[-18, 300], [400, 62], [818, 300], [782, 330], [400, 112], [18, 330]]), C.redDeep),
  piece(rrect(82, 302, 636, 574, 10), C.red),
  layer('t', Array.from({ length: 9 }, (_, i) => flatStrip(`M 102 ${336 + i * 58} H 698`, i % 2 ? C.coral : C.redDeep, 5))),
  piece(rrect(300, 532, 200, 344, 88), C.woodDeep),
  piece(rrect(324, 558, 152, 318, 72), C.wood),
  layer('t', [flatStrip('M 400 566 V 872', C.woodDeep, 7), flatStrip('M 332 684 H 468', C.woodDeep, 7)]),
  piece(rrect(126, 402, 142, 142, 70), C.woodPale),
  piece(rrect(143, 419, 108, 108, 54), C.sky),
  layer('t', [flatStrip('M 197 422 V 524', C.cream, 10), flatStrip('M 146 472 H 248', C.cream, 10)]),
  piece(rrect(548, 402, 126, 126, 62), C.woodPale),
  piece(rrect(563, 417, 96, 96, 48), C.goldPale),
  piece(poly([[40, 876], [760, 876], [792, 920], [8, 920]]), C.stonePale),
  layer('s1', [flatStrip('M 54 335 H 746', C.blush, 8)], { op: 0.7 }),
]);
const trough = () => svg(520, 300, [
  piece(poly([[38, 98], [482, 98], [438, 254], [82, 254]]), C.woodDeep),
  piece(poly([[66, 122], [454, 122], [424, 224], [96, 224]]), C.tealDeep),
  piece(poly([[78, 130], [442, 130], [424, 174], [96, 174]]), C.tealPale),
  piece(poly([[28, 84], [492, 84], [480, 128], [40, 128]]), C.woodPale),
  piece(rrect(102, 246, 42, 54, 5), C.wood),
  piece(rrect(376, 246, 42, 54, 5), C.wood),
  layer('t', [flatStrip('M 130 145 Q 210 134 292 145 T 410 144', C.white, 7)], { op: 0.7 }),
]);
const farmGround = () => {
  const R = rng(41), detail = [];
  for (let i = 0; i < 38; i++) {
    const x = R() * 2400, y = 90 + R() * 480;
    detail.push(flat(tuft(x, y, 0.45 + R() * 0.55, R() > 0.5 ? C.moss : C.leaf), R() > 0.5 ? C.moss : C.leaf));
  }
  for (let i = 0; i < 16; i++) detail.push(flat(ellipsePath(R() * 2400, 110 + R() * 440, 8 + R() * 18, 4 + R() * 7), C.goldPale));
  return svg(2400, 620, [
    piece(poly([[0, 0], [2400, 0], [2400, 620], [0, 620]]), '#b7bd78'),
    piece(blob([[0, 300], [380, 260], [820, 330], [1300, 270], [1780, 320], [2400, 260], [2400, 620], [0, 620]], 0.8), '#a6ad67'),
    layer('s1', detail, { op: 0.72 }),
    layer('t', [flatStrip('M 0 18 H 2400', C.sage, 12)], { op: 0.55 }),
  ]);
};
const farmPath = () => svg(1600, 520, [
  piece(ribbon([[40, 510], [360, 390], [720, 300], [1090, 180], [1560, 40]], 120, 42), '#c9ae79', { f: 'p0' }),
  layer('t', [flat(ribbon([[110, 500], [430, 372], [770, 286], [1130, 168]], 10, 3), C.sand)], { op: 0.65 }),
]);
const farmForeground = () => {
  const R = rng(211), grass = [];
  for (let i = 0; i < 26; i++) {
    const x = 30 + R() * 740, y = 170 + R() * 120, s = 0.7 + R() * 1.1;
    grass.push(flat(tuft(x, y, s, i % 3 ? C.moss : C.leaf), i % 3 ? C.moss : C.leaf));
    if (i % 5 === 0) grass.push(flat(ellipsePath(x, y - 24 * s, 7 * s), i % 2 ? C.goldPale : C.cream));
  }
  return svg(800, 320, [layer('p0', [flat(blob([[0, 300], [180, 270], [410, 292], [610, 262], [800, 286], [800, 320], [0, 320]], 0.85), C.mossDeep)]), layer('s1', grass)]);
};
const farmHill = () => svg(1800, 620, [
  piece(blob([[0, 620], [0, 470], [210, 360], [440, 322], [680, 188], [910, 116], [1120, 208], [1370, 286], [1570, 392], [1800, 430], [1800, 620]], 0.75), '#9faa78'),
  piece(blob([[0, 620], [170, 502], [430, 454], [710, 358], [940, 312], [1180, 388], [1450, 456], [1800, 486], [1800, 620]], 0.8), '#899965'),
  layer('t', [flatStrip('M 430 428 Q 720 326 930 320', C.sage, 13)], { op: 0.5 }),
]);

// 芦苇的 SVG 高 1200；以 w=900 放入场景时正好高 1200 世界单位。
const reedClump = (w, h, seed, far = false) => {
  const R = rng(seed), stems = [], heads = [], leaves = [];
  const n = far ? 28 : 34;
  for (let i = 0; i < n; i++) {
    const x = 40 + R() * (w - 80), top = 40 + R() * h * 0.55;
    const bend = (R() - 0.5) * (far ? 90 : 150);
    const d = ribbon([[x, h], [x + bend * 0.25, h * 0.55], [x + bend, top]], far ? 7 : 10, far ? 4 : 6);
    stems.push(piece(d, far ? '#71865b' : i % 3 ? C.moss : C.mossDeep, { f: 't' }));
    if (i % 2 === 0) {
      const hx = x + bend, hy = top + 18, len = far ? 64 : 94;
      heads.push(piece(blob([[hx - 13, hy + len], [hx - 20, hy + 24], [hx, hy], [hx + 20, hy + 24], [hx + 13, hy + len]], 0.85), far ? '#a88d63' : C.wood, { f: 'small' }));
      heads.push(piece(blob([[hx - 8, hy + len - 12], [hx - 12, hy + 34], [hx, hy + 18], [hx + 12, hy + 34], [hx + 8, hy + len - 12]], 0.9), far ? '#c2a77a' : C.gold, { f: 't' }));
    }
    if (i % 3 === 0) {
      const y = h * (0.35 + R() * 0.35), dir = i % 2 ? 1 : -1;
      leaves.push(piece(ribbon([[x + bend * 0.35, y], [x + dir * 80, y - 80], [x + dir * 140, y - 120]], 16, 2), far ? '#81966a' : C.leaf, { f: 't' }));
    }
  }
  return svg(w, h, [...stems, ...leaves, ...heads, piece(blob([[30, h - 30], [180, h - 78], [w * 0.5, h - 45], [w - 160, h - 88], [w - 30, h - 28], [w - 30, h], [30, h]], 0.7), far ? '#71865b' : C.mossDeep)]);
};
const marshGround = () => {
  const R = rng(67), detail = [];
  for (let i = 0; i < 44; i++) detail.push(flat(tuft(R() * 2400, 80 + R() * 420, 0.5 + R(), i % 2 ? C.moss : C.mossDeep), i % 2 ? C.moss : C.mossDeep));
  for (let i = 0; i < 7; i++) {
    const x = 100 + R() * 2200, y = 100 + R() * 380;
    detail.push(flat(ellipsePath(x, y, 55 + R() * 70, 11 + R() * 12), C.tealPale));
    detail.push(flat(ellipsePath(x + 18, y - 3, 20 + R() * 22, 3 + R() * 3), C.sky, { op: 0.55 }));
  }
  return svg(2400, 560, [
    piece(poly([[0, 0], [2400, 0], [2400, 560], [0, 560]]), '#849568'),
    piece(blob([[0, 210], [420, 160], [860, 240], [1300, 170], [1770, 225], [2400, 180], [2400, 560], [0, 560]], 0.8), '#6f8159'),
    layer('s1', detail, { op: 0.85 }),
  ]);
};

const marshWater = () => svg(2400, 520, [
  piece(blob([[0, 370], [300, 300], [620, 350], [900, 270], [1200, 330], [1500, 250], [1800, 320], [2100, 230], [2400, 280], [2400, 450], [2100, 400], [1800, 470], [1500, 410], [1200, 480], [900, 420], [620, 500], [300, 450], [0, 500]], 0.72), '#6f9b96', { f: 'p0' }),
  piece(blob([[0, 392], [320, 326], [640, 374], [920, 298], [1220, 354], [1520, 278], [1820, 346], [2120, 258], [2400, 306], [2400, 422], [2100, 374], [1800, 442], [1500, 384], [1200, 450], [900, 394], [620, 470], [300, 424], [0, 470]], 0.72), '#8fb7ad', { f: 's1' }),
  layer('t', [flat(ribbon([[140, 370], [520, 350], [900, 330]], 10, 4), C.white, { op: 0.38 }), flat(ribbon([[1420, 342], [1740, 366], [2040, 314]], 8, 3), C.white, { op: 0.34 })]),
]);
const cottage = () => svg(1600, 1320, [
  piece(poly([[-110, 310], [800, -20], [1710, 310], [1650, 410], [800, 112], [-50, 410]]), C.woodDeep),
  piece(poly([[-45, 316], [800, 32], [1645, 316], [1595, 366], [800, 112], [5, 366]]), C.redDeep),
  piece(rrect(70, 350, 1460, 970, 12), '#d9b98c'),
  layer('t', Array.from({ length: 11 }, (_, i) => flatStrip(`M 88 ${390 + i * 82} H 1512`, C.woodPale, 5)), { op: 0.6 }),
  piece(rrect(430, 676, 350, 644, 160), C.woodDeep),
  piece(rrect(462, 710, 286, 610, 132), C.tealDeep),
  piece(rrect(480, 728, 250, 592, 120), '#365f63'),
  piece(blob([[494, 1288], [494, 902], [606, 760], [716, 902], [716, 1288]], 0.35), '#e2ad62', { f: 's1' }),
  piece(poly([[494, 1288], [494, 902], [606, 760], [624, 780], [540, 910], [540, 1288]]), C.wood),
  layer('t', [flatStrip('M 512 934 H 532', C.woodPale, 7), flatStrip('M 512 1080 H 532', C.woodPale, 7), flat(ellipsePath(527, 1050, 5), C.gold)]),
  piece(rrect(902, 552, 380, 388, 188), C.woodDeep),
  piece(rrect(930, 580, 324, 332, 164), C.sky),
  piece(rrect(1110, 566, 36, 360, 8), C.woodPale),
  piece(rrect(916, 730, 352, 34, 8), C.woodPale),
  piece(rrect(1008, 824, 166, 44, 8), C.woodPale),
  piece(rrect(112, 1010, 230, 310, 14), C.woodDeep),
  piece(rrect(138, 1038, 178, 282, 10), C.wood),
  layer('t', [flatStrip('M 154 1064 H 300', C.woodPale, 8), flatStrip('M 154 1150 H 300', C.woodPale, 8)]),
  piece(poly([[45, 1320], [1555, 1320], [1590, 1370], [10, 1370]]), C.stoneDeep),
]);
const interiorFloor = () => {
  const R = rng(83), boards = [], joints = [];
  for (let row = 0; row < 6; row++) {
    const y = row * 82;
    boards.push(flat(poly([[0, y], [2400, y], [2400, y + 80], [0, y + 80]]), row % 2 ? '#a97850' : '#b8875d'));
    for (let x = (row % 2) * 180; x < 2400; x += 360) joints.push(flatStrip(`M ${x} ${y + 4} V ${y + 76}`, C.woodDeep, 5));
  }
  for (let i = 0; i < 18; i++) {
    const x = R() * 2400, y = R() * 490;
    joints.push(flatStrip(`M ${r1(x)} ${r1(y)} q 40 -9 90 0`, C.woodPale, 4));
  }
  return svg(2400, 500, [layer('s1', boards), layer('t', joints, { op: 0.48 })]);
};
const hutWindow = () => svg(440, 460, [
  piece(rrect(14, 14, 412, 432, 202), C.woodPale),
  piece(rrect(40, 40, 360, 380, 180), C.sky),
  piece(blob([[44, 310], [120, 250], [210, 286], [302, 226], [396, 274], [396, 416], [44, 416]], 0.8), C.sage),
  piece(rrect(206, 34, 28, 392, 6), C.cream),
  piece(rrect(34, 214, 372, 28, 6), C.cream),
  piece(rrect(-18, 418, 476, 42, 12), C.wood),
  piece(blob([[22, 402], [72, 372], [126, 402], [126, 440], [22, 440]], 0.8), C.red),
  layer('t', [flatStrip('M 50 390 Q 74 342 100 390', C.mossDeep, 9)]),
]);
const hutBeam = () => svg(220, 1500, [
  piece(poly([[20, 0], [170, 0], [200, 1500], [0, 1500]]), C.woodDeep, { f: 'p0' }),
  piece(poly([[52, 0], [102, 0], [126, 1500], [72, 1500]]), C.wood, { f: 'p1' }),
  layer('t', [flatStrip('M 78 80 V 1400', C.woodPale, 8)], { op: 0.45 }),
]);
const hutWoodpile = () => svg(520, 360, [
  layer('p0', [[80, 290], [180, 290], [180, 190], [80, 190]].map(([x, y]) => piece(rrect(x, y, 88, 88, 28), C.wood)).concat([[290, 290], [390, 290], [390, 190], [290, 190]].map(([x, y]) => piece(rrect(x, y, 88, 88, 28), C.woodDeep)))),
  layer('s1', [[105, 210], [215, 210], [315, 210], [190, 110], [300, 110]].map(([x, y]) => piece(rrect(x, y, 88, 88, 28), C.woodPale))),
  layer('t', [[149, 254], [259, 254], [369, 254], [234, 154], [344, 154]].map(([x, y]) => flat(ellipsePath(x, y, 22, 25), C.wood))),
]);
const hutBasket = () => svg(360, 300, [
  piece(blob([[40, 90], [320, 90], [290, 270], [70, 270]], 0.65), C.woodPale, { f: 'p0' }),
  layer('t', Array.from({ length: 5 }, (_, i) => flatStrip(`M ${58 + i * 5} ${125 + i * 28} H ${302 - i * 5}`, C.wood, 6)).concat(Array.from({ length: 7 }, (_, i) => flatStrip(`M ${90 + i * 30} 105 V 260`, C.wood, 5)))),
  piece(ribbon([[80, 105], [95, 20], [180, 2], [265, 20], [280, 105]], 18, 18), C.wood, { f: 's1' }),
  piece(blob([[105, 98], [140, 40], [190, 20], [240, 44], [268, 100]], 0.8), C.cream, { f: 's2' }),
]);
const hearth = () => svg(720, 800, [
  piece(poly([[30, 800], [30, 236], [690, 236], [690, 800]]), '#a58d79'),
  piece(poly([[0, 236], [360, 46], [720, 236], [704, 300], [360, 132], [16, 300]]), C.woodDeep),
  piece(rrect(118, 354, 484, 446, 26), C.stoneDeep),
  piece(rrect(164, 400, 392, 400, 190), '#493b36'),
  piece(poly([[180, 786], [180, 680], [250, 606], [306, 676], [366, 592], [430, 680], [496, 620], [540, 686], [540, 786]]), C.woodDeep),
  piece(poly([[208, 774], [208, 700], [272, 638], [330, 708], [390, 650], [452, 720], [512, 674], [512, 774]]), C.red),
  piece(blob([[262, 764], [278, 690], [340, 624], [366, 690], [414, 650], [450, 724], [430, 764]], 0.9), C.amber),
  piece(blob([[310, 764], [322, 716], [360, 682], [396, 728], [388, 764]], 0.9), C.goldPale),
  piece(rrect(74, 776, 572, 44, 10), C.stonePale),
  layer('t', Array.from({ length: 5 }, (_, i) => flatStrip(`M ${132 + i * 110} 300 V 360`, C.stonePale, 6))),
]);

const winterBank = () => {
  const R = rng(101), detail = [];
  for (let i = 0; i < 34; i++) detail.push(flat(ellipsePath(R() * 2400, 70 + R() * 430, 30 + R() * 100, 7 + R() * 14), C.snow));
  return svg(2400, 560, [
    piece(poly([[0, 0], [2400, 0], [2400, 560], [0, 560]]), '#dbe5e8'),
    piece(blob([[0, 230], [420, 190], [830, 250], [1280, 204], [1720, 248], [2400, 196], [2400, 560], [0, 560]], 0.8), '#c5d5dd'),
    layer('s1', detail, { op: 0.9 }),
    layer('t', [flatStrip('M 0 20 H 2400', C.white, 24)], { op: 0.95 }),
  ]);
};
const winterIce = () => {
  const cracks = [
    ribbon([[120, 80], [410, 210], [620, 170], [900, 350], [1160, 300], [1420, 450], [1780, 420]], 8, 3),
    ribbon([[620, 170], [700, 40], [860, 0]], 6, 2),
    ribbon([[900, 350], [820, 550], [960, 720]], 7, 2),
    ribbon([[1420, 450], [1540, 650], [1740, 720]], 6, 2),
    ribbon([[300, 440], [520, 520], [700, 680]], 6, 2),
    ribbon([[1780, 420], [1940, 210], [2200, 160]], 5, 2),
    ribbon([[260, 680], [620, 560], [920, 620], [1240, 500], [1560, 570], [1880, 470], [2200, 540]], 15, 7),
    ribbon([[920, 620], [840, 760], [900, 900]], 9, 4),
    ribbon([[1240, 500], [1320, 300], [1280, 0]], 10, 4),
    ribbon([[1560, 570], [1700, 740], [1660, 900]], 9, 4),
    ribbon([[1880, 470], [2020, 280], [1980, 80]], 8, 3),
  ];
  const glints = Array.from({ length: 15 }, (_, i) => flatStrip(`M ${90 + i * 145} ${70 + (i % 4) * 150} h 78`, C.white, 7));
  return svg(2400, 900, [
    piece(poly([[0, 0], [2400, 0], [2400, 900], [0, 900]]), '#a9cbd9'),
    piece(blob([[0, 260], [420, 210], [860, 280], [1300, 220], [1780, 270], [2400, 210], [2400, 900], [0, 900]], 0.8), '#91b9cd'),
    layer('t', glints, { op: 0.58 }),
    layer('t', cracks.map((d) => flat(d, '#e9f5f7')), { op: 0.92 }),
    layer('t', cracks.map((d) => flat(d, '#4f7f9a', { transform: 'translate(4 5)' })), { op: 0.62 }),
  ]);
};
const snowDrift = () => svg(1000, 320, [
  piece(blob([[0, 320], [0, 246], [140, 168], [330, 130], [520, 176], [710, 116], [1000, 224], [1000, 320]], 0.85), '#d3e2e8'),
  piece(blob([[0, 320], [0, 274], [170, 224], [370, 204], [560, 236], [780, 196], [1000, 260], [1000, 320]], 0.85), C.snow),
  layer('t', [flatStrip('M 100 268 Q 350 218 590 254 T 940 244', C.white, 13)], { op: 0.8 }),
]);

const gardenBank = () => {
  const R = rng(131), detail = [];
  for (let i = 0; i < 52; i++) detail.push(flat(tuft(R() * 2400, 50 + R() * 490, 0.45 + R() * 0.8, i % 3 ? C.leaf : C.moss), i % 3 ? C.leaf : C.moss));
  return svg(2400, 580, [
    piece(poly([[0, 0], [2400, 0], [2400, 580], [0, 580]]), '#a8bc78'),
    piece(blob([[0, 230], [400, 180], [850, 260], [1280, 198], [1730, 250], [2400, 196], [2400, 580], [0, 580]], 0.8), '#91a866'),
    layer('s1', detail, { op: 0.84 }),
  ]);
};
const gardenPond = () => {
  const water = blob([[160, 90], [400, 52], [690, 78], [960, 48], [1240, 92], [1320, 260], [1240, 470], [970, 548], [680, 570], [370, 532], [150, 420]], 0.85);
  return svg(1400, 720, [
    piece(blob([[40, 60], [360, 0], [690, 30], [1050, 0], [1360, 64], [1400, 320], [1330, 610], [1020, 700], [660, 720], [300, 680], [30, 560], [0, 280]], 0.85), '#829b62'),
    piece(water, '#5e9fa5'),
    piece(blob([[210, 118], [440, 84], [700, 108], [940, 80], [1200, 122], [1244, 280], [1170, 444], [930, 508], [650, 526], [380, 490], [196, 390]], 0.85), '#70b2b4'),
    // 中央保留完整、平静的水面；不放置荷叶、花或波纹，供未来倒影使用。
  ]);
};
const lily = () => svg(300, 190, [
  piece(ellipsePath(150, 128, 126, 43), C.moss),
  piece(blob([[150, 128], [52, 116], [28, 82], [102, 74], [150, 96], [196, 60], [272, 84], [244, 120]], 0.85), C.leaf),
  layer('t', [flatStrip('M 150 124 L 98 92', C.mossDeep, 5), flatStrip('M 150 124 L 208 82', C.mossDeep, 5)]),
]);
const blossom = () => {
  const R = rng(151), flowers = [];
  for (let i = 0; i < 24; i++) {
    const x = 70 + R() * 560, y = 50 + R() * 250, r = 9 + R() * 10;
    const col = [C.blush, C.cream, C.mauve, C.coral][i % 4];
    for (let k = 0; k < 5; k++) flowers.push(flat(ellipsePath(...at(x, y, r, (k * TAU) / 5), r * 0.75), col));
    flowers.push(flat(ellipsePath(x, y, r * 0.42), C.goldPale));
  }
  return svg(700, 560, [
    piece(ribbon([[350, 560], [320, 370], [360, 190]], 42, 18), C.wood),
    piece(blob([[60, 420], [40, 300], [140, 220], [300, 240], [400, 180], [570, 230], [660, 350], [620, 470], [420, 500], [220, 480]], 0.9), C.moss),
    piece(blob([[100, 360], [120, 270], [250, 250], [370, 286], [490, 238], [610, 300], [600, 400], [440, 432], [260, 410]], 0.9), C.leaf),
    layer('s1', flowers),
  ]);
};

export const files = {
  'el-farm-fence': fenceSection,
  'el-farm-duck-house': duckHouse,
  'el-farm-trough': trough,
  'el-farm-ground': farmGround,
  'el-farm-path': farmPath,
  'el-farm-foreground': farmForeground,
  'el-farm-hill': farmHill,
  'el-marsh-ground': marshGround,
  'el-marsh-water': marshWater,
  'el-marsh-reeds': () => reedClump(900, 1200, 173, false),
  'el-marsh-reeds-far': () => reedClump(1000, 620, 179, true),
  'el-hut-cottage': cottage,
  'el-hut-interior-floor': interiorFloor,
  'el-hut-window': hutWindow,
  'el-hut-hearth': hearth,
  'el-hut-beam': hutBeam,
  'el-hut-woodpile': hutWoodpile,
  'el-hut-basket': hutBasket,
  'el-winter-bank': winterBank,
  'el-winter-ice': winterIce,
  'el-winter-snow-drift': snowDrift,
  'el-garden-bank': gardenBank,
  'el-garden-pond': gardenPond,
  'el-garden-lily': lily,
  'el-garden-blossom': blossom,
};
