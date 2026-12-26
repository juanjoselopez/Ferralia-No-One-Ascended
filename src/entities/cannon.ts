/**
 * Cañón Hacedor: lo que fundió el Yermo, del tamaño de una mano. Una sola carga por Faro.
 * Nadie obliga a usarlo, y el juego se acuerda de si se usó.
 */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { CANNON } from '../config/deep';
import { DEPTH } from '../config/display';
import { state } from '../core/state';
import { overlaps } from '../core/types';
import type { GameScene } from '../scenes/game';
import { input } from '../systems/input';
import type { Player } from './player';

/** Queda registrado la primera vez: lo mira el capítulo 12. */
export const FIRED = 'maker.fired';

export class Cannon {
  private held = 0;
  /** Ya avisó que no le queda carga; vuelve a avisar al soltar. */
  private told = false;
  private readonly glow: Phaser.GameObjects.Graphics;

  constructor(private readonly game: GameScene, private readonly rook: Player) {
    this.glow = game.add.graphics().setDepth(DEPTH.fx + 1);
  }

  reset(): void {
    this.held = 0;
    this.glow.clear();
  }

  /** Devuelve true mientras junta fuerza: nada más se mueve. */
  tick(dt: number): boolean {
    const both = input.down('attack') && input.down('shoot');
    if (!both || !state.can('cannon')) {
      this.told = false;
      if (this.held) this.reset();
      return false;
    }
    if (!state.loaded) {
      if (!this.told) this.game.ui.toast('ui.empty11');
      this.told = true;
      return false;
    }
    if (!this.held) audio.sfx('hum');
    this.held += dt;
    const { rook } = this;
    rook.body.setVelocityX(rook.body.velocity.x * 0.8);
    if (this.held < CANNON.holdMs) {
      this.gather(this.held / CANNON.holdMs);
      return true;
    }
    this.reset();
    this.fire();
    return false;
  }

  /** La luz se junta en la palma. */
  private gather(k: number): void {
    const { glow, rook, game } = this;
    const [x, y] = [rook.x + rook.facing * 16, rook.y - 21];
    glow.clear();
    glow.lineStyle(1, 0xfff2c8, 0.7).strokeCircle(x, y, 34 * (1 - k) + 5);
    glow.fillStyle(0xfff2c8, 0.35 + 0.4 * k).fillCircle(x, y, 3 + 6 * k).fillStyle(0xffffff, 1).fillCircle(x, y, 1 + 3.4 * k);
    game.gloom?.flash(x, y, 60 + 80 * k, 120);
  }

  private fire(): void {
    const { rook, game } = this;
    const { facing } = rook;
    const y = rook.y - 21;
    const from = rook.x + facing * 14;
    state.fireShell();
    state.set(FIRED);
    state.keep();
    audio.sfx('maker');
    game.fx.whiteout(220);
    game.fx.shake(11, 620);
    game.gloom?.flash(rook.x + facing * 200, y, 460, 900);
    const area = { x: facing > 0 ? from : from - CANNON.reachPx, y: y - CANNON.halfPx, w: CANNON.reachPx, h: CANNON.halfPx * 2 };
    for (const enemy of [...game.combat.enemies]) {
      if (enemy.active && overlaps(area, enemy.hitbox())) enemy.takeHit({ damage: CANNON.damage, x: rook.x, y, kind: 'shot', heavy: true, charged: true, blast: true, launch: true, weapon: 'gauntlet' });
    }
    for (const target of [...game.combat.hittables]) if (overlaps(area, target.rect)) target.onHit(true, 'cannon');
    rook.body.setVelocityX(-facing * CANNON.recoil);
    this.streak(from, y, facing);
  }

  /** Una franja blanca que se angosta. */
  private streak(x: number, y: number, facing: number): void {
    const { game } = this;
    const beam = game.add.graphics().setDepth(DEPTH.fx + 2);
    game.tweens.addCounter({ from: 1, to: 0, duration: CANNON.lightMs, ease: 'Quad.in', onUpdate: (tween) => {
      const k = tween.getValue() ?? 0;
      const left = facing > 0 ? x : x - CANNON.reachPx;
      beam.clear();
      for (const [size, color, alpha] of [[1.6, 0xe8c070, 0.3], [1, 0xfff2c8, 0.75], [0.5, 0xffffff, 1]] as const) beam.fillStyle(color, alpha * Math.min(1, k * 2)).fillRect(left, y - CANNON.halfPx * size * k, CANNON.reachPx, CANNON.halfPx * 2 * size * k);
    }, onComplete: () => beam.destroy() });
  }
}
