/** Movimientos en el aire que Rook aprende en el Subsuelo: Agarre de muro y Golpe en picada. */
import { audio } from '../audio/engine';
import { ROOK } from '../config/physics';
import { state } from '../core/state';
import type { GameScene } from '../scenes/game';
import { input } from '../systems/input';
import type { Player } from './player';

/** Altura de las manos sobre los pies. */
const HANDS_PX = 26;

export class Aerial {
  /** Lado del muro al que se aferra, o 0. */
  grip = 0;
  diving = false;
  /** Tras un rebote, soltar el salto no recorta la subida. */
  bouncing = false;
  /** Último muro tocado y cuánto queda para saltar desde él. */
  private wall = { side: 0, left: 0 };
  private lock = 0;
  private grace = 0;

  constructor(private readonly game: GameScene, private readonly rook: Player) {}

  /** Breve protección tras rebotar sobre un enemigo. */
  get shielded(): boolean {
    return this.grace > 0;
  }

  /** Durante un salto de muro, el impulso manda sobre la dirección pulsada. */
  get steering(): boolean {
    return this.lock > 0;
  }

  countDown(dt: number): void {
    this.wall.left -= dt;
    this.lock -= dt;
    this.grace -= dt;
  }

  reset(): void {
    this.diving = false;
    this.grip = 0;
  }

  private solidAt(side: number, height: number): boolean {
    return this.game.room.isSolid(this.rook.x + side * (this.rook.body.width / 2 + 3), this.rook.y - height);
  }

  /** Se aferra al empujar contra un muro sólido en el aire. Devuelve true mientras dura. */
  tickGrip(): boolean {
    const { rook } = this;
    const wish = Number(input.down('right')) - Number(input.down('left'));
    const { blocked, velocity } = rook.body;
    const touching = wish > 0 ? blocked.right : wish < 0 && blocked.left;
    // Basta con que las manos o los pies toquen muro: así se corona un borde sin exigir precisión.
    const solid = this.solidAt(wish, HANDS_PX) || this.solidAt(wish, 3);
    const was = this.grip;
    this.grip = state.can('grip') && !rook.grounded && touching && solid && velocity.y > -60 && !this.diving ? wish : 0;
    if (!this.grip) return false;
    if (!was) audio.sfx('grip');
    this.wall = { side: this.grip, left: ROOK.gripCoyoteMs };
    rook.face(this.grip);
    if (velocity.y > ROOK.gripFallSpeed) rook.body.setVelocityY(ROOK.gripFallSpeed);
    if (Math.random() < 0.06) this.game.fx.puff(rook.x + this.grip * 10, rook.y - 6, 0.35);
    return true;
  }

  /** Salta desde el muro. Devuelve false si no hay ninguno al alcance. */
  wallJump(): boolean {
    const { rook, wall } = this;
    if (wall.left <= 0 || rook.grounded) return false;
    wall.left = 0;
    this.grip = 0;
    audio.sfx('jump');
    // Con las manos por encima del borde, corona el muro en vez de alejarse.
    if (!this.solidAt(wall.side, HANDS_PX)) {
      this.bouncing = true;
      rook.body.setVelocity(wall.side * 40, -ROOK.jumpSpeed * ROOK.crestFactor);
      return true;
    }
    this.lock = ROOK.wallJumpLockMs;
    rook.face(-wall.side);
    rook.body.setVelocity(-wall.side * ROOK.wallJumpX, -ROOK.jumpSpeed);
    this.game.fx.puff(rook.x + wall.side * 8, rook.y - 10, 0.6);
    return true;
  }

  /** En el aire, abajo y golpear: cae con la llave por delante. Devuelve true al rebotar. */
  tickDive(): boolean {
    const { rook, game } = this;
    if (this.bouncing && rook.body.velocity.y >= 0) this.bouncing = false;
    if (!this.diving) {
      if (!input.pressed('attack') || !input.down('down') || rook.grounded || !state.can('dive')) return false;
      this.diving = true;
      this.grip = 0;
      audio.sfx('slash');
    }
    if (rook.grounded) {
      this.diving = false;
      game.fx.puff(rook.x, rook.y - 2);
      game.fx.shake(3, 90);
      return false;
    }
    rook.body.setVelocityY(ROOK.diveSpeed);
    const onSpikes = game.room.isSpike(rook.x, rook.y + 8);
    if (!onSpikes && !game.combat.dive({ x: rook.x - 11, y: rook.y - 10, w: 22, h: 22 })) return false;
    this.diving = false;
    this.bouncing = true;
    this.grace = ROOK.diveGraceMs;
    rook.body.setVelocityY(-ROOK.jumpSpeed * ROOK.diveBounce);
    game.fx.spark(rook.x, rook.y);
    return true;
  }
}
