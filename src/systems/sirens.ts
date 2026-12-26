/** Torre de altavoces: cada tanto da una orden, y en el agua la orden empuja. En seco es solo ruido. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { SIREN } from '../config/deep';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import type { SirenDef } from '../core/types';
import type { GameScene } from '../scenes/game';
import type { Hittable } from './combat';
import { panned } from './hearing';

/** Onda que crece desde un punto y arrastra lo que flota. La usan las torres y el Coro. */
export class Wave {
  private r: number;
  private hit = false;

  constructor(private readonly game: GameScene, readonly x: number, readonly y: number, private readonly reach: number, private readonly push: number = SIREN.push, private readonly damage = 0) {
    this.r = SIREN.fromPx;
  }

  /** Devuelve false cuando ya se apagó. */
  tick(dt: number, g: Phaser.GameObjects.Graphics): boolean {
    const { game } = this;
    this.r += (SIREN.speed * dt) / 1000;
    const left = 1 - this.r / this.reach;
    if (left <= 0) return false;
    for (const [gap, width, alpha] of [[0, 2, 0.8], [7, 1, 0.45], [13, 1, 0.22]] as const) {
      if (this.r - gap > 4) g.lineStyle(width, this.damage ? 0xffb090 : 0xc8f0ff, alpha * Math.min(1, left * 2)).strokeCircle(this.x, this.y, this.r - gap);
    }
    if (this.hit) return true;
    const { player, deep } = game;
    const [dx, dy] = [player.x - this.x, player.y - 20 - this.y];
    const far = Math.hypot(dx, dy) || 1;
    if (Math.abs(far - this.r) > SIREN.edgePx || !deep?.wet(player.x, player.y - 20, true)) return true;
    this.hit = true;
    const force = this.push * (0.45 + 0.55 * left);
    player.body.setVelocity((dx / far) * force, (dy / far) * force);
    game.fx.bubbles(player.x, player.y - 20, 5);
    if (this.damage) player.hurt(this.damage, this.x, false);
    return true;
  }
}

export class Siren {
  private wait: number;
  private left: number = SIREN.muteHits;
  private readonly image: Phaser.GameObjects.Image;
  private readonly mouth: { x: number; y: number };
  private readonly target: Hittable;
  private waves: Wave[] = [];

  constructor(private readonly game: GameScene, private readonly def: SirenDef, index: number) {
    const [x, y] = [def.x * TILE, def.y * TILE];
    this.image = game.add.image(x, y + 1, ATLAS, 'prop/speaker/0').setOrigin(0.5, 1).setDepth(DEPTH.prop + 4);
    this.mouth = { x, y: y - 58 };
    this.wait = 900 + index * 700;
    this.target = { rect: { x: x - 16, y: y - 78, w: 32, h: 78 }, onHit: () => this.struck() };
    game.combat.hittables.push(this.target);
  }

  /** Tres golpes la callan hasta que Rook vuelva a pasar por aquí. */
  private struck(): void {
    if (this.left <= 0) return;
    audio.sfx('clank');
    this.game.tweens.add({ targets: this.image, angle: { from: -3, to: 3 }, duration: 60, yoyo: true, repeat: 1, onComplete: () => this.image.setAngle(0) });
    if (--this.left > 0) return;
    this.image.setFrame('prop/speaker/2');
    this.game.fx.spark(this.mouth.x, this.mouth.y);
    audio.sfx('lampOff');
  }

  tick(dt: number, g: Phaser.GameObjects.Graphics): void {
    this.waves = this.waves.filter((wave) => wave.tick(dt, g));
    if (this.left <= 0) return;
    this.wait -= dt;
    // Antes de hablar se prende: hay tiempo de alejarse o de quedar en seco.
    this.image.setFrame(`prop/speaker/${this.wait < SIREN.warnMs ? 1 : 0}`);
    if (this.wait > 0) return;
    this.wait = this.def.ms;
    audio.sfx('hail', panned(this.game, this.mouth.x, this.mouth.y));
    this.waves.push(new Wave(this.game, this.mouth.x, this.mouth.y, SIREN.reachPx));
  }
}
