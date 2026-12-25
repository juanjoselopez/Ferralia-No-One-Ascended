/** Lanza arrojada: con cualquier arma, se mantiene el golpe hasta que arde, y se suelta. Atraviesa todo en línea. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH } from '../config/display';
import { LANCE } from '../config/physics';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import type { GameScene } from '../scenes/game';
import { input } from '../systems/input';
import type { Player } from './player';

export class Lance {
  private held = 0;
  private readonly flame: Phaser.GameObjects.Sprite;

  constructor(private readonly game: GameScene, private readonly rook: Player) {
    this.flame = game.add.sprite(0, 0, ATLAS, 'fx/flame/0').setOrigin(0.5, 1).setDepth(DEPTH.fx).setVisible(false).play('fx/flame');
    listen(game, 'postupdate', () => this.flame.setVisible(this.held > LANCE.showMs).setPosition(rook.x + rook.facing * 16, rook.y - 14).setScale(this.full ? 1.2 : 0.6));
  }

  private get full(): boolean {
    return this.held >= LANCE.ms;
  }

  reset(): void {
    this.held = 0;
  }

  /** Devuelve true cuando sale la lanza. */
  tick(dt: number): boolean {
    if (!state.can('lance')) return false;
    // Con arriba pulsado, mantener es la Alzada.
    if (input.down('attack') && !input.down('up')) {
      const before = this.full;
      this.held += dt;
      if (this.full && !before) audio.sfx('pickup');
      return false;
    }
    const { full, rook } = this;
    this.held = 0;
    if (!full) return false;
    audio.sfx('missile');
    this.game.fx.shake(4, 110);
    this.game.combat.shots.lance(rook.x + rook.facing * 34, rook.y - 20, rook.facing);
    return true;
  }
}
