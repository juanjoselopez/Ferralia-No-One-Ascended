/**
 * El umbral por el que se acaba de entrar. Quien cruza corriendo sigue apretando la misma flecha al llegar: si la salida de
 * vuelta queda de ese lado, volvería sin querer, y otra vez, y otra. Hasta que suelte la flecha, esa salida no lo deja pasar.
 */
import { TILE } from '../config/display';
import type { ExitDef } from '../core/types';
import type { GameScene } from '../scenes/game';
import { input } from './input';
import { leadsTo } from './route';

export class Threshold {
  /** Flecha con la que se entró y que todavía no se soltó. */
  private held: 'left' | 'right' | undefined;

  constructor(private readonly game: GameScene, private readonly from: string | undefined) {
    this.held = input.down('left') ? 'left' : input.down('right') ? 'right' : undefined;
  }

  tick(): void {
    if (this.held && !input.down(this.held)) this.held = undefined;
  }

  /** Devuelve true si por ahora no se puede pasar, y deja a Rook parado junto a la salida. */
  holds(exit: ExitDef): boolean {
    if (!this.held || exit.door || leadsTo(exit) !== this.from) return false;
    const { player } = this.game;
    const [x, , w] = exit.rect;
    const half = player.hitbox().w / 2 + 1;
    player.setX(this.held === 'left' ? (x + w) * TILE + half : x * TILE - half);
    player.body.setVelocityX(0);
    return true;
  }
}
