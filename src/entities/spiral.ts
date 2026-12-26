/** Salto espiral: ▴ y salto. Sube girando, golpea varias veces y rompe las redes de arriba. Vale en tierra, en el aire y en el agua. */
import { audio } from '../audio/engine';
import { SPIRAL } from '../config/deep';
import { state } from '../core/state';
import type { GameScene } from '../scenes/game';
import { input } from '../systems/input';
import type { Player } from './player';

export class Spiral {
  /** Cada vuelta es un golpe nuevo. En negativo, lejos de los de la Llave y de las aletas. */
  private static swings = -1e6;
  private left = 0;
  private rest = 0;
  private beat = 0;
  private swing = 0;

  constructor(private readonly game: GameScene, private readonly rook: Player) {}

  get active(): boolean {
    return this.left > 0;
  }

  countDown(dt: number): void {
    this.rest -= dt;
  }

  /** Devuelve true mientras manda sobre la subida. */
  tick(dt: number): boolean {
    if (this.active) return this.rise(dt);
    const { rook } = this;
    if (!state.can('spiral') || this.rest > 0 || !input.down('up') || !input.pressed('jump')) return false;
    const afloat = rook.swim.active;
    if (!afloat && !rook.grounded && rook.airJumpUsed) return false;
    // En el aire gasta el segundo salto; desde el suelo o el agua, no.
    if (!afloat && !rook.grounded) rook.airJumpUsed = true;
    this.left = SPIRAL.ms;
    this.rest = SPIRAL.restMs;
    this.beat = 0;
    rook.wrench.cancel();
    rook.launch();
    audio.sfx('slashHeavy');
    if (afloat) this.game.fx.bubbles(rook.x, rook.y - 12, 8);
    else this.game.fx.puff(rook.x, rook.y - 2, 0.9);
    return this.rise(0);
  }

  private rise(dt: number): boolean {
    const { rook, game } = this;
    this.left -= dt;
    this.beat -= dt;
    rook.body.setAllowGravity(false).setGravityY(0).setVelocityY(-SPIRAL.speed);
    if (this.beat <= 0) {
      this.beat = SPIRAL.hitEveryMs;
      this.swing = --Spiral.swings;
      game.fx.ghost(rook);
      this.ring();
    }
    const area = { x: rook.x - SPIRAL.halfPx, y: rook.y - rook.body.height - SPIRAL.abovePx, w: SPIRAL.halfPx * 2, h: rook.body.height + SPIRAL.abovePx };
    game.combat.melee(area, { damage: SPIRAL.damage, launch: true, heavy: true, weapon: state.melee, blow: 'spin' }, this.swing);
    // Contra un techo macizo se corta: no hay a dónde subir.
    if (this.left > 0 && !rook.body.blocked.up) return true;
    this.left = 0;
    rook.leap(rook.body.blocked.up ? 0 : SPIRAL.speed * 0.62);
    rook.body.setAllowGravity(true);
    return false;
  }

  /** Una vuelta de aire alrededor. */
  private ring(): void {
    const { rook, game } = this;
    const arc = game.add.ellipse(rook.x, rook.y - 20, 44, 12).setStrokeStyle(2, 0xd8f8ff, 0.9).setDepth(rook.depth + 1);
    game.tweens.add({ targets: arc, scaleX: 1.35, alpha: 0, y: arc.y + 12, duration: 240, onComplete: () => arc.destroy() });
  }

  reset(): void {
    if (this.active) this.rook.body.setAllowGravity(true);
    this.left = 0;
  }
}
