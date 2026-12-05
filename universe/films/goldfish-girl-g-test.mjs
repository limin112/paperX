// 测试：金鱼娘在海底花园里游进来，和小美人鱼打招呼。
export const film = { id: 'goldfish-girl-g-test', title: '金鱼娘测试', scenes: [{
  place: 'seabed-garden', duration: 10, fade: false,
  camera: [[0, [1650, 1350], 0.7], [3.5, [1750, 1420], 0.95], [10, [1750, 1420], 1.0]],
  cast: {
    gold: { actor: 'goldfish-girl-g', at: 'enterLeft', scale: 0.56 },
    mer: { actor: 'mermaid-g', at: [2300, 1700], scale: 0.6 },
  },
  beats: [
    { t: 0.2, who: 'gold', do: 'go', to: [1450, 1650], dur: 3 },
    { t: 0.4, do: 'bubbles', at: 'gold', for: 2.6 },
    { t: 1, who: 'mer', do: 'act', name: 'wave', for: 2.2 },
    { t: 3.3, who: 'gold', do: 'mood', mouth: 'o', for: 1.2 },
    { t: 4.6, who: 'gold', do: 'act', name: 'wave', for: 2 },
    { t: 4.6, who: 'gold', do: 'mood', mouth: 'grin', for: 2 },
    { t: 6.8, who: 'gold', do: 'act', name: 'cheer', for: 2 },
    { t: 6.8, who: 'mer', do: 'act', name: 'cheer', for: 2 },
    { t: 7, do: 'sparkle', at: [1850, 1300], count: 40, color: '#ffd27a' },
  ],
}] };
