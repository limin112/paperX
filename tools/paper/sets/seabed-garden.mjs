// 海底花园：小美人鱼的家。Far: the sea king's palace behind a faded rock ridge, light from above.
// Middle: her round sun-shaped flower bed, corals, a rock to sit on. Near: dark weed framing the edges.
export const set = {
  name: '海底花园',
  size: [3600, 2000],
  // water: light near the surface, deep at the floor
  sky: [[0, '#a9d9d8'], [700, '#6fb0bd'], [1400, '#3f8098'], [2000, '#2a5d76']],
  marks: {
    centre: [1750, 1790],      // open sand in front of the garden
    garden: [1250, 1800],      // beside her flower bed
    seat: [2900, 1600],        // the flat top of the rock
    swimHigh: [1700, 1150],    // open water above the garden
    palaceView: [2150, 1300],  // floating in front of the far palace
    enterLeft: [-250, 1500],
    enterRight: [3850, 1500],
  },
  layers: [
    // far: light rays, ridge, palace
    { depth: 0.55, items: [
      { el: 'el-light-rays', x: 700, y: 1250, w: 1700, alpha: 0.16, anchor: [0.5, 1] },
      { el: 'el-light-rays', x: 2300, y: 1200, w: 1500, alpha: 0.12, flip: true },
      { el: 'el-ridge-far', x: -2100, y: 1350, w: 2400, alpha: 0.8 },
      { el: 'el-ridge-far', x: 300, y: 1350, w: 2400, alpha: 0.8 },
      { el: 'el-ridge-far', x: 2700, y: 1350, w: 2400, alpha: 0.8 },
    ] },
    { depth: 0.7, items: [
      { el: 'el-palace', x: 1560, y: 1500, w: 1200 },
      { el: 'el-fish-school', x: 1000, y: 800, w: 420, alpha: 0.8, drift: { speed: 22, from: -600, to: 4200 } },
    ] },
    // middle: rocks, corals, the garden
    { depth: 0.88, items: [
      { el: 'el-rock-cluster', x: 520, y: 1760, w: 1100 },
      { el: 'el-seaweed-kelp', x: 1020, y: 1740, w: 300 },
      { el: 'el-coral-fan', x: 3420, y: 1720, w: 340 },
      { el: 'el-jellyfish', x: 760, y: 1050, w: 210, bob: { amp: 40, speed: 0.6 }, pulse: { amp: 0.05, speed: 1.2 } },
      { el: 'el-jellyfish', x: 3050, y: 900, w: 160, alpha: 0.85, bob: { amp: 34, speed: 0.5, phase: 2 }, pulse: { amp: 0.05, speed: 1.1, phase: 1 } },
      { el: 'el-fish-long', x: 2400, y: 1050, w: 300, drift: { speed: -45, from: -500, to: 4100 } },
    ] },
    { depth: 1, items: [
      { el: 'el-sand-floor', x: 1000, y: 2040, w: 2000 },
      { el: 'el-sand-floor', x: 3000, y: 2040, w: 2000 },
      { el: 'el-coral-branch', x: 760, y: 1850, w: 380 },
      { el: 'el-seaweed-bushy', x: 420, y: 1880, w: 360, sway: { amp: 2, speed: 0.7 } },
      { el: 'el-sun-garden', x: 1250, y: 1900, w: 760 },
      { el: 'el-anemone', x: 1900, y: 1880, w: 170, sway: { amp: 1.5, speed: 0.9 } },
      { el: 'el-coral-brain', x: 2200, y: 1880, w: 300 },
      { el: 'el-seaweed-branch', x: 2440, y: 1870, w: 280, sway: { amp: 2, speed: 0.6, phase: 1 } },
      { el: 'el-rock-seat', x: 2900, y: 1890, w: 540 },
      { el: 'el-seahorse', x: 1080, y: 1500, w: 140, bob: { amp: 16, speed: 0.8 } },
      { el: 'el-coral-branch', x: 3250, y: 1880, w: 280, flip: true },
      { el: 'el-pearl-clam', x: 2050, y: 1930, w: 170 },
      { el: 'el-shell', x: 1580, y: 1960, w: 120 },
      { el: 'el-starfish', x: 2600, y: 1960, w: 110, rot: 12 },
      { el: 'el-fish-stripe', x: 2000, y: 1350, w: 220, drift: { speed: 38, from: -400, to: 4000 } },
      { el: 'el-fish-puffer', x: 400, y: 1250, w: 170, bob: { amp: 18, speed: 0.7 }, drift: { speed: 14, from: -300, to: 3900 } },
      { el: 'el-bubbles', x: 2700, y: 1580, w: 110, bob: { amp: 30, speed: 0.5 } },
      { el: 'el-bubbles', x: 900, y: 1450, w: 90, bob: { amp: 24, speed: 0.45, phase: 2 } },
    ] },
    { actors: true, depth: 1 },
    // near: dark weed framing both sides
    { depth: 1.18, items: [
      { el: 'el-weed-near', x: 240, y: 2120, w: 600, sway: { amp: 1.5, speed: 0.5 } },
      { el: 'el-weed-near', x: 3980, y: 2120, w: 520, flip: true, sway: { amp: 1.5, speed: 0.45, phase: 1.5 } },
      { el: 'el-bubbles', x: 3560, y: 1700, w: 130, alpha: 0.8, bob: { amp: 30, speed: 0.4, phase: 1 } },
    ] },
  ],
};
