/**
 * Almirante Harrow, en tres tiempos. En cubierta ordena salvas con el bastón y no mira dónde está parado;
 * en la rampa, todo resbala hacia la proa y él guarda la parte alta; a flote, el cañón mayor inclina el barco cada vez que dispara.
 */
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { GRAVITY } from '../../config/physics';
import { ATLAS } from '../../core/assets';
import type { GameScene } from '../../scenes/game';
import { barrel, fireShell } from '../../systems/cargo';
import { Tilt } from '../../systems/tilt';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';

const BODY = { w: 66, h: 100, feet: 130 } as const;
/** De frente, la barriga y las medallas aguantan casi todo. */
const GUARD = 0.35;

abstract class Admiral extends Boss {
  readonly title = 'boss.harrow';
  protected dazed = false;

  constructor(game: GameScene, x: number, protected readonly floor: number, hp: number) {
    super(game, x, floor, 'harrow/idle/0', BODY, hp);
    this.loop('harrow/idle');
  }

  /** Queda expuesto un momento. */
  protected daze(ms: number, next: () => void): void {
    this.dazed = true;
    this.body.setVelocityX(0);
    this.perform(() => {
      if (this.time > 0) return;
      this.dazed = false;
      next();
    }, ms, 'harrow/slide');
  }

  protected guards(hit: Hit): boolean {
    return !this.dazed && Math.sign(hit.x - this.x) === this.facing;
  }

  override takeHit(hit: Hit): HitResult {
    if (!this.guards(hit)) return super.takeHit(hit);
    this.game.fx.spark(this.x + this.facing * 26, hit.y);
    super.takeHit({ ...hit, damage: hit.damage * (hit.heavy ? GUARD * 1.7 : GUARD) });
    return 'blocked';
  }
}

// ------------------------------------------------------------ 1. Cubierta

const DECK_HP = 128;
const WALK = { speed: 54, ms: 820, nearPx: 84 } as const;
const SALVO = { followMs: 620, lockMs: 480, shells: 3, gapPx: 24, everyMs: 90, fallPx: 260, radius: 30, own: 15, ownPx: 58, stunMs: 2100 } as const;
const SLAM = { warnMs: 460, ms: 520, reachPx: 92 } as const;
const CHARGE = { warnMs: 520, speed: 262, ms: 1250, dazeMs: 1150 } as const;

export class HarrowDeck extends Admiral {
  /** La salva cayó sobre su propia cubierta. */
  onBackfire?: () => void;
  private turn = 0;
  private readonly mark: Phaser.GameObjects.Image;

  constructor(game: GameScene, x: number, floor: number) {
    super(game, x, floor, DECK_HP);
    this.mark = game.add.image(x, floor - 3, ATLAS, 'fx/target/0').setDepth(DEPTH.fx).setTint(0xff7a4a).setVisible(false);
    this.once('destroy', () => this.mark.destroy());
  }

  begin(): void {
    this.walk();
  }

  private walk(): void {
    this.perform(() => {
      const dx = this.game.player.x - this.x;
      this.face(dx);
      this.body.setVelocityX(Math.abs(dx) > WALK.nearPx ? this.facing * WALK.speed : 0);
      if (this.time > 0) return;
      this.body.setVelocityX(0);
      const turn = this.turn++;
      if (Math.abs(dx) < WALK.nearPx + 8 && turn % 2) return this.slam();
      if (turn % 4 === 3) return this.charge();
      this.point();
    }, WALK.ms, 'harrow/walk');
  }

  /** Señala, y los barcos de atrás tiran ahí. La marca sigue a Rook hasta que la fija. */
  private point(): void {
    const { player, fx } = this.game;
    audio.sfx('warn');
    this.mark.setVisible(true).setPosition(player.x, this.floor - 3);
    this.perform(() => {
      const locked = this.time < SALVO.lockMs;
      this.face(this.mark.x - this.x);
      if (!locked) this.mark.setX(player.x);
      this.mark.setAlpha(locked && Math.floor(this.time / 60) % 2 ? 0.4 : 1);
      if (this.time > 0) return;
      const { x } = this.mark;
      for (let i = 0; i < SALVO.shells; i++) this.game.time.delayedCall(i * SALVO.everyMs, () => this.active && this.fall(x + ((i % 3) - 1) * SALVO.gapPx));
      this.game.time.delayedCall(SALVO.everyMs * SALVO.shells + 360, () => {
        this.mark.active && this.mark.setVisible(false);
        fx.shake(5, 160);
        this.backfire(x);
      });
      this.perform(() => {
        if (this.time <= 0) this.walk();
      }, 1100, 'harrow/point');
    }, SALVO.followMs + SALVO.lockMs, 'harrow/point');
  }

  /** Una bala que baja del cielo. */
  private fall(x: number): void {
    const { combat, add, fx } = this.game;
    const sprite = add.sprite(x, this.floor - SALVO.fallPx, ATLAS, 'fx/shell/0').setDepth(DEPTH.fx).setRotation(Math.PI / 2);
    let vy = 260;
    combat.hazards.list.push({ sprite, heavy: true, tick: (dt) => {
      vy += GRAVITY * (dt / 1000);
      sprite.y += (vy * dt) / 1000;
      if (sprite.y < this.floor - 8) return true;
      fx.boom(x, this.floor - 10, 1.1);
      audio.sfx('boom');
      combat.hazards.strike({ x: x - SALVO.radius, y: this.floor - 44, w: SALVO.radius * 2, h: 44 }, x);
      return false;
    } });
  }

  /** Señaló donde estaba parado. */
  private backfire(x: number): void {
    if (!this.active || this.hp <= 0 || Math.abs(x - this.x) > SALVO.ownPx) return;
    this.dazed = true;
    super.takeHit({ damage: SALVO.own, x, y: this.floor - 60, kind: 'shot', heavy: true });
    if (this.hp <= 0) return;
    this.onBackfire?.();
    this.daze(SALVO.stunMs, () => this.walk());
  }

  private slam(): void {
    audio.sfx('grip');
    this.perform(() => {
      if (this.time > 0) return;
      this.game.fx.shake(6, 200);
      audio.sfx('quake');
      const { hazards } = this.game.combat;
      hazards.strike({ x: this.facing > 0 ? this.x : this.x - SLAM.reachPx, y: this.floor - 60, w: SLAM.reachPx, h: 60 }, this.x);
      hazards.wave(this.x + this.facing * 70, this.floor, this.facing);
      this.perform(() => {
        if (this.time <= 0) this.walk();
      }, SLAM.ms, 'harrow/slam');
    }, SLAM.warnMs, 'harrow/warn');
  }

  /** Embiste con todo el peso. Si se lleva la baranda, queda mareado. */
  private charge(): void {
    audio.sfx('roar');
    this.perform(() => {
      this.face(this.game.player.x - this.x);
      if (this.time > 0) return;
      this.perform(() => {
        this.body.setVelocityX(this.facing * CHARGE.speed);
        const edge = this.facing > 0 ? this.x > 36.4 * TILE : this.x < 3.6 * TILE;
        if (edge) {
          this.game.fx.shake(7, 220);
          audio.sfx('clank');
          return this.daze(CHARGE.dazeMs, () => this.walk());
        }
        if (this.time <= 0) this.walk();
      }, CHARGE.ms, 'harrow/charge');
    }, CHARGE.warnMs, 'harrow/warn');
  }
}

// ------------------------------------------------------------ 2. Botadura

const RAMP_HP = 92;
const RAMP = { degrees: 3.3, homeX: 6.5, climb: 74, barrels: 3, everyMs: 640, speed: 205, restMs: 620, slideMs: 700, slideSpeed: 190, dazeMs: 2100, shoveMs: 380, shovePx: 88 } as const;

/** El barco baja: arriba está él, y todo lo que suelta viene rodando. De frente no hay forma; de atrás o embistiendo, sí. */
export class HarrowRamp extends Admiral {
  private readonly tilt: Tilt;
  private turn = 0;

  constructor(game: GameScene, x: number, floor: number) {
    super(game, x, floor, RAMP_HP);
    this.tilt = new Tilt(game);
    this.once('destroy', () => this.tilt.reset());
  }

  begin(): void {
    this.tilt.goal = RAMP.degrees;
    audio.sfx('creak');
    this.game.fx.shake(7, 800);
    this.climb();
  }

  override tick(dt: number): void {
    if (!this.game.player.frozen && this.hp > 0) this.tilt.tick(dt);
    super.tick(dt);
  }

  /** Vuelve a la parte alta, de espaldas a Rook mientras sube. */
  private climb(): void {
    this.perform(() => {
      const gap = RAMP.homeX * TILE - this.x;
      if (Math.abs(gap) > 10) {
        this.face(gap);
        this.body.setVelocityX(this.facing * RAMP.climb);
        return;
      }
      this.body.setVelocityX(0);
      this.face(1);
      if (this.turn++ % 3 === 2) this.salvo();
      else this.roll();
    }, 1e6, 'harrow/walk');
  }

  private roll(): void {
    let left: number = RAMP.barrels;
    this.perform(() => {
      this.watch();
      if (this.time > 0) return;
      if (left-- <= 0) return this.wait();
      barrel(this.game, this.x + 52, this.floor, RAMP.speed * (1 + (left % 2) * 0.2));
      audio.sfx('roll');
      this.time = RAMP.everyMs;
    }, 520, 'harrow/warn');
  }

  /** Las torretas de cubierta barren a la altura del pecho. */
  private salvo(): void {
    audio.sfx('warn');
    this.perform(() => {
      if (this.time > 0) return;
      for (const [i, y] of [22, 60].entries()) this.game.time.delayedCall(i * 460, () => this.active && this.hp > 0 && fireShell(this.game, { x: this.x + 50, y: this.floor - y, angle: 0, from: this, speed: 330 }));
      this.perform(() => {
        if (this.time <= 0) this.wait();
      }, 900, 'harrow/point');
    }, 640, 'harrow/point');
  }

  private wait(): void {
    this.perform(() => {
      this.watch();
      if (this.time <= 0) this.climb();
    }, RAMP.restMs, 'harrow/idle');
  }

  /** Si Rook pasa al otro lado, se da vuelta tarde; si se queda pegado adelante, lo empuja pendiente abajo. */
  private watch(): void {
    const { player } = this.game;
    const dx = player.x - this.x;
    if (dx > 0 && dx < RAMP.shovePx && player.y > this.floor - 60 && this.time < 60) this.shove();
  }

  private shove(): void {
    this.perform(() => {
      if (this.time > 0) return;
      const { player, combat } = this.game;
      if (combat.hazards.strike({ x: this.x, y: this.floor - 60, w: RAMP.shovePx, h: 60 }, this.x)) player.hook.flung = true;
      audio.sfx('slashHeavy');
      this.wait();
    }, RAMP.shoveMs, 'harrow/slam');
  }

  override takeHit(hit: Hit): HitResult {
    // Una embestida a toda carrera lo levanta del suelo: se va rodando con todo lo demás.
    const rammed = hit.heavy === true && hit.kind === 'melee' && this.game.player.sprint.full;
    if (!rammed || this.dazed) return super.takeHit(hit);
    this.dazed = true;
    const result = super.takeHit({ ...hit, damage: hit.damage * 1.5 });
    if (this.hp <= 0) return result;
    this.game.fx.boom(this.x, this.floor - 60, 1.4);
    audio.sfx('roar');
    this.perform(() => {
      this.body.setVelocityX(this.x < 34 * TILE ? RAMP.slideSpeed : 0);
      if (this.time > 0) return;
      this.daze(RAMP.dazeMs, () => this.climb());
    }, RAMP.slideMs, 'harrow/slide');
    return result;
  }
}

// ------------------------------------------------------------ 3. A flote

const SEA_HP = 104;
const SEA = { swell: 1.1, swellMs: 5200, kick: 3.6, kickMs: 2100, warnMs: 1350, high: 46, reloadMs: 3300, rapidMs: 2700, shoveMs: 420, shoveSpeed: 420, shells: 3, muzzleX: 28.5 } as const;

/** El cañón mayor barre la cubierta entera. El retroceso inclina el barco hacia él: es el momento de correr. */
export class HarrowSea extends Admiral {
  private readonly tilt: Tilt;
  private clock = 0;
  private kick = 0;
  private loading = false;
  private turn = 0;
  private readonly line: Phaser.GameObjects.Graphics;

  constructor(game: GameScene, x: number, floor: number) {
    super(game, x, floor, SEA_HP);
    this.tilt = new Tilt(game);
    this.body.setImmovable(true);
    this.line = game.add.graphics().setDepth(DEPTH.fx - 1);
    this.once('destroy', () => {
      this.tilt.reset();
      this.line.destroy();
    });
  }

  begin(): void {
    this.face(-1);
    this.load();
  }

  override tick(dt: number): void {
    if (!this.game.player.frozen && this.hp > 0) {
      this.clock += dt;
      this.kick = Math.max(0, this.kick - dt / SEA.kickMs);
      // Un balanceo suave todo el tiempo y, tras cada tiro, un golpe fuerte hacia el cañón.
      this.tilt.goal = Math.sin((this.clock / SEA.swellMs) * Math.PI * 2) * SEA.swell + this.kick * SEA.kick;
      this.tilt.tick(dt);
    }
    super.tick(dt);
  }

  private get anchor(): number {
    return 33.5 * TILE;
  }

  private load(): void {
    this.loading = true;
    this.body.setVelocityX(0);
    this.perform(() => {
      if (this.time > 0) return;
      this.loading = false;
      this.push();
    }, this.vigor < 0.5 ? SEA.rapidMs : SEA.reloadMs, 'harrow/wheel');
  }

  /** Cargado: empuja a quien esté encima antes de disparar. */
  private push(): void {
    const { player } = this.game;
    this.face(player.x - this.x);
    if (Math.abs(player.x - this.x) < 120) {
      this.perform(() => {
        if (this.time > 0) return;
        this.game.fx.shake(6, 200);
        audio.sfx('quake');
        if (Math.abs(player.x - this.x) < 130 && !player.dashing) {
          player.hook.flung = true;
          player.leap(190);
          player.body.setVelocityX(-SEA.shoveSpeed);
        }
        this.aim();
      }, SEA.shoveMs, 'harrow/warn');
    } else this.aim();
  }

  private aim(): void {
    this.face(-1);
    const twin = this.vigor < 0.5 && this.turn++ % 2 === 1;
    audio.sfx('siren');
    const y = this.floor - SEA.high / 2;
    this.perform(() => {
      const blink = Math.floor(this.game.time.now / 70) % 2;
      this.line.clear().fillStyle(0xff5a2a, 0.16 + blink * 0.16).fillRect(TILE, this.floor - SEA.high, SEA.muzzleX * TILE - TILE, SEA.high);
      if (this.time > 0) return;
      this.line.clear();
      this.fire(y);
      if (twin) this.game.time.delayedCall(620, () => this.active && this.hp > 0 && this.fire(y));
      this.load();
    }, SEA.warnMs, 'harrow/point');
  }

  private fire(y: number): void {
    const { game } = this;
    this.kick = 1;
    game.fx.shake(12, 420);
    audio.sfx('boom');
    audio.sfx('quake');
    for (let i = 0; i < SEA.shells; i++) fireShell(game, { x: SEA.muzzleX * TILE - i * 26, y: y + (i - 1) * 13, angle: Math.PI, from: this, speed: 560 });
  }

  /** Nunca se aparta del cañón. */
  protected override act(dt: number): void {
    super.act(dt);
    const gap = this.anchor - this.x;
    this.body.setVelocityX(Math.abs(gap) > 3 ? Math.sign(gap) * 60 : 0);
  }

  protected override guards(hit: Hit): boolean {
    return !this.loading && super.guards(hit);
  }
}
