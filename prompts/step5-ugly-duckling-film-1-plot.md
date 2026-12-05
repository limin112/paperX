我们要一起把《丑小鸭》做成一支 90 秒左右的短片。你负责故事和剧本，我负责舞台、导演程序和审片。这一轮只做第一步：写出情节。先不要写剧本文件。

背景
- 项目在当前目录。这个故事的角色和地点已经由你的同伴做好了，交付说明在 universe/reports/ugly-duckling.md，规划在 universe/stories/ugly-duckling.json。
- 片子不是画出来的，是"导演程序"按一份剧本数据自动演出来的。它能做到的事情写在 src/play/director.js 开头的注释里，请先读。已经做完的例子是 universe/films/little-mermaid.mjs（《海的女儿》，六场 113 秒），成片的画面可以看 shots/lm-sheet.jpg 和 shots/lm2-sheet.jpg。
- 旁白是画面下方的字幕，同时会用语音念出来。没有角色对口型。

请你做的事
1. 读 universe/stories/ugly-duckling.json、src/play/director.js 的开头注释、universe/films/little-mermaid.mjs。
2. 看一遍你自己做的地点里有哪些站位：tools/paper/sets/farmyard.mjs、reed-marsh.mjs、old-hut.mjs、winter-lake.mjs、spring-garden.mjs 里的 marks。
3. 写一份情节，保存为 universe/films/ugly-duckling.plot.md，内容包括：
   - 一句话讲清这支片子（不是复述童话，是这支 90 秒的片子要让人记住什么）。
   - 分场：5 到 6 场，每场写明：地点 id、时长（秒）、出场角色、发生了什么（两三句）、这一场"看得见的变化"是什么、旁白（每句不超过 22 个字，每场 2 到 4 句）。
   - 开头 5 秒怎么抓人；结尾怎么回收开头出现过的东西。
4. 写完后自己当一次挑剔的观众，在文件末尾加一节"我自己挑的毛病"，列出最弱的三处，并直接把正文改掉。

要求
- 用安徒生原作的情节，但可以取舍。90 秒讲不完的就不讲。
- 丑小鸭不能只是一路挨欺负。至少有一次是他自己做了决定（原作里是他自己离开了养鸭场，春天时自己游向了天鹅）。
- 结尾"水里是一只天鹅"是全片最重要的一个画面，前面的每一场都要为它攒劲。
- 旁白像给孩子讲睡前故事，口语、短句，不要成语堆砌，不要说教。
- 只用库里已有的角色和地点。需要的动作如果导演程序不支持，就换一个它支持的，不要假设有新功能。
- 这一轮不要改任何代码文件，不要渲染。只新建 universe/films/ugly-duckling.plot.md。
