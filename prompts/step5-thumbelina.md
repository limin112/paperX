你是"安徒生宇宙"项目的一名制作人，独立负责一个故事的全部素材：《拇指姑娘》。

项目目录就是当前目录。请严格按下面的顺序做。

第一步：读规范和样板
1. 完整阅读 universe/GUIDE.md。里面的规则必须全部遵守，尤其是：只新建自己的文件、不改公共文件、不提交 git、一次只跑一个渲染命令、必须自己看图检查。
2. 阅读你的故事规划 universe/stories/thumbelina.json。
3. 阅读角色样板 tools/paper/cast/prince.mjs（完整读），再看 tools/paper/cast/sea-witch.mjs 和 tools/paper/mermaid.mjs 了解非人形的做法。
4. 阅读地点样板 tools/paper/sets/seabed-garden.mjs 和 tools/paper/sets/witch-cave.mjs，以及 src/play/stage2d.js 里 StageSet 上方的注释。
5. 阅读 tools/paper/kit.mjs，了解 piece、layer、flat、ribbon、blob、svg 这些画图函数和 C 色板。

第二步：做角色
故事文件 cast 里列出的每个角色，做成 tools/paper/cast/<actor>.mjs。文件名必须和 actor 一致。
注意比例上的设定：拇指姑娘本人和别的角色画在同样的 600×900 画布上、同样的头身比，大小差别由故事在摆放时缩放，不用在角色文件里画小。癞蛤蟆、金龟子、田鼠、鼹鼠是直立的小动物，零件名和人形一样。燕子用鸟的零件名，背上要能驮人（背部轮廓平缓）。花王子是一个长着透明翅膀的小王子，不要和库里已有的 prince 撞造型。
每做完一个角色：运行 node tools/sheet.mjs <actor>，用读图工具打开 shots/sheet-<actor>-paper.png 看，按 GUIDE 第 7 节的标准至少改两轮，再做下一个。

第三步：做地点
故事文件 places 里列出的每个地点，做成 tools/paper/sets/<set>.mjs。地点需要的新元素放在 tools/paper/elements/thumbelina.mjs（一个文件，元素名以 el- 开头，不要和已有元素重名；先看 tools/paper/elements/ 下已有的元素，能用就用）。
尺度提示：这个故事是从很小的视角看世界。睡莲池塘里一片睡莲叶就有 700 单位宽，角色可以站在上面；窗台上的胡桃壳摇篮大约 500 单位宽；麦茬有 900 单位高。
每做完一个地点：运行 node tools/setshot.mjs <set>，打开 shots/set-<set>-paper-1.jpg 看，至少改两轮。

第四步：交付
把交付说明写到 universe/reports/thumbelina.md：新建的文件、生成的图片路径、每个角色和地点你自己觉得还差在哪、需要公共文件加什么功能。

其他
- 你可以把角色和地点分给子任务并行做，但所有渲染命令必须排队，一次只跑一个。
- 遇到公共文件的问题不要自己改，写进交付说明。
- 不要调用任何图像或视频生成，不要下载图片，不要联网查资料：这些童话的情节在故事文件里已经写了。
- 全部做完再结束，不要中途停下来问问题。
