/** Fuego que Rook deja en el suelo: quema a quien lo pisa, enciende el gas y el petróleo, y se apaga solo. No hiere a Rook. */
import type * as Phaser from 'phaser';
import { STOKE, TRAIL } from '../config/arms';
import { DEPTH } from '../config/display';
import { ATLAS } from '../core/assets';
import { overlaps, type Rect } from '../core/types';
import type { Enemy } from '../entities/enemy';
import type { GameScene } from '../scenes/game';

interface Ember {
  sprite: Phaser.GameObjects.Sprite;
  rect: Rect;
  left: number;
  bite: number;
}

export class Embers {
  private list: Ember[] = [];
  /** Cuántos golpes de fuego lleva encima cada quien, y hasta cuándo se recuerdan. */
  private readonly heat = new Map<Enemy, { hits: number; until: number }>();

  constructor(private readonly game: GameScene) {}

  /** Deja una llama en el suelo bajo ese punto. En el aire, cae. */
  drop(x: number, y: number): void {
    const { room, water } = this.game;
    const floor = room.floorBelow(x, y - 6);
    if (floor - y > 90 || water?.at(x, floor - 6)) return;
    const sprite = this.game.add.sprite(x, floor + 1, ATLAS, 'fx/flame/0').setOrigin(0.5, 1).setDepth(DEPTH.item).play({ key: 'fx/flame', startFrame: Math.floor(Math.random() * 3) });
    this.list.push({ sprite, rect: { x: x - TRAIL.halfPx, y: floor - TRAIL.high, w: TRAIL.halfPx * 2, h: TRAIL.high }, left: TRAIL.ms, bite: 0 });
  }

  /** Avivar: suma un golpe de fuego. Devuelve true cuando toca estallar. */
  stoke(enemy: Enemy): boolean {
    const now = this.game.time.now;
    const past = this.heat.get(enemy);
    const hits = past && past.until > now ? past.hits + 1 : 1;
    if (hits >= STOKE.hits) return this.heat.delete(enemy);
    this.heat.set(enemy, { hits, until: now + STOKE.memoryMs });
    return false;
  }

  tick(dt: number): void {
    const { combat, gas, time } = this.game;
    this.list = this.list.filter((ember) => {
      ember.left -= dt;
      ember.bite -= dt;
      const fade = Math.min(1, ember.left / 400);
      ember.sprite.setScale(0.9 * fade, (0.85 + Math.sin(time.now / 90 + ember.rect.x) * 0.1) * fade);
      gas.ignite(ember.rect);
      this.game.tarfire?.light(ember.rect);
      if (ember.bite <= 0) {
        ember.bite = TRAIL.everyMs;
        for (const enemy of [...combat.enemies]) {
          if (enemy.active && overlaps(ember.rect, enemy.hitbox())) enemy.takeHit({ damage: TRAIL.damage, x: ember.sprite.x, y: ember.sprite.y, kind: 'melee', fire: true, weapon: 'lance' });
        }
      }
      if (ember.left > 0) return true;
      ember.sprite.destroy();
      return false;
    });
  }
}
