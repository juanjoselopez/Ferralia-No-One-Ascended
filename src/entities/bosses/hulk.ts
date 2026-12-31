/**
 * El Casco Vacío: el barco es la sala. Primero, tres torretas que apuntan a Rook y no miran quién está detrás:
 * hay que ponerse en medio de dos. Después levanta la proa y todo rueda hacia un lado.
 */
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { ATLAS } from '../../core/assets';
import type { GameScene } from '../../scenes/game';
import { barrel, fireShell } from '../../systems/cargo';
import { Tilt } from '../../systems/tilt';
import { lacking } from '../../rush/run';
import { Boss } from '../boss';
import { Enemy, type Hit, type HitResult } from '../enemy';

const HP = 172;
/** Parte de la vida que se va con cada torreta. */
const GUN_SHARE = 0.2;
const GUN = { shells: 2, armor: 0.3, hp: 30, warnMs: 980, lockMs: 330, restMs: 620, pivotPx: 26, barrelPx: 34 } as const;
const EYE = { shutMs: 1500, openMs: 2700, armor: 0.12 } as const;
const ROLL = { count: 3, everyMs: 620, speed: -175 } as const;
const VOLLEY = { warnMs: 760, low: 20, high: 58 } as const;
const TILT_DEGREES = -2.4;

/** Una de las tres torretas. La gira para seguir a Rook y dispara derecho. */
class HulkGun extends Enemy {
  override readonly scripted = true;
  override readonly conductive = false;
  private readonly pipe: Phaser.GameObjects.Image;
  private aim = Math.PI;
  broken = false;
  hits = 0;
  onBreak?: () => void;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'prop/hulkgun/0', { w: 46, h: 40, feet: 54 }, GUN.hp);
    this.body.setAllowGravity(false).setImmovable(true);
    this.touchDamage = 0;
    this.pipe = game.add.image(x, y - GUN.pivotPx, ATLAS, 'prop/hulkbarrel').setOrigin(0.05, 0.5).setDepth(DEPTH.enemy - 1).setRotation(this.aim);
    this.once('destroy', () => this.pipe.destroy());
  }

  /** De dónde sale el tiro. */
  get muzzle(): { x: number; y: number; angle: number } {
    return { x: this.x + Math.cos(this.aim) * GUN.barrelPx, y: this.y - GUN.pivotPx + Math.sin(this.aim) * GUN.barrelPx, angle: this.aim };
  }

  track(): void {
    const { player } = this.game;
    const want = Math.atan2(player.y - 18 - (this.y - GUN.pivotPx), player.x - this.x);
    const gap = Math.atan2(Math.sin(want - this.aim), Math.cos(want - this.aim));
    this.aim += gap * 0.16;
    this.pipe.setRotation(this.aim);
  }

  /** Una bala de otra torreta. */
  struck(): void {
    if (this.broken) return;
    this.hits++;
    this.setFrame('prop/hulkgun/1');
    this.game.fx.shake(7, 220);
    if (this.hits >= GUN.shells) this.crumble();
  }

  crumble(): void {
    if (this.broken) return;
    this.broken = true;
    this.setFrame('prop/hulkgun/2');
    this.pipe.setTint(0x6a6470);
    this.game.tweens.add({ targets: this.pipe, rotation: Math.cos(this.aim) < 0 ? Math.PI - 0.6 : 0.6, duration: 420, ease: 'Bounce.out' });
    for (let i = 0; i < 3; i++) this.game.time.delayedCall(i * 140, () => this.active && this.game.fx.boom(this.x + (i - 1) * 16, this.y - 22, 1.2));
    audio.sfx('boom');
    this.onBreak?.();
  }

  /** Los golpes de Rook apenas la rayan. */
  override takeHit(hit: Hit): HitResult {
    if (this.broken) return 'ignored';
    if (hit.damage && !(hit.charged && hit.kind === 'shot' && hit.weapon === undefined)) {
      this.hp -= hit.damage * GUN.armor;
      if (this.hp <= 0) this.crumble();
    }
    this.flash();
    return 'blocked';
  }

  override tick(): void {
    this.body.setVelocity(0, 0);
  }

  protected act(): void {
    // La mueve el barco.
  }
}

export class Hulk extends Boss {
  readonly title = 'boss.hulk';
  readonly marks = [1 - GUN_SHARE * 2];
  /** Cayeron dos torretas: el barco se mueve. */
  onLift?: () => void;
  private readonly guns: HulkGun[];
  private readonly line: Phaser.GameObjects.Graphics;
  private readonly tilt: Tilt;
  private turn = 0;
  private lifted = false;
  private open = false;

  constructor(game: GameScene, x: number, private readonly floor: number, spots: readonly (readonly [number, number])[]) {
    super(game, x, floor, 'hulk/shut/0', { w: 92, h: 98, feet: 116 }, HP);
    this.body.setAllowGravity(false).setImmovable(true);
    this.setDepth(DEPTH.enemy - 2);
    this.touchDamage = 0;
    this.tilt = new Tilt(game);
    this.guns = spots.map(([gx, gy]) => {
      const gun = new HulkGun(game, gx * TILE, gy * TILE);
      game.combat.add(gun);
      gun.onBreak = () => this.lose();
      return gun;
    });
    this.line = game.add.graphics().setDepth(DEPTH.fx - 1);
    this.once('destroy', () => {
      this.line.destroy();
      this.tilt.reset();
    });
  }

  private get living(): HulkGun[] {
    return this.guns.filter((gun) => !gun.broken);
  }

  begin(): void {
    this.shoot();
  }

  override tick(dt: number): void {
    if (this.lifted && !this.game.player.frozen && this.hp > 0) this.tilt.tick(dt);
    super.tick(dt);
  }

  // --------------------------------------------------------- torretas

  private shoot(): void {
    const { living } = this;
    if (this.lifted) return;
    const gun = living[this.turn++ % living.length];
    if (!gun) return;
    audio.sfx('warn');
    this.perform(() => {
      const locked = this.time < GUN.lockMs;
      if (!locked) gun.track();
      this.draw(gun, locked);
      if (this.time > 0) return;
      this.line.clear();
      const { x, y, angle } = gun.muzzle;
      fireShell(this.game, { x, y, angle, from: gun, onHit: (enemy) => enemy instanceof HulkGun && enemy.struck() });
      this.perform(() => {
        if (this.time <= 0) this.shoot();
      }, GUN.restMs);
    }, GUN.warnMs + GUN.lockMs);
  }

  /** Línea de tiro completa, para ver a quién más alcanza. */
  private draw(gun: HulkGun, locked: boolean): void {
    const { x, y, angle } = gun.muzzle;
    const { room } = this.game;
    let far = 0;
    while (far < 700 && !room.isSolid(x + Math.cos(angle) * far, y + Math.sin(angle) * far)) far += 8;
    const blink = Math.floor(this.game.time.now / 70) % 2;
    this.line.clear().lineStyle(locked ? 3 : 1, locked ? 0xff4a2a : 0xffb06a, locked && blink ? 0.9 : 0.5).lineBetween(x, y, x + Math.cos(angle) * far, y + Math.sin(angle) * far);
  }

  private lose(): void {
    if (this.hp <= 0) return;
    super.takeHit({ damage: this.maxHp * GUN_SHARE, x: this.x, y: this.y, kind: 'shot' });
    // Las otras dos están en alto: en el boss rush sin las Botas, con la del suelo alcanza.
    if (this.guns.length - this.living.length < (lacking('boots') ? 1 : 2) || this.lifted) return;
    this.lifted = true;
    this.line.clear();
    this.perform(() => undefined, 1e9);
    this.onLift?.();
  }

  // ------------------------------------------------- la proa se levanta

  /** Sigue tras la conversación de mitad de pelea. */
  resume(): void {
    this.guns.forEach((gun) => gun.crumble());
    this.tilt.goal = TILT_DEGREES;
    audio.sfx('creak');
    audio.sfx('quake');
    this.game.fx.shake(8, 900);
    this.touchDamage = 1;
    this.perform(() => {
      if (this.time <= 0) this.roll();
    }, 1200, 'hulk/shut');
  }

  private roll(): void {
    this.open = false;
    this.loop('hulk/shut');
    let left: number = ROLL.count + (this.vigor < 0.3 ? 1 : 0);
    this.perform(() => {
      if (this.time > 0) return;
      if (left-- <= 0) return this.volley();
      barrel(this.game, this.x - 52, this.floor, ROLL.speed * (1 + (left % 2) * 0.22));
      audio.sfx('roll');
      this.time = ROLL.everyMs;
    }, 420);
  }

  /** Un tiro a ras del suelo o a la altura de la cabeza: el primero se salta; el segundo, no. */
  private volley(): void {
    const low = this.turn++ % 3 !== 1;
    const y = this.floor - (low ? VOLLEY.low : VOLLEY.high);
    audio.sfx('warn');
    this.perform(() => {
      const blink = Math.floor(this.game.time.now / 70) % 2;
      this.line.clear().lineStyle(blink ? 3 : 1, 0xff5a2a, 0.7).lineBetween(this.x - 40, y, TILE, y);
      if (this.time > 0) return;
      this.line.clear();
      fireShell(this.game, { x: this.x - 46, y, angle: Math.PI, from: this });
      this.gaze();
    }, VOLLEY.warnMs);
  }

  /** Abre el ojo para ver a quién le tira. Es cuando se le puede pegar. */
  private gaze(): void {
    this.open = true;
    this.loop('hulk/open');
    audio.sfx('lampOn');
    this.perform(() => {
      if (this.time > 0) return;
      this.open = false;
      this.perform(() => {
        if (this.time <= 0) this.roll();
      }, EYE.shutMs * 0.4, 'hulk/shut');
    }, EYE.openMs);
  }

  override takeHit(hit: Hit): HitResult {
    if (!this.lifted) return 'blocked';
    if (this.open) return super.takeHit(hit);
    super.takeHit({ ...hit, damage: hit.damage * EYE.armor });
    return 'blocked';
  }
}
