/** Un barco que se inclina: la cámara acompaña apenas, y todo lo que está de pie resbala hacia el lado bajo. */
import { settings } from '../core/state';
import type { GameScene } from '../scenes/game';

/** Empuje por grado, lo que tarda en cambiar de inclinación y cuánto agranda la imagen para tapar las esquinas. */
const TILT = { pushPerDegree: 34, easeMs: 900, zoomPerDegree: 0.016, shown: 0.55 } as const;

export class Tilt {
  /** Grados: positivo baja hacia la derecha. */
  now = 0;
  goal = 0;

  constructor(private readonly game: GameScene) {}

  /** Velocidad con que resbala lo que no hace fuerza. */
  get push(): number {
    return this.now * TILT.pushPerDegree;
  }

  tick(dt: number): void {
    const { player, cameras: { main } } = this.game;
    this.now += (this.goal - this.now) * Math.min(1, dt / TILT.easeMs);
    if (!settings.calm) main.setAngle(-this.now * TILT.shown).setZoom(1 + Math.abs(this.now) * TILT.zoomPerDegree);
    if (player.frozen || !player.grounded) return;
    player.wind += this.push;
    player.carry(this.push);
  }

  reset(): void {
    this.now = this.goal = 0;
    this.game.cameras.main.setAngle(0).setZoom(1);
  }
}
