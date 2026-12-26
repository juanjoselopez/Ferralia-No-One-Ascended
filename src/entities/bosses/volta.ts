/**
 * Volta. No para nunca, y cambia de signo a cada rato. Las bobinas de los costados son un imán cada una:
 * si embiste contra la del signo contrario, se queda pegada.
 */
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import type { Pole } from '../../core/types';
import type { GameScene } from '../../scenes/game';
import { other, POLE_TINT } from '../../systems/polarity';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';
import { orb } from '../enemies/current';

const HP = 178;
const HOVER = { ms: 760, y: 11.4, swayPx: 46, speed: 260 } as const;
const DASH = { warnMs: 470, speed: 520, backMs: 520 } as const;
/** Dónde están las bobinas y el signo de cada una. */
export const COILS: readonly { x: number; pole: Pole }[] = [{ x: 2.6, pole: 'plus' }, { x: 37.4, pole: 'minus' }];
const STUCK = { ms: 2700, bonus: 1.6 } as const;
const BURST = { warnMs: 420, orbs: 7, speed: 150, restMs: 620 } as const;
const NEEDLE = { warnMs: 380, speed: 470, everyMs: 300, times: 3 } as const;
/** En la segunda mitad contagia a Rook: con el mismo signo lo empuja, con el contrario lo atrae. */
const FIELD = { reachPx: 190, push: 105 } as const;

export class Volta extends Boss {
  readonly title = 'boss.volta';
  readonly marks = [0.5];
  onHalf?: () => void;
  private half = false;
  private turn = 0;
  private pole: Pole = 'plus';
  private stuck = false;
  private sway = 0;
  private readonly aura: Phaser.GameObjects.Graphics;

  constructor(game: GameScene, x: number, private readonly floor: number) {
    super(game, x, HOVER.y * TILE, 'volta/hover/0', { w: 26, h: 34, feet: 50 }, HP);
    this.element = 'shock';
    this.body.setAllowGravity(false);
    this.aura = game.add.graphics().setDepth(DEPTH.enemy - 1);
    this.once('destroy', () => this.aura.destroy());
    this.loop('volta/hover');
  }

  begin(): void {
    this.hover();
  }

  private get pace(): number {
    return 0.62 + this.vigor * 0.38;
  }

  override tick(dt: number): void {
    this.sway += dt;
    this.paint();
    if (this.half && !this.stuck && !this.game.player.frozen && this.hp > 0) this.field();
    super.tick(dt);
    if (this.game.player.frozen || this.hp <= 0) this.body.setVelocity(0, 0);
  }

  /** Su signo se ve de lejos: es la mitad de la pelea. */
  private paint(): void {
    const g = this.aura.clear();
    if (this.hp <= 0) return;
    const [x, y] = [this.x, this.y - 18];
    g.lineStyle(2, POLE_TINT[this.pole], 0.85).strokeCircle(x, y, 28 + Math.sin(this.sway / 60) * 2);
    g.fillStyle(POLE_TINT[this.pole], 0.16).fillCircle(x, y, 28);
    g.fillStyle(0xffffff).fillRect(x - 5, y - 40, 11, 3);
    if (this.pole === 'plus') g.fillRect(x - 1, y - 44, 3, 11);
  }

  private field(): void {
    const { player, polarity } = this.game;
    if (!polarity?.sign) return;
    const dx = player.x - this.x;
    const far = Math.hypot(dx, player.y - this.y);
    if (far > FIELD.reachPx || player.dashing) return;
    player.wind += Math.sign(dx) * (polarity.sign === this.pole ? 1 : -1) * FIELD.push * (1 - far / FIELD.reachPx);
  }

  // ------------------------------------------------------------ turnos

  private hover(): void {
    this.touchDamage = 1;
    this.stuck = false;
    this.perform(() => {
      const { player } = this.game;
      this.face(player.x - this.x);
      const goal = { x: player.x - this.facing * 150 + Math.sin(this.sway / 190) * HOVER.swayPx, y: HOVER.y * TILE + Math.sin(this.sway / 130) * 16 };
      const x = Math.max(6 * TILE, Math.min(34 * TILE, goal.x));
      this.body.setVelocity((x - this.x) * 3.4, (goal.y - this.y) * 4);
      if (this.time > 0) return;
      const turn = this.turn++;
      if (turn % 4 === 1) return this.burst();
      if (turn % 4 === 3) return this.needles(NEEDLE.times);
      this.dash();
    }, HOVER.ms * this.pace, 'volta/hover');
  }

  /** Cruza la sala a la altura de Rook hasta chocar con una bobina. */
  private dash(): void {
    const { player } = this.game;
    this.pole = other(this.pole);
    audio.sfx('polar');
    if (this.half) this.game.polarity?.set(this.turn % 2 ? this.pole : other(this.pole));
    const y = Math.min(this.floor - 8, player.y - 4);
    this.perform(() => {
      this.face(player.x - this.x);
      this.body.setVelocity(-this.facing * 30, (y - this.y) * 7);
      if (this.time > 0) return;
      audio.sfx('dash');
      const { facing } = this;
      const coil = COILS[facing > 0 ? 1 : 0];
      this.perform(() => {
        this.body.setVelocity(facing * DASH.speed, 0);
        this.game.fx.ghost(this);
        if (!coil || (this.x - coil.x * TILE) * facing < -14) return;
        if (coil.pole !== this.pole) return this.stick(coil.x * TILE);
        // Mismo signo: rebota y sigue.
        this.game.volts.zap(coil.x * TILE, y - 60, this.x, this.y);
        this.game.fx.shake(3, 110);
        audio.sfx('clank');
        this.body.setVelocity(-facing * 260, -160);
        this.perform(() => {
          if (this.time <= 0) this.hover();
        }, DASH.backMs * this.pace, 'volta/hover');
      }, 1400, 'volta/dash');
    }, DASH.warnMs * this.pace, 'volta/warn');
  }

  private stick(x: number): void {
    this.stuck = true;
    this.touchDamage = 0;
    this.body.setVelocity(0, 0);
    this.setPosition(x - this.facing * 12, this.y);
    this.game.fx.shake(6, 220);
    this.game.volts.zap(x, this.y - 70, this.x, this.y - 10, 1.8, 420);
    audio.sfx('quake');
    if (this.game.once('C8-volta-stuck')) this.game.ui.hint('hint.voltastuck', 5000);
    this.perform(() => {
      this.body.setVelocity(0, Math.max(0, Math.min(90, (this.floor - 2 - this.y) * 4)));
      if (this.time <= 0) this.hover();
    }, STUCK.ms, 'volta/stun');
  }

  private burst(): void {
    this.perform(() => {
      this.body.setVelocity(0, Math.sin(this.sway / 40) * 60);
      if (this.time > 0) return;
      const { player } = this.game;
      const aim = Math.atan2(player.y - 22 - this.y + 18, player.x - this.x);
      const count = BURST.orbs + (this.half ? 2 : 0);
      for (let i = 0; i < count; i++) {
        const angle = aim + ((i - (count - 1) / 2) / count) * 2.5;
        orb(this.game, this.x, this.y - 18, Math.cos(angle) * BURST.speed, Math.sin(angle) * BURST.speed);
      }
      audio.sfx('zap');
      this.perform(() => {
        this.body.setVelocity(0, 0);
        if (this.time <= 0) this.hover();
      }, BURST.restMs * this.pace, 'volta/zap');
    }, BURST.warnMs * this.pace, 'volta/warn');
  }

  /** Baja en picada, sube y vuelve a bajar. */
  private needles(left: number): void {
    if (left <= 0) return this.hover();
    const { player } = this.game;
    const x = Math.max(5 * TILE, Math.min(35 * TILE, player.x + player.body.velocity.x * 0.25));
    this.perform(() => {
      this.face(player.x - this.x);
      this.body.setVelocity((x - this.x) * 7, (HOVER.y * TILE - 22 - this.y) * 6);
      if (this.time > 0) return;
      audio.sfx('dash');
      this.perform(() => {
        this.body.setVelocity(0, NEEDLE.speed);
        this.game.fx.ghost(this);
        if (this.y < this.floor - 8) return;
        this.setPosition(this.x, this.floor - 8);
        this.game.fx.puff(this.x, this.floor - 4, 1.2);
        this.game.fx.shake(3, 100);
        audio.sfx('hit');
        for (const side of [-1, 1] as const) if (this.half) this.game.combat.hazards.wave(this.x + side * 16, this.floor, side);
        this.perform(() => {
          this.body.setVelocity(0, -240);
          if (this.time <= 0) this.needles(left - 1);
        }, NEEDLE.everyMs * this.pace, 'volta/hover');
      }, 900, 'volta/dash');
    }, NEEDLE.warnMs * this.pace, 'volta/warn');
  }

  // ------------------------------------------------------------- golpes

  override takeHit(hit: Hit): HitResult {
    const before = this.hp;
    const result = super.takeHit(this.stuck ? { ...hit, damage: hit.damage * STUCK.bonus } : hit);
    if (!this.half && before > 0 && this.hp > 0 && this.vigor <= 0.5) {
      this.half = true;
      this.onHalf?.();
    }
    return result;
  }

  resume(): void {
    this.hover();
  }
}
