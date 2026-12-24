/**
 * Brakk, capataz de Crisol. Martillo y honor: no ataca a quien le da la espalda.
 * A media vida pide que suelten la carga de las cadenas.
 */
import { audio } from '../../audio/engine';
import { TILE } from '../../config/display';
import { BOSS_TELEGRAPH_MS } from '../../config/physics';
import type { GameScene } from '../../scenes/game';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';

const HP = 86;
/** Cuánto espera a que Rook se dé vuelta. */
const PATIENCE_MS = 1300;

export class Brakk extends Boss {
  readonly title = 'boss.brakk';
  readonly marks = [0.5];
  onHalf?: () => void;
  private halved = false;
  private turn = 0;
  private waited = 0;
  /** Con el martillo por delante, los disparos no pasan. */
  private guarded = false;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'brakk/idle/0', { w: 34, h: 56, feet: 83 }, HP);
    this.loop('brakk/idle');
  }

  begin(): void {
    this.approach();
  }

  private approach(): void {
    this.guarded = true;
    this.waited = 0;
    this.perform(() => {
      const { player } = this.game;
      const distance = Math.abs(player.x - this.x);
      this.face(this.towardsPlayer());
      this.body.setVelocityX(distance > 64 ? this.facing * (this.halved ? 104 : 84) : 0);
      this.loop(this.body.velocity.x ? 'brakk/run' : 'brakk/idle');
      if (this.time > 0) return;
      // De espaldas no se golpea a nadie.
      if (player.facing === this.facing && this.waited < PATIENCE_MS) {
        this.waited += 40;
        this.body.setVelocityX(0);
        this.loop('brakk/idle');
        return;
      }
      this.turn++;
      this.guarded = false;
      this.body.setVelocityX(0);
      if (this.halved && this.turn % 4 === 0) this.call();
      else if (distance > 170 || this.turn % 3 === 0) this.charge();
      else if (this.turn % 3 === 1) this.slam();
      else this.leap();
    }, this.halved ? 620 : 860);
  }

  private slam(): void {
    audio.sfx('warn');
    this.perform(() => {
      if (this.time > 0) return;
      this.body.setVelocityX(this.facing * 130);
      this.pound(46);
      this.perform(() => {
        this.body.setVelocityX(0);
        if (this.time <= 0) this.approach();
      }, 820, 'brakk/slam');
    }, BOSS_TELEGRAPH_MS + 60, 'brakk/wind');
  }

  /** El martillo toca el suelo: hiere cerca y suelta olas. */
  private pound(reach: number): void {
    const { combat, fx } = this.game;
    audio.sfx('boom');
    fx.shake(8, 220);
    fx.boom(this.x + this.facing * reach, this.y - 8, 1.1);
    combat.hazards.strike({ x: this.x + this.facing * reach - 34, y: this.y - 54, w: 68, h: 54 }, this.x);
    for (const side of [-1, 1] as const) combat.hazards.wave(this.x + this.facing * reach + side * 14, this.y, side);
  }

  /** Embiste. Contra el muro queda aturdido. */
  private charge(): void {
    audio.sfx('warn');
    this.perform(() => {
      this.setX(this.x + (Math.floor(this.time / 45) % 2 ? 1 : -1));
      if (this.time > 0) return;
      const way = this.facing;
      audio.sfx('roar');
      this.perform(() => {
        this.body.setVelocityX(way * 330);
        this.game.combat.hazards.strike({ x: this.x - 24, y: this.y - 46, w: 48, h: 40 }, this.x - way * 30);
        const wall = way > 0 ? this.x > this.game.room.widthPx - 3 * TILE : this.x < 3 * TILE;
        if (!wall && this.time > 0) return;
        this.body.setVelocityX(0);
        this.game.fx.shake(9, 260);
        audio.sfx('boom');
        this.perform(() => this.time <= 0 && this.approach(), wall ? 1900 : 700, 'brakk/tired');
      }, 1700, 'brakk/charge');
    }, BOSS_TELEGRAPH_MS + 100, 'brakk/wind');
  }

  private leap(): void {
    audio.sfx('warn');
    this.perform(() => {
      if (this.time > 0) return;
      const target = Math.min(this.game.room.widthPx - 4 * TILE, Math.max(4 * TILE, this.game.player.x));
      this.body.setVelocity((target - this.x) * 1.05, -470);
      audio.sfx('jump');
      this.perform(() => {
        if (!this.body.blocked.down || this.time > 2350) return;
        this.body.setVelocityX(0);
        this.pound(0);
        this.perform(() => this.time <= 0 && this.approach(), 950, 'brakk/slam');
      }, 2500, 'brakk/jump');
    }, 480, 'brakk/wind');
  }

  /** Pide que suelten la carga: cae metal en una fila con un hueco. */
  private call(): void {
    audio.sfx('roar');
    const gap = 1 + Math.floor(Math.random() * 6);
    for (let i = 0; i < 8; i++) if (i !== gap) this.game.combat.hazards.jet((3.5 + i * 4.7) * TILE, 900 + i * 70, true);
    this.perform(() => this.time <= 0 && this.approach(), 2300, 'brakk/wind');
  }

  override shock(): void {
    this.flash(120);
  }

  override takeHit(hit: Hit): HitResult {
    const front = Math.sign(hit.x - this.x) === this.facing;
    if (this.guarded && front && hit.kind === 'shot' && !hit.charged) return 'blocked';
    const result = super.takeHit(hit);
    if (!this.halved && this.vigor <= 0.5 && this.hp > 0) {
      this.halved = true;
      this.onHalf?.();
    }
    return result;
  }
}
