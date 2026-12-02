import Phaser from 'phaser';
import gameConfig from '../../configs/game.json';
import { mountScreenUi, type ScreenUi } from '../screenUi';

export class PlayScene extends Phaser.Scene {
  screenUi!: ScreenUi;

  constructor() {
    super({ key: 'PlayScene' });
  }

  create(): void {
    this.cameras.main.setBackgroundColor(gameConfig.background);
    this.screenUi = mountScreenUi();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.screenUi.dispose());
  }
}
