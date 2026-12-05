# 《拇指姑娘》素材交付

## 新建文件

- 角色：`tools/paper/cast/thumbelina.mjs`、`toad.mjs`、`beetle.mjs`、`field-mouse.mjs`、`mole.mjs`、`swallow.mjs`、`flower-prince.mjs`
- 地点：`tools/paper/sets/walnut-windowsill.mjs`、`lily-pond.mjs`、`autumn-field.mjs`、`mole-tunnel.mjs`、`flower-kingdom.mjs`
- 元素：`tools/paper/elements/thumbelina.mjs`（35 个 `el-thumb-*` 元素）
- 本说明：`universe/reports/thumbelina.md`

未修改公共文件，未提交 git；所有渲染命令均串行执行。

## 生成图片

- 角色彩纸：`shots/sheet-<actor>-paper.png`
- 角色水彩：`shots/sheet-<actor>-watercolor.png`
- `<actor>` 为 `thumbelina`、`toad`、`beetle`、`field-mouse`、`mole`、`swallow`、`flower-prince`
- 地点彩纸：`shots/set-<set>-paper-0.jpg`、`-1.jpg`、`-2.jpg`
- 地点水彩：`shots/set-<set>-watercolor-0.jpg`、`-1.jpg`、`-2.jpg`
- `<set>` 为 `walnut-windowsill`、`lily-pond`、`autumn-field`、`mole-tunnel`、`flower-kingdom`
- 元素总览：`shots/elements-thumbelina-paper.png`

所有角色和地点均实际打开彩纸图片检查并迭代至少两轮；最后逐个打开了水彩图片。另检查了睡莲池塘和花之国的 `--zoom 1` 局部，随后恢复了完整地点截图。

## 自评与不足

| 素材 | 还差在哪 |
|---|---|
| 拇指姑娘 | 双辫和花瓣领缩小后细节会变弱；鞋口仍有一点纸片叠边感。 |
| 癞蛤蟆妈妈 | 四肢关节圆片略像玩具；身体可以再圆一些。 |
| 金龟子 | 翅鞘与龟甲略有相似感；触角是固定形状，不能独立摆动。 |
| 田鼠婆婆 | 手臂偏细；披肩织纹较简单。 |
| 鼹鼠先生 | 眼镜、鼻子、嘴在很小尺寸下略拥挤；挖掘爪不能独立开合。 |
| 燕子 | 收翅时翅膀仍偏短；鸟嘴是固定形状，没有嘴型表情。 |
| 花王子 | 透明翅膜在彩纸下清晰，水彩下略灰；花冠花朵较多，极小时会稍密。 |
| 胡桃壳窗台 | 窗台正面占画面较多；胡桃壳远看仍有点像小篮子。 |
| 睡莲池塘 | 远岸横向色带稍明显；故事里的小鱼在全景中很小。 |
| 秋日麦茬地 | 中央收割小径留白较多；飘叶在暖色背景上不够醒目。 |
| 鼹鼠地道 | 土层色带比拱顶更抢眼；燕巢已露出，但入口拱形还可以更强。 |
| 南方花之国 | 前景叶仍偏强势；主花与右侧花重复使用同一花瓣组合。 |

## 需要公共文件支持

1. `StageSet` 目前只支持 `sway / bob / drift / pulse`，不支持 `rise`。本素材已改用 `bob` 实现花粉浮动；若要做真正的上升粒子，建议增加 `rise`。
2. `setshot.mjs` 希望增加可选的角色比例站位预览（例如 `--marks` 或 `--actor thumbelina`），方便检查 570 单位角色与元素、marks 的实际关系。
3. 透明翅膜在 paper 与 watercolor 下的透明度表现不一致，后续可由公共 style 层统一透明纸片的处理方式。
