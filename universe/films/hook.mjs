// 推广片的开场镜头：小美人鱼浮出月夜的海面。同一段四秒，用五种画风各渲染一遍，再剪在一起。
export const film = {
  id: 'hook',
  title: '开场',
  scenes: [
    {
      place: 'sea-surface-night', duration: 4.4, fade: false,
      camera: [[0, [1800, 840], 0.66], [4.4, [1760, 860], 0.78]],
      cast: {
        mer: { actor: 'mermaid', at: [1300, 1640] },
        prince: { actor: 'prince', at: 'shipDeck', scale: 0.5 },
      },
      beats: [
        { t: 0.1, who: 'mer', do: 'go', to: 'surface', dur: 1.5 },
        { t: 0.2, do: 'bubbles', at: 'mer', for: 1.4 },
        { t: 1.5, who: 'mer', do: 'look', at: 'prince' },
        { t: 1.6, who: 'mer', do: 'mood', mouth: 'o', brows: 10, for: 1.1 },
        { t: 1.8, who: 'prince', do: 'act', name: 'wave', for: 2.4 },
        { t: 2.7, who: 'mer', do: 'mood', mouth: 'grin', brows: 6 },
        { t: 2.8, do: 'sparkle', at: 'sky', for: 1.5, count: 26, color: '#ffd27a' },
        { t: 2.9, who: 'mer', do: 'act', name: 'wave', for: 1.5 },
      ],
    },
  ],
};
