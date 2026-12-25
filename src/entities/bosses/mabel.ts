/**
 * Mabel Crudo, supervisora. Pelea con el reglamento en la mano: anuncia una regla y castiga a quien la rompe.
 * Su coraza solo queda abierta cuando es ella quien no la cumple.
 */
import type { Element } from '../../config/ailments';
import { audio } from '../../audio/engine';
import { TILE } from '../../config/display';
import type { GameScene } from '../../scenes/game';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';

/** Prohibido correr (Impulso), saltar o disparar. */
export type Rule = 'run' | 'jump' | 'shoot';
const RULES: readonly Rule[] = ['run', 'shoot', 'jump'];

const HP = 86;
const CALL_MS = 1500;
/** Tiempo para enterarse de la regla antes de que castigue. */
const GRACE_MS = 700;
const FINE = { restMs: 1700, jets: [420, 700, 980] } as const;
const ROLL = { warnMs: 620, speed: 300, bounces: 2, skidPx: 104 } as const;
const LEAP = { warnMs: 620, ms: 760, height: 120, times: 2 } as const;
const STEAM = { warnMs: 560, everyMs: 430, shots: 4, speed: 215 } as const;
const OPEN = { ms: 2700, bonus: 1.25, angry: 0.9 } as const;

export class Mabel extends Boss {
  readonly title = 'boss.mabel';
  override element: Element | undefined = 'fire';
  readonly marks = [0.5];
  onHalf?: () => void;
  /** Cambió la regla del tablero. */
  onRules?: (rules: readonly Rule[]) => void;
  rules: readonly Rule[] = [];
  /** Se quedó sin coraza. */
  open = false;
  private grace = 0;
  private fine = 0;
  private turn = 0;
  private half = false;
  private readonly floor: number;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'mabel/idle/0', { w: 28, h: 44, feet: 64 }, HP);
    this.floor = y;
    this.body.setAllowGravity(false);
    this.loop('mabel/idle');
  }

  begin(): void {
    this.announce();
  }

  private announce(): void {
    this.open = false;
    this.touchDamage = 0;
    this.setAngle(0);
    this.body.setVelocity(0, 0);
    this.face(this.towardsPlayer());
    const rule = RULES[this.turn % RULES.length] ?? 'run';
    // Con media vida, nadie puede hacer casi nada.
    const extra = this.half ? RULES[(this.turn + 1) % RULES.length] : undefined;
    this.turn++;
    this.rules = extra ? [rule, extra] : [rule];
    this.onRules?.(this.rules);
    this.grace = GRACE_MS + 500;
    audio.sfx('alarm');
    this.perform(() => {
      if (this.time > 0) return;
      if (rule === 'run') this.roll();
      else if (rule === 'jump') this.leap(LEAP.times);
      else this.steam();
    }, CALL_MS, 'mabel/call');
  }

  override tick(dt: number): void {
    super.tick(dt);
    if (this.game.player.frozen || this.hp <= 0) return;
    this.grace -= dt;
    this.fine -= dt;
    if (this.grace > 0 || this.fine > 0 || this.open) return;
    const { player, combat } = this.game;
    const broke = this.rules.some((rule) => (rule === 'run' ? player.dashing || player.roll.active : rule === 'jump' ? !player.grounded && player.body.velocity.y < -120 : combat.shots.tracers.length > 0));
    if (!broke) return;
    this.fine = FINE.restMs;
    audio.sfx('alarm');
    this.game.ui.toast('ui.fine');
    FINE.jets.forEach((delay, i) => combat.hazards.jet(player.x + (i - 1) * 38 * player.facing, delay, true));
  }

  // --------------------------------------------- «Nadie corre»: ella rueda

  private roll(): void {
    this.face(this.towardsPlayer());
    let bounces = 0;
    this.perform(() => {
      if (this.time > 0) return;
      this.touchDamage = 1;
      audio.sfx('roll');
      this.perform(() => {
        this.body.setVelocityX(this.facing * ROLL.speed);
        // Después del último rebote se le acaba el impulso cerca de Rook, no al otro lado de la sala.
        const spent = bounces >= ROLL.bounces && (Math.abs(this.x - this.game.player.x) < ROLL.skidPx || Math.abs(this.x - this.game.room.widthPx / 2) < TILE);
        if (spent || this.time <= 0) return this.gape();
        const wall = this.facing > 0 ? this.x > this.game.room.widthPx - 2.6 * TILE : this.x < 2.6 * TILE;
        if (!wall) return;
        bounces++;
        audio.sfx('boom');
        this.game.fx.shake(5, 180);
        this.face(-this.facing);
      }, 5200, 'mabel/ball');
    }, ROLL.warnMs, 'mabel/shut');
  }

  // ---------------------------------------------- «Nadie salta»: ella salta

  private leap(left: number): void {
    this.perform(() => {
      if (this.time > 0) return;
      const from = this.x;
      const goal = Math.max(3 * TILE, Math.min(37 * TILE, this.game.player.x));
      this.face(goal - from);
      this.touchDamage = 1;
      audio.sfx('jump');
      this.perform(() => {
        const k = 1 - Math.max(0, this.time) / LEAP.ms;
        this.setPosition(from + (goal - from) * k, this.floor - Math.sin(k * Math.PI) * LEAP.height);
        if (this.time > 0) return;
        this.setPosition(goal, this.floor);
        audio.sfx('boom');
        this.game.fx.shake(6, 200);
        this.game.fx.puff(this.x, this.floor - 4, 1.6);
        for (const side of [-1, 1]) this.game.combat.hazards.spit(this.x + side * 16, this.floor - 8, side * 170, 0);
        this.touchDamage = 0;
        if (left > 1) this.leap(left - 1);
        else this.gape();
      }, LEAP.ms, 'mabel/leap');
    }, left === LEAP.times ? LEAP.warnMs : 300, 'mabel/shut');
  }

  // ------------------------------------------- «Nadie dispara»: ella dispara

  private steam(): void {
    this.perform(() => {
      this.face(this.towardsPlayer());
      if (this.time > 0) return;
      let shots = 0;
      this.perform(() => {
        const due = STEAM.shots * STEAM.everyMs - this.time;
        this.face(this.towardsPlayer());
        if (due > shots * STEAM.everyMs && shots < STEAM.shots) {
          // Altos y bajos, alternados: unos se saltan y otros pasan por encima.
          const y = this.y - (shots % 2 ? 44 : 12);
          this.game.combat.hazards.spit(this.x + this.facing * 24, y, this.facing * STEAM.speed, 0, true);
          audio.sfx('shoot');
          shots++;
        }
        if (this.time <= 0) this.gape();
      }, STEAM.shots * STEAM.everyMs, 'mabel/shoot');
    }, STEAM.warnMs, 'mabel/aim');
  }

  /** Rompió su propia regla y se queda sin aire, sin puntería o sin equilibrio. */
  private gape(): void {
    this.open = true;
    this.touchDamage = 0;
    this.rules = [];
    this.onRules?.([]);
    this.body.setVelocity(0, 0);
    this.setPosition(this.x, this.floor);
    this.perform(() => this.time <= 0 && this.announce(), this.half ? OPEN.ms * OPEN.angry : OPEN.ms, 'mabel/open');
  }

  resume(): void {
    this.announce();
  }

  override shock(): void {
    this.flash(120);
  }

  override takeHit(hit: Hit): HitResult {
    if (!this.open) return 'blocked';
    const result = super.takeHit({ ...hit, damage: hit.damage * OPEN.bonus });
    if (this.hp > 0 && this.vigor <= 0.5 && !this.half) {
      this.half = true;
      this.rules = [];
      this.onRules?.([]);
      this.perform(() => this.body.setVelocity(0, 0), Infinity, 'mabel/open');
      this.onHalf?.();
    }
    return result;
  }
}
