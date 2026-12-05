// 测试：鲸鱼娘在海底花园里游进来，和小美人鱼、金鱼娘打招呼。
export const film = { id: 'whale-girl-g-test', title: '鲸鱼娘测试', scenes: [{
  place: 'seabed-garden', duration: 10, fade: false,
  camera: [[0, [1700, 1350], 0.7], [3.5, [1800, 1420], 0.9], [10, [1800, 1420], 0.95]],
  cast: {
    whale: { actor: 'whale-girl-g', at: 'enterLeft', scale: 0.62 },
    mer: { actor: 'mermaid-g', at: [2250, 1700], scale: 0.6 },
    gold: { actor: 'goldfish-girl-g', at: [2700, 1600], scale: 0.52 },
  },
  beats: [
    { t: 0.2, who: 'whale', do: 'go', to: [1400, 1650], dur: 3 },
    { t: 0.4, do: 'bubbles', at: 'whale', for: 2.6 },
    { t: 1, who: 'mer', do: 'act', name: 'wave', for: 2.2 },
    { t: 1.4, who: 'gold', do: 'act', name: 'wave', for: 2 },
    { t: 3.3, who: 'whale', do: 'mood', mouth: 'o', for: 1.2 },
    { t: 4.6, who: 'whale', do: 'act', name: 'wave', for: 2 },
    { t: 4.6, who: 'whale', do: 'mood', mouth: 'grin', for: 2 },
    { t: 6.8, who: 'whale', do: 'act', name: 'cheer', for: 2 },
    { t: 6.8, who: 'mer', do: 'act', name: 'cheer', for: 2 },
    { t: 6.9, who: 'gold', do: 'act', name: 'cheer', for: 2 },
    { t: 7, do: 'sparkle', at: [1900, 1250], count: 40, color: '#ffd27a' },
  ],
}] };
