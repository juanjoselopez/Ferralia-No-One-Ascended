/**
 * El ruido: cada golpe, disparo o caída suena hasta cierta distancia, y lo que tenga oídos reacciona.
 * Donde importa, se dibuja un círculo que llega hasta donde llega el sonido: también se juega sin oírlo.
 */
import { DEPTH } from '../config/display';
import { NOISE } from '../config/physics';
import { listen } from '../core/listen';
import { state } from '../core/state';
import type { GameScene } from '../scenes/game';

export interface Sound {
  x: number;
  y: number;
  power: number;
  /** Quién lo hizo: nadie se asusta de su propio ruido. */
  source?: unknown;
  /** Hecho para molestar: a Rook lo aturde. */
  harsh?: boolean;
}

/** Algo que oye: un enemigo, un cristal, una piedra floja. */
export interface Ear {
  readonly x: number;
  readonly y: number;
  hear(sound: Sound): void;
}

interface Ring extends Sound {
  left: number;
}

const COLOR = 0xffe6b0;

export class Noise {
  private readonly ears: Ear[] = [];
  private rings: Ring[] = [];
  /** Hace cuánto que Rook no hace ruido. */
  calm = 0;
  /** Último ruido fuerte de la sala. */
  last?: Sound;

  constructor(private readonly game: GameScene) {
    if (!game.room.def.quiet) return;
    const g = game.add.graphics().setDepth(DEPTH.light);
    listen(game, 'prerender', () => {
      g.clear();
      for (const { x, y, power, left } of this.rings) {
        const k = 1 - left / NOISE.ringMs;
        g.lineStyle(1.5, COLOR, 0.5 * (1 - k)).strokeEllipse(x, y, power * 2 * k, (power * 2 * k) / NOISE.rise);
      }
    });
  }

  add(ear: Ear): () => void {
    this.ears.push(ear);
    return () => {
      const index = this.ears.indexOf(ear);
      if (index >= 0) this.ears.splice(index, 1);
    };
  }

  /** Lo hace Rook: corta su silencio. */
  make(x: number, y: number, power: number): void {
    this.calm = 0;
    this.emit({ x, y, power });
  }

  emit(sound: Sound): void {
    this.last = sound;
    if (this.game.room.def.quiet) this.rings.push({ ...sound, left: NOISE.ringMs });
    for (const ear of [...this.ears]) if (ear !== sound.source && reaches(sound, ear.x, ear.y)) ear.hear(sound);
  }

  /** Golpe sordo: tras un rato en silencio, el primer golpe pega más y no suena. */
  get hushed(): boolean {
    return this.calm > NOISE.calmMs && state.skill('muffle');
  }

  tick(dt: number): void {
    if (!this.game.player.frozen) this.calm += dt;
    this.rings = this.rings.filter((ring) => (ring.left -= dt) > 0);
  }
}

export const reaches = ({ x, y, power }: Sound, ex: number, ey: number): boolean => Math.hypot(ex - x, (ey - y) * NOISE.rise) < power;
