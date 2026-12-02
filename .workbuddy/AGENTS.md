# 2D / Phaser

本上下文用于当前 Craft 本地游戏，Phaser 版本由项目 package.json 固定。玩法、操作与素材方案以用户需求为准。

## 工作入口

本宿主正文位于项目 `.workbuddy/`。只读查看使用 `craft_game_info(name)`；制作前按本地 `recovery.md`（返回的 `context.recovery`）准备或复用当前 work，制作工具传入 work_id，结束后释放。
制作、探针、验收和预览使用本地 `workflow.md`（`context.workflow`）。prepare 同步后使用最新正文；同一会话、同一上下文绑定下已读正文无需重复加载。
以项目 `SPEC/PROGRESS.md`、相关源码及存在的 `.craft/user-rules.md` 恢复需求和进度；实际结果与交接按工作流记录。

## 按任务读取

- 模板入口与引擎契约：本地 `guide.md`（`context.engine.guide`）。
- 加载与预览接线：[生命周期](knowledge/Lifecycle.md)。
- 素材接入：[资源接线](knowledge/AssetWiring.md)、[地址规则](knowledge/AssetUrl.md)、[资源加载](knowledge/ResourceLoading.md)。配置与资源导出使用 export-config 技能。
- 容器布局与操作：[布局与输入](knowledge/Layout.md)。
- 上传草稿、公开发布或更新作品：[发布](knowledge/Publishing.md)。

领域 Skill 位于 `skills/`，按 `skills/index.json` 的 description 选择本次所需技能并读取 entrypoint。文档中的 `${CRAFT_CONTEXT_DIR}`、`${CRAFT_PROJECT_DIR}`、`${CRAFT_SKILL_DIR}` 是返回的上下文、工程与所选技能绝对路径；执行脚本时显式替换或传入。

## 可选平台能力

仅按用户本次需求或已有能力的相关维护选择 Skill，不在普通生成时预读或安装：

- 分辨率、横竖屏与安全区：[resolution-adaptation](skills/resolution-adaptation/SKILL.md)。
- 手机触屏、摇杆与输入适配：[mobile-adaptation](skills/mobile-adaptation/SKILL.md)。
- 移动端 QA 报告、具体机型故障或回归修复：[mobile-compat-qa](skills/mobile-compat-qa/SKILL.md)。
- 用户要求排行榜、排名、存档、保存进度、跨设备同步或多人联机时，默认使用 Craft 平台对应能力，并加载 [platform-services](skills/platform-services/SKILL.md)，只读取并安装本次所需模块。用户明确要求本地或离线方案时，按其要求实现。平台身份暂不可用时，如实显示状态，本地缓存或降级结果不能作为云功能验收通过。云存储、云排名应在发布后的 Craft 游戏中验证。
