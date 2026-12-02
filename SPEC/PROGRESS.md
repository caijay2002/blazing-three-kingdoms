# Craft 项目进度

- 工程：`blazing-three-kingdoms`
- 引擎：`js`（2D / Phaser）
- 上下文入口：`AGENTS.md`
- 设计文档：`docs/烈火三国_游戏设计文档.md`、`docs/烈火三国_技术选型与工具链.md`

## 当前状态

**M1.5 兵种立绘与界面改造已完成并通过官方检查（gate passed，安全检查无问题）。**
**M1.6 立绘按《烈火之剑》战斗动画风格重做（v5），已通过检查。**

### 已完成

- **M0 骨架**：工程创建、目录结构、git 仓库、GitHub 私有仓库。- **战斗核心逻辑**（`src/game/core/`，不依赖 Phaser，可单测）：
  - `combat.ts` 武器三角（剑→斧→枪→剑闭环；谋略三角 火计→王道→妖术；弓独立）+ 伤害/命中/必杀公式
  - `grid.ts` 网格坐标与射程判定
  - `pathfind.ts` 地形加权移动范围（Dijkstra）
  - `turn.ts` 回合状态机
  - `support.ts` 支援加成 C/B/A/S
- **战斗状态层**（`src/game/battle/state.ts`）：单位（含 `classId` 兵种字段）、点击流程、回合、快照。
- **兵种图标**（`src/game/battle/unitArt.ts`）：程序化 SVG 生成 4 兵种 × 2 阵营，见下节。
- **渲染层**（`src/game/battle/view.ts`）：12×8 棋盘、兵种立绘、深色信息卡、高亮分层。
- **场景**（`src/scenes/PlayScene.ts`）：鼠标点击 + 键盘操作、预览探针 `__GAME_PROBE__`、结束回合/重开按钮。
- **测试**：29 项单测全部通过（combat 13 + pathfind 4 + state 12）；`typecheck` 与 `build` 无错。

### 兵种图标设计（unitArt.ts）

造型参考 GBA《火焰之纹章：烈火之剑》战斗动画的比例语言：约 3 头身、半侧身（左腿在前、肩线略斜）、
背后披风撑开剪影、武器夸张放大并压在躯干之上、粗深描边（先画宽黑线再叠细色芯）。

一套骨架、四种武器造型、按阵营换色，无外部图片依赖：

| 兵种 | 道具与头饰 | 适用职业（classId） |
|---|---|---|
| 剑客 `swordsman` | 束发髻 + 朱红发带，带尖长剑自腰侧斜指左下 | swordsman / swordmaster |
| 枪兵 `lancer` | 圆盔红缨，长枪自左下斜贯右上（压在躯干之上） | lancer / dragonLancer / rider / lightCavalry |
| 重兵 `heavy` | 宽檐盔 + 双肩甲，巨斧扛于右肩外侧 | heavy / tigerGuard |
| 弓手 `archer` | 软帽，左手持大弓、背上两支红羽箭 | archer / marksman |

配色：我方蓝甲 `#2f6fae` + **朱红披风 `#a8342a`** + 黑发；黄巾军土黄袍 `#b8842c` + 暗红头巾 `#8f3125` + 深褐斗篷 `#4e3a24`。
披风必须与甲胄形成对比色 —— 最初两者同为蓝色，远看糊成一团。

**三个关键技术点**：

1. **光栅尺寸**：`<svg width="160" height="160" viewBox="0 0 48 48">`。按 48×48 光栅化再 `setDisplaySize` 放大 1.8 倍会明显像素化。
2. **绘制层级**：横跨身体的武器必须画在躯干**之后**。长枪最初放在身后，被身体吃掉大半，几乎看不见。
3. **Phaser 3.90 的 `textures.addBase64(key, data)` 没有回调参数**，改用 `new Image()` + `onload` → `textures.addImage(key, image)`。

加载走 `LoadScene.loadUnitIcons()`：用 `new Image()` 载入 data URI，再 `textures.addImage()` 注册；
单张失败或 4 秒超时都不阻塞进入战斗，渲染层有圆圈兜底。

### 界面布局（1920×1080 逻辑分辨率）

- 棋盘：12×8 × 104px，起点 (56, 124)，垂直居中，深棕 8px 外框 + 金色 2px 内线
- 右侧信息卡：x=1344, y=124, 520×700，深棕底 + 金边，分四段（回合 / 选中单位 / 战斗记录 / 单位一览）
- 按钮：240×64，y 中心 892，与棋盘下缘对齐
- 格内垂直分配：名牌贴格子顶部（≥4 字自动缩到 13px）→ 图标 0.78 → 血条（**满血不绘制**，仅受伤后出现在 `c.y + 0.44t`）

### 操作方式

- 鼠标：点击己方武将 → 点蓝格移动 → 点红框敌人攻击
- 键盘：`1`–`4` 选中刘备/关羽/张飞/赵云，`Space` 攻击射程内敌人，`Enter` 结束回合，`R` 重新开始

### 关键文件

| 文件 | 职责 |
|---|---|
| `src/game/core/combat.ts` | 武器三角与伤害公式 |
| `src/game/core/pathfind.ts` | 移动范围计算 |
| `src/game/battle/unitArt.ts` | 兵种图标 SVG 生成与纹理清单 |
| `src/game/battle/state.ts` | 战斗状态与点击流程 |
| `src/game/battle/view.ts` | 棋盘渲染、高亮、信息卡 |
| `src/scenes/LoadScene.ts` | 图标纹理预载 |
| `src/scenes/PlayScene.ts` | 场景组装、输入、探针 |

## 已知问题 / 待办

- **画布坐标点击未校准**：`craft_game_check` 的点击坐标换算到 Phaser 指针后偏离（实测落点被钳到右下角）。当前验收改用键盘操作（`press`），鼠标点击在真实浏览器中正常。
- 敌方 AI 尚未实现（`endPlayerTurn` 直接跳过敌方行动）。
- 攻击为一击结算，尚无"预览→确认"两段式交互。
- 未接入地形差异（全平地）、未接入支援/士气到战斗公式。
- 其余 12 个职业（骑兵/谋士/医者/舞者）暂无专属造型，`iconKindForClass` 回退到剑客。
- 关羽与张飞同为重兵，地图上只能靠名牌区分。

## 后续工作（M2）

1. 敌方 AI 行动与胜负判定完善
2. Tiled 地图接入与地形差异
3. 攻击确认弹窗（预览→确认）
4. 支援与士气接入 `previewCombat`
5. 校准画布坐标点击，恢复坐标型自动化验收
6. 补齐骑兵/谋士/医者/舞者的专属造型

## 验收记录

- `craft_game_check`（preview，M1）：gate passed，security passed；选中赵云 moveOptions=65，攻击伤害 11（赵云 16 攻 − 敌防 4 − 枪克剑劣势 1），敌方 HP 20→9
- `craft_game_check`（preview，M1.5）：gate passed，security passed；四种兵种立绘正确渲染，右键信息卡四段内容完整，满血无血条、受伤后显示
- `craft_game_check`（preview，M1.6）：gate passed，security passed；四兵种按烈火之剑比例重做，枪兵长枪不再被躯干遮挡，我方朱红披风与蓝甲形成对比
