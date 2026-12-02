import Phaser from 'phaser';
import type { Vec2 } from '../core/grid';
import { CLASSES } from '../data/classes';
import { iconKindForClass, unitIconKey } from './unitArt';
import { BOARD_COLS, BOARD_ROWS, attackTargets, moveTiles, selectedUnit, type BattleState } from './state';

const COLOR = {
  boardLight: 0xf0e5ca,
  boardDark: 0xdfd2b2,
  gridLine: 0x9a8663,
  frameOuter: 0x2b2119,
  frameInner: 0xc9a558,
  move: 0x3d85c6,
  select: 0xe8b13a,
  target: 0xb5342c,
  player: 0x3d6b4a,
  enemy: 0xb5342c,
  hpBack: 0x1d1811,
  hpFill: 0x5cb471,
  hpLow: 0xd4503f,
  panelBg: 0x241d16,
  panelLine: 0x6b5638,
  gold: 0xc9a558,
} as const;

const FONT = 'system-ui, "Microsoft YaHei", sans-serif';

const TILE = 104;

/**
 * 战棋棋盘渲染层：只负责把 BattleState 画出来，不改状态。
 * 布局固定像素坐标，保证 1920×1080 逻辑分辨率下棋盘与右侧信息卡互不重叠。
 */
export class BattleView {
  private readonly grid: Phaser.GameObjects.Graphics;
  private readonly highlight: Phaser.GameObjects.Graphics;
  private readonly unitLayer: Phaser.GameObjects.Container;
  private readonly panel: Phaser.GameObjects.Graphics;
  private readonly ui: Phaser.GameObjects.Container;
  private readonly titleText: Phaser.GameObjects.Text;
  private readonly unitText: Phaser.GameObjects.Text;
  private readonly logText: Phaser.GameObjects.Text;
  private readonly rosterText: Phaser.GameObjects.Text;
  private readonly hintText: Phaser.GameObjects.Text;

  private tile = 0;
  private originX = 0;
  private originY = 0;
  private panelX = 0;
  private panelY = 0;
  private panelW = 0;
  private panelH = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly state: BattleState,
  ) {
    this.grid = scene.add.graphics().setDepth(0);
    this.highlight = scene.add.graphics().setDepth(1);
    this.unitLayer = scene.add.container(0, 0).setDepth(2);
    this.panel = scene.add.graphics().setDepth(3);
    this.ui = scene.add.container(0, 0).setDepth(4);

    this.titleText = scene.add
      .text(0, 0, '', { fontFamily: FONT, fontSize: '23px', color: '#c9a558' })
      .setOrigin(0, 0);
    this.unitText = scene.add
      .text(0, 0, '', { fontFamily: FONT, fontSize: '19px', color: '#e8dcc4', lineSpacing: 10 })
      .setOrigin(0, 0);
    this.logText = scene.add
      .text(0, 0, '', {
        fontFamily: FONT,
        fontSize: '17px',
        color: '#b9a98e',
        lineSpacing: 8,
        wordWrap: { width: 464 },
      })
      .setOrigin(0, 0);
    this.rosterText = scene.add
      .text(0, 0, '', {
        fontFamily: FONT,
        fontSize: '16px',
        color: '#cbbda4',
        lineSpacing: 6,
      })
      .setOrigin(0, 0);
    this.hintText = scene.add
      .text(0, 0, '', {
        fontFamily: FONT,
        fontSize: '15px',
        color: '#8d7f6a',
        lineSpacing: 6,
        wordWrap: { width: 464 },
      })
      .setOrigin(0, 0);

    this.ui.add([this.titleText, this.unitText, this.logText, this.rosterText, this.hintText]);
    this.hintText.setText('1–4 选将　空格 攻击\nEnter 结束回合　R 重新开始');
  }

  /** 固定格子尺寸与原点的布局，保证交互坐标稳定、棋盘在常见分辨率下完整可见。 */
  layout(_width: number, _height: number): void {
    this.tile = TILE;
    this.originX = 56;
    this.originY = 124;

    this.panelX = 1344;
    this.panelY = 124;
    this.panelW = 520;
    this.panelH = 700;

    this.titleText.setPosition(this.panelX + 28, this.panelY + 26);
    this.unitText.setPosition(this.panelX + 28, this.panelY + 90);
    this.logText.setPosition(this.panelX + 28, this.panelY + 266);
    this.rosterText.setPosition(this.panelX + 28, this.panelY + 400);
    this.hintText.setPosition(this.panelX + 28, this.panelY + this.panelH - 74);

    this.drawPanel();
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

  private drawPanel(): void {
    const { panelX: x, panelY: y, panelW: w, panelH: h } = this;
    this.panel.clear();
    this.panel.fillStyle(COLOR.panelBg, 0.97);
    this.panel.fillRoundedRect(x, y, w, h, 12);
    this.panel.lineStyle(2, COLOR.frameInner, 0.5);
    this.panel.strokeRoundedRect(x, y, w, h, 12);

    this.panel.lineStyle(1, COLOR.panelLine, 0.75);
    this.panel.lineBetween(x + 28, y + 66, x + w - 28, y + 66);
    this.panel.lineBetween(x + 28, y + 246, x + w - 28, y + 246);
    this.panel.lineBetween(x + 28, y + 382, x + w - 28, y + 382);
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
    this.grid.lineStyle(1, COLOR.gridLine, 0.35);
    for (let x = 0; x <= BOARD_COLS; x++) {
      const px = this.originX + x * t;
      this.grid.lineBetween(px, this.originY, px, this.originY + BOARD_ROWS * t);
    }
    for (let y = 0; y <= BOARD_ROWS; y++) {
      const py = this.originY + y * t;
      this.grid.lineBetween(this.originX, py, this.originX + BOARD_COLS * t, py);
    }

    const bw = BOARD_COLS * t;
    const bh = BOARD_ROWS * t;
    this.grid.lineStyle(8, COLOR.frameOuter, 1);
    this.grid.strokeRect(this.originX - 5, this.originY - 5, bw + 10, bh + 10);
    this.grid.lineStyle(2, COLOR.frameInner, 0.85);
    this.grid.strokeRect(this.originX - 1, this.originY - 1, bw + 2, bh + 2);
  }

  private drawHighlight(): void {
    this.highlight.clear();
    const t = this.tile;
    const unit = selectedUnit(this.state);
    if (!unit) return;

    for (const key of moveTiles(this.state).keys()) {
      const [x, y] = key.split(',').map(Number) as [number, number];
      const px = this.originX + x * t;
      const py = this.originY + y * t;
      this.highlight.fillStyle(COLOR.move, 0.26);
      this.highlight.fillRect(px, py, t, t);
      this.highlight.lineStyle(2, COLOR.move, 0.5);
      this.highlight.strokeRect(px + 1, py + 1, t - 2, t - 2);
    }

    for (const target of attackTargets(this.state)) {
      const px = this.originX + target.pos.x * t;
      const py = this.originY + target.pos.y * t;
      this.highlight.fillStyle(COLOR.target, 0.14);
      this.highlight.fillRect(px, py, t, t);
      this.highlight.lineStyle(3, COLOR.target, 0.95);
      this.highlight.strokeRect(px + 3, py + 3, t - 6, t - 6);
    }

    const sx = this.originX + unit.pos.x * t;
    const sy = this.originY + unit.pos.y * t;
    this.highlight.lineStyle(4, COLOR.select, 1);
    this.highlight.strokeRect(sx + 2, sy + 2, t - 4, t - 4);
  }

  private drawUnits(): void {
    this.unitLayer.removeAll(true);
    const t = this.tile;

    for (const unit of this.state.units) {
      if (unit.dead) continue;
      const c = this.tileCenter(unit.pos);
      const key = unitIconKey(iconKindForClass(unit.classId), unit.side);
      const dim = unit.acted ? 0.5 : 1;

      if (this.scene.textures.exists(key)) {
        const icon = this.scene.add
          .image(c.x, c.y + t * 0.05, key)
          .setDisplaySize(t * 0.78, t * 0.78)
          .setAlpha(dim);
        this.unitLayer.add(icon);
      } else {
        const fallback = this.scene.add
          .circle(c.x, c.y, t * 0.3, unit.side === 'player' ? COLOR.player : COLOR.enemy, 1)
          .setStrokeStyle(3, 0xffffff, 0.9)
          .setAlpha(dim);
        this.unitLayer.add(fallback);
      }

      const nameSize = Math.round(t * (unit.name.length >= 4 ? 0.125 : 0.15));
      const name = this.scene.add
        .text(c.x, c.y - t * 0.5, unit.name, {
          fontFamily: FONT,
          fontSize: `${nameSize}px`,
          color: unit.side === 'player' ? '#d6ebff' : '#ffe6b3',
          stroke: '#17120c',
          strokeThickness: 4,
        })
        .setOrigin(0.5, 0)
        .setAlpha(unit.acted ? 0.55 : 1);
      this.unitLayer.add(name);

      // 满血不画血条，避免每个单位脚下都拖一条亮绿横杠
      const ratio = unit.maxHp > 0 ? Math.max(0, unit.hp / unit.maxHp) : 0;
      if (ratio < 0.999) {
        const barW = t * 0.6;
        const barH = Math.max(4, Math.round(t * 0.045));
        const barY = c.y + t * 0.44;
        const back = this.scene.add.rectangle(c.x, barY, barW + 2, barH + 2, COLOR.hpBack, 0.9);
        const fill = this.scene.add
          .rectangle(c.x - barW / 2, barY, Math.max(1, barW * ratio), barH, ratio <= 0.35 ? COLOR.hpLow : COLOR.hpFill, 1)
          .setOrigin(0, 0.5)
          .setAlpha(unit.acted ? 0.6 : 1);
        this.unitLayer.add([back, fill]);
      }
    }
  }

  private updateInfo(): void {
    const unit = selectedUnit(this.state);
    const alive = this.state.units.filter((u) => !u.dead);
    const players = alive.filter((u) => u.side === 'player').length;
    const enemies = alive.filter((u) => u.side === 'enemy').length;

    this.titleText.setText(`第 ${this.state.round} 回合　我方 ${players} · 敌方 ${enemies}`);

    if (unit) {
      const cls = CLASSES[unit.classId]?.name ?? unit.classId;
      this.unitText.setText(
        [
          `${unit.name}（${cls}）`,
          `HP ${unit.hp} / ${unit.maxHp}`,
          `攻 ${unit.stats.str}　技 ${unit.stats.skill}　速 ${unit.stats.speed}`,
          `防 ${unit.stats.def}　移 ${unit.move}`,
        ].join('\n'),
      );
    } else {
      this.unitText.setText(['未选中单位', '', '点击己方武将', '查看移动范围'].join('\n'));
    }

    const lines: string[] = [this.state.message];
    const last = this.state.lastAttack;
    if (last) {
      const names = new Map(this.state.units.map((u) => [u.id, u.name]));
      lines.push('');
      lines.push(`${names.get(last.attackerId) ?? last.attackerId} → ${names.get(last.targetId) ?? last.targetId}`);
      lines.push(`伤害 ${last.damage}　命中 ${last.hitRate}%　必杀 ${last.critRate}%`);
    }
    this.logText.setText(lines.join('\n'));

    const roster: string[] = [];
    for (const side of ['player', 'enemy'] as const) {
      roster.push(side === 'player' ? '我方' : '敌方');
      for (const u of this.state.units.filter((x) => x.side === side)) {
        const cls = CLASSES[u.classId]?.name ?? u.classId;
        roster.push(`${u.name}　${cls}　${u.dead ? '阵亡' : `${u.hp}/${u.maxHp}`}`);
      }
    }
    this.rosterText.setText(roster.join('\n'));
  }

  dispose(): void {
    this.grid.destroy();
    this.highlight.destroy();
    this.unitLayer.destroy(true);
    this.panel.destroy();
    this.ui.destroy(true);
  }
}
