/**
 * Los Ausentes: el petróleo que se filtró en el Ala Cerrada tomó la forma de quienes tragó.
 * Son sombra mientras algo los alumbra o los mantiene lejos; cerca y a oscuras, toman cuerpo.
 */
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { LAMP } from '../../config/physics';
import { ATLAS } from '../../core/assets';
import { settings } from '../../core/state';
import type { GameScene } from '../../scenes/game';
import { panned } from '../../systems/hearing';
import type { BodyBox } from '../actor';
import { Enemy, type Hit, type HitResult } from '../enemy';

const SHADE = { speed: 66, nearPx: 78, formMs: 1600, meltMs: 520, awayMs: 3400, alpha: 0.86 } as const;
const BODY = { hp: 12, speed: 96, slow: 0.42, reachPx: 38, warnMs: 480, lungeMs: 280, lunge: 285, restMs: 620 } as const;
/** Cuántas veces vuelve por la espalda antes de juntarse donde nació, y a qué distancia. */
const RETURN = { most: 2, farPx: 176, clearPx: 60 } as const;
const BOX: BodyBox = { w: 18, h: 40, feet: 54 };

type State = 'shade' | 'gone' | 'body';

/** Lo que hay que saber de quien vive en la oscuridad, venga de donde venga la luz. */
export const lit = (game: GameScene, x: number, y: number): boolean => game.lamp.aims(x, y) || (game.gloom?.lit(x, y) ?? !game.gloom);

/** De casco: camina por el suelo. */
export class Absent extends Enemy {
  override readonly flammable: boolean = true;
  override readonly conductive: boolean = false;
  protected mode: State = 'shade';
  /** Qué tan formado está, en ms. */
  protected form = 0;
  private melt = 0;
  private drip = 0;
  private returns = 0;
  private clock = 0;
  private phase: 'walk' | 'warn' | 'lunge' = 'walk';
  protected readonly home: { x: number; y: number };
  private readonly react = (x: number, y: number): void => this.dazzle(x, y);

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'absent/shade/0', BOX, BODY.hp);
    this.home = { x, y };
    this.touchDamage = 0;
    this.setAlpha(SHADE.alpha).setDepth(DEPTH.enemy);
    this.loop('absent/shade');
    game.lamp.onBurst.push(this.react);
    this.once('destroy', () => game.lamp.onBurst.splice(game.lamp.onBurst.indexOf(this.react), 1));
  }

  /** Está tomando cuerpo o ya lo tiene. */
  get solid(): boolean {
    return this.mode === 'body';
  }

  get formed(): number {
    return this.mode === 'body' ? 1 : this.form / this.formMs;
  }

  protected get formMs(): number {
    return SHADE.formMs * (settings.soft ? 1.8 : 1);
  }

  private get pace(): number {
    return settings.soft ? 0.7 : 1;
  }

  protected get lit(): boolean {
    return lit(this.game, this.x, this.y - 24) || lit(this.game, this.x, this.y - 44);
  }

  protected act(dt: number): void {
    this.clock -= dt;
    if (this.mode === 'gone') return this.wait();
    if (this.mode === 'body') return this.hunt();
    this.drift(dt, this.lit);
  }

  // ------------------------------------------------------------- sombra

  /** Se acerca, salvo que la luz la detenga y la deshaga. */
  protected drift(dt: number, bright: boolean): void {
    const { player } = this.game;
    const dx = player.x - this.x;
    this.face(dx);
    if (bright) {
      this.body.setVelocityX(0);
      this.form = Math.max(0, this.form - dt * 2);
      this.melt += dt;
      this.game.lamp.warm(this.x, this.y - 26, this.melt / SHADE.meltMs);
      this.setAlpha(SHADE.alpha * (1 - this.melt / SHADE.meltMs) + 0.1);
      if (this.melt > SHADE.meltMs) this.dissolve();
      return;
    }
    this.melt = Math.max(0, this.melt - dt);
    this.setAlpha(SHADE.alpha);
    this.approach(dx);
    const near = Math.abs(dx) < SHADE.nearPx && Math.abs(player.y - this.y) < 56;
    this.form = Math.max(0, this.form + (near ? dt : -dt * 0.6));
    this.loop(this.form > this.formMs * 0.35 ? 'absent/form' : 'absent/shade');
    this.tellTale(dt, near);
    if (this.form > this.formMs) this.takeShape();
  }

  protected approach(dx: number): void {
    this.body.setVelocityX(Math.abs(dx) > 26 && this.canStep() ? this.facing * SHADE.speed * this.pace : 0);
  }

  /** Primero se oye: pasos lejos, y un goteo que se apura mientras toma cuerpo. */
  private tellTale(dt: number, near: boolean): void {
    this.drip -= dt;
    if (this.drip > 0) return;
    const { game } = this;
    this.drip = near ? Math.max(130, 620 - (this.form / this.formMs) * 500) : 780;
    audio.sfx(near ? 'drip' : 'step', panned(game, this.x, this.y, near ? 1 : 0.6));
  }

  protected takeShape(): void {
    this.mode = 'body';
    this.phase = 'walk';
    this.clock = 420;
    this.touchDamage = 1;
    this.setAlpha(1);
    this.loop('absent/idle');
    audio.sfx('form', panned(this.game, this.x, this.y, settings.soft ? 0.4 : 1));
    this.game.fx.puff(this.x, this.y - 20, 1.6);
    this.game.eco?.fret();
  }

  protected dissolve(): void {
    if (this.mode === 'gone') return;
    this.mode = 'gone';
    this.clock = SHADE.awayMs;
    this.form = this.melt = 0;
    this.setAlpha(0).setVisible(false);
    this.body.setVelocity(0, 0);
    audio.sfx('dissolve', panned(this.game, this.x, this.y, 0.8));
    this.game.fx.puff(this.x, this.y - 20, 1.2);
  }

  /** Deshecha una vez, vuelve por la espalda de quien la alumbró: mirar a un solo lado no alcanza. */
  private behind(): number | undefined {
    const { player, room } = this.game;
    if (settings.soft || !this.game.gloom || this.returns >= RETURN.most || Math.abs(player.y - this.home.y) > 48) return undefined;
    const x = player.x - player.facing * RETURN.farPx;
    const open = x > RETURN.clearPx && x < room.def.width * TILE - RETURN.clearPx && !room.isSolid(x, this.home.y - 20) && this.game.isFirmGround(x, this.home.y);
    return open && !lit(this.game, x, this.home.y - 24) ? x : undefined;
  }

  /** Vuelve a juntarse, siempre a oscuras. */
  private wait(): void {
    if (this.clock > 0) return;
    const { player } = this.game;
    const back = this.behind();
    if (back !== undefined) {
      this.returns++;
      this.body.reset(back, this.home.y);
      this.mode = 'shade';
      this.setVisible(true).setAlpha(0);
      audio.sfx('breath', panned(this.game, back, this.y, 1));
      return;
    }
    if (Math.hypot(player.x - this.home.x, player.y - this.home.y) < 150 || lit(this.game, this.home.x, this.home.y - 24)) return;
    this.body.reset(this.home.x, this.home.y);
    this.mode = 'shade';
    this.setVisible(true).setAlpha(0);
  }

  // ------------------------------------------------------------- cuerpo

  /** Persigue y se abalanza con aviso. La luz lo frena y le abre la guardia. */
  private hunt(): void {
    const { player } = this.game;
    const dx = player.x - this.x;
    const slow = (this.lit ? BODY.slow : 1) * this.pace;
    if (this.phase === 'lunge') {
      this.body.setVelocityX(this.facing * BODY.lunge * slow);
      if (this.clock > 0) return;
      this.phase = 'walk';
      this.clock = BODY.restMs;
      this.loop('absent/idle');
      return;
    }
    if (this.phase === 'warn') {
      this.body.setVelocityX(0);
      if (this.clock > 0) return;
      this.phase = 'lunge';
      this.clock = BODY.lungeMs;
      audio.sfx('slash', panned(this.game, this.x, this.y));
      return this.loop('absent/lunge');
    }
    this.face(dx);
    const go = Math.abs(dx) > BODY.reachPx && this.canStep();
    this.body.setVelocityX(go ? this.facing * BODY.speed * slow : 0);
    this.loop(go ? 'absent/run' : 'absent/idle');
    if (this.clock > 0 || Math.abs(dx) > BODY.reachPx * 2 || Math.abs(player.y - this.y) > 40) return;
    this.phase = 'warn';
    this.clock = BODY.warnMs;
    audio.sfx('warn', panned(this.game, this.x, this.y));
    this.loop('absent/warn');
  }

  /** El Destello deshace a las sombras y aturde a las que ya tienen cuerpo. */
  private dazzle(x: number, y: number): void {
    if (!this.active || Math.hypot(this.x - x, this.y - 24 - y) > LAMP.burstPx) return;
    if (this.mode === 'body') return this.shock(LAMP.stunMs);
    this.dissolve();
  }

  override takeHit(hit: Hit): HitResult {
    if (this.mode !== 'body') return 'ignored';
    const front = Math.sign(hit.x - this.x) === this.facing;
    if (front && this.stunned <= 0 && !this.lit && !hit.heavy && !hit.charged && !hit.blast) return 'blocked';
    return super.takeHit(hit);
  }
}

// ------------------------------------------------------------- del techo

const CEILING = { speed: 88, fallMs: 520 } as const;

/** Del techo: gatea arriba y se deja caer cuando ya tiene cuerpo. Hay que inclinar el Foco. */
export class Dropper extends Absent {
  private readonly roof: number;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y);
    this.roof = y;
    this.body.setAllowGravity(false);
    this.setFlipY(true);
    this.loop('absent/shade');
  }

  protected override drift(dt: number, bright: boolean): void {
    const { player } = this.game;
    const dx = player.x - this.x;
    this.y = this.roof;
    if (bright) return super.drift(dt, true);
    this.setAlpha(SHADE.alpha);
    this.face(dx);
    this.body.setVelocity(Math.abs(dx) > 8 ? Math.sign(dx) * CEILING.speed : 0, 0);
    const near = Math.abs(dx) < 34 && player.y > this.y;
    this.form = Math.max(0, this.form + (near ? dt * 1.4 : -dt * 0.6));
    if (near && Math.floor(this.form / 340) !== Math.floor((this.form - dt * 1.4) / 340)) {
      audio.sfx('drip', panned(this.game, this.x, player.y, 0.9));
      const drop = this.game.add.image(this.x, this.y + 6, ATLAS, 'fx/drop/0').setDepth(DEPTH.fx).setAngle(90);
      this.game.tweens.add({ targets: drop, y: player.y - 4, duration: 320, ease: 'Quad.in', onComplete: () => drop.destroy() });
    }
    if (this.form > this.formMs) this.takeShape();
  }

  protected override takeShape(): void {
    super.takeShape();
    this.setFlipY(false);
    this.body.setAllowGravity(true);
    this.shock(CEILING.fallMs);
  }

  protected override dissolve(): void {
    super.dissolve();
    this.setFlipY(true);
    this.body.setAllowGravity(false);
  }
}

// --------------------------------------------------------------- la fila

const QUEUE = { speed: 124 } as const;

/** La fila: solo avanza cuando nadie la mira. La luz la detiene, pero no la deshace. */
export class Queued extends Absent {
  protected override drift(dt: number, bright: boolean): void {
    if (bright) {
      this.body.setVelocityX(0);
      this.setAlpha(1);
      this.form = Math.max(0, this.form - dt);
      return this.loop('absent/still');
    }
    super.drift(dt, false);
  }

  protected override approach(dx: number): void {
    const blocked = this.game.combat.enemies.some((enemy) => enemy instanceof Queued && enemy !== this && enemy.active && !enemy.solid && (enemy.x - this.x) * dx > 0 && Math.abs(enemy.x - this.x) < TILE * 1.6);
    this.body.setVelocityX(!blocked && Math.abs(dx) > 22 && this.canStep() ? this.facing * QUEUE.speed * (settings.soft ? 0.6 : 1) : 0);
  }
}
