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
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';
import type { Finisher } from '../ultimate';
import { drop } from '../../systems/finale';

const BODY = { w: 66, h: 100, feet: 130 } as const;
/** De frente, la barriga y las medallas aguantan casi todo. */
const GUARD = 0.35;

/** Ataque final: toda la flota tira, bala tras bala, a donde esté Rook. */
const AT_WILL = { count: 12, everyMs: 270, warnMs: 760, half: 18 } as const;

/** Lo que tienen en común sus tres tiempos: el cuerpo, la guardia de frente y el momento en que queda expuesto. */
export abstract class Admiral extends Boss {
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

  /** `onLand` recibe dónde cayó cada bala. */
  protected barrage(onLand?: (x: number) => void): Finisher {
    const { game, floor } = this;
    return { name: 'ult.harrow', poses: ['harrow/warn', 'harrow/point', 'harrow/slide'], ms: AT_WILL.count * AT_WILL.everyMs + AT_WILL.warnMs, spent: () => (this.dazed = true), cast: (cue) => {
      for (let i = 0; i < AT_WILL.count; i++) cue(i * AT_WILL.everyMs, () => drop(game, game.player.x, floor, { frame: 'fx/shell/0', warnMs: AT_WILL.warnMs, half: AT_WILL.half, turn: Math.PI / 2, ...(onLand && { onLand }) }));
    } };
  }

  /** Cuánto de un golpe de frente le entra. */
  protected readonly plate: number = GUARD;

  protected guards(hit: Hit): boolean {
    return !this.dazed && Math.sign(hit.x - this.x) === this.facing;
  }

  override takeHit(hit: Hit): HitResult {
    if (!this.guards(hit)) return super.takeHit(hit);
    this.game.fx.spark(this.x + this.facing * 26, hit.y);
    super.takeHit({ ...hit, damage: hit.damage * (hit.heavy ? this.plate * 1.7 : this.plate) });
    return 'blocked';
  }
}

// ------------------------------------------------------------ 1. Cubierta

const DECK_HP = 176;
/** En cubierta, las medallas no dejan pasar casi nada: lo que lo lastima son sus propios barcos. */
const DECK_GUARD = 0.14;
const WALK = { speed: 54, ms: 820, nearPx: 84 } as const;
const SALVO = { followMs: 620, lockMs: 480, shells: 3, gapPx: 24, everyMs: 90, fallPx: 260, radius: 30, own: 26, ownPx: 58, stunMs: 2100 } as const;
/** Tiran todos a la vez, de una punta a la otra. Quedan dos huecos: uno, alrededor de su almirante. */
const BROADSIDE = { warnMs: 1500, first: 2, last: 38, stepPx: 38, ownPx: 62, holePx: 46, everyMs: 62, restMs: 640, highPx: 44 } as const;
/** Lo que hace en cada turno. Si Rook está encima, señalar se vuelve un golpe. */
const TURNS = ['point', 'point', 'broadside', 'point', 'charge'] as const;
const SLAM = { warnMs: 460, ms: 520, reachPx: 92 } as const;
const CHARGE = { warnMs: 520, speed: 262, ms: 1250, dazeMs: 1150 } as const;

export class HarrowDeck extends Admiral {
  /** La salva cayó sobre su propia cubierta. */
  onBackfire?: () => void;
  /** Ordena la andanada. */
  onBroadside?: () => void;
  protected override readonly plate = DECK_GUARD;
  /** A media vida señala dos veces seguidas. */
  private again = false;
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

  /** Como en cualquier salva, si la atrae hacia él, la recibe él. */
  protected override finisher(): Finisher {
    return this.barrage((x) => this.ultimate.busy && !this.dazed && this.backfire(x));
  }

  private walk(): void {
    this.dazed = false;
    this.perform(() => {
      const dx = this.game.player.x - this.x;
      this.face(dx);
      this.body.setVelocityX(Math.abs(dx) > WALK.nearPx ? this.facing * WALK.speed : 0);
      if (this.time > 0) return;
      this.body.setVelocityX(0);
      if (this.unleash(() => this.walk())) return;
      const turn = this.turn++;
      const move = TURNS[turn % TURNS.length];
      if (move === 'broadside') return this.broadside();
      if (move === 'charge') return this.charge();
      if (Math.abs(dx) < WALK.nearPx + 8 && turn % 2) return this.slam();
      this.again = this.vigor < 0.5;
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
        if (this.time > 0) return;
        if (!this.again) return this.walk();
        this.again = false;
        this.point();
      }, this.again ? 720 : 1100, 'harrow/point');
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

  /** Andanada: la cubierta entera, salvo donde está él y un hueco del otro lado. */
  private broadside(): void {
    const { add, fx, time } = this.game;
    this.onBroadside?.();
    audio.sfx('siren');
    const hole = (this.x > 20 * TILE ? 5 + Math.random() * 9 : 26 + Math.random() * 9) * TILE;
    const spots = Array.from({ length: Math.ceil(((BROADSIDE.last - BROADSIDE.first) * TILE) / BROADSIDE.stepPx) }, (_, i) => BROADSIDE.first * TILE + i * BROADSIDE.stepPx)
      .filter((x) => Math.abs(x - this.x) > BROADSIDE.ownPx && Math.abs(x - hole) > BROADSIDE.holePx);
    if (this.x > 20 * TILE) spots.reverse();
    // Una franja roja donde va a caer: lo que queda limpio es lo que se salva.
    const zone = add.graphics().setDepth(DEPTH.fx - 1);
    const wipe = (): void => zone.destroy();
    this.once('destroy', wipe);
    this.perform(() => {
      const hot = this.time < 500 && Math.floor(this.time / 60) % 2 === 0;
      zone.clear();
      for (const x of spots) {
        const left = x - BROADSIDE.stepPx / 2;
        zone.fillStyle(0xff4a2a, hot ? 0.42 : 0.2).fillRect(left, this.floor - BROADSIDE.highPx, BROADSIDE.stepPx, BROADSIDE.highPx);
        zone.fillStyle(0xffd070, 0.95).fillRect(left, this.floor - 2, BROADSIDE.stepPx, 2);
      }
      if (this.time > 0) return;
      spots.forEach((x, i) => time.delayedCall(i * BROADSIDE.everyMs, () => this.active && this.fall(x)));
      const all = spots.length * BROADSIDE.everyMs;
      time.delayedCall(all / 2, () => this.active && fx.shake(6, all));
      this.perform(() => {
        if (this.time > 0) return;
        wipe();
        this.walk();
      }, all + BROADSIDE.restMs, 'harrow/salute');
    }, BROADSIDE.warnMs, 'harrow/salute');
  }

  /** Señaló donde estaba parado. */
  private backfire(x: number): void {
    // El golpe corta lo que estaba por repetir.
    if (Math.abs(x - this.x) <= SALVO.ownPx) this.again = false;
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
