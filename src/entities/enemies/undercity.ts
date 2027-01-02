/** Enemigos del Subsuelo. Cada uno pide una respuesta distinta. */
import { audio } from '../../audio/engine';
import { COLOR, DEPTH } from '../../config/display';
import type { GameScene } from '../../scenes/game';
import { PERSON_FEET } from '../actor';
import { Enemy, type Hit, type HitResult } from '../enemy';

/** Un Lodo no se aleja más que esto de donde nació: así no espera a nadie al borde de un salto. */
const BLOB_LEASH_PX = 76;

/** Lodo: salta hacia Rook y, al partirse con la llave, deja dos crías. El guantelete lo disuelve entero. */
export class Blob extends Enemy {
  private rest = 500;
  private readonly home: number;

  constructor(game: GameScene, x: number, y: number, private readonly small = false) {
    super(game, x, y, 'blob/idle/0', { w: 24, h: 18, feet: 28 }, small ? 2 : 4);
    this.home = x;
    if (small) this.setScale(0.65);
  }

  protected act(dt: number): void {
    if (!this.grounded) return this.loop('blob/leap');
    this.body.setVelocityX(0);
    this.loop('blob/idle');
    this.rest -= dt;
    if (this.rest > 0) return;
    this.rest = 900;
    this.face(this.towardsPlayer());
    // No se lanza al agua: ahí se desharía.
    const safe = this.game.isFirmGround(this.x + this.facing * 60, this.y) && Math.abs(this.x + this.facing * 50 - this.home) < (this.small ? 400 : BLOB_LEASH_PX);
    this.body.setVelocity(safe ? this.facing * 95 : 0, -250);
  }

  override takeHit(hit: Hit): HitResult {
    const splits = !this.small && hit.kind !== 'shot' && this.hp - hit.damage <= 0;
    const { x, y } = this;
    const result = super.takeHit(hit);
    if (splits) {
      for (const side of [-1, 1]) {
        const child = this.game.adopt(new Blob(this.game, x + side * 10, y - 6, true));
        child.body.setVelocity(side * 110, -190);
      }
    }
    return result;
  }
}

/** Lo más rápido que una Araña vuelve a su columna. */
const SWAY_PX_S = 60;

/** Araña de tubería: espera en el techo y cae cuando alguien pasa debajo. */
export class Crawler extends Enemy {
  private readonly top: number;
  /** Columna de la que cuelga. Un golpe la corre; siempre vuelve. */
  private readonly home: number;
  private readonly wire;
  private mode: 'wait' | 'warn' | 'fall' | 'stay' | 'climb' = 'wait';
  private time = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'crawler/idle/0', { w: 26, h: 20, feet: 28 }, 4);
    this.top = y;
    this.home = x;
    this.body.setAllowGravity(false);
    this.wire = game.add.graphics().setDepth(DEPTH.enemy - 1);
    this.once('destroy', () => this.wire.destroy());
  }

  protected act(dt: number): void {
    this.time -= dt;
    this.loop('crawler/idle');
    const { player } = this.game;
    this[this.mode](player.x, player.y);
    this.wire.clear().lineStyle(1, COLOR.grey).lineBetween(this.x, this.top - 26, this.x, this.y - 24);
  }

  private set(mode: Crawler['mode'], ms: number): void {
    this.mode = mode;
    this.time = ms;
  }

  private wait(px: number, py: number): void {
    this.body.setVelocity(this.homeward(), 0);
    if (Math.abs(px - this.x) > 44 || py < this.y) return;
    audio.sfx('warn');
    this.set('warn', 320);
  }

  /** Velocidad para volver a su hilo. */
  private homeward(): number {
    return Math.max(-SWAY_PX_S, Math.min(SWAY_PX_S, (this.home - this.x) * 5));
  }

  private warn(): void {
    this.x += Math.sin(this.time / 12) * 0.8;
    if (this.time <= 0) this.set('fall', 1500);
  }

  private fall(): void {
    this.body.setVelocityY(330);
    if (!this.body.blocked.down && this.time > 0) return;
    this.game.fx.puff(this.x, this.y);
    audio.sfx('land');
    this.set('stay', 1100);
  }

  private stay(): void {
    this.body.setVelocityY(0);
    if (this.time <= 0) this.set('climb', 3000);
  }

  private climb(): void {
    this.body.setVelocity(this.homeward(), -85);
    if (this.y <= this.top || this.time <= 0) this.set('wait', 0);
  }
}

/** Medidor: blindado mientras apunta. Se abre para disparar; la Chispa lo obliga a abrirse. */
export class Meter extends Enemy {
  private opened = false;
  private time = 900;
  private burst = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'meter/closed/0', { w: 28, h: 36, feet: 43 }, 6);
    this.body.setImmovable(true);
    this.face(-1);
  }

  protected act(dt: number): void {
    this.time -= dt;
    this.body.setVelocityX(0);
    if (!this.opened) {
      this.face(this.towardsPlayer());
      if (this.time <= 0) this.toggle(true, 1700);
      return;
    }
    // Tres gotas a distintas alturas: una se salta, otra se esquiva quieto.
    const due = Math.floor((1700 - this.time) / 380);
    if (due > this.burst && this.burst < 3) {
      this.game.combat.hazards.spit(this.x + this.facing * 20, this.y - 18, this.facing * 190, [-30, 0, -90][this.burst] ?? 0);
      this.burst++;
    }
    if (this.time <= 0) this.toggle(false, 1500);
  }

  private toggle(opened: boolean, ms: number): void {
    this.opened = opened;
    this.time = ms;
    this.burst = 0;
    this.loop(opened ? 'meter/open' : 'meter/closed');
    if (opened) audio.sfx('warn');
  }

  override shock(ms: number): void {
    super.shock(ms);
    this.toggle(true, ms);
    this.burst = 3;
  }

  override takeHit(hit: Hit): HitResult {
    if (!this.opened) return 'blocked';
    const result = super.takeHit(hit);
    if (this.active) this.body.setVelocityX(0);
    return result;
  }
}

/** Cobrador: desvía la llave de frente y responde con una estocada. Se le vence tras su ataque o por la espalda. */
export class Collector extends Enemy {
  private mode: 'walk' | 'wind' | 'lunge' | 'tired' = 'walk';
  private time = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'collector/idle/0', { w: 18, h: 36, feet: PERSON_FEET }, 8);
    this.face(-1);
  }

  protected act(dt: number): void {
    this.time -= dt;
    const { player } = this.game;
    const distance = Math.abs(player.x - this.x);
    if (this.mode === 'walk') {
      this.face(this.towardsPlayer());
      this.body.setVelocityX(distance > 60 && this.canStep() ? this.facing * 70 : 0);
      this.loop(this.body.velocity.x ? 'collector/run' : 'collector/idle');
      if (distance < 92 && Math.abs(player.y - this.y) < 50 && this.time < -500) this.wind();
    } else if (this.mode === 'wind') {
      this.body.setVelocityX(0);
      if (this.time > 0) return;
      this.set('lunge', 260, 'collector/lunge');
      this.body.setVelocityX(this.facing * 270);
      audio.sfx('slash');
    } else if (this.mode === 'lunge') {
      if (!this.canStep()) this.body.setVelocityX(0);
      if (this.time <= 0) this.set('tired', 900, 'collector/idle');
    } else {
      this.body.setVelocityX(0);
      if (this.time <= 0) this.set('walk', 0, 'collector/idle');
    }
  }

  private wind(): void {
    audio.sfx('warn');
    this.set('wind', 430, 'collector/wind');
  }

  private set(mode: Collector['mode'], ms: number, animation: string): void {
    this.mode = mode;
    this.time = ms;
    this.loop(animation);
  }

  override takeHit(hit: Hit): HitResult {
    const guarded = !hit.heavy && hit.kind === 'melee' && this.mode === 'walk' && this.stunned <= 0 && Math.sign(hit.x - this.x) === this.facing;
    if (!guarded) return super.takeHit(hit);
    this.wind();
    return 'blocked';
  }
}
