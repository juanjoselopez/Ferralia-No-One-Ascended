/**
 * Basalto, supervisora general. No oye: siente el suelo con los pies y las manos.
 * Quien no pisa el suelo, para ella no está.
 */
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { ATLAS } from '../../core/assets';
import type { GameScene } from '../../scenes/game';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';
import type { Finisher } from '../ultimate';
import { tremor } from '../../systems/finale';

const HP = 152;
const CUTS = [0.66, 0.32] as const;
const WALK = { speed: 74, ms: 1200, nearPx: 78 } as const;
const RUSH = { warnMs: 700, speed: 330, crashMs: 1600 } as const;
const HAMMER = { warnMs: 660, reachPx: 72, restMs: 1050 } as const;
const FEEL = { warnMs: 620, pulses: 4, everyMs: 640, spikeMs: 470, lostMs: 2500, need: 2 } as const;
const SPIKE = { halfPx: 13, high: 74, ms: 320 } as const;
/** Ataque final: el suelo entero salta a cada latido. Quien está en el aire, para ella no está. */
const PULSE = { beats: 5, everyMs: 900, warnMs: 900 } as const;
const FALL_MS = 1500;

export type Phase = 1 | 2 | 3;

export class Basalto extends Boss {
  readonly title = 'boss.basalto';
  readonly marks = CUTS;
  onCut?: (next: Phase) => void;
  phase: Phase = 1;
  /** Con la guardia baja. */
  open = false;
  private turn = 0;
  private drop = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'basalto/idle/0', { w: 44, h: 62, feet: 82 }, HP);
    this.loop('basalto/idle');
  }

  begin(): void {
    this.stride();
  }

  override tick(dt: number): void {
    super.tick(dt);
    if (this.phase < 3 || this.ultimate.busy || this.game.player.frozen || this.hp <= 0) return;
    // La veta cede sola: cada tanto cae algo cerca de Rook.
    this.drop -= dt;
    if (this.drop > 0) return;
    this.drop = FALL_MS;
    this.loosen(this.game.player.x + (Math.random() - 0.5) * 90, 1);
  }

  private loosen(x: number, count: number): void {
    [...this.game.rocks].filter((rock) => rock.hanging).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x)).slice(0, count).forEach((rock, i) => rock.loosen(i * 140));
  }

  protected override finisher(): Finisher {
    const { game } = this;
    return { name: 'ult.basalto', poses: ['basalto/brace', 'basalto/feel', 'basalto/dizzy'], ms: PULSE.beats * PULSE.everyMs + PULSE.warnMs - 600, cast: (cue) => {
      for (let i = 0; i < PULSE.beats; i++) cue(i * PULSE.everyMs, () => {
        audio.sfx('knock');
        tremor(game, this.y, PULSE.warnMs);
      });
    }, spent: () => {
      this.open = true;
      this.touchDamage = 0;
    } };
  }

  private stride(): void {
    this.open = false;
    this.touchDamage = 1;
    this.perform(() => {
      const dx = this.game.player.x - this.x;
      this.face(dx);
      this.body.setVelocityX(Math.abs(dx) > WALK.nearPx ? this.facing * WALK.speed : 0);
      if (this.time > 0 && Math.abs(dx) > WALK.nearPx) return;
      if (this.unleash(() => this.stride())) return;
      const turn = this.turn++;
      if (this.phase === 1) return turn % 2 ? this.rush() : this.hammer(1);
      if (this.phase === 2) return turn % 3 === 1 ? this.hammer(1) : this.feel();
      if (turn % 3 === 0) return this.rush();
      if (turn % 3 === 1) return this.feel();
      this.hammer(2);
    }, this.phase === 3 ? WALK.ms * 0.6 : WALK.ms, 'basalto/run');
  }

  /** Embiste hasta la pared; ahí queda aturdida y se le viene el techo encima. */
  private rush(): void {
    this.body.setVelocityX(0);
    audio.sfx('warn');
    this.perform(() => {
      this.body.setVelocityX(0);
      if (this.time > 0) return;
      audio.sfx('roll');
      this.perform(() => {
        this.body.setVelocityX(this.facing * RUSH.speed);
        const wall = this.facing > 0 ? this.x > this.game.room.widthPx - 3 * TILE : this.x < 3 * TILE;
        if (!wall && this.time > 0) return;
        audio.sfx('boom');
        this.game.fx.shake(8, 260);
        this.loosen(this.x, 3);
        this.gape(RUSH.crashMs);
      }, 3000, 'basalto/rush');
    }, RUSH.warnMs, 'basalto/brace');
  }

  private hammer(left: number): void {
    this.body.setVelocityX(0);
    this.face(this.towardsPlayer());
    audio.sfx('warn');
    this.perform(() => {
      this.body.setVelocityX(0);
      if (this.time > 0) return;
      const { game, facing } = this;
      audio.sfx('quake');
      game.fx.shake(7, 240);
      game.combat.hazards.strike({ x: facing > 0 ? this.x : this.x - HAMMER.reachPx, y: this.y - 60, w: HAMMER.reachPx, h: 60 }, this.x);
      for (const side of [-1, 1] as const) game.combat.hazards.wave(this.x + side * (side === facing ? 66 : 20), this.y, side);
      this.loosen(this.x + facing * 90, 1);
      if (left > 1) this.perform(() => this.time <= 0 && this.hammer(left - 1), 300, 'basalto/slam');
      else this.gape(HAMMER.restMs, 'basalto/slam');
    }, left > 1 ? HAMMER.warnMs * 0.85 : HAMMER.warnMs, 'basalto/raise');
  }

  /** Apoya la mano: siente a quien pisa el suelo y hace saltar la roca ahí. Si no siente nada, se pierde. */
  private feel(): void {
    this.body.setVelocityX(0);
    let [pulses, missed, wait]: [number, number, number] = [0, 0, FEEL.warnMs];
    this.perform((dt) => {
      this.body.setVelocityX(0);
      wait -= dt;
      if (wait > 0) return;
      if (pulses >= FEEL.pulses) return missed >= FEEL.need ? this.gape(FEEL.lostMs, 'basalto/lost') : this.stride();
      wait = FEEL.everyMs;
      pulses++;
      const { player, room, fx } = this.game;
      const touching = player.grounded && room.isSolid(player.x, player.y + 4);
      audio.sfx('knock');
      fx.puff(this.x + this.facing * 26, this.y - 4, 0.7);
      if (touching) this.spike(player.x);
      else missed++;
    }, Infinity, 'basalto/feel');
  }

  private spike(x: number): void {
    const { game } = this;
    const mark = game.add.image(x, this.y - 2, ATLAS, 'fx/target/0').setDepth(DEPTH.fx);
    const sprite = game.add.sprite(x, this.y + 2, ATLAS, 'fx/spike/0').setOrigin(0.5, 1).setDepth(DEPTH.fx).setVisible(false);
    let time: number = -FEEL.spikeMs;
    game.combat.hazards.list.push({ sprite, extra: mark, tick: (dt) => {
      const waiting = time < 0;
      time += dt;
      mark.setAlpha(Math.floor(time / 70) % 2 ? 0.4 : 1);
      if (time < 0) return true;
      if (waiting) {
        sprite.setVisible(true).play('fx/spike');
        audio.sfx('rubble');
      }
      game.combat.hazards.strike({ x: x - SPIKE.halfPx, y: this.y - SPIKE.high, w: SPIKE.halfPx * 2, h: SPIKE.high }, x);
      return time < SPIKE.ms;
    } });
  }

  private gape(ms: number, pose = 'basalto/dizzy'): void {
    this.open = true;
    this.touchDamage = 0;
    this.body.setVelocityX(0);
    this.perform(() => {
      this.body.setVelocityX(0);
      if (this.time <= 0) this.stride();
    }, ms, pose);
  }

  resume(): void {
    this.drop = FALL_MS;
    this.stride();
  }

  override shock(): void {
    this.flash(120);
  }

  /** La piel aguanta: de frente y en guardia, solo entra un golpe pesado. */
  override takeHit(hit: Hit): HitResult {
    const front = (hit.x - this.x) * this.facing > 0;
    if (!this.open && front && !hit.heavy && !hit.rubble) return 'blocked';
    const result = super.takeHit({ ...hit, damage: Math.min(hit.damage, 11) * (this.open ? 1.2 : 0.6) });
    const cut = CUTS[this.phase - 1];
    if (this.hp > 0 && cut !== undefined && this.vigor <= cut) {
      this.phase = (this.phase + 1) as Phase;
      this.turn = 0;
      this.perform(() => this.body.setVelocityX(0), Infinity, 'basalto/idle');
      this.onCut?.(this.phase);
    }
    return result;
  }
}
