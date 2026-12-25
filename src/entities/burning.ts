/** Fuego prendido en un enemigo: quita vida de a poco, y más a lo que arde fácil. También alumbra. */
import type * as Phaser from 'phaser';
import { DEPTH } from '../config/display';
import { BLAZE } from '../config/physics';
import { ATLAS } from '../core/assets';
import type { GameScene } from '../scenes/game';
import type { Light } from '../systems/gloom';

/** Lo que hace falta saber de quien se quema. */
interface Fuel {
  x: number;
  y: number;
  readonly flammable: boolean;
  readonly body: { width: number; height: number };
}

export class Burning {
  private left = 0;
  private bite = 0;
  private flame?: Phaser.GameObjects.Sprite | undefined;
  private light?: Light | undefined;

  constructor(private readonly game: GameScene, private readonly owner: Fuel) {}

  get on(): boolean {
    return this.left > 0;
  }

  start(ms: number = BLAZE.ms): void {
    if (!this.on) this.bite = BLAZE.everyMs;
    this.left = Math.max(this.left, ms);
    this.flame ??= this.game.add.sprite(this.owner.x, this.owner.y, ATLAS, 'fx/flame/0').setOrigin(0.5, 1).setDepth(DEPTH.enemy + 1).play('fx/flame').setAlpha(0.9);
    if (this.light || !this.game.gloom) return;
    this.light = { x: this.owner.x, y: this.owner.y, r: 70, on: true };
    this.game.gloom.lights.push(this.light);
  }

  /** Devuelve cuánta vida quitó en este cuadro. */
  tick(dt: number): number {
    if (!this.on) return 0;
    const { owner, flame, light } = this;
    this.left -= dt;
    flame?.setPosition(owner.x, owner.y + 1).setScale(Math.max(0.6, owner.body.width / 22));
    if (light) Object.assign(light, { x: owner.x, y: owner.y - owner.body.height / 2 });
    if (!this.on) this.stop();
    this.bite -= dt;
    if (this.bite > 0) return 0;
    this.bite = BLAZE.everyMs;
    return owner.flammable ? BLAZE.damage * 2 : BLAZE.damage;
  }

  stop(): void {
    this.left = 0;
    this.flame?.destroy();
    this.flame = undefined;
    const { light, game } = this;
    if (light) game.gloom?.lights.splice(game.gloom.lights.indexOf(light), 1);
    this.light = undefined;
  }
}
