/** Lo que sale de los líquidos de Verdín: burbujas que levantan, escalones de espuma, balsas y nubes que envenenan. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { BUBBLE, FUME, RAFT, SPILL } from '../config/liquids';
import { DEPTH } from '../config/display';
import { ATLAS } from '../core/assets';
import { overlaps, type Rect } from '../core/types';
import type { GameScene } from '../scenes/game';
import { panned } from './hearing';
import { Riding } from './riding';

/** Algo que dura un rato. `tick` devuelve false cuando ya no está. */
export interface Product {
  tick(dt: number): boolean;
  destroy(): void;
}

type Deck = Phaser.Types.Physics.Arcade.ImageWithDynamicBody;

/** Plataforma que solo sostiene desde arriba y se mueve sola. */
function deckOf(game: GameScene, x: number, y: number, frame: string, w: number, top: number): Deck {
  const deck = game.physics.add.image(x, y, ATLAS, frame).setDepth(DEPTH.tiles + 2);
  deck.body.setAllowGravity(false).setImmovable(true).setSize(w, 8).setOffset((deck.width - w) / 2, top);
  deck.body.checkCollision.down = deck.body.checkCollision.left = deck.body.checkCollision.right = false;
  game.physics.add.collider(game.player, deck, undefined, () => !game.player.dropping && game.player.body.velocity.y >= deck.body.velocity.y - 1);
  return deck;
}

/** Sube sola; quien se para encima sube con ella hasta que revienta. */
export class Bubble implements Product {
  private readonly deck: Deck;
  private readonly riding: Riding;
  private left: number = BUBBLE.lastMs;
  private held = 0;

  constructor(private readonly game: GameScene, x: number, y: number, private readonly top: number) {
    this.deck = deckOf(game, x, y, 'fx/lift/0', BUBBLE.halfPx * 2 - 4, 3);
    this.deck.setScale(0.4).setAlpha(0.92);
    game.tweens.add({ targets: this.deck, scale: 1, duration: 260, ease: 'Back.out' });
    this.riding = new Riding(game, this.deck, BUBBLE.halfPx + 2, -17);
    audio.sfx('bubble', panned(game, x, y, 0.5));
  }

  tick(dt: number): boolean {
    const { deck, game } = this;
    this.left -= dt;
    const aboard = this.riding.tick();
    if (aboard) this.held += dt;
    const arrived = deck.y <= this.top;
    deck.setVelocityY(game.player.frozen || arrived ? 0 : -BUBBLE.speed);
    deck.setFrame(`fx/lift/${Math.floor(game.time.now / 260) % 2}`);
    const dying = Math.min(this.left, BUBBLE.holdMs - this.held);
    deck.setAlpha(dying < 700 && Math.floor(dying / 80) % 2 ? 0.5 : 0.92);
    const crushed = game.room.isSolid(deck.x, deck.y - 22);
    return dying > 0 && !crushed && !(arrived && !aboard && this.left < BUBBLE.lastMs - 6000);
  }

  destroy(): void {
    const { deck, game } = this;
    if (!deck.active) return;
    audio.sfx('bubble', panned(game, deck.x, deck.y, 0.6));
    game.fx.puff(deck.x, deck.y, 1);
    deck.destroy();
  }
}

/** Azul y blanco: sube, espera arriba, baja y espera abajo. Sin `left`, es para siempre. */
export class FoamRaft implements Product {
  readonly deck: Deck;
  private readonly riding: Riding;
  private way: 1 | -1 = -1;
  private rest = 500;

  constructor(private readonly game: GameScene, x: number, private readonly low: number, private readonly high: number, private left = Infinity) {
    this.deck = deckOf(game, x, low, 'fx/foamraft/0', RAFT.halfPx * 2, 4);
    this.riding = new Riding(game, this.deck, RAFT.halfPx + 4, -7);
    game.fx.puff(x, low, 1.6);
  }

  tick(dt: number): boolean {
    const { deck } = this;
    this.left -= dt;
    this.riding.tick();
    this.rest -= dt;
    const goal = this.way < 0 ? this.high : this.low;
    const there = this.way < 0 ? deck.y <= goal : deck.y >= goal;
    if (there && this.rest <= 0) {
      this.way = this.way < 0 ? 1 : -1;
      this.rest = RAFT.waitMs;
    }
    deck.setVelocityY(this.game.player.frozen || this.rest > 0 || there ? 0 : this.way * RAFT.speed);
    deck.setAlpha(this.left < 1400 && Math.floor(this.left / 110) % 2 ? 0.5 : 1);
    return this.left > 0;
  }

  destroy(): void {
    if (!this.deck.active) return;
    this.game.fx.puff(this.deck.x, this.deck.y, 1.6);
    this.deck.destroy();
  }
}

/** Blanco solo: se endurece y queda de escalón. */
export class FoamStep implements Product {
  private readonly deck: Deck;

  constructor(private readonly game: GameScene, x: number, y: number, private left: number = SPILL.stepMs, wide = 0.62) {
    this.deck = deckOf(game, x, y, 'fx/foamraft/0', RAFT.halfPx * 2, 4);
    this.deck.setScale(wide, 0.2);
    game.tweens.add({ targets: this.deck, scaleY: 1, duration: 320, ease: 'Back.out' });
  }

  tick(dt: number): boolean {
    this.left -= dt;
    this.deck.setAlpha(this.left < 1400 && Math.floor(this.left / 110) % 2 ? 0.5 : 1);
    return this.left > 0;
  }

  destroy(): void {
    if (!this.deck.active) return;
    this.game.fx.puff(this.deck.x, this.deck.y, 1);
    this.deck.destroy();
  }
}

/** Verde y azul: una nube baja que avanza y envenena a quien toca, sea quien sea. El Viento la aparta. */
export class Fume implements Product {
  private readonly sprite: Phaser.GameObjects.Sprite;
  private readonly rest = new Map<unknown, number>();

  constructor(private readonly game: GameScene, x: number, private readonly floor: number, private direction: number, private left: number = FUME.ms, private readonly foe = false) {
    this.sprite = game.add.sprite(x, floor + 2, ATLAS, 'fx/fume/0').setOrigin(0.5, 1).setDepth(DEPTH.fx).setAlpha(0).play('fx/fume');
    game.tweens.add({ targets: this.sprite, alpha: 0.82, duration: 260 });
  }

  /** Una ráfaga la da vuelta y la acelera. */
  blow(direction: number): void {
    this.direction = direction * 2.6;
    this.left = Math.min(this.left, 1600);
  }

  get x(): number {
    return this.sprite.x;
  }

  tick(dt: number): boolean {
    const { game, sprite, floor } = this;
    if (game.player.frozen) return true;
    this.left -= dt;
    const next = sprite.x + (this.direction * FUME.speed * dt) / 1000;
    if (!game.room.isSolid(next + Math.sign(this.direction) * 12, floor - 8)) sprite.x = next;
    if (this.left < 700) sprite.setAlpha((this.left / 700) * 0.82);
    const box: Rect = { x: sprite.x - FUME.halfPx, y: floor - FUME.high, w: FUME.halfPx * 2, h: FUME.high };
    if (overlaps(box, game.player.hitbox())) game.ailments.add('poison');
    // La que sale de una mezcla no distingue; la de un Fumigador no toca a los suyos.
    if (!this.foe) for (const enemy of game.combat.enemies) {
      if (!enemy.active || enemy.scripted || enemy.acidproof || !overlaps(box, enemy.hitbox()) || (this.rest.get(enemy) ?? 0) > game.time.now) continue;
      this.rest.set(enemy, game.time.now + 600);
      enemy.venom.add();
    }
    return this.left > 0;
  }

  destroy(): void {
    this.sprite.destroy();
  }
}
