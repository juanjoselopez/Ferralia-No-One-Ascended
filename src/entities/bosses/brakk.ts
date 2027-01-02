/**
 * Brakk, capataz de Crisol. Martillo y honor: no ataca a quien le da la espalda.
 * A media vida pide que suelten la carga de las cadenas.
 */
import { audio } from '../../audio/engine';
import { TILE } from '../../config/display';
import { BOSS_TELEGRAPH_MS } from '../../config/physics';
import type { GameScene } from '../../scenes/game';
import { drop, lanes, tremor } from '../../systems/finale';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';
import { tougher } from '../hard';
import type { Finisher } from '../ultimate';

const HP = 86;
/** Cuánto espera a que Rook se dé vuelta. */
const PATIENCE_MS = 1300;
/** En Difícil espera menos, se levanta antes, encadena martillazos y pide la carga más seguido. */
const TOUGH = { patienceMs: 450, tiredMs: 1300, callEvery: 3 } as const;
/** Ataque final: el suelo tiembla entre tandas de metal que cae, cada una corrida medio paso. */
const SHIFT_END = { rounds: 4, everyMs: 980, stepPx: 92, warnMs: 820, half: 20, tremorMs: 480 } as const;

export class Brakk extends Boss {
  readonly title = 'boss.brakk';
  readonly marks = [0.5];
  onHalf?: () => void;
  private halved = false;
  private turn = 0;
  private waited = 0;
  /** Con el martillo por delante, los disparos no pasan. */
  private guarded = false;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'brakk/idle/0', { w: 34, h: 56, feet: 83 }, HP);
    this.loop('brakk/idle');
  }

  begin(): void {
    this.approach();
  }

  /** «Fin del turno»: la carga cae por tandas y, entre una y otra, un martillazo hace saltar todo el suelo. */
  protected override finisher(): Finisher {
    const { game } = this;
    const { rounds, everyMs, stepPx, warnMs, half, tremorMs } = SHIFT_END;
    return { name: 'ult.brakk', poses: ['brakk/wind', 'brakk/slam', 'brakk/tired'], ms: rounds * everyMs + warnMs + 300, cast: (cue) => {
      for (let round = 0; round < rounds; round++) {
        cue(round * everyMs, () => lanes(game, stepPx, round % 2 ? stepPx / 2 : 0).forEach((x) => drop(game, x, this.y, { frame: 'fx/slab/0', warnMs, half })));
        if (round % 2) cue(round * everyMs + tremorMs, () => tremor(game, this.y, warnMs));
      }
    } };
  }

  private approach(): void {
    if (this.unleash(() => this.approach())) return;
    this.guarded = true;
    this.waited = 0;
    this.perform(() => {
      const { player } = this.game;
      const distance = Math.abs(player.x - this.x);
      this.face(this.towardsPlayer());
      this.body.setVelocityX(distance > 64 ? this.facing * (this.halved ? 104 : 84) : 0);
      this.loop(this.body.velocity.x ? 'brakk/run' : 'brakk/idle');
      if (this.time > 0) return;
      // De espaldas no se golpea a nadie.
      if (player.facing === this.facing && this.waited < tougher<number>(PATIENCE_MS, TOUGH.patienceMs)) {
        this.waited += 40;
        this.body.setVelocityX(0);
        this.loop('brakk/idle');
        return;
      }
      this.turn++;
      this.guarded = false;
      this.body.setVelocityX(0);
      if (this.turn % tougher<number>(4, TOUGH.callEvery) === 0 && (this.halved || tougher(false, true))) this.call();
      else if (distance > 170 || this.turn % 3 === 0) this.charge();
      else if (this.turn % 3 === 1) this.slam();
      else this.leap();
    }, this.halved ? 620 : 860);
  }

  /** `again`: detrás de este viene otro. */
  private slam(again = tougher(false, true)): void {
    audio.sfx('warn');
    this.face(this.towardsPlayer());
    this.perform(() => {
      if (this.time > 0) return;
      this.body.setVelocityX(this.facing * 130);
      this.pound(46);
      this.perform(() => {
        this.body.setVelocityX(0);
        if (this.time > 0) return;
        if (again) this.slam(false);
        else this.approach();
      }, again ? 420 : 820, 'brakk/slam');
    }, BOSS_TELEGRAPH_MS + 60, 'brakk/wind');
  }

  /** El martillo toca el suelo: hiere cerca y suelta olas. */
  private pound(reach: number): void {
    const { combat, fx } = this.game;
    audio.sfx('boom');
    fx.shake(8, 220);
    fx.boom(this.x + this.facing * reach, this.y - 8, 1.1);
    combat.hazards.strike({ x: this.x + this.facing * reach - 34, y: this.y - 54, w: 68, h: 54 }, this.x);
    for (const side of [-1, 1] as const) combat.hazards.wave(this.x + this.facing * reach + side * 14, this.y, side);
  }

  /** Embiste. Contra el muro queda aturdido. */
  private charge(): void {
    audio.sfx('warn');
    this.perform(() => {
      this.setX(this.x + (Math.floor(this.time / 45) % 2 ? 1 : -1));
      if (this.time > 0) return;
      const way = this.facing;
      audio.sfx('roar');
      this.perform(() => {
        this.body.setVelocityX(way * 330);
        this.game.combat.hazards.strike({ x: this.x - 24, y: this.y - 46, w: 48, h: 40 }, this.x - way * 30);
        const wall = way > 0 ? this.x > this.game.room.widthPx - 3 * TILE : this.x < 3 * TILE;
        if (!wall && this.time > 0) return;
        this.body.setVelocityX(0);
        this.game.fx.shake(9, 260);
        audio.sfx('boom');
        this.perform(() => this.time <= 0 && this.approach(), wall ? tougher<number>(1900, TOUGH.tiredMs) : 700, 'brakk/tired');
      }, 1700, 'brakk/charge');
    }, BOSS_TELEGRAPH_MS + 100, 'brakk/wind');
  }

  private leap(): void {
    audio.sfx('warn');
    this.perform(() => {
      if (this.time > 0) return;
      const target = Math.min(this.game.room.widthPx - 4 * TILE, Math.max(4 * TILE, this.game.player.x));
      this.body.setVelocity((target - this.x) * 1.05, -470);
      audio.sfx('jump');
      this.perform(() => {
        if (!this.body.blocked.down || this.time > 2350) return;
        this.body.setVelocityX(0);
        this.pound(0);
        this.perform(() => this.time <= 0 && this.approach(), 950, 'brakk/slam');
      }, 2500, 'brakk/jump');
    }, 480, 'brakk/wind');
  }

  /** Pide que suelten la carga: cae metal en una fila con un hueco. */
  private call(): void {
    audio.sfx('roar');
    const gap = 1 + Math.floor(Math.random() * 6);
    for (let i = 0; i < 8; i++) if (i !== gap) this.game.combat.hazards.jet((3.5 + i * 4.7) * TILE, 900 + i * 70, true);
    this.perform(() => this.time <= 0 && this.approach(), 2300, 'brakk/wind');
  }

  override shock(): void {
    this.flash(120);
  }

  override takeHit(hit: Hit): HitResult {
    const front = Math.sign(hit.x - this.x) === this.facing;
    if (this.guarded && front && hit.kind === 'shot' && !hit.charged) return 'blocked';
    const result = super.takeHit(hit);
    if (!this.halved && this.vigor <= 0.5 && this.hp > 0) {
      this.halved = true;
      this.onHalf?.();
    }
    return result;
  }
}
