/**
 * Ossia Flint, directora de Crisol. En la oficina ataca por la espalda; sobre el horno salta de repisa en repisa
 * y lanza fuego en línea; sin agua ya no defiende la fábrica: solo no quiere perder.
 */
import type { Element } from '../../config/ailments';
import * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { TILE } from '../../config/display';
import type { GameScene } from '../../scenes/game';
import { flare, shutter } from '../../systems/furnace';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';
import type { Finisher } from '../ultimate';

const HP = 96;
const STAGES = 3;
/** Repisas de la segunda etapa: centro y fila. También las usa la sala. */
export const PERCHES = [[9.5, 16], [20, 13], [30.5, 16]] as const;
const STAB = { warnMs: 520, ms: 240, speed: 430 } as const;
/** Ataque final: llamaradas al ras, que se saltan, y a la altura de la cabeza, que se esperan en el suelo. Sobre el horno, van a donde esté Rook. */
const POUR = { rows: ['low', 'high', 'low', 'low', 'high', 'low'], everyMs: 720, warnMs: 850, lowPx: 12, highPx: 64, aimed: 4, aimedMs: 820 } as const;

export class Ossia extends Boss {
  readonly title = 'boss.ossia';
  override element: Element | undefined = 'fire';
  readonly marks = [2 / 3, 1 / 3];
  onStage?: (stage: number) => void;
  /** Franja donde puede moverse; la tercera etapa la achica. */
  bounds = { left: 3 * TILE, right: 37 * TILE };
  private stage_: number;
  private readonly floor: number;
  private turn = 0;
  private dodges = 1;
  private perch = 1;
  private thrusts = 0;

  constructor(game: GameScene, x: number, y: number, stage = 1) {
    super(game, x, y, 'ossia/idle/0', { w: 20, h: 40, feet: 62 }, HP);
    this.hp = (HP / STAGES) * (STAGES + 1 - stage);
    this.stage_ = stage;
    this.floor = y;
    this.loop('ossia/idle');
  }

  get stage(): number {
    return this.stage_;
  }

  begin(): void {
    this.next();
  }

  protected override finisher(): Finisher {
    const { game } = this;
    const aimed = this.stage_ === 2;
    const ms = (aimed ? POUR.aimed * POUR.aimedMs : POUR.rows.length * POUR.everyMs) + POUR.warnMs + 500;
    return { name: 'ult.ossia', poses: ['ossia/wind', 'ossia/cast', 'ossia/tired'], ms, cast: (cue) => {
      // Todas del mismo lado: así el ritmo es parejo en cualquier punto de la sala.
      const way = this.facing;
      if (aimed) for (let i = 0; i < POUR.aimed; i++) cue(i * POUR.aimedMs, () => flare(game, game.player.y - 16, way, POUR.warnMs));
      else POUR.rows.forEach((row, i) => cue(i * POUR.everyMs, () => flare(game, this.floor - (row === 'low' ? POUR.lowPx : POUR.highPx), way, POUR.warnMs)));
    } };
  }

  private next(): void {
    this.body.setVelocityX(0);
    if (this.unleash(() => this.next())) return;
    if (this.stage_ === 2) this.settle();
    else this.stalk();
  }

  // ------------------------------------------------- 1 y 3: a ras de suelo

  private get rushed(): boolean {
    return this.stage_ === 3;
  }

  /** Guarda distancia y espera. */
  private stalk(): void {
    this.dodges = 1;
    this.body.setAllowGravity(true);
    this.perform(() => {
      const dx = this.game.player.x - this.x;
      this.face(dx);
      const away = Math.abs(dx) < 90 ? -1 : Math.abs(dx) > 150 ? 1 : 0;
      const blocked = away < 0 && (dx > 0 ? this.x < this.bounds.left + 10 : this.x > this.bounds.right - 10);
      this.body.setVelocityX(blocked ? 0 : away * this.facing * 96);
      this.loop(this.body.velocity.x ? 'ossia/run' : 'ossia/idle');
      if (this.time > 0) return;
      this.turn++;
      this.body.setVelocityX(0);
      if (this.turn % 3 === 0) this.orders();
      else this.slip();
    }, this.rushed ? 520 : 1000);
  }

  /** Aparece a la espalda de Rook. */
  private slip(): void {
    const { player, fx } = this.game;
    fx.ghost(this);
    audio.sfx('dash');
    this.setAlpha(0.25);
    const side = player.x - player.facing * 74;
    const goal = Phaser.Math.Clamp(side, this.bounds.left, this.bounds.right);
    const from = this.x;
    this.perform(() => {
      this.body.reset(from + (goal - from) * Math.min(1, 1 - this.time / 220), this.floor);
      if (Math.random() < 0.5) fx.ghost(this);
      if (this.time > 0) return;
      this.setAlpha(1);
      this.thrusts = this.rushed ? 2 : 1;
      this.aim();
    }, 220, 'ossia/run');
  }

  private aim(): void {
    this.face(this.towardsPlayer());
    audio.sfx('warn');
    this.game.fx.spark(this.x, this.y - 34);
    this.perform(() => this.time <= 0 && this.stab(), this.rushed ? STAB.warnMs * 0.8 : STAB.warnMs, 'ossia/wind');
  }

  private stab(): void {
    const { combat } = this.game;
    const way = this.facing;
    audio.sfx('slash');
    this.perform(() => {
      const out = way > 0 ? this.x > this.bounds.right : this.x < this.bounds.left;
      this.body.setVelocityX(out ? 0 : way * STAB.speed);
      combat.hazards.strike({ x: way > 0 ? this.x : this.x - 44, y: this.y - 34, w: 44, h: 22 }, this.x);
      if (this.time > 0) return;
      this.body.setVelocityX(0);
      this.thrusts--;
      if (this.thrusts > 0) this.aim();
      else this.perform(() => this.time <= 0 && this.next(), this.rushed ? 1000 : 1150, 'ossia/tired');
    }, STAB.ms, 'ossia/stab');
  }

  /** Ordena cerrar compuertas: caen alrededor de Rook. Sin agua, manda fuego a ras de suelo. */
  private orders(): void {
    const { game } = this;
    const { player } = game;
    audio.sfx('warn');
    if (this.rushed) {
      const way = player.x > this.x ? 1 : -1;
      flare(game, this.floor - 12, way, 640);
      flare(game, this.floor - 12, way === 1 ? -1 : 1, 1500);
    } else {
      [0, -5, 5].forEach((offset, i) => {
        const x = player.x + offset * TILE;
        if (x > this.bounds.left - TILE && x < this.bounds.right + TILE) shutter(game, x, this.floor, 700 + i * 260);
      });
    }
    this.perform(() => this.time <= 0 && this.next(), this.rushed ? 2000 : 1900, 'ossia/cast');
  }

  // ----------------------------------------------------- 2: sobre el horno

  private settle(): void {
    this.body.setAllowGravity(false);
    const spots = [0, 1, 2].filter((i) => i !== this.perch);
    const { player } = this.game;
    // Prefiere la repisa donde Rook no está.
    spots.sort((a, b) => Math.abs((PERCHES[b]?.[0] ?? 0) * TILE - player.x) - Math.abs((PERCHES[a]?.[0] ?? 0) * TILE - player.x));
    this.perch = spots[this.turn % 3 === 2 ? 1 : 0] ?? 1;
    const [column, row] = PERCHES[this.perch] ?? PERCHES[1];
    const from = { x: this.x, y: this.y };
    const to = { x: column * TILE, y: row * TILE };
    this.face(to.x - from.x);
    audio.sfx('jump');
    this.perform(() => {
      const k = Math.min(1, 1 - this.time / 560);
      this.body.reset(from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k - Math.sin(k * Math.PI) * 54);
      if (this.time <= 0) this.cast();
    }, 560, 'ossia/jump');
  }

  private cast(): void {
    this.turn++;
    const { game } = this;
    const { player } = game;
    this.face(this.towardsPlayer());
    audio.sfx('warn');
    const way = this.facing;
    flare(game, player.y - 16, way, 720);
    if (this.turn % 2 === 0) flare(game, player.y - 64, way, 1080);
    this.perform(() => this.time <= 0 && this.perform(() => this.time <= 0 && this.next(), 1700, 'ossia/tired'), 1300, 'ossia/cast');
  }

  // --------------------------------------------------------------- golpes

  override shock(): void {
    this.flash(120);
  }

  override takeHit(hit: Hit): HitResult {
    // Al acecho esquiva el primer golpe; después ya no llega a tiempo.
    const watching = ['ossia/idle', 'ossia/afk', 'ossia/run'].includes(this.anims.currentAnim?.key ?? '');
    if (watching && this.dodges > 0 && this.stage_ !== 2) {
      this.dodges--;
      this.game.fx.ghost(this);
      audio.sfx('dash');
      const goal = Phaser.Math.Clamp(this.x + (this.x < hit.x ? -1 : 1) * 60, this.bounds.left, this.bounds.right);
      this.body.reset(goal, this.y);
      return 'ignored';
    }
    const least = (HP / STAGES) * (STAGES - this.stage_);
    const result = super.takeHit({ ...hit, damage: Math.min(hit.damage, this.hp - least) });
    if (this.hp > least || !least) return result;
    this.stage_++;
    this.setAlpha(1);
    this.game.combat.hazards.clear();
    this.body.setVelocity(0, 0);
    this.onStage?.(this.stage_);
    this.perform(() => this.time <= 0 && this.next(), 900, 'ossia/tired');
    return result;
  }
}
