/**
 * Grano. Guarda el trigo de dos años en los cachetes de un barco y algo en los propios.
 * Marca sacos con tiza y se cambia de lugar con ellos: si el saco ya no está, llega mal parada.
 */
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { ATLAS } from '../../core/assets';
import type { GameScene } from '../../scenes/game';
import { bead } from '../../systems/beads';
import type { Hittable } from '../../systems/combat';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';

const HP = 178;
const WALK = { speed: 58, ms: 820, nearPx: 72 } as const;
const SPRAY = { warnMs: 520, count: 9, everyMs: 70, speed: 236, gravity: 520 } as const;
const TRADE = { warnMs: 900, slamMs: 420, slamPx: 74, stunMs: 2100, factor: 1.7 } as const;
const ROLL = { warnMs: 540, speed: 268, ms: 1700 } as const;
const STOMP = { warnMs: 460, ms: 380 } as const;
const SACK = { hp: 6, backMs: 5200 } as const;

interface Sack {
  image: Phaser.GameObjects.Image;
  x: number;
  floor: number;
  hp: number;
  whole: boolean;
  chalk: Phaser.GameObjects.Image;
  target?: Hittable;
}

export class Grano extends Boss {
  readonly title = 'boss.grain';
  readonly marks = [0.5];
  onHalf?: () => void;
  private half = false;
  private turn = 0;
  private dazed = false;
  private readonly sacks: Sack[];

  constructor(game: GameScene, x: number, floor: number, spots: readonly (readonly [x: number, floor: number])[]) {
    super(game, x, floor, 'grano/idle/0', { w: 54, h: 66, feet: 92 }, HP);
    this.loop('grano/idle');
    this.sacks = spots.map(([sx, row]) => this.addSack(sx * TILE, row * TILE));
    this.once('destroy', () => this.sacks.forEach(({ image, chalk }) => [image, chalk].forEach((item) => item.destroy())));
  }

  private addSack(x: number, floor: number): Sack {
    const image = this.game.add.image(x, floor + 1, ATLAS, 'prop/sack/0').setOrigin(0.5, 1).setDepth(DEPTH.prop + 6);
    const chalk = this.game.add.image(x, floor - 22, ATLAS, 'fx/tally/0').setDepth(DEPTH.fx).setVisible(false);
    const sack: Sack = { image, x, floor, hp: SACK.hp, whole: true, chalk };
    // Mientras está roto no para nada: los disparos pasan por encima del grano.
    const target: Hittable = { rect: { x: x - 17, y: floor - 40, w: 34, h: 40 }, onHit: (charged) => {
      if (!sack.whole) return;
      sack.hp -= charged ? 4 : 2;
      this.game.fx.spark(x, floor - 20);
      this.game.tweens.add({ targets: image, angle: { from: -6, to: 6 }, duration: 50, yoyo: true, onComplete: () => image.setAngle(0) });
      if (sack.hp <= 0) this.burst(sack);
    } };
    sack.target = target;
    this.game.combat.hittables.push(target);
    return sack;
  }

  /** Pone o quita el saco de lo que recibe golpes. */
  private shelter({ target }: Sack, on: boolean): void {
    const { hittables } = this.game.combat;
    const at = target ? hittables.indexOf(target) : -1;
    if (target && on && at < 0) hittables.push(target);
    if (!on && at >= 0) hittables.splice(at, 1);
  }

  private burst(sack: Sack): void {
    sack.whole = false;
    this.shelter(sack, false);
    sack.image.setFrame('prop/sack/1');
    audio.sfx('rubble');
    for (let i = 0; i < 4; i++) this.game.fx.puff(sack.x + (i - 1.5) * 10, sack.floor - 10, 0.9);
    this.game.time.delayedCall(SACK.backMs, () => {
      if (!this.active || this.hp <= 0) return;
      // Del techo siempre cae otro.
      sack.image.setFrame('prop/sack/0').setY(sack.floor - 190);
      this.game.tweens.add({ targets: sack.image, y: sack.floor + 1, duration: 420, ease: 'Quad.in', onComplete: () => {
        [sack.whole, sack.hp] = [true, SACK.hp];
        this.shelter(sack, true);
        audio.sfx('land');
      } });
    });
  }

  begin(): void {
    this.walk();
  }

  // ------------------------------------------------------------ turnos

  private walk(): void {
    this.dazed = false;
    this.touchDamage = 1;
    this.setAngle(0);
    this.perform(() => {
      const dx = this.game.player.x - this.x;
      this.face(dx);
      this.body.setVelocityX(Math.abs(dx) > WALK.nearPx ? this.facing * WALK.speed : 0);
      if (this.time > 0) return;
      this.body.setVelocityX(0);
      const turn = this.turn++;
      if (turn % 3 === 2) return this.trade();
      if (Math.abs(dx) < WALK.nearPx + 20) return this.stomp();
      if (this.half && turn % 3 === 0) return this.roll();
      this.spray();
    }, this.half ? WALK.ms * 0.62 : WALK.ms, 'grano/walk');
  }

  /** Dos cachetes llenos, de a un puñado. */
  private spray(): void {
    let left: number = SPRAY.count + (this.half ? 5 : 0);
    audio.sfx('breath');
    this.perform(() => {
      this.face(this.game.player.x - this.x);
      if (this.time > 0) return;
      if (left-- <= 0) return this.walk();
      const dx = this.game.player.x - this.x;
      const reach = Math.max(70, Math.min(330, Math.abs(dx)));
      const push = 0.72 + (left % 4) * 0.16;
      bead(this.game, this.x + this.facing * 30, this.y - 54, this.facing * reach * 1.25 * push, -SPRAY.speed + (left % 3) * 34, { frame: 'fx/kernel/0', gravity: SPRAY.gravity, radius: 6 });
      if (left % 2) audio.sfx('bead');
      this.loop('grano/spit');
      this.time = SPRAY.everyMs;
    }, SPRAY.warnMs, 'grano/puff');
  }

  private stomp(): void {
    this.perform(() => {
      if (this.time > 0) return;
      this.game.combat.hazards.strike({ x: this.x - 58, y: this.y - 26, w: 116, h: 26 }, this.x);
      for (const side of [-1, 1] as const) this.game.combat.hazards.wave(this.x + side * 34, this.y, side);
      this.game.fx.shake(6, 200);
      audio.sfx('quake');
      this.perform(() => {
        if (this.time <= 0) this.walk();
      }, STOMP.ms, 'grano/idle');
    }, STOMP.warnMs, 'grano/raise');
  }

  /** Hecha una bola. Rebota una vez en la pared. */
  private roll(): void {
    let turns = 1;
    this.perform(() => {
      if (this.time > 0) return;
      audio.sfx('roll');
      this.perform(() => {
        this.body.setVelocityX(this.facing * ROLL.speed);
        if (Math.random() < 0.25) this.game.fx.puff(this.x, this.y - 4, 0.8);
        if (this.body.blocked.left || this.body.blocked.right) {
          this.game.fx.shake(4, 140);
          audio.sfx('rubble');
          if (turns-- <= 0) return this.walk();
          this.face(-this.facing);
          this.time = ROLL.ms;
          return;
        }
        if (this.time <= 0) this.walk();
      }, ROLL.ms, 'grano/roll');
    }, ROLL.warnMs, 'grano/puff');
  }

  /** Marca un saco lejano. Un momento después, ella está ahí y el saco, donde estaba ella. */
  private trade(): void {
    const { player } = this.game;
    // Prefiere caer cerca de Rook.
    const [goal] = this.sacks.filter(({ whole, x }) => whole && Math.abs(x - this.x) > 60).sort((a, b) => Math.abs(a.x - player.x) - Math.abs(b.x - player.x));
    if (!goal) return this.spray();
    goal.chalk.setVisible(true).setAlpha(1);
    this.game.tweens.add({ targets: goal.chalk, scale: { from: 1.5, to: 1 }, duration: 260 });
    audio.sfx('chalk');
    this.perform(() => {
      this.body.setVelocityX(0);
      if (this.time > 0) return;
      goal.chalk.setVisible(false);
      const broken = !goal.whole;
      this.game.fx.boom(this.x, this.y - 30, 0.8);
      this.game.fx.boom(goal.x, goal.floor - 30, 0.8);
      audio.sfx('swap');
      this.body.reset(goal.x, goal.floor - 2);
      if (goal.whole) this.burst(goal);
      if (broken) return this.stumble();
      this.perform(() => {
        if (this.time > 0) return;
        this.game.combat.hazards.strike({ x: this.x - TRADE.slamPx, y: this.y - 34, w: TRADE.slamPx * 2, h: 34 }, this.x);
        this.game.fx.shake(6, 200);
        audio.sfx('quake');
        this.walk();
      }, TRADE.slamMs, 'grano/raise');
    }, this.half ? TRADE.warnMs * 0.75 : TRADE.warnMs, 'grano/mark');
  }

  /** Contaba con un saco abajo. */
  private stumble(): void {
    this.dazed = true;
    this.touchDamage = 0;
    this.game.fx.shake(5, 180);
    audio.sfx('rubble');
    this.perform(() => {
      if (this.time <= 0) this.walk();
    }, TRADE.stunMs, 'grano/stun');
  }

  override takeHit(hit: Hit): HitResult {
    const result = super.takeHit(this.dazed ? { ...hit, damage: hit.damage * TRADE.factor } : hit);
    if (this.half || this.vigor > 0.5 || this.hp <= 0) return result;
    this.half = true;
    this.onHalf?.();
    return result;
  }

  resume(): void {
    this.turn = 2;
    this.walk();
  }
}
