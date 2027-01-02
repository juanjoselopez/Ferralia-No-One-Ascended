/** Base de jefes y subjefes: turnos de ataque, vida máxima y final. */
import { audio } from '../audio/engine';
import type { TextKey } from '../i18n';
import type { GameScene } from '../scenes/game';
import type { BodyBox } from './actor';
import { Enemy, type Hit, type HitResult } from './enemy';
import { BLAZE } from '../config/physics';
import { haste, toughness } from './menace';
import { pressure, tempo } from './tempo';
import { type Finisher, Ultimate } from './ultimate';

/** Lo que la barra de vida necesita saber de un jefe. */
export interface BossView {
  hp: number;
  readonly maxHp: number;
  readonly title: TextKey;
  /** Puntos de la barra, de 0 a 1, donde cambia de fase. */
  readonly marks?: readonly number[];
  /** Si cada fase es una barra entera: en cuál va, desde cero, y cuántas son. */
  readonly rounds?: readonly [now: number, all: number];
}

type Move = (dt: number) => void;

export abstract class Boss extends Enemy implements BossView {
  override readonly scripted = true;
  readonly maxHp: number;
  abstract readonly title: TextKey;
  /** Se llama una sola vez, cuando la vida llega a cero. */
  onEnd?: () => void;
  protected time = 0;
  protected readonly ultimate = new Ultimate(this.game, this);
  private readonly hurry = haste();
  private move?: Move;
  private ended = false;

  constructor(game: GameScene, x: number, y: number, frame: string, box: BodyBox, hp: number) {
    super(game, x, y, frame, box, toughness(hp));
    this.maxHp = this.hp;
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
    if (this.ultimate.busy) this.ultimate.stop();
    this.move = move;
    this.time = ms;
    if (animation) this.loop(animation);
  }

  /** Su ataque final, si en este momento tiene uno. */
  protected finisher(): Finisher | undefined {
    return undefined;
  }

  /** Modo difícil: si ya le toca, suelta su ataque final y después sigue con `then`. Se pregunta al elegir cada ataque. */
  protected unleash(then: () => void): boolean {
    const finisher = this.ultimate.ready ? this.finisher() : undefined;
    if (!finisher) return false;
    this.perform((dt) => this.poise(dt), Infinity);
    this.face(this.towardsPlayer());
    this.ultimate.begin(finisher, then);
    return true;
  }

  /** Qué hace el cuerpo durante el ataque final. */
  protected poise(_dt: number): void {
    this.body.setVelocityX(0);
  }

  override tick(dt: number): void {
    if (this.ended || this.game.player.frozen) {
      this.body.setVelocityX(0);
      return;
    }
    const pose = this.anims.currentAnim?.key;
    const pace = tempo(pose);
    // Solo se apuran las esperas y los avisos; un golpe en curso dura siempre lo mismo.
    const quick = dt * (pace > 1 ? pace * this.hurry : 1) * pressure(pose);
    this.time -= quick;
    this.ultimate.tick(dt);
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
      this.ultimate.stop();
      this.touchDamage = 0;
      this.body.setVelocityX(0);
      audio.sfx('kill');
      this.onEnd?.();
    }
    return 'hurt';
  }
}
