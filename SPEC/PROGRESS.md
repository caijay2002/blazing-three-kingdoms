# Craft 项目进度

- 工程：`blazing-three-kingdoms`
- 引擎：`js`（2D / Phaser）
- 上下文入口：`AGENTS.md`
- 设计文档：`docs/烈火三国_游戏设计文档.md`、`docs/烈火三国_技术选型与工具链.md`

## 当前状态

**M1 战斗场景渲染已完成并通过官方检查（gate passed，安全检查无问题）。**

### 已完成

- **M0 骨架**：工程创建、目录结构、git 仓库、GitHub 私有仓库。
- **战斗核心逻辑**（`src/game/core/`，不依赖 Phaser，可单测）：
  - `combat.ts` 武器三角（剑→斧→枪→剑闭环；谋略三角 火计→王道→妖术；弓独立）+ 伤害/命中/必杀公式
  - `grid.ts` 网格坐标与射程判定
  - `pathfind.ts` 地形加权移动范围（Dijkstra）
  - `turn.ts` 回合状态机
  - `support.ts` 支援加成 C/B/A/S
- **战斗状态层**（`src/game/battle/state.ts`）：单位、点击流程（选中/移动/攻击）、回合、快照。
- **渲染层**（`src/game/battle/view.ts`）：12×8 棋盘、单位圆标与血条、移动范围/选中/可攻击目标高亮、右侧信息面板。
- **场景**（`src/scenes/PlayScene.ts`）：接入状态与渲染、鼠标点击 + 键盘操作、预览探针 `__GAME_PROBE__`、结束回合/重开按钮。
- **测试**：29 项单测全部通过（combat 13 + pathfind 4 + state 12）；`npm run typecheck` 无错误；`npm run build` 成功。

### 操作方式

- 鼠标：点击己方武将 → 点蓝格移动 → 点红框敌人攻击
- 键盘：`1`–`4` 选中刘备/关羽/张飞/赵云，`Space` 攻击射程内敌人，`Enter` 结束回合，`R` 重新开始

### 关键文件

| 文件 | 职责 |
|---|---|
| `src/game/core/combat.ts` | 武器三角与伤害公式 |
| `src/game/core/pathfind.ts` | 移动范围计算 |
| `src/game/battle/state.ts` | 战斗状态与点击流程 |
| `src/game/battle/view.ts` | 棋盘渲染与高亮 |
| `src/scenes/PlayScene.ts` | 场景组装、输入、探针 |

## 已知问题 / 待办

- **画布坐标点击未校准**：`craft_game_check` 的点击坐标换算到 Phaser 指针后偏离（实测落点被钳到右下角）。当前验收改用键盘操作（`press`），鼠标点击在真实浏览器中正常，但自动化的坐标点击需要后续定位坐标系差异。
- 敌方 AI 尚未实现（`endPlayerTurn` 直接跳过敌方行动）。
- 攻击为一击结算，尚无"预览→确认"两段式交互。
- 未接入地形差异（全平地）、未接入支援/士气到战斗公式。
- 素材全部为程序绘制几何图形，尚无像素美术资源。

## 后续工作（M2）

1. 敌方 AI 行动与胜负判定完善
2. Tiled 地图接入与地形差异
3. 攻击确认弹窗（预览→确认）
4. 支援与士气接入 `previewCombat`
5. 校准画布坐标点击，恢复坐标型自动化验收

## 验收记录

- `craft_game_check`（preview）：gate passed，security passed，截图 4 张
- 验证数据：选中赵云 moveOptions=65；攻击伤害 11（赵云 16 攻 − 敌防 4 − 枪克剑劣势 1），敌方 HP 20→9；重开后状态归零
