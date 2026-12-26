/** Torretas navales: avisan con una línea, disparan por ahí y no miran a quién. Un golpe en la base las da vuelta. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { TURRET } from '../config/hull';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import type { TurretDef } from '../core/types';
import type { GameScene } from '../scenes/game';
import { fireShell } from '../systems/cargo';
import { panned } from '../systems/hearing';

export function buildTurrets(game: GameScene, defs: readonly TurretDef[]): void {
  defs.forEach((def) => new Turret(game, def));
}

export class Turret {
  private direction: 1 | -1;
  private clock: number;
  private jam = 0;
  private spin = 0;
  private readonly image: Phaser.GameObjects.Image;
  private readonly line: Phaser.GameObjects.Graphics;
  private readonly muzzle: { x: number; y: number };

  constructor(private readonly game: GameScene, private readonly def: TurretDef) {
    const { x, floor, direction, offset = 0, ms = TURRET.ms } = def;
    this.direction = direction;
    this.clock = ms * (1 - offset);
    this.muzzle = { x: x * TILE, y: floor * TILE - TURRET.muzzlePx };
    this.image = game.add.image(x * TILE, floor * TILE + 1, ATLAS, 'prop/turret/0').setOrigin(0.37, 1).setDepth(DEPTH.prop + 6);
    this.line = game.add.graphics().setDepth(DEPTH.fx - 1);
    this.turn();
    game.combat.hittables.push({ rect: { x: x * TILE - 17, y: floor * TILE - 40, w: 34, h: 40 }, onHit: (_charged, blow) => (blow === 'shell' ? this.block() : this.flip()) });
    listen(game, 'update', () => this.tick(Math.min(40, game.game.loop.delta)));
  }

  private get dead(): boolean {
    const { until } = this.def;
    return until !== undefined && state.has(until);
  }

  private turn(): void {
    this.image.setFlipX(this.direction < 0).setOrigin(this.direction < 0 ? 0.63 : 0.37, 1);
  }

  private flip(): void {
    if (this.spin > 0) return;
    this.spin = TURRET.spinMs;
    this.direction = this.direction > 0 ? -1 : 1;
    this.turn();
    // Girarla la hace empezar de nuevo: da tiempo de ponerse detrás.
    this.clock = Math.max(this.clock, TURRET.warnMs + 260);
    audio.sfx('grip');
    audio.sfx('clank');
    this.game.fx.spark(this.muzzle.x, this.muzzle.y + 14);
  }

  /** Le dieron con una bala: se traba un rato. */
  private block(): void {
    this.jam = TURRET.jamMs;
    this.image.setFrame('prop/turret/0').setTint(0x8a7a80);
    this.game.fx.boom(this.muzzle.x, this.muzzle.y, 1);
  }

  private tick(dt: number): void {
    const { game, line, image } = this;
    line.clear();
    if (game.player.frozen) return;
    this.spin -= dt;
    if (this.dead) return void image.setFrame('prop/turret/0').setTint(0x9a90a0);
    if (this.jam > 0) {
      this.jam -= dt;
      if (Math.random() < 0.05) game.fx.puff(this.muzzle.x, this.muzzle.y - 8, 0.6);
      if (this.jam <= 0) image.clearTint();
      return;
    }
    this.clock -= dt;
    if (this.clock > TURRET.warnMs) return void image.setFrame('prop/turret/0');
    const { x, y } = this.muzzle;
    const view = game.cameras.main.worldView;
    const near = Math.abs(view.centerY - y) < 260 && Math.abs(view.centerX - x) < TURRET.reachPx;
    if (this.clock > 0) {
      if (image.frame.name !== 'prop/turret/1') {
        image.setFrame('prop/turret/1');
        if (near) audio.sfx('warn', panned(game, x, y, 0.5));
      }
      const blink = Math.floor(this.clock / 80) % 2;
      const end = this.reach();
      line.lineStyle(blink ? 3 : 1, 0xff6a3a, blink ? 0.7 : 0.45).lineBetween(x + this.direction * 40, y, end, y);
      return;
    }
    this.clock = this.def.ms ?? TURRET.ms;
    image.setFrame('prop/turret/2');
    game.time.delayedCall(TURRET.holdMs, () => image.active && this.jam <= 0 && image.setFrame('prop/turret/0'));
    if (near) fireShell(game, { x: x + this.direction * 34, y, angle: this.direction > 0 ? 0 : Math.PI });
  }

  /** Hasta dónde se ve la línea: el primer muro. */
  private reach(): number {
    const { room } = this.game;
    let { x } = this.muzzle;
    while (x > 0 && x < room.widthPx && !room.isSolid(x, this.muzzle.y)) x += this.direction * 8;
    return x;
  }
}
