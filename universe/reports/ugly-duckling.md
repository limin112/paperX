# 《丑小鸭》素材交付

## 新建文件

角色：

- `tools/paper/cast/duckling.mjs`：灰色乱绒毛丑小鸭，心疼向表情。
- `tools/paper/cast/mother-duck.mjs`：棕白鸭妈妈，侧卷发、守护与安慰动作。
- `tools/paper/cast/yellow-duckling.mjs`：同一骨架，`sunny / cream / toast` 三套调色板与花纹参数。
- `tools/paper/cast/hen.mjs`：红鸡冠、半闭眼、叉腰训话的母鸡。
- `tools/paper/cast/cat.mjs`：蓝灰猫、白胸巾、虎斑纹和翘尾。
- `tools/paper/cast/swan.mjs`：白天鹅，`neck1 / neck2` 两节长颈。

地点与元素：

- `tools/paper/elements/farm.mjs`：25 个 `el-*` 元素，覆盖农场、沼泽、小屋、冰湖和春园。
- `tools/paper/sets/farmyard.mjs`
- `tools/paper/sets/reed-marsh.mjs`
- `tools/paper/sets/old-hut.mjs`
- `tools/paper/sets/winter-lake.mjs`
- `tools/paper/sets/spring-garden.mjs`

未修改公共文件，未提交 git，未联网、下载图片或调用图像/视频生成。

## 生成图片

角色设定图（彩纸、水彩均已逐张打开检查）：

- `shots/sheet-duckling-paper.png`、`shots/sheet-duckling-watercolor.png`
- `shots/sheet-mother-duck-paper.png`、`shots/sheet-mother-duck-watercolor.png`
- `shots/sheet-yellow-duckling-paper.png`、`shots/sheet-yellow-duckling-watercolor.png`
- `shots/sheet-hen-paper.png`、`shots/sheet-hen-watercolor.png`
- `shots/sheet-cat-paper.png`、`shots/sheet-cat-watercolor.png`
- `shots/sheet-swan-paper.png`、`shots/sheet-swan-watercolor.png`

元素总览：

- `shots/elements-farm-paper.png`

地点截图（每个地点 `0 / 1 / 2` 三帧均已查看；`farmyard`、`winter-lake` 的彩纸最终文件为 `zoom 1` 局部，其余为全景）：

- `shots/set-farmyard-paper-0.jpg`、`-1.jpg`、`-2.jpg`
- `shots/set-farmyard-watercolor-0.jpg`、`-1.jpg`、`-2.jpg`
- `shots/set-reed-marsh-paper-0.jpg`、`-1.jpg`、`-2.jpg`
- `shots/set-reed-marsh-watercolor-0.jpg`、`-1.jpg`、`-2.jpg`
- `shots/set-old-hut-paper-0.jpg`、`-1.jpg`、`-2.jpg`
- `shots/set-old-hut-watercolor-0.jpg`、`-1.jpg`、`-2.jpg`
- `shots/set-winter-lake-paper-0.jpg`、`-1.jpg`、`-2.jpg`
- `shots/set-winter-lake-watercolor-0.jpg`、`-1.jpg`、`-2.jpg`
- `shots/set-spring-garden-paper-0.jpg`、`-1.jpg`、`-2.jpg`
- `shots/set-spring-garden-watercolor-0.jpg`、`-1.jpg`、`-2.jpg`

## 自己觉得还差在哪

- **丑小鸭**：绒毛轮廓已软化，但极近距离看仍略几何；表情以委屈、期待为主，可以再补一个“被接纳后松口气”的表情。
- **鸭妈妈**：侧卷发已避免熊耳感，但发型仍是简化纸片；身体动作只有整翼旋转，缺少低头理羽细节。
- **黄毛小鸭**：默认 `sunny` 已完整检查；`cream / toast` 已做参数与 SVG 静态验证，但现有 sheet 工具不能指定调色板，尚未单独出图核对。
- **母鸡**：得意和好笑已出来，但嘴仍偏宽；默认半眼睑在极小尺寸下可能显得困倦而非傲慢。
- **猫**：虎斑和翘尾清楚；尾巴深色环对比偏弱，手臂关节在极端角度下还需要动画实测。
- **天鹅**：长颈和温柔表情已成立；白色在水彩近底色上对比偏轻，两节颈部在很大转角时可能需要额外遮缝。
- **养鸭场**：层次已补齐，但前景草簇仍偏图案化；`el-farm-path` 因遮挡门口未放入最终场景，保留备用。
- **芦苇沼泽**：芦苇密度和站位留白已调整；水面仍是风格化石板形状，芦苇重复摆放，近看会略人工。
- **老婆婆的小屋**：目前是温暖的剖景外观，不是完整室内戏台；暖炉、柴垛、篮子已就位，但没有更多室内家具。
- **结冰的湖**：裂纹已补强，雪岸干净；落雪只能横向慢移，因为公共 `StageSet` 没有纵向飘落参数。
- **春天的花园池塘**：中央水面已完全留平静、无波纹，荷叶只在边缘；目前只是“为倒影留位”，还没有真正倒影。

## 需要公共文件加的功能

1. `StageSet` 增加纵向 `driftY` 或重力/飘落动画，避免雪花只能横移。
2. 播放器增加水面镜像/倒影裁剪与透明度支持，让春园池塘真正映出天鹅。
3. `sheet.mjs` 支持 `--palette` 或 `--variant` 参数，便于单独检查三只黄小鸭。
4. `setshot.mjs` 支持放入一个参考角色或显示 570 单位比例尺，方便检查场景尺度。
5. 动作库增加鸟专用动作映射：`wingBack / wingFront / tailFeathers / neck1 / neck2`，以及猫尾关节动作。

## 检查备注

- 每个角色和地点均在彩纸下至少改了两轮，最后又逐张检查了水彩。
- 角色 rig 已静态检查：父零件存在、ID 无重复、SVG 无 `NaN / undefined`；六个角色均有至少 6 个表情、4 个动作。
- 五个地点均有 `actors: true` 层、5–6 个命名站位，所有 `el-*` 引用存在，动画坐标合法。
- 并行任务曾出现 `thumbelina.mjs` 语法错误导致地点截图弹层；未修改该文件，随后重试已恢复正常。冰湖的 `NaN` 动画问题通过修正本任务数据解决，未改播放器。
