# 输入模块接线参考

仅在当前工程需要接入或修改随技能示例输入层时读取相关章节；已有有效输入层优先局部维护，不强制替换。示例配置按玩法裁剪。

## 一、三层职责

| 层 | 位置 | 职责 |
|---|---|---|
| ① 语义层 | `GameInput` 接口（`input-layer.ts` 导出） | 业务唯一入口。PC 与移动端在同一条代码路径上 |
| ② 映射层 | `src/input/input-config.json` | 每个语义 key 同时给出 `pc`（键盘 code / 鼠标键 token）与 `mobile`（控件描述） |
| ③ 控件层 | PC：`createKeyboard`；移动端：DOM 虚拟控件 | 只负责采集，不做语义解释 |

**每项必须同时有 `pc` 与 `mobile`** —— 缺一边等于该平台玩不了，且不会报错（见
[`references/input-config.md`](input-config.md)）。

`pc` 支持两类 token：键盘写**逐字的 `KeyboardEvent.code`**（`KeyJ` / `Space`），
鼠标键写 **`Mouse0`（左）/ `Mouse1`（中）/ `Mouse2`（右）**。键名写错不会报错、只会那个键
完全没反应，所以输入层启动时会对 `'A'` / `'UP'` / `'MOUSE_LEFT'` 这类旧写法打 warn。

## 二、平台判定：单点、缓存、可覆盖

`src/input/input-platform.ts` 是**唯一事实源**（范式代码见
[`assets/example/src/input/input-platform.ts`](../assets/example/src/input/input-platform.ts)）。
命名带 `input-` 前缀是为了与项目根已有的预览桥接 `src/platform.ts` 区分。判定链：

```
显式注入（overrideInputPlatform / 验收脚本）
  → globalThis.wx（微信小游戏）→ mobile
  → ?launchPlatform=pc|mobile → 参数值（**验收门禁走这条**）
  → 有触摸能力 且 (pointer: coarse) → mobile，否则 pc
```

- 首次调用判定并**缓存**：插拔鼠标、旋转设备都不重算。
- `#game` 上写 `data-platform="pc|mobile"`，业务 CSS 用 `#game[data-platform='mobile'] .xxx` 做**样式**分支。
- **只在构建期读**（建场景、装配 UI、决定要不要建虚拟控件）。禁止每帧读它做输入分支。
- **禁止业务自行判定平台**：会绕过 `?launchPlatform`，让移动端验收门禁失效，
  还会与运行时实际装配的控件不一致（典型症状：铺了移动端 HUD 但没有摇杆）。

第 4 级要求「触摸能力」与「`(pointer: coarse)`」同时成立：只看 `maxTouchPoints` 会把
触屏 Windows 笔记本判成 mobile（有触摸屏但用户在用键鼠）。

## 三、三类控件

| 控件 | 对应配置 | 形态 |
|---|---|---|
| 摇杆 | `axes.<name>.mobile` | 浮动摇杆，命中区为左侧 50% 宽、下方 65% 高，可视底盘跟随手指落点 |
| 动作按钮 | `actions.<name>.mobile` | 右下角圆形按钮，负坐标从右/下算起 |
| ↳ 切换型按钮 | `actions.<name>.mode: 'toggle'` | 同上，但**按一次翻转一次**（瞄准镜、静步）；`isDown()` 返回锁存态 |
| ↳ 拖拽控向按钮 | `actions.<name>.mobile.drag` | 同上，且**按住拖动的位移并入 look 通道**（按下即开火 + 拖拽控向） |
| ↳ 上下文交互按钮 | `actions.<name>.mobile.hidden` + `setActionButtonVisible()` | 同上，但**靠近目标才浮出**，文案可随目标切换（开门 / 拾取 / 对话） |
| 视角滑动区 | `looks.<name>.mobile` | 右半屏空白区，**无可视控件** |

尺寸与位置全部按**设计像素**给（见 resolution-adaptation skill），缩放由 `#ui-stage`
的 `transform: scale()` 承担。不同设备上的实际 CSS 尺寸随缩放变化，仍需检查可读性与触控可达性。

**选型看「谁在控制、控什么、多频繁」**：有玩家操控的角色 → 摇杆；**没有明显角色**
（观赏 / 场景探索 / 卡牌 / 休闲）→ 用**点击拖动 / 滑动**移动镜头与整体场景（走 `looks`，不要造假轴）；
只有离散、可枚举的玩法动作才做按钮；界面类操作（开始 / 暂停 / 设置）不做虚拟控件。

**布局看「拇指够不够得到」**：横屏双手拇指 → 左下放移动类、右下放高频操作类；高频操作靠近
拇指自然落点，越靠近屏幕上沿使用频率越低。这条原则用于避开宿主遮挡后的可用区域。

接线前读取 `${CRAFT_CONTEXT_DIR}/skills/resolution-adaptation/references/device-safe-area.md`。竖屏避开顶部整带。横屏用左上、右上遮挡矩形逐项检查按钮的完整热区及 HUD 的完整信息范围，仅调整相交项；顶部中间仍可放 HUD 或低频按钮。摇杆和视角滑动保留原起手区域，只排除落入遮挡矩形的起点，禁止为了避开角落而整体下移或缩窄热区。

**移动端所有交互控件完成全部缩放后，可见控件区域与有效热区的宽、高均不得小于 40 CSS px；圆形控件直径不得小于 40 CSS px。** 内部图标可小于控件区域；高频操作按需加大。范围包含玩法动作、开始、暂停、设置、关闭、重开和开关，不因采用 DOM 或 Canvas 而豁免。按钮仍须完整位于 safe frame 内。
完整选型与布局经验见 [`references/input-config.md`](input-config.md) 的「控件选型与布局」。

**上下文交互**（PC 按 `E`、移动端靠近才浮出按钮）**写配置 + 两行调用即可**：
按钮配 `"hidden": true` 作为初始态，每帧 `setActionButtonVisible('interact', !!target)` 驱动显隐、
`setActionLabel('interact', target.verb)` 切文案。两个 setter **只管移动端 UI，不屏蔽 PC 键位** ——
业务照常写 `if (target && input.wasPressed('interact'))`，这条判断两端共用，不是平台分支。
**不要自己去改 `.touch-btn` 的 DOM**：隐藏时必须同步清掉按钮上残留的触点，
否则 `display: none` 不保证释放指针捕获，`isDown()` 会永久为真。
不需要新增 `tap` 语义 —— `wasPressed()` 本来就是按下沿。
字段与完整语义见 [`references/input-config.md`](input-config.md)「上下文交互按钮」。

## 四、触点仲裁：button > joystick > look

`down` 阶段按 **button → joystick → look** 依次尝试，命中即消费；该指针自此归属唯一控件，
后续 `move` 只发给它（`setPointerCapture` 保证）。

范式代码靠 **DOM 命中测试**天然实现这条仲裁，不需要手写仲裁表：

1. `.touch-look-zone` 先插入、`.touch-btn` 后插入 → 同 z-index 下**后插入者优先命中**，
   落在按钮上的触点根本到不了滑动区；
2. 摇杆区（左下区域）与滑动区（右半屏）互不重叠；
3. 容器 `pointer-events: none`，只有可操作元素是 `auto`，所以控件不会挡住场景的指针事件。

由此得到两条可以直接依赖的性质：

- 落在动作按钮上的触点**不会**驱动视角 —— 无需给 look 配排除区；
- 拖摇杆时手指划过按钮**不会**误触发按钮。

**改动这三层 DOM 顺序或 `pointer-events` 就会破坏仲裁**，见
[`assets/example/src/ui/touch-controls.css`](../assets/example/src/ui/touch-controls.css) 顶部注释。

同一个仲裁规则也约束业务 HUD：控件树挂在 hud 层，业务交互元素若也放进 hud 层且**早于**输入层创建，
就会被摇杆/滑动区抢走触点（按了没反应）。两种正确做法任选：

- 业务 HUD 的交互元素在输入层之后创建，或放进更高层段（`panel` / `modal`）；
- 模态面板用 scrim（`scrim` / `modal` 层，层级高于 hud）盖住控件 —— 覆盖是全屏的，
  控件自然收不到触点。

制作或修改 HUD、面板与控件布局时，读 `${CRAFT_CONTEXT_DIR}/skills/resolution-adaptation/references/game-ui-occlusion.md`；视觉遮挡与实际输入分别核对，DOM 遮罩不代表键盘或世界点选已被禁用。

## 五、look 通道（FPS/TPS 必读）

只在玩家需要主动控制镜头时声明 `looks`，其它品类**整段不写**。

- **消费型**：`lookDelta()` 读一次即清零，**每帧只能读一次**。多个系统（相机、武器摆动、
  准星）都要用时，在帧开头读一次存成局部变量往下传，不要各调各的 —— 第二个调用者永远拿到 0。
- **不要为视角伪造轴**：塞进轴会被归一化到 `[-1,1]`，丢掉量纲，快慢拖动转速一样。
- **不要与全屏的相机拖拽逻辑并存**（`OrbitControls` 之类）：两者都监听指针，会双重响应
  （拖摇杆/摇滑动区时镜头也跟着转）。二选一。
- 「按下即开火 + 拖拽控向」**写配置即可**：给该按钮加 `mobile.drag`
  （`{ "look": "look", "sensitivity": 0.6 }`），范式代码把拖拽量并进同一通道，
  业务侧仍然只读一个 `lookDelta()`，**不需要自己接 pointermove、也不需要调 `feedLookDelta`**。
  `feedLookDelta(dx, dy)` 留给配置表达不了的来源（陀螺仪、剧情镜头、后坐力抖动）。
  已内置：按住拖出按钮外 `isDown` 不掉、滑动区有专职手指时自动让位、`invertY` 两路一致。
  字段与取值见 [`references/input-config.md`](input-config.md)「`drag`」。
- 「切换型」动作（瞄准镜开关）写 `"mode": "toggle"`，`isDown()` 直接返回锁存态，
  `wasPressed()` / `wasReleased()` 变成「锁存开 / 关」的那一帧。
  **不要自己存 boolean 翻转** —— 那会漏掉 `setControlsVisible` 的复位语义，
  还会在 PC 与移动端各写一套。强制退出（死亡 / 换弹）用 `setToggle(action, false)`。
- PC 端 look 有**三条驱动路径**，输入层全部覆盖，业务不需要分支：
  **指针锁定态**（业务调过 `requestPointerLock()`，用 `movementX/Y`）、
  **悬停转向**（`requireButton: null`，不按键移动即转向）、
  **拖拽转向**（`requireButton: 0 | 2`，默认 2 = 右键）。
  **业务可以自由决定是否 `requestPointerLock()`**，锁定与否输入层都能出位移、量纲一致。
  但**不要自己接 `mousemove` 读 `movementX` 再喂给相机** —— 那会和 look 通道双份注入。
- **右键不要同时给 look 和某个 action**：`requireButton: 2` 与 `"pc": ["Mouse2"]` 并存时，
  一次右键按下会同时转向与触发该动作。FPS 的正确配法（左键开火 + 右键瞄准 + 自由转向）见
  [`references/input-config.md`](input-config.md)「右键冲突」。

## 六、极性：在输入边界统一一次

轴的极性统一为**右正 X、下正 Y**，键盘与摇杆一致：

| 输入 | 语义 |
|---|---|
| `KeyD` / `ArrowRight`（positive） | `horizontal() > 0` |
| `KeyW` / `ArrowUp`（**negative**） | `vertical() < 0` |
| 摇杆向右 | `horizontal() > 0` |
| 摇杆向下 | `vertical() > 0`（与键盘 S 同号） |

**不要为移动端单独取反**。屏幕方向 → 世界方向的转换与相机朝向有关（相机朝 +Z 时
直接当世界方向会双轴同时镜像），在**消费侧**用相机基向量统一推导一次即可。
各消费者自己翻符号是这类 bug 的常见根源。

## 七、落盘清单

1. `src/input/input-platform.ts` —— 平台单点判定 + `data-platform`
2. `src/input/look-pad.ts` —— 视角通道（消费型位移）
3. `src/input/input-primitives.ts` —— 键盘、虚拟摇杆与动作边沿原语
4. `src/input/input-layer.ts` —— 统一输入层（含移动端控件构建与仲裁）
5. `src/input/input-config.json` —— 键位与控件映射
6. `src/ui/touch-controls.css` —— 控件样式（在 `src/style.css` 里导入）
7. `src/main.ts` 接线（见下）

## 八、接线（Phaser）

```ts
// src/main.ts —— 建一次，挂到 registry 供 Scene 取用
const input = createInputLayer({ container, ui, canvas: game.canvas });
game.registry.set('input', input);

// src/scenes/PlayScene.ts
import type { GameInput } from '../input/input-layer';

export class PlayScene extends Phaser.Scene {
  /** 注意命名：Phaser 的 `this.input` 是它自己的输入插件，这里必须换个字段名 */
  private gameInput!: GameInput;

  create(): void {
    this.gameInput = this.registry.get('input') as GameInput;
  }

  update(_time: number, delta: number): void {
    const input = this.gameInput;
    input.sample();                          // ① 所有消费者之前
    const moveX = input.horizontal('move');
    const moveY = input.vertical('move');
    const look = input.lookDelta();          // 消费型：本帧只读一次
    if (input.wasPressed('jump')) this.jump();
    this.world.update(moveX, moveY, look, delta / 1000);
    input.endFrame();                        // ② 所有消费者之后
  }
}

// 打开模态面板 / 暂停 / 切场景时
input.setControlsVisible(false);
```

- `sample()` 必须在所有消费者之前；`endFrame()` 在所有消费者之后
  （只有直读 `keyboard.wasPressed` 时才非调不可，但保持这个顺序不会有副作用）。
- **不要用 `this.input`（Phaser 输入插件）处理同一批玩法动作** —— 那是另一条通路，会双重触发。
  Phaser 指针只保留给世界内点选 / 拖拽世界物体，且要确认触点没被虚拟控件消费（见「四、触点仲裁」）。
- 打开面板 / 暂停 / `this.scene.start()` 时都要 `setControlsVisible(false)`：
  DOM 面板本来就盖在控件之上，但显式关掉才能复位触点与按键，
  并且 Phaser 暂停后不再调用 `update()`，虚拟控件却仍然可见可点 —— 不关会出现
  「暂停了还能按按钮，恢复后角色自己在走」。
- `input.platform` 只用于构建期决定要不要建移动端专属 HUD，**不要在 `update` 里分支**。

## 九、红线

- 禁止业务自判平台、禁止每帧读平台。
- 禁止在玩法逻辑里写平台分支；功能差异靠语义接口抹平，纯样式差异靠 `data-platform` + CSS。
- **禁止用 `this.input`（Phaser 输入插件）处理同一批玩法动作**：DOM 控件与 Phaser 指针是两条通路，
  同时接同一动作会双重触发（表现为"跳一下变两下"）。
- 禁止把玩法动作按钮做成 UI 面板按钮（`createButton` 那套，本工程是 Phaser 场景内按钮或 DOM UI 按钮）：
  玩法按钮必须参与触点仲裁，属于输入层；界面按钮属于 UI 层。两层不要互相接线。
- 禁止在暂停 / 切场景 / 打开面板时不关虚拟控件（Phaser 停更新了，控件还活着）。
- 禁止可见文字小于 24 设计像素；移动端交互控件须满足上文缩放后尺寸要求，不能仅凭设计半径达标。
- 禁止把移动端控件配置放进 `configs/`（会污染玩家的参数面板）。
- **同一形态下，所有控件对 `pointerType` / 鼠标键的接收门槛必须一致。** 两种典型翻车：
  ① 底盘另接 `pointerdown` 会绕过单触点锁定；必须由 `createJoystick.onStart` 统一定位，
  用 zone 的矩形换算局部坐标，第二根手指不能改变底盘与原点；
  ② 移动端各控件门槛不齐 —— 摇杆认鼠标左键、动作按钮不筛 pointerType，
  若 look 区写成 `pointerTypes: ['touch', 'pen']`，桌面用 `?launchPlatform=mobile` 验收时
  就「摇杆能推、按钮能按，唯独视角拖不动」，极易被误判成 look 区没实现。
  **移动端控件一律按 `['touch', 'pen', 'mouse']` + 鼠标只认左键来配。**
  这类劈叉不报错，只表现为一半功能正常。
- **禁止用 `??` 给「可以显式写 null」的配置项兜默认值。** `??` 对 `null` 和 `undefined` 都生效，
  会把「显式关闭」当成「没填」。典型是 `looks.*.pc.requireButton`：
  `null` 语义是「不限制，移动鼠标即转向」（FPS 在 PC 上的标准操作），
  写成 `?? 2` 会强制成右键，表现为「视角转不动」且配置看起来完全正确。
  要默认值就显式判 `=== undefined`，并把它收进一个具名函数，
  让所有读取点（包括 contextmenu 抑制这类联动判断）共用同一个出口。
- 需要独占拖动的游戏控件保留 `touch-action: none`；浏览器手势范围见 `references/input-config.md`，不扩大到正常页面、说明列表、表单或可滚动区域。
- 禁止为鼠标键伪造键盘名（`'MOUSE_LEFT'` 之类），也禁止业务自己另接一套 `pointerdown` 做开火：
  写 `"pc": ["Mouse0"]` 即可，输入层已处理移出画布松手、失焦清空与右键菜单抑制。
- **禁止业务直接操作 `.touch-btn` 的 DOM**（改 `style.display` / `textContent` / class）：
  显隐走 `setActionButtonVisible`、文案走 `setActionLabel`。自己改 DOM 会漏掉隐藏时的触点清理 ——
  手指按着时被隐藏，`isDown()` 永久为真（症状：按钮没了却一直在触发）。

## 十、验收

用 `?launchPlatform=mobile` 强制移动端，逐条过
[`references/verification.md`](verification.md) 的清单（含症状 → 根因表）。

## 文件索引

| 文件 | 内容 |
|---|---|
| [`assets/example/src/input/input-platform.ts`](../assets/example/src/input/input-platform.ts) | 平台判定唯一事实源 |
| [`assets/example/src/input/look-pad.ts`](../assets/example/src/input/look-pad.ts) | 视角通道（消费型位移、死区、`feedDelta`） |
| [`assets/example/src/input/input-primitives.ts`](../assets/example/src/input/input-primitives.ts) | `createKeyboard` / `createJoystick` / `createActionInput` 采集原语 |
| [`assets/example/src/input/input-layer.ts`](../assets/example/src/input/input-layer.ts) | 统一输入层 + 移动端控件 + DOM 命中仲裁 |
| [`assets/example/src/input/input-config.json`](../assets/example/src/input/input-config.json) | 映射配置示例（含双端与 look） |
| [`assets/example/src/ui/touch-controls.css`](../assets/example/src/ui/touch-controls.css) | 控件样式与三层 DOM 结构约定 |
| [`references/input-config.md`](input-config.md) | 配置结构、键位名、尺寸与布局约束、品类建议 |
| [`references/verification.md`](verification.md) | 移动端验收清单、症状 → 根因、反模式 |
