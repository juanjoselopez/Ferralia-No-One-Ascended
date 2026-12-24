/** Enemigos del Campo de Espejos. */
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH } from '../../config/display';
import { overlaps } from '../../core/types';
import type { GameScene } from '../../scenes/game';
import { Enemy, type Hit, type HitResult } from '../enemy';

/** Espejista: devuelve los disparos que recibe de frente. Tarda en darse vuelta. */
export class Mirrorer extends Enemy {
  private mode: 'walk' | 'wind' | 'bash' | 'rest' = 'walk';
  private time = 0;
  private turning = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'mirrorer/idle/0', { w: 30, h: 42, feet: 54 }, 7);
    this.face(-1);
  }

  protected act(dt: number): void {
    this.time -= dt;
    const dx = this.game.player.x - this.x;
    if (this.mode === 'walk') {
      const behind = Math.sign(dx) !== this.facing;
      this.turning = behind ? this.turning + dt : 0;
      if (this.turning > 620) this.face(dx);
      this.body.setVelocityX(!behind && this.canStep() ? this.facing * 42 : 0);
      this.loop(behind ? 'mirrorer/idle' : 'mirrorer/run');
      if (!behind && Math.abs(dx) < 62 && Math.abs(this.game.player.y - this.y) < 40) {
        audio.sfx('warn');
        this.set('wind', 430);
      }
    } else if (this.mode === 'wind') {
      this.body.setVelocityX(0);
      if (this.time <= 0) this.set('bash', 230);
    } else if (this.mode === 'bash') {
      this.body.setVelocityX(this.canStep() ? this.facing * 240 : 0);
      if (this.time <= 0) this.set('rest', 700);
    } else {
      this.body.setVelocityX(0);
      if (this.time <= 0) this.set('walk', 0);
    }
  }

  private set(mode: Mirrorer['mode'], ms: number): void {
    this.mode = mode;
    this.time = ms;
    this.loop({ walk: 'mirrorer/run', wind: 'mirrorer/wind', bash: 'mirrorer/bash', rest: 'mirrorer/idle' }[mode]);
  }

  override takeHit(hit: Hit): HitResult {
    const front = Math.sign(hit.x - this.x) === this.facing && this.stunned <= 0 && this.mode !== 'rest';
    if (!front || hit.heavy || hit.kind === 'dive') return super.takeHit(hit);
    if (hit.kind === 'shot') this.game.combat.hazards.spit(this.x + this.facing * 24, hit.y, this.facing * 260, 0, true);
    return 'blocked';
  }
}

/** Polilla solar: prefiere la luz a Rook. Se la guía hasta un rayo. */
export class Moth extends Enemy {
  private clock = Math.random() * 6000;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'moth/fly/0', { w: 22, h: 20, feet: 28 }, 2);
    this.body.setAllowGravity(false);
  }

  protected act(dt: number): void {
    this.clock += dt;
    this.loop('moth/fly');
    const { player, optics } = this.game;
    const light = optics?.nearest(this.x, this.y);
    const lured = light && Math.hypot(light.x - this.x, light.y - this.y) < 96;
    const goal = lured ? light : { x: player.x, y: player.y - 24 };
    const [dx, dy] = [goal.x - this.x, goal.y - this.y];
    const far = Math.max(1, Math.hypot(dx, dy));
    const speed = lured ? 70 : 88;
    this.face(dx);
    this.body.setVelocity((dx / far) * speed, (dy / far) * speed + Math.sin(this.clock / 190) * 70);
  }
}

/** Heliógrafo: traza una línea fina, la fija y dispara por ella. El Impulso la atraviesa. */
export class Helio extends Enemy {
  private time = 900;
  private mode: 'wait' | 'aim' | 'lock' | 'fire' = 'wait';
  private angle_ = 0;
  private readonly line: Phaser.GameObjects.Graphics;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'helio/idle/0', { w: 26, h: 58, feet: 63 }, 6);
    this.touchDamage = 0;
    this.body.setImmovable(true);
    this.line = game.add.graphics().setDepth(DEPTH.fx);
    this.once('destroy', () => this.line.destroy());
  }

  private get eye(): { x: number; y: number } {
    return { x: this.x, y: this.y - 45 };
  }

  protected act(dt: number): void {
    this.time -= dt;
    this.body.setVelocityX(0);
    const { player } = this.game;
    const { x, y } = this.eye;
    if (this.mode === 'wait') {
      this.loop('helio/idle');
      if (this.time <= 0 && Math.hypot(player.x - x, player.y - y) < 270) this.set('aim', 900);
      return;
    }
    if (this.mode === 'aim') this.angle_ = Math.atan2(player.y - 18 - y, player.x - x);
    const end = this.reach();
    this.line.clear();
    if (this.mode === 'fire') {
      this.line.lineStyle(9, 0xffe08a, 0.4).lineBetween(x, y, end.x, end.y).lineStyle(4, 0xffffff, 1).lineBetween(x, y, end.x, end.y);
      this.strike(end);
    } else {
      this.line.lineStyle(1, this.mode === 'lock' ? 0xffffff : 0xffd070, this.mode === 'lock' ? 1 : 0.6).lineBetween(x, y, end.x, end.y);
    }
    if (this.time > 0) return;
    if (this.mode === 'aim') {
      audio.sfx('warn');
      this.set('lock', 340);
    } else if (this.mode === 'lock') {
      audio.sfx('missile');
      this.set('fire', 260);
    } else {
      this.line.clear();
      this.set('wait', 1500);
    }
  }

  private set(mode: Helio['mode'], ms: number): void {
    this.mode = mode;
    this.time = ms;
    this.loop(mode === 'wait' ? 'helio/idle' : mode === 'fire' ? 'helio/fire' : 'helio/aim');
  }

  private reach(): { x: number; y: number } {
    const { x, y } = this.eye;
    const [dx, dy] = [Math.cos(this.angle_), Math.sin(this.angle_)];
    let far = 0;
    while (far < 420 && !this.game.room.isSolid(x + dx * far, y + dy * far)) far += 6;
    return { x: x + dx * far, y: y + dy * far };
  }

  private strike(end: { x: number; y: number }): void {
    const { x, y } = this.eye;
    const far = Math.hypot(end.x - x, end.y - y);
    for (let d = 0; d < far; d += 10) {
      const box = { x: x + ((end.x - x) * d) / far - 4, y: y + ((end.y - y) * d) / far - 4, w: 8, h: 8 };
      if (overlaps(box, this.game.player.hitbox())) return void this.game.player.hurt(1, x);
    }
  }

  override shock(ms: number): void {
    super.shock(ms);
    this.line.clear();
    this.set('wait', 700);
  }

  override takeHit(hit: Hit): HitResult {
    const result = super.takeHit(hit);
    if (this.active) this.body.setVelocityX(0);
    this.stunned = Math.min(this.stunned, 40);
    return result;
  }
}
