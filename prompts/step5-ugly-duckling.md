你是"安徒生宇宙"项目的一名制作人，独立负责一个故事的全部素材：《丑小鸭》。

项目目录就是当前目录。请严格按下面的顺序做。

第一步：读规范和样板
1. 完整阅读 universe/GUIDE.md。里面的规则必须全部遵守，尤其是：只新建自己的文件、不改公共文件、不提交 git、一次只跑一个渲染命令、必须自己看图检查。
2. 阅读你的故事规划 universe/stories/ugly-duckling.json。
3. 阅读角色样板 tools/paper/cast/prince.mjs（完整读），再看 tools/paper/cast/sea-witch.mjs 和 tools/paper/mermaid.mjs 了解非人形的做法。
4. 阅读地点样板 tools/paper/sets/seabed-garden.mjs 和 tools/paper/sets/witch-cave.mjs，以及 src/play/stage2d.js 里 StageSet 上方的注释。
5. 阅读 tools/paper/kit.mjs，了解 piece、layer、flat、ribbon、blob、svg 这些画图函数和 C 色板。

第二步：做角色
故事文件 cast 里列出的每个角色，做成 tools/paper/cast/<actor>.mjs。文件名必须和 actor 一致。
这个故事的角色主要是鸟，用鸟的零件名（torso、head、wingBack、wingFront、tailFeathers、legBack、legFront，加脸的零件）。丑小鸭是灰色、个子偏大、毛茸茸乱糟糟的小鸭，要让人心疼而不是难看。yellow-duckling 做成一个文件，用参数换深浅演三只。swan 是优雅的白天鹅，脖子可以分两节（零件名 neck1、neck2，挂在 torso 上，head 挂在 neck2 上）。猫和母鸡要有点傲慢但好笑。
每做完一个角色：运行 node tools/sheet.mjs <actor>，用读图工具打开 shots/sheet-<actor>-paper.png 看，按 GUIDE 第 7 节的标准至少改两轮，再做下一个。

第三步：做地点
故事文件 places 里列出的每个地点，做成 tools/paper/sets/<set>.mjs。地点需要的新元素放在 tools/paper/elements/farm.mjs（一个文件，元素名以 el- 开头，不要和已有元素重名；先看 tools/paper/elements/ 下已有的元素，能用就用）。
尺度提示：鸭子大约和别的角色一样高（570 单位）。养鸭场要有篱笆、鸭舍、水槽；芦苇沼泽的芦苇有 1200 单位高，可以当前景；结冰的湖要能看出冰面的裂纹和雪；春天的花园池塘水面要能当镜子用（留一块平静的水面给倒影）。
每做完一个地点：运行 node tools/setshot.mjs <set>，打开 shots/set-<set>-paper-1.jpg 看，至少改两轮。

第四步：交付
把交付说明写到 universe/reports/ugly-duckling.md：新建的文件、生成的图片路径、每个角色和地点你自己觉得还差在哪、需要公共文件加什么功能。

其他
- 你可以把角色和地点分给子任务并行做，但所有渲染命令必须排队，一次只跑一个。
- 遇到公共文件的问题不要自己改，写进交付说明。
- 不要调用任何图像或视频生成，不要下载图片，不要联网查资料：这些童话的情节在故事文件里已经写了。
- 全部做完再结束，不要中途停下来问问题。
