/** Disparo cargado: se mantiene el gatillo hasta que el guantelete brilla, y se suelta. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH } from '../config/display';
import { CHARGE } from '../config/physics';
import { listen } from '../core/listen';
import { state } from '../core/state';
import type { GameScene } from '../scenes/game';
import { input } from '../systems/input';
import type { Player } from './player';

/** Antes de esto es un disparo común y no se muestra nada. */
const SHOW_MS = 180;

export class Charge {
  private held = 0;
  private readonly glow: Phaser.GameObjects.Arc;

  constructor(game: GameScene, rook: Player) {
    this.glow = game.add.circle(0, 0, 5, 0x4fe0c0).setStrokeStyle(2, 0xffffff).setDepth(DEPTH.fx).setVisible(false);
    listen(game, 'postupdate', () => {
      const k = Math.min(1, this.held / this.needed);
      const pulse = this.full ? 1 + Math.sin(game.time.now / 50) * 0.2 : k;
      this.glow.setVisible(this.held > SHOW_MS).setPosition(rook.x + rook.facing * 13, rook.y - 20).setScale(pulse * 1.3).setFillStyle(this.full ? 0xfff0b0 : 0x4fe0c0);
    });
  }

  private get full(): boolean {
    return this.held >= this.needed;
  }

  private get needed(): number {
    return state.skill('quickcharge') ? CHARGE.quickMs : CHARGE.ms;
  }

  reset(): void {
    this.held = 0;
  }

  /** Devuelve true al soltar un disparo completo. */
  tick(dt: number): boolean {
    if (!state.can('charge')) return false;
    if (input.down('shoot')) {
      const before = this.full;
      this.held += dt;
      if (this.full && !before) audio.sfx('pickup');
      return false;
    }
    const { full } = this;
    this.held = 0;
    return full;
  }
}
