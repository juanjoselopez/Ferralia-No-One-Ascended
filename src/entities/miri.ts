/**
 * Miri acompaña a Rook. Corre detrás mientras hay suelo y usa su mochila propulsora
 * para cruzar abismos, subir desniveles y pasar por encima de los enemigos.
 */
import { audio } from '../audio/engine';
import { DEPTH } from '../config/display';
import type { GameScene } from '../scenes/game';
import { Actor, PERSON_FEET } from './actor';
import type { Enemy } from './enemy';

const FOLLOW_GAP = 34;
const EDGE_PX = 16;
const RUN_SPEED = 168;
const FLY_SPEED = 290;
/** Qué tan rápido corrige el rumbo en vuelo: más alto, más brusco. */
const FLY_STEER = 7;
const FLY_ABOVE_PX = 26;
/** Un enemigo más cerca que esto la hace despegar. */
const DANGER_X = 92;
const DANGER_Y = 60;
const DODGE_ABOVE_PX = 62;
/** Probabilidad de reaccionar a tiempo ante cada enemigo. No es perfecta a propósito. */
const DODGE_CHANCE = 0.75;
/** Cuánto tarda en volver a fijarse en un enemigo que no vio venir. */
const DISTRACTED_MS = 2200;
/** Tiempo mínimo en el aire, para que no rebote entre volar y aterrizar. */
const MIN_FLIGHT_MS = 350;
/** Más lejos que esto cruza paredes: nunca se queda atrás. */
const LEASH_PX = 210;

export type MiriMode = 'follow' | 'stay' | 'hack' | 'lever';

export class Miri extends Actor {
  mode: MiriMode = 'follow';
  /** Golpes recibidos durante la escolta. */
  hits = 0;
  private flying = false;
  private flight = 0;
  /** Enemigos ya evaluados: hasta cuándo los ignora, o 0 si los vio venir. */
  private readonly noticed = new Map<Enemy, number>();
  private leaping = false;
  private recover = 0;

  constructor(private readonly game: GameScene, x: number, y: number) {
    super(game, x, y, 'miri/idle/0', { w: 14, h: 34, feet: PERSON_FEET });
    this.setDepth(DEPTH.miri);
  }

  tick(dt: number): void {
    if (this.leaping) return;
    this.recover -= dt;
    if (this.recover > 0) return this.loop('miri/scared');
    if (this.mode === 'follow') return this.follow(dt);
    if (this.flying) this.land(this.game.room.floorBelow(this.x, this.y - 4));
    this.body.setVelocityX(0);
    this.loop({ stay: 'miri/idle', hack: 'miri/hack', lever: 'miri/lever' }[this.mode]);
  }

  private follow(dt: number): void {
    const threat = this.threat();
    if (this.flying) return this.fly(dt, threat);
    const rook = this.game.player;
    const dx = this.followX() - this.x;
    const moving = Math.abs(dx) > 14;
    const gapAhead = moving && !this.game.isFirmGround(this.x + Math.sign(dx) * 18, this.y);
    const wall = moving && (this.body.blocked.left || this.body.blocked.right);
    const level = rook.grounded && Math.abs(rook.y - this.y) > 20;
    if (threat || gapAhead || wall || level || Math.abs(rook.x - this.x) > LEASH_PX || !this.grounded) return this.takeOff();
    this.body.setVelocityX(moving ? Math.sign(dx) * RUN_SPEED : 0);
    this.face(moving ? dx : rook.x - this.x);
    this.loop(moving ? 'miri/run' : 'miri/idle');
  }

  /** Lugar detrás de Rook, siempre dentro de la sala. */
  private followX(): number {
    const rook = this.game.player;
    return Math.min(this.game.room.widthPx - EDGE_PX, Math.max(EDGE_PX, rook.x - rook.facing * FOLLOW_GAP));
  }

  /** Enemigo que está por alcanzarla. */
  private threat(): Enemy | undefined {
    return this.game.combat.enemies.find((enemy) =>
      enemy.active && this.sees(enemy) && !enemy.scripted && Math.abs(enemy.x - this.x) < DANGER_X && Math.abs(enemy.body.center.y - (this.y - 18)) < DANGER_Y + (this.flying ? 40 : 0));
  }

  /** Decide una vez por acercamiento si lo ve venir. */
  private sees(enemy: Enemy): boolean {
    const { now } = this.scene.time;
    if (Math.abs(enemy.x - this.x) > DANGER_X) {
      if ((this.noticed.get(enemy) ?? 0) < now) this.noticed.delete(enemy);
      return false;
    }
    if (!this.noticed.has(enemy)) this.noticed.set(enemy, Math.random() < DODGE_CHANCE ? 0 : now + DISTRACTED_MS);
    return (this.noticed.get(enemy) ?? 0) < now;
  }

  private takeOff(): void {
    this.flying = true;
    this.flight = 0;
    this.body.setAllowGravity(false).setVelocityY(-150);
    this.game.fx.puff(this.x, this.y - 4, 0.8);
    audio.sfx('jet');
  }

  private fly(dt: number, threat: Enemy | undefined): void {
    this.flight += dt;
    const rook = this.game.player;
    const targetX = this.followX();
    let targetY = rook.y - FLY_ABOVE_PX;
    // Pasa por encima del enemigo en vez de atravesarlo.
    if (threat) targetY = Math.min(targetY, threat.body.y - DODGE_ABOVE_PX + 18);
    const dx = targetX - this.x;
    const dy = targetY - this.y;
    const distance = Math.hypot(dx, dy);
    this.body.checkCollision.none = distance > LEASH_PX || this.flight > 2500;

    const speed = Math.min(FLY_SPEED + Math.max(0, distance - 120), distance * 5);
    const blend = Math.min(1, (dt / 1000) * FLY_STEER);
    const { velocity } = this.body;
    this.body.setVelocity(
      velocity.x + ((dx / (distance || 1)) * speed - velocity.x) * blend,
      velocity.y + ((dy / (distance || 1)) * speed - velocity.y) * blend,
    );
    this.face(Math.abs(dx) > 10 ? dx : rook.x - this.x);
    this.loop('miri/flyidle');
    const floor = this.game.room.floorBelow(this.x, this.y - 4);
    const ground = this.game.isFirmGround(this.x, rook.y) ? rook.y : floor;
    if (threat || this.flight < MIN_FLIGHT_MS || !rook.grounded || distance > 60 || Math.abs(ground - rook.y) > 4 || this.game.room.isSolid(this.x, this.y - 6)) return;
    this.land(ground);
  }

  private land(y: number): void {
    this.stopFlight();
    this.body.reset(this.x, Math.min(this.y, y));
  }

  private stopFlight(): void {
    this.flying = false;
    this.body.checkCollision.none = false;
    this.body.setAllowGravity(true);
  }

  /** Vuelo en arco hasta un punto exacto, para cinemáticas. */
  leapTo(x: number, y: number, ms = 420): Promise<void> {
    this.leaping = true;
    this.stopFlight();
    this.body.setEnable(false);
    this.face(x - this.x);
    this.loop('miri/flyidle');
    audio.sfx('jet');
    const from = { x: this.x, y: this.y };
    const height = 46 + Math.max(0, from.y - y) * 0.4;
    return new Promise((resolve) => {
      this.scene.tweens.addCounter({
        from: 0,
        to: 1,
        duration: ms,
        onUpdate: (tween) => {
          const k = tween.getValue() ?? 1;
          this.setPosition(from.x + (x - from.x) * k, from.y + (y - from.y) * k - Math.sin(k * Math.PI) * height);
        },
        onComplete: () => {
          this.body.setEnable(true);
          this.body.reset(x, y);
          this.leaping = false;
          resolve();
        },
      });
    });
  }

  /** Entra a la sala detrás de Rook. */
  walkIn(x: number): void {
    this.leaping = true;
    this.body.setEnable(false);
    this.setX(-24);
    this.loop('miri/run');
    this.scene.tweens.add({
      targets: this, x, delay: 260, duration: ((x + 24) / RUN_SPEED) * 1000,
      onComplete: () => {
        this.body.setEnable(true);
        this.body.reset(x, this.y);
        this.leaping = false;
      },
    });
  }

  /** Camina hasta un punto durante una cinemática. */
  async runTo(x: number): Promise<void> {
    this.mode = 'stay';
    if (!this.grounded || this.flying) return this.leapTo(x, this.game.room.floorBelow(x, this.y - 4));
    this.face(x - this.x);
    const ms = (Math.abs(x - this.x) / RUN_SPEED) * 1000;
    this.recover = 0;
    await new Promise<void>((resolve) => {
      this.scene.tweens.add({ targets: this, x, duration: ms, onUpdate: () => this.loop('miri/run'), onComplete: () => resolve() });
    });
    this.body.reset(x, this.y);
  }

  hurt(): void {
    if (this.recover > 0 || this.leaping || this.flying) return;
    this.hits++;
    this.recover = 1400;
    this.body.setVelocityX(0);
    this.flash();
  }
}
