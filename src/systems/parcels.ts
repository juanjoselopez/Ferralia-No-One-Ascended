/** Bultos con etiqueta: pesan, tapan, sirven de escalón y se dejan arrastrar con la cadena o cambiar de lugar. */
import * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { PARCEL, SHACKLE } from '../config/ledger';
import { ATLAS } from '../core/assets';
import type { GameScene } from '../scenes/game';
import { Riding } from './riding';

/** Algo que la cadena alcanza sin ser un enemigo. */
export interface Catch {
  readonly x: number;
  /** Altura donde se engancha. */
  readonly y: number;
  readonly active: boolean;
  pull(): void;
  /** Si existe, se puede cambiar de lugar con él: recibe dónde quedan sus pies. */
  moveTo?(x: number, feet: number): void;
  /** Dónde están sus pies. */
  readonly feet: number;
}

const FRAMES = 4;

export class Parcel implements Catch {
  readonly body: Phaser.Types.Physics.Arcade.ImageWithDynamicBody;
  private left = 0;
  private direction = 0;
  private readonly riding: Riding;
  /** Rook está parado encima: en una balanza, pesan los dos. */
  ridden = false;
  /** Plato de balanza que lo lleva. */
  carried = false;

  constructor(private readonly game: GameScene, column: number, floor: number, index: number) {
    const [x, y] = [column * TILE, floor * TILE - PARCEL.size / 2];
    this.body = game.physics.add.image(x, y, ATLAS, `prop/parcel/${index % FRAMES}`).setDepth(DEPTH.prop + 6);
    this.body.setMaxVelocity(400, 360);
    this.body.body.setSize(PARCEL.size - 2, PARCEL.size - 1);
    this.body.setImmovable(true).setPushable(false).setCollideWorldBounds(true);
    game.physics.add.collider(this.body, game.room.solidLayer);
    game.physics.add.collider(this.body, game.room.platformLayer);
    game.physics.add.collider(game.player, this.body);
    game.barriers.forEach((barrier) => game.physics.add.collider(this.body, barrier));
    this.riding = new Riding(game, this.body, PARCEL.size / 2 + 4, -PARCEL.size / 2);
  }

  get x(): number {
    return this.body.x;
  }

  get y(): number {
    return this.body.y;
  }

  get feet(): number {
    return this.body.y + PARCEL.size / 2;
  }

  get active(): boolean {
    return this.body.active;
  }

  /** Viene hacia Rook hasta quedar a su lado. */
  pull(): void {
    this.direction = Math.sign(this.game.player.x - this.x) || 1;
    this.left = SHACKLE.tugMs * 2.6;
    audio.sfx('drag');
  }

  moveTo(x: number, feet: number): void {
    this.left = 0;
    this.carried = false;
    this.body.body.reset(x, feet - PARCEL.size / 2);
  }

  /** Un plato lo sostiene: su altura la manda la balanza. Si quedó con una punta afuera, se acomoda, y mientras tanto devuelve false. */
  settle(top: number, middle: number, half: number): boolean {
    const spare = half - PARCEL.size / 2 - 1;
    const off = this.x - middle;
    if (Math.abs(off) > spare + 0.5) {
      // Todavía lo sostiene el piso: se corre a la altura del piso, no a la del plato.
      this.body.setX(this.x - Math.sign(off) * Math.min(1.6, Math.abs(off) - spare));
      return false;
    }
    this.carried = true;
    this.body.body.setAllowGravity(false).setVelocityY(0);
    this.body.setY(top - PARCEL.size / 2);
    return true;
  }

  tick(dt: number): void {
    const { game: { player, water }, body } = this;
    this.left -= dt;
    const near = Math.abs(player.x - this.x) < PARCEL.stopPx;
    if (near || body.body.blocked.left || body.body.blocked.right) this.left = Math.min(this.left, 0);
    body.setVelocityX(this.left > 0 && !player.frozen ? this.direction * SHACKLE.pullSpeed : 0);
    if (!this.carried) body.body.setAllowGravity(true);
    // Flota: la madera de los cajones es vieja y seca.
    const basin = water?.at(this.x, this.feet - 4);
    if (basin && !this.carried) {
      const goal = basin.surface + PARCEL.floatPx - PARCEL.size / 2 - 4;
      body.body.setAllowGravity(false);
      body.setVelocityY(Phaser.Math.Clamp((goal - this.y) * 5, -90, 110));
    }
    this.ridden = this.riding.tick();
    this.carried = false;
  }
}
