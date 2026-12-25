/** Veneno en un enemigo: se junta golpe a golpe y después quita vida de a poco. */
import { VENOM } from '../config/liquids';
import type { GameScene } from '../scenes/game';

/** Lo que hace falta saber de quien lo lleva. */
interface Host {
  x: number;
  readonly middle: { x: number; y: number };
}

export class Venom {
  private left = 0;
  private bite = 0;
  private stacks = 0;
  private memory = 0;

  constructor(private readonly game: GameScene, private readonly owner: Host) {}

  get on(): boolean {
    return this.left > 0;
  }

  /** Suma golpes envenenados. Con los que hacen falta, empieza. */
  add(count = 1): void {
    this.memory = VENOM.memoryMs;
    this.stacks += count;
    if (this.stacks < VENOM.stacks) return this.show();
    this.stacks = 0;
    if (!this.on) this.bite = VENOM.everyMs;
    this.left = VENOM.ms;
    this.game.fx.puff(this.owner.x, this.owner.middle.y, 0.8);
  }

  stop(): void {
    this.left = 0;
    this.stacks = 0;
  }

  private show(): void {
    const { x, y } = this.owner.middle;
    this.game.fx.drip(x + (Math.random() - 0.5) * 16, y - 10, 0xa8e85a);
  }

  /** Devuelve cuánta vida quitó en este cuadro. */
  tick(dt: number): number {
    this.memory -= dt;
    if (this.memory <= 0) this.stacks = 0;
    if (!this.on) return 0;
    this.left -= dt;
    this.bite -= dt;
    if (this.bite > 0) return 0;
    this.bite = VENOM.everyMs;
    this.show();
    this.show();
    return VENOM.damage;
  }
}
