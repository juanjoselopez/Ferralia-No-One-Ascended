/**
 * La Estancada, primer subjefe del Subsuelo. Cae pesada y levanta olas que se saltan.
 * La Chispa recorre su cuerpo de agua y la deja quieta un momento.
 */
import type { Element } from '../../config/ailments';
import { audio } from '../../audio/engine';
import { TILE } from '../../config/display';
import type { GameScene } from '../../scenes/game';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';
import { Blob } from '../enemies/undercity';

const HP = 38;
const STUN_MS = 1700;
/** Tras una descarga, tarda en volver a ser vulnerable a la Chispa. */
const IMMUNE_MS = 5500;
/** Tope del salto, por si algo no la deja caer. */
const LEAP_MS = 2500;
/** Porciones de vida en las que suelta crías. */
const SPLITS = [0.66, 0.33];

export class Stagnant extends Boss {
  readonly title = 'boss.stagnant';
  override element: Element | undefined = 'poison';
  private turn = 0;
  private spat = 0;
  private immune = 0;
  /** En qué va su salto. Vive aparte del movimiento: aunque la Chispa se lo corte en el aire, su peso cae igual y levanta las olas. */
  private flight: 'none' | 'leapt' | 'aloft' = 'none';
  private readonly splits = [...SPLITS];

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'stagnant/idle/0', { w: 74, h: 50, feet: 88 }, HP);
    this.loop('stagnant/idle');
  }

  begin(): void {
    this.rest(600);
  }

  protected override act(dt: number): void {
    this.immune -= dt;
    const { down } = this.body.blocked;
    if (this.flight === 'leapt' && !down) this.flight = 'aloft';
    else if (this.flight === 'aloft' && down) this.crash();
    super.act(dt);
  }

  private rest(ms: number): void {
    this.perform(() => {
      this.body.setVelocityX(0);
      if (this.time > 0) return;
      this.turn++;
      this.face(this.towardsPlayer());
      if (this.turn % 3 === 0) this.spit();
      else this.crouch();
    }, ms * (0.6 + this.vigor * 0.4), 'stagnant/idle');
  }

  private crouch(): void {
    audio.sfx('warn');
    this.perform(() => {
      if (this.time > 0) return;
      const reach = this.game.player.x - this.x;
      this.body.setVelocity(Math.max(-210, Math.min(210, reach * 1.1)), -430);
      audio.sfx('jump');
      this.perform(() => this.land(), LEAP_MS, 'stagnant/leap');
      this.flight = 'leapt';
    }, 560, 'stagnant/flat');
  }

  /** Toca el suelo: tiembla y salen las dos olas, haya terminado el salto como haya terminado. */
  private crash(): void {
    this.flight = 'none';
    this.body.setVelocityX(0);
    this.game.fx.shake(7, 220);
    audio.sfx('boom');
    for (const side of [-1, 1] as const) this.game.combat.hazards.wave(this.x + side * 40, this.y, side);
  }

  private land(): void {
    if (this.flight === 'none' || this.time <= 0) this.perform(() => this.time <= 0 && this.rest(500), 950, 'stagnant/flat');
  }

  private spit(): void {
    audio.sfx('warn');
    this.spat = 0;
    this.perform(() => {
      const due = Math.floor((1700 - this.time) / 300) - 1;
      if (due > this.spat && this.spat < 4) {
        this.spat++;
        this.game.combat.hazards.glob(this.x + this.facing * 24, this.y - 50, this.game.player.x + (this.spat - 2.5) * 44, this.y);
      }
      if (this.time <= 0) this.rest(700);
    }, 1700, 'stagnant/spit');
  }

  override shock(): void {
    if (this.immune > 0) return;
    this.immune = IMMUNE_MS;
    this.flash(200);
    this.body.setVelocityX(0);
    this.perform(() => this.time <= 0 && this.rest(400), STUN_MS, 'stagnant/stun');
  }

  override takeHit(hit: Hit): HitResult {
    const result = super.takeHit(hit);
    const next = this.splits[0];
    if (next !== undefined && this.vigor < next && this.hp > 0) {
      this.splits.shift();
      for (const side of [-1, 1]) {
        const child = this.game.adopt(new Blob(this.game, Math.min(37 * TILE, Math.max(3 * TILE, this.x + side * 50)), this.y - 30, true));
        child.body.setVelocity(side * 120, -200);
      }
    }
    return result;
  }
}
