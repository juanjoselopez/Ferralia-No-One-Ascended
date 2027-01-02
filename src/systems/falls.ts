/** Cascadas: empujan hacia abajo, y congeladas con el Chip de Escarcha se trepan. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { TILE } from '../config/display';
import { FROST } from '../config/physics';
import { state } from '../core/state';
import type { FallDef } from '../core/types';
import type { GameScene } from '../scenes/game';
import { platformStrip } from '../story/fixtures';
import { COLOR } from './basin';

type Plank = ReturnType<typeof platformStrip>[number];

export class Fall {
  private ledges: Plank[] = [];
  private left = 0;
  private readonly x: number;
  private readonly top: number;
  private readonly floor: number;

  constructor(private readonly game: GameScene, [x, top, floor]: FallDef) {
    [this.x, this.top, this.floor] = [x * TILE, top * TILE, floor * TILE];
    const { player } = game;
    const at = { x: this.x, y: 0, energize: () => this.touch(), ready: () => state.can('frost'), chip: 'frost' as const };
    Object.defineProperty(at, 'y', { get: () => Math.min(this.floor - 20, Math.max(this.top, player.y - 24)) });
    game.eco?.conductors.push(at);
  }

  get frozen(): boolean {
    return this.left > 0;
  }

  /** La primera Chispa la congela; la siguiente la derrite. */
  private touch(): void {
    audio.sfx(this.frozen ? 'splash' : 'freeze');
    if (this.frozen) return this.melt();
    this.left = FROST.fallMs;
    const column = this.x / TILE - 1.5;
    for (let row = this.floor / TILE - 3; row > this.top / TILE; row -= 3) this.ledges.push(...platformStrip(this.game, 'prop/ice', [column, row, 3]));
    this.ledges.push(...platformStrip(this.game, 'prop/ice', [column, this.top / TILE, 3]));
    for (let y = this.top + 20; y < this.floor; y += 40) this.game.fx.spark(this.x, y);
  }

  private melt(): void {
    this.left = 0;
    this.ledges.forEach((ledge) => ledge.destroy());
    this.ledges = [];
    this.game.fx.puff(this.x, this.floor - 8, 1.4);
  }

  /** Vuelve a congelarse por lo que le quedaba; lo usa el modo desarrollador. */
  resume({ left = 0 }: { left?: number }): void {
    if (left <= 0) return;
    if (!this.frozen) this.touch();
    this.left = left;
  }

  tick(dt: number): void {
    const { player } = this.game;
    if (this.frozen) {
      this.left -= dt;
      if (this.left < FROST.blinkMs) this.ledges.forEach((ledge) => ledge.setAlpha(Math.floor(this.left / 110) % 2 ? 0.45 : 1));
      if (this.left <= 0) this.melt();
      return;
    }
    // El agua que cae no deja subir.
    if (Math.abs(player.x - this.x) < 22 && player.y > this.top + 6 && player.y - 20 < this.floor && !player.dashing && !player.grounded) {
      player.body.setVelocityY(Math.max(player.body.velocity.y, 210));
    }
  }

  draw(g: Phaser.GameObjects.Graphics, time: number): void {
    const { x, top, floor } = this;
    const view = this.game.cameras.main.worldView;
    if (x > view.right + 40 || x < view.x - 40) return;
    const cold = this.frozen;
    g.fillStyle(cold ? 0xbfeaf6 : COLOR.body, cold ? 0.55 : 0.5).fillRect(x - 22, top, 44, floor - top);
    for (let i = 0; i < 6; i++) {
      const fall = cold ? 0 : (time * (0.26 + (i % 3) * 0.05) + i * 47) % 64;
      for (let y = top - 64 + fall; y < floor; y += 64) {
        const from = Math.max(top, y);
        const to = Math.min(floor, y + 26 + (i % 2) * 14);
        if (to > from) g.fillStyle(i % 2 ? COLOR.top : COLOR.shine, cold ? 0.7 : 0.55).fillRect(x - 20 + i * 7, from, 3, to - from);
      }
    }
    if (!cold) for (let i = 0; i < 5; i++) g.fillStyle(0xffffff, 0.75).fillRect(x - 24 + i * 10 + Math.sin(time / 90 + i * 2) * 3, floor - 4 - Math.abs(Math.sin(time / 130 + i)) * 7, 7, 5);
  }
}
