/** Tambor hueco: en el agua sube hasta el techo, en la luz cae con todo su peso. Con un golpe se corre hacia un lado. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { CASK } from '../config/deep';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { overlaps, type Rect } from '../core/types';
import type { GameScene } from '../scenes/game';
import type { Hittable } from './combat';
import { Riding } from './riding';

const HALF = CASK.size / 2;

export class Cask {
  readonly body: Phaser.Types.Physics.Arcade.ImageWithDynamicBody;
  /** Desde qué altura viene cayendo. */
  private peak = 0;
  private wasDown = false;
  private readonly riding: Riding;
  private readonly target: Hittable;

  constructor(private readonly game: GameScene, column: number, row: number, index: number) {
    this.body = game.physics.add.image(column * TILE, row * TILE, ATLAS, `prop/cask/${index % 2}`).setDepth(DEPTH.prop + 7);
    this.body.body.setSize(CASK.size - 4, CASK.size - 1);
    this.body.body.setAllowGravity(false);
    this.body.setImmovable(true).setPushable(false).setCollideWorldBounds(true).setMaxVelocity(CASK.most);
    game.physics.add.collider(this.body, game.room.solidLayer);
    game.physics.add.collider(this.body, game.room.platformLayer);
    game.physics.add.collider(game.player, this.body);
    game.barriers.forEach((barrier) => game.physics.add.collider(this.body, barrier));
    this.riding = new Riding(game, this.body, HALF + 4, -HALF);
    this.peak = this.body.y;
    this.target = { rect: this.box(), onHit: () => this.shove() };
    game.combat.hittables.push(this.target);
  }

  get x(): number {
    return this.body.x;
  }

  get feet(): number {
    return this.body.y + HALF;
  }

  /** Está quieto en el suelo. */
  get resting(): boolean {
    return this.wasDown;
  }

  private box(): Rect {
    return { x: this.body.x - HALF, y: this.body.y - HALF, w: CASK.size, h: CASK.size };
  }

  private shove(): void {
    const side = Math.sign(this.body.x - this.game.player.x) || this.game.player.facing;
    this.body.setVelocityX(side * CASK.shove);
    audio.sfx('clank');
  }

  /** `crash` recibe dónde cayó, y si lo que había abajo cedió. */
  tick(dt: number, crash: (landing: Rect) => boolean): void {
    const { game, body } = this;
    const { deep } = game;
    const wet = deep?.wet(body.x, body.y) ?? false;
    const step = dt / 1000;
    const flow = wet ? (deep?.flow(body.x, body.y) ?? { x: 0, y: 0 }) : { x: 0, y: 0 };
    const slow = Math.max(0, Math.abs(body.body.velocity.x) - CASK.drag * step) * Math.sign(body.body.velocity.x);
    body.setVelocityX(flow.x ? flow.x * 0.6 : slow);
    if (wet) {
      body.setVelocityY(Math.max(-CASK.rise, body.body.velocity.y - CASK.gravity * step) + flow.y * 0.2);
      body.setAngle(Math.sin(game.time.now / 600 + body.x) * 4);
      this.peak = body.y;
      this.wasDown = false;
    } else {
      body.setAngle(body.angle * 0.8);
      const down = body.body.blocked.down || body.body.touching.down;
      if (!down) this.peak = Math.min(this.peak, body.y);
      body.setVelocityY(down ? 20 : body.body.velocity.y + CASK.gravity * step);
      if (!down) this.crush();
      if (down && !this.wasDown && body.y - this.peak > CASK.breakPx) {
        game.fx.shake(5, 220);
        game.fx.puff(body.x, this.feet - 3, 1.2);
        audio.sfx('stamp');
        if (crash({ x: body.x - HALF, y: this.feet - 2, w: CASK.size, h: 8 })) {
          this.wasDown = false;
          return;
        }
      }
      this.wasDown = down;
      if (down) this.peak = body.y;
    }
    this.riding.tick();
    Object.assign(this.target.rect, this.box());
  }

  /** Lo que queda debajo de un tambor que cae. */
  private crush(): void {
    const { game, body } = this;
    if (body.body.velocity.y < 160) return;
    const under = { x: body.x - HALF + 3, y: this.feet - 6, w: CASK.size - 6, h: 14 };
    for (const enemy of [...game.combat.enemies]) {
      if (enemy.active && !enemy.scripted && overlaps(under, enemy.hitbox())) enemy.takeHit({ damage: CASK.damage, x: body.x, y: body.y, kind: 'dive', heavy: true, rubble: true });
    }
    if (overlaps(under, game.player.hitbox()) && game.player.y > this.feet) game.player.hurt(1, body.x, false);
  }
}
