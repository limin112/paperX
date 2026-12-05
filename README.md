# 纸上剧场 · Paper Theatre

一个会自己演戏的剪纸童话素材库。角色、地点、元素只做一次，故事写成一份数据，导演程序照着演，逐帧渲染成带旁白和字幕的视频。

配一个 Skill：在 OpenCode 里对 Step 5 说一句"用纸上剧场做一支一分钟的《冰雪女王》"，它会自己写故事、画角色、看镜头、配旁白、出片。

纸上剧场用 Step 5 制作。在线看全部故事、角色、地点和成片：https://labs.minlibuilds.com/paperX/

![角色们围着篝火跳舞](docs/lineup.jpg)

![展示页：每个故事都有一张由导演程序演出来的封面](docs/gallery-stories.jpg)

![同一个镜头的五种画风](docs/gallery-styles.jpg)

## 它能做什么

- **一个剧团，演很多故事。** 小美人鱼、冰雪女王、格尔达、皇帝、卖火柴的小女孩……都是带关节的纸偶。同一个角色可以换衣服、换表情，出现在不同的故事里。
- **同一段戏，换一种画风。** 彩纸叠层、水彩、水粉、蜡笔、彩铅。角色和场景不动，只换一个画风文件。
- **故事是数据。** 谁、在哪、第几秒做什么、镜头怎么走、说什么，写在一个文件里。改一个数字重新出片，画面一帧不差。
- **一个 Skill。** 写给编程助手的分步说明书：怎么把一句话拍成片，怎么做新角色和新地点，镜头要守哪些规矩。
- **一个展示页。** 翻看全部故事、角色、地点、元素、画风和成片。右上角"安装 Skill"讲怎么装。

现在库里有 13 个故事、53 个角色、37 个地点、414 个元素、5 种画风。

## 快速开始

需要 Node.js 22 以上、本机装有 Chrome、`ffmpeg` 在 PATH 里。旁白用 macOS 自带的语音（`say`），所以配音这一步目前只支持 macOS。

```sh
git clone https://github.com/limin112/paperX
cd paperX
npm install
npm start        # 两个本地服务：5183 是展示页和播放器，5184 专门用来截图和出片
```

打开 http://localhost:5183/workbench.html 。第一次打开会自动生成素材目录，大约 3 到 4 分钟，之后都是秒开。

## 交给 Step 5

Skill 随仓库一起，在 `.opencode/skills/paper-theatre/`，不用另外安装。

```sh
curl -fsSL https://opencode.ai/install | bash   # 装 OpenCode
opencode auth login                             # 选 StepFun，填上自己的 API Key
opencode -m stepfun-ai/step-5                   # 在仓库目录里打开，模型选 Step 5
```

然后说一句话：

> 用纸上剧场做一支一分钟的《丑小鸭》

时长、画风、横竖屏、用哪些角色和地点都可以写进去，例如：

> 用纸上剧场写一个新故事：格尔达 (gerda-g) 和纸舞女 (paper-dancer-g) 在夜里的玩具房 (toy-room) 相遇，水彩画风，竖屏

括号里的名字在展示页里点开卡片就能复制。也可以一条命令跑完：

```sh
opencode run -m stepfun-ai/step-5 "用纸上剧场做一支一分钟的《丑小鸭》"
```

Skill 的全文在 `.opencode/skills/paper-theatre/SKILL.md`，是普通的 Markdown，别的编程助手也能照着用。

## 自己动手

```sh
node tools/stills.mjs story:snow-queen paper look 20 55   # 看第 20、55 秒的静帧
node tools/voice.mjs snow-queen                            # 旁白 -> out/snow-queen-voice.wav
node tools/film.mjs story:snow-queen paper 1920            # 成片 -> out/snow-queen-paper.mp4
node tools/film.mjs story:snow-queen watercolor --ratio 9:16   # 换画风，出竖屏
node tools/catalog.mjs                                     # 加了新素材后，刷新展示页的目录
node tools/catalog.mjs --all-styles                        # 把全部素材用五种画风各画一遍（约一刻钟）
```

在浏览器里直接播：http://localhost:5183/play.html?story=snow-queen&style=paper

## 目录

| 路径 | 内容 |
|---|---|
| `universe/stories/` | 故事规划：每个故事用哪些角色和地点 |
| `universe/films/` | 剧本：一个故事的完整演出数据 |
| `universe/briefs/` | 角色和地点的描述 |
| `universe/GUIDE.md` | 制作规范 |
| `tools/paper/cast/` | 角色，一个文件一个演员 |
| `tools/paper/sets/` | 地点，一个文件一个场景 |
| `tools/paper/elements/` | 元素：月亮、篝火、烤鹅、珊瑚…… |
| `tools/paper/styles/` | 画风 |
| `src/play/` | 播放器：纸偶、地点、镜头、导演程序 |
| `src/workbench/`、`workbench.html` | 展示页 |
| `tools/*.mjs` | 命令行工具：导入角色和元素、设定图、截图、目录、配音、出片 |
| `refs/` | 角色和元素的生图请求，以及生成的图 |
| `.opencode/skills/paper-theatre/` | Skill |

## 它是怎么工作的

1. **做角色。** 先写一段角色描述，用图像模型画三张图：参考图、零件图、表情图。`tools/import-character.mjs` 把零件切开、按颜色描成形状，装成有关节的纸偶。之后它就和代码画的东西一样，能套任何画风。
2. **做地点。** 地点是从远到近的几层元素，带摆动、浮动、巡游这些小动作，以及有名字的站位。元素可以用图像模型画在一张道具表上再切开，库里够用时直接拼。
3. **导演。** 剧本里写"第 3 秒，小美人鱼游到礁石边"。游、走、飞由骨骼决定；挥手、欢呼、拥抱是通用动作，所有角色都能做。
4. **出片。** 画面完全由时间决定，同一秒永远是同一帧，所以可以逐帧精确渲染，再按每句旁白的真实时长合上声音和字幕。

## 谁做的

导演程序、出片工具、画风和早期的角色、地点是先搭好的底座。之后的新角色、新地点和短片，由 Step 5 通过 OpenCode 照着 Skill 完成：13 个新角色、4 个新地点、9 支短片，合计约 3.8 小时、20.58 美元。

## 已知的限制

- 角色只有正面，没有侧面和背面。
- 新角色只能是人形或鱼尾，导入工具还不会做四条腿的动物。
- 表情靠切换整张脸，嘴型不会跟着台词动。
- 旁白是系统语音，听起来比较平。
- 蜡笔和彩铅画风渲染比彩纸慢两到四倍。

## 许可证

MIT。故事取材自安徒生童话（公有领域）；角色造型为本项目原创。
