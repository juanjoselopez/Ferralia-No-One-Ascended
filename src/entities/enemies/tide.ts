/** Enemigos del Cauce y de Puerto Salvia: lo que vive en el barro, un dron de pesca y los soldados de la llave. */
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH } from '../../config/display';
import { ATLAS } from '../../core/assets';
import { overlaps } from '../../core/types';
import type { GameScene } from '../../scenes/game';
import { around } from '../../systems/hazards';
import { Enemy, type Hit, type HitResult } from '../enemy';

const LURK = { sensePx: 46, warnMs: 420, upMs: 1500, restMs: 1300 } as const;

/** Lamprea de barro: solo se ve el lomo. Muerde a quien se queda cerca; después queda expuesta. */
export class Lamprey extends Enemy {
  override readonly aquatic: boolean = true;
  private mode: 'hide' | 'warn' | 'up' | 'rest' = 'hide';
  private time = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'lamprey/idle/0', { w: 22, h: 40, feet: 55 }, 7);
    this.body.setAllowGravity(false).setImmovable(true);
    this.touchDamage = 0;
  }

  protected act(dt: number): void {
    this.time -= dt;
    this.body.setVelocity(0, 0);
    const { player, fx } = this.game;
    const near = Math.abs(player.x - this.x) < LURK.sensePx && player.y > this.y - 60 && player.y < this.y + 40;
    if (this.mode === 'hide') {
      this.loop('lamprey/idle');
      if (near && this.time <= 0) this.set('warn', LURK.warnMs);
    } else if (this.mode === 'warn') {
      if (Math.random() < 0.4) fx.puff(this.x + (Math.random() - 0.5) * 26, this.y - 4, 0.6);
      if (this.time <= 0) this.set('up', LURK.upMs);
    } else if (this.mode === 'up') {
      this.face(this.towardsPlayer());
      this.loop('lamprey/bite');
      if (this.time <= 0) this.set('rest', LURK.restMs);
    } else {
      this.loop('lamprey/idle');
      if (this.time <= 0) this.set('hide', 0);
    }
  }

  private set(mode: Lamprey['mode'], ms: number): void {
    this.mode = mode;
    this.time = ms;
    this.touchDamage = mode === 'up' ? 1 : 0;
    if (mode === 'warn') audio.sfx('warn');
    if (mode === 'up') audio.sfx('splash');
  }

  override takeHit(hit: Hit): HitResult {
    // Hundida solo la alcanza la picada, que la saca del barro.
    if (this.mode !== 'up' && hit.kind !== 'dive') return 'ignored';
    if (this.mode !== 'up') this.set('up', LURK.upMs);
    const result = super.takeHit(hit);
    if (this.active) this.body.setVelocity(0, 0);
    return result;
  }
}

const CAST = { nearPx: 170, warnMs: 480, speed: 210, snareMs: 1500, restMs: 2300 } as const;

/** Red errante: no hace daño grave, pero sujeta. El Impulso la atraviesa y la Brasa la quema. */
export class NetDrone extends Enemy {
  private readonly home: { x: number; y: number };
  private clock = Math.random() * 1000;
  private rest = 900;
  private warn = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'net/idle/0', { w: 26, h: 22, feet: 28 }, 5);
    this.body.setAllowGravity(false);
    this.home = { x, y };
  }

  protected act(dt: number): void {
    this.clock += dt;
    this.rest -= dt;
    const { player } = this.game;
    this.loop(this.rest > CAST.restMs - 900 ? 'net/cast' : 'net/idle');
    if (this.warn > 0) {
      this.warn -= dt;
      this.body.setVelocity(0, -14);
      this.setTint(Math.floor(this.warn / 70) % 2 ? 0xffd090 : 0xffffff);
      if (this.warn <= 0) this.cast();
      return;
    }
    const goal = this.home.x + Math.max(-110, Math.min(110, player.x - this.home.x));
    this.body.setVelocity((goal - this.x) * 0.8, (this.home.y + Math.sin(this.clock / 300) * 8 - this.y) * 3);
    if (this.rest <= 0 && Math.abs(player.x - this.x) < CAST.nearPx && player.y > this.y) {
      this.warn = CAST.warnMs;
      audio.sfx('warn');
    }
  }

  private cast(): void {
    const { game } = this;
    const { player, combat } = game;
    this.clearTint();
    this.rest = CAST.restMs;
    audio.sfx('missile');
    const angle = Math.atan2(player.y - 18 - this.y, player.x - this.x);
    const sprite = game.add.sprite(this.x, this.y, ATLAS, 'fx/net/0').setDepth(DEPTH.fx).setScale(0.6);
    let left = 1500;
    combat.hazards.list.push({ sprite, tick: (dt) => {
      left -= dt;
      sprite.x += (Math.cos(angle) * CAST.speed * dt) / 1000;
      sprite.y += (Math.sin(angle) * CAST.speed * dt) / 1000;
      sprite.setScale(Math.min(1.1, sprite.scaleX + dt / 900)).setRotation(sprite.rotation + dt / 500);
      if (overlaps(around(sprite.x, sprite.y, 13), player.hitbox()) && player.vulnerable) {
        player.snare = CAST.snareMs;
        audio.sfx('grip');
        this.wrap(player);
        return false;
      }
      return left > 0 && !game.room.isSolid(sprite.x, sprite.y);
    } });
  }

  /** La red queda sobre Rook mientras lo sujeta. */
  private wrap(player: GameScene['player']): void {
    const { game } = this;
    const web = game.add.image(player.x, player.y - 18, ATLAS, 'fx/net/0').setDepth(DEPTH.front);
    const timer = game.time.addEvent({ delay: 16, loop: true, callback: () => {
      web.setPosition(player.x, player.y - 18);
      if (player.snare > 0) return;
      game.fx.puff(web.x, web.y, 1);
      web.destroy();
      timer.remove();
    } });
  }
}

const GUARD = { seePx: 168, heightPx: 34, walk: 38, chase: 92, reachPx: 50, warnMs: 430, stabMs: 240, restMs: 900, lostMs: 2600 } as const;
/** Golpe por sorpresa. */
const BACKSTAB = 2;

/** Soldado de la llave: solo ve lo que alumbra su linterna. De frente, la guardia para los golpes livianos. */
export class KeySoldier extends Enemy {
  private mode: 'patrol' | 'chase' | 'warn' | 'stab' | 'rest' = 'patrol';
  private time = 1600;
  private lost = 0;
  private readonly beam: Phaser.GameObjects.Graphics;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'soldier/idle/0', { w: 20, h: 40, feet: 62 }, 14);
    this.face(-1);
    this.beam = game.add.graphics().setDepth(DEPTH.light);
    this.once('destroy', () => this.beam.destroy());
  }

  /** Rook está dentro del cono de luz, sin un muro en medio. */
  private get sees(): boolean {
    const { player, room } = this.game;
    const ahead = (player.x - this.x) * this.facing;
    if (ahead < 0 || ahead > GUARD.seePx || Math.abs(player.y - this.y) > GUARD.heightPx) return false;
    for (let x = 12; x < ahead; x += 16) if (room.isSolid(this.x + x * this.facing, this.y - 24)) return false;
    return true;
  }

  protected act(dt: number): void {
    this.time -= dt;
    const { player, combat } = this.game;
    this.drawBeam();
    if (this.mode === 'patrol') {
      const walking = this.time > 700;
      this.body.setVelocityX(walking && this.canStep() ? this.facing * GUARD.walk : 0);
      this.loop(this.body.velocity.x ? 'soldier/run' : 'soldier/idle');
      if (this.time <= 0 || (walking && (!this.canStep() || this.body.blocked.left || this.body.blocked.right))) {
        this.face(-this.facing);
        this.time = 2600 + Math.random() * 900;
      }
      if (this.sees) this.alarm();
    } else if (this.mode === 'chase') {
      const distance = Math.abs(player.x - this.x);
      this.face(this.towardsPlayer());
      this.body.setVelocityX(distance > GUARD.reachPx - 8 && this.canStep() ? this.facing * GUARD.chase : 0);
      this.loop(this.body.velocity.x ? 'soldier/run' : 'soldier/idle');
      this.lost = Math.abs(player.y - this.y) > 70 || distance > 260 ? this.lost + dt : 0;
      if (this.lost > GUARD.lostMs) this.set('patrol', 1800);
      else if (distance < GUARD.reachPx && Math.abs(player.y - this.y) < 36) this.set('warn', GUARD.warnMs);
    } else {
      this.body.setVelocityX(this.mode === 'stab' && this.canStep() ? this.facing * 180 : 0);
      if (this.mode === 'stab') combat.hazards.strike({ x: this.facing > 0 ? this.x : this.x - 42, y: this.y - 34, w: 42, h: 20 }, this.x);
      if (this.time > 0) return;
      if (this.mode === 'warn') {
        audio.sfx('slash');
        this.set('stab', GUARD.stabMs);
      } else if (this.mode === 'stab') this.set('rest', GUARD.restMs);
      else this.set('chase', 0);
    }
  }

  /** Quien da la voz de alerta despierta a los demás. */
  private alarm(): void {
    audio.sfx('warn');
    this.game.fx.spark(this.x, this.y - 54);
    this.set('chase', 0);
    for (const other of this.game.combat.enemies) {
      if (other instanceof KeySoldier && other !== this && other.mode === 'patrol' && Math.abs(other.x - this.x) < 330) other.set('chase', 0);
    }
  }

  private set(mode: KeySoldier['mode'], ms: number): void {
    this.mode = mode;
    this.time = ms;
    this.lost = 0;
    if (mode === 'warn') audio.sfx('warn');
    if (mode === 'warn' || mode === 'stab') this.loop(`soldier/${mode === 'warn' ? 'wind' : 'stab'}`);
    if (mode === 'rest') this.loop('soldier/idle');
  }

  private drawBeam(): void {
    const { beam, facing } = this;
    const alert = this.mode !== 'patrol';
    beam.clear().fillStyle(alert ? 0xff7a4a : 0xffe08a, alert ? 0.1 : 0.15);
    beam.fillTriangle(this.x + facing * 10, this.y - 26, this.x + facing * GUARD.seePx, this.y - 26 - GUARD.heightPx, this.x + facing * GUARD.seePx, this.y + 2);
    beam.fillStyle(0xfff4c8, 0.9).fillCircle(this.x + facing * 12, this.y - 26, 3);
  }

  override takeHit(hit: Hit): HitResult {
    const front = Math.sign(hit.x - this.x) === this.facing;
    if (this.mode === 'patrol' && !front) {
      const result = super.takeHit({ ...hit, damage: hit.damage * BACKSTAB, heavy: true });
      if (this.active) this.alarm();
      return result;
    }
    if (front && !hit.heavy && !hit.charged && hit.kind !== 'dive' && (this.mode === 'chase' || this.mode === 'patrol')) {
      if (this.mode === 'patrol') this.alarm();
      return 'blocked';
    }
    return super.takeHit(hit);
  }
}
