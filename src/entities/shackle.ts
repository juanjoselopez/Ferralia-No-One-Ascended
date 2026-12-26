/**
 * El Grillete: la cadena que quedó en las muñecas de Rook. Tira de lo que está lejos, también a través de una reja.
 * Con el Canje, sostener la orden cambia a Rook de lugar con lo que agarró. Comparte botón con el Garfio.
 */
import { audio } from '../audio/engine';
import { SHACKLE, SWAP } from '../config/ledger';
import { state } from '../core/state';
import type { GameScene } from '../scenes/game';
import { input } from '../systems/input';
import type { Catch } from '../systems/parcels';
import type { Enemy } from './enemy';
import type { Player } from './player';

/** Altura de la mano sobre los pies. */
const HAND_PX = 30;
/** Media altura y medio ancho de Rook: lo que tiene que caber donde aparece. */
const ROOM = { half: 6, tall: 32, step: 10 } as const;

export class Shackle {
  /** Lo que la cadena tiene agarrado, y hace cuánto. */
  private grasp?: { thing: Catch | Enemy; since: number } | undefined;
  private rest = 0;

  constructor(private readonly game: GameScene, private readonly rook: Player) {}

  /** Punta de la cadena mientras sostiene algo. */
  get tip(): { x: number; y: number } | undefined {
    return this.grasp && this.spot(this.grasp.thing);
  }

  /** Busca algo delante. Devuelve true si la cadena agarró. */
  launch(): boolean {
    if (!state.can('shackle') || this.rest > 0) return false;
    const thing = this.nearest();
    if (!thing) return false;
    audio.sfx('chain');
    const { x, y } = this.spot(thing);
    this.game.fx.spark(x, y);
    this.grasp = { thing, since: 0 };
    if (!state.can('swap')) this.tug();
    return true;
  }

  cut(): void {
    this.grasp = undefined;
  }

  /** Sostener cambia de lugar; soltar antes, tira. */
  tick(dt: number): void {
    this.rest -= dt;
    if (!this.grasp) return;
    if (!this.grasp.thing.active) return this.cut();
    this.grasp.since += dt;
    if (this.grasp.since >= SHACKLE.holdMs) return this.trade();
    if (!input.down('dash')) this.tug();
  }

  /** Dónde se engancha. */
  private spot(thing: Catch | Enemy): { x: number; y: number } {
    return 'middle' in thing ? thing.middle : { x: thing.x, y: thing.y };
  }

  private nearest(): Catch | Enemy | undefined {
    const { rook, game } = this;
    const reach = (thing: Catch | Enemy): number => {
      const { x, y } = this.spot(thing);
      const [ahead, up] = [(x - rook.x) * rook.facing, rook.y - HAND_PX - y];
      if (ahead < 8 || ahead > SHACKLE.reachPx || up > SHACKLE.reachUpPx || up < -SHACKLE.reachDownPx || !this.sees(x, y)) return Infinity;
      return Math.hypot(ahead, up * 1.5);
    };
    const near = [...game.catches.filter(({ active }) => active), ...game.combat.enemies.filter((enemy) => enemy.active && enemy.graspable)];
    const [best] = near.map((thing) => ({ thing, far: reach(thing) })).filter(({ far }) => far < Infinity).sort((a, b) => a.far - b.far);
    return best?.thing;
  }

  /** Una pared la frena; una reja o un vidrio, no. */
  private sees(x: number, y: number): boolean {
    const { rook, game: { room } } = this;
    const [ox, oy] = [rook.x, rook.y - HAND_PX];
    const steps = Math.ceil(Math.hypot(x - ox, y - oy) / ROOM.step);
    for (let i = 1; i < steps - 1; i++) if (room.isSolid(ox + ((x - ox) * i) / steps, oy + ((y - oy) * i) / steps)) return false;
    return true;
  }

  /** Un tirón: el bulto viene, la palanca baja, el enemigo pierde lo que lo cubría. */
  private tug(): void {
    const thing = this.grasp?.thing;
    this.cut();
    this.rest = SWAP.restMs;
    if (!thing) return;
    const { rook, game } = this;
    rook.hook.reach(this.spot(thing));
    if (!('middle' in thing)) return thing.pull();
    if (thing.disarm()) return audio.sfx('clank');
    if (thing.scripted) return void game.combat.inflict(thing, { damage: SHACKLE.damage, x: rook.x, y: rook.y - 20, kind: 'melee', weapon: 'wrench' });
    if (state.can('hook')) return rook.hook.haul(thing);
    game.combat.inflict(thing, { damage: 1, x: rook.x + rook.facing * 400, y: rook.y - 20, kind: 'melee', weapon: 'wrench' });
    if (thing.active) thing.drag(rook.x + rook.facing * 28, SHACKLE.pullSpeed);
  }

  /** Uno por uno: Rook pasa a donde estaba eso, y eso, a donde estaba Rook. */
  private trade(): void {
    const thing = this.grasp?.thing;
    this.cut();
    this.rest = SWAP.restMs;
    if (!thing) return;
    const { rook, game } = this;
    const foe = 'middle' in thing;
    const [x, feet] = [thing.x, foe ? thing.y : thing.feet];
    const place = this.fit(x, feet);
    if (!place || (!foe && !thing.moveTo)) {
      audio.sfx('clank');
      return foe ? undefined : thing.pull();
    }
    const [ox, oy] = [rook.x, rook.y];
    for (const [px, py] of [[ox, oy], [x, feet]] as const) game.fx.boom(px, py - 18, 0.7);
    audio.sfx('swap');
    game.cameras.main.flash(90, 240, 236, 220);
    rook.body.reset(place.x, place.y);
    rook.settle(SWAP.shieldMs);
    if (foe) thing.swapTo(ox, oy);
    else thing.moveTo?.(ox, oy);
    game.onSwap.forEach((run) => run());
  }

  /** Un lugar donde quepa de pie, cerca de lo que marcó. */
  private fit(x: number, feet: number): { x: number; y: number } | undefined {
    const { room } = this.game;
    const free = (cx: number, cy: number) => [-ROOM.half, ROOM.half].every((dx) => [2, ROOM.tall / 2, ROOM.tall].every((up) => !room.isSolid(cx + dx, cy - up)));
    for (const lift of [1, 8, 16]) for (const side of [0, -6, 6]) if (free(x + side, feet - lift)) return { x: x + side, y: feet - lift };
    return undefined;
  }
}
