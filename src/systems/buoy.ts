/** Boya encendida: lleva su aire a donde vaya. De un golpe se corre; de pie arriba, Rook rema a golpes, y la corriente no entra. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { BUOY } from '../config/deep';
import { DEPTH } from '../config/display';
import { ATLAS } from '../core/assets';
import type { GameScene } from '../scenes/game';
import { input } from './input';
import { Riding } from './riding';

export class Buoy {
  readonly body: Phaser.Types.Physics.Arcade.ImageWithDynamicBody;
  private readonly riding: Riding;
  private rest = 0;
  /** Rook está de pie arriba. */
  private aboard = false;

  constructor(private readonly game: GameScene, x: number, y: number) {
    this.body = game.physics.add.image(x, y, ATLAS, 'prop/buoy/1').setDepth(DEPTH.prop + 6);
    this.body.body.setSize(BUOY.deckPx, BUOY.tallPx);
    this.body.body.setAllowGravity(false);
    this.body.setImmovable(true).setPushable(false).setCollideWorldBounds(true).setBounce(0.4);
    // Se pisa de arriba; por los costados y por abajo no estorba.
    Object.assign(this.body.body.checkCollision, { down: false, left: false, right: false });
    game.physics.add.collider(game.player, this.body);
    this.riding = new Riding(game, this.body, BUOY.deckPx / 2 + 4, -BUOY.tallPx / 2);
  }

  /** Un golpe desde el agua la empuja hacia el otro lado. */
  shove(): void {
    if (this.aboard) return;
    const { player } = this.game;
    this.push(this.body.x - player.x, this.body.y - (player.y - 20));
  }

  private push(dx: number, dy: number): void {
    const far = Math.max(1, Math.hypot(dx, dy));
    this.body.setVelocity((dx / far) * BUOY.speed, (dy / far) * BUOY.speed);
    this.game.fx.bubbles(this.body.x - (dx / far) * 18, this.body.y + 8, 5);
    audio.sfx('splash');
  }

  tick(dt: number): void {
    const { body, game: { player, room } } = this;
    this.rest -= dt;
    const { velocity } = body.body;
    this.aboard = this.riding.tick();
    if (this.aboard && !player.frozen && this.rest <= 0 && input.pressed('attack')) {
      this.rest = BUOY.restMs;
      const lift = Number(input.down('down')) - Number(input.down('up'));
      this.push(lift ? 0 : player.facing, lift);
    }
    const speed = Math.hypot(velocity.x, velocity.y);
    if (speed > 0) body.setVelocity(...([velocity.x, velocity.y].map((v) => (v * Math.max(0, speed - (BUOY.drag * dt) / 1000)) / speed) as [number, number]));
    // Los muros la devuelven; no usa el choque de las baldosas porque solo se pisa de arriba.
    const [ahead, below] = [body.x + Math.sign(velocity.x) * 20, body.y + Math.sign(velocity.y) * 16];
    if (velocity.x && room.isSolid(ahead, body.y)) body.setVelocityX(velocity.x * -0.5);
    if (velocity.y && room.isSolid(body.x, below)) body.setVelocityY(velocity.y * -0.5);
  }
}
