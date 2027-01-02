/**
 * La Caravana sin Conductor. Cruza la arena de lado a lado: se le sube al techo y se rompen
 * sus dos enganches. Sin carros, la cabeza embiste sola hasta estrellarse.
 */
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { BOSS_TELEGRAPH_MS } from '../../config/physics';
import { ATLAS } from '../../core/assets';
import type { Rect } from '../../core/types';
import type { GameScene } from '../../scenes/game';
import { Boss } from '../boss';
import { hard } from '../hard';
import type { Hit, HitResult } from '../enemy';

const HP = 54;
/** Distancia entre el centro de la cabeza y el de cada carro. */
const SPACING = [106, 208] as const;
const HOOK_GAP = 53;
/** Altura del techo sobre el suelo. */
const ROOF_PX = 58;
const CROSS_SPEED = [195, 235] as const;
/** Modo difícil: cuánto más rápido va por cada carro que le falta. Más liviana, más rápida. */
const LIGHTER = 0.16;
/** Donde espera en la presentación: la trompa asoma por el túnel de la izquierda y el resto queda afuera. */
const LAIR_X = -14;
const RAM_SPEED = 300;
const OUTSIDE_PX = 90;
const BRAKE_MS = 1800;
const BRAKE_IMMUNE_MS = 6000;

interface Car {
  image: Phaser.Types.Physics.Arcade.ImageWithDynamicBody;
  hook: Phaser.GameObjects.Image;
}

export class Caravan extends Boss {
  readonly title = 'boss.caravan';
  readonly marks = [2 / 3, 1 / 3];
  override readonly bounded = false;
  private readonly cars: Car[] = [];
  private readonly roof: Phaser.Types.Physics.Arcade.ImageWithDynamicBody;
  private brake = 0;
  private immune = 0;
  private thrown = 0;

  constructor(game: GameScene, y: number) {
    super(game, LAIR_X, y, 'caravan/idle/0', { w: 92, h: 46, feet: 71 }, HP);
    this.touchDamage = 0;
    // Está afuera de la sala: ni pesa ni choca, o caería al vacío antes de empezar.
    this.body.setAllowGravity(false);
    this.body.checkCollision.none = true;
    this.face(1);
    // Pasa por detrás de los muros al entrar y al salir.
    this.setDepth(DEPTH.tiles - 2);
    this.roof = this.addRoof('prop/traincar', 60).setVisible(false);
    for (let i = 0; i < SPACING.length; i++) {
      const hook = game.add.image(0, 0, ATLAS, 'prop/hook').setDepth(DEPTH.enemy);
      game.tweens.add({ targets: hook, scale: { from: 1, to: 1.25 }, duration: 320, yoyo: true, repeat: -1 });
      this.cars.push({ image: this.addRoof('prop/traincar', 96), hook });
    }
    this.once('destroy', () => {
      this.roof.destroy();
      this.cars.forEach(({ image, hook }) => (image.destroy(), hook.destroy()));
    });
    this.towed.push(this.roof.body, ...this.cars.map(({ image }) => image.body));
    this.place(LAIR_X);
    this.lightLast();
  }

  /** Solo brilla el enganche que se puede romper. */
  private lightLast(): void {
    this.cars.forEach(({ hook }, i) => (i === this.cars.length - 1 ? hook.clearTint() : hook.setTint(0x6a6078)));
  }

  /** Techo que sostiene y transporta a Rook. */
  private addRoof(frame: string, width: number): Phaser.Types.Physics.Arcade.ImageWithDynamicBody {
    const image = this.game.physics.add.image(0, 0, ATLAS, frame).setOrigin(0.5, 1).setDepth(DEPTH.tiles - 2);
    image.body.setAllowGravity(false).setImmovable(true).setSize(width, 10, false).setOffset((image.width - width) / 2, image.height - ROOF_PX);
    image.body.checkCollision.down = image.body.checkCollision.left = image.body.checkCollision.right = false;
    this.game.physics.add.collider(this.game.player, image, undefined, () => this.game.player.body.velocity.y >= 0 && !this.game.player.dropping);
    return image;
  }

  /** Mueve todo el tren con su cabeza en `x`. */
  private place(x: number): void {
    this.x = x;
    const back = -this.facing;
    this.roof.setPosition(x + back * 22, this.y);
    this.cars.forEach(({ image, hook }, i) => {
      image.setPosition(x + back * (SPACING[i] ?? 0), this.y);
      hook.setPosition(image.x - back * HOOK_GAP, this.y - ROOF_PX - 2);
    });
  }

  private drive(speed: number): void {
    const real = speed * (this.brake > 0 ? 0.45 : 1);
    for (const body of [this.body, this.roof.body, ...this.cars.map(({ image }) => image.body)]) body.velocity.set(this.facing * real, 0);
    this.cars.forEach(({ image, hook }) => hook.setPosition(image.x + this.facing * HOOK_GAP, this.y - ROOF_PX - 2));
    // Solo hiere el frente: al techo se llega saltando por encima.
    this.game.combat.hazards.strike({ x: this.x + this.facing * 40 - 14, y: this.y - 34, w: 28, h: 34 }, this.x);
  }

  /** En difícil, cada carro perdido la acelera. */
  private get lightness(): number {
    return hard() ? 1 + LIGHTER * (SPACING.length - this.cars.length) : 1;
  }

  private get length(): number {
    return SPACING[this.cars.length - 1] ?? 0;
  }

  begin(): void {
    // La primera pasada sale de donde ya se la vio asomar.
    this.announce();
  }

  protected override act(dt: number): void {
    this.brake -= dt;
    this.immune -= dt;
    super.act(dt);
  }

  // ------------------------------------------------------- con carros

  private arrive(): void {
    // Alterna el lado: el faro asoma antes de que entre.
    this.face(-this.facing);
    const { widthPx } = this.game.room;
    this.place(this.facing > 0 ? -OUTSIDE_PX : widthPx + OUTSIDE_PX);
    this.announce();
  }

  /** Una luz en el borde y un temblor avisan por dónde cruza. */
  private announce(): void {
    const { widthPx } = this.game.room;
    this.drive(0);
    audio.sfx('warn');
    const glow = this.game.fx.glow(this.facing > 0 ? TILE : widthPx - TILE, this.y - 34, 1.8);
    this.game.fx.shake(3, 700);
    this.perform(() => {
      if (this.time > 0) return;
      glow.destroy();
      this.perform(() => this.cross(), 20_000, 'caravan/roll');
    }, BOSS_TELEGRAPH_MS + 450, 'caravan/idle');
  }

  private cross(): void {
    this.drive((CROSS_SPEED[2 - this.cars.length] ?? CROSS_SPEED[1]) * this.lightness);
    const tail = this.x - this.facing * (this.length + 60);
    if (this.facing > 0 ? tail > this.game.room.widthPx : tail < 0) this.arrive();
  }

  private detach(): void {
    const car = this.cars.pop();
    if (!car) return;
    const { image, hook } = car;
    hook.destroy();
    image.body.enable = false;
    audio.sfx('boom');
    this.game.fx.shake(8, 320);
    this.game.fx.boom(image.x, image.y - 24, 1.8);
    this.game.tweens.add({ targets: image, angle: this.facing * -14, y: image.y + 10, alpha: 0, duration: 700, onComplete: () => image.destroy() });
    this.lightLast();
    if (this.cars.length) return;
    this.game.ui.hint('hint.caravan2', 7000);
    this.roof.body.enable = false;
    this.perform(() => this.leave(), 20_000, 'caravan/roll');
  }

  // ------------------------------------------------------------ sola

  /** Termina de cruzar antes de volver como cabeza suelta. */
  private leave(): void {
    this.drive(CROSS_SPEED[1] * this.lightness);
    if (this.x > -OUTSIDE_PX && this.x < this.game.room.widthPx + OUTSIDE_PX) return;
    this.face(-this.facing);
    this.perform(() => {
      this.drive(110);
      const edge = this.facing > 0 ? 5 * TILE : this.game.room.widthPx - 5 * TILE;
      if ((this.x - edge) * this.facing >= 0) this.aim();
    }, 20_000, 'caravan/roll');
  }

  private aim(): void {
    this.drive(0);
    this.thrown = 0;
    this.setDepth(DEPTH.enemy);
    this.perform(() => {
      // Suelta ruedas mientras junta presión.
      const due = Math.floor((1500 - this.time) / 420);
      if (due > this.thrown && this.thrown < 2) {
        this.thrown++;
        this.game.combat.hazards.disc(this.x - this.facing * 10, this.y - 64, this.game.player.x + (this.thrown - 1.5) * 50, this.y);
      }
      if (this.time > 0) return;
      audio.sfx('warn');
      this.perform(() => this.time <= 0 && this.perform(() => this.ram(), 5000, 'caravan/roll'), BOSS_TELEGRAPH_MS, 'caravan/idle');
      this.flash(120);
    }, 1500, 'caravan/roll');
  }

  private ram(): void {
    this.drive((RAM_SPEED + (1 - this.vigor) * 60) * (1 + (this.lightness - 1) / 2));
    const edge = this.facing > 0 ? this.game.room.widthPx - 4.4 * TILE : 4.4 * TILE;
    if ((this.x - edge) * this.facing < 0) return;
    this.drive(0);
    this.game.fx.shake(9, 320);
    audio.sfx('boom');
    this.perform(() => {
      if (this.time > 0) return;
      this.face(-this.facing);
      this.aim();
    }, 1900, 'caravan/stun');
  }

  // --------------------------------------------------------- golpes

  /** La Chispa traba los frenos un momento. */
  override shock(): void {
    if (this.immune > 0) return;
    this.immune = BRAKE_IMMUNE_MS;
    this.brake = BRAKE_MS;
    this.flash(180);
  }

  /** Con carros, solo cuenta el último enganche. */
  override hitbox(): Rect {
    const hook = this.cars.at(-1)?.hook;
    return hook ? { x: hook.x - 18, y: hook.y - 30, w: 36, h: 44 } : super.hitbox();
  }

  override takeHit(hit: Hit): HitResult {
    const before = this.cars.length;
    // Un golpe no salta de una fase a otra.
    const least = (HP / 3) * before;
    const damage = Math.min(hit.damage, this.hp - least);
    const result = super.takeHit({ ...hit, damage });
    if (before && this.hp <= least) this.detach();
    return result;
  }
}
