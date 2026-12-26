/** Nadar en todas las direcciones, con el traje. Vale en el Archivo Hundido y, bajo la superficie, en cualquier agua honda. */
import { audio } from '../audio/engine';
import { SWIM } from '../config/deep';
import { WATER } from '../config/physics';
import { state } from '../core/state';
import type { GameScene } from '../scenes/game';
import { input } from '../systems/input';
import { approach } from './actor';
import type { Player } from './player';

export class Swim {
  /** Cada embestida cuenta como un golpe distinto. En negativo: no se cruzan con los de la Llave. */
  private static swings = 0;
  /** Está nadando: no hay peso ni saltos. */
  active = false;
  /** Impulso de las aletas en curso. */
  private left = 0;
  private rest = 0;
  private kick = 0;
  private heading = { x: 1, y: 0 };
  private swing = 0;

  constructor(private readonly game: GameScene, private readonly rook: Player) {}

  get dashing(): boolean {
    return this.left > 0;
  }

  /** Bajo el mar, o sumergido a propósito en un agua cualquiera. */
  private submerged(): boolean {
    const { game, rook } = this;
    const { x } = rook;
    const y = rook.y - SWIM.chestPx;
    if (game.deep) return game.deep.wet(x, y, true);
    if (!state.can('suit')) return false;
    const basin = game.water?.at(x, rook.y - 6);
    if (!basin) return false;
    const depth = rook.y - basin.surface;
    // Se flota hasta que alguien decide bajar, y se vuelve a flotar al asomar.
    return this.active ? depth > WATER.floatPx : input.down('down') && depth > WATER.floatPx - 8;
  }

  /** Devuelve true si Rook nada en este cuadro: nadie más decide cómo se mueve. */
  tick(dt: number): boolean {
    const was = this.active;
    this.rest -= dt;
    this.kick -= dt;
    this.active = this.submerged();
    if (this.active !== was) this.cross(this.active);
    if (!this.active) return false;
    const { rook, game } = this;
    const { body } = rook;
    const wish = { x: Number(input.down('right')) - Number(input.down('left')), y: Number(input.down('down')) - Number(input.down('up')) };
    const far = Math.hypot(wish.x, wish.y);
    if (far) this.heading = { x: wish.x / far, y: wish.y / far };
    else this.heading = { x: rook.facing, y: 0 };
    rook.airDashUsed = rook.airJumpUsed = false;
    body.setAllowGravity(false).setGravityY(0);
    if (!rook.wrench.busy) rook.face(wish.x);
    this.left -= dt;
    if (this.dashing) return this.ram(), true;
    if (input.pressed('dash') && state.can('fins') && this.rest <= 0) return this.dash(), true;
    if (rook.spiral.tick(dt)) return true;
    if (input.pressed('jump') && this.kick <= 0) this.stroke(far > 0 ? this.heading : { x: 0, y: -1 });
    // En las aguas de arriba, el fondo del estanque es el fondo de la sala.
    if (!game.deep && rook.y > game.room.heightPx - 2) {
      body.reset(rook.x, game.room.heightPx - 2);
      wish.y = Math.min(0, wish.y);
    }
    const flow = game.deep?.flow(rook.x, rook.y - SWIM.chestPx) ?? { x: 0, y: 0 };
    const slow = game.ailments.active('ballast') ? 0.6 : 1;
    const step = (SWIM.accel * dt) / 1000;
    body.setVelocity(
      approach(body.velocity.x, (far ? (wish.x / far) * SWIM.speed * slow : 0) + flow.x, step),
      approach(body.velocity.y, (wish.y ? (wish.y / far) * SWIM.speed * slow : SWIM.drift) + flow.y, step),
    );
    return true;
  }

  /** Una escena lo detiene en el agua: queda suspendido en lugar de caer. */
  hover(): boolean {
    this.left = 0;
    if (!this.game.deep?.wet(this.rook.x, this.rook.y - SWIM.chestPx, true)) return false;
    this.active = true;
    const { body } = this.rook;
    body.setAllowGravity(false).setGravityY(0).setVelocityY(approach(body.velocity.y, 0, 12));
    return true;
  }

  private stroke({ x, y }: { x: number; y: number }): void {
    this.kick = SWIM.kickMs;
    this.rook.body.setVelocity(x * SWIM.kick, y * SWIM.kick);
    this.game.fx.bubbles(this.rook.x, this.rook.y - 10, 4);
    audio.sfx('bubble');
  }

  private dash(): void {
    const { rook, game, heading } = this;
    this.left = SWIM.dashMs;
    this.rest = SWIM.dashRestMs;
    this.swing = --Swim.swings;
    rook.wrench.cancel();
    rook.shield(SWIM.dashMs * 0.7);
    rook.body.setVelocity(heading.x * SWIM.dash, heading.y * SWIM.dash);
    game.fx.bubbles(rook.x, rook.y - 16, 8);
    audio.sfx('dash');
  }

  /** Lo que se cruza en el camino recibe la embestida una vez. */
  private ram(): void {
    const { rook, game, heading } = this;
    rook.body.setVelocity(heading.x * SWIM.dash, heading.y * SWIM.dash);
    const box = { x: rook.x - 18, y: rook.y - 40, w: 36, h: 40 };
    game.combat.melee(box, { damage: SWIM.ramDamage, heavy: true, weapon: state.melee }, this.swing);
  }

  /** Cruza el borde entre el agua y el aire. */
  private cross(into: boolean): void {
    const { rook, game } = this;
    const { velocity } = rook.body;
    audio.sfx('splash');
    game.fx.bubbles(rook.x, rook.y - 18, 7);
    rook.airDashUsed = rook.airJumpUsed = false;
    if (into) {
      rook.body.setVelocity(velocity.x * 0.7, velocity.y * 0.45);
      return;
    }
    this.left = 0;
    rook.body.setAllowGravity(true);
    // Quien sale hacia arriba conserva lo que traía.
    if (rook.spiral.active) return;
    if (velocity.y < -SWIM.leapPx) rook.leap(Math.min(ROCKET, -velocity.y * 1.12));
  }

  reset(): void {
    this.active = false;
    this.left = 0;
  }
}

/** Lo más rápido que se puede salir del agua sin el Salto espiral. */
const ROCKET = 330;
