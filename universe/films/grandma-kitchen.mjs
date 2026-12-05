// 《会走的年夜饭》：同一间厨房，四场。烤鹅用地点里的命名道具 goose 移动。
export const film = {
  id: 'grandma-kitchen',
  title: '会走的年夜饭',
  voices: {
    narrator: { zen: 'Achernar' },
    girl: { zen: 'Leda', style: 'A little girl of about eight: a soft, small voice.' },
    grandmother: { zen: 'Gacrux', style: 'A warm old grandmother: a slow, gentle, smiling voice.' },
  },
  scenes: [
    {
      place: 'grandma-kitchen', duration: 15,
      title: { text: '会走的年夜饭', sub: '纸上剧场 · 除夕夜', at: [0.4, 3.4] },
      camera: [[0, [1950, 1450], 0.72], [4, [1950, 1470], 0.78], [8, [1980, 1470], 0.84], [12, [2000, 1470], 0.88], [15, [2050, 1470], 0.9]],
      cast: {
        grandmother: { actor: 'grandmother-g', at: 'grandmother' },
        girl: { actor: 'match-girl-g', at: 'girl', scale: 0.56 },
      },
      beats: [
        { t: 3.6, caption: '除夕夜，奶奶教她烤一只鹅。', for: 3.5 },
        { t: 5.2, who: 'grandmother', do: 'act', name: 'point', for: 2.4 },
        { t: 7.5, who: 'grandmother', say: '火要大，心要稳。', for: 2.6 },
        { t: 10.4, who: 'girl', do: 'act', name: 'hold', for: 2.4 },
        { t: 10.6, who: 'girl', say: '它长得真乖。', for: 2.3 },
        { t: 12.8, caption: '今年最听话的一道菜。', for: 2.1 },
      ],
    },
    {
      place: 'grandma-kitchen', duration: 16,
      camera: [[0, [2750, 1500], 0.98], [3, [2820, 1530], 1.02], [6, [2900, 1550], 1.04], [10, [3100, 1570], 1.04], [13, [3200, 1570], 1.02], [16, [3250, 1570], 1.0]],
      cast: {
        grandmother: { actor: 'grandmother-g', at: [2300, 1810] },
        girl: { actor: 'match-girl-g', at: [2520, 1810], scale: 0.56 },
      },
      beats: [
        { t: 0.6, caption: '谁知，它突然站了起来。', for: 3.1 },
        { t: 1.1, item: 'goose', do: 'move', to: [2920, 1640], dur: 1.2 },
        { t: 2.4, item: 'goose', do: 'move', to: [3040, 1810], dur: 1.1 },
        { t: 3, who: 'grandmother', do: 'act', name: 'surprise', for: 2.4 },
        { t: 3.5, who: 'girl', do: 'act', name: 'jump', for: 1.8 },
        { t: 5.3, who: 'girl', say: '奶奶，它自己走了！', for: 2.8 },
        { t: 7.4, caption: '它还挺着肚子，自己走了。', for: 3.3 },
        { t: 8, item: 'goose', do: 'move', to: [3500, 1810], dur: 3.4 },
      ],
    },
    {
      place: 'grandma-kitchen', duration: 16,
      items: { goose: { x: 3500, y: 1810 } },
      camera: [[0, [3050, 1530], 1.0], [5, [3200, 1550], 1.0], [10, [3500, 1550], 0.96], [16, [3800, 1550], 0.96]],
      cast: {
        grandmother: { actor: 'grandmother-g', at: [2200, 1810] },
        girl: { actor: 'match-girl-g', at: [2430, 1810], scale: 0.56 },
      },
      beats: [
        { t: 0.5, who: 'grandmother', say: '回来！还没放盐呢！', for: 3 },
        { t: 0.7, who: 'grandmother', do: 'go', to: [3000, 1810], dur: 2.5 },
        { t: 0.8, who: 'girl', do: 'go', to: [2750, 1810], dur: 2.8 },
        { t: 4.3, who: 'girl', say: '或者……它要去拜年？', for: 3 },
        { t: 7.7, caption: '鹅没回头，步子迈得更快了。', for: 3.3 },
        { t: 8, item: 'goose', do: 'move', to: [4300, 1810], dur: 4.2 },
        { t: 8.2, who: 'grandmother', do: 'go', to: [3500, 1810], dur: 2.6 },
        { t: 8.4, who: 'girl', do: 'go', to: [3260, 1810], dur: 2.8 },
        { t: 11.2, who: 'grandmother', do: 'go', to: [4100, 1810], dur: 2.7 },
        { t: 11.4, who: 'girl', do: 'go', to: [3860, 1810], dur: 2.8 },
      ],
    },
    {
      place: 'grandma-kitchen', duration: 13,
      items: { goose: { hidden: true } },
      camera: [[0, [2250, 1470], 0.88], [3.5, [2300, 1470], 0.9], [7, [2320, 1470], 0.94], [10, [2340, 1470], 0.96], [13, [2340, 1470], 0.96]],
      cast: {
        grandmother: { actor: 'grandmother-g', at: [2150, 1810] },
        girl: { actor: 'match-girl-g', at: [2500, 1810], scale: 0.56 },
      },
      beats: [
        { t: 0.4, who: 'grandmother', do: 'go', to: 'grandmother', dur: 2.3 },
        { t: 0.5, who: 'girl', do: 'go', to: 'girl', dur: 2.3 },
        { t: 3.6, who: 'grandmother', say: '火候刚好，都会出门了。', for: 3.3 },
        { t: 7.2, who: 'girl', do: 'mood', mouth: 'grin', for: 2 },
        { t: 7.4, who: 'girl', say: '那明年，烤只乌龟？', for: 2.9 },
        { t: 10.2, who: 'grandmother', do: 'act', name: 'laugh', for: 2.3 },
        { t: 10.2, who: 'girl', do: 'act', name: 'laugh', for: 2.3 },
        { t: 10.3, caption: '年夜饭没吃到，笑却吃饱了。', tone: 'Speak standard Mandarin Chinese (Putonghua), a little slowly, reading every character exactly as written.', for: 2.6 },
      ],
    },
  ],
};
