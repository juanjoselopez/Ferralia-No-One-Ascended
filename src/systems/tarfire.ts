/** Charcos de petróleo: una chispa o cualquier fuego los enciende enteros. Arden un rato y después tardan en volver a prender. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { TARFIRE } from '../config/physics';
import { ATLAS } from '../core/assets';
import { overlaps, type Rect, type TileStrip } from '../core/types';
import type { GameScene } from '../scenes/game';
import type { Light } from './gloom';
import { panned } from './hearing';

interface Pool {
  rect: Rect;
  /** Desde que se encendió; negativo si está apagado y esperando. */
  clock: number;
  from: number;
  lit: boolean;
  bite: number;
  flames: Phaser.GameObjects.Sprite[];
  light: Light;
}

export class Tarfire {
  private readonly pools: Pool[];

  constructor(private readonly game: GameScene, mud: readonly TileStrip[]) {
    this.pools = mud.map(([x, y, w]) => {
      const rect = { x: x * TILE, y: y * TILE - 4, w: w * TILE, h: 2 * TILE };
      const light = { x: rect.x + rect.w / 2, y: rect.y - 20, r: rect.w / 2 + 70, on: false };
      game.gloom?.lights.push(light);
      return { rect, clock: 0, from: 0, lit: false, bite: 0, flames: [], light };
    });
  }

  /** Prende el charco que toque, desde ese punto hacia los lados. */
  light(rect: Rect): boolean {
    const pool = this.pools.find((item) => !item.lit && item.clock <= 0 && overlaps(rect, item.rect));
    if (!pool) return false;
    const { x, y, w } = pool.rect;
    pool.lit = true;
    pool.clock = 0;
    pool.from = Math.max(x, Math.min(x + w, rect.x + rect.w / 2));
    pool.light.on = true;
    for (let at = x + TARFIRE.gapPx / 2; at < x + w; at += TARFIRE.gapPx) {
      pool.flames.push(this.game.add.sprite(at, y + 10, ATLAS, 'fx/flame/0').setOrigin(0.5, 1).setDepth(DEPTH.front - 1).setVisible(false).play({ key: 'fx/flame', startFrame: pool.flames.length % 3 }));
    }
    audio.sfx('flare', panned(this.game, pool.from, y));
    return true;
  }

  /** La Chispa alcanza un charco cercano. */
  spark(x: number, y: number, reach: number): boolean {
    return this.light({ x: x - reach, y: y - 10, w: reach * 2, h: reach });
  }

  /** Cuánto lleva ardiendo el charco en ese punto. */
  private age(pool: Pool, x: number): number {
    return pool.clock - (Math.abs(x - pool.from) / TARFIRE.speed) * 1000;
  }

  tick(dt: number): void {
    for (const pool of this.pools) {
      if (!pool.lit) {
        pool.clock -= dt;
        continue;
      }
      pool.clock += dt;
      this.draw(pool);
      this.burn(pool, dt);
      const slowest = (pool.rect.w / TARFIRE.speed) * 1000;
      if (pool.clock < TARFIRE.warnMs + TARFIRE.ms + slowest) continue;
      pool.lit = pool.light.on = false;
      pool.clock = TARFIRE.restMs;
      pool.flames.splice(0).forEach((flame) => flame.destroy());
    }
  }

  /** Primero chisporrotea y después sube: da tiempo de salir. */
  private draw(pool: Pool): void {
    for (const flame of pool.flames) {
      const age = this.age(pool, flame.x);
      const on = age > 0 && age < TARFIRE.warnMs + TARFIRE.ms;
      flame.setVisible(on);
      if (!on) continue;
      const grown = age < TARFIRE.warnMs ? 0.45 : Math.min(1.5, 0.5 + (age - TARFIRE.warnMs) / 160, (TARFIRE.warnMs + TARFIRE.ms - age) / 260);
      flame.setScale(Math.max(0.2, grown)).setAlpha(age < TARFIRE.warnMs ? 0.6 : 0.95);
    }
  }

  private burn(pool: Pool, dt: number): void {
    const { game } = this;
    const hot = (x: number): boolean => {
      const age = this.age(pool, x);
      return age > TARFIRE.warnMs && age < TARFIRE.warnMs + TARFIRE.ms;
    };
    const area = { x: pool.rect.x, y: pool.rect.y - TARFIRE.high, w: pool.rect.w, h: pool.rect.h + TARFIRE.high };
    const { player, combat } = game;
    if (overlaps(area, player.hitbox()) && hot(player.x)) player.hurt(1, player.x + player.facing, false, 'fire');
    game.gas.ignite(area);
    pool.bite -= dt;
    if (pool.bite > 0) return;
    pool.bite = TARFIRE.everyMs;
    for (const enemy of [...combat.enemies]) {
      if (enemy.active && overlaps(area, enemy.hitbox()) && hot(enemy.x)) enemy.takeHit({ damage: TARFIRE.damage, x: enemy.x, y: enemy.y, kind: 'shot', fire: true });
    }
  }
}
