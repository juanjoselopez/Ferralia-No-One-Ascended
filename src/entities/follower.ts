/** Alguien chico que no salta ni pelea: pisa donde pisó Rook, un poco después. */
import type * as Phaser from 'phaser';
import { DEPTH } from '../config/display';
import { listen } from '../core/listen';
import type { GameScene } from '../scenes/game';

/** Cuánto camino deja entre Rook y ella, y a qué velocidad lo recorre. */
const TRAIL = { gapPx: 25, stepPx: 3, speed: 260 } as const;

export class Follower {
  readonly sprite: Phaser.GameObjects.Sprite;
  /** Mientras una escena la mueve, no sigue a nadie. */
  led = false;
  private trail: { x: number; y: number }[] = [];

  constructor(private readonly game: GameScene, private readonly id: string) {
    const { player } = game;
    // Va pegada a Rook y por delante de Miri, que camina más atrás: a la más chica no la tapa nadie.
    this.sprite = game.things.addPerson(id, player.x / 16 - 1.4, player.y / 16).setDepth(DEPTH.player - 1);
    listen(game, 'update', () => this.tick(Math.min(40, game.game.loop.delta)));
  }

  private tick(dt: number): void {
    const { sprite, trail } = this;
    if (!sprite.active) return;
    const { player } = this.game;
    const last = trail.at(-1) ?? sprite;
    if (Math.hypot(player.x - last.x, player.y - last.y) > TRAIL.stepPx) trail.push({ x: player.x, y: player.y });
    if (this.led) return void (trail.length = 0);
    let left = 0;
    trail.reduce((from, to) => {
      left += Math.hypot(to.x - from.x, to.y - from.y);
      return to;
    }, { x: sprite.x, y: sprite.y });
    let budget = Math.min(left - TRAIL.gapPx, (TRAIL.speed * dt) / 1000);
    const before = sprite.x;
    while (budget > 0 && trail[0]) {
      const [next] = trail;
      const far = Math.hypot(next.x - sprite.x, next.y - sprite.y);
      const part = far > budget ? budget / far : 1;
      sprite.setPosition(sprite.x + (next.x - sprite.x) * part, sprite.y + (next.y - sprite.y) * part);
      budget -= far;
      if (part === 1) trail.shift();
    }
    const moved = sprite.x - before;
    if (Math.abs(moved) > 0.2) sprite.setFlipX(moved < 0).play(`${this.id}/run`, true);
    else if (sprite.anims.currentAnim?.key !== `${this.id}/afk`) sprite.play(`${this.id}/idle`, true);
  }
}
