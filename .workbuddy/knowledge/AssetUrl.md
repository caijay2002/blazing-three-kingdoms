# 资源地址

资源地址保存在对应配置 slot 中，保留已有资源的原始 URL 或相对 Path。核对实际消费字段，不把资源标识符当作可加载地址。

运行时从配置读取值，使用项目 runtime/lightgame/1.1.0/tools/assets.mjs 的 resolveAssetUrl(path, { cdnBaseUrl }) 解析相对资源；cdnBaseUrl 取 game-runtime.json 的 cdnBase。保留 HTTP、data 或 blob 地址的语义，不能把远端资源路径当成本机文件路径。

配置导出可能将同一官方地址的百分号编码解回原字符，并规范资源路径。保留导出器的结果，不能为迎合旧文本重新写回等价但冲突的路径。

用户提供的本地素材可作为项目资源使用；远端素材保留其有效地址，不为远端资源另造本地副本。验证资源真实加载、用途匹配、跨域与浏览器可用性。
