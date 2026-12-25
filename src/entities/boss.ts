/** Base de jefes y subjefes: turnos de ataque, vida máxima y final. */
import { audio } from '../audio/engine';
import type { TextKey } from '../i18n';
import type { GameScene } from '../scenes/game';
import type { BodyBox } from './actor';
import { Enemy, type Hit, type HitResult } from './enemy';
import { BLAZE } from '../config/physics';
import { tempo } from './tempo';

/** Lo que la barra de vida necesita saber de un jefe. */
export interface BossView {
  hp: number;
  readonly maxHp: number;
  readonly title: TextKey;
  /** Puntos de la barra, de 0 a 1, donde cambia de fase. */
  readonly marks?: readonly number[];
}

type Move = (dt: number) => void;

export abstract class Boss extends Enemy implements BossView {
  override readonly scripted = true;
  readonly maxHp: number;
  abstract readonly title: TextKey;
  /** Se llama una sola vez, cuando la vida llega a cero. */
  onEnd?: () => void;
  protected time = 0;
  private move?: Move;
  private ended = false;

  constructor(game: GameScene, x: number, y: number, frame: string, box: BodyBox, hp: number) {
    super(game, x, y, frame, box, hp);
    this.maxHp = hp;
    this.face(-1);
  }

  /** Empieza a pelear. */
  abstract begin(): void;

  /** Lo que queda de vida, de 0 a 1. */
  protected get vigor(): number {
    return this.hp / this.maxHp;
  }

  /** Cambia de movimiento durante `ms`. El propio movimiento decide qué sigue al agotarse `time`. */
  protected perform(move: Move, ms: number, animation?: string): void {
    this.move = move;
    this.time = ms;
    if (animation) this.loop(animation);
  }

  override tick(dt: number): void {
    if (this.ended || this.game.player.frozen) {
      this.body.setVelocityX(0);
      return;
    }
    const quick = dt * tempo(this.anims.currentAnim?.key);
    this.time -= quick;
    this.act(quick);
  }

  protected act(dt: number): void {
    this.move?.(dt);
  }

  override takeHit(hit: Hit): HitResult {
    if (this.ended) return 'ignored';
    this.hp = Math.max(0, this.hp - hit.damage * (hit.fire && this.flammable ? BLAZE.fuel : 1));
    this.flash();
    if (this.hp === 0) {
      this.ended = true;
      this.touchDamage = 0;
      this.body.setVelocityX(0);
      audio.sfx('kill');
      this.onEnd?.();
    }
    return 'hurt';
  }
}
