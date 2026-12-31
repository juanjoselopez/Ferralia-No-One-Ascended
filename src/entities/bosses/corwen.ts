/**
 * Dama Corwen Marea. Primero mide: avisa cada estocada y castiga a quien ataca de más.
 * Después abre el salón al agua y camina sobre ella. La tercera parte, con el muro cediendo, está en `story/crest.ts`.
 */
import type { Element } from '../../config/ailments';
import * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { TILE } from '../../config/display';
import type { GameScene } from '../../scenes/game';
import { geyser } from '../../systems/geyser';
import type { Basin } from '../../systems/basin';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';
import type { Finisher } from '../ultimate';

const HP = 116;
const THRUST = { warnMs: 620, ms: 260, speed: 330, reachPx: 58 } as const;
const GUARD_MS = 1500;
const SKIM = { warnMs: 720, ms: 1050 } as const;
/** Ataque final: los chorros se alejan de ella y después vuelven por los huecos. */
const SPRING_TIDE = { stepPx: 60, count: 10, everyMs: 110, warnMs: 800, backMs: 1500 } as const;
/** Fila del agua en la segunda parte. */
export const LAKE_ROW = 16;

export class Corwen extends Boss {
  readonly title = 'boss.corwen';
  override element: Element | undefined = 'water';
  readonly marks = [0.5];
  onHalf?: () => void;
  private halved = false;
  private guarding = false;
  private turn = 0;
  private readonly floor: number;

  constructor(game: GameScene, x: number, y: number, private readonly basin: Basin) {
    super(game, x, y, 'corwen/idle/0', { w: 26, h: 72, feet: 93 }, HP);
    this.floor = y;
    this.touchDamage = 0;
    this.body.setAllowGravity(false);
    this.loop('corwen/idle');
  }

  begin(): void {
    this.measure();
  }

  /** Donde pisa: el suelo, o la superficie del agua. */
  private get ground(): number {
    return Math.min(this.floor, this.basin.surface);
  }

  protected override act(dt: number): void {
    super.act(dt);
    this.y = this.ground;
  }

  private slideTo(x: number): void {
    this.body.reset(Phaser.Math.Clamp(x, 3 * TILE, 37 * TILE), this.ground);
  }

  protected override finisher(): Finisher {
    const { game } = this;
    const { stepPx, count, everyMs, warnMs, backMs } = SPRING_TIDE;
    return { name: 'ult.corwen', poses: ['corwen/wind', 'corwen/guard', 'corwen/tired'], ms: backMs + count * everyMs + warnMs + 460, cast: (cue) => {
      const from = this.x;
      const pair = (px: number) => () => {
        for (const x of [from - px, from + px]) if (x > 2 * TILE && x < 38 * TILE) geyser(game, x, this.ground, warnMs);
      };
      for (let k = 1; k <= count; k++) {
        cue(k * everyMs, pair(k * stepPx));
        cue(backMs + k * everyMs, pair((count - k + 0.5) * stepPx));
      }
    } };
  }

  /** Se acerca sin apuro y elige. */
  private measure(): void {
    this.guarding = false;
    this.perform(() => {
      const dx = this.game.player.x - this.x;
      this.face(dx);
      const step = Math.abs(dx) > 84 ? this.facing * (this.halved ? 78 : 62) : 0;
      this.body.setVelocityX(step);
      this.loop(step ? 'corwen/run' : 'corwen/idle');
      if (this.time > 0) return;
      this.body.setVelocityX(0);
      if (this.unleash(() => this.measure())) return;
      this.turn++;
      if (this.halved) {
        const pick = this.turn % 4;
        if (pick === 1 || pick === 3) this.skim();
        else if (pick === 2) this.springs();
        else this.aim(2);
      } else if (this.turn % 3 === 0) this.guard();
      else if (this.turn % 4 === 2) this.sweep();
      else this.aim(this.turn > 4 ? 2 : 1);
    }, this.halved ? 700 : 1150);
  }

  // ------------------------------------------------------------ 1. la medida

  private aim(thrusts: number): void {
    this.face(this.towardsPlayer());
    audio.sfx('warn');
    this.game.fx.spark(this.x + this.facing * 30, this.y - 76);
    this.perform(() => this.time <= 0 && this.thrust(thrusts), thrusts > 1 ? THRUST.warnMs * 0.85 : THRUST.warnMs, 'corwen/wind');
  }

  private thrust(thrusts: number, riposte = false): void {
    const way = this.facing;
    audio.sfx('slashHeavy');
    this.perform(() => {
      const out = way > 0 ? this.x > 37 * TILE : this.x < 3 * TILE;
      this.body.setVelocityX(out ? 0 : way * THRUST.speed);
      this.game.combat.hazards.strike({ x: way > 0 ? this.x : this.x - THRUST.reachPx, y: this.y - 58, w: THRUST.reachPx, h: 34 }, this.x);
      if (this.time > 0) return;
      this.body.setVelocityX(0);
      if (thrusts > 1) this.aim(thrusts - 1);
      else this.rest(riposte ? 500 : 1000);
    }, THRUST.ms, 'corwen/thrust');
  }

  /** Baja el bastón y espera. Quien ataca ahora recibe la respuesta; quien espera, una apertura. */
  private guard(): void {
    this.guarding = true;
    audio.sfx('grip');
    this.setTint(0xa8d8ff);
    this.perform(() => {
      this.face(this.towardsPlayer());
      if (this.time > 0) return;
      this.guarding = false;
      this.clearTint();
      this.rest(1500);
    }, GUARD_MS, 'corwen/guard');
  }

  /** Barrido a ras de suelo: se salta. */
  private sweep(): void {
    this.face(this.towardsPlayer());
    audio.sfx('warn');
    this.perform(() => {
      if (this.time > 0) return;
      const way = this.facing;
      audio.sfx('slashHeavy');
      this.perform(() => {
        this.body.setVelocityX(way * 210);
        this.game.combat.hazards.strike({ x: way > 0 ? this.x : this.x - 52, y: this.y - 20, w: 52, h: 20 }, this.x);
        if (this.x < 3 * TILE || this.x > 37 * TILE) this.body.setVelocityX(0);
        if (this.time <= 0) this.rest(950);
      }, 460, 'corwen/sweep');
    }, 640, 'corwen/wind');
  }

  private rest(ms: number): void {
    this.perform(() => {
      this.body.setVelocityX(0);
      if (this.time <= 0) this.measure();
    }, ms, 'corwen/tired');
  }

  // ------------------------------------------------------------- 2. el nivel

  /** Patina de orilla a orilla. Un trozo de hielo en su camino la hace tropezar. */
  private skim(): void {
    const { player } = this.game;
    const way: 1 | -1 = player.x > this.x ? 1 : -1;
    this.face(way);
    audio.sfx('warn');
    this.perform(() => {
      this.setX(this.x + (Math.floor(this.time / 45) % 2 ? 0.7 : -0.7));
      if (this.time > 0) return;
      const from = this.x;
      const to = way > 0 ? 36.5 * TILE : 3.5 * TILE;
      const total = Math.max(420, SKIM.ms * (Math.abs(to - from) / (33 * TILE)));
      audio.sfx('dash');
      this.perform(() => {
        this.slideTo(from + (to - from) * Math.min(1, 1 - this.time / total));
        if (Math.random() < 0.6) this.game.fx.puff(this.x - way * 20, this.y - 3, 0.9);
        this.game.combat.hazards.strike({ x: this.x - 22 + way * 16, y: this.y - 26, w: 44, h: 34 }, this.x - way * 30);
        if (this.game.water?.iceOver(this.x + way * 14)) {
          this.game.water.shatter(this.x + way * 14);
          audio.sfx('clank');
          this.game.fx.shake(6, 200);
          return this.rest(2400);
        }
        if (this.time <= 0) this.rest(1000);
      }, total, 'corwen/sweep');
    }, SKIM.warnMs, 'corwen/wind');
  }

  /** Golpea el agua con el bastón: suben chorros alrededor de Rook. */
  private springs(): void {
    const { player } = this.game;
    audio.sfx('splash');
    [0, -4.4, 4.4, -8.8, 8.8].forEach((offset, i) => {
      const x = player.x + offset * TILE;
      if (x > 2 * TILE && x < 38 * TILE) geyser(this.game, x, this.basin.surface, 640 + i * 210);
    });
    this.perform(() => this.time <= 0 && this.rest(1100), 1900, 'corwen/guard');
  }

  override shock(): void {
    this.flash(120);
  }

  override takeHit(hit: Hit): HitResult {
    if (this.guarding) {
      this.guarding = false;
      this.clearTint();
      this.face(hit.x - this.x);
      audio.sfx('clank');
      this.thrust(1, true);
      return 'blocked';
    }
    const least = this.halved ? 0 : HP / 2;
    const result = super.takeHit({ ...hit, damage: Math.min(hit.damage, this.hp - least) });
    if (!this.halved && this.hp <= HP / 2) {
      this.halved = true;
      this.turn = 0;
      this.game.combat.hazards.clear();
      this.basin.setLevel(LAKE_ROW);
      this.rest(1600);
      this.onHalf?.();
    }
    return result;
  }
}
