// 介绍视频的第一个镜头：库里全部 53 个角色在篝火两边站成三排，第一帧就全都在，一起跳，放烟花。不放字。
// 后排大人、中排孩子和鱼尾角色、前排小动物；火在正中，三排都让开火的位置，谁也不被挡住。
const FIRE = [1450, 2350];
const ROWS = [
  { y: 1530, s: 0.4, layer: 'back', z: 0, who: ['emperor-g', 'emperor', 'emperor-undies-g', 'old-queen-g', 'old-queen', 'grandmother-g', 'grandmother', 'swindler-g', 'swindler', 'minister', 'prince-g', 'prince', 'princess-g', 'princess', 'snow-queen-g', 'snow-queen', 'sea-king', 'sea-witch'] },
  { y: 1680, s: 0.4, layer: 'back', z: 1, who: ['gerda-g', 'gerda', 'kai-g', 'kai', 'little-boy-g', 'little-boy', 'match-girl-g', 'match-girl', 'robber-girl-g', 'robber-girl', 'paper-dancer-g', 'paper-dancer', 'tin-soldier-g', 'tin-soldier', 'mermaid-g', 'mermaid', 'mermaid-girl', 'goldfish-girl-g', 'whale-girl-g'] },
  { y: 1865, s: 0.42, layer: null, z: 2, who: ['beetle', 'cat', 'duckling', 'field-mouse', 'flower-prince', 'goblin', 'hen', 'mole', 'mother-duck', 'rat', 'reindeer', 'swallow', 'swan', 'thumbelina', 'toad', 'yellow-duckling'] },
];
const BIG = { 'whale-girl-g': 0.8, 'goldfish-girl-g': 0.9 };   // drawn with more hair than the others

// x positions: half the row left of the fire, half right, the rows offset so the back rows show between the front ones
const spread = (n, k) => {
  const left = Math.ceil(n / 2), right = n - left, pad = 330, off = (k % 2) * 0.5;
  const side = (m, a, b) => Array.from({ length: m }, (_, i) => a + ((b - a) * (i + 0.5 + off * 0.5)) / m);
  return [...side(left, pad, FIRE[0]), ...side(right, FIRE[1], 3800 - pad)];
};
const everyone = ROWS.flatMap((r, k) => spread(r.who.length, k).map((x, i) => ({ id: r.who[i], x, y: r.y, s: r.s * (BIG[r.who[i]] ?? 1), layer: r.layer, z: r.z })));

const cast = Object.fromEntries(everyone.map((c) => [c.id, { actor: c.id, at: [c.x, c.y], scale: c.s, ...(c.layer ? { layer: c.layer } : {}) }]));

const MOVES = ['cheer', 'jump', 'wave', 'clap', 'jump', 'laugh'];
const START = 0, END = 4.6;
const dancing = everyone.flatMap((c, i) => {
  const beats = [{ t: 0, who: c.id, do: 'mood', mouth: 'grin', for: END }];
  for (let k = 0, t = (i % 5) * 0.12; t < END - 0.5; k++, t += 1.1) beats.push({ t, who: c.id, do: 'act', name: MOVES[(i + k) % MOVES.length], for: 0.95 });
  return beats;
});

export const film = {
  id: 'all-cast',
  title: '全体角色篝火舞会',
  scenes: [{
    place: 'bonfire-night', duration: END, fade: false,
    items: { fw1: { hidden: true }, fw2: { hidden: true }, fw3: { hidden: true } },
    cast,
    camera: [[0, [1900, 1300], 0.58], [END, [1900, 1280], 0.6]],
    beats: [
      ...dancing,
      { t: 0.2, item: 'fw1', do: 'show', dur: 0.4 },
      { t: 1.4, item: 'fw2', do: 'show', dur: 0.4 },
      { t: 2.6, item: 'fw3', do: 'show', dur: 0.4 },
      { t: 0.2, do: 'sparkle', at: [1900, 1350], count: 60, size: 2.2, halo: 240, color: '#ffd27a' },
    ],
  }],
};
