/** Impulso de fase: quien atraviesa a un enemigo lo deja sin aire. */
import { PHASE } from '../config/voltage';
import { audio } from '../audio/engine';
import { overlaps } from '../core/types';
import type { Enemy } from '../entities/enemy';
import type { GameScene } from '../scenes/game';
import { panned } from './hearing';

export class PhaseDash {
  private readonly struck = new Set<Enemy>();
  private running = false;

  constructor(private readonly game: GameScene) {}

  tick(): void {
    const { player, combat, volts } = this.game;
    if (!player.phasing) {
      this.running = false;
      return;
    }
    if (!this.running) this.struck.clear();
    this.running = true;
    for (const enemy of [...combat.enemies]) {
      if (!enemy.active || this.struck.has(enemy) || !overlaps(enemy.hitbox(), player.hitbox())) continue;
      this.struck.add(enemy);
      const { x, y } = enemy.middle;
      volts.zap(x - 16, y - 14, x + 16, y + 14);
      audio.sfx('zap', panned(this.game, x, y));
      // Lo atraviesa: el golpe le llega por la espalda y ningún escudo sirve.
      enemy.takeHit({ damage: PHASE.damage, x: x - enemy.facing * 30, y, kind: 'melee' });
      if (enemy.active && !enemy.scripted) enemy.shock(PHASE.stunMs);
    }
  }
}
