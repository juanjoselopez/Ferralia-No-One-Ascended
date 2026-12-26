/** El ritmo de la corriente. Toda la sala late junta, y siempre se nota un momento antes de cambiar. */
import { PULSE } from '../config/voltage';
import { audio } from '../audio/engine';
import { listen } from '../core/listen';
import type { Phaselike, RoomDef } from '../core/types';
import type { GameScene } from '../scenes/game';

export class Pulse {
  private clock = 0;
  private readonly ms: number;
  private readonly share: number;
  /** Quien quiere enterarse de cada cambio. */
  private readonly watchers: ((on: boolean) => void)[] = [];
  /** Alguien dejó la corriente fija: una escena, un jefe o la Central apagada. */
  private held?: boolean | undefined;
  private was = true;

  constructor(game: GameScene, { pulse }: RoomDef) {
    this.ms = pulse?.ms ?? PULSE.ms;
    this.share = pulse ? (pulse.on ?? PULSE.on) : 1;
    if (!pulse) this.held = true;
    this.was = this.on;
    listen(game, 'update', () => {
      if (game.player.frozen) return;
      this.clock += game.game.loop.delta;
      if (this.on === this.was) return;
      this.was = this.on;
      if (this.held === undefined) audio.sfx(this.on ? 'pulseOn' : 'pulseOff');
      this.watchers.forEach((tell) => tell(this.on));
    });
  }

  private get at(): number {
    return this.clock % this.ms;
  }

  get on(): boolean {
    return this.held ?? this.at < this.ms * this.share;
  }

  /** Está por cambiar: es el momento de parpadear. */
  get wavering(): boolean {
    if (this.held !== undefined) return false;
    const left = (this.on ? this.ms * this.share : this.ms) - this.at;
    return left < PULSE.warnMs;
  }

  /** Si algo que solo existe con luz, o solo sin ella, está ahora. Lo que sostiene a Rook aguanta `lateMs` más: así se salta de uno a otro. */
  has(when: Phaselike, lateMs = 0): boolean {
    if (this.on === (when === 'lit')) return true;
    if (this.held !== undefined) return false;
    return (this.on ? this.at : this.at - this.ms * this.share) < lateMs;
  }

  hold(on: boolean | undefined): void {
    this.held = on;
  }

  watch(tell: (on: boolean) => void): void {
    this.watchers.push(tell);
    tell(this.on);
  }
}
