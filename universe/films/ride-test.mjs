// 测试：拇指姑娘骑在燕子背上飞过花之国。
export const film = { id: 'ride-test', title: '骑乘测试', scenes: [{
  place: 'flower-kingdom', duration: 6, fade: false,
  camera: [[0, '@bird', 0.9], [6, '@bird', 1.0]],
  cast: {
    bird: { actor: 'swallow', at: [500, 900], scale: 0.9 },
    girl: { actor: 'thumbelina', at: [0, 0], scale: 0.36, rides: 'bird', mood: { mouth: 'grin' } },
  },
  beats: [{ t: 0.3, who: 'bird', do: 'go', to: [2600, 800], dur: 5, how: 'fly', arc: 80 }, { t: 2, who: 'girl', do: 'act', name: 'wave', for: 2 }],
}] };
