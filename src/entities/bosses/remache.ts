/**
 * Remache. Escupe remaches que se quedan encima, corta los tirantes del techo donde está Rook y,
 * cuando se queda con el pico vacío, tiene que agacharse a juntar. Las chapas que corta también caen sobre él.
 */
import { audio } from '../../audio/engine';
import { TILE } from '../../config/display';
import type { GameScene } from '../../scenes/game';
import { dropSlab, rivet } from '../../systems/cargo';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';

const HP = 184;
const WALK = { speed: 62, ms: 760, nearPx: 66 } as const;
const SPRAY = { warnMs: 480, count: 5, everyMs: 95, speed: 285, spread: 0.17, cost: 5 } as const;
const CUT = { warnMs: 640, sparksMs: 380, gapPx: 92, warnSlabMs: 640, hurt: 13, stunMs: 1500, reachPx: 62 } as const;
const SNAP = { warnMs: 380, ms: 420, reachPx: 78 } as const;
const PICK = { speed: 150, ms: 2700, factor: 1.5 } as const;
/** Todo el techo: columnas que caen de punta a punta, y un hueco que se mueve. */
const COLLAPSE = { columns: 7, stepMs: 210, gapPx: 88 } as const;
const AMMO = 15;

export class Remache extends Boss {
  readonly title = 'boss.remache';
  readonly marks = [0.5];
  onHalf?: () => void;
  private half = false;
  private turn = 0;
  private ammo = AMMO;
  private picking = false;

  constructor(game: GameScene, x: number, floor: number, private readonly ceiling: number, private readonly piles: readonly number[]) {
    super(game, x, floor, 'remache/idle/0', { w: 48, h: 76, feet: 104 }, HP);
    this.element = 'rivet';
    this.loop('remache/idle');
  }

  begin(): void {
    this.walk();
  }

  // ------------------------------------------------------------ turnos

  private walk(): void {
    this.picking = false;
    this.perform(() => {
      const dx = this.game.player.x - this.x;
      this.face(dx);
      this.body.setVelocityX(Math.abs(dx) > WALK.nearPx ? this.facing * WALK.speed : 0);
      if (this.time > 0) return;
      this.body.setVelocityX(0);
      if (Math.abs(dx) < WALK.nearPx + 14) return this.snap();
      if (this.ammo < SPRAY.cost) return this.fetch();
      const turn = this.turn++;
      if (this.half && turn % 5 === 4) return this.collapse();
      if (turn % 2) this.cut();
      else this.spray();
    }, this.half ? WALK.ms * 0.62 : WALK.ms, 'remache/walk');
  }

  private spray(): void {
    let left: number = SPRAY.count + (this.half ? 2 : 0);
    this.ammo -= SPRAY.cost;
    audio.sfx('grip');
    this.perform(() => {
      this.face(this.game.player.x - this.x);
      if (this.time > 0) return;
      if (left-- <= 0) return this.walk();
      const { player } = this.game;
      const [x, y] = [this.x + this.facing * 46, this.y - 74];
      const aim = Math.atan2(player.y - 20 - y, player.x - x) + (left % 3 - 1) * SPRAY.spread;
      rivet(this.game, x, y, Math.cos(aim) * SPRAY.speed, Math.sin(aim) * SPRAY.speed);
      audio.sfx('shoot');
      this.loop('remache/spit');
      this.time = SPRAY.everyMs;
    }, SPRAY.warnMs, 'remache/warn');
  }

  /** Corta el tirante que está sobre Rook. Si Remache quedó cerca, le toca a él. */
  private cut(): void {
    audio.sfx('zap');
    this.perform(() => {
      if (this.time > 0) return;
      const { player } = this.game;
      const spots = this.half ? [0, -CUT.gapPx, CUT.gapPx] : [0];
      spots.forEach((dx, i) => this.game.time.delayedCall(i * 170, () => this.active && this.hp > 0 && this.slab(player.x + dx)));
      this.perform(() => {
        if (this.time <= 0) this.walk();
      }, CUT.sparksMs + CUT.warnSlabMs, 'remache/cut');
    }, CUT.warnMs, 'remache/cut');
  }

  private slab(x: number): void {
    const at = Math.max(3 * TILE, Math.min(37 * TILE, x));
    dropSlab(this.game, { x: at, top: this.ceiling, warnMs: CUT.warnSlabMs, onLand: (lx) => this.squash(lx) });
  }

  /** Le cayó encima lo que él mismo soldó. */
  private squash(x: number): void {
    if (this.hp <= 0 || Math.abs(x - this.x) > CUT.reachPx) return;
    super.takeHit({ damage: CUT.hurt, x, y: this.y - 60, kind: 'shot' });
    this.game.fx.boom(this.x, this.y - 70, 1);
    if (this.hp <= 0) return;
    this.body.setVelocityX(0);
    this.picking = true;
    this.perform(() => {
      if (this.time <= 0) this.walk();
    }, CUT.stunMs, 'remache/tired');
    this.check();
  }

  /** De cerca, un picotazo con media caja de herramientas adentro. */
  private snap(): void {
    this.perform(() => {
      if (this.time > 0) return;
      this.game.combat.hazards.strike({ x: this.facing > 0 ? this.x : this.x - SNAP.reachPx, y: this.y - 82, w: SNAP.reachPx, h: 82 }, this.x);
      this.game.fx.shake(4, 120);
      audio.sfx('slashHeavy');
      this.perform(() => {
        if (this.time <= 0) this.walk();
      }, SNAP.ms, 'remache/pick');
    }, SNAP.warnMs, 'remache/warn');
  }

  /** Pico vacío: corre al montón más lejano de Rook y junta. */
  private fetch(): void {
    const goal = [...this.piles].sort((a, b) => Math.abs(b * TILE - this.game.player.x) - Math.abs(a * TILE - this.game.player.x))[0] ?? 20;
    this.perform(() => {
      const gap = goal * TILE - this.x;
      this.face(gap);
      this.body.setVelocityX(Math.abs(gap) > 8 ? this.facing * PICK.speed : 0);
      if (Math.abs(gap) > 8 && this.time > 0) return;
      this.body.setVelocityX(0);
      this.picking = true;
      this.perform(() => {
        if (Math.random() < 0.08) audio.sfx('clank');
        if (this.time > 0) return;
        this.ammo = AMMO;
        this.walk();
      }, this.half ? PICK.ms * 0.8 : PICK.ms, 'remache/pick');
    }, 4200, 'remache/walk');
  }

  /** Suelta el techo entero, de un lado al otro. Queda un hueco, y hay que correr hacia él. */
  private collapse(): void {
    const fromLeft = this.game.player.x > 20 * TILE;
    const safe = Math.floor(Math.random() * 3) + 2;
    if (this.game.once('C9-remache-fall')) void this.game.ui.bark('C9-remache-fall');
    this.perform(() => {
      if (this.time > 0) return;
      for (let i = 0; i < COLLAPSE.columns; i++) {
        if (i === safe) continue;
        const column = fromLeft ? i : COLLAPSE.columns - 1 - i;
        this.game.time.delayedCall(i * COLLAPSE.stepMs, () => this.active && this.hp > 0 && this.slab(3 * TILE + column * COLLAPSE.gapPx));
      }
      this.perform(() => {
        if (this.time <= 0) this.walk();
      }, COLLAPSE.columns * COLLAPSE.stepMs + CUT.warnSlabMs, 'remache/cut');
    }, CUT.warnMs, 'remache/warn');
  }

  // ------------------------------------------------------------- golpes

  override takeHit(hit: Hit): HitResult {
    const result = super.takeHit(this.picking ? { ...hit, damage: hit.damage * PICK.factor } : hit);
    this.check();
    return result;
  }

  private check(): void {
    if (this.half || this.vigor > 0.5 || this.hp <= 0) return;
    this.half = true;
    this.onHalf?.();
  }

  /** Sigue después de la conversación de mitad de pelea. */
  resume(): void {
    this.ammo = AMMO;
    this.turn = 4;
    this.walk();
  }
}
