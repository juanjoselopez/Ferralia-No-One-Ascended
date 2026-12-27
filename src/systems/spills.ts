/**
 * Líquido en el suelo. Un derrame verde envenena de a poco, uno azul suelta burbujas y uno blanco se vuelve escalón.
 * Dos que se tocan se mezclan, los haya tirado quien los haya tirado.
 */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { BUBBLE, COAT_MS, RAFT, SPILL } from '../config/liquids';
import { DEPTH } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import { overlaps, type Liquid, type Rect } from '../core/types';
import type { GameScene } from '../scenes/game';
import { panned } from './hearing';
import { Bubble, FoamRaft, FoamStep, Fume, type Product } from './mixture';

interface Spill {
  liquid: Liquid;
  x: number;
  floor: number;
  half: number;
  left: number;
  bubble: number;
  image?: Phaser.GameObjects.Image;
}

const HIGH_PX = 9;

export class Spills {
  private list: Spill[] = [];
  private products: Product[] = [];
  /** Lo que el ácido deshace al caer encima o al lado. */
  readonly eaters: { rect: Rect; run: () => void }[] = [];
  /** Hasta cuándo envenenan los golpes de Rook. */
  private coat = 0;

  constructor(private readonly game: GameScene) {}

  /** Derrama en el suelo que haya debajo de un punto, y mezcla con lo que ya estaba. */
  pour(liquid: Liquid, x: number, y: number, ms: number = SPILL.ms): void {
    const { room, fx, add } = this.game;
    const floor = room.supportBelow(x, y - 4);
    if (floor >= room.heightPx || room.isSpike(x, floor - 4)) return;
    audio.sfx('splash', panned(this.game, x, floor, 0.6));
    fx.puff(x, floor - 6, 0.8);
    if (liquid === 'green') [...this.eaters].filter(({ rect }) => overlaps(rect, { x: x - SPILL.halfPx, y: floor - 30, w: SPILL.halfPx * 2, h: 30 })).forEach((eater) => eater.run());
    const other = this.list.find((spill) => spill.liquid !== liquid && Math.abs(spill.x - x) < SPILL.mixPx && Math.abs(spill.floor - floor) < 6 && spill.left > 0);
    if (other) return this.mix(liquid, x, other);
    if (liquid === 'white') return this.grow(new FoamStep(this.game, x, floor - 26));
    const image = add.image(x, floor + 1, ATLAS, `fx/spill/${liquid}`).setOrigin(0.5, 1).setDepth(DEPTH.item).setAlpha(0.9);
    this.list.push({ liquid, x, floor, half: SPILL.halfPx, left: ms, bubble: SPILL.bubbleMs, image });
  }

  /** Alguien pasó el trapo. */
  wipe(x: number, y: number, radius: number): void {
    for (const spill of this.list) if (Math.hypot(spill.x - x, spill.floor - y) < radius) spill.left = Math.min(spill.left, 1);
  }

  /** Charco que siempre estuvo ahí: solo verde, y no se gasta. */
  pool(x: number, floor: number, half: number): void {
    this.list.push({ liquid: 'green', x, floor, half, left: Infinity, bubble: 0 });
  }

  private mix(liquid: Liquid, x: number, other: Spill): void {
    const { floor } = other;
    const at = (x + other.x) / 2;
    if (other.left !== Infinity) this.drop(other);
    const pair = [liquid, other.liquid].sort().join();
    if (pair === 'blue,green') {
      for (const way of [-1, 1]) this.grow(new Fume(this.game, at, floor, way));
      return audio.sfx('gust', panned(this.game, at, floor, 0.7));
    }
    if (pair === 'blue,white') return this.grow(new FoamRaft(this.game, at, floor - 12, Math.max(40, floor - 150), RAFT.lastMs));
    // Verde y blanco: se anulan.
    this.game.fx.puff(at, floor - 10, 1.8);
    audio.sfx('freeze', panned(this.game, at, floor, 0.7));
  }

  /** Suma algo que dura un rato. */
  grow(product: Product): void {
    this.products.push(product);
  }

  private drop(spill: Spill): void {
    spill.left = 0;
    spill.image?.destroy();
    this.list.splice(this.list.indexOf(spill), 1);
  }

  /** Lo que hay de líquido en un lugar; la Sierra lo levanta al pasar. */
  at(box: Rect): Liquid | undefined {
    const { room } = this.game;
    if (room.isLiquid(box.x + box.w / 2, box.y + box.h)) return 'green';
    return this.list.find(({ x, floor, half }) => overlaps(box, { x: x - half, y: floor - HIGH_PX - 6, w: half * 2, h: HIGH_PX + 6 }))?.liquid;
  }

  /** El Viento de Eco se lleva las nubes. */
  blow(x: number, direction: number): void {
    for (const product of this.products) if (product instanceof Fume && (product.x - x) * direction > -20 && Math.abs(product.x - x) < 220) product.blow(direction);
  }

  /** Rook tocó ácido. Sin el Sello, se envenena de a poco; con él, lo lleva en las armas. */
  touch(): void {
    if (state.can('seal')) this.coat = COAT_MS;
    else this.game.ailments.add('poison');
  }

  /** Los golpes de Rook envenenan. */
  get coated(): boolean {
    return this.coat > 0;
  }

  tick(dt: number): void {
    const { player, time } = this.game;
    this.coat -= dt;
    if (!player.frozen) for (const spill of [...this.list]) this.soak(spill, dt);
    this.products = this.products.filter((product) => {
      if (product.tick(dt)) return true;
      product.destroy();
      return false;
    });
    if (this.coat > 0 && Math.floor(time.now / 260) !== Math.floor((time.now - dt) / 260)) this.game.fx.drip(player.x + player.facing * 10, player.y - 18, 0xa8e85a);
  }

  private soak(spill: Spill, dt: number): void {
    const { player, combat } = this.game;
    spill.left -= dt;
    if (spill.left < 900) spill.image?.setAlpha(Math.max(0, spill.left / 900) * 0.9);
    if (spill.left <= 0) return this.drop(spill);
    const box: Rect = { x: spill.x - spill.half, y: spill.floor - HIGH_PX, w: spill.half * 2, h: HIGH_PX + 2 };
    if (spill.liquid === 'blue') {
      spill.bubble -= dt;
      if (spill.bubble > 0) return;
      spill.bubble = BUBBLE.everyMs;
      return this.grow(new Bubble(this.game, spill.x, spill.floor - 10, spill.floor - 170));
    }
    if (player.grounded && overlaps(box, player.hitbox())) this.touch();
    for (const enemy of combat.enemies) if (enemy.active && !enemy.acidproof && !enemy.scripted && enemy.grounded && !enemy.venom.on && overlaps(box, enemy.hitbox())) enemy.venom.add(3);
  }

  clear(): void {
    [...this.list].filter(({ left }) => left !== Infinity).forEach((spill) => this.drop(spill));
    this.products.forEach((product) => product.destroy());
    this.products = [];
  }
}
