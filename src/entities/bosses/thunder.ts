/**
 * El Trueno. No se le puede hacer daño, ni hace falta: lo que hay que romper es el collar.
 * Cada antena levantada llama al rayo y abre una traba. Cuando pasa volando bajo, las baja a todas.
 */
import { audio } from '../../audio/engine';
import { TILE } from '../../config/display';
import type { GameScene } from '../../scenes/game';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';
import { orb } from '../enemies/current';

/** La vida es la del collar: una cuarta parte por traba. */
const HP = 100;
export const LATCHES = 4;
const FLOAT = { y: 9.6, ms: 1700, swayPx: 34 } as const;
const FEATHERS = { warnMs: 620, count: 6, everyMs: 170, speed: 190 } as const;
const GUST = { warnMs: 640, ms: 1500, push: 165 } as const;
const SWOOP = { warnMs: 820, speed: 330, y: 16.4 } as const;

export class Thunder extends Boss {
  readonly title = 'boss.thunder';
  readonly marks = [0.25, 0.5, 0.75];
  override readonly conductive = false;
  /** Pasó rozando el suelo: las antenas bajan. */
  onSwoop?: (x: number) => void;
  onLatch?: (left: number) => void;
  private turn = 0;
  private clock = 0;
  private told = 0;
  private broken = 0;

  constructor(game: GameScene, private readonly homeX: number) {
    super(game, homeX, FLOAT.y * TILE, 'thunder/bound/0', { w: 60, h: 60, feet: 104 }, HP);
    this.element = 'shock';
    this.touchDamage = 0;
    this.body.setAllowGravity(false);
    this.loop('thunder/bound');
  }

  begin(): void {
    this.float();
  }

  /** Trabas que quedan. */
  get left(): number {
    return LATCHES - this.broken;
  }

  /** Un rayo abrió una traba. */
  unlatch(): void {
    if (this.hp <= 0) return;
    this.broken++;
    this.flash(200);
    this.game.fx.shake(6, 260);
    audio.sfx('boom');
    const { x, y } = this.middle;
    this.game.fx.boom(x, y - 30, 1.2);
    this.onLatch?.(this.left);
    super.takeHit({ damage: this.broken >= LATCHES ? this.hp : this.maxHp / LATCHES, x: this.x - 10, y: this.y, kind: 'shot' });
  }

  override tick(dt: number): void {
    this.clock += dt;
    super.tick(dt);
    if (this.game.player.frozen || this.hp <= 0) this.body.setVelocity(0, 0);
  }

  // ------------------------------------------------------------ turnos

  private get pace(): number {
    return 1 - this.broken * 0.13;
  }

  private float(): void {
    this.touchDamage = 0;
    this.perform(() => {
      const x = this.homeX + Math.sin(this.clock / 900) * FLOAT.swayPx;
      this.body.setVelocity((x - this.x) * 2, (FLOAT.y * TILE + Math.sin(this.clock / 420) * 8 - this.y) * 3);
      if (this.time > 0) return;
      const turn = this.turn++;
      if (turn % 3 === 2) return this.swoop();
      if (turn % 3 === 1) return this.gust();
      this.feathers();
    }, FLOAT.ms * this.pace, 'thunder/bound');
  }

  private feathers(): void {
    audio.sfx('warn');
    let left = FEATHERS.count + this.broken * 2;
    this.perform(() => {
      this.body.setVelocity(0, 0);
      if (this.time > 0) return;
      if (left-- <= 0) return this.float();
      const { player } = this.game;
      const x = this.x + (left % 2 ? 46 : -46);
      const aim = Math.atan2(player.y - 20 - this.y + 50, player.x - x) + (Math.random() - 0.5) * 0.5;
      orb(this.game, x, this.y - 50, Math.cos(aim) * FEATHERS.speed, Math.sin(aim) * FEATHERS.speed);
      audio.sfx('zap');
      this.time = FEATHERS.everyMs;
    }, FEATHERS.warnMs, 'thunder/cry');
  }

  /** Bate las alas: no hiere, pero no deja quedarse donde uno quiere. */
  private gust(): void {
    this.perform(() => {
      this.body.setVelocity(0, 0);
      if (this.time > 0) return;
      const way = this.game.player.x > this.x ? 1 : -1;
      audio.sfx('gust');
      let puff = 0;
      this.perform(() => {
        const { player, fx } = this.game;
        if (!player.dashing) player.wind += way * GUST.push;
        if ((puff += 1) % 9 === 0) fx.gust(this.x + way * 60, this.y + 20 + (puff % 5) * 14, way);
        if (this.time <= 0) this.float();
      }, GUST.ms, 'thunder/strike');
    }, GUST.warnMs, 'thunder/cry');
  }

  /** Cruza la sala rasante, de lado a lado, y se lleva por delante lo que esté levantado. */
  private swoop(): void {
    const from = this.game.player.x > this.homeX ? -1 : 1;
    audio.sfx('warn');
    this.perform(() => {
      const x = (from < 0 ? 4 : 36) * TILE;
      this.body.setVelocity((x - this.x) * 4, (FLOAT.y * TILE - 20 - this.y) * 4);
      if (this.time > 0) return;
      audio.sfx('dash');
      this.touchDamage = 1;
      this.perform(() => {
        this.face(-from);
        this.body.setVelocity(-from * SWOOP.speed, (SWOOP.y * TILE - this.y) * 6);
        this.onSwoop?.(this.x);
        const done = from < 0 ? this.x > 36 * TILE : this.x < 4 * TILE;
        if (done) this.float();
      }, 4000, 'thunder/strike');
    }, SWOOP.warnMs, 'thunder/cry');
  }

  /** Golpearlo no sirve. Y a Rook, además, no le parece bien. */
  override takeHit(hit: Hit): HitResult {
    this.game.fx.spark(hit.x, hit.y);
    if (this.game.time.now > this.told) {
      this.told = this.game.time.now + 9000;
      this.game.ui.hint('hint.collar', 5000);
    }
    return 'blocked';
  }
}
