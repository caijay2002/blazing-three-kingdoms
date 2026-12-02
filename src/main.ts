import Phaser from 'phaser';
import { connectPreview } from './platform';
import { LoadScene } from './scenes/LoadScene';
import { PlayScene } from './scenes/PlayScene';
import './style.css';
import { initUiStage } from './display/ui-stage';
import { computeLogicalSize } from './display/viewport';
import type { LogicalSize } from './display/viewport';

const container = document.querySelector<HTMLDivElement>('#game')!;
const initial: LogicalSize = computeLogicalSize(container.clientWidth, container.clientHeight);
const ui = initUiStage(container);

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  banner: false,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: initial.logicW,
    height: initial.logicH,
  },
  render: {
    preserveDrawingBuffer: true,
  },
  physics: {
    default: 'arcade',
  },
  scene: [LoadScene],
  callbacks: {
    preBoot: (game) => {
      game.scene.add('PlayScene', PlayScene, false);
    },
    postBoot: (booted) => {
      const canvas = booted.canvas;
      if (!canvas) throw new Error('Phaser 未创建画布');
      const preview = connectPreview(canvas, { uiRoot: '#ui-root' });
      let marked = false;
      booted.registry.set('markPreviewReady', () => {
        if (marked) return;
        marked = true;
        preview.markReady();
      });
      booted.events.on(Phaser.Core.Events.POST_RENDER, () => {
        preview.afterRender();
      });
      (globalThis as unknown as { __qaWarp?: (target: string) => boolean }).__qaWarp = (target) => {
        const want = String(target || '').toLowerCase();
        if (want !== 'play' && want !== 'playscene' && want !== 'game') return false;
        try { booted.scene.stop('LoadScene'); } catch { /* already stopped */ }
        booted.scene.start('PlayScene');
        const loading = document.getElementById('loading');
        if (loading) {
          loading.style.display = 'none';
          loading.setAttribute('aria-hidden', 'true');
        }
        return true;
      };
      if (import.meta.hot) {
        import.meta.hot.dispose(() => {
          preview.dispose();
          ui.dispose();
          booted.destroy(true);
        });
      }
    },
  },
});

function applyViewSize(): void {
  const vw = container.clientWidth;
  const vh = container.clientHeight;
  if (!(vw > 0) || !(vh > 0)) return;
  const next = computeLogicalSize(vw, vh);
  if (
    Math.abs(game.scale.width - next.logicW) > 0.5 ||
    Math.abs(game.scale.height - next.logicH) > 0.5
  ) {
    game.scale.setGameSize(next.logicW, next.logicH);
  }
  ui.apply(vw, vh);
}

new ResizeObserver(applyViewSize).observe(container);
applyViewSize();
game.scale.on(Phaser.Scale.Events.RESIZE, () => ui.applyFromContainer());
