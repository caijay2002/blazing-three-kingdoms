import Phaser from 'phaser';
import type { Vec2 } from '../core/grid';
import { BOARD_COLS, BOARD_ROWS, attackTargets, moveTiles, selectedUnit, type BattleState } from './state';

const COLOR = {
  boardLight: 0xe9e2d3,
  boardDark: 0xd6cbb4,
  gridLine: 0x9c8f78,
  move: 0x2f5d8a,
  select: 0xf0c040,
  target: 0xb5342c,
  player: 0x3d6b4a,
  enemy: 0xb5342c,
  hpBack: 0x2a2a2a,
  hpFill: 0x64c07a,
} as const;

const FONT = 'system-ui, "Microsoft YaHei", sans-serif';

/**
 * 战棋棋盘渲染层：只负责把 BattleState 画出来，不改状态。
 * 与 core 逻辑严格分离，便于替换美术与单测逻辑。
 */
export class BattleView {
  private readonly grid: Phaser.GameObjects.Graphics;
  private readonly highlight: Phaser.GameObjects.Graphics;
  private readonly unitLayer: Phaser.GameObjects.Container;
  private readonly info: Phaser.GameObjects.Text;
  private tile = 0;
  private originX = 0;
  private originY = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly state: BattleState,
  ) {
    this.grid = scene.add.graphics().setDepth(0);
    this.highlight = scene.add.graphics().setDepth(1);
    this.unitLayer = scene.add.container(0, 0).setDepth(2);
    this.info = scene.add
      .text(0, 0, '', {
        fontFamily: FONT,
        fontSize: '20px',
        color: '#2a2620',
        backgroundColor: 'rgba(255,255,255,0.82)',
        padding: { x: 12, y: 8 },
        wordWrap: { width: 460 },
      })
      .setDepth(5);
  }

  /** 固定格子尺寸与原点的布局，保证交互坐标稳定、棋盘在常见分辨率下完整可见。 */
  layout(_width: number, _height: number): void {
    this.tile = 96;
    this.originX = 80;
    this.originY = 96;
    this.info.setPosition(1250, 120);
    this.info.setWordWrapWidth(460);
    this.render();
  }

  /** 画布坐标 → 格子坐标；落在棋盘外返回 null。 */
  tileAt(worldX: number, worldY: number): Vec2 | null {
    if (this.tile <= 0) return null;
    const x = Math.floor((worldX - this.originX) / this.tile);
    const y = Math.floor((worldY - this.originY) / this.tile);
    if (x < 0 || y < 0 || x >= BOARD_COLS || y >= BOARD_ROWS) return null;
    return { x, y };
  }

  /** 格子中心的世界坐标，供动画与测试使用。 */
  tileCenter(pos: Vec2): Vec2 {
    return {
      x: this.originX + pos.x * this.tile + this.tile / 2,
      y: this.originY + pos.y * this.tile + this.tile / 2,
    };
  }

  render(): void {
    this.drawGrid();
    this.drawHighlight();
    this.drawUnits();
    this.updateInfo();
  }

  private drawGrid(): void {
    this.grid.clear();
    const t = this.tile;
    for (let y = 0; y < BOARD_ROWS; y++) {
      for (let x = 0; x < BOARD_COLS; x++) {
        this.grid.fillStyle((x + y) % 2 === 0 ? COLOR.boardLight : COLOR.boardDark, 1);
        this.grid.fillRect(this.originX + x * t, this.originY + y * t, t, t);
      }
    }
    this.grid.lineStyle(1.5, COLOR.gridLine, 0.55);
    for (let x = 0; x <= BOARD_COLS; x++) {
      const px = this.originX + x * t;
      this.grid.lineBetween(px, this.originY, px, this.originY + BOARD_ROWS * t);
    }
    for (let y = 0; y <= BOARD_ROWS; y++) {
      const py = this.originY + y * t;
      this.grid.lineBetween(this.originX, py, this.originX + BOARD_COLS * t, py);
    }
  }

  private drawHighlight(): void {
    this.highlight.clear();
    const t = this.tile;
    const unit = selectedUnit(this.state);

    if (unit) {
      for (const key of moveTiles(this.state).keys()) {
        const [x, y] = key.split(',').map(Number) as [number, number];
        this.highlight.fillStyle(COLOR.move, 0.22);
        this.highlight.fillRect(this.originX + x * t, this.originY + y * t, t, t);
      }
      this.highlight.lineStyle(3, COLOR.select, 1);
      this.highlight.strokeRect(this.originX + unit.pos.x * t + 2, this.originY + unit.pos.y * t + 2, t - 4, t - 4);

      for (const target of attackTargets(this.state)) {
        this.highlight.lineStyle(3, COLOR.target, 0.95);
        this.highlight.strokeRect(
          this.originX + target.pos.x * t + 3,
          this.originY + target.pos.y * t + 3,
          t - 6,
          t - 6,
        );
      }
    }
  }

  private drawUnits(): void {
    this.unitLayer.removeAll(true);
    const t = this.tile;
    for (const unit of this.state.units) {
      if (unit.dead) continue;
      const c = this.tileCenter(unit.pos);
      const r = t * 0.34;
      const color = unit.side === 'player' ? COLOR.player : COLOR.enemy;

      const body = this.scene.add.circle(c.x, c.y - t * 0.06, r, color, 1).setStrokeStyle(3, 0xffffff, 0.9);
      if (unit.acted) body.setAlpha(0.55);

      const label = this.scene.add
        .text(c.x, c.y - t * 0.06, unit.name.slice(0, 1), {
          fontFamily: FONT,
          fontSize: `${Math.floor(t * 0.34)}px`,
          color: '#ffffff',
          fontStyle: 'bold',
        })
        .setOrigin(0.5);

      const barW = t * 0.66;
      const barH = Math.max(4, t * 0.07);
      const barY = c.y + t * 0.3;
      const back = this.scene.add.rectangle(c.x, barY, barW, barH, COLOR.hpBack, 0.85);
      const ratio = unit.maxHp > 0 ? unit.hp / unit.maxHp : 0;
      const fill = this.scene.add
        .rectangle(c.x - barW / 2, barY, Math.max(1, barW * ratio), barH, COLOR.hpFill, 1)
        .setOrigin(0, 0.5);

      this.unitLayer.add([body, label, back, fill]);
    }
  }

  private updateInfo(): void {
    const unit = selectedUnit(this.state);
    const names = new Map(this.state.units.map((u) => [u.id, u.name]));
    const alive = this.state.units.filter((u) => !u.dead);
    const lines: string[] = [this.state.message];
    lines.push(
      `回合 ${this.state.round} · 我方 ${alive.filter((u) => u.side === 'player').length} · 敌方 ${alive.filter((u) => u.side === 'enemy').length}`,
    );
    if (unit) lines.push(`${unit.name}  HP ${unit.hp}/${unit.maxHp} · 移动 ${unit.move}`);
    const last = this.state.lastAttack;
    if (last) {
      lines.push(
        `上一击：${names.get(last.attackerId) ?? last.attackerId} → ${names.get(last.targetId) ?? last.targetId}`,
      );
      lines.push(`伤害 ${last.damage} · 命中 ${last.hitRate}% · 必杀 ${last.critRate}%`);
    }
    this.info.setText(lines.join('\n'));
  }

  dispose(): void {
    this.grid.destroy();
    this.highlight.destroy();
    this.unitLayer.destroy(true);
    this.info.destroy();
  }
}
