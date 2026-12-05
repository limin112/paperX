// 测试：丑小鸭站在水边，水里的倒影是一只天鹅。
export const film = { id: 'reflect-test', title: '倒影测试', scenes: [{
  place: 'spring-garden', duration: 6, fade: false,
  camera: [[0, 'reflection', 0.8], [6, 'reflection', 1.15]],
  cast: { duck: { actor: 'duckling', at: 'waterEdge', reflect: { y: 1520, as: 'swan', alpha: 0.6, from: 1.5 } } },
  beats: [{ t: 0.5, who: 'duck', do: 'go', to: 'reflection', dur: 2.5 }, { t: 3.2, who: 'duck', do: 'look', at: [0, 1] }],
}] };
