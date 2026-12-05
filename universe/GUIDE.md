# 安徒生宇宙 · 制作规范

这份文档写给每一个参与制作的人和模型。读完它，再读它点名的几个样板文件，就能独立完成一个角色、一个地点或一个故事的素材。

下面的路径都相对仓库根目录。

## 1. 我们在做什么

一个可复用的童话素材库。角色、地点、元素只画一次，之后由代码驱动去演不同的故事，并输出成视频或网页。

- 全部用代码画（SVG）。**不调用任何图像模型、视频模型，不从网上下载图片。**
- 同一份图可以换画风（彩纸、水彩、水粉、蜡笔、彩铅）。画的时候只写形状和颜色，**不要写死画风**。
- 造型要原创。**不要撞迪士尼等已有作品的招牌造型和配色。**

## 2. 目录

| 目录 | 内容 | 一个文件是什么 |
|---|---|---|
| `universe/stories/<故事>.json` | 故事规划：用哪些角色、地点，分几场 | 一个故事 |
| `tools/paper/cast/<角色>.mjs` | 角色 | 一个演员 |
| `tools/paper/sets/<地点>.mjs` | 地点 | 一个可复用的场景 |
| `tools/paper/elements/<主题>.mjs` | 元素（太阳、鱼、家具……） | 一组同主题的元素 |
| `tools/paper/styles/<画风>.mjs` | 画风 | 一种画材 |
| `tools/paper/kit.mjs` | 画图函数和色板 | 公共，**不要改** |
| `src/play/` | 播放器 | 公共，**不要改** |

故事文件里的 `cast[].actor` 就是角色文件名，`places[].set` 就是地点文件名。**文件名必须和故事文件里写的 id 完全一致。**

## 3. 所有人都要守的规则

1. **只新建自己任务里点名的文件，不改别人的文件。** 公共文件（`kit.mjs`、`cast.mjs`、`mermaid.mjs`、`characters.mjs`、`sheet.mjs`、`elements.mjs`、`setshot.mjs`、`src/` 下所有文件、`universe/GUIDE.md`）由项目维护者负责。需要新功能就在交付说明里写清楚要什么。
2. **不提交 git，不把项目内容发到外部服务。**
3. **省着用电脑。** 一次只跑一个渲染命令，跑完再跑下一个。检查时只用彩纸画风（默认），最后再各看一次水彩。不要写循环批量渲染。
4. **必须自己看图。** 命令跑通不算完成。用读图工具打开生成的图片，对照第 7 节的标准，至少改两轮。
5. 文件、代码注释用中文或英文都可以；面向用户的名字（角色名、地点名）用中文。

## 4. 做一个角色

样板：`tools/paper/cast/prince.mjs`（人形）、`tools/paper/mermaid.mjs`（鱼尾）、`tools/paper/cast/sea-witch.mjs`（触手）。先完整读一遍 `prince.mjs`，照它的结构写。

### 造型

- 画布 600×900。
- **头占身高一半**，脸宽而圆，眼睛大、位置低、两眼分得开，鼻子省略，嘴很小。这是整个宇宙的"一家人"长相。
- 脸必须调用 `tools/paper/cast.mjs` 导出的 `face()`，参数以 `prince.mjs` 为准（`cx:300, cy:324, gap:84, eye:[34,38], pupil:24`）。动物的脸可以调整比例，但眼睛画法保持一致。
- 身体小，四肢细短，鞋或脚偏大。
- 颜色优先用 `kit.mjs` 的 `C` 色板；角色专属色写成文件顶部的常量。
- 轮廓要一眼能认出来：发型、帽子、道具三选一做出特点。

### 每个角色文件导出两样

```js
export const character = { name, skeleton, neck, headCrop, layers(spec), moods, poses, palette };
export function rig() { return { name, size: [600, 900], root: 'torso', feet: [x, y], parts: [...] }; }
```

- `character`：给设定图用。至少 6 个表情、4 个动作。
  - 可选 `thumbCrop: [x, y, 宽, 高]`：展示页缩略图取画布的哪一块（宽高比 2:3）。头不在画布上半部的角色才需要写，如燕子、驯鹿。
- `rig()`：给播放器用。每个会动的零件是一张独立的 SVG，带 `pivot`（关节位置）和 `parent`（挂在哪个零件上），**从下到上排列**。

### 零件必须用统一的名字（动作库才能通用）

| 骨骼 | 零件 |
|---|---|
| 通用 | `torso`（根，pivot 在胯）、`head`（pivot 在脖子）、`hairBack`（长发才要） |
| 手臂 | `upperBack` / `foreBack`、`upperFront` / `foreFront`（Back 是画面左边那只，画在身体后面） |
| 人形的腿 | `thighBack` / `shinBack`、`thighFront` / `shinFront`（脚画在 shin 上）。建议胯 y≈640、膝 y≈745、踝 y≈845 |
| 脸 | `pupils`（`slide`）、`lids`（`show:'eyes', when:'shut'`）、`browL`、`browR`、`mouth-smile` / `mouth-grin` / `mouth-o` / `mouth-frown`（`show:'mouth'`） |
| 鱼尾 | `tail1`、`tail2`、`fin` |
| 触手 | `tentacle1`…`tentacle6`，第二节叫 `tentacle1b` |
| 鸟 | `torso`、`head`、`wingBack`、`wingFront`、`tailFeathers`、`legBack`、`legFront`，脸同上（鸟嘴画在 head 上，可以没有嘴型） |
| 直立的小动物（癞蛤蟆、鼹鼠、老鼠、猫） | 和人形完全一样的名字 |

关节处不能露缝：两节相接时，后画的那一节端头做成圆的，盖住前一节。

### 手臂长度

统一用：肩 `[300±54, 484]`、肘 `[300±72, 574]`、手 `[300±84, 664]`（身材特殊的角色按比例调整）。举手的动作控制在上臂约 -105°，再陡手会挡住脸。

### rig 里可以用的标记

| 标记 | 作用 |
|---|---|
| 零件上 `upright: true` | 这个零件始终保持竖直，不跟着手臂转（蜡烛、药瓶、火柴） |
| 零件上 `show: '组名', when: '值'` | 可切换的零件，同一组只画被选中的那个（嘴型、眼皮、道具）。道具统一用组名 `prop` |
| rig 返回值里 `defaults: { eyes: 'half', mouth: 'smirk' }` | 这个角色平时的脸 |
| rig 返回值里 `faces: 'right'` | 侧身画的角色朝哪边；往反方向走时播放器自动翻转 |
| rig 返回值里 `seat: [x, y]` | 别的角色骑在它身上时坐的位置（画布坐标） |
| rig 返回值里 `flap: [下, 上]` | 飞行时翅膀扇动的角度范围，侧身画的鸟要写 |
| `rig(options)` 的参数 | 换装或换色，如 `rig({ outfit: 'undies' })`、`rig({ variant: 'b' })`。两套零件的 id 和 pivot 必须完全一样 |

四足动物（驯鹿、马）的零件名：`torso`、`head`、`neck1`、`legFrontL`、`legFrontR`、`legBackL`、`legBackR`、`tail`。

### 检查

```
node tools/sheet.mjs <角色id>                    # 生成 shots/sheet-<角色id>-paper.png
node tools/sheet.mjs <角色id> --style watercolor  # 最后看一次水彩
```

## 5. 做一个地点

样板：`tools/paper/sets/seabed-garden.mjs`、`tools/paper/sets/witch-cave.mjs`。契约写在 `src/play/stage2d.js` 里 `StageSet` 上方的注释。

- 地点是一份数据：从远到近的几层，每层摆哪些元素、怎么动（`sway` 摆动、`bob` 浮动、`drift` 巡游、`pulse` 呼吸）。
- **尺度**：镜头在 zoom 1 时看到 1920×1080 个世界单位，角色高约 570 单位。地点要比一屏大，建议宽 3200–4000、高 1500–2200。
- 要有前、中、后景；`{ actors: true }` 那一层是角色站的位置。
- 给 4–8 个 `marks`（有名字的站位，如 `centre`、`enterLeft`、`seat`、`door`），站位周围留空地。
- 地点需要的元素如果库里没有，在 `tools/paper/elements/` 下新建一个自己主题的文件来画。先看现有元素，能复用就复用：
  - `sky.mjs`：太阳、月亮、星星、云、彩虹、雪、雨、风、闪电。
  - `sea.mjs`、`surface.mjs`、`cave.mjs`：海洋、海面、洞穴。

### 做元素

```js
export const files = { 'el-名字': () => svg(宽, 高, [ ...形状 ]) };
```

用 `kit.mjs` 的 `piece`、`layer`、`flat`、`ribbon`、`blob` 画。元素名以 `el-` 开头，全库不能重名。

### 检查

```
node tools/elements.mjs <元素文件名>      # 生成 shots/elements-<文件名>-paper.png
node tools/setshot.mjs <地点id>           # 生成 shots/set-<地点id>-paper-0.jpg、-1、-2
node tools/setshot.mjs <地点id> --zoom 1  # 正常镜头大小下的局部
```

截图工具连的是 5184 端口的本地服务。如果连不上，在交付说明里写明，不要自己另起服务。

## 6. 做一个故事的素材

故事规划在 `universe/stories/<故事>.json`，里面列了这个故事要的角色和地点。接到一个故事的任务，就是把它 `cast` 和 `places` 里还不存在的文件做出来。

- 先看库里有没有能直接用的：`ls tools/paper/cast tools/paper/sets`。已有的不要重做。
- 同一个造型换颜色演多个角色时（三只小鸭、两个骗子），做成一个文件，用参数控制配色。
- 故事文件里的 `cover` 是展示页上这个故事的封面：成片里的一帧，或摆好的一场戏。用 `node tools/covershot.mjs <故事 id>` 看效果。
- 故事文件本身由项目维护者负责。如果你认为角色表或地点表该增减，在交付说明里提。

## 7. 验收标准

**角色**
- 可爱，和小美人鱼、王子站在一起像一家人。
- 缩到很小时五官依然清楚。
- 四个动作里关节都不露缝，手脚不穿帮。
- 轮廓有特点，不会和库里别的角色认混。

**地点**
- 有前中后景的层次，不是一排东西摆在地上。
- 元素大小和 570 单位高的角色相称。
- 动的东西不抢戏。
- 彩纸和水彩两种画风下都不脏。

## 8. 交付说明

做完后写一段话，包含：新建了哪些文件、生成了哪些图片（路径）、你自己觉得还差在哪、需要公共文件加什么功能。不要写长报告。

## 9. 常见坑

- `pathAttrs` 或任何地方都不能给已有 `fill` 的形状再加一个 `fill` 属性，SVG 会解析失败，整张图空白。
- 滤镜区域按形状包围盒的百分比算。很细的线条包围盒高度接近 0，会整个消失；细线用 `ribbon()` 画成有宽度的形状，或放进 `layer()` 里和别的形状一组。
- `layer(滤镜名, [...])` 里的形状共用一个滤镜，互相之间没有阴影；需要叠层感就分成多个 `layer`。
- 第一次运行截图工具报 "Target page closed" 或 "Execution context was destroyed"，再跑一次。
