// 王宫露台的夜晚：婚礼后的深海蓝露台，豌豆贵宾席居中，三组烟花在远处依次亮起。
const W = 4000, H = 2200, FLOOR = 1820;
const at = (depth, items) => ({
  depth,
  items: items.map((it) => {
    const dx = (W / 2) * (1 - depth), dy = (H / 2) * (1 - depth);
    return { ...it, x: it.x - dx, y: it.y - dy };
  }),
});
const fire = (id, el, x, y, w, phase) => ({
  id, el, x, y, w, anchor: [0.5, 0.5],
  pulse: { amp: 0.09, speed: 1.1, phase },
});

export const set = {
  name: '王宫露台的夜晚',
  size: [W, H],
  sky: [[0, '#080f25'], [430, '#101a35'], [900, '#1d2b4d'], [1400, '#34415f'], [H, '#182338']],
  marks: {
    princess: [900, FLOOR],
    queen: [2250, FLOOR],
    prince: [2620, FLOOR],
    centre: [1500, FLOOR],
    guestSeat: [1500, FLOOR],
    guestView: [1500, 1540],
    toast: [1750, 1430],
    mattress: [1500, FLOOR],
    sky: [1500, 1000],
    enterLeft: [-220, FLOOR],
    enterRight: [4220, FLOOR],
  },
  layers: [
    at(0.15, [
      { el: 'el-stars-night', x: 380, y: 340, w: 390 },
      { el: 'el-stars-night', x: 960, y: 210, w: 270, flip: true },
      { el: 'el-stars-night', x: 1750, y: 180, w: 320 },
      { el: 'el-stars-night', x: 2400, y: 300, w: 360, flip: true },
      { el: 'el-stars-night', x: 3350, y: 180, w: 290 },
    ]),
    at(0.3, [
      { el: 'el-moon', x: 700, y: 310, w: 290, anchor: [0.5, 0.5] },
      { el: 'el-sea-night-far', x: 900, y: 1040, w: 3900, anchor: [0.5, 0] },
      { el: 'el-moon-path', x: 700, y: 1050, w: 300, anchor: [0.5, 0], alpha: 0.8 },
    ]),
    at(0.72, [
      { el: 'el-seaside-palace', x: 2840, y: 1510, w: 1580 },
      { el: 'el-cypress', x: 2000, y: 1460, w: 240 },
      { el: 'el-cypress', x: 3740, y: 1460, w: 260 },
      fire('fwGold', 'el-firework', 1000, 480, 820, 0),
      fire('fwMint', 'el-firework-2', 1950, 440, 820, 1.4),
      fire('fwFinal', 'el-firework', 1500, 480, 880, 2.2),
    ]),
    at(0.95, [
      { el: 'el-lanterns', x: 900, y: 1120, w: 780, anchor: [0.5, 0], sway: { amp: 0.8, speed: 0.55 } },
      { el: 'el-lanterns', x: 2860, y: 1120, w: 780, anchor: [0.5, 0], sway: { amp: 0.8, speed: 0.5, phase: 2 } },
      { el: 'el-terrace-wall', x: 300, y: FLOOR, w: 2000 },
      { el: 'el-terrace-wall', x: 1800, y: FLOOR, w: 2000 },
      { el: 'el-terrace-wall', x: 3300, y: FLOOR, w: 2000 },
      { el: 'el-terrace-post', x: 650, y: FLOOR, w: 220 },
      { el: 'el-terrace-post', x: 3400, y: FLOOR, w: 220 },
      { el: 'el-wall-lantern', x: 3420, y: 1600, w: 190 },
    ]),
    { depth: 1, items: [
      { id: 'guestCushion', el: 'el-pea-cushion', x: 1500, y: FLOOR, w: 460, bob: { amp: 4, speed: 0.8 } },
      { id: 'tinyBed', el: 'el-mattress-stack', x: 1500, y: FLOOR, w: 520 },
      { id: 'tinyPea', el: 'el-pea', x: 1526, y: 1330, w: 62 },
    ] },
    { actors: true, depth: 1 },
    at(1.15, [
      { el: 'el-bush-night', x: -60, y: 2060, w: 650, sway: { amp: 0.5, speed: 0.4 } },
      { el: 'el-bush-night', x: 4020, y: 2070, w: 700, flip: true, sway: { amp: 0.5, speed: 0.45, phase: 2 } },
    ]),
  ],
};
