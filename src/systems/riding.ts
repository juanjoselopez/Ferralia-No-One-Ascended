/**
 * Quedarse de pie sobre algo que se mueve. Cuando una plataforma baja, los pies se despegan un cuadro sí y otro no:
 * Rook parpadeaba entre caer y estar de pie, y la plataforma creía que se había bajado. Aquí se lo mantiene apoyado.
 */
import type * as Phaser from 'phaser';
import type { GameScene } from '../scenes/game';

type Deck = Phaser.Types.Physics.Arcade.ImageWithDynamicBody;

/** Lo que se tolera sin contacto antes de dar por hecho que se bajó. */
const GRIP_MS = 110;
/** Empuje hacia la plataforma: un píxel por cuadro, suficiente para no perderla. */
const PRESS = 60;
const ABOVE_PX = 14;
const BELOW_PX = 7;

export class Riding {
  private grip = 0;

  /** `topPx` es la altura del dibujo donde se pisa. */
  constructor(private readonly game: GameScene, private readonly deck: Deck, private readonly halfPx: number, private readonly topPx = 0) {}

  /** Se llama en cada cuadro. Devuelve true mientras Rook esté encima. */
  tick(): boolean {
    const { game: { player }, deck } = this;
    const { body } = player;
    const gap = player.y - deck.y - this.topPx;
    const over = Math.abs(player.x - deck.x) < this.halfPx && gap > -ABOVE_PX && gap < BELOW_PX;
    const steady = over && !player.dropping && !player.dashing && body.velocity.y >= Math.min(0, deck.body.velocity.y) - 1;
    this.grip = !steady ? 0 : body.touching.down ? GRIP_MS : this.grip - this.game.game.loop.delta;
    if (this.grip <= 0) return false;
    this.game.player.borne();
    // También con la plataforma quieta: sin empuje, los pies se despegan un cuadro sí y otro no.
    if (deck.body.velocity.y >= 0) body.setVelocityY(Math.max(body.velocity.y, deck.body.velocity.y + PRESS));
    return true;
  }
}
