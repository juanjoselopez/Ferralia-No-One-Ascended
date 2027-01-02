/**
 * Metal fundido: sube y baja dentro de un foso, y avisa antes de moverse.
 * Una válvula lo enfría un momento y lo vuelve suelo a la altura en que estaba.
 */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { MOLTEN } from '../config/physics';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import type { PoolDef } from '../core/types';
import { COLD_FLAG } from '../core/world';
import type { GameScene } from '../scenes/game';
import { platformStrip } from '../story/fixtures';

const HOT = { body: 0xb8381c, top: 0xffc94a, glow: 0xf0702a } as const;
const COLD = { body: 0x4a4658, top: 0x8a94a8, glow: 0x5a5a70 } as const;

export class Pool {
  private clock = 0;
  private solid = 0;
  private surface = 0;
  private readonly crust: Phaser.Types.Physics.Arcade.ImageWithStaticBody[];
  private valve?: Phaser.GameObjects.Image;

  constructor(private readonly game: GameScene, private readonly def: PoolDef) {
    this.clock = (def.offset ?? 0) * (def.ms ?? 1);
    this.crust = platformStrip(game, 'prop/crust', [def.x, def.low, def.w]);
    if (def.valve) this.addValve(def.valve[0] * TILE, def.valve[1] * TILE);
    this.surface = this.levelAt();
    if (state.has(COLD_FLAG) && !def.hot) {
      this.surface = (def.high ?? def.low) * TILE;
      this.solid = Infinity;
    }
    this.place();
  }

  private addValve(x: number, y: number): void {
    this.valve = this.game.add.image(x, y, ATLAS, 'prop/valve/0').setDepth(DEPTH.prop + 5);
    this.game.combat.hittables.push({ rect: { x: x - 15, y: y - 15, w: 30, h: 30 }, onHit: () => this.cool() });
    this.game.things.addCrank(x, y, () => this.cool(), () => this.solid !== Infinity);
  }

  /** Lo vuelve suelo. Si ya estaba frío, renueva el tiempo. */
  cool(ms: number = MOLTEN.coolMs): void {
    if (this.solid === Infinity) return;
    audio.sfx('splash');
    this.game.fx.shake(3, 160);
    if (this.valve) this.game.tweens.add({ targets: this.valve, angle: this.valve.angle + 180, duration: 260 });
    for (let col = 0; col < this.def.w; col += 3) this.game.fx.puff((this.def.x + col + 1.5) * TILE, this.surface - 8, 1.3);
    this.solid = ms;
    this.place();
  }

  /** Cambia los niveles entre los que se mueve; lo usa la pelea con Ossia. */
  retune(low: number, high: number): void {
    Object.assign(this, { def: { ...this.def, low, high } });
  }

  /** Retoma un punto del ciclo; ver `src/dev`. */
  resume({ clock = this.clock, solid = this.solid, surface = this.surface }: { clock?: number; solid?: number; surface?: number }): void {
    Object.assign(this, { clock, solid, surface });
    this.place();
  }

  get cold(): boolean {
    return this.solid > 0;
  }

  private levelAt(): number {
    const { low, high = low, ms } = this.def;
    if (!ms) return low * TILE;
    const t = (this.clock % ms) / ms;
    const { rise, top, fall } = MOLTEN;
    const k = t < rise ? 0 : t < top ? (t - rise) / (top - rise) : t < fall ? 1 : 1 - (t - fall) / (1 - fall);
    return (low + (high - low) * k) * TILE;
  }

  /** El instante antes de subir: burbujea. */
  private get warning(): boolean {
    const { ms } = this.def;
    if (!ms) return false;
    const t = (this.clock % ms) / ms;
    return t > MOLTEN.rise - MOLTEN.warnMs / ms && t < MOLTEN.rise;
  }

  covers(x: number): boolean {
    return x > this.def.x * TILE && x < (this.def.x + this.def.w) * TILE;
  }

  burns(x: number, y: number): boolean {
    return !this.cold && this.covers(x) && y > this.surface + 5;
  }

  private place(): void {
    this.crust.forEach((piece, i) => {
      // Bajo un suelo macizo la costra no se ve.
      const buried = this.game.room.isSolid((this.def.x + i * 3 + 1) * TILE, this.surface + 4);
      piece.setVisible(this.cold && !buried).setPosition((this.def.x + i * 3) * TILE, Math.round(this.surface) - 1).refreshBody();
      piece.body.enable = this.cold;
    });
  }

  tick(dt: number): void {
    if (this.cold) {
      this.solid -= dt;
      // Al rojo otra vez: un aviso antes de ceder.
      if (this.solid < MOLTEN.crackMs) this.crust.forEach((piece) => piece.setTint(Math.floor(this.solid / 110) % 2 ? 0xff9a5a : 0xffffff));
      if (this.solid > 0) return;
      this.crust.forEach((piece) => piece.clearTint());
      this.place();
    }
    const warned = this.warning;
    this.clock += dt;
    this.surface = this.levelAt();
    if (this.warning && !warned && this.game.cameras.main.worldView.contains((this.def.x + this.def.w / 2) * TILE, this.surface - 20)) audio.sfx('warn');
  }

  draw(g: Phaser.GameObjects.Graphics, time: number): void {
    const { x, w, floor } = { floor: this.game.room.heightPx, x: this.def.x * TILE, w: this.def.w * TILE };
    const color = this.cold ? COLD : HOT;
    const y = Math.round(this.surface);
    const boil = this.warning ? 5 : 2;
    g.fillStyle(color.glow, 0.2).fillRect(x, y - 14, w, 14).fillStyle(color.body).fillRect(x, y + 1, w, floor - y);
    if (this.cold) return;
    g.fillStyle(color.glow).fillRect(x, y + 6, w, 5);
    for (let i = 0; i < w; i += 8) {
      const lift = Math.round((Math.sin(time / 260 + i * 0.7) + Math.sin(time / 170 + i)) * boil * 0.5);
      g.fillStyle(color.top).fillRect(x + i, y - lift, 8, 4 + lift);
    }
  }
}

export class Molten {
  readonly pools: Pool[];
  private readonly g: Phaser.GameObjects.Graphics;

  constructor(private readonly game: GameScene, defs: readonly PoolDef[]) {
    this.g = game.add.graphics().setDepth(DEPTH.tiles - 1);
    this.pools = defs.map((def) => new Pool(game, def));
  }

  burns(x: number, y: number): boolean {
    return this.pools.some((pool) => pool.burns(x, y));
  }

  covers(x: number): boolean {
    return this.pools.some((pool) => pool.covers(x));
  }

  tick(dt: number): void {
    if (!this.game.player.frozen) this.pools.forEach((pool) => pool.tick(dt));
    this.g.clear();
    this.pools.forEach((pool) => pool.draw(this.g, this.game.time.now));
  }
}
