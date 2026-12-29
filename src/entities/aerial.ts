/** Movimientos en el aire que Rook aprende en el camino: Agarre de muro, Golpe en picada y Manto. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH } from '../config/display';
import { ANCHOR, BALLAST } from '../config/hull';
import { ROOK } from '../config/physics';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import type { GameScene } from '../scenes/game';
import { input } from '../systems/input';
import type { Player } from './player';

/** La mochila de Miri: cuánto dura, a qué velocidad sube y con qué fuerza empuja. */
const PACK = { ms: 950, rise: 205, push: 1900 } as const;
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
  /** Planea con el Manto abierto. */
  gliding = false;
  /** La picada llegó al suelo. */
  onDiveEnd?: () => void;
  private readonly canopy: Phaser.GameObjects.Image;
  /** Cuánto le queda a la mochila de Miri antes de volver a pisar suelo. */
  private fuel: number = PACK.ms;
  flying = false;
  private readonly gauge: Phaser.GameObjects.Graphics;
  private lock = 0;
  private grace = 0;

  constructor(private readonly game: GameScene, private readonly rook: Player) {
    this.canopy = game.add.image(0, 0, ATLAS, 'fx/canopy/0').setOrigin(0.5, 1).setDepth(DEPTH.player - 1).setVisible(false);
    this.gauge = game.add.graphics().setDepth(DEPTH.light + 1);
    listen(game, 'postupdate', () => {
      this.canopy.setVisible(this.gliding).setPosition(rook.x, rook.y - 40);
      this.drawFuel();
    });
  }

  /** Junto a la espalda, cuánto le queda a la mochila. Solo se ve cuando ya se usó algo. */
  private drawFuel(): void {
    const { gauge, rook } = this;
    gauge.clear();
    const left = Math.max(0, this.fuel / PACK.ms);
    if (left >= 1 || !state.can('pack') || rook.frozen) return;
    const [x, y, h] = [Math.round(rook.x - rook.facing * 21) - 3, Math.round(rook.y - 44), 30];
    const low = left < 0.3;
    gauge.fillStyle(0x120c1e, 0.9).fillRect(x - 1, y - 1, 8, h + 2).fillStyle(0x4a3a54).fillRect(x + 1, y + 1, 4, h - 2);
    const tall = Math.round((h - 2) * left);
    gauge.fillStyle(low ? (Math.floor(this.game.time.now / 80) % 2 ? 0xfff0e0 : 0xff6a5a) : 0xffb84a).fillRect(x + 1, y + h - 1 - tall, 4, tall);
  }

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
    this.gliding = false;
  }

  /** Mantener el salto al caer abre el Manto. */
  tickGlide(): void {
    const { rook } = this;
    if (this.tickPack()) return;
    const was = this.gliding;
    this.gliding = state.can('mantle') && input.down('jump') && !rook.grounded && !this.diving && !this.grip && (rook.body.velocity.y > 0 || (was && !input.pressed('jump')));
    if (this.gliding && !was) audio.sfx('grip');
    // Con remaches encima, el Manto apenas frena.
    const slowest = ROOK.glideFallSpeed * (this.game.ailments.active('ballast') ? BALLAST.glide : 1);
    if (this.gliding && rook.body.velocity.y > slowest) rook.body.setVelocityY(slowest);
  }

  /** La MK-12: al empezar a caer, sostener el salto empuja hacia arriba mientras dure la carga. */
  private tickPack(): boolean {
    const { rook, game } = this;
    if (rook.grounded || this.grip) this.fuel = PACK.ms;
    const wants = state.can('pack') && input.down('jump') && !rook.grounded && !this.diving && !this.grip && this.fuel > 0 && (this.flying || rook.body.velocity.y > -40);
    if (!wants) {
      this.flying = false;
      return false;
    }
    if (!this.flying) audio.sfx('missile');
    this.flying = true;
    this.gliding = false;
    const dt = Math.min(40, game.game.loop.delta);
    this.fuel -= dt;
    rook.body.setVelocityY(Math.max(-PACK.rise, rook.body.velocity.y - (PACK.push * dt) / 1000));
    if (Math.random() < 0.6) game.fx.puff(rook.x - rook.facing * 9, rook.y - 14, 0.45);
    return true;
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
    // «Ancla»: con el Martillo en la mano cae mucho más rápido.
    const speed = ROOK.diveSpeed * (state.melee === 'maul' && state.skill('anchor') ? ANCHOR.speed : 1);
    // Con el Taladro, el suelo agrietado cede y la caída sigue.
    if (state.can('drill') && game.combat.drill({ x: rook.x - 9, y: rook.y - 4, w: 18, h: 12 })) {
      rook.body.setVelocityY(speed);
      return false;
    }
    if (rook.grounded) {
      this.diving = false;
      this.onDiveEnd?.();
      game.fx.puff(rook.x, rook.y - 2);
      game.fx.shake(3, 90);
      return false;
    }
    rook.body.setVelocityY(speed);
    // En las púas no se rebota: así se cruzaba cualquier foso sin el poder que pide, y la historia quedaba atrás.
    if (!game.combat.dive({ x: rook.x - 11, y: rook.y - 10, w: 22, h: 22 })) return false;
    this.diving = false;
    this.bouncing = true;
    this.grace = ROOK.diveGraceMs;
    rook.body.setVelocityY(-ROOK.jumpSpeed * ROOK.diveBounce);
    game.fx.spark(rook.x, rook.y);
    return true;
  }
}
