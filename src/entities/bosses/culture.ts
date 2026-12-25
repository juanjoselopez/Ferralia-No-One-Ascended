/**
 * El Cultivo: años de sobras en una bandeja. Se acostumbra a lo que se repite: el arma que más lo golpea deja de hacerle daño
 * hasta que lo golpeen con otra. El fuego lo seca por un momento.
 */
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { ATLAS } from '../../core/assets';
import { WEAPONS, type WeaponId } from '../../data/skills';
import type { GameScene } from '../../scenes/game';
import { Boss } from '../boss';
import { Enemy, type Hit, type HitResult } from '../enemy';

const HP = 150;
/** Cuánto daño seguido con una misma arma aguanta antes de acostumbrarse, y cuánto con otra para olvidarla. */
const HABIT = { learn: 20, forget: 5 } as const;
const DRY = { ms: 2400, bonus: 1.5, coolMs: 9500 } as const;
const REST = { ms: 1250, angryMs: 820 } as const;
const SLIDE = { speed: 42, ms: 1500, angry: 64 } as const;
const SPIT = { warnMs: 620, globs: 3, everyMs: 170 } as const;
const SLAM = { warnMs: 680, restMs: 620 } as const;
const BUD = { warnMs: 700, most: 3 } as const;

/** Brote: un pedazo que salta por su cuenta. */
class Sprout extends Enemy {
  override readonly acidproof = true;
  override readonly flammable = true;
  private clock = 500;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'culture/small/0', { w: 22, h: 16, feet: 28 }, 4);
    this.element = 'poison';
    this.loop('culture/small');
  }

  protected act(dt: number): void {
    this.clock -= dt;
    if (!this.grounded) return;
    this.body.setVelocityX(0);
    if (this.clock > 0) return;
    this.clock = 880;
    this.face(this.game.player.x - this.x);
    this.body.setVelocity(this.facing * 92, -190);
  }
}

export class Culture extends Boss {
  readonly title = 'boss.culture';
  readonly marks = [0.5];
  override readonly flammable = true;
  onHalf?: () => void;
  private half = false;
  private turn = 0;
  private dry = 0;
  private cool = 2500;
  /** A qué se acostumbró, y con cuánto daño lo están acostumbrando ahora. */
  private habit?: WeaponId | undefined;
  private lesson: { weapon?: WeaponId; dealt: number } = { dealt: 0 };
  private readonly badge: Phaser.GameObjects.Image;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'culture/idle/0', { w: 84, h: 64, feet: 101 }, HP);
    this.element = 'poison';
    this.badge = game.add.image(x, y, ATLAS, 'item/wrench/0').setDepth(DEPTH.fx).setVisible(false);
    this.once('destroy', () => this.badge.destroy());
    this.loop('culture/idle');
  }

  begin(): void {
    this.rest();
  }

  override tick(dt: number): void {
    this.cool -= dt;
    if (this.dry > 0) {
      this.dry -= dt;
      if (this.dry <= 0) this.rest();
    }
    // El ícono del arma que ya no le hace nada flota sobre él.
    this.badge.setPosition(this.x, this.y - 104 + Math.sin(this.game.time.now / 300) * 3);
    super.tick(dt);
  }

  private rest(): void {
    this.touchDamage = 1;
    this.perform(() => {
      const dx = this.game.player.x - this.x;
      this.face(dx);
      const edge = this.facing > 0 ? this.x > 34 * TILE : this.x < 6 * TILE;
      this.body.setVelocityX(Math.abs(dx) > 90 && !edge ? this.facing * (this.half ? SLIDE.angry : SLIDE.speed) : 0);
      if (this.time > 0) return;
      const turn = this.turn++ % (this.half ? 4 : 3);
      if (turn === 0) return this.spit();
      if (turn === 1) return this.slam();
      if (turn === 2) return this.bud();
      this.rain();
    }, this.half ? REST.angryMs : REST.ms, 'culture/idle');
  }

  private warn(ms: number, then: () => void): void {
    audio.sfx('warn');
    this.perform(() => {
      this.body.setVelocityX(0);
      if (this.time <= 0) then();
    }, ms, 'culture/warn');
  }

  /** Bocanadas en arco, una detrás de otra, hacia donde está Rook. */
  private spit(): void {
    this.warn(SPIT.warnMs, () => {
      const { game } = this;
      const count = SPIT.globs + (this.half ? 2 : 0);
      for (let i = 0; i < count; i++) game.time.delayedCall(i * SPIT.everyMs, () => {
        if (!this.active || this.hp <= 0 || game.player.frozen) return;
        audio.sfx('bubble');
        game.combat.hazards.source = { element: 'poison', might: 1 };
        game.combat.hazards.glob(this.x, this.y - 40, game.player.x + (i - (count - 1) / 2) * 46, game.room.floorBelow(game.player.x, game.player.y - 8) - 6);
      });
      this.rest();
    });
  }

  /** Se estira y cae: la onda corre hacia los dos lados. */
  private slam(): void {
    this.warn(SLAM.warnMs, () => {
      this.body.setVelocityY(-230);
      this.perform(() => {
        if (this.time > SLAM.restMs - 120 || !this.grounded) return;
        audio.sfx('quake');
        this.game.fx.shake(7, 240);
        for (const side of [-1, 1] as const) this.game.combat.hazards.wave(this.x + side * 48, this.y, side);
        if (this.half) this.game.spills.pour('green', this.x + this.facing * 84, this.y - 8);
        this.rest();
      }, SLAM.restMs, 'culture/warn');
    });
  }

  /** Suelta brotes, si no hay demasiados. */
  private bud(): void {
    const { game } = this;
    const alive = game.combat.enemies.filter((enemy) => enemy instanceof Sprout).length;
    if (alive >= BUD.most) return this.spit();
    this.warn(BUD.warnMs, () => {
      for (const side of this.half ? [-1, 1] : [this.facing]) {
        const sprout = game.adopt(new Sprout(game, this.x + side * 40, this.y - 46));
        sprout.body.setVelocity(side * 130, -220);
      }
      audio.sfx('form');
      this.rest();
    });
  }

  /** Sacude las setas: cae ácido del techo. */
  private rain(): void {
    this.warn(BUD.warnMs, () => {
      for (const i of [-1, 0, 1]) this.game.combat.hazards.jet(this.game.player.x + i * 74, 520 + (i + 1) * 180);
      this.rest();
    });
  }

  override shock(): void {
    this.flash(120);
  }

  override takeHit(hit: Hit): HitResult {
    const { weapon } = hit;
    if (weapon) {
      if (this.habit === weapon && this.dry <= 0) {
        this.lesson.dealt = 0;
        this.game.fx.spark(this.x, this.y - 40);
        return 'blocked';
      }
      if (this.lesson.weapon !== weapon) this.lesson = { weapon, dealt: 0 };
      this.lesson.dealt += hit.damage;
      if (this.habit && this.lesson.dealt >= HABIT.forget) this.learn(undefined);
      else if (!this.habit && this.lesson.dealt >= HABIT.learn && this.dry <= 0) this.learn(weapon);
    }
    if (hit.fire && this.cool <= 0 && this.dry <= 0) this.wither();
    const result = super.takeHit({ ...hit, fire: false, damage: Math.min(hit.damage, 12) * (this.dry > 0 ? DRY.bonus : 1) });
    if (this.hp > 0 && this.vigor <= 0.5 && !this.half) {
      this.half = true;
      this.perform(() => this.body.setVelocityX(0), Infinity, 'culture/warn');
      this.onHalf?.();
    }
    return result;
  }

  private learn(weapon?: WeaponId): void {
    this.habit = weapon;
    this.lesson.dealt = 0;
    this.badge.setVisible(Boolean(weapon));
    if (!weapon) return audio.sfx('dissolve');
    this.badge.setFrame(WEAPONS[weapon].frame).setAlpha(0.85);
    this.game.tweens.add({ targets: this.badge, scale: { from: 3, to: 1.6 }, duration: 300, ease: 'Back.out' });
    audio.sfx('form');
  }

  /** El fuego le saca el agua: no puede atacar y le entra todo. */
  private wither(): void {
    this.dry = DRY.ms;
    this.cool = DRY.coolMs;
    this.touchDamage = 0;
    this.learn(undefined);
    audio.sfx('flare');
    this.perform(() => this.body.setVelocityX(0), Infinity, 'culture/dry');
  }

  resume(): void {
    this.slam();
  }
}
