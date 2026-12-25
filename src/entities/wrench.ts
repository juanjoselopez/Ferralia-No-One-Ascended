/**
 * La llave de chatarra y sus golpes. Encadena hasta tres en el suelo, gira en el aire
 * y estoca durante el Impulso, según el nivel alcanzado.
 */
import { audio } from '../audio/engine';
import { COUNTER, RISE, ROOK, GRAIN, NOISE, TEMPER_DAMAGE, WRENCH } from '../config/physics';
import { playlog } from '../core/playlog';
import { state } from '../core/state';
import type { Rect } from '../core/types';
import type { SkillId } from '../data/skills';
import type { GameScene } from '../scenes/game';
import { input } from '../systems/input';
import type { Player } from './player';

type MoveId = keyof typeof WRENCH;

/** Fotograma del cuerpo, estela y zona de golpe, relativa a los pies y mirando a la derecha. */
const LOOK: Record<MoveId, { pose: string; arc: string; dx: number; dy: number; box: Rect }> = {
  first: { pose: 'rook/slash', arc: 'fx/arc', dx: 10, dy: -24, box: { x: -4, y: -46, w: 44, h: 46 } },
  second: { pose: 'rook/slash2', arc: 'fx/arcback', dx: 12, dy: -26, box: { x: -4, y: -52, w: 48, h: 50 } },
  third: { pose: 'rook/slash3', arc: 'fx/archeavy', dx: 14, dy: -26, box: { x: -8, y: -64, w: 60, h: 64 } },
  up: { pose: 'rook/upslash', arc: 'fx/arcup', dx: 0, dy: -34, box: { x: -24, y: -76, w: 48, h: 46 } },
  spin: { pose: 'rook/spin', arc: 'fx/arcspin', dx: 0, dy: -22, box: { x: -36, y: -56, w: 72, h: 66 } },
  rise: { pose: 'rook/rise', arc: 'fx/arcup', dx: 4, dy: -40, box: { x: -16, y: -88, w: 46, h: 78 } },
  hammer: { pose: 'rook/hammer', arc: 'fx/archeavy', dx: 20, dy: -22, box: { x: 0, y: -52, w: 62, h: 60 } },
  thrust: { pose: 'rook/thrust', arc: 'fx/arcthrust', dx: 30, dy: -20, box: { x: 0, y: -34, w: 58, h: 28 } },
};

const CHAIN: readonly { move: MoveId; needs?: SkillId }[] = [{ move: 'first' }, { move: 'second', needs: 'combo2' }, { move: 'third', needs: 'finisher' }];

export class Wrench {
  private move: MoveId = 'first';
  private left = 0;
  /** Tiempo para seguir la cadena después de un golpe. */
  private window = 0;
  private link = 0;
  private buffered = false;
  private swing = 0;
  private quaked = false;

  constructor(private readonly game: GameScene, private readonly rook: Player) {}

  get busy(): boolean {
    return this.left > 0;
  }

  /** El golpe acaba de empezar: momento del Contragolpe. */
  get fresh(): boolean {
    return this.busy && WRENCH[this.move].ms - this.left < COUNTER.windowMs;
  }

  get pose(): string {
    return LOOK[this.move].pose;
  }

  get thrusting(): boolean {
    return this.busy && this.move === 'thrust';
  }

  cancel(): void {
    this.left = 0;
    this.window = 0;
    this.buffered = false;
  }

  countDown(dt: number): void {
    this.left -= dt;
    this.window -= dt;
  }

  /** Durante el Impulso solo existe la estocada. */
  tickDash(): boolean {
    if (!this.thrusting && input.pressed('attack') && state.skill('thrust')) {
      this.begin('thrust');
      return true;
    }
    this.strike();
    return false;
  }

  tick(): void {
    if (input.pressed('attack')) {
      if (this.busy) this.buffered = true;
      else this.begin(this.choose());
    } else if (this.buffered && !this.busy) {
      this.buffered = false;
      this.begin(this.choose());
    }
    // Alzada: tras el golpe hacia arriba, mantener el botón.
    if (this.move === 'up' && this.link === 0 && this.left > 0 && this.left < 60 && input.down('attack') && input.down('up') && this.rook.grounded && state.can('rise')) this.begin('rise');
    this.strike();
  }

  private choose(): MoveId {
    if (input.down('up')) return 'up';
    if (input.down('down') && this.rook.grounded && state.can('hammer')) return 'hammer';
    if (!this.rook.grounded && state.skill('spin')) return 'spin';
    const link = this.window > 0 ? CHAIN[this.link] : undefined;
    if (link && (!link.needs || state.skill(link.needs))) return link.move;
    this.link = 0;
    return 'first';
  }

  private begin(move: MoveId): void {
    const { rook } = this;
    const { ms } = WRENCH[move];
    this.move = move;
    this.left = ms;
    this.window = ms + ROOK.comboWindowMs;
    const at = CHAIN.findIndex((link) => link.move === move);
    this.link = at < 0 ? 0 : (at + 1) % CHAIN.length;
    this.swing++;
    this.quaked = false;
    this.buffered = false;
    playlog.swing();
    // Entre golpes de la cadena se puede girar.
    rook.face(Number(input.down('right')) - Number(input.down('left')));
    rook.anims.stop();
    if (move === 'rise') rook.leap(ROOK.jumpSpeed * RISE.factor);
    const { arc, dx, dy } = LOOK[move];
    // El Martillo tarda en bajar: la estela sale con el golpe.
    if (move === 'hammer') return audio.sfx('grip');
    this.game.fx.slash(rook, arc, dx, dy);
    audio.sfx(move === 'third' || move === 'thrust' || move === 'rise' ? 'slashHeavy' : 'slash');
  }

  /** El Martillo cae: suena siempre, le pegue a algo o no. */
  private pound(): void {
    const { game, rook } = this;
    const { arc, dx, dy } = LOOK.hammer;
    this.quaked = true;
    game.fx.slash(rook, arc, dx, dy);
    game.fx.shake(6, 200);
    game.fx.puff(rook.x + rook.facing * 34, rook.y - 4, 1.4);
    audio.sfx('quake');
    game.noise.make(rook.x + rook.facing * 34, rook.y - 8, NOISE.blast);
  }

  private strike(): void {
    const { ms, from, to, damage, heavy } = WRENCH[this.move];
    const elapsed = ms - this.left;
    if (!this.busy || elapsed < from || elapsed > to) return;
    const { rook, game } = this;
    const { box } = LOOK[this.move];
    const grain = this.move === 'third' && state.skill('grain');
    const w = box.w + (grain ? GRAIN.reachPx : 0);
    const x = rook.facing > 0 ? rook.x + box.x : rook.x - box.x - w;
    game.combat.melee({ x, y: rook.y + box.y, w, h: box.h }, { damage: damage + rook.roll.bonus + (state.skill('temper') ? TEMPER_DAMAGE : 0) + (grain ? GRAIN.damage : 0), heavy, launch: this.move === 'rise', ...(this.move === 'hammer' && { blow: 'hammer' as const }) }, this.swing);
    if (this.move === 'hammer' && !this.quaked) return this.pound();
    if (this.move !== 'third' || this.quaked) return;
    this.quaked = true;
    game.fx.shake(4, 120);
    if (state.skill('quake') && rook.grounded) game.combat.quake(rook.x + rook.facing * 30, rook.y, rook.facing);
  }
}
