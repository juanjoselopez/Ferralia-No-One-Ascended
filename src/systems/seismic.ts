/** Cargas sísmicas: una onda que corre por el suelo hacia los dos lados y no se detiene en los muros. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { NOISE, SEISMIC } from '../config/physics';
import { ATLAS } from '../core/assets';
import { overlaps } from '../core/types';
import type { Enemy } from '../entities/enemy';
import type { GameScene } from '../scenes/game';
import type { Hittable } from './combat';

/** Cada cuánto deja una marca en el suelo, en px. */
const TRACE_PX = 22;

export class Seismic {
  private left = 0;
  private charge?: Phaser.GameObjects.Image | undefined;
  private wave?: { x: number; y: number; far: number; struck: Set<Enemy | Hittable>; trace: number } | undefined;

  constructor(private readonly game: GameScene) {}

  get busy(): boolean {
    return this.charge !== undefined || this.wave !== undefined;
  }

  /** Clava la carga donde pisa Rook. */
  plant(x: number, y: number): void {
    if (this.busy) return;
    audio.sfx('grip');
    this.left = SEISMIC.fuseMs;
    this.charge = this.game.add.image(x, y + 1, ATLAS, 'fx/seismic/0').setOrigin(0.5, 1).setDepth(DEPTH.item);
  }

  tick(dt: number): void {
    if (this.charge) this.burn(dt, this.charge);
    if (this.wave) this.run(dt, this.wave);
  }

  private burn(dt: number, charge: Phaser.GameObjects.Image): void {
    this.left -= dt;
    charge.setFrame(Math.floor(this.left / 90) % 2 ? 'fx/seismic/1' : 'fx/seismic/0');
    if (this.left > 0) return;
    const { x, y } = charge;
    charge.destroy();
    this.charge = undefined;
    audio.sfx('quake');
    this.game.fx.shake(6, 260);
    this.game.fx.puff(x, y - 6, 1.8);
    this.game.noise.make(x, y - 8, NOISE.blast);
    this.wave = { x, y: y - 1, far: 0, struck: new Set(), trace: 0 };
  }

  private run(dt: number, wave: NonNullable<Seismic['wave']>): void {
    const { game } = this;
    const before = wave.far;
    wave.far += (SEISMIC.speed * dt) / 1000;
    wave.trace += wave.far - before;
    for (const side of [-1, 1] as const) {
      const x = wave.x + side * wave.far;
      const rect = { x: Math.min(x, wave.x + side * before) - 6, y: wave.y - 2.4 * TILE, w: wave.far - before + 12, h: 2.6 * TILE };
      if (wave.trace > TRACE_PX) this.mark(x, wave.y, side);
      for (const enemy of [...game.combat.enemies]) {
        if (!enemy.active || wave.struck.has(enemy) || !overlaps(rect, enemy.hitbox())) continue;
        wave.struck.add(enemy);
        enemy.takeHit({ damage: SEISMIC.damage, x: x - side * 20, y: wave.y, kind: 'shot', heavy: true, launch: true });
      }
      for (const target of [...game.combat.hittables]) {
        if (wave.struck.has(target) || !overlaps(rect, target.rect)) continue;
        wave.struck.add(target);
        target.onHit(true, 'seismic');
      }
    }
    if (wave.trace > TRACE_PX) wave.trace = 0;
    if (wave.far > SEISMIC.rangePx) this.wave = undefined;
  }

  /** También se ve pasar por dentro de la roca. */
  private mark(x: number, y: number, side: number): void {
    const spark = this.game.add.sprite(x, y + 1, ATLAS, 'fx/wave/0').setOrigin(0.5, 1).setDepth(DEPTH.fx).setTint(0xffb050).setFlipX(side < 0).play('fx/wave');
    this.game.tweens.add({ targets: spark, alpha: 0, scaleY: 0.3, duration: 260, onComplete: () => spark.destroy() });
  }
}
