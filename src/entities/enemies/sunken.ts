/** Los del Archivo Hundido. Cada uno es una cosa en el agua y otra en la luz. */
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { ATLAS } from '../../core/assets';
import type { GameScene } from '../../scenes/game';
import { panned } from '../../systems/hearing';
import { around } from '../../systems/hazards';
import type { Pocket } from '../../systems/deep';
import { Wave } from '../../systems/sirens';
import type { BodyBox } from '../actor';
import { approach } from '../actor';
import { Enemy, type Hit, type HitResult } from '../enemy';

/** Quien sabe en qué está metido. Al cruzar el borde de una luz cambia de vida. */
abstract class Tidal extends Enemy {
  override readonly aquatic: boolean = true;
  protected clock = 0;
  private was?: boolean;

  constructor(game: GameScene, x: number, y: number, frame: string, box: BodyBox, hp: number) {
    super(game, x, y, frame, box, hp);
  }

  /** Hay agua a su alrededor. */
  protected get afloat(): boolean {
    const { deep, water } = this.game;
    const { x, y } = this.middle;
    return deep ? deep.wet(x, y) : Boolean(water?.at(x, y));
  }

  protected abstract swim(dt: number): void;
  protected abstract beach(dt: number): void;
  /** Acaba de quedarse sin agua, o de recuperarla. */
  protected cross(_wet: boolean): void {}

  protected act(dt: number): void {
    this.clock -= dt;
    const wet = this.afloat;
    if (wet !== this.was) {
      if (this.was !== undefined) this.game.fx.bubbles(this.x, this.middle.y, 4);
      this.was = wet;
      this.cross(wet);
    }
    if (wet) this.swim(dt);
    else this.beach(dt);
  }

  /** Nada hacia una velocidad, sin sacudirse. */
  protected steer(vx: number, vy: number, dt: number, accel = 260): void {
    this.body.setAllowGravity(false).setGravityY(0);
    const step = (accel * dt) / 1000;
    this.body.setVelocity(approach(this.body.velocity.x, vx, step), approach(this.body.velocity.y, vy, step));
  }

  protected sees(radius: number): boolean {
    const { player } = this.game;
    return Math.hypot(player.x - this.x, player.y - 20 - this.middle.y) < radius;
  }
}

// ----------------------------------------------------- Anguila de cable

const WIRE = { hp: 13, speed: 62, seePx: 170, warnMs: 520, rush: 300, rushMs: 430, restMs: 1500, hopMs: 760 } as const;

/** Un cable con hambre. En el agua se lanza con corriente; en el suelo colea. */
export class Wire extends Tidal {
  private mode: 'roam' | 'warn' | 'rush' = 'roam';
  private readonly home: { x: number; y: number };
  private aim = { x: 1, y: 0 };

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'wire/swim/0', { w: 34, h: 13, feet: 22 }, WIRE.hp);
    this.home = { x, y };
    this.clock = 600 + Math.random() * 900;
  }

  protected override cross(wet: boolean): void {
    this.mode = 'roam';
    this.element = wet ? 'shock' : undefined;
    this.clearTint().setAngle(0);
    this.clock = wet ? WIRE.restMs : 300;
  }

  protected swim(dt: number): void {
    const { player } = this.game;
    if (this.mode === 'warn') {
      this.steer(0, 0, dt, 600);
      this.loop('wire/warn');
      this.setTint(Math.floor(this.clock / 60) % 2 ? 0xbffbff : 0xffffff);
      if (this.clock > 0) return;
      const [dx, dy] = [player.x - this.x, player.y - 20 - this.y];
      const far = Math.hypot(dx, dy) || 1;
      this.aim = { x: dx / far, y: dy / far };
      this.face(dx);
      this.mode = 'rush';
      this.clock = WIRE.rushMs;
      this.clearTint();
      audio.sfx('zap', panned(this.game, this.x, this.y));
      return;
    }
    if (this.mode === 'rush') {
      this.loop('wire/rush');
      this.body.setAllowGravity(false).setVelocity(this.aim.x * WIRE.rush, this.aim.y * WIRE.rush);
      this.setRotation(Math.atan2(this.aim.y, this.aim.x) + (this.facing < 0 ? Math.PI : 0));
      if (Math.random() < 0.3) this.game.fx.spark(this.x, this.y);
      if (this.clock > 0 && !this.body.blocked.left && !this.body.blocked.right) return;
      this.mode = 'roam';
      this.clock = WIRE.restMs;
      this.setRotation(0);
      return;
    }
    this.loop('wire/swim');
    const back = Math.abs(this.x - this.home.x) > 120;
    if (back) this.face(this.home.x - this.x);
    else if (this.body.blocked.left || this.body.blocked.right) this.face(-this.facing);
    this.steer(this.facing * WIRE.speed, (this.home.y + Math.sin(this.game.time.now / 620 + this.home.x) * 16 - this.y) * 1.5, dt);
    if (this.clock > 0 || !this.sees(WIRE.seePx)) return;
    this.mode = 'warn';
    this.clock = WIRE.warnMs;
    audio.sfx('warn', panned(this.game, this.x, this.y, 0.6));
  }

  protected beach(): void {
    this.body.setAllowGravity(true);
    this.loop('wire/flop');
    if (this.body.blocked.down) this.body.setVelocityX(0);
    if (this.clock > 0 || !this.body.blocked.down) return;
    this.clock = WIRE.hopMs + Math.random() * 300;
    this.face(Math.random() < 0.5 ? 1 : -1);
    this.body.setVelocity(this.facing * 46, -110);
  }
}

// ---------------------------------------------------------- Escafandra

const DIVER = { hp: 24, speed: 30, seePx: 240, reachPx: 46, warnMs: 640, swingMs: 260, restMs: 1300, riseMs: 900 } as const;

/** Un traje vacío que sigue caminando por el fondo. En la luz se le va el agua, y se desarma en el suelo. */
export class DeepSuit extends Tidal {
  private mode: 'walk' | 'warn' | 'swing' = 'walk';
  private limp = false;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'diver/walk/0', { w: 24, h: 44, feet: 62 }, DIVER.hp);
  }

  protected override cross(wet: boolean): void {
    this.limp = !wet;
    this.mode = 'walk';
    this.clock = wet ? DIVER.riseMs : 0;
    this.touchDamage = wet ? 1 : 0;
    if (!wet) {
      audio.sfx('splash', panned(this.game, this.x, this.y));
      this.body.setVelocityX(0);
    }
  }

  /** Vacío no se defiende: cualquier golpe vale el doble. */
  override takeHit(hit: Hit): HitResult {
    return super.takeHit(this.limp ? { ...hit, damage: hit.damage * 2 } : { ...hit, launch: false });
  }

  protected beach(): void {
    this.body.setAllowGravity(true);
    if (this.body.blocked.down) this.body.setVelocityX(0);
    this.loop('diver/slump');
  }

  protected swim(): void {
    const { player, combat } = this.game;
    // Pesa: camina por el fondo aunque todo lo demás flote.
    this.body.setAllowGravity(true).setGravityY(-420);
    if (this.body.velocity.y > 90) this.body.setVelocityY(90);
    if (this.mode === 'warn') {
      this.body.setVelocityX(0);
      if (this.clock > 0) return;
      this.mode = 'swing';
      this.clock = DIVER.swingMs;
      this.loop('diver/swing');
      audio.sfx('slashHeavy', panned(this.game, this.x, this.y));
      combat.hazards.strike({ x: this.facing > 0 ? this.x : this.x - DIVER.reachPx, y: this.y - 48, w: DIVER.reachPx, h: 44 }, this.x);
      return;
    }
    if (this.mode === 'swing') {
      if (this.clock > 0) return;
      this.mode = 'walk';
      this.clock = DIVER.restMs;
    }
    const seen = this.sees(DIVER.seePx);
    if (seen) this.face(player.x - this.x);
    else if (this.body.blocked.left || this.body.blocked.right || !this.canStep()) this.face(-this.facing);
    this.body.setVelocityX(this.canStep() ? this.facing * DIVER.speed : 0);
    this.loop('diver/walk');
    if (this.clock > 0 || Math.abs(player.x - this.x) > DIVER.reachPx || Math.abs(player.y - this.y) > 44) return;
    this.mode = 'warn';
    this.clock = DIVER.warnMs;
    this.loop('diver/raise');
    audio.sfx('warn', panned(this.game, this.x, this.y, 0.6));
  }
}

// ----------------------------------------------------------- Pez farol

const ANGLER = { hp: 16, speed: 54, seePx: 230, abovePx: 26, airPx: 58, darkMs: 4200, openMs: 420 } as const;

/** Trae su propia luz. Se pone encima de Rook y le saca el agua. Un golpe lo apaga por un rato. */
export class Angler extends Tidal {
  private readonly pocket: Pocket;
  private dark = 0;
  private readonly home: { x: number; y: number };

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'angler/swim/0', { w: 32, h: 26, feet: 34 }, ANGLER.hp);
    this.home = { x, y };
    this.pocket = { x, y, radius: 0 };
    game.deep?.pockets.push(this.pocket);
    const light = { x, y, r: ANGLER.airPx * 1.8, on: true };
    game.gloom?.lights.push(light);
    const follow = (): void => {
      Object.assign(light, { x: this.x + this.facing * 14, y: this.y - 26, on: this.pocket.radius > 10 });
    };
    game.events.on('postupdate', follow);
    this.once('destroy', () => {
      game.events.off('postupdate', follow);
      this.pocket.radius = 0;
      light.on = false;
    });
  }

  /** Su propia luz no lo deja en seco: solo la de los demás. */
  protected override get afloat(): boolean {
    const { deep } = this.game;
    const { x, y } = this.middle;
    return !deep || !deep.lit(x, y);
  }

  override takeHit(hit: Hit): HitResult {
    this.dark = ANGLER.darkMs;
    audio.sfx('lampOff');
    return super.takeHit(hit);
  }

  private glow(on: boolean, dt: number): void {
    this.pocket.x = this.x + this.facing * 8;
    this.pocket.y = this.y - 8;
    this.pocket.radius = approach(this.pocket.radius, on ? ANGLER.airPx : 0, (ANGLER.airPx * dt) / ANGLER.openMs);
  }

  override tick(dt: number): void {
    super.tick(dt);
    if (this.active) this.dark -= dt;
  }

  protected swim(dt: number): void {
    const lit = this.dark <= 0;
    const { player } = this.game;
    const hunt = lit && this.sees(ANGLER.seePx);
    this.glow(lit, dt);
    this.touchDamage = lit ? 1 : 0;
    this.loop(lit ? 'angler/swim' : 'angler/dark');
    const goal = hunt ? { x: player.x, y: player.y - ANGLER.abovePx } : { x: this.home.x + Math.sin(this.game.time.now / 1500) * 60, y: this.home.y };
    const [dx, dy] = [goal.x - this.x, goal.y - this.y];
    const far = Math.hypot(dx, dy) || 1;
    const speed = Math.min(1, far / 40) * ANGLER.speed * (lit ? 1 : 0.5);
    this.face(dx);
    this.steer((dx / far) * speed, (dy / far) * speed, dt, 150);
  }

  /** Con otra luz encima, la suya no sirve de nada. */
  protected beach(dt: number): void {
    this.glow(false, dt);
    this.touchDamage = 0;
    this.body.setAllowGravity(true);
    if (this.body.blocked.down) this.body.setVelocityX(0);
    this.loop('angler/dark');
  }
}

// ----------------------------------------------------- Guardia de fila

const WARDER = { hp: 26, speed: 46, seePx: 220, reachPx: 40, warnMs: 560, bashMs: 260, bash: 250, restMs: 1200, push: 380 } as const;

/** Cuida que nadie se adelante. En la luz empuja con el escudo; en el agua no alcanza a nadie. */
export class Warder extends Tidal {
  private mode: 'walk' | 'warn' | 'bash' = 'walk';

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'warder/walk/0', { w: 26, h: 46, feet: 62 }, WARDER.hp);
  }

  protected override cross(wet: boolean): void {
    this.mode = 'walk';
    this.touchDamage = wet ? 0 : 1;
    this.setAngle(0);
  }

  /** El escudo para lo que viene de frente. En el agua lo tiene en cualquier lado. */
  override takeHit(hit: Hit): HitResult {
    const front = (hit.x - this.x) * this.facing > 0;
    if (!front || hit.heavy || this.afloat || this.mode === 'bash' || this.stunned > 0) return super.takeHit(hit);
    return 'blocked';
  }

  protected swim(dt: number): void {
    this.loop('warder/float');
    this.steer(Math.sin(this.game.time.now / 1100 + this.x) * 8, 16, dt, 60);
    this.setAngle(Math.sin(this.game.time.now / 900) * 8);
  }

  protected beach(): void {
    const { player, combat } = this.game;
    this.body.setAllowGravity(true).setGravityY(0);
    if (this.mode === 'warn') {
      this.body.setVelocityX(0);
      if (this.clock > 0) return;
      this.mode = 'bash';
      this.clock = WARDER.bashMs;
      this.loop('warder/bash');
      audio.sfx('dash', panned(this.game, this.x, this.y));
      return;
    }
    if (this.mode === 'bash') {
      this.body.setVelocityX(this.canStep() ? this.facing * WARDER.bash : 0);
      if (combat.hazards.strike({ x: this.facing > 0 ? this.x : this.x - WARDER.reachPx, y: this.y - 46, w: WARDER.reachPx, h: 44 }, this.x)) player.body.setVelocity(this.facing * WARDER.push, -170);
      if (this.clock > 0) return;
      this.mode = 'walk';
      this.clock = WARDER.restMs;
    }
    const seen = this.sees(WARDER.seePx) && Math.abs(player.y - this.y) < 80;
    if (seen) this.face(player.x - this.x);
    else if (this.body.blocked.left || this.body.blocked.right || !this.canStep()) this.face(-this.facing);
    this.body.setVelocityX(this.canStep() ? this.facing * WARDER.speed : 0);
    this.loop('warder/walk');
    if (this.clock > 0 || !seen || Math.abs(player.x - this.x) > WARDER.reachPx * 1.8) return;
    this.mode = 'warn';
    this.clock = WARDER.warnMs;
    this.loop('warder/raise');
    audio.sfx('warn', panned(this.game, this.x, this.y, 0.6));
  }
}

// ----------------------------------------------------- Medusa de señal

const SIGNAL = { hp: 9, orderMs: 3300, warnMs: 700, reachPx: 92, push: 210, rise: 26, fadeMs: 1500 } as const;

/** Sube, baja y repite una orden. En la luz no queda nada de ella. */
export class Signal extends Tidal {
  private waves: Wave[] = [];
  private readonly rings: Phaser.GameObjects.Graphics;
  private readonly home: { x: number; y: number };
  private fading = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'signal/idle/0', { w: 26, h: 30, feet: 40 }, SIGNAL.hp);
    this.home = { x, y };
    this.clock = 800 + Math.random() * 1800;
    this.element = 'shock';
    this.rings = game.add.graphics().setDepth(DEPTH.front);
    this.once('destroy', () => this.rings.destroy());
  }

  protected swim(dt: number): void {
    const { now } = this.game.time;
    this.fading = 0;
    this.setAlpha(1);
    this.rings.clear();
    this.waves = this.waves.filter((wave) => wave.tick(dt, this.rings));
    this.steer((this.home.x - this.x) * 0.8, (this.home.y + Math.sin(now / 1300 + this.home.x) * 34 - this.y) * 1.4, dt, 160);
    this.loop(this.clock < SIGNAL.warnMs ? 'signal/warn' : 'signal/idle');
    if (this.clock > 0) return;
    this.clock = SIGNAL.orderMs;
    if (!this.sees(260)) return;
    audio.sfx('hail', panned(this.game, this.x, this.y, 0.5));
    this.waves.push(new Wave(this.game, this.x, this.middle.y, SIGNAL.reachPx, SIGNAL.push));
  }

  /** Se deshace. No deja nada, porque nadie la venció. */
  protected beach(dt: number): void {
    this.rings.clear();
    this.waves = [];
    this.touchDamage = 0;
    this.body.setAllowGravity(true).setGravityY(-300);
    this.fading += dt;
    this.setAlpha(Math.max(0, 1 - this.fading / SIGNAL.fadeMs));
    if (this.fading < SIGNAL.fadeMs) return;
    this.game.fx.bubbles(this.x, this.middle.y, 8);
    this.game.combat.retire(this);
    this.destroy();
  }
}

// ---------------------------------------------------- Cangrejo de carga

const PORTER = { hp: 20, speed: 46, seePx: 34, warnMs: 420, loadMs: 1900, sink: 96, drop: 560 } as const;

/** Camina por el techo y suelta bultos. En el agua bajan despacio; en la luz pesan. */
export class Porter extends Tidal {
  private readonly home: number;
  private loaded = true;
  private warning = false;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'porter/walk/0', { w: 34, h: 26, feet: 40 }, PORTER.hp);
    this.body.setAllowGravity(false);
    this.home = x;
    // Se cuelga del techo que tenga encima.
    let top = y;
    while (top > 0 && !game.room.isSolid(x, top - 4)) top -= 4;
    this.body.reset(x, top + 40);
  }

  protected swim(dt: number): void {
    this.crawl(dt);
  }

  protected beach(dt: number): void {
    this.crawl(dt);
  }

  private crawl(_dt: number): void {
    const { player, room } = this.game;
    this.body.setAllowGravity(false).setVelocityY(0);
    const ahead = this.x + this.facing * 22;
    const wall = room.isSolid(ahead, this.y - 20) || !room.isSolid(ahead, this.y - 46);
    if (wall || Math.abs(this.x - this.home) > 6 * TILE) this.face(wall ? -this.facing : this.home - this.x);
    if (this.warning) {
      this.body.setVelocityX(0);
      if (this.clock > 0) return;
      this.warning = false;
      this.loaded = false;
      this.clock = PORTER.loadMs;
      return this.release();
    }
    if (!this.loaded && this.clock <= 0) this.loaded = true;
    this.body.setVelocityX(this.facing * PORTER.speed);
    this.loop(this.loaded ? 'porter/walk' : 'porter/bare');
    if (!this.loaded || Math.abs(player.x - this.x) > PORTER.seePx || player.y < this.y) return;
    this.warning = true;
    this.clock = PORTER.warnMs;
    this.loop('porter/drop');
    audio.sfx('warn', panned(this.game, this.x, this.y, 0.6));
  }

  private release(): void {
    const { game } = this;
    const load = game.add.image(this.x, this.y + 6, ATLAS, 'fx/bundle/0').setDepth(DEPTH.enemy - 1);
    let speed = 0;
    let done = false;
    const fall = (): void => {
      if (done || game.player.frozen) return;
      const dt = Math.min(40, game.game.loop.delta) / 1000;
      const wet = game.deep?.wet(load.x, load.y) ?? false;
      speed = wet ? approach(speed, PORTER.sink, 400 * dt) : Math.min(PORTER.drop, speed + 900 * dt);
      load.y += speed * dt;
      load.setAngle(load.angle + (wet ? 40 : 160) * dt);
      const hit = game.combat.hazards.strike(around(load.x, load.y, 13), load.x, { might: wet ? 1 : 2 });
      if (!hit && !game.room.isSolid(load.x, load.y + 12) && load.y < game.room.heightPx) return;
      done = true;
      game.events.off('update', fall);
      game.fx.puff(load.x, load.y + 6, 1.1);
      if (!wet) game.fx.shake(3, 140);
      audio.sfx('rubble', panned(game, load.x, load.y));
      load.destroy();
    };
    game.events.on('update', fall);
    game.events.once('shutdown', () => game.events.off('update', fall));
  }
}
