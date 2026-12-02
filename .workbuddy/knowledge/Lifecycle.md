# Phaser 加载与预览生命周期

模板在 main.ts 注册 PlayScene，启动 LoadScene，并将 connectPreview 挂到 Phaser canvas。保留 POST_RENDER 中的 afterRender 和销毁时的 dispose。

LoadScene 先显示可绘制的加载层，再按 configs/assets.json 的实际资源入队。图片使用 Phaser Loader image，音频用 audio，图集用 spritesheet 并提供真实帧尺寸。必要资源成功后进入 PlayScene；失败时报告具体资源，避免永久等待或将失败资源判定为可用。

预览桥 markReady 表示预览可展示首帧，可能仍处于加载画面。玩法验收探针的 ready 则必须等必要资源已加载、PlayScene 活跃并完成实际渲染；两者不能混为同一时刻。

场景切换或重开应注销旧计时器和事件、重置玩法状态，复用可复用的纹理。不能在每帧重复注册输入或加载素材。尺寸变化按模板 ResizeObserver 更新 Phaser 和 UI。

调用具体 Runtime API 前，读项目 runtime/lightgame/1.1.0/platform/platform.d.mts；资源工具读同版 tools/assets.d.mts。仅定位实现问题时再读对应 .mjs。
