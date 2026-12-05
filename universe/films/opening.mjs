// 介绍视频的开场：三个被火光照着的笑脸特写，硬切；然后镜头拉远，十三个角色围着篝火跳舞，烟花升起。
// 前排在火前、后排在火后（地点的 back 层），两排反向踏步，看上去像绕着火转圈。不放字。
const FRONT = 1840, BACK = 1610;
const ADULT = 0.58, KID = 0.5, FAR = 0.85;

const front = [
  ['kai', 'kai-g', 520, KID],
  ['gerda', 'gerda-g', 880, KID],
  ['queen', 'snow-queen-g', 1260, ADULT],
  ['emperor', 'emperor-g', 2540, ADULT],
  ['boy', 'little-boy-g', 2920, KID],
  ['match', 'match-girl-g', 3280, KID],
];
const back = [
  ['robber', 'robber-girl-g', 700, KID],
  ['princess', 'princess-g', 1000, ADULT],
  ['prince', 'prince-g', 1300, ADULT],
  ['dancer', 'paper-dancer-g', 1590, KID],
  ['oldQueen', 'old-queen-g', 2230, ADULT],
  ['grandma', 'grandmother-g', 2530, ADULT],
  ['swindler', 'swindler-g', 2830, ADULT],
];
const everyone = [...front.map((c) => [...c, 'front']), ...back.map((c) => [...c, 'back'])];

const cast = Object.fromEntries(everyone.map(([who, actor, x, s, row]) =>
  [who, row === 'front' ? { actor, at: [x, FRONT], scale: s } : { actor, at: [x, BACK], scale: s * FAR, layer: 'back' }]));

const MOVES = ['cheer', 'jump', 'laugh', 'wave', 'clap', 'jump'];
// everyone bobs and waves, each on its own beat, so no two neighbours do the same thing at once
const dancing = (from, to, skip = []) => everyone.flatMap(([who], i) => {
  if (skip.includes(who)) return [];
  const beats = [{ t: from, who, do: 'mood', mouth: 'grin', for: to - from }];
  for (let k = 0, t = from + 0.15 + (i % 4) * 0.3; t < to - 0.6; k++, t += 1.35) {
    beats.push({ t, who, do: 'act', name: MOVES[(i + k) % MOVES.length], for: 1.15 });
  }
  return beats;
});

const ITEMS = { fw1: { hidden: true }, fw2: { hidden: true }, fw3: { hidden: true } };
const face = (x, s, y = FRONT) => [x, y - 570 * (s / 0.64) * 0.63];

const closeUp = (who, x, s, act, mouth) => ({
  place: 'bonfire-night', duration: 1.3, fade: false, items: ITEMS, cast,
  camera: [[0, face(x, s), 2.5], [1.3, face(x, s), 2.75]],
  beats: [
    ...dancing(0, 1.3, [who]),
    { t: 0, who, do: 'mood', mouth, for: 1.3 },
    { t: 0.05, who, do: 'act', name: act, for: 1.25 },
  ],
});

const STEP = 175, STEP_DUR = 1.8;
const steps = [];
for (const [k, t] of [0.6, 2.6, 4.6, 6.6].entries()) {
  const dir = k % 2 ? -1 : 1;
  for (const [who, , x, , row] of everyone) {
    const goRight = (row === 'front') === (dir === 1);
    const offset = goRight ? STEP : -STEP;
    const to = k % 2 ? [x, row === 'front' ? FRONT : BACK] : [x + offset, row === 'front' ? FRONT : BACK];
    steps.push({ t, who, do: 'go', to, dur: STEP_DUR });
  }
}

export const film = {
  id: 'opening',
  title: '篝火舞会',
  scenes: [
    closeUp('queen', 1260, ADULT, 'wave', 'grin'),
    closeUp('emperor', 2540, ADULT, 'cheer', 'grin'),
    closeUp('gerda', 880, KID, 'clap', 'grin'),
    {
      place: 'bonfire-night', duration: 11.5, fade: false, items: ITEMS, cast,
      camera: [[0, [1900, 1420], 1.25], [1.2, [1900, 1380], 1.05], [5.2, [1900, 1240], 0.62], [8.6, [1900, 1200], 0.6], [11.5, [1900, 1200], 0.6]],
      beats: [
        ...dancing(0, 11.5),
        ...steps,
        { t: 0.4, do: 'sparkle', at: [1900, 1350], count: 50, size: 2, color: '#ffd27a' },
        { t: 2.8, item: 'fw1', do: 'show', dur: 0.4 },
        { t: 4.6, item: 'fw2', do: 'show', dur: 0.4 },
        { t: 6.6, item: 'fw3', do: 'show', dur: 0.4 },
        { t: 6.6, do: 'sparkle', at: [1900, 1300], count: 70, size: 2.4, halo: 260, color: '#ffd27a' },
      ],
    },
  ],
};
