/**
 * Corwen en la última parte: ya no pelea con Rook. Vuela hasta la rueda que acaba de abrirse y trata de cerrarla.
 * Un golpe a tiempo se lo impide. Termina cuando las tres quedan abiertas a la vez.
 */
import type { Element } from '../../config/ailments';
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { ATLAS } from '../../core/assets';
import type { GameScene } from '../../scenes/game';
import { Boss } from '../boss';
import type { HitResult } from '../enemy';

/** Las tres ruedas: columna y fila. Bajo cada una hay una repisa. */
const WHEELS = [[5, 9.4], [34.6, 9.4], [20, 5.4]] as const;
const CLOSE_MS = 2300;
const FLY_MS = 950;
/** Cuánto tarda en reaccionar. */
const DELAY_MS = 2600;
const STAGGER_MS = 3800;
const LEAK_MS = 2300;

interface Wheel {
  x: number;
  y: number;
  image: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Image;
  open: boolean;
}

export class Keeper extends Boss {
  readonly title = 'boss.corwen.wall';
  override element: Element | undefined = 'water';
  private readonly wheels: Wheel[];
  private target?: Wheel | undefined;
  private closing = false;
  private leak = LEAK_MS;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'corwen/idle/0', { w: 26, h: 72, feet: 93 }, WHEELS.length);
    this.touchDamage = 0;
    this.body.setAllowGravity(false);
    this.body.checkCollision.none = true;
    this.wheels = WHEELS.map(([column, row]) => this.addWheel(column * TILE, row * TILE));
    this.loop('corwen/idle');
  }

  private addWheel(x: number, y: number): Wheel {
    const { game } = this;
    const image = game.add.image(x, y, ATLAS, 'prop/sluicewheel').setScale(1.3).setDepth(DEPTH.prop + 5);
    const glow = game.fx.glow(x, y, 0.9, true).setVisible(false);
    const wheel: Wheel = { x, y, image, glow, open: false };
    game.combat.hittables.push({ rect: { x: x - 22, y: y - 22, w: 44, h: 46 }, onHit: () => this.turn(wheel) });
    return wheel;
  }

  begin(): void {
    this.hover();
  }

  private turn(wheel: Wheel): void {
    if (wheel.open || this.hp <= 0) return;
    this.spin(wheel, true);
    this.hp = this.wheels.filter(({ open }) => !open).length;
    if (this.hp > 0) return;
    this.body.setVelocity(0, 0);
    this.perform(() => undefined, Infinity, 'corwen/lever');
    this.game.time.delayedCall(700, () => this.onEnd?.());
  }

  private spin(wheel: Wheel, open: boolean): void {
    wheel.open = open;
    wheel.glow.setVisible(open);
    wheel.image.setTint(open ? 0x8affc0 : 0xffffff);
    this.game.tweens.add({ targets: wheel.image, angle: wheel.image.angle + (open ? 360 : -360), duration: 600 });
    audio.sfx(open ? 'gate' : 'clank');
    if (open) audio.sfx('splash');
    this.game.fx.shake(open ? 6 : 3, 280);
  }

  protected override act(dt: number): void {
    super.act(dt);
    // El muro cede: chorros que caen del techo, siempre avisados.
    this.leak -= dt;
    if (this.leak > 0 || this.hp <= 0) return;
    this.leak = LEAK_MS - 400 * (WHEELS.length - this.hp);
    const { player, combat, fx } = this.game;
    combat.hazards.jet(player.x + (Math.random() - 0.5) * 60, 850);
    combat.hazards.jet((4 + Math.random() * 32) * TILE, 1050);
    fx.shake(3, 260);
  }

  private hover(ms: number = DELAY_MS): void {
    const home = { x: 20 * TILE + (this.x < 20 * TILE ? -70 : 70), y: 13 * TILE };
    const from = { x: this.x, y: this.y };
    this.closing = false;
    this.perform(() => {
      const k = Math.min(1, (ms - this.time) / 800);
      this.body.reset(from.x + (home.x - from.x) * k, from.y + (home.y - from.y) * k + Math.sin(this.time / 240) * 4);
      this.face(this.towardsPlayer());
      if (this.time > 0) return;
      const open = this.wheels.filter((wheel) => wheel.open);
      this.target = open[open.length - 1];
      if (this.target) this.fly(this.target);
      else this.hover(700);
    }, ms, 'corwen/idle');
  }

  private fly({ x, y }: Wheel): void {
    const from = { x: this.x, y: this.y };
    const side = x < 20 * TILE ? 20 : -20;
    this.face(x - from.x);
    audio.sfx('dash');
    this.perform(() => {
      const k = Math.min(1, 1 - this.time / FLY_MS);
      this.body.reset(from.x + (x + side - from.x) * k, from.y + (y + 42 - from.y) * k - Math.sin(k * Math.PI) * 30);
      if (this.time <= 0) this.close();
    }, FLY_MS, 'corwen/sweep');
  }

  private close(): void {
    const wheel = this.target;
    if (!wheel) return this.hover();
    this.closing = true;
    this.face(wheel.x - this.x);
    audio.sfx('warn');
    this.perform(() => {
      wheel.image.angle -= 1.4;
      if (Math.random() < 0.12) this.game.fx.spark(wheel.x, wheel.y);
      if (this.time > 0) return;
      this.spin(wheel, false);
      this.hp = this.wheels.filter(({ open }) => !open).length;
      this.hover();
    }, CLOSE_MS, 'corwen/lever');
  }

  override shock(): void {
    this.flash(120);
  }

  /** No tiene vida que perder: solo se la interrumpe. */
  override takeHit(): HitResult {
    if (!this.closing) return 'ignored';
    this.flash();
    this.game.fx.shake(4, 140);
    this.hover(STAGGER_MS);
    return 'hurt';
  }
}
