/**
 * El arma que Rook lleva en la mano de golpear: Llave, Lanza de fuego o Martillo. Encadena golpes en el suelo,
 * gira en el aire y ataca durante el Impulso, según el nivel de cada una. Los números están en config/arms.ts.
 */
import { audio } from '../audio/engine';
import { AFTERSHOCK, type ArmDef, ARMS, MAUL, type MoveDef, type MoveId, TRAIL } from '../config/arms';
import { COUNTER, GRAIN, NOISE, RISE, ROOK, TEMPER_DAMAGE } from '../config/physics';
import { playlog } from '../core/playlog';
import { ANCHOR } from '../config/hull';
import { CHAIN_FIST } from '../config/ledger';
import { CHAIN, DISCHARGE, GROUND } from '../config/voltage';
import { state } from '../core/state';
import type { MeleeId } from '../data/skills';
import type { GameScene } from '../scenes/game';
import { input } from '../systems/input';
import type { Player } from './player';

/** Golpes que suenan pesados. */
const HEAVY_SOUND: ReadonlySet<MoveId> = new Set(['third', 'thrust', 'rise']);

/** Los remates del último nivel: alcance del anillo y de la mesa, en px, y lo que hieren. */
const ENCORE = { ring: 62, table: 78, damage: 5 } as const;

export class Wrench {
  /** El arma del golpe en curso: cambiarla a mitad no lo altera. */
  private arm: MeleeId = 'wrench';
  private move: MoveId = 'first';
  private left = 0;
  /** Tiempo para seguir la cadena después de un golpe. */
  private window = 0;
  private link = 0;
  private buffered = false;
  private swing = 0;
  /** El golpe ya hizo lo suyo: onda, temblor o estela tardía. */
  private landed = false;
  private trailX = 0;

  constructor(private readonly game: GameScene, private readonly rook: Player) {}

  private get def(): ArmDef {
    return ARMS[this.arm];
  }

  private get blow(): MoveDef {
    return this.def.moves[this.move];
  }

  /** Sin la Llave, los mismos golpes con la cadena de las muñecas. */
  private get chained(): boolean {
    return this.arm === 'wrench' && state.isSeized('wrench');
  }

  get busy(): boolean {
    return this.left > 0;
  }

  /** El golpe acaba de empezar: momento del Contragolpe. */
  get fresh(): boolean {
    return this.busy && this.blow.ms - this.left < COUNTER.windowMs;
  }

  /** Plantado: con el Martillo en marcha, un golpe duele pero no lo detiene. */
  get planted(): boolean {
    return this.busy && this.arm === 'maul' && state.skill('firm');
  }

  /** Cuadro que toca ahora: la pose se reparte en lo que dura el golpe, así el arma llega justo cuando hiere. */
  get frame(): string {
    const { pose: usual, ms } = this.blow;
    const pose = this.chained ? usual.replace('rook/', 'chained/') : usual;
    const count = this.game.anims.get(pose)?.frames.length ?? 1;
    return `${pose}/${Math.min(count - 1, Math.floor(((ms - this.left) / ms) * count))}`;
  }

  get divePose(): string {
    if (state.isSeized('wrench') && state.melee === 'wrench') return 'chained/dive';
    return ARMS[state.melee].dive;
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

  /** Durante el Impulso solo existe la estocada. Devuelve cuánto lo alarga. */
  tickDash(): number {
    if (!this.thrusting && input.pressed('attack') && state.skill(ARMS[state.melee].dash)) {
      this.begin('thrust');
      this.trailX = this.rook.x;
      return this.blow.ms;
    }
    if (this.thrusting && this.arm === 'lance' && Math.abs(this.rook.x - this.trailX) > TRAIL.gapPx) {
      this.trailX = this.rook.x;
      this.game.embers.drop(this.rook.x, this.rook.y);
    }
    this.strike();
    return 0;
  }

  tick(): void {
    // Le quitaron la Llave y todavía no tiene la cadena: no hay con qué pegar.
    if (this.chained && !state.knows('shackle')) return;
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
    const { chain, spin } = ARMS[state.melee];
    if (input.down('up')) return 'up';
    if (input.down('down') && this.rook.grounded && state.can('hammer')) return 'hammer';
    if (!this.rook.grounded && (!spin || state.skill(spin))) return 'spin';
    const link = this.window > 0 && this.arm === state.melee ? chain[this.link] : undefined;
    if (link && (!link.needs || state.skill(link.needs))) return link.move;
    this.link = 0;
    return 'first';
  }

  private begin(move: MoveId): void {
    const { rook } = this;
    this.arm = state.melee;
    this.move = move;
    const { chain } = this.def;
    const { ms, arc, dx, dy, late } = this.blow;
    this.left = ms;
    this.window = ms + ROOK.comboWindowMs;
    const at = chain.findIndex((link) => link.move === move);
    this.link = at < 0 ? 0 : (at + 1) % chain.length;
    this.swing++;
    this.landed = false;
    this.buffered = false;
    playlog.swing();
    // Entre golpes de la cadena se puede girar.
    rook.face(Number(input.down('right')) - Number(input.down('left')));
    rook.anims.stop();
    if (move === 'rise') rook.leap(ROOK.jumpSpeed * RISE.factor);
    if (late) return audio.sfx('grip');
    this.game.fx.slash(rook, arc, dx, dy);
    audio.sfx(HEAVY_SOUND.has(move) ? 'slashHeavy' : 'slash');
    if (this.chained) audio.sfx('chain');
  }

  private strike(): void {
    const { ms, from, to, damage, heavy = false, box } = this.blow;
    const elapsed = ms - this.left;
    if (!this.busy || elapsed < from || elapsed > to) return;
    const { rook, game, arm, move } = this;
    // «Palanca»: el Remate devuelve lo pesado que venga encima.
    if (arm === 'wrench' && move === 'third' && state.skill('lever')) game.combat.hazards.bat({ x: rook.facing > 0 ? rook.x - 16 : rook.x - 60, y: rook.y - 84, w: 76, h: 88 }, rook.facing);
    // «A la veta» y «Brazo firme» son cosa de la Llave.
    const grain = arm === 'wrench' && move === 'third' && state.skill('grain');
    const temper = arm === 'wrench' && state.skill('temper') ? TEMPER_DAMAGE : 0;
    const w = box.w + (grain ? GRAIN.reachPx : 0);
    const x = rook.facing > 0 ? rook.x + box.x : rook.x - box.x - w;
    // El golpe hacia abajo es del Martillo, lleve lo que lleve en la mano.
    const weapon = move === 'hammer' ? 'maul' : arm;
    game.combat.melee({ x, y: rook.y + box.y, w, h: box.h }, {
      damage: (damage + rook.roll.bonus + temper + (grain ? GRAIN.damage : 0)) * (this.chained ? CHAIN_FIST : 1), heavy, launch: move === 'rise', weapon,
      fire: Boolean(this.def.fire) && move !== 'hammer', stun: arm === 'maul' && state.skill('bell') ? MAUL.bellMs : 0, ...(move === 'hammer' && { blow: 'hammer' as const }),
    }, this.swing);
    if (this.landed) return;
    this.landed = true;
    this.land();
  }

  /** Lo que pasa una sola vez, cuando el golpe llega. */
  private land(): void {
    const { game, rook, arm, move } = this;
    const { arc, dx, dy, late } = this.blow;
    if (late) {
      game.fx.slash(rook, arc, dx, dy);
      audio.sfx('slashHeavy');
    }
    if (move === 'hammer') return this.pound();
    this.encore();
    if (arm === 'maul' && late && rook.grounded && state.skill('aftershock')) this.echo(rook.x + rook.facing * 36, rook.y);
    if (arm === 'maul' && late && rook.grounded && move !== 'up') {
      game.fx.shake(3, 110);
      game.fx.puff(rook.x + rook.facing * 40, rook.y - 4, 0.9);
      game.noise.make(rook.x + rook.facing * 34, rook.y - 8, NOISE.shot);
      if (state.skill('waves')) for (const side of [-1, 1] as const) game.combat.shots.quake(rook.x + side * 30, rook.y, side, 'maul');
      return;
    }
    if (move !== 'third') return;
    game.fx.shake(4, 120);
    if (state.skill('ground')) this.earth();
    if (state.skill('quake') && rook.grounded) game.combat.shots.quake(rook.x + rook.facing * 30, rook.y, rook.facing);
  }

  /** El último nivel de cada arma: lo que dejaron los guardianes de la casa Vantorre. */
  private encore(): void {
    const { game, rook, arm, move } = this;
    const { late } = this.blow;
    const ahead = rook.x + rook.facing * 40;
    if (arm === 'wrench' && move === 'third' && state.skill('bloom')) {
      // «Rebrote»: el Remate se abre en todas direcciones.
      for (let i = 0; i < 8; i++) game.fx.puff(rook.x + Math.cos((i * Math.PI) / 4) * ENCORE.ring, rook.y - 22 + Math.sin((i * Math.PI) / 4) * ENCORE.ring * 0.6, 1);
      game.combat.blast(rook.x, rook.y - 20, ENCORE.ring, { damage: ENCORE.damage, launch: true, weapon: 'wrench' });
    }
    if (arm === 'lance' && this.link === 0 && state.skill('comma')) {
      // «Punto y coma»: después del último golpe, la punta sigue sola.
      for (let i = 1; i <= 3; i++) game.time.delayedCall(i * 90, () => {
        const x = ahead + rook.facing * i * 26;
        game.fx.boom(x, rook.y - 20, 0.7);
        game.embers.drop(x, rook.y);
        game.combat.blast(x, rook.y - 20, 22, { damage: ENCORE.damage, heavy: true, weapon: 'lance' });
      });
    }
    if (arm === 'maul' && late && rook.grounded && state.skill('service')) {
      // «Servicio completo»: lo que estaba en la mesa cae todo junto.
      for (const side of [-1, 1]) game.fx.boom(ahead + side * 34, rook.y - 6, 1);
      game.fx.shake(6, 180);
      game.combat.blast(ahead, rook.y - 16, ENCORE.table, { damage: ENCORE.damage, heavy: true, weapon: 'maul' });
    }
  }

  /** «Toma a tierra»: el Remate descarga sobre lo que haya cerca de quien lo recibe. */
  private earth(): void {
    const { rook, game } = this;
    const foe = game.combat.nearestEnemy(rook.x + rook.facing * 34, rook.y - 26, 58);
    if (foe) game.volts.chain(foe, { damage: GROUND.damage, weapon: 'wrench', jumps: GROUND.jumps, stunMs: CHAIN.stunMs });
  }

  /** «Descarga»: donde pega el Martillo, un momento después cae un rayo. */
  private discharge(x: number, y: number): void {
    const { game } = this;
    game.time.delayedCall(DISCHARGE.delayMs, () => {
      game.volts.bolt(x, y);
      game.combat.blast(x, y - 20, DISCHARGE.radius, { damage: DISCHARGE.damage, heavy: true, weapon: 'maul' });
    });
  }

  /** «Réplica»: el suelo contesta un momento después. */
  private echo(x: number, y: number): void {
    const { game } = this;
    game.time.delayedCall(AFTERSHOCK.ms, () => {
      audio.sfx('rubble');
      game.fx.shake(3, 120);
      for (const side of [-1, 0, 1]) game.fx.puff(x + side * 30, y - 6, 1.1);
      game.combat.blast(x, y - 16, AFTERSHOCK.radius, { damage: AFTERSHOCK.damage, launch: true, weapon: 'maul' });
    });
  }

  /** El Martillo cae de lleno: suena siempre, le pegue a algo o no. */
  private pound(): void {
    const { game, rook, arm } = this;
    const x = rook.x + rook.facing * 34;
    game.fx.shake(6, 200);
    game.fx.puff(x, rook.y - 4, 1.4);
    audio.sfx('quake');
    game.noise.make(x, rook.y - 8, NOISE.blast);
    if (arm === 'maul' && state.skill('discharge')) this.discharge(x, rook.y);
    if (arm === 'maul' && state.skill('epicenter')) game.combat.shots.epicenter(x, rook.y);
    else if (arm === 'maul' && state.skill('waves')) for (const side of [-1, 1] as const) game.combat.shots.quake(rook.x + side * 34, rook.y, side, 'maul');
  }

  /** «Ancla»: el golpe corre por el suelo hacia los dos lados. */
  private sink(): void {
    const { rook, game: { combat } } = this;
    combat.blast(rook.x, rook.y - 10, ANCHOR.radius, { damage: ANCHOR.damage, heavy: true, weapon: 'maul' });
    for (const side of [-1, 1] as const) combat.shots.quake(rook.x + side * 26, rook.y, side, 'maul');
  }

  /** Meteoro: la picada con el Martillo hunde el suelo donde cae. */
  meteor(): void {
    if (state.melee !== 'maul') return;
    if (state.skill('anchor')) this.sink();
    if (!state.skill('meteor')) return;
    this.game.combat.blast(this.rook.x, this.rook.y - 10, MAUL.meteorPx, { damage: MAUL.meteorDamage, heavy: true, launch: true, weapon: 'maul' });
    this.game.fx.shake(7, 220);
    this.game.fx.puff(this.rook.x, this.rook.y - 6, 2);
    audio.sfx('quake');
    this.game.noise.make(this.rook.x, this.rook.y - 8, NOISE.blast);
  }
}
