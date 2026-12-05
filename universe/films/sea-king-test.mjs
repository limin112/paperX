// 海王与小美人鱼在海底花园相见：出场、游近、一起挥手、换三种表情。
export const film = { id: 'sea-king-test', title: '海王与小美人鱼', scenes: [{
  place: 'seabed-garden', duration: 10, fade: false,
  camera: [[0, [1750, 1450], 0.82], [2.6, [1850, 1400], 0.95], [5.5, [1920, 1350], 1.08], [10, [1920, 1350], 1.08]],
  cast: {
    king: { actor: 'sea-king', at: [1550, 1820] },
    mer: { actor: 'mermaid-g', at: 'enterRight', scale: 0.56 },   // 女儿比父亲小一点；默认大小是 0.64
  },
  beats: [
    { t: 0.3, who: 'king', do: 'go', to: [1600, 1800], dur: 1.8 },
    { t: 0.5, who: 'mer', do: 'go', to: [2240, 1660], dur: 2.8, arc: 90 },
    { t: 1.2, who: 'king', do: 'look', at: 'mer', for: 3 },
    { t: 2.2, who: 'king', do: 'mood', mouth: 'grin', for: 2.2 },
    { t: 2.7, who: 'mer', do: 'mood', mouth: 'o', for: 1.4 },
    { t: 3.4, who: 'mer', do: 'look', at: 'king', for: 3 },
    { t: 4.2, who: 'king', do: 'act', name: 'wave', for: 2.4 },
    { t: 4.4, who: 'mer', do: 'act', name: 'wave', for: 2.4 },
    { t: 6.4, who: 'king', do: 'mood', mouth: 'o', for: 1.3 },
    { t: 6.5, who: 'mer', do: 'mood', mouth: 'shy', for: 1.5 },
    { t: 7.8, who: 'king', do: 'act', name: 'nod', for: 1.5 },
    { t: 8, who: 'king', do: 'mood', mouth: 'grin', for: 2 },
    { t: 8.1, who: 'mer', do: 'mood', mouth: 'grin', for: 1.9 },
  ],
}] };
