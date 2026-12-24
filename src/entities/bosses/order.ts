/**
 * La Última Orden: puesto de mando que protege una puerta sin nadie detrás.
 * No se mueve. Repite su consigna y con cada una cambia de ataque; al terminar abre la rejilla.
 */
import { audio } from '../../audio/engine';
import { TILE } from '../../config/display';
import { BOSS_TELEGRAPH_MS } from '../../config/physics';
import type { GameScene } from '../../scenes/game';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';

const HP = 50;
const VENT_MS = 2300;
const SPARK_IMMUNE_MS = 8000;
/** Altura de cada cañón sobre el suelo: uno se salta, el otro pasa por encima de quien no salta. */
const LOW_PX = 13;
const HIGH_PX = 50;

export class LastOrder extends Boss {
  readonly title = 'boss.order';
  readonly marks = [0.5];
  private vent = false;
  private turn = 0;
  private done = 0;
  private immune = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'order/idle/0', { w: 84, h: 78, feet: 103 }, HP);
    this.body.setImmovable(true);
    this.face(1);
    this.loop('order/idle');
  }

  begin(): void {
    this.announce();
  }

  private get angry(): boolean {
    return this.vigor <= 0.5;
  }

  protected override act(dt: number): void {
    this.immune -= dt;
    this.body.setVelocityX(0);
    super.act(dt);
  }

  private announce(): void {
    this.vent = false;
    this.touchDamage = 1;
    this.turn++;
    this.done = 0;
    this.game.ui.hint('order.hold', 1300);
    audio.sfx('warn');
    const next = [() => this.lines(), () => this.mortar(), () => this.quake()][(this.turn - 1) % 3];
    this.perform(() => this.time <= 0 && next?.(), BOSS_TELEGRAPH_MS + 450, 'order/idle');
  }

  /** Reparte `count` disparos cada `gap` ms y luego abre la rejilla. */
  private series(count: number, gap: number, fire: (index: number) => void, animation = 'order/fire'): void {
    const total = count * gap + 300;
    this.perform(() => {
      if (Math.floor((total - this.time) / gap) >= this.done && this.done < count) fire(this.done++);
      if (this.time <= 0) this.open(VENT_MS);
    }, total, animation);
  }

  /** Balas altas y bajas en un orden que se puede leer. */
  private lines(): void {
    const order = this.angry ? [LOW_PX, HIGH_PX, LOW_PX, LOW_PX, HIGH_PX, LOW_PX] : [LOW_PX, HIGH_PX, LOW_PX, HIGH_PX];
    this.series(order.length, this.angry ? 520 : 640, (i) => {
      audio.sfx('shoot');
      this.game.combat.hazards.spit(this.x + this.facing * 60, this.y - (order[i] ?? LOW_PX), this.facing * 250, 0, true);
    });
  }

  private mortar(): void {
    this.series(this.angry ? 6 : 4, 430, (i) => this.game.combat.hazards.missile(this.x, this.y - 96, this.game.player.x + (i % 2 ? 34 : -8)), 'order/idle');
  }

  private quake(): void {
    this.series(this.angry ? 4 : 3, 720, () => {
      this.game.fx.shake(5, 160);
      audio.sfx('boom');
      this.game.combat.hazards.wave(this.x + this.facing * 58, this.y, this.facing);
    }, 'order/idle');
  }

  private open(ms: number): void {
    this.vent = true;
    this.touchDamage = 0;
    audio.sfx('gate');
    this.perform(() => this.time <= 0 && this.announce(), this.angry ? ms * 0.85 : ms, 'order/open');
  }

  override shock(): void {
    if (this.immune > 0 || this.vent) return;
    this.immune = SPARK_IMMUNE_MS;
    this.flash(180);
    this.open(1500);
  }

  override takeHit(hit: Hit): HitResult {
    if (!this.vent && !hit.charged) return 'blocked';
    return super.takeHit(hit);
  }
}

/** Columna donde espera, al fondo de la arena. */
export const ORDER_X = 7.5 * TILE;
