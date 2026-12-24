/** Disco sierra: sale con el Impulso, rebota en los muros y vuelve al guantelete. Corta sogas. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH } from '../config/display';
import { DISC } from '../config/physics';
import { ATLAS } from '../core/assets';
import { overlaps } from '../core/types';
import type { Enemy } from '../entities/enemy';
import type { GameScene } from '../scenes/game';
import type { Hittable } from './combat';
import { around } from './hazards';

export class SawDisc {
  private sprite?: Phaser.GameObjects.Sprite | undefined;
  private vx = 0;
  private vy = 0;
  private left = 0;
  private bounces = 0;
  private rest = 0;
  private back = false;
  private struck = new Set<Enemy | Hittable>();

  constructor(private readonly game: GameScene) {}

  /** Solo hay uno: se lanza de nuevo cuando vuelve. */
  throw(x: number, y: number, direction: 1 | -1): boolean {
    if (this.sprite || this.rest > 0) return false;
    this.sprite = this.game.add.sprite(x, y, ATLAS, 'fx/sawdisc/0').setDepth(DEPTH.fx).play('fx/sawdisc');
    [this.vx, this.vy] = [direction * DISC.speed, 0];
    this.left = DISC.outMs;
    this.bounces = DISC.bounces;
    this.back = false;
    this.struck.clear();
    audio.sfx('slash');
    return true;
  }

  tick(dt: number): void {
    this.rest -= dt;
    const { sprite, game } = this;
    if (!sprite) return;
    const { player, room } = game;
    this.left -= dt;
    if (!this.back && this.left <= 0) this.turnBack();
    if (this.back) {
      const [dx, dy] = [player.x - sprite.x, player.y - 22 - sprite.y];
      const far = Math.hypot(dx, dy) || 1;
      if (far < 20) return this.catch();
      [this.vx, this.vy] = [(dx / far) * DISC.backSpeed, (dy / far) * DISC.backSpeed];
    }
    const [nx, ny] = [sprite.x + (this.vx * dt) / 1000, sprite.y + (this.vy * dt) / 1000];
    // A la vuelta atraviesa los muros: nunca se pierde.
    if (!this.back && room.isSolid(nx, ny)) {
      if (room.isSolid(nx, sprite.y)) this.vx *= -1;
      if (room.isSolid(sprite.x, ny)) this.vy *= -1;
      game.fx.spark(sprite.x, sprite.y);
      audio.sfx('clank');
      if (this.bounces-- <= 0) this.turnBack();
      return;
    }
    sprite.setPosition(nx, ny);
    this.cut(sprite);
  }

  private turnBack(): void {
    this.back = true;
    this.struck.clear();
  }

  private catch(): void {
    this.sprite?.destroy();
    this.sprite = undefined;
    this.rest = DISC.restMs;
    audio.sfx('grip');
  }

  private cut({ x, y }: Phaser.GameObjects.Sprite): void {
    const { combat, fx } = this.game;
    const box = around(x, y, 11);
    for (const enemy of [...combat.enemies]) {
      if (!enemy.active || this.struck.has(enemy) || !overlaps(box, enemy.hitbox())) continue;
      this.struck.add(enemy);
      const result = enemy.takeHit({ damage: DISC.damage, x: x - Math.sign(this.vx) * 14, y, kind: 'shot', heavy: true });
      fx.spark(x, y);
      audio.sfx(result === 'hurt' ? 'hit' : 'clank');
    }
    for (const target of [...combat.hittables]) {
      if (this.struck.has(target) || !overlaps(box, target.rect)) continue;
      this.struck.add(target);
      target.onHit(false, 'cut');
    }
  }
}
