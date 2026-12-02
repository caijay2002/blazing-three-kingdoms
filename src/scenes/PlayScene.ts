import Phaser from 'phaser';
import gameConfig from '../../configs/game.json';
import { mountScreenUi, type ScreenUi } from '../screenUi';
import { BattleView } from '../game/battle/view';
import {
  attackTargets,
  battleSnapshot,
  clickTile,
  createBattle,
  endPlayerTurn,
  findUnit,
  remainingEnemies,
  type BattleState,
} from '../game/battle/state';

const FONT = 'system-ui, "Microsoft YaHei", sans-serif';

type PointerDebug = {
  x: number;
  y: number;
  tile: { x: number; y: number } | null;
  viewW: number;
  viewH: number;
  scale: number;
};

type ProbeSnapshot = {
  engine: 'js';
  ready: boolean;
  frameCount: number;
  game: ReturnType<typeof battleSnapshot>;
  debug: PointerDebug | null;
};

export class PlayScene extends Phaser.Scene {
  screenUi!: ScreenUi;
  private state!: BattleState;
  private view!: BattleView;
  private frameCount = 0;
  private ready = false;
  private onPostRender?: () => void;
  private buttons: Phaser.GameObjects.Container[] = [];
  private resultText?: Phaser.GameObjects.Text;
  private lastPointer: PointerDebug | null = null;

  constructor() {
    super({ key: 'PlayScene' });
  }

  create(): void {
    this.cameras.main.setBackgroundColor(gameConfig.background);
    this.screenUi = mountScreenUi();

    this.state = createBattle();
    this.view = new BattleView(this, this.state);
    this.view.layout(this.scale.width, this.scale.height);

    this.input.on(Phaser.Input.Events.POINTER_DOWN, this.onPointerDown, this);
    this.input.keyboard?.on('keydown', this.onKeyDown, this);
    this.buildButtons();
    this.installProbe();

    this.onPostRender = () => {
      this.frameCount += 1;
      this.ready = true;
    };
    this.game.events.on(Phaser.Core.Events.POST_RENDER, this.onPostRender);

    this.scale.on(Phaser.Scale.Events.RESIZE, this.onResize, this);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.disposeAll());
  }

  private onPointerDown(pointer: Phaser.Input.Pointer): void {
    const tile = this.view.tileAt(pointer.x, pointer.y);
    this.lastPointer = {
      x: Math.round(pointer.x),
      y: Math.round(pointer.y),
      tile,
      viewW: Math.round(this.scale.width),
      viewH: Math.round(this.scale.height),
      scale: Number((this.scale.displayScale?.x ?? 0).toFixed(3)),
    };

    if (this.state.phase !== 'player') return;
    if (remainingEnemies(this.state) === 0) return;
    if (!tile) return;

    const result = clickTile(this.state, tile);
    if (result.kind === 'none') return;

    this.view.render();

    if (result.kind === 'attack' && remainingEnemies(this.state) === 0) {
      this.showResult('全歼敌军 · 胜利');
    }
  }

  /**
   * 键盘操作，与鼠标点击走同一套 clickTile 流程：
   * 1–4 选中武将，空格攻击射程内敌人，Enter 结束回合，R 重新开始。
   */
  private onKeyDown(event: KeyboardEvent): void {
    const key = event.key.toLowerCase();
    const selectMap: Record<string, string> = { '1': 'liubei', '2': 'guanyu', '3': 'zhangfei', '4': 'zhaoyun' };

    const unitId = selectMap[key];
    if (unitId) {
      const unit = findUnit(this.state, unitId);
      if (unit && !unit.dead) {
        clickTile(this.state, unit.pos);
        this.view.render();
      }
      return;
    }

    if (key === ' ' || key === 'space' || key === 'spacebar') {
      const targets = attackTargets(this.state);
      if (targets.length > 0) {
        clickTile(this.state, targets[0].pos);
        this.view.render();
        if (remainingEnemies(this.state) === 0) this.showResult('全歼敌军 · 胜利');
      }
      return;
    }

    if (key === 'enter') {
      endPlayerTurn(this.state);
      this.view.render();
      return;
    }

    if (key === 'r') {
      this.restart();
    }
  }

  private buildButtons(): void {
    for (const button of this.buttons) button.destroy();
    this.buttons = [];

    const w = 170;
    const h = 56;
    // 固定坐标：避开棋盘右缘（80 + 12 × 96 = 1232），保证按钮不遮挡格子
    const right = 1335;
    const bottom = 900;

    this.buttons.push(
      this.makeButton('结束回合', right, bottom, w, h, () => {
        endPlayerTurn(this.state);
        this.view.render();
      }),
    );
    this.buttons.push(
      this.makeButton('重新开始', right, bottom - 76, w, h, () => {
        this.restart();
      }),
    );
  }

  private makeButton(
    label: string,
    x: number,
    y: number,
    w: number,
    h: number,
    onClick: () => void,
  ): Phaser.GameObjects.Container {
    const bg = this.add.rectangle(0, 0, w, h, 0x2a2620, 0.92).setStrokeStyle(2, 0xd6b56a);
    const text = this.add
      .text(0, 0, label, { fontFamily: FONT, fontSize: '22px', color: '#f3ead8' })
      .setOrigin(0.5);
    const container = this.add.container(x, y, [bg, text]).setDepth(20);
    container.setSize(w, h);
    container.setInteractive(new Phaser.Geom.Rectangle(-w / 2, -h / 2, w, h), Phaser.Geom.Rectangle.Contains);
    container.on(
      Phaser.Input.Events.POINTER_DOWN,
      (_pointer: Phaser.Input.Pointer, _lx: number, _ly: number, event: Phaser.Types.Input.EventData) => {
        event.stopPropagation();
        onClick();
      },
    );
    return container;
  }

  private restart(): void {
    this.resultText?.destroy();
    this.resultText = undefined;
    this.view.dispose();
    this.state = createBattle();
    this.view = new BattleView(this, this.state);
    this.view.layout(this.scale.width, this.scale.height);
  }

  private showResult(message: string): void {
    this.resultText?.destroy();
    this.resultText = this.add
      .text(this.scale.width / 2, this.scale.height * 0.12, message, {
        fontFamily: FONT,
        fontSize: '40px',
        color: '#b5342c',
        fontStyle: 'bold',
        backgroundColor: 'rgba(255,255,255,0.9)',
        padding: { x: 20, y: 12 },
      })
      .setOrigin(0.5)
      .setDepth(30);
  }

  private onResize(): void {
    this.view.layout(this.scale.width, this.scale.height);
    this.buildButtons();
  }

  private installProbe(): void {
    const snapshot = (): ProbeSnapshot => ({
      engine: 'js',
      ready: this.ready,
      frameCount: this.frameCount,
      game: battleSnapshot(this.state),
      debug: this.lastPointer,
    });
    (globalThis as typeof globalThis & { __GAME_PROBE__?: { snapshot: () => ProbeSnapshot } }).__GAME_PROBE__ = {
      snapshot,
    };
  }

  private disposeAll(): void {
    this.input.off(Phaser.Input.Events.POINTER_DOWN, this.onPointerDown, this);
    this.input.keyboard?.off('keydown', this.onKeyDown, this);
    this.scale.off(Phaser.Scale.Events.RESIZE, this.onResize, this);
    if (this.onPostRender) {
      this.game.events.off(Phaser.Core.Events.POST_RENDER, this.onPostRender);
      this.onPostRender = undefined;
    }
    for (const button of this.buttons) button.destroy();
    this.buttons = [];
    this.resultText?.destroy();
    this.resultText = undefined;
    this.view.dispose();
    this.screenUi.dispose();
  }
}
