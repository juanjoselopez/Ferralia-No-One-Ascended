/**
 * Barón Cardo. 1: embiste, y siembra cardos; frena en seco antes de tocar el vidrio y queda abierto.
 * 2: lanza discos que rebotan; un golpe a tiempo se los devuelve.
 * 3: sin cúpula, defiende el árbol con el cuerpo. No se lo vence a golpes: hay que dejar entrar el viento.
 */
import type { Element } from '../../config/ailments';
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { ATLAS } from '../../core/assets';
import { state } from '../../core/state';
import type { GameScene } from '../../scenes/game';
import type { Hittable } from '../../systems/combat';
import { around } from '../../systems/hazards';
import { lacking } from '../../rush/run';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';
import type { Finisher } from '../ultimate';

const HP = 156;
/** Vida, de 0 a 1, con la que empieza cada etapa. */
const START = { 1: 1, 2: 2 / 3, 3: 1 / 3 } as const;
/** Bordes de la cúpula, en px. */
export const GLASS = { left: 13.4 * TILE, right: 26.6 * TILE } as const;
const CHARGE = { warnMs: 640, speed: 330, maxMs: 1500, stunMs: 1500 } as const;
const LUNGE = { warnMs: 520, ms: 260, speed: 300, reachPx: 56 } as const;
const THISTLE = { ms: 9500, max: 5, growMs: 420 } as const;
const DISC = { speed: 172, ms: 5200, backSpeed: 340, damage: 8 } as const;
/** Soplidos que hacen falta, y descanso entre uno y otro. */
const GUSTS = { needed: 3, restMs: 3200 } as const;
/** Ataque final: aros de espinas que se abren desde él. Cada uno pasa por los huecos del anterior. */
const CROWN = { rings: 5, everyMs: 640, count: 16, speed: 150, highPx: 34 } as const;
const STAGGER_HITS = 5;
/** Boss rush sin el Viento: lo que entra de cada golpe mientras está de pie. */
const WEAR = 0.45;

export type Stage = 1 | 2 | 3;

export class Cardo extends Boss {
  readonly title = 'boss.cardo';
  override element: Element | undefined = 'poison';
  readonly marks = [1 / 3, 2 / 3];
  /** Avisa que empieza otra etapa. La pelea sigue cuando la escena llama a `resume`. */
  onStage?: (stage: Stage) => void;
  /** Cada soplido junto al árbol. */
  onGust?: (count: number) => void;
  private turn = 0;
  private stunnedNow = false;
  private guarding = false;
  private readonly thistles: { sprite: Phaser.GameObjects.Sprite; target: Hittable; left: number }[] = [];
  private gusts = 0;
  private gustRest = 0;
  private bruises = 0;
  private readonly floor: number;

  constructor(game: GameScene, x: number, y: number, private stage: Stage) {
    super(game, x, y, 'cardo/idle/0', { w: 26, h: 56, feet: 80 }, HP);
    this.hp = Math.round(HP * START[stage]);
    this.floor = y;
    this.loop('cardo/idle');
    game.eco?.conductors.push({ x: 20 * TILE, y: y - 70, ready: () => this.stage === 3 && this.active && this.gustRest <= 0 && this.hp > 0 && state.can('wind'), energize: () => this.gust() });
    this.once('destroy', () => this.thistles.splice(0).forEach((thistle) => this.uproot(thistle)));
  }

  begin(): void {
    this.stalk();
  }

  resume(): void {
    this.stalk();
  }

  override tick(dt: number): void {
    super.tick(dt);
    if (this.game.player.frozen) return;
    this.gustRest -= dt;
    for (const thistle of [...this.thistles]) {
      thistle.left -= dt;
      if (thistle.left <= 0) this.uproot(thistle);
      else if (thistle.left < THISTLE.ms - THISTLE.growMs) this.game.combat.hazards.strike({ x: thistle.sprite.x - 8, y: this.floor - 26, w: 16, h: 26 }, thistle.sprite.x);
    }
  }

  private stalk(): void {
    this.stunnedNow = false;
    this.guarding = this.stage > 1;
    this.perform(() => {
      const { player } = this.game;
      const dx = player.x - this.x;
      this.face(dx);
      const away = Math.abs(dx) > 150 ? 1 : Math.abs(dx) < 70 ? -1 : 0;
      this.walk(away * this.facing * 88);
      this.loop(this.body.velocity.x ? 'cardo/run' : 'cardo/idle');
      if (this.time > 0 || this.unleash(() => this.stalk())) return;
      this.turn++;
      this.choose(Math.abs(dx));
    }, this.stage === 3 ? 760 : 980);
  }

  protected override finisher(): Finisher {
    const { hazards } = this.game.combat;
    return { name: 'ult.cardo', poses: ['cardo/wind', 'cardo/plant', 'cardo/stun'], ms: CROWN.rings * CROWN.everyMs + 500, gather: () => (this.guarding = false), spent: () => (this.stunnedNow = true), cast: (cue) => {
      for (let ring = 0; ring < CROWN.rings; ring++) cue(ring * CROWN.everyMs, () => {
        audio.sfx('burst');
        for (let i = 0; i < CROWN.count; i++) {
          const angle = ((i + (ring % 2) / 2) / CROWN.count) * Math.PI * 2;
          hazards.thorn(this.x, this.y - CROWN.highPx, Math.cos(angle) * CROWN.speed, Math.sin(angle) * CROWN.speed);
        }
      });
    } };
  }

  /** No cruza el vidrio mientras existe. */
  private walk(speed: number): void {
    const next = this.x + Math.sign(speed) * 12;
    const glass = this.stage < 3 && next > GLASS.left - 14 && next < GLASS.right + 14 && (this.x <= GLASS.left - 12 || this.x >= GLASS.right + 12);
    const wall = next < 2.4 * TILE || next > 37.6 * TILE;
    this.body.setVelocityX(glass || wall ? 0 : speed);
  }

  private choose(distance: number): void {
    const pick = this.turn % 4;
    if (this.stage === 1) {
      if (pick === 2) this.plant();
      else if (distance < 80) this.lunge(1);
      else this.wind();
    } else if (this.stage === 2) {
      if (pick % 2) this.hurl(pick === 3 ? 2 : 1);
      else if (distance < 90) this.lunge(2);
      else this.wind();
    } else if (distance < 90) this.lunge(2);
    else if (pick === 2) this.hurl(1);
    else this.wind();
  }

  /** Baja la cornamenta y corre. El vidrio lo detiene; la pared, también. */
  private wind(): void {
    this.body.setVelocityX(0);
    this.face(this.towardsPlayer());
    this.guarding = false;
    audio.sfx('warn');
    this.perform(() => {
      if (this.time > 0) return;
      const way = this.facing;
      const inside = this.x > GLASS.left && this.x < GLASS.right;
      const stop = this.stage < 3 && !inside && (way > 0 ? this.x < GLASS.left : this.x > GLASS.right) ? (way > 0 ? GLASS.left - 12 : GLASS.right + 12) : undefined;
      audio.sfx('dash');
      this.perform(() => {
        this.body.setVelocityX(way * CHARGE.speed);
        this.game.combat.hazards.strike({ x: way > 0 ? this.x : this.x - 40, y: this.y - 58, w: 40, h: 50 }, this.x - way * 20);
        if (stop !== undefined && (stop - this.x) * way <= 0) {
          this.body.setVelocityX(0);
          audio.sfx('grip');
          this.game.fx.puff(this.x + way * 14, this.y - 4, 1.4);
          return this.daze(CHARGE.stunMs);
        }
        const hitWall = way > 0 ? this.x > 37.4 * TILE : this.x < 2.6 * TILE;
        if (!hitWall && this.time > 0) return;
        this.body.setVelocityX(0);
        if (hitWall) {
          audio.sfx('clank');
          this.game.fx.shake(4, 160);
        }
        this.daze(hitWall ? CHARGE.stunMs * 0.6 : 400);
      }, CHARGE.maxMs, 'cardo/charge');
    }, this.stage === 3 ? CHARGE.warnMs * 0.85 : CHARGE.warnMs, 'cardo/wind');
  }

  private daze(ms: number): void {
    this.stunnedNow = true;
    this.guarding = false;
    this.body.setVelocityX(0);
    this.perform(() => {
      this.body.setVelocityX(0);
      if (this.time <= 0) this.stalk();
    }, ms, 'cardo/stun');
  }

  private lunge(times: number): void {
    this.body.setVelocityX(0);
    this.face(this.towardsPlayer());
    this.guarding = false;
    audio.sfx('warn');
    this.perform(() => {
      if (this.time > 0) return;
      const way = this.facing;
      audio.sfx('slash');
      this.perform(() => {
        this.walk(way * LUNGE.speed);
        this.game.combat.hazards.strike({ x: way > 0 ? this.x : this.x - LUNGE.reachPx, y: this.y - 44, w: LUNGE.reachPx, h: 26 }, this.x);
        if (this.time > 0) return;
        this.body.setVelocityX(0);
        if (times > 1) this.lunge(times - 1);
        else this.daze(620);
      }, LUNGE.ms, 'cardo/plant');
    }, LUNGE.warnMs * (times > 1 ? 0.8 : 1), 'cardo/wind');
  }

  /** Siembra cardos fuera del vidrio: ocupan el piso por un rato. */
  private plant(): void {
    this.body.setVelocityX(0);
    const { player } = this.game;
    audio.sfx('warn');
    this.perform(() => {
      if (this.time > 0) return;
      for (const offset of [-70, 0, 70]) this.grow(player.x + offset);
      this.stalk();
    }, 620, 'cardo/plant');
  }

  private grow(x: number): void {
    const safe = x > GLASS.left - 10 && x < GLASS.right + 10;
    if (safe || x < 2 * TILE || x > 38 * TILE || this.thistles.length >= THISTLE.max) return;
    const { game } = this;
    const sprite = game.add.sprite(x, this.floor + 1, ATLAS, 'thistle/idle/0').setOrigin(0.5, 1).setDepth(DEPTH.enemy).play('thistle/idle').setScale(1, 0.1);
    game.tweens.add({ targets: sprite, scaleY: 1, duration: THISTLE.growMs, ease: 'Back.out' });
    const thistle = { sprite, left: THISTLE.ms, target: { rect: { x: x - 10, y: this.floor - 32, w: 20, h: 32 }, onHit: () => this.uproot(thistle) } };
    this.thistles.push(thistle);
    game.combat.hittables.push(thistle.target);
  }

  private uproot(thistle: (typeof this.thistles)[number]): void {
    const at = this.thistles.indexOf(thistle);
    if (at >= 0) this.thistles.splice(at, 1);
    const { hittables } = this.game.combat;
    if (hittables.includes(thistle.target)) hittables.splice(hittables.indexOf(thistle.target), 1);
    if (thistle.sprite.scene) this.game.fx.puff(thistle.sprite.x, this.floor - 14, 1);
    thistle.sprite.destroy();
  }

  private hurl(count: number): void {
    this.body.setVelocityX(0);
    this.face(this.towardsPlayer());
    this.guarding = false;
    audio.sfx('warn');
    this.perform(() => {
      if (this.time > 0) return;
      for (let i = 0; i < count; i++) this.disc(this.facing, i ? -1.1 : -0.55);
      audio.sfx('missile');
      this.daze(900);
    }, 600, 'cardo/throw');
  }

  /** Rebota por la sala. Golpeado con la llave, vuelve a su dueño. */
  private disc(way: number, slope: number): void {
    const { game } = this;
    const sprite = game.add.sprite(this.x + way * 20, this.y - 46, ATLAS, 'fx/sawdisc/0').setDepth(DEPTH.fx).play('fx/sawdisc').setScale(1.4).setTint(0xe0b0ff);
    const norm = Math.hypot(1, slope);
    let [vx, vy] = [(way / norm) * DISC.speed, (slope / norm) * DISC.speed];
    let left: number = DISC.ms;
    let returned = false;
    const target: Hittable = { rect: around(sprite.x, sprite.y, 14), onHit: () => {
      if (returned) return;
      returned = true;
      sprite.clearTint();
      audio.sfx('clank');
      game.combat.hitStop(70);
    } };
    game.combat.hittables.push(target);
    sprite.once('destroy', () => {
      const { hittables } = game.combat;
      if (hittables.includes(target)) hittables.splice(hittables.indexOf(target), 1);
    });
    game.combat.hazards.list.push({ sprite, tick: (dt) => {
      left -= dt;
      if (returned && this.active) {
        const [dx, dy] = [this.x - sprite.x, this.y - 30 - sprite.y];
        const far = Math.hypot(dx, dy) || 1;
        [vx, vy] = [(dx / far) * DISC.backSpeed, (dy / far) * DISC.backSpeed];
        if (far < 24) {
          this.takeHit({ damage: DISC.damage, x: sprite.x, y: sprite.y, kind: 'shot', heavy: true });
          game.fx.boom(sprite.x, sprite.y, 1);
          if (this.hp > 0) this.daze(1100);
          return false;
        }
      }
      sprite.x += (vx * dt) / 1000;
      sprite.y += (vy * dt) / 1000;
      if (!returned) {
        if (sprite.x < 1.8 * TILE || sprite.x > 38.2 * TILE) vx = Math.abs(vx) * (sprite.x < 20 * TILE ? 1 : -1);
        if (sprite.y < 3 * TILE || sprite.y > this.floor - 12) vy = Math.abs(vy) * (sprite.y < 8 * TILE ? 1 : -1);
        game.combat.hazards.strike(around(sprite.x, sprite.y, 10), sprite.x - vx);
      }
      target.rect = around(sprite.x, sprite.y, 16);
      return left > 0;
    } });
  }

  /** Eco sopla junto al árbol: la cúpula cede un poco más. */
  private gust(): void {
    this.gustRest = GUSTS.restMs;
    this.gusts++;
    audio.sfx('gust');
    this.game.fx.gust(20 * TILE - 40, this.floor - 80, 1);
    this.game.fx.gust(20 * TILE + 40, this.floor - 110, -1);
    this.onGust?.(this.gusts);
    this.hp = Math.max(1, Math.round((HP / 3) * (1 - this.gusts / GUSTS.needed)));
    if (this.gusts >= GUSTS.needed) {
      super.takeHit({ damage: this.hp, x: this.x, y: this.y, kind: 'shot' });
      return;
    }
    this.daze(500);
  }

  private advance(stage: Stage): void {
    this.stage = stage;
    this.hp = Math.round(HP * START[stage]);
    this.body.setVelocityX(0);
    this.thistles.slice().forEach((thistle) => this.uproot(thistle));
    this.game.combat.hazards.clear();
    this.perform(() => this.body.setVelocityX(0), Infinity, 'cardo/stun');
    this.onStage?.(stage);
  }

  /** Boss rush sin el Viento: la cúpula cede de a poco, golpe a golpe. */
  private wear(hit: Hit): HitResult {
    const shut = this.stunnedNow ? 1 : WEAR;
    if (this.bruises >= STAGGER_HITS * 2 && !this.stunnedNow) {
      this.bruises = 0;
      this.daze(1300);
    }
    return super.takeHit({ ...hit, damage: hit.damage * shut });
  }

  override shock(): void {
    this.flash(120);
  }

  override takeHit(hit: Hit): HitResult {
    const front = Math.sign(hit.x - this.x) === this.facing;
    if (this.guarding && front && !hit.heavy && !hit.charged && hit.kind !== 'dive') return 'blocked';
    if (this.stage === 3) {
      // A golpes solo se tambalea: lo que hace falta es viento.
      this.flash();
      this.bruises += hit.damage;
      if (lacking('wind')) return this.wear(hit);
      if (this.bruises < STAGGER_HITS * 2 || this.stunnedNow) return 'hurt';
      this.bruises = 0;
      this.daze(1300);
      return 'hurt';
    }
    const next = (this.stage + 1) as Stage;
    if (this.hp - hit.damage <= HP * START[next]) {
      this.flash();
      this.advance(next);
      return 'hurt';
    }
    return super.takeHit(this.stunnedNow ? { ...hit, damage: hit.damage + 1 } : hit);
  }
}
