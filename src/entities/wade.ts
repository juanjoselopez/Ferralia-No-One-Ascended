/** Lo que cambia al moverse en agua limpia, donde Rook flota, y en barro, donde se hunde. */
import { audio } from '../audio/engine';
import { TILE } from '../config/display';
import { MUD, MUD_HARD, ROOK, WATER } from '../config/physics';
import type { GameScene } from '../scenes/game';
import { buoy } from '../systems/buoyancy';
import { input } from '../systems/input';
import { approach } from './actor';
import { tougher } from './hard';
import type { Player } from './player';

export class Wade {
  medium: 'air' | 'water' | 'mud' = 'air';
  /** Puede saltar aunque no pise nada. */
  afloat = false;

  constructor(private readonly game: GameScene, private readonly rook: Player) {}

  /** Parte de la velocidad normal que conserva. */
  get factor(): number {
    return this.medium === 'water' ? WATER.swimFactor : this.medium === 'mud' ? MUD.factor : 1;
  }

  /** Velocidad del Impulso. El agua lo frena, también si Rook entra en ella a medio Impulso. */
  get dashSpeed(): number {
    const { x, y } = this.rook;
    return ROOK.dashSpeed * (this.game.water?.at(x, y - 6) ? WATER.dashFactor : 1);
  }

  tick(dt: number): void {
    const was = this.medium;
    const { rook } = this;
    this.afloat = false;
    const basin = this.game.water?.at(rook.x, rook.y - 6);
    if (basin) this.swim(basin.surface, basin.def.flow ?? 0, dt);
    else if (this.inMud()) this.sink(dt);
    else this.medium = 'air';
    if (this.medium === was) return;
    if (this.medium === 'air') rook.body.setAllowGravity(true);
    else {
      audio.sfx('splash');
      this.game.fx.puff(rook.x, rook.y - 8, 1);
      rook.airDashUsed = rook.airJumpUsed = false;
    }
  }

  private swim(surface: number, flow: number, dt: number): void {
    const { rook } = this;
    const depth = rook.y - surface;
    this.medium = 'water';
    this.afloat = depth < WATER.afloatPx;
    rook.wind += flow;
    if (this.afloat) rook.airDashUsed = rook.airJumpUsed = false;
    buoy(rook, surface, dt);
  }

  private inMud(): boolean {
    const { x, y } = this.rook;
    return this.game.room.def.mud?.some(([left, top, w]) => x > left * TILE && x < (left + w) * TILE && y > top * TILE && y < (top + 2.2) * TILE) ?? false;
  }

  private sink(dt: number): void {
    const { rook } = this;
    const top = this.game.room.def.mud?.find(([left, , w]) => rook.x > left * TILE && rook.x < (left + w) * TILE)?.[1] ?? 0;
    this.medium = 'mud';
    this.afloat = true;
    if (rook.body.velocity.y < 0) return rook.body.setAllowGravity(true) && undefined;
    const walking = input.down('left') !== input.down('right');
    const pull = tougher<Record<'still' | 'moving', number>>(MUD, MUD_HARD);
    rook.body.setAllowGravity(false);
    rook.body.setVelocityY(approach(Math.min(rook.body.velocity.y, 90), walking ? pull.moving : pull.still, (900 * dt) / 1000));
    if (rook.y - top * TILE < MUD.deepPx) return;
    rook.hurt(1, rook.x + 1, false);
    rook.returnToSafety();
  }
}
