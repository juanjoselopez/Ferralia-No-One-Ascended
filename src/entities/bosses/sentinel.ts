/**
 * Centinela de Ración: una ventanilla que todavía atiende. Maneja las farolas, y con ellas el suelo.
 * En el agua es ligera; en seco pesa lo que pesa, y casi no se mueve. La pelea es por quién decide dónde hay piso.
 */
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import type { GameScene } from '../../scenes/game';
import { bead } from '../../systems/beads';
import type { Globe } from '../../systems/globe';
import { Wave } from '../../systems/sirens';
import { approach } from '../actor';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';

const HP = 196;
const SWIM = { speed: 92, ms: 1500, abovePx: 14 } as const;
const PLOD = { speed: 20, ms: 1700 } as const;
const STAMP = { warnMs: 560, ms: 300, lunge: 250, px: 76 } as const;
const SWITCH = { warnMs: 980, restMs: 420, everyMs: 5200 } as const;
const TICKETS = { count: 5, spread: 0.24, speed: 168, warnMs: 480 } as const;
/** Se queda sin agua de golpe: cae sentada. */
const FALL = { ms: 1900, factor: 1.6 } as const;

export class Sentinel extends Boss {
  readonly title = 'boss.sentinel';
  readonly marks = [0.5];
  private turn = 0;
  private dark: number = SWITCH.everyMs;
  private fallen = false;
  private wasWet = false;
  private half = false;
  private waves: Wave[] = [];
  private readonly rings;

  constructor(game: GameScene, x: number, floor: number) {
    super(game, x, floor, 'sentinel/idle/0', { w: 62, h: 82, feet: 107 }, HP);
    this.loop('sentinel/idle');
    this.rings = game.add.graphics().setDepth(DEPTH.front);
    this.once('destroy', () => this.rings.destroy());
  }

  private get lamps(): readonly Globe[] {
    return this.game.deep?.globes ?? [];
  }

  private get wet(): boolean {
    return this.game.deep?.wet(this.x, this.y - 40) ?? false;
  }

  begin(): void {
    this.roam();
  }

  override tick(dt: number): void {
    super.tick(dt);
    this.rings.clear();
    if (!this.active || this.hp <= 0) return;
    this.waves = this.waves.filter((wave) => wave.tick(dt, this.rings));
    if (this.game.player.frozen) return;
    this.dark -= dt;
    const { wet } = this;
    this.body.setAllowGravity(!wet);
    if (this.wasWet && !wet && !this.fallen) this.drop();
    this.wasWet = wet;
  }

  /** Alguien le encendió la luz encima. */
  private drop(): void {
    this.fallen = true;
    this.touchDamage = 0;
    this.body.setVelocityX(0);
    audio.sfx('splash');
    this.game.fx.bubbles(this.x, this.y - 40, 12);
    this.perform(() => {
      this.body.setVelocityX(0);
      if (this.time > 0) return;
      this.fallen = false;
      this.touchDamage = 1;
      this.roam();
    }, FALL.ms, 'sentinel/stun');
  }

  private roam(): void {
    this.setAngle(0);
    this.perform((dt) => {
      const { player } = this.game;
      const dx = player.x - this.x;
      this.face(dx);
      if (this.wet) {
        this.loop('sentinel/swim');
        const goal = Math.min(player.y + SWIM.abovePx, 19 * TILE);
        const step = (420 * dt) / 1000;
        this.body.setVelocity(approach(this.body.velocity.x, Math.abs(dx) > 40 ? Math.sign(dx) * SWIM.speed : 0, step), approach(this.body.velocity.y, Math.max(-SWIM.speed, Math.min(SWIM.speed, (goal - this.y) * 2)), step));
      } else {
        this.loop('sentinel/walk');
        this.body.setVelocityX(Math.abs(dx) > 40 ? Math.sign(dx) * PLOD.speed : 0);
      }
      if (this.time > 0) return;
      this.next(Math.abs(dx));
    }, this.wet ? SWIM.ms * (this.half ? 0.7 : 1) : PLOD.ms);
  }

  private next(far: number): void {
    this.body.setVelocity(0, 0);
    // Con todas prendidas no aguanta mucho: va a la palanca.
    if (this.dark <= 0 && this.lamps.some(({ on }) => on)) return this.pull();
    if (far < STAMP.px + 30 || this.turn++ % 3 === 0) return this.stamp();
    this.call();
  }

  /** Baja la palanca general. El aviso es largo: hay tiempo de pegarle o de elegir dónde quedar. */
  private pull(): void {
    audio.sfx('warn');
    this.perform(() => {
      if (this.time > 0) return;
      this.dark = SWITCH.everyMs * (this.half ? 0.75 : 1);
      audio.sfx('clank');
      this.lamps.forEach((lamp) => lamp.set(false));
      this.perform(() => this.time <= 0 && this.roam(), SWITCH.restMs, 'sentinel/switch');
    }, SWITCH.warnMs, 'sentinel/switch');
  }

  /** El sello de ración, de arriba abajo. En el agua el golpe hace onda. */
  private stamp(): void {
    audio.sfx('warn');
    this.perform(() => {
      if (this.time > 0) return;
      const { wet } = this;
      const { player } = this.game;
      this.body.setVelocity(wet ? Math.sign(player.x - this.x) * STAMP.lunge : 0, wet ? 90 : 0);
      audio.sfx('stamp');
      if (wet) this.waves.push(new Wave(this.game, this.x + this.facing * 50, this.y - 14, this.half ? 210 : 150, 260));
      else this.game.fx.shake(5, 180);
      this.perform(() => {
        this.game.combat.hazards.strike({ x: this.facing > 0 ? this.x + 10 : this.x - STAMP.px, y: this.y - 40, w: STAMP.px - 10, h: 40 }, this.x);
        if (this.time <= 0) this.roam();
      }, STAMP.ms, 'sentinel/slam');
    }, STAMP.warnMs, 'sentinel/raise');
  }

  /** Reparte números. Nadie los pidió. */
  private call(): void {
    this.perform(() => {
      if (this.time > 0) return;
      const { player } = this.game;
      const base = Math.atan2(player.y - 22 - (this.y - 34), player.x - this.x);
      const count = TICKETS.count + (this.half ? 2 : 0);
      for (let i = 0; i < count; i++) {
        const angle = base + (i - (count - 1) / 2) * TICKETS.spread;
        bead(this.game, this.x + this.facing * 16, this.y - 34, Math.cos(angle) * TICKETS.speed, Math.sin(angle) * TICKETS.speed, { frame: 'fx/sheet/0', lastMs: 3200, radius: 6 });
      }
      audio.sfx('paper');
      this.roam();
    }, TICKETS.warnMs, 'sentinel/idle');
  }

  override takeHit(hit: Hit): HitResult {
    const result = super.takeHit(this.fallen ? { ...hit, damage: hit.damage * FALL.factor } : hit);
    if (!this.half && this.vigor <= 0.5) {
      this.half = true;
      this.dark = 0;
    }
    return result;
  }
}
