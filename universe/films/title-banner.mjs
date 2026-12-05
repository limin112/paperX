// 标题图用：篝火边的全体角色，镜头拉远一点，把上面的夜空和烟花也放进来；出一帧再裁成 5:2。
import { film as cast } from './all-cast.mjs';
const scene = cast.scenes[0];
export const film = {
  id: 'title-banner',
  title: '标题图',
  scenes: [{ ...scene, camera: [[0, [1900, 1150], 0.582], [scene.duration, [1900, 1150], 0.582]] }],
};
