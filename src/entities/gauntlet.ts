/** La mano de disparar: Guantelete, con su Disparo cargado, o Sierra. Con las dos se dejan minas y Cargas sísmicas. */
import { audio } from '../audio/engine';
import { NOISE, ROOK, SEISMIC } from '../config/physics';
import { playlog } from '../core/playlog';
import { state } from '../core/state';
import type { GameScene } from '../scenes/game';
import { input } from '../systems/input';
import { Charge } from './charge';
import type { Player } from './player';

/** Cuánto dura el brazo en alto después de disparar. */
const AIM_MS = 260;

export class Gauntlet {
  /** Apunta hacia arriba. */
  up = false;
  private aim = 0;
  private cooldown = 0;
  private shots = 0;
  /** Cuánto lleva abajo + disparo: al sostenerlo, la mina se vuelve Carga sísmica. */
  private press = -1;
  /** Está poniendo una mina o una carga: hasta soltar el botón, el Disparo cargado no se junta. */
  private laying = false;
  private readonly charge: Charge;

  constructor(private readonly game: GameScene, private readonly rook: Player) {
    this.charge = new Charge(game, rook);
  }

  get aiming(): boolean {
    return this.aim > 0;
  }

  raise(): void {
    this.aim = AIM_MS;
  }

  lower(): void {
    this.aim = 0;
  }

  reset(): void {
    this.charge.reset();
  }

  countDown(dt: number): void {
    this.cooldown -= dt;
    this.aim -= dt;
  }

  /** Devuelve true si disparó: eso corta el golpe de llave en curso. */
  tick(dt: number): boolean {
    const { game: { combat, mines, seismic }, rook } = this;
    if (this.press >= 0) this.hold(dt);
    if (!input.down('shoot')) this.laying = false;
    if (input.pressed('shoot') && input.down('down') && (state.can('mines') || state.can('seismic'))) this.laying = true;
    const saw = state.ranged === 'saw';
    if (this.laying || saw) this.charge.reset();
    else if (this.charge.tick(dt)) {
      this.point();
      if (this.up) combat.shots.shootCharged(rook.x + rook.facing * 2, rook.y - 40, 0, -1);
      else combat.shots.shootCharged(rook.x + rook.facing * 16, rook.y - 20, rook.facing, 0);
      audio.sfx('missile');
      return true;
    }
    if (!input.pressed('shoot')) return false;
    if (this.laying) {
      if (state.can('seismic') && rook.grounded && !seismic.busy) this.press = 0;
      if (state.can('mines')) mines.drop(rook.x, rook.y - 10);
      return false;
    }
    if (saw) return this.throwSaw();
    if (this.cooldown > 0 || !combat.shots.canShoot()) return false;
    this.cooldown = state.skill('rapid') ? ROOK.rapidCooldownMs : ROOK.shotCooldownMs;
    playlog.shot();
    this.shots++;
    this.point();
    const heavy = state.skill('heavyshot') && this.shots % ROOK.heavyShotEvery === 0;
    if (this.up) combat.shots.shoot(rook.x + rook.facing * 2, rook.y - 40, 0, -1, heavy);
    else combat.shots.shoot(rook.x + rook.facing * 16, rook.y - 20, rook.facing, 0, heavy);
    audio.sfx('shoot');
    return true;
  }

  /** La Sierra sale de frente o hacia arriba. Con los discos afuera, el botón los llama. */
  private throwSaw(): boolean {
    const { rook, game: { disc } } = this;
    const up = input.down('up');
    if (!disc.throw(rook.x + (up ? 0 : rook.facing * 14), rook.y - (up ? 40 : 20), up ? 0 : rook.facing, up ? -1 : 0)) {
      disc.recall();
      return false;
    }
    playlog.shot();
    this.game.noise.make(rook.x, rook.y - 20, NOISE.dash);
    this.point();
    return true;
  }

  private hold(dt: number): void {
    const { rook, game: { mines, seismic } } = this;
    if (!input.down('shoot') || !input.down('down') || !rook.grounded) {
      this.press = -1;
      return;
    }
    this.press += dt;
    if (this.press < SEISMIC.holdMs) return;
    this.press = -1;
    if (state.can('mines')) mines.undo();
    seismic.plant(rook.x, rook.y);
  }

  private point(): void {
    this.raise();
    this.up = input.down('up');
  }
}
