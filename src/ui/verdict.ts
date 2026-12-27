/** Una pregunta que se contesta con los botones del juego. Va arriba, donde van los diálogos, para no tapar a nadie. Las dos respuestas quedan a la vista, con su tecla, hasta que alguien elige. */
import type * as Phaser from 'phaser';
import { COLOR, VIEW_W } from '../config/display';
import { t, type TextKey } from '../i18n';
import { input } from '../systems/input';
import { centered, panel } from './widgets';

const BOX = { w: 236, h: 46, gap: 12, y: 86 } as const;
/** El botón de disparar, según con qué se juega. */
const SHOOT = { keyboard: 'C', gamepad: 'B', touch: 'C' } as const;

export class Verdict {
  private readonly layer: Phaser.GameObjects.Container;
  private readonly fill: Phaser.GameObjects.Graphics;
  private readonly yes: Phaser.GameObjects.BitmapText;
  private device = input.device;

  constructor(scene: Phaser.Scene, question: TextKey) {
    const g = scene.add.graphics();
    panel(g, VIEW_W / 2 - 150, BOX.y - 36, 300, 30);
    for (const side of [0, 1]) panel(g, this.left(side), BOX.y, BOX.w, BOX.h);
    this.fill = scene.add.graphics();
    const middle = (side: number): number => this.left(side) + BOX.w / 2;
    this.yes = centered(scene, middle(0), BOX.y + 22, this.key);
    this.layer = scene.add.container(0, 0, [
      g, this.fill, centered(scene, VIEW_W / 2, BOX.y - 32, t(question)),
      centered(scene, middle(0), BOX.y + 3, t('verdict.yes'), COLOR.gold), this.yes,
      centered(scene, middle(1), BOX.y + 3, t('verdict.no'), COLOR.gold), centered(scene, middle(1), BOX.y + 22, t('verdict.press')),
    ]).setDepth(60).setAlpha(0);
    scene.tweens.add({ targets: this.layer, alpha: 1, duration: 260 });
  }

  private left(side: number): number {
    return VIEW_W / 2 + (side ? BOX.gap / 2 : -BOX.gap / 2 - BOX.w);
  }

  private get key(): string {
    return t('verdict.hold').replace('{key}', SHOOT[this.device]);
  }

  /** Cuánto lleva apretado, de 0 a 1. */
  held(part: number): void {
    if (this.device !== input.device) {
      this.device = input.device;
      this.yes.setText(this.key);
      this.yes.x = Math.round(this.left(0) + (BOX.w - this.yes.width) / 2);
    }
    this.fill.clear();
    if (part > 0) this.fill.fillStyle(0x8a3038).fillRect(this.left(0) + 4, BOX.y + 4, Math.round((BOX.w - 8) * Math.min(1, part)), BOX.h - 8);
  }

  destroy(): void {
    this.layer.destroy();
  }
}
