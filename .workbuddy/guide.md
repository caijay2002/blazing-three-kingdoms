# 当前工程：2D / Phaser（engine=js）

使用当前工程模板；由 `context.engine.entrypoint` 导航资料，按本次改动定位源码与配置。

- `src/main.ts` 负责 Phaser 初始化、尺寸同步和预览桥；`src/scenes/LoadScene.ts` 预加载，`src/scenes/PlayScene.ts` 实现玩法；屏幕 UI 沿用 `src/screenUi.ts` 与 `src/display/`。可调参数位于 `configs/game.json`。
- 保留 `game-runtime.json`、Vite 插件和项目配置导出模块；普通玩法修改不升级 runtime，不重写完整性清单。
- 资源地址由 `configs/assets.json` 的 slot 提供，`slotUrl` 只取配置；按 `knowledge/AssetUrl.md` 用 `resolveAssetUrl` 与 CDN 配置解析，在 LoadScene 入队并由 PlayScene 实际消费。接线见 `knowledge/AssetWiring.md`。
- 图集 PNG、manifest JSON 与帧布局按 `knowledge/ResourceLoading.md` 加载；使用实际元数据，不凭地址猜依赖文件。
- 按 `context.workflow` 接入 `globalThis.__GAME_PROBE__.snapshot()`，`engine` 为 `js`，`game` 读取真实玩法状态。`frameCount` 随 Phaser `POST_RENDER` 递增；玩法 `ready` 须等必要资源成功、PlayScene 活跃且已真实渲染。预览桥的首帧就绪与玩法就绪区别见 `knowledge/Lifecycle.md`，保留原有预览生命周期。
