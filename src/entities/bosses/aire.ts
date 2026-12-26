/**
 * Aire. Un vencejo que no toca el suelo desde los cinco años. Cruza en picada y levanta formularios.
 * Con el Canje, Rook queda arriba y él, abajo: no sabe qué se hace con los pies.
 */
import * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import type { GameScene } from '../../scenes/game';
import { bead } from '../../systems/beads';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';

const HP = 176;
const HOVER = { ms: 1250, speed: 120, row: 7.4 } as const;
const DIVE = { warnMs: 640, speed: 430, upMs: 520 } as const;
const STORM = { warnMs: 520, waves: 3, everyMs: 720, speed: 205, rows: [18.2, 16.4, 14.4, 12.2, 10] } as const;
const GALE = { ms: 2600, push: 78, everyMs: 210 } as const;
/** Abajo: cuánto tarda en despegar, y cuánto más duele. */
const DOWN = { ms: 2900, factor: 1.8 } as const;

export class Aire extends Boss {
  readonly title = 'boss.air';
  readonly marks = [0.5];
  onHalf?: () => void;
  /** La primera vez que pisa. */
  onDown?: () => void;
  private half = false;
  private turn = 0;
  private down = false;
  private side: 1 | -1 = 1;
  private readonly line: Phaser.GameObjects.Graphics;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'aire/fly/0', { w: 40, h: 26, feet: 50 }, HP);
    this.body.setAllowGravity(false);
    this.line = game.add.graphics().setDepth(DEPTH.fx);
    this.once('destroy', () => this.line.destroy());
    this.loop('aire/fly');
  }

  override get graspable(): boolean {
    return !this.down;
  }

  begin(): void {
    this.hover();
  }

  /** Va y viene por arriba, siempre a un tiro de cadena. */
  private hover(): void {
    this.down = false;
    this.touchDamage = 1;
    this.line.clear();
    this.setAngle(0);
    this.body.setAllowGravity(false);
    this.perform(() => {
      const { player } = this.game;
      const goal = Phaser.Math.Clamp(player.x + this.side * 118, 3 * TILE, 37 * TILE);
      const gap = goal - this.x;
      if (Math.abs(gap) < 14) this.side = this.side > 0 ? -1 : 1;
      this.face(gap);
      const height = HOVER.row * TILE + Math.sin(this.game.time.now / 260) * 12;
      this.body.setVelocity(Phaser.Math.Clamp(gap * 3, -HOVER.speed, HOVER.speed) * (this.half ? 1.35 : 1), (height - this.y) * 4);
      if (this.time > 0) return;
      const turn = this.turn++;
      if (turn % 4 === 1) return this.storm();
      if (this.half && turn % 4 === 3) return this.gale();
      this.dive(this.half ? 2 : 1);
    }, this.half ? HOVER.ms * 0.65 : HOVER.ms, 'aire/fly');
  }

  /** Marca la línea y la cruza. */
  private dive(times: number): void {
    const { player } = this.game;
    const aim = { x: player.x, y: Math.min(18.6 * TILE, player.y - 10) };
    this.face(aim.x - this.x);
    audio.sfx('warn');
    this.perform(() => {
      this.body.setVelocity(0, -14);
      this.line.clear().lineStyle(2, 0xf0e8d0, 0.35 + 0.4 * Math.abs(Math.sin(this.time / 60))).lineBetween(this.x, this.y - 12, aim.x, aim.y);
      if (this.time > 0) return;
      this.line.clear();
      const angle = Math.atan2(aim.y - this.y + 12, aim.x - this.x);
      this.setAngle((this.facing > 0 ? angle : Math.PI + angle) * Phaser.Math.RAD_TO_DEG * 0.8);
      audio.sfx('dash');
      this.perform(() => {
        this.body.setVelocity(Math.cos(angle) * DIVE.speed, Math.sin(angle) * DIVE.speed);
        if (this.y < 18.4 * TILE && this.time > 0) return;
        // Roza el suelo y no lo toca: sigue de largo y sube.
        this.setAngle(0);
        this.perform(() => {
          this.body.setVelocity(this.facing * 230, -300);
          if (this.time > 0 && !this.body.blocked.left && !this.body.blocked.right) return;
          if (times > 1) this.dive(times - 1);
          else this.hover();
        }, DIVE.upMs, 'aire/fly');
      }, 1100, 'aire/dive');
    }, this.half ? DIVE.warnMs * 0.75 : DIVE.warnMs, 'aire/warn');
  }

  /** Formularios en fila, con un renglón en blanco por donde pasar. */
  private storm(): void {
    let left: number = STORM.waves + (this.half ? 2 : 0);
    let from = this.x > 20 * TILE ? -1 : 1;
    let blank = Math.floor(Math.random() * 3);
    this.perform(() => {
      this.body.setVelocity(0, (5.4 * TILE - this.y) * 3);
      if (this.time > 0) return;
      if (left-- <= 0) return this.hover();
      const x = from > 0 ? 1.6 * TILE : 38.4 * TILE;
      STORM.rows.forEach((row, i) => i !== blank && i !== blank + 1 && bead(this.game, x, row * TILE, from * STORM.speed, 0, { frame: 'fx/sheet/0', lastMs: 3600, radius: 7 }));
      audio.sfx('paper');
      blank = (blank + 1 + Math.floor(Math.random() * 2)) % 4;
      if (this.half) from = -from;
      this.time = STORM.everyMs;
    }, STORM.warnMs, 'aire/gust');
  }

  /** Aletea: el viento empuja y caen plumas. */
  private gale(): void {
    const { player } = this.game;
    const push = player.x > 20 * TILE ? 1 : -1;
    let next = 0;
    audio.sfx('gust');
    this.perform((dt) => {
      this.body.setVelocity(0, (6 * TILE - this.y) * 3);
      if (player.grounded || !player.dashing) player.wind += push * GALE.push;
      next -= dt;
      if (next <= 0) {
        next = GALE.everyMs;
        bead(this.game, (2 + Math.random() * 36) * TILE, 2 * TILE, push * 40, 120, { frame: 'fx/feather/0', gravity: 90, lastMs: 4200 });
        this.game.fx.gust(player.x - push * 60, player.y - 30 - Math.random() * 40, push);
      }
      if (this.time <= 0) this.hover();
    }, GALE.ms, 'aire/gust');
  }

  /** Cambiar de lugar con él es dejarlo en el suelo. */
  override swapTo(x: number, feet: number): void {
    this.body.reset(x, feet);
    this.down = true;
    this.touchDamage = 0;
    this.line.clear();
    this.setAngle(0);
    this.body.setAllowGravity(true).setVelocity(0, 0);
    this.game.fx.shake(4, 150);
    this.onDown?.();
    delete this.onDown;
    this.perform(() => {
      this.body.setVelocityX(0);
      if (this.time > 0) return;
      this.body.setAllowGravity(false).setVelocityY(-260);
      this.hover();
    }, DOWN.ms, 'aire/fallen');
  }

  override takeHit(hit: Hit): HitResult {
    const result = super.takeHit(this.down ? { ...hit, damage: hit.damage * DOWN.factor } : hit);
    if (this.half || this.vigor > 0.5 || this.hp <= 0) return result;
    this.half = true;
    this.onHalf?.();
    return result;
  }

  resume(): void {
    this.turn = 3;
    this.hover();
  }
}
