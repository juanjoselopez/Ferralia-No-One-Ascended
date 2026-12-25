/**
 * Hackett, supervisor de corte. Pelea sobre plataformas colgadas y corta la que pisa Rook.
 * De frente se cubre con el hacha; cuando se le clava, queda indefenso.
 */
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { ATLAS } from '../../core/assets';
import type { GameScene } from '../../scenes/game';
import { around } from '../../systems/hazards';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';

const HP = 104;
const WALK = 96;
const CHOP = { nearPx: 62, warnMs: 520, stuckMs: 1300, reachPx: 66 } as const;
const AXE = { warnMs: 480, flyMs: 1250, reachPx: 250 } as const;
const SWING = { warnMs: 640, ms: 1050, topRow: 3, height: 118 } as const;
const BONUS = 1.5;

/** Lo que la pelea necesita de la sala: plataformas que se pueden cortar. */
export interface Decks {
  /** Al terminar la pelea, todo vuelve a su lugar. */
  restore(): void;
  /** Corta la que está bajo esa columna de px. Devuelve false si ahí no hay ninguna colgada. */
  cut(x: number): boolean;
  /** Se puede pisar. */
  firm(x: number): boolean;
}

export class Hackett extends Boss {
  readonly title = 'boss.hackett';
  readonly marks = [0.5];
  private readonly floor: number;
  private readonly rope: Phaser.GameObjects.Graphics;
  private turn = 0;
  private stuck = false;
  private guarding = false;

  constructor(game: GameScene, x: number, y: number, private readonly decks: Decks) {
    super(game, x, y, 'hackett/idle/0', { w: 26, h: 50, feet: 76 }, HP);
    this.floor = y;
    this.body.setAllowGravity(false);
    this.rope = game.add.graphics().setDepth(DEPTH.enemy - 1);
    this.once('destroy', () => this.rope.destroy());
    this.loop('hackett/idle');
  }

  private get angry(): boolean {
    return this.vigor <= 0.5;
  }

  begin(): void {
    this.stalk();
  }

  private stalk(): void {
    this.guarding = true;
    this.stuck = false;
    this.perform(() => {
      const { player } = this.game;
      const dx = player.x - this.x;
      this.face(dx);
      const ahead = this.x + this.facing * 26;
      const go = Math.abs(dx) > CHOP.nearPx - 10 && this.decks.firm(ahead) && ahead > 2 * TILE && ahead < 38 * TILE;
      this.body.setVelocityX(go ? this.facing * (this.angry ? WALK * 1.25 : WALK) : 0);
      this.loop(go ? 'hackett/run' : 'hackett/idle');
      // Sin piso bajo los pies, se cuelga antes de caer.
      if (!this.decks.firm(this.x)) return this.hang();
      if (Math.abs(dx) < CHOP.nearPx && Math.abs(player.y - this.y) < 60) return this.raise();
      if (this.time > 0) return;
      this.turn++;
      if (this.turn % 3 === 0 || !go) this.hang();
      else this.wind(this.angry ? 2 : 1);
    }, this.angry ? 800 : 1300);
  }

  /** Hachazo de arriba abajo. Sobre una plataforma colgada, también la corta. */
  private raise(): void {
    this.body.setVelocityX(0);
    audio.sfx('warn');
    this.perform(() => {
      if (this.time > 0) return;
      const { game, facing } = this;
      const x = this.x + facing * 44;
      this.guarding = false;
      this.stuck = true;
      audio.sfx('slashHeavy');
      game.fx.shake(6, 200);
      game.fx.puff(x, this.floor - 4, 1.4);
      game.combat.hazards.strike({ x: facing > 0 ? this.x : this.x - CHOP.reachPx, y: this.y - 62, w: CHOP.reachPx, h: 62 }, this.x);
      this.perform(() => {
        this.body.setVelocityX(0);
        if (this.time > 0) return;
        this.stuck = false;
        this.decks.cut(x);
        this.hang();
      }, this.angry ? CHOP.stuckMs * 0.8 : CHOP.stuckMs, 'hackett/stuck');
    }, this.angry ? CHOP.warnMs * 0.82 : CHOP.warnMs, 'hackett/raise');
  }

  private wind(axes: number): void {
    this.body.setVelocityX(0);
    this.face(this.towardsPlayer());
    audio.sfx('warn');
    this.perform(() => {
      if (this.time > 0) return;
      this.hurl(-24);
      if (axes > 1) this.game.time.delayedCall(330, () => this.active && this.hurl(-54));
      this.guarding = false;
      this.perform(() => this.time <= 0 && this.stalk(), AXE.flyMs + (axes - 1) * 330, 'hackett/empty');
    }, AXE.warnMs, 'hackett/wind');
  }

  /** El hacha cruza la sala y vuelve a la mano: hay que saltarla dos veces. */
  private hurl(height: number): void {
    const { game, facing } = this;
    const [x0, y0] = [this.x + facing * 20, this.y + height];
    const sprite = game.add.sprite(x0, y0, ATLAS, 'fx/axe/0').setDepth(DEPTH.fx).play('fx/axe').setScale(1.3).setFlipX(facing < 0);
    audio.sfx('slash');
    let time = 0;
    game.combat.hazards.list.push({ sprite, tick: (dt) => {
      time += dt;
      const k = time / AXE.flyMs;
      sprite.x = x0 + facing * Math.sin(k * Math.PI) * AXE.reachPx;
      game.combat.hazards.strike(around(sprite.x, sprite.y, 11), sprite.x - facing * 20);
      return k < 1 && this.active;
    } });
  }

  /** Se engancha del techo y cruza la arena en péndulo. A media vida corta el piso de Rook al pasar. */
  private hang(): void {
    const { game } = this;
    const { player } = game;
    const goal = this.landing(player.x);
    const from = this.x;
    const pivot = { x: (from + goal) / 2, y: SWING.topRow * TILE };
    this.guarding = false;
    this.body.setVelocityX(0);
    this.face(goal - from);
    audio.sfx('grip');
    const line = () => this.rope.clear().lineStyle(3, 0x1a1228).lineBetween(this.x, this.y - 52, pivot.x, pivot.y).lineStyle(1, 0xf2d7b0).lineBetween(this.x, this.y - 52, pivot.x, pivot.y);
    this.perform(() => {
      line();
      if (this.time > 0) return;
      let severed = !this.angry;
      audio.sfx('dash');
      this.perform(() => {
        const k = 1 - Math.max(0, this.time) / SWING.ms;
        const swing = (1 - Math.cos(k * Math.PI)) / 2;
        // Baja en la mitad del recorrido y sube en las puntas.
        this.setPosition(from + (goal - from) * swing, this.floor - Math.abs(Math.cos(k * Math.PI)) * Math.sin(k * Math.PI) * SWING.height);
        line();
        game.combat.hazards.strike({ x: this.x - 22, y: this.y - 48, w: 44, h: 46 }, this.x);
        if (!severed && Math.abs(this.x - player.x) < 40) {
          severed = true;
          this.decks.cut(player.x);
        }
        if (this.time > 0) return;
        this.rope.clear();
        this.setPosition(goal, this.floor);
        this.perform(() => this.time <= 0 && this.stalk(), this.angry ? 420 : 700, 'hackett/tired');
      }, SWING.ms, 'hackett/swing');
    }, SWING.warnMs, 'hackett/swing');
  }

  /** Cae siempre donde hay piso, del otro lado de Rook. */
  private landing(playerX: number): number {
    const far = playerX > this.x ? playerX + 120 : playerX - 120;
    const spots = [far, 3.4 * TILE, 36.6 * TILE, 20 * TILE].map((x) => Math.max(3.4 * TILE, Math.min(36.6 * TILE, x)));
    return spots.find((x) => this.decks.firm(x) && Math.abs(x - this.x) > 90) ?? (this.x > 20 * TILE ? 3.4 * TILE : 36.6 * TILE);
  }

  override shock(): void {
    this.flash(120);
  }

  override takeHit(hit: Hit): HitResult {
    const front = Math.sign(hit.x - this.x) === this.facing;
    if (this.guarding && front && !hit.heavy && !hit.charged && hit.kind !== 'dive') return 'blocked';
    return super.takeHit(this.stuck ? { ...hit, damage: Math.round(hit.damage * BONUS) } : hit);
  }
}
