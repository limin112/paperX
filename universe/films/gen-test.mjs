// 测试：由图像模型生成、再转成形状的两个角色，在原来的导演程序里演一小段。
export const film = { id: 'gen-test', title: '生成角色测试', scenes: [{
  place: 'sea-surface-night', duration: 9, fade: false,
  camera: [[0, [1800, 1050], 0.82], [4, [1900, 1000], 0.95], [9, [1900, 1000], 0.95]],
  cast: {
    mer: { actor: 'mermaid-g', at: [1350, 1700] },
    prince: { actor: 'prince-g', at: [2550, 1450] },
  },
  beats: [
    { t: 0.3, who: 'mer', do: 'go', to: [1600, 1460], dur: 2.4 },
    { t: 0.5, who: 'prince', do: 'act', name: 'wave', for: 2.6 },
    { t: 2.8, who: 'mer', do: 'mood', mouth: 'o', for: 1.4 },
    { t: 4.2, who: 'mer', do: 'act', name: 'cheer', for: 2 },
    { t: 4.4, who: 'prince', do: 'mood', mouth: 'grin', for: 2 },
    { t: 6.6, who: 'mer', do: 'show', group: 'headpiece', value: null },
    { t: 6.8, who: 'mer', do: 'mood', mouth: 'frown', for: 2 },
    { t: 7, who: 'prince', do: 'act', name: 'nod', for: 1.6 },
  ],
}] };
