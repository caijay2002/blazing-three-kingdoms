---
name: visual-qa
description: Craft WorkBuddy 项目专用；验收 2D / Phaser 游戏的真实输入、玩法闭环与截图；在交付预览或验证修复时使用。
---

# 2D / Phaser 游戏验收

读取当前工作流 context.workflow 的玩法观测和检查 schema。探针从真实渲染与玩法状态提供 engine、ready、frameCount 和 game；保留 Phaser POST_RENDER 与 PlayScene 状态。

设计能由实际输入触发的检查：进入/推进核心循环、达到结算条件、重开恢复初始状态。只断言业务实际产生的值，不通过测试代码直接修改分数或结算。

调用 craft_game_check 并轮询完成，使用 craft_game_review 查看实际截图。核实主要对象、UI、尺寸、遮挡、资源透明度与当前玩法。修改后重新检查受影响状态。

通过后 craft_game_deliver 自动启动独立预览并返回 URL 与 expires_at；核对 running 与 snapshot，打开实际链接核实后交付，说明一小时后到期。记录已验证与未覆盖项，不把静态构建或扫描无错误等同于可玩。
