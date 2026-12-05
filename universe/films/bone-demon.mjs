// 《三打白骨精》30 秒，四场，竖屏 9:16。全部用库里现成的生成角色反串：
//   孙悟空 = 强盗小姑娘 robber-girl-g，唐僧 = 皇帝 emperor-g，白骨精 = 冰雪女王 snow-queen-g，
//   村姑 = 卖火柴的小女孩 match-girl-g，老婆婆 = 奶奶 grandmother-g，老先生 = 骗子 swindler-g。
// 地点：白骨洞 = witch-cave；一打在 autumn-field（田鼠洞当妖洞）；二打在 reed-marsh；三打在 spring-garden。
// 配音：node tools/zenvoice.mjs bone-demon（ZenMux 上的 Gemini TTS）。
const AF = 1690;          // autumn-field 的地面
const RM = 1710;          // reed-marsh
const SG = 1680;          // spring-garden
const WC = 1660;          // witch-cave
const CAVE = [2950, AF + 10];

export const film = {
  id: 'bone-demon',
  title: '三打白骨精',
  voices: {
    narrator: { zen: 'Achernar', style: 'A storyteller telling a classic Chinese legend to children, a touch of mystery.' },
    wukong: { zen: 'Puck', style: 'The Monkey King as a cheeky, fearless kid: quick, bright, punchy voice.' },
    tang: { zen: 'Charon', style: 'A gentle young monk, soft and kind, easily upset when someone is hurt.' },
  },
  scenes: [
    // 一、白骨洞：白骨精施法，变成村姑
    {
      place: 'witch-cave', duration: 5.6,
      camera: [[0, [1320, 1400], 1.05], [1.6, [1320, 1400], 1.3], [3.2, [1320, 1400], 1.4], [5.6, [1300, 1400], 1.4]],
      cast: {
        demon: { actor: 'snow-queen-g', at: [1320, WC], mood: { mouth: 'grin' } },
        girl: { actor: 'match-girl-g', at: [1320, WC], hidden: true, scale: 0.58 },
      },
      beats: [
        { t: 0.2, caption: '白骨洞里，住着白骨精。', for: 2.4 },
        { t: 0.3, who: 'demon', do: 'act', name: 'cast', for: 2.2 },
        { t: 0.6, do: 'sparkle', at: 'demon', offset: [0, -40], for: 1.8, steady: true, count: 18, color: '#cfd8ff', halo: 220 },
        { t: 2.5, who: 'demon', do: 'vanish', dur: 0.5 },
        { t: 2.55, do: 'sparkle', at: 'girl', for: 1, count: 34, color: '#e8ecff', size: 1.5 },
        { t: 2.65, who: 'girl', do: 'appear', dur: 0.5 },
        { t: 3.5, caption: '她摇身变成村姑。', for: 2 },
        { t: 3.9, who: 'girl', do: 'act', name: 'laugh', for: 1.5 },
      ],
    },
    // 二、山岭：村姑来送饭，悟空一打，妖魂逃回洞里；唐僧责怪
    {
      place: 'autumn-field', duration: 8,
      camera: [[0, [2500, 1400], 1.2], [1.4, [2330, 1400], 1.25], [3.4, [2480, 1400], 1.35], [4.6, [2700, 1400], 1.2], [5.4, [2090, 1400], 1.4], [8, [2090, 1400], 1.45]],
      cast: {
        tang: { actor: 'emperor-g', at: [1930, AF] },
        wukong: { actor: 'robber-girl-g', at: [2230, AF], scale: 0.56, mood: { mouth: 'frown' } },
        girl: { actor: 'match-girl-g', at: CAVE, scale: 0.58 },
        ghost: { actor: 'snow-queen-g', at: [2580, AF], hidden: true, scale: 0.5, mood: { mouth: 'frown' } },
      },
      beats: [
        { t: 0.1, who: 'girl', do: 'go', to: [2580, AF], dur: 1.6 },
        { t: 1.5, who: 'girl', do: 'act', name: 'wave', for: 1.6 },
        { t: 1.5, who: 'tang', do: 'act', name: 'wave', for: 1.4 },
        { t: 1.6, who: 'wukong', say: '师父，她是妖精！', for: 1.7, tone: 'Urgent warning.' },
        { t: 1.6, who: 'wukong', do: 'act', name: 'point', for: 1.6 },
        { t: 3.3, who: 'wukong', do: 'act', name: 'cheer', for: 0.6 },
        { t: 3.35, who: 'wukong', do: 'go', to: [2420, AF], dur: 0.6, arc: 240 },
        { t: 3.9, who: 'wukong', do: 'act', name: 'point', for: 0.9 },
        { t: 4, do: 'flash', for: 0.3 },
        { t: 4, do: 'shake', for: 0.5, amp: 12 },
        { t: 4, do: 'sparkle', at: 'girl', for: 1, count: 32, color: '#ffd45e', size: 1.5 },
        { t: 4.05, who: 'girl', do: 'vanish', dur: 0.3 },
        { t: 4.1, who: 'ghost', do: 'appear', dur: 0.3 },
        { t: 4.4, who: 'ghost', do: 'go', to: CAVE, dur: 1, scale: 0.34 },
        { t: 5.3, who: 'ghost', do: 'vanish', dur: 0.3 },
        { t: 5, who: 'wukong', do: 'go', to: [2250, AF], dur: 0.9 },
        { t: 5.3, who: 'tang', say: '悟空，你怎能乱打人！', for: 2.4, tone: 'Shocked and upset, scolding.' },
        { t: 5.3, who: 'tang', do: 'act', name: 'shake', for: 2 },
        { t: 5.3, who: 'tang', do: 'mood', mouth: 'frown' },
        { t: 5.9, who: 'wukong', do: 'act', name: 'sad', for: 2 },
      ],
    },
    // 三、芦苇溪边：老婆婆来找女儿，又被打跑；唐僧发火
    {
      place: 'reed-marsh', duration: 7,
      camera: [[0, [2050, 1400], 1.2], [2.6, [1950, 1400], 1.3], [3.5, [2080, 1400], 1.38], [4.7, [1680, 1400], 1.4], [7, [1680, 1400], 1.45]],
      cast: {
        tang: { actor: 'emperor-g', at: [1520, RM], mood: { mouth: 'frown' } },
        wukong: { actor: 'robber-girl-g', at: [1820, RM], scale: 0.56, mood: { mouth: 'frown' } },
        granny: { actor: 'grandmother-g', at: [2700, RM], mood: { mouth: 'frown' } },
        ghost: { actor: 'snow-queen-g', at: [2170, RM], hidden: true, scale: 0.5, mood: { mouth: 'frown' } },
      },
      beats: [
        { t: 0.1, who: 'granny', do: 'go', to: [2170, RM], dur: 2 },
        { t: 0.2, caption: '她又变成老婆婆，来找女儿。', for: 2.9 },
        { t: 2, who: 'granny', do: 'act', name: 'sad', for: 1.4 },
        { t: 3.1, who: 'wukong', do: 'go', to: [2010, RM], dur: 0.6, arc: 240 },
        { t: 3.6, who: 'wukong', do: 'act', name: 'point', for: 0.9 },
        { t: 3.7, do: 'flash', for: 0.3 },
        { t: 3.7, do: 'shake', for: 0.5, amp: 12 },
        { t: 3.7, do: 'sparkle', at: 'granny', for: 1, count: 32, color: '#ffd45e', size: 1.5 },
        { t: 3.75, who: 'granny', do: 'vanish', dur: 0.3 },
        { t: 3.8, who: 'ghost', do: 'appear', dur: 0.3 },
        { t: 4, who: 'ghost', do: 'go', to: [2800, RM - 60], dur: 0.9, scale: 0.3 },
        { t: 4.8, who: 'ghost', do: 'vanish', dur: 0.3 },
        { t: 4.6, who: 'wukong', do: 'go', to: [1840, RM], dur: 0.8 },
        { t: 4.9, who: 'tang', say: '再打，就赶你走！', for: 2.1, tone: 'Angry, firm.' },
        { t: 4.9, who: 'tang', do: 'act', name: 'point', for: 1.8 },
        { t: 5.5, who: 'wukong', do: 'act', name: 'sad', for: 1.5 },
      ],
    },
    // 四、春日山前：老先生被打，白骨精现原形，化成白光；唐僧明白了
    {
      place: 'spring-garden', duration: 9.4,
      camera: [[0, [620, 1400], 1.2], [1.9, [650, 1400], 1.3], [2.7, [560, 1400], 1.38], [5.2, [560, 1400], 1.4], [5.4, [900, 1400], 1.4], [9.4, [910, 1400], 1.45]],
      cast: {
        tang: { actor: 'emperor-g', at: [1060, SG], mood: { mouth: 'frown' } },
        wukong: { actor: 'robber-girl-g', at: [760, SG], scale: 0.56, mood: { mouth: 'frown' } },
        oldman: { actor: 'swindler-g', at: [-350, SG], mood: { mouth: 'smile' } },
        demon: { actor: 'snow-queen-g', at: [420, SG], hidden: true, mood: { mouth: 'o' } },
      },
      beats: [
        { t: 0.1, who: 'oldman', do: 'go', to: [420, SG], dur: 1.8 },
        { t: 0.2, caption: '她又变成老先生。', for: 1.6 },
        { t: 1.8, who: 'oldman', do: 'act', name: 'wave', for: 1 },
        { t: 1.9, who: 'wukong', say: '看棒！', for: 0.9, tone: 'A fierce battle cry.' },
        { t: 2, who: 'wukong', do: 'go', to: [610, SG], dur: 0.6, arc: 280 },
        { t: 2.5, who: 'wukong', do: 'act', name: 'point', for: 1.2 },
        { t: 2.6, do: 'flash', for: 0.4 },
        { t: 2.6, do: 'shake', for: 0.7, amp: 16 },
        { t: 2.6, do: 'sparkle', at: 'oldman', for: 1.2, count: 40, color: '#ffd45e', size: 1.7, halo: 220 },
        { t: 2.7, who: 'oldman', do: 'vanish', dur: 0.3 },
        { t: 2.75, who: 'demon', do: 'appear', dur: 0.4 },
        { t: 2.9, who: 'demon', do: 'act', name: 'surprise', for: 1.2 },
        { t: 3, who: 'wukong', do: 'mood', mouth: 'grin' },
        { t: 3.1, caption: '白骨精现了原形！', for: 1.8, tone: 'Dramatic reveal.' },
        { t: 4.1, who: 'demon', do: 'act', name: 'shiver', for: 1.4 },
        { t: 5.1, do: 'sparkle', at: 'demon', for: 1.4, count: 46, color: '#eef1ff', size: 1.6, halo: 240 },
        { t: 5.2, who: 'demon', do: 'vanish', dur: 0.8 },
        { t: 3.7, who: 'tang', do: 'act', name: 'surprise', for: 1.6 },
        { t: 3.7, who: 'tang', do: 'mood', mouth: 'o', for: 2.3 },
        { t: 4.6, who: 'wukong', do: 'go', to: [760, SG], dur: 0.8 },
        { t: 5, who: 'tang', say: '原来真的是妖精！', for: 1.7, tone: 'Amazed, then sorry.' },
        { t: 5, who: 'tang', do: 'act', name: 'nod', for: 1.6 },
        { t: 5.4, who: 'tang', do: 'mood', mouth: 'shy' },
        { t: 5.8, who: 'wukong', do: 'act', name: 'cheer', for: 2.4 },
        { t: 6.7, caption: '火眼金睛，妖精难藏。', for: 2.5, tone: 'Proud, warm ending.' },
        { t: 7.2, who: 'tang', do: 'mood', mouth: 'grin' },
      ],
    },
  ],
};
