# Phaser 素材使用

从 configs/assets.json 取 slot 地址，按 [地址规则](AssetUrl.md) 解析后在 LoadScene 中入队。图片用 this.load.image，音频用 this.load.audio。PlayScene 实际通过 texture key 创建对象或播放音频，重开时复用已经加载的资源。

图集使用实际资源的 sheetPath、rows、cols、frameCount、loop；配置保留图集 PNG 原始 Path。加载后按真实图像和布局计算帧尺寸，不能将整张图集作为单帧。

使用 manifest JSON 的序列帧保留清单原始 URL，读取真实清单和帧布局后加载对应图集。模板 sheetUrl helper 仅适用于已经核实清单与同名 PNG 的契约，不能对任意 JSON 地址猜测图片。检查动画帧范围、透明边缘与碰撞体。

有多个依赖时，必要资源全部就绪后才进入实际玩法 ready。一次失败不能通过伪造纹理键略过。
