// 《雾里的歌》五场，约 78 秒。分场稿在 universe/films/fog-song.plot.md。
// 声音用 ZenMux 的 Gemini TTS（node tools/zenvoice.mjs fog-song）：`sing` 的句子唱出来，`hum` 只出声不出字幕。
// 唱歌的嘴型由 singing() 生成：张嘴、笑、合上，轮流来，偶尔闭一下眼。

// the mouth while singing: open ('o') and smiling ('grin') in turn, the eyes closing on the long notes
function singing(who, t0, dur, seed = 0) {
  const out = [];
  let t = t0, k = seed;
  while (t < t0 + dur - 0.3) {
    const open = 0.32 + ((k * 7) % 5) * 0.05;
    out.push({ t: +t.toFixed(2), who, do: 'mood', mouth: k % 3 === 2 ? 'grin' : 'o', for: open });
    t += open + 0.12 + ((k * 3) % 4) * 0.05;
    k++;
  }
  out.push({ t: +(t0 + dur * 0.45).toFixed(2), who, do: 'mood', eyes: 'shut', for: 1.1 });
  return out;
}

// a path of light from one point to another, lit one after the other
function lightPath(from, to, t0, steps, gap, last) {
  return Array.from({ length: steps }, (_, i) => {
    const u = (i + 1) / steps;
    return { t: +(t0 + i * gap).toFixed(2), do: 'sparkle', at: [Math.round(from[0] + (to[0] - from[0]) * u), Math.round(from[1] + (to[1] - from[1]) * u - Math.sin(Math.PI * u) * 120)],
      for: +(last - i * gap).toFixed(2), count: 20, color: '#ffd98a', size: 1.7, steady: true, halo: 170 };
  });
}

const SONG_A = '♪ 海浪摇呀摇，珊瑚轻轻笑 ♪';
const SONG_B = '♪ 雾里别害怕，跟着歌回家 ♪';

export const film = {
  id: 'fog-song',
  title: '雾里的歌',
  songs: { lullaby: { voice: 'Aoede', lines: ['海浪摇呀摇，珊瑚轻轻笑', '雾里别害怕，跟着歌回家'] } },
  voices: {
    narrator: { zen: 'Achernar' },
    mer: { zen: 'Aoede' },
    king: { zen: 'Algenib', style: 'An old, kind sea king: a deep, warm voice, smiling and proud of his daughter.' },
    prince: { zen: 'Puck', style: 'A young prince, about eighteen, with a bright, friendly voice.' },
    whale: { zen: 'Kore' },
  },
  scenes: [
    // 1 海底花园：先看见花园和片名，再推近：她在唱歌，大家游过来听
    {
      place: 'seabed-garden', duration: 19,
      title: { text: '雾里的歌', sub: '安徒生宇宙', at: [0.4, 3.4] },
      camera: [[0, 'centre', 0.72], [3, 'centre', 0.76], [4.4, [1750, 1430], 1.4], [7.6, [1750, 1440], 1.34], [9.6, 'centre', 0.8], [13.6, [1550, 1500], 0.92], [17.4, [1550, 1500], 0.95], [19, [1700, 1300], 0.85]],
      cast: {
        king: { actor: 'sea-king', at: [1250, 1800], mood: { mouth: 'smile' } },
        mer: { actor: 'mermaid-g', at: [1750, 1690], scale: 0.56, mood: { mouth: 'smile' } },
        gold: { actor: 'goldfish-girl-g', at: 'enterRight', scale: 0.5, mood: { mouth: 'smile' } },
        whale: { actor: 'whale-girl-g', at: 'enterLeft', scale: 0.42, move: 'glide', mood: { mouth: 'smile' } },
      },
      beats: [
        { t: 3.2, who: 'mer', say: SONG_A, sing: 'lullaby', line: 0, for: 7.9 },
        ...singing('mer', 3.2, 7.6),
        { t: 3.2, do: 'sparkle', at: 'mer', for: 8, count: 18, color: '#ffe3a0', size: 1.2, offset: [0, -230], steady: true, halo: 160 },
        { t: 3.2, who: 'king', do: 'look', at: 'mer', for: 15 },
        { t: 6.4, who: 'gold', do: 'go', to: [2330, 1640], dur: 3 },
        { t: 6.4, do: 'bubbles', at: 'gold', for: 3, count: 14 },
        { t: 7, who: 'whale', do: 'go', to: [930, 1560], dur: 3.2 },
        { t: 9.5, who: 'gold', do: 'look', at: 'mer', for: 6 },
        { t: 10.2, who: 'whale', do: 'look', at: 'mer', for: 5 },
        { t: 11.2, caption: '小美人鱼的歌，整片海都爱听。', for: 3 },
        { t: 11.3, who: 'gold', do: 'act', name: 'clap', for: 2 },
        { t: 11.5, who: 'whale', do: 'act', name: 'cheer', for: 2 },
        { t: 11.6, who: 'mer', do: 'mood', mouth: 'shy', for: 2.4 },
        { t: 14.4, who: 'king', do: 'act', name: 'laugh', for: 1.4 },
        { t: 14.6, who: 'king', say: '你的歌声，能传到海面上去呢。', for: 3 },
        { t: 17.4, who: 'mer', do: 'act', name: 'nod', for: 1.2 },
        { t: 17.4, who: 'mer', do: 'mood', mouth: 'grin', for: 1.4 },
      ],
    },
    // 2 起雾的海面：王子的船迷了路
    {
      place: 'foggy-sea', duration: 13,
      items: { moon: { hidden: true }, moonPath: { hidden: true } },
      camera: [[0, [1700, 820], 0.62], [3.6, [2350, 820], 0.72], [5, [2780, 860], 1.0], [9.5, [2780, 860], 1.02], [11, [2500, 860], 0.8], [13, [2400, 860], 0.76]],
      cast: {
        prince: { actor: 'prince-g', at: 'shipDeck', scale: 0.5, move: 'glide', mood: { mouth: 'frown' } },
      },
      beats: [
        { t: 0.5, caption: '这天夜里，海面上起了大雾。', for: 3 },
        { t: 4, who: 'prince', do: 'look', at: [-1, 0], for: 3 },
        { t: 4.4, who: 'prince', do: 'act', name: 'surprise', for: 1.4 },
        { t: 4.6, who: 'prince', say: '雾太大了，看不见岸了！', tone: 'He is worried and lost, calling out into the thick fog.', for: 2.6 },
        { t: 7.8, who: 'prince', do: 'act', name: 'sad', for: 4 },
        { t: 8.2, caption: '船在雾里打转，找不到方向。', for: 3 },
      ],
    },
    // 3 起雾的海面：她唱歌，光一路亮到船边，船跟着歌声过来，雾散了
    {
      place: 'foggy-sea', duration: 23.2,
      items: { moon: { hidden: true }, moonPath: { hidden: true } },
      camera: [[0, [1000, 1180], 0.82], [2.6, [900, 1200], 1.0], [4.6, [950, 1200], 1.05], [7.6, [1700, 1050], 0.66], [11.6, [1800, 1050], 0.66],
        [12, [2780, 860], 1.0], [14.8, [2780, 880], 0.98], [15.6, [2100, 1000], 0.66], [20, [1400, 1000], 0.66], [23.2, [1350, 1000], 0.68]],
      cast: {
        mer: { actor: 'mermaid-g', at: 'below', scale: 0.56, mood: { mouth: 'smile' } },
        whale: { actor: 'whale-girl-g', at: 'belowWhale', scale: 0.42, move: 'glide', mood: { mouth: 'smile' } },
        prince: { actor: 'prince-g', at: 'shipDeck', scale: 0.5, move: 'glide', mood: { mouth: 'frown' } },
      },
      beats: [
        { t: 0.3, who: 'mer', do: 'go', to: 'surface', dur: 2.2 },
        { t: 0.3, do: 'bubbles', at: 'mer', for: 2.2, count: 18 },
        { t: 0.8, who: 'whale', do: 'go', to: 'whale', dur: 2.4 },
        { t: 1, caption: '她浮上海面，看见了迷路的船。', for: 3 },
        { t: 2.6, who: 'mer', do: 'look', at: [1, -0.3], for: 2 },
        { t: 4.9, who: 'mer', say: SONG_B, sing: 'lullaby', line: 1, for: 7 },
        ...singing('mer', 4.9, 6.8, 1),
        { t: 4.9, do: 'sparkle', at: 'mer', for: 7, count: 16, color: '#ffe3a0', size: 1.1, offset: [0, -230], steady: true, halo: 150 },
        { t: 5.4, who: 'whale', hum: '嗯——嗯——', for: 4.5 },
        { t: 5.4, who: 'whale', do: 'mood', eyes: 'shut', for: 5 },
        ...lightPath([1150, 1150], [2700, 880], 6.2, 6, 0.7, 9.4),
        { t: 12.2, who: 'prince', do: 'act', name: 'surprise', for: 1.2 },
        { t: 12.3, who: 'prince', do: 'mood', mouth: 'o', for: 1.3 },
        { t: 12.4, who: 'prince', say: '有人在唱歌……跟着歌声走！', tone: 'First he listens in wonder, then calls to his crew, full of hope.', for: 2.6 },
        { t: 13.4, who: 'prince', do: 'act', name: 'point', for: 1.6 },
        { t: 13.6, who: 'prince', do: 'mood', mouth: 'grin', for: 9 },
        { t: 15.2, item: 'ship', do: 'move', to: 'shipHome', dur: 5 },
        { t: 15.2, who: 'prince', do: 'go', to: 'deckHome', dur: 5 },
        { t: 15.2, item: 'fog', do: 'hide', dur: 5 },
        { t: 17, item: 'moon', do: 'show', dur: 2.2 },
        { t: 17.5, item: 'moonPath', do: 'show', dur: 2 },
        { t: 16, who: 'mer', do: 'mood', mouth: 'grin', for: 7 },
        { t: 16.5, who: 'whale', do: 'act', name: 'cheer', for: 2 },
        { t: 18.4, caption: '雾散了，船跟着歌声找到了方向。', for: 3.2 },
      ],
    },
    // 4 沙滩和王宫台阶：天亮，王子道谢，她潜回海里
    {
      place: 'shore-palace', duration: 9,
      camera: [[0, [1150, 1250], 0.72], [2.6, [1100, 1350], 0.98], [9, [1100, 1350], 1.02]],
      cast: {
        prince: { actor: 'prince-g', at: [800, 1660], scale: 0.56, mood: { mouth: 'grin' } },
        mer: { actor: 'mermaid-g', at: 'rock', scale: 0.5, mood: { mouth: 'smile' } },
      },
      beats: [
        { t: 0.5, caption: '天亮了，船平安靠了岸。', for: 2.8 },
        { t: 0.5, who: 'prince', do: 'look', at: 'mer', for: 8 },
        { t: 0.5, who: 'mer', do: 'look', at: 'prince', for: 8 },
        { t: 3.2, who: 'prince', do: 'act', name: 'wave', for: 2.6 },
        { t: 3.4, who: 'prince', say: '谢谢你，唱歌的姑娘！', tone: 'A young man, grateful and happy, calling out across the water to her.', for: 2.6 },
        { t: 5.8, who: 'mer', do: 'act', name: 'wave', for: 1.8 },
        { t: 5.8, who: 'mer', do: 'mood', mouth: 'shy', for: 2 },
        { t: 7.6, do: 'bubbles', at: 'mer', for: 1.2, count: 16 },
        { t: 7.7, who: 'mer', do: 'vanish', dur: 0.8 },
      ],
    },
    // 5 海底花园：大家一起唱
    {
      place: 'seabed-garden', duration: 13.8,
      title: { text: '雾里的歌', sub: '完', at: [10.6, 13.8] },
      camera: [[0, 'centre', 0.78], [4, [1650, 1520], 0.88], [9.6, [1650, 1520], 0.88], [13.8, [1650, 1400], 0.8]],
      cast: {
        king: { actor: 'sea-king', at: [1250, 1800], mood: { mouth: 'grin' } },
        mer: { actor: 'mermaid-g', at: [1750, 1690], scale: 0.56, mood: { mouth: 'smile' } },
        gold: { actor: 'goldfish-girl-g', at: [2330, 1640], scale: 0.5, mood: { mouth: 'smile' } },
        whale: { actor: 'whale-girl-g', at: [930, 1560], scale: 0.42, move: 'glide', mood: { mouth: 'smile' } },
      },
      beats: [
        { t: 0.3, who: 'mer', say: SONG_A, sing: 'lullaby', line: 0, for: 7.9 },
        ...singing('mer', 0.3, 7.6, 2),
        ...singing('gold', 0.5, 7.3, 4),
        ...singing('whale', 0.6, 7.2, 3),
        { t: 0.3, do: 'sparkle', at: [1300, 1080], for: 8.5, count: 26, color: '#ffe3a0', size: 1.3, steady: true, halo: 160 },
        { t: 0.3, do: 'sparkle', at: [2050, 1060], for: 8.5, count: 26, color: '#ffe3a0', size: 1.3, steady: true, halo: 160 },
        { t: 0.6, who: 'king', do: 'act', name: 'laugh', for: 2.5 },
        { t: 4.4, who: 'king', do: 'act', name: 'nod', for: 2.4 },
        { t: 8.4, caption: '从那以后，起雾的夜里，海上总有歌声。', for: 3.8 },
        { t: 8.6, who: 'mer', do: 'act', name: 'cheer', for: 2 },
        { t: 8.7, who: 'gold', do: 'act', name: 'cheer', for: 2 },
        { t: 8.8, who: 'whale', do: 'act', name: 'cheer', for: 2 },
      ],
    },
  ],
};
