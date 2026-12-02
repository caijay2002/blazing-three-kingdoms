# 烈火三国 · Blazing Three Kingdoms

> 以三国志为题材、《火焰之纹章：烈火之剑》为玩法骨架的 2D 战术角色扮演游戏（SRPG）。

在方格战场上，用三国名将的生死，回答一个火纹式的问题——当天命可以被斩断，你还愿意相信人吗？

## 玩法核心

- **武器三角**：剑克斧、斧克枪、枪克剑；谋略体系另有 火计 → 王道 → 妖术 的独立三角；弓不参与克制，对骑兵与飞行单位有特效
- **永久死亡**：武将战死永久退场，影响剧情、支援与结局
- **支援羁绊**：C / B / A 三级支援，义结关系可达 S 级
- **三线叙事**：孙坚线（教学）→ 刘备线（主线）→ 曹操线（二周目）→ 真结局

## 快速开始

```bash
npm install
npm run dev        # 本地开发服务器
npm run build      # 配置导出 + 类型检查 + 打包
npm test           # 运行逻辑单测
```

## 技术栈

| 组件 | 版本 |
|---|---|
| Phaser | 3.90.0 |
| TypeScript | 5.8.3（strict） |
| Vite | 7.3.5 |
| Node | ≥ 22.12 |

## 目录说明

```
src/
├── game/
│   ├── core/      # 纯逻辑层：不 import phaser，可被 Vitest 直接测试
│   │   ├── types.ts      共享类型
│   │   ├── combat.ts     武器三角 / 伤害 / 命中 / 必杀
│   │   ├── grid.ts       网格坐标与距离
│   │   ├── pathfind.ts   移动范围（地形加权）
│   │   ├── turn.ts       回合状态机
│   │   └── support.ts    支援加成
│   ├── data/      # 数值配置：武器、武将、职业
│   ├── render/    # 网格与单位绘制
│   └── ui/        # 面板、菜单、对话
├── scenes/        # Phaser 场景（模板提供）
├── display/       # 分辨率适配（模板提供）
├── main.ts        # 入口（模板提供）
└── platform.ts    # 平台桥接（模板提供）
```

> **架构原则**：`src/game/core/` 里的代码不得引入 Phaser，保证战斗计算可以脱离渲染独立测试。

## 不可修改的目录

以下由 Craft 平台托管，修改会导致预览与构建失败：

`runtime/`、`scripts/`、`vite.config.ts`、`game-runtime.json`、`game.config.json`、`unified_data_control_config.json`、`version/`

## 开发进度

- [x] M0 工程骨架与目录结构
- [x] 战斗核心逻辑（武器三角 / 伤害 / 移动 / 回合 / 支援）+ 单测
- [ ] M1 战斗场景渲染与点击交互
- [ ] M2 关卡地图与敌方 AI
- [ ] M3 孙坚线教学篇（1–3 关）

## 文档

- `docs/烈火三国_游戏设计文档.md` — 游戏设计文档（GDD）
- `docs/烈火三国_技术选型与工具链.md` — 技术选型与工具链规划

## 致谢与素材许可

素材来源与授权将逐条记录于 `CREDITS.md`。
