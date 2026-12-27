/** Un barco que se inclina: la cámara acompaña apenas, y todo lo que está de pie resbala hacia el lado bajo. */
import type * as Phaser from 'phaser';
import { settings } from '../core/state';
import type { GameScene } from '../scenes/game';

/** Empuje por grado, lo que tarda en cambiar de inclinación y cuánto agranda la imagen para tapar las esquinas. */
const TILT = { pushPerDegree: 34, easeMs: 900, zoomPerDegree: 0.023, shown: 0.7 } as const;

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
    this.lean(main);
    if (player.frozen || !player.grounded) return;
    player.wind += this.push;
    player.carry(this.push);
  }

  /** El dibujo baja para el mismo lado hacia el que resbala Rook. */
  private lean(main: Phaser.Cameras.Scene2D.Camera): void {
    if (!settings.calm) main.setAngle(this.now * TILT.shown).setZoom(1 + Math.abs(this.now) * TILT.zoomPerDegree);
  }

  /** Se endereza de a poco: de golpe, se siente como un corte. */
  reset(): void {
    this.goal = 0;
    const { main } = this.game.cameras;
    this.game.tweens.add({ targets: this, now: 0, duration: TILT.easeMs, ease: 'Sine.inOut', onUpdate: () => this.lean(main) });
  }
}
