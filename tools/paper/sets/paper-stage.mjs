// 一张空白的纸舞台：全体亮相、角色试镜、推广片用。没有布景，只有一条地平线和一点柔光。
import { svg, piece, rrect, blob } from '../kit.mjs';
const W = 4600, H = 1700, FLOOR = 1300;
const floor = () => svg(6800, 520, [piece(blob([[0, 520], [0, 60], [1700, 30], [3400, 56], [5100, 28], [6800, 60], [6800, 520]], 0.9), '#e3d3b3', { f: 'p0' })]);
const wall = () => svg(6800, 2600, [piece(rrect(0, 0, 6800, 2600, 0), '#f1e6cf', { f: 'p0' })]);
export const set = {
  name: '纸舞台',
  size: [W, H],
  sky: '#f1e6cf',
  marks: { centre: [W / 2, FLOOR], left: [900, FLOOR], right: [W - 900, FLOOR], enterLeft: [-500, FLOOR], enterRight: [W + 500, FLOOR] },
  layers: [
    { depth: 1, items: [
      { el: wall, x: W / 2, y: FLOOR + 40, w: 6800, res: 0.5 },
      { glow: { r: 1700, color: '#fff7df' }, x: W / 2, y: 620, alpha: 0.9 },
      { el: floor, x: W / 2, y: FLOOR - 50, w: 6800, anchor: [0.5, 0], res: 0.5 },
    ] },
    { actors: true, depth: 1 },
  ],
};
