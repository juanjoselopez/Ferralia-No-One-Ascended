/**
 * Lo que llama a acercarse: una lupa que flota sobre lo que todavía no se miró, una marca sobre quien tiene una misión
 * y una flecha en círculo sobre lo que gira, para no confundirlo con los engranajes que solo adornan.
 * Cada cosa con la que se puede interactuar dice su marca con `mark`; aquí solo se dibuja.
 */
import type * as Phaser from 'phaser';
import { DEPTH } from '../config/display';
import { ATLAS } from '../core/assets';
import type { GameScene } from '../scenes/game';
import type { QuestMark } from './givers';
import type { Interaction } from './interactions';

export type Mark = QuestMark | 'look' | 'turn';

/** Vaivén, en px y ms por vuelta. */
const SWAY = { px: 2.5, ms: 1500 } as const;
/** Cada cuánto se vuelve a preguntar qué marca lleva cada cosa. */
const EVERY_MS = 250;

export class Beckon {
  private readonly icons = new Map<Interaction, Phaser.GameObjects.Image>();
  private wait = 0;

  constructor(private readonly game: GameScene, private readonly list: readonly Interaction[]) {}

  tick(dt: number, near: Interaction | undefined): void {
    this.wait -= dt;
    if (this.wait <= 0) {
      this.wait = EVERY_MS;
      this.review();
    }
    const { frozen } = this.game.player;
    const swing = Math.sin((this.game.time.now / SWAY.ms) * Math.PI * 2) * SWAY.px;
    for (const [item, icon] of this.icons) {
      // Al lado ya está el aviso de botón, que dice lo mismo y más: la marca le deja el lugar.
      icon.setVisible(!frozen && item !== near && (item.ready?.() ?? true));
      icon.setPosition(Math.round(item.x), Math.round(item.y - (item.tall ?? 0) + swing));
    }
  }

  /** Pone, cambia y quita marcas según lo que pasó en la historia. */
  private review(): void {
    for (const [item, icon] of this.icons) {
      if (this.list.includes(item) && item.mark?.()) continue;
      icon.destroy();
      this.icons.delete(item);
    }
    for (const item of this.list) {
      const mark = item.mark?.();
      if (!mark) continue;
      const frame = `ui/mark/${mark}/0`;
      const icon = this.icons.get(item);
      if (icon) icon.setFrame(frame);
      else this.icons.set(item, this.game.add.image(item.x, item.y, ATLAS, frame).setOrigin(0.5, 1).setDepth(DEPTH.light + 1).setVisible(false));
    }
  }
}
