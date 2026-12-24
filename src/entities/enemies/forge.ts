/** Enemigos de Crisol: metal vivo, un fuelle con patas, un yunque que cae y un soldador que cierra salidas. */
import { audio } from '../../audio/engine';
import { TILE } from '../../config/display';
import type { GameScene } from '../../scenes/game';
import { flame } from '../../systems/furnace';
import { Enemy, type Hit, type HitResult } from '../enemy';

const TRAIL = { everyMs: 420, ms: 1500 } as const;

/** Escoria: avanza despacio y deja fuego por donde pasa. */
export class Slag extends Enemy {
  private trail: number = TRAIL.everyMs;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'slag/idle/0', { w: 28, h: 24, feet: 38 }, 6);
    this.face(-1);
  }

  protected act(dt: number): void {
    this.loop('slag/run');
    if (this.grounded && !this.canStep()) this.face(-this.facing);
    else if (Math.abs(this.game.player.x - this.x) > 30 && this.canStep()) this.face(this.towardsPlayer());
    this.body.setVelocityX(this.canStep() ? this.facing * 46 : 0);
    this.trail -= dt;
    if (this.trail > 0 || !this.grounded) return;
    this.trail = TRAIL.everyMs;
    flame(this.game, this.x - this.facing * 14, this.y, TRAIL.ms);
  }
}

const GUST = { reachPx: 190, heightPx: 56, push: 215, warnMs: 480, ms: 1150, restMs: 1500 } as const;

/** Fuellero: casi no hiere, pero empuja. Mientras sopla, los disparos vuelven. */
export class Bellows extends Enemy {
  private mode: 'rest' | 'warn' | 'blow' = 'rest';
  private time: number = 700;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'bellows/idle/0', { w: 36, h: 38, feet: 50 }, 7);
    this.face(-1);
  }

  protected act(dt: number): void {
    this.time -= dt;
    this.body.setVelocityX(0);
    const { player, fx } = this.game;
    const front = (player.x - this.x) * this.facing;
    if (this.mode === 'rest') {
      this.loop('bellows/idle');
      this.face(this.towardsPlayer());
      if (this.time <= 0 && Math.abs(player.x - this.x) < GUST.reachPx && Math.abs(player.y - this.y) < 80) this.set('warn', GUST.warnMs);
    } else if (this.mode === 'warn') {
      this.setX(this.x + (Math.floor(this.time / 50) % 2 ? 0.6 : -0.6));
      if (this.time <= 0) this.set('blow', GUST.ms);
    } else {
      this.loop('bellows/blow');
      if (Math.random() < 0.4) fx.puff(this.x + this.facing * (34 + Math.random() * 120), this.y - 12 - Math.random() * 28, 0.6);
      if (front > 0 && front < GUST.reachPx && player.y > this.y - GUST.heightPx && player.y < this.y + 24) player.wind = this.facing * GUST.push;
      if (this.time <= 0) this.set('rest', GUST.restMs);
    }
  }

  private set(mode: Bellows['mode'], ms: number): void {
    this.mode = mode;
    this.time = ms;
    if (mode !== 'rest') audio.sfx(mode === 'warn' ? 'warn' : 'missile');
  }

  override takeHit(hit: Hit): HitResult {
    const front = Math.sign(hit.x - this.x) === this.facing;
    if (this.mode === 'blow' && front && hit.kind === 'shot' && !hit.charged) return 'blocked';
    const result = super.takeHit(hit);
    if (this.active) this.body.setVelocityX(0);
    return result;
  }
}

const DROP = { widthPx: 34, warnMs: 360, speed: 460, restMs: 2600, riseSpeed: 70 } as const;

/** Yunque: cae sobre quien pasa. En el suelo es un escalón. */
export class Anvil extends Enemy {
  override readonly conductive = false;
  private mode: 'hang' | 'warn' | 'fall' | 'rest' | 'rise' = 'hang';
  private time = 0;
  private readonly home: number;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'anvil/idle/0', { w: 48, h: 32, feet: 39 }, 9);
    this.home = y;
    this.touchDamage = 0;
    this.body.setAllowGravity(false).setImmovable(true);
    this.body.checkCollision.left = this.body.checkCollision.right = false;
    game.physics.add.collider(game.player, this, undefined, () => this.mode !== 'fall' && this.mode !== 'warn' && game.player.body.velocity.y >= 0 && game.player.y < this.body.y + 8 && !game.player.dropping);
  }

  protected act(dt: number): void {
    this.time -= dt;
    const { player, combat, fx } = this.game;
    this.body.setVelocityX(0);
    if (this.mode === 'hang') {
      this.body.setVelocityY(0);
      if (Math.abs(player.x - this.x) < DROP.widthPx && player.y > this.y + 20 && player.y - this.y < 14 * TILE) this.set('warn', DROP.warnMs);
    } else if (this.mode === 'warn') {
      this.setX(this.x + (Math.floor(this.time / 40) % 2 ? 1 : -1));
      if (this.time <= 0) this.set('fall', 1600);
    } else if (this.mode === 'fall') {
      this.body.setVelocityY(DROP.speed);
      combat.hazards.strike({ x: this.x - 22, y: this.y - 16, w: 44, h: 18 }, this.x);
      if (!this.body.blocked.down && this.time > 0) return;
      this.body.setVelocityY(0);
      audio.sfx('boom');
      fx.shake(4, 130);
      fx.puff(this.x - 22, this.y - 4);
      fx.puff(this.x + 22, this.y - 4);
      this.set('rest', DROP.restMs);
    } else if (this.mode === 'rest') {
      if (this.time <= 0) this.set('rise', 0);
    } else {
      this.body.setVelocityY(-DROP.riseSpeed);
      if (this.y > this.home) return;
      this.set('hang', 0);
    }
  }

  private set(mode: Anvil['mode'], ms: number): void {
    this.mode = mode;
    this.time = ms;
    if (mode === 'warn') audio.sfx('warn');
    this.loop(mode === 'warn' || mode === 'fall' ? 'anvil/fall' : 'anvil/idle');
  }

  override takeHit(hit: Hit): HitResult {
    if (this.mode === 'fall') return 'blocked';
    const result = super.takeHit(hit);
    if (this.active) this.body.setVelocityX(0);
    return result;
  }
}

/** Soldador: suelda la salida y después viene por Rook con el soplete. */
export class Welder extends Enemy {
  private mode: 'walk' | 'warn' | 'burn' | 'rest' = 'walk';
  private time = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'welder/idle/0', { w: 24, h: 44, feet: 54 }, 10);
    this.face(-1);
  }

  protected act(dt: number): void {
    this.time -= dt;
    const { player, combat, fx } = this.game;
    const distance = Math.abs(player.x - this.x);
    if (this.mode === 'walk') {
      this.face(this.towardsPlayer());
      this.loop('welder/run');
      this.body.setVelocityX(distance > 40 && this.canStep() ? this.facing * 72 : 0);
      if (distance < 56 && Math.abs(player.y - this.y) < 40) this.set('warn', 430, 'welder/idle');
      return;
    }
    this.body.setVelocityX(0);
    if (this.mode === 'warn') {
      if (Math.random() < 0.3) fx.spark(this.x + this.facing * 26, this.y - 24);
      if (this.time <= 0) {
        audio.sfx('missile');
        this.set('burn', 640, 'welder/torch');
      }
    } else if (this.mode === 'burn') {
      const reach = 24 + (1 - this.time / 640) * 46;
      if (Math.random() < 0.5) fx.boom(this.x + this.facing * (24 + Math.random() * reach), this.y - 24, 0.4);
      combat.hazards.strike({ x: this.facing > 0 ? this.x + 14 : this.x - 14 - reach, y: this.y - 34, w: reach, h: 22 }, this.x);
      if (this.time <= 0) this.set('rest', 900, 'welder/idle');
    } else if (this.time <= 0) this.mode = 'walk';
  }

  private set(mode: Welder['mode'], ms: number, animation: string): void {
    this.mode = mode;
    this.time = ms;
    if (mode === 'warn') audio.sfx('warn');
    this.loop(animation);
  }

  override takeHit(hit: Hit): HitResult {
    // La careta aguanta los disparos de frente.
    if (hit.kind === 'shot' && !hit.charged && Math.sign(hit.x - this.x) === this.facing && this.mode !== 'rest') return 'blocked';
    return super.takeHit(hit);
  }
}
