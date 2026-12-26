/** Botadura, el segundo tiempo de Harrow: el barco baja y él guarda la parte alta. */
import { audio } from '../../audio/engine';
import { TILE } from '../../config/display';
import type { GameScene } from '../../scenes/game';
import { barrel, fireShell } from '../../systems/cargo';
import { Tilt } from '../../systems/tilt';
import type { Hit, HitResult } from '../enemy';
import { Admiral } from './harrow';

const RAMP_HP = 92;
const RAMP = { degrees: 3.3, homeX: 6.5, climb: 74, barrels: 3, everyMs: 640, speed: 205, restMs: 620, slideMs: 700, slideSpeed: 190, dazeMs: 2100, shoveMs: 380, shovePx: 88 } as const;

/** El barco baja: arriba está él, y todo lo que suelta viene rodando. De frente no hay forma; de atrás o embistiendo, sí. */
export class HarrowRamp extends Admiral {
  private readonly tilt: Tilt;
  private turn = 0;

  constructor(game: GameScene, x: number, floor: number) {
    super(game, x, floor, RAMP_HP);
    this.tilt = new Tilt(game);
    this.once('destroy', () => this.tilt.reset());
  }

  begin(): void {
    this.tilt.goal = RAMP.degrees;
    audio.sfx('creak');
    this.game.fx.shake(7, 800);
    this.climb();
  }

  override tick(dt: number): void {
    if (!this.game.player.frozen && this.hp > 0) this.tilt.tick(dt);
    super.tick(dt);
  }

  /** Vuelve a la parte alta, de espaldas a Rook mientras sube. */
  private climb(): void {
    this.perform(() => {
      const gap = RAMP.homeX * TILE - this.x;
      if (Math.abs(gap) > 10) {
        this.face(gap);
        this.body.setVelocityX(this.facing * RAMP.climb);
        return;
      }
      this.body.setVelocityX(0);
      this.face(1);
      if (this.turn++ % 3 === 2) this.salvo();
      else this.roll();
    }, 1e6, 'harrow/walk');
  }

  private roll(): void {
    let left: number = RAMP.barrels;
    this.perform(() => {
      this.watch();
      if (this.time > 0) return;
      if (left-- <= 0) return this.wait();
      barrel(this.game, this.x + 52, this.floor, RAMP.speed * (1 + (left % 2) * 0.2));
      audio.sfx('roll');
      this.time = RAMP.everyMs;
    }, 520, 'harrow/warn');
  }

  /** Las torretas de cubierta barren a la altura del pecho. */
  private salvo(): void {
    audio.sfx('warn');
    this.perform(() => {
      if (this.time > 0) return;
      for (const [i, y] of [22, 60].entries()) this.game.time.delayedCall(i * 460, () => this.active && this.hp > 0 && fireShell(this.game, { x: this.x + 50, y: this.floor - y, angle: 0, from: this, speed: 330 }));
      this.perform(() => {
        if (this.time <= 0) this.wait();
      }, 900, 'harrow/point');
    }, 640, 'harrow/point');
  }

  private wait(): void {
    this.perform(() => {
      this.watch();
      if (this.time <= 0) this.climb();
    }, RAMP.restMs, 'harrow/idle');
  }

  /** Si Rook pasa al otro lado, se da vuelta tarde; si se queda pegado adelante, lo empuja pendiente abajo. */
  private watch(): void {
    const { player } = this.game;
    const dx = player.x - this.x;
    if (dx > 0 && dx < RAMP.shovePx && player.y > this.floor - 60 && this.time < 60) this.shove();
  }

  private shove(): void {
    this.perform(() => {
      if (this.time > 0) return;
      const { player, combat } = this.game;
      if (combat.hazards.strike({ x: this.x, y: this.floor - 60, w: RAMP.shovePx, h: 60 }, this.x)) player.hook.flung = true;
      audio.sfx('slashHeavy');
      this.wait();
    }, RAMP.shoveMs, 'harrow/slam');
  }

  override takeHit(hit: Hit): HitResult {
    // Una embestida a toda carrera lo levanta del suelo: se va rodando con todo lo demás.
    const rammed = hit.heavy === true && hit.kind === 'melee' && this.game.player.sprint.full;
    if (!rammed || this.dazed) return super.takeHit(hit);
    this.dazed = true;
    const result = super.takeHit({ ...hit, damage: hit.damage * 1.5 });
    if (this.hp <= 0) return result;
    this.game.fx.boom(this.x, this.floor - 60, 1.4);
    audio.sfx('roar');
    this.perform(() => {
      this.body.setVelocityX(this.x < 34 * TILE ? RAMP.slideSpeed : 0);
      if (this.time > 0) return;
      this.daze(RAMP.dazeMs, () => this.climb());
    }, RAMP.slideMs, 'harrow/slide');
    return result;
  }
}
