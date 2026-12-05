// 幻象：大火炉 — the first match: a big shiny iron stove with brass feet and knobs, its door open
// on a crackling fire, a kettle on top and a red rug in front. A warm glowing picture with soft
// edges and a clear (transparent) sky, made to be laid over the snowy street's wall (visionWall).
import { STOVE } from '../elements/street.mjs';

const W = 1200, H = 900;
// the stove: drawn 640 wide, shown 520 wide, standing on the rug
const S = { x: 560, y: 800, w: 520 }, k = S.w / STOVE.w;
const stoveAt = ([sx, sy]) => [S.x + (sx - STOVE.w / 2) * k, S.y - (STOVE.h - sy) * k];
const [fx, fy] = stoveAt(STOVE.fire);

export const set = {
  name: '幻象：大火炉',
  size: [W, H],
  sky: 'rgba(0,0,0,0)',
  marks: {
    centre: [600, 830],
    stove: [300, 830],       // beside the stove, warming her hands and feet
    fire: [Math.round(fx), Math.round(fy)],
  },
  layers: [
    { depth: 1, items: [
      { el: 'el-vision-glow', x: W / 2, y: H / 2, w: W, anchor: [0.5, 0.5], flash: { speed: 1.1, min: 0.9 } },
      { glow: { r: (760) / 2, color: '#ffd98a' }, alpha: 0.25, x: fx, y: fy - 120, flash: { speed: 5.3, min: 0.65 } },
      { el: 'el-vision-rug', x: 590, y: 860, w: 700 },
      { el: 'el-vision-logs', x: 920, y: 830, w: 210 },
      { el: 'el-vision-stove', x: S.x, y: S.y, w: S.w },
      { el: 'el-vision-fire', x: fx, y: fy + 4, w: 176, anchor: [0.5, 0.92], pulse: { amp: 0.05, speed: 6.1 } },
      { el: 'el-vision-fire-small', x: fx + 6, y: fy + 2, w: 140, anchor: [0.5, 0.92], pulse: { amp: 0.08, speed: 8.3, phase: 1 } },
      { el: 'el-twinkle', x: fx - 30, y: fy - 40, w: 22, anchor: [0.5, 0.5], rise: { height: 100, speed: 0.7 } },
      { el: 'el-twinkle', x: fx + 26, y: fy - 50, w: 18, anchor: [0.5, 0.5], rise: { height: 90, speed: 0.9, phase: 0.5 } },
      { el: 'el-vision-kettle', x: S.x + 150, y: S.y - STOVE.h * k + 168 * k, w: 150 },
      { el: 'el-vision-steam', x: S.x + 222, y: S.y - STOVE.h * k + 70 * k, w: 70, rise: { height: 70, speed: 0.35 } },
    ] },
    { actors: true, depth: 1 },
  ],
};
